import { randomBytes } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { ACTIONS, actionStreams, runAction, type Action } from './actions.ts';
import { sweepExpired } from './cache.ts';
import { config } from './config.ts';
import { rateLimit } from './rateLimit.ts';
import { ACTION_PREFIX, actionMeta, servesTitlePages, titleMeta } from './titlePage.ts';
import { checkDb, deleteUser, getUser, saveLists, saveRows, saveSettings, upsertUser, type User } from './db.ts';
import {
  BROWSE_KINDS,
  browseLists,
  fetchList,
  isListRef,
  listPath,
  listItems,
  MAX_ADDED_LISTS,
  type BrowseKind,
} from './publicLists.ts';
import {
  COMBINED_TYPE,
  discoverRows,
  fetchRowPage,
  fetchWatched,
  mergeRows,
  needsWatched,
  rowOptions,
  stremioCatalogType,
  type MetaPreview,
} from './rows.ts';
import {
  getTraktUser,
  pollDeviceSignIn,
  revokeToken,
  startDeviceSignIn,
  TraktError,
  traktFor,
  traktPost,
} from './trakt.ts';
import { DEFAULT_SETTINGS, type PublicList, type Row, type Settings, type StremioType } from './types.ts';

const PUBLIC_DIR = fileURLToPath(new URL('../public/', import.meta.url));
const CACHE_TTL_MS = 15 * 60 * 1000;
const CATALOG_PAGE_SIZE = 100;
const MAX_ROW_ITEMS = 1000;
const MAX_TRAKT_PAGES = 20;

export const app = new Hono();

app.onError((err, c) => {
  if (err instanceof HTTPException) return err.getResponse();
  console.error(err);
  if (err instanceof TraktError) return c.json({ error: 'Trakt didn’t respond as expected. Try again shortly.' }, 502);
  return c.json({ error: 'Something went wrong' }, 500);
});

app.get('/', (c) => c.redirect('/configure'));
app.get('/health', (c) => {
  checkDb();
  return c.text('ok');
});

const PAGE_HEADERS = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    'img-src * data: blob:',
    'connect-src *',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

app.get('/configure', (c) => {
  c.header('Cache-Control', 'no-cache');
  for (const [name, value] of Object.entries(PAGE_HEADERS)) c.header(name, value);
  const html = readFileSync(`${PUBLIC_DIR}configure.html`, 'utf8');
  return c.html(
    html.replace(
      /(href|src)="\/([\w.-]+\.(?:css|js))"/g,
      (_, attr, file) => `${attr}="/${file}?v=${Math.floor(statSync(PUBLIC_DIR + file).mtimeMs)}"`,
    ),
  );
});
app.get('/privacy', (c) => {
  for (const [name, value] of Object.entries(PAGE_HEADERS)) c.header(name, value);
  return c.html(readFileSync(`${PUBLIC_DIR}privacy.html`, 'utf8'));
});
app.use(
  '*',
  serveStatic({
    root: relative(process.cwd(), PUBLIC_DIR),
    onFound: (_path, c) => c.header('Cache-Control', 'no-cache'),
  }),
);

interface PendingSignIn {
  deviceCode: string;
  expiresAt: number;
  interval: number;
  nextPollAt: number;
}

const MAX_PENDING_SIGN_INS = 100;
const pendingSignIns = new Map<string, PendingSignIn>();
const SIGN_IN_STARTS = { max: 10, windowMs: 10 * 60 * 1000 };

app.post('/auth/device', rateLimit(SIGN_IN_STARTS.max, SIGN_IN_STARTS.windowMs), async (c) => {
  const now = Date.now();
  for (const [id, pending] of pendingSignIns) if (pending.expiresAt < now) pendingSignIns.delete(id);
  if (pendingSignIns.size >= MAX_PENDING_SIGN_INS) return c.json({ error: 'Too many sign-ins in progress' }, 429);

  const code = await startDeviceSignIn();
  const id = randomBytes(16).toString('hex');
  pendingSignIns.set(id, {
    deviceCode: code.deviceCode,
    expiresAt: now + code.expiresIn * 1000,
    interval: code.interval,
    nextPollAt: now + code.interval * 1000,
  });
  return c.json({
    id,
    userCode: code.userCode,
    verificationUrl: code.verificationUrl,
    interval: code.interval,
    expiresIn: code.expiresIn,
  });
});

app.post('/auth/device/:id', async (c) => {
  const id = c.req.param('id');
  const pending = pendingSignIns.get(id);
  if (!pending || pending.expiresAt < Date.now()) return c.json({ status: 'expired' });
  if (Date.now() < pending.nextPollAt) return c.json({ status: 'pending' });
  pending.nextPollAt = Date.now() + pending.interval * 1000;

  const result = await pollDeviceSignIn(pending.deviceCode);
  if (result.status === 'slow_down') pending.interval += 1;
  if (result.status === 'pending' || result.status === 'slow_down') return c.json({ status: 'pending' });
  pendingSignIns.delete(id);
  if (result.status !== 'done') return c.json({ status: result.status });

  const user = upsertUser(await getTraktUser(result.tokens.accessToken), result.tokens);
  if (!user.rows.length) saveRows(user.id, await discoverRows(await traktFor(user)));
  setCookie(c, 'uid', user.id, {
    httpOnly: true,
    secure: config.baseUrl.startsWith('https://'),
    sameSite: 'Lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  return c.json({ status: 'done' });
});

app.post('/auth/logout', (c) => {
  deleteCookie(c, 'uid', { path: '/' });
  return c.body(null, 204);
});

function sessionUser(c: Context): User | undefined {
  const id = getCookie(c, 'uid');
  return id ? getUser(id) : undefined;
}

app.get('/api/me', async (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  const reconnect = await traktFor(user).then(
    () => false,
    (err) => err instanceof TraktError && err.status < 500,
  );
  return c.json({
    traktUser: user.traktSlug,
    manifestUrl: `${config.baseUrl}/${user.id}/manifest.json`,
    settings: user.settings,
    reconnect,
  });
});

const DISCOVERED_TTL_MS = 5 * 60 * 1000;
const discoveredCache = new Map<string, { at: number; rows: Row[] }>();
sweepExpired(discoveredCache, DISCOVERED_TTL_MS, (hit) => hit.at);

async function availableRows(user: User, fresh = false): Promise<Row[]> {
  const hit = discoveredCache.get(user.id);
  if (!fresh && hit && Date.now() - hit.at < DISCOVERED_TTL_MS) return hit.rows;
  const rows = await discoverRows(await traktFor(user), user.lists);
  discoveredCache.set(user.id, { at: Date.now(), rows });
  return rows;
}

const watchedCache = new Map<string, { at: number; ids: Promise<Set<string>> }>();
sweepExpired(watchedCache, CACHE_TTL_MS, (hit) => hit.at);

function watchedFor(user: User): Promise<Set<string>> {
  const hit = watchedCache.get(user.id);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.ids;
  const ids = traktFor(user).then(fetchWatched);
  ids.catch(() => watchedCache.delete(user.id));
  watchedCache.set(user.id, { at: Date.now(), ids });
  return ids;
}

interface RowFeed {
  at: number;
  metas: MetaPreview[];
  seen: Set<string>;
  nextPage: number;
  done: boolean;
  loading?: Promise<void>;
  fallback?: RowFeed;
}

const STALE_TTL_MS = 6 * 60 * 60 * 1000;
const STALE_RETRY_MS = 60 * 1000;
const feeds = new Map<string, RowFeed>();
sweepExpired(feeds, STALE_TTL_MS, (feed) => feed.at);

async function loadNextPage(user: User, row: Row, feed: RowFeed): Promise<void> {
  const watched = needsWatched(row) ? await watchedFor(user) : undefined;
  const page = await fetchRowPage(await traktFor(user), row, feed.nextPage, watched);
  feed.nextPage += 1;
  const fresh = page.metas.filter((meta) => !feed.seen.has(meta.id));
  const repeatedPage = page.metas.length > 0 && fresh.length === 0;
  feed.done = page.done || repeatedPage || feed.nextPage > MAX_TRAKT_PAGES;
  for (const meta of fresh) {
    feed.seen.add(meta.id);
    feed.metas.push(meta);
  }
}

async function rowItems(user: User, row: Row, skip: number, limit: number): Promise<MetaPreview[]> {
  const key = `${user.id}:${row.type}:${row.id}:${row.sort}:${row.hideWatched}`;
  const cached = feeds.get(key);
  const stale = cached && Date.now() - cached.at > CACHE_TTL_MS ? cached : undefined;
  let feed = cached;
  if (!feed || stale) {
    if (feeds.size > 2000) feeds.clear();
    feed = { at: Date.now(), metas: [], seen: new Set(), nextPage: 1, done: false, fallback: stale };
    feeds.set(key, feed);
  }
  const current = feed;
  try {
    while (!current.done && current.metas.length < Math.min(skip + limit, MAX_ROW_ITEMS)) {
      current.loading ??= loadNextPage(user, row, current).finally(() => {
        current.loading = undefined;
      });
      await current.loading;
    }
    current.fallback = undefined;
  } catch (err) {
    const { fallback } = current;
    if (!fallback?.metas.length) throw err;
    console.warn(`Row ${row.type}/${row.id} served stale: ${err instanceof Error ? err.message : err}`);
    fallback.at = Date.now() - CACHE_TTL_MS + STALE_RETRY_MS;
    feeds.set(key, fallback);
    return fallback.metas.slice(skip, skip + limit);
  }
  return current.metas.slice(skip, skip + limit);
}

app.put('/api/settings', async (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  const body: unknown = await c.req.json().catch(() => undefined);
  if (!body || typeof body !== 'object') return c.json({ error: 'Expected an object of settings' }, 400);
  const settings = { ...user.settings };
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
    const value = (body as Record<string, unknown>)[key];
    if (typeof value === 'boolean') settings[key] = value;
  }
  saveSettings(user.id, settings);
  return c.json(settings);
});

app.post('/api/delete-account', async (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  await revokeToken(user.accessToken).catch((err) => console.warn('Trakt token revoke failed:', err));
  deleteUser(user.id);
  discoveredCache.delete(user.id);
  watchedCache.delete(user.id);
  for (const key of feeds.keys()) if (key.startsWith(`${user.id}:`)) feeds.delete(key);
  deleteCookie(c, 'uid', { path: '/' });
  return c.body(null, 204);
});

app.get('/api/rows', async (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  return c.json(mergeRows(user.rows, await availableRows(user, true)));
});

app.put('/api/rows', bodyLimit({ maxSize: 256 * 1024 }), async (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  const body: unknown = await c.req.json().catch(() => undefined);
  if (!Array.isArray(body)) return c.json({ error: 'Expected an array of rows' }, 400);
  let rows = mergeRows(body, await availableRows(user));
  const removed = new Set(rows.filter((row) => row.removed).map((row) => row.id));
  const keep = (list: PublicList) => !removed.has(`list.${list.user}.${list.id}`);
  if (!user.lists.every(keep)) {
    rows = mergeRows(rows, await availableRows({ ...user, lists: user.lists.filter(keep) }, true));
    saveLists(user.id, (getUser(user.id)?.lists ?? []).filter(keep));
  }
  saveRows(user.id, rows);
  return c.json(rows);
});

app.get('/api/preview/:type/:id', async (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  const base = (await availableRows(user)).find(
    (row) => row.id === c.req.param('id') && row.type === c.req.param('type'),
  );
  if (!base) return c.json({ error: 'Unknown row' }, 404);
  const { sort, hideWatched } = c.req.query();
  const row = { ...base, ...rowOptions(base, { sort: sort as Row['sort'], hideWatched: hideWatched === '1' }) };
  return c.json({ metas: await rowItems(user, row, 0, 12) });
});

app.get('/api/public-lists', async (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  const { kind, query = '', page } = c.req.query();
  if (!BROWSE_KINDS.includes(kind as BrowseKind)) return c.json({ error: 'Unknown kind' }, 400);
  const search = query.trim().slice(0, 100);
  const pageNumber = Math.min(50, Math.max(1, Math.floor(Number(page)) || 1));
  const lists =
    kind === 'search' && !search ? [] : await browseLists(await traktFor(user), kind as BrowseKind, search, pageNumber);
  const added = new Set(user.lists.map((list) => `${list.user}/${list.id}`));
  return c.json({ lists: lists.map((list) => ({ ...list, added: added.has(`${list.user}/${list.id}`) })) });
});

app.post('/api/public-lists', async (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  const body = (await c.req.json().catch(() => undefined)) as Record<string, unknown> | undefined;
  if (!body || !isListRef(body.user, body.id)) return c.json({ error: 'Expected a list user and id' }, 400);
  const list = await fetchList(await traktFor(user), body.user, body.id as string).catch((err) => {
    if (err instanceof TraktError && (err.status === 403 || err.status === 404)) return undefined;
    throw err;
  });
  if (!list) return c.json({ error: 'That list is private or no longer exists' }, 404);
  const rest = (getUser(user.id)?.lists ?? []).filter(({ id }) => id !== list.id);
  if (rest.length >= MAX_ADDED_LISTS) return c.json({ error: `You can add up to ${MAX_ADDED_LISTS} lists` }, 400);
  saveLists(user.id, [...rest, list]);
  discoveredCache.delete(user.id);
  if (body.like === true)
    await traktPost(user, `${listPath(list.user, list.id)}/like`, {}).catch((err) =>
      console.warn(`Like failed for ${list.user}/${list.id}: ${err instanceof Error ? err.message : err}`),
    );
  return c.body(null, 204);
});

app.get('/api/public-lists/:user/:id', async (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  const { user: owner, id } = c.req.param();
  if (!isListRef(owner, id)) return c.json({ error: 'Unknown list' }, 400);
  return c.json({ metas: await listItems(await traktFor(user), owner, id, user.id) });
});

app.delete('/api/public-lists/:user/:id', (c) => {
  const user = sessionUser(c);
  if (!user) return c.json({ error: 'Not connected' }, 401);
  const { user: owner, id } = c.req.param();
  saveLists(
    user.id,
    user.lists.filter((list) => !(list.user === owner && list.id === id)),
  );
  discoveredCache.delete(user.id);
  return c.body(null, 204);
});

const toStremioCatalog = (row: Row) => ({
  type: stremioCatalogType(row.type),
  id: row.id,
  name: row.name,
  extra: [{ name: 'skip' }],
});

const manifestBase = () => ({
  id: 'community.traktio',
  name: 'Traktio',
  description: 'Trakt lists on your Stremio home screen. Unofficial: not endorsed or certified by Trakt.',
  logo: `${config.baseUrl}/logo.png`,
  types: ['movie', 'series', COMBINED_TYPE],
  stremioAddonsConfig: {
    issuer: 'https://stremio-addons.net',
    signature:
      'eyJhbGciOiJkaXIiLCJlbmMiOiJBMTI4Q0JDLUhTMjU2In0..pMdHCF9Xl5dqzqQDZSZipw.Qh252ezupiXs1MgKACWwCpSWsYWiooBDAjHTtPeWAk5NMDR9CCJHhjajTIbHr0CXxpIiRSMalkXZrrXrMy3bnYqYQu_Nqe7LkVjGSabgcx3drWFR_lvEf4QC-Y_6B4YQ.mk8S15uyNEfzO-DRHGeWVA',
  },
});

app.get('/manifest.json', cors(), (c) =>
  c.json({
    ...manifestBase(),
    version: '0.1.0',
    resources: ['catalog'],
    catalogs: [],
    behaviorHints: { configurable: true, configurationRequired: true },
  }),
);

app.get('/:uid/manifest.json', cors(), (c) => {
  const user = getUser(c.req.param('uid'));
  if (!user) return c.json({ error: 'Unknown addon URL' }, 404);
  return c.json({
    ...manifestBase(),
    version: `0.1.${Math.floor(user.updatedAt / 1000)}`,
    resources: [
      'catalog',
      ...(user.settings.streamActions ? [{ name: 'stream', types: ['movie', 'series'], idPrefixes: ['tt'] }] : []),
      ...(servesTitlePages(user.settings)
        ? [{ name: 'meta', types: ['movie', 'series'], idPrefixes: ['tt', ACTION_PREFIX] }]
        : []),
    ],
    catalogs: user.rows.filter((row) => row.enabled).map(toStremioCatalog),
    behaviorHints: { configurable: true },
  });
});

app.get('/:uid/configure', (c) => c.redirect('/configure'));

const CATALOG_PATH = /^\/[^/]+\/catalog\/([^/]*)\/([^/]+?)(?:\/([^/]+?))?\.json$/;

const decode = (part = '') => {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
};

async function catalogHandler(c: Context) {
  const user = getUser(c.req.param('uid') ?? '');
  if (!user) return c.json({ metas: [] }, 404);
  const [, type, id, extraPart] = (CATALOG_PATH.exec(c.req.path) ?? []).map((part) => decode(part));
  const extra = new URLSearchParams(extraPart ?? '');
  const row = user.rows.find((r) => r.enabled && r.id === id && stremioCatalogType(r.type) === type);
  if (!row) return c.json({ metas: [] });

  const skip = Math.max(0, Math.floor(Number(extra.get('skip')) || 0));
  try {
    return c.json({ metas: await rowItems(user, row, skip, CATALOG_PAGE_SIZE), cacheMaxAge: CACHE_TTL_MS / 1000 });
  } catch (err) {
    console.error(`Catalog ${row.type}/${row.id} failed:`, err);
    return c.json({ metas: [] });
  }
}

app.get('/:uid/catalog/*', cors(), catalogHandler);

app.get('/:uid/stream/*', cors(), async (c) => {
  const user = getUser(c.req.param('uid') ?? '');
  const match = /\/stream\/(movie|series)\/([^/]+)\.json$/.exec(c.req.path);
  if (!user?.settings.streamActions || !match) return c.json({ streams: [] });
  try {
    const streams = await actionStreams(user, config.baseUrl, match[1] as StremioType, decodeURIComponent(match[2]));
    return c.json({ streams, cacheMaxAge: 0 });
  } catch (err) {
    console.error('Trakt buttons failed:', err);
    return c.json({ streams: [] });
  }
});

app.get('/:uid/meta/*', cors(), async (c) => {
  const user = getUser(c.req.param('uid') ?? '');
  const match = /\/meta\/(movie|series)\/([^/]+)\.json$/.exec(c.req.path);
  if (!user || !servesTitlePages(user.settings) || !match) return c.json({ meta: null }, 404);
  const type = match[1] as StremioType;
  const id = decode(match[2]);
  try {
    const meta = id.startsWith(ACTION_PREFIX) ? await actionMeta(user, type, id) : await titleMeta(user, type, id);
    return meta ? c.json({ meta, cacheMaxAge: 0 }) : c.json({ meta: null }, 404);
  } catch (err) {
    console.error('Trakt title page failed:', err);
    return c.json({ meta: null }, 404);
  }
});

app.get('/:uid/action/:action/:type/:imdb/:stars?', async (c) => {
  const clip = (name: string) => c.redirect(`${config.baseUrl}/actions/${name}.mp4`);
  const user = getUser(c.req.param('uid'));
  const action = c.req.param('action') as Action;
  const type = c.req.param('type') as StremioType;
  const imdb = c.req.param('imdb');
  if (!user || !ACTIONS.includes(action) || !['movie', 'series'].includes(type) || !/^tt\d+$/.test(imdb))
    return clip('failed');
  try {
    return clip(await runAction(user, action, type, imdb, Number(c.req.param('stars')) || 0));
  } catch (err) {
    console.error(`Trakt ${action} failed:`, err);
    return clip('failed');
  }
});
