import assert from 'node:assert/strict';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { mock, test } from 'node:test';
import { app } from '../src/app.ts';
import { config, version } from '../src/config.ts';
import { getUser, saveLists, saveRows, upsertUser } from '../src/db.ts';
import { mergeRows } from '../src/rows.ts';
import type { Row } from '../src/types.ts';

const user = upsertUser(
  { slug: 'tester', uuid: 'tester-uuid' },
  { accessToken: 'access', refreshToken: 'refresh', expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000 },
);
const cookie = { Cookie: `uid=${user.id}` };

const row = (id: string, overrides: Partial<Row> = {}): Row => ({
  id,
  type: 'movie',
  name: id,
  source: { kind: 'watchlist' },
  enabled: true,
  sort: 'rank',
  hideWatched: false,
  ...overrides,
});

test('health answers ok', async () => {
  const res = await app.request('/health');
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'ok');
});

test('configure page only runs its own scripts and refuses framing', async () => {
  const res = await app.request('/configure');
  const csp = res.headers.get('Content-Security-Policy') ?? '';
  assert.match(csp, /script-src 'self'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
});

test('unknown addon URLs reveal nothing', async () => {
  assert.equal((await app.request('/not-a-user/manifest.json')).status, 404);
  const catalog = await app.request('/not-a-user/catalog/movie/watchlist.json');
  assert.deepEqual(await catalog.json(), { metas: [] });
});

test('privacy page says what is stored and how to delete it', async () => {
  const res = await app.request('/privacy');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('Content-Security-Policy') ?? '', /frame-ancestors 'none'/);
  assert.match(await res.text(), /Delete my data/);
  assert.match(await (await app.request('/configure')).text(), /href="\/privacy"/);
});

test('configure API needs the sign-in cookie', async () => {
  for (const [method, path] of [
    ['GET', '/api/me'],
    ['GET', '/api/rows'],
    ['PUT', '/api/settings'],
    ['POST', '/api/delete-account'],
  ]) {
    assert.equal((await app.request(path, { method })).status, 401, `${method} ${path}`);
  }
});

test('settings keep only known boolean values', async () => {
  const res = await app.request('/api/settings', {
    method: 'PUT',
    headers: { ...cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ streamActions: true, showRatings: 'yes', admin: true }),
  });
  assert.deepEqual(await res.json(), {
    showRatings: false,
    streamActions: true,
    titleChips: false,
    markWatched: false,
    myActivity: false,
    communityStats: false,
    topComment: false,
  });
});

test('the public manifest asks Stremio to configure before installing', async () => {
  const res = await app.request('/manifest.json');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), '*');
  const manifest = await res.json();
  assert.equal(manifest.id, 'community.traktio');
  assert.deepEqual(manifest.catalogs, []);
  assert.deepEqual(manifest.behaviorHints, { configurable: true, configurationRequired: true });
  assert.equal(manifest.stremioAddonsConfig.issuer, 'https://stremio-addons.net');
});

test('manifest lists enabled rows and the resources settings turn on', async () => {
  saveRows(user.id, [row('watchlist'), row('trending', { enabled: false })]);
  const manifest = await (await app.request(`/${user.id}/manifest.json`)).json();
  assert.deepEqual(
    manifest.catalogs.map((c: { id: string }) => c.id),
    ['watchlist'],
  );
  assert.ok(manifest.resources.some((r: { name?: string }) => r.name === 'stream'));
});

test('mergeRows applies saved order and names, and drops what Trakt no longer has', () => {
  const discovered = [row('a'), row('b'), row('c')];
  const saved = [
    { type: 'movie', id: 'c', name: '  Renamed  ', enabled: false },
    { type: 'movie', id: 'gone' },
    { type: 'movie', id: 'c', name: 'duplicate' },
    { type: 'movie', id: 'a', name: 'x'.repeat(500), sort: 'nonsense', hideWatched: 'yes' },
    'junk',
  ];
  const merged = mergeRows(saved, discovered);
  assert.deepEqual(
    merged.map((r) => r.id),
    ['c', 'a', 'b'],
  );
  assert.equal(merged[0].name, 'Renamed');
  assert.equal(merged[0].enabled, false);
  assert.equal(merged[1].name.length, 100);
  assert.equal(merged[1].sort, 'rank');
  assert.equal(merged[1].hideWatched, false);
});

test('one address can only start a few sign-ins', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () =>
    Response.json({
      device_code: 'd',
      user_code: 'U',
      verification_url: 'https://trakt.tv/activate',
      expires_in: 600,
      interval: 5,
    }),
  );
  const start = (ip: string) => app.request('/auth/device', { method: 'POST', headers: { 'CF-Connecting-IP': ip } });
  const statuses = [];
  for (let i = 0; i < 11; i++) statuses.push((await start('203.0.113.1')).status);
  assert.deepEqual(statuses, [...Array(10).fill(200), 429]);
  assert.equal((await start('203.0.113.2')).status, 200, 'other visitors are unaffected');
  fetchMock.mock.restore();
});

test('a row ends when Trakt keeps returning the same page', async () => {
  saveRows(user.id, [row('upnext', { type: 'series', source: { kind: 'upnext' } })]);
  const fetchMock = mock.method(globalThis, 'fetch', async () =>
    Response.json([{ show: { title: 'Show', ids: { imdb: 'tt1' } } }]),
  );
  const res = await app.request(`/${user.id}/catalog/series/upnext.json`);
  assert.deepEqual(
    (await res.json()).metas.map((m: { id: string }) => m.id),
    ['tt1'],
  );
  assert.ok(fetchMock.mock.callCount() <= 2, `${fetchMock.mock.callCount()} Trakt calls`);
  fetchMock.mock.restore();
});

test('a row keeps its last items for every request when Trakt fails after they expire', async () => {
  saveRows(user.id, [row('history', { source: { kind: 'history' } })]);
  const ids = async () =>
    (await (await app.request(`/${user.id}/catalog/movie/history.json`)).json()).metas.map((m: { id: string }) => m.id);
  let fetchMock = mock.method(globalThis, 'fetch', async (url: string) =>
    Response.json(String(url).includes('page=1') ? [{ movie: { title: 'Film', ids: { imdb: 'tt7' } } }] : []),
  );
  assert.deepEqual(await ids(), ['tt7']);
  fetchMock.mock.restore();

  const later = Date.now() + 60 * 60 * 1000;
  const clock = mock.method(Date, 'now', () => later);
  fetchMock = mock.method(globalThis, 'fetch', async () => new Response('down', { status: 503 }));
  assert.deepEqual(await Promise.all([ids(), ids()]), [['tt7'], ['tt7']]);
  fetchMock.mock.restore();
  clock.mock.restore();
});

test('title page actions reject unknown actions and out-of-range stars', async () => {
  await app.request('/api/settings', {
    method: 'PUT',
    headers: { ...cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ titleChips: true }),
  });
  const ratings: unknown[] = [];
  const fetchMock = mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    if (String(url).endsWith('/sync/ratings')) ratings.push(JSON.parse(String(init?.body)));
    return Response.json(
      String(url).endsWith('cinemeta.strem.io/meta/movie/tt1.json') ? { meta: { id: 'tt1', name: 'Film' } } : [],
    );
  });
  const meta = (id: string) => app.request(`/${user.id}/meta/movie/${id}.json`);
  assert.equal((await meta('traktio:constructor:tt1')).status, 404);
  const rated = await meta('traktio:rate:tt1:-1');
  assert.equal(rated.status, 200);
  assert.match((await rated.json()).meta.description, /· ★$/);
  assert.deepEqual(ratings, [{ movies: [{ ids: { imdb: 'tt1' }, rating: 2 }] }]);
  assert.equal((await meta('%E0')).status, 404);
  fetchMock.mock.restore();
});

const listJson = (name: string, user: string | null, id: number) => ({
  name,
  item_count: 40,
  likes: 1200,
  ids: { trakt: id, slug: name.toLowerCase() },
  user: { ids: { slug: user } },
});

function traktStub(likes: string[] = []) {
  return mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    const path = new URL(String(url)).pathname;
    if (init?.method === 'POST' && path.endsWith('/like')) {
      likes.push(path);
      return new Response(null, { status: 204 });
    }
    if (path === '/lists/popular') return Response.json([{ list: listJson('A24', 'gary', 11) }]);
    if (path === '/search/list') return Response.json([{ type: 'list', list: listJson('Noir', 'sam', 22) }]);
    if (path === '/users/gone/lists/9') return new Response('', { status: 404 });
    if (path === '/users/gary/lists/11') return Response.json(listJson('A24', 'gary', 11));
    if (path === '/users/gary/lists/11/items/movie,show')
      return Response.json([
        { movie: { title: 'One', ids: { imdb: 'tt1' } } },
        { show: { title: 'Two', ids: { imdb: 'tt2' } } },
      ]);
    return Response.json([]);
  });
}

const api = (path: string, method = 'GET', body?: unknown) =>
  app.request(path, {
    method,
    headers: { ...cookie, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

test('public lists show posters and come from the cache the second time', async () => {
  const fetchMock = traktStub();
  const first = await (await api('/api/public-lists?kind=popular')).json();
  assert.deepEqual(first.lists, [
    {
      user: 'gary',
      id: '11',
      name: 'A24',
      itemCount: 40,
      likes: 1200,
      posters: ['tt1', 'tt2'].map((id) => `https://images.metahub.space/poster/medium/${id}/img`),
    },
  ]);
  const calls = fetchMock.mock.callCount();
  await api('/api/public-lists?kind=popular');
  assert.equal(fetchMock.mock.callCount(), calls, 'served from cache');
  const search = await (await api('/api/public-lists?kind=search&query=noir')).json();
  assert.deepEqual(
    search.lists.map((l: { name: string }) => l.name),
    ['Noir'],
  );
  assert.equal((await api('/api/public-lists?kind=nonsense')).status, 400);
  fetchMock.mock.restore();
});

test('a public list shows its titles before you add it', async () => {
  const fetchMock = traktStub();
  const { metas } = await (await api('/api/public-lists/gary/11')).json();
  assert.deepEqual(
    metas.map((m: { id: string; type: string; name: string }) => [m.id, m.type, m.name]),
    [
      ['tt1', 'movie', 'One'],
      ['tt2', 'series', 'Two'],
    ],
  );
  assert.equal(metas[0].poster, 'https://images.metahub.space/poster/medium/tt1/img');
  assert.equal((await api('/api/public-lists/..%2Fx/11')).status, 400);
  fetchMock.mock.restore();
});

test('a list one user previews is never shown to another', async () => {
  const other = upsertUser(
    { slug: 'other', uuid: 'other-uuid' },
    { accessToken: 'other-access', refreshToken: 'r', expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000 },
  );
  const fetchMock = mock.method(globalThis, 'fetch', async (_url: string, init?: RequestInit) =>
    new Headers(init?.headers).get('Authorization') === 'Bearer access'
      ? Response.json([{ movie: { title: 'Secret', ids: { imdb: 'tt9' } } }])
      : new Response('', { status: 404 }),
  );
  assert.match(await (await api('/api/public-lists/tester/42')).text(), /Secret/);
  const theirs = await app.request('/api/public-lists/tester/42', { headers: { Cookie: `uid=${other.id}` } });
  assert.doesNotMatch(await theirs.text(), /Secret/);
  fetchMock.mock.restore();
});

test('a like Trakt refuses is reported, and liked lists are marked', async () => {
  let status = 422;
  const fetchMock = mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') return new Response(status === 204 ? null : '', { status });
    const likes = new URL(String(url)).pathname === '/users/likes/lists' && status === 204;
    return Response.json(likes ? [{ list: listJson('Mine', 'sam', 33) }] : []);
  });
  const like = async () => (await api('/api/public-lists/sam/33/like', 'POST')).status;
  assert.equal(await like(), 502);
  status = 204;
  assert.equal(await like(), 204);
  const rows: Row[] = await (await api('/api/rows')).json();
  assert.equal(rows.find((r) => r.id === 'list.sam.33')?.liked, true);
  assert.equal(rows.find((r) => r.id === 'watchlist')?.liked, undefined);
  fetchMock.mock.restore();
});

test('adding a public list makes it a row, and liking it is a separate step', async () => {
  const likes: string[] = [];
  const fetchMock = traktStub(likes);
  assert.equal((await api('/api/public-lists', 'POST', { user: '../x', id: '11' })).status, 400);
  assert.equal((await api('/api/public-lists', 'POST', { user: 'gone', id: '9' })).status, 404);
  assert.equal((await api('/api/public-lists', 'POST', { user: 'gary', id: '11' })).status, 204);
  assert.deepEqual(likes, []);
  assert.equal((await api('/api/public-lists/gary/11/like', 'POST')).status, 204);
  assert.equal((await api('/api/public-lists/..%2Fx/11/like', 'POST')).status, 400);
  assert.deepEqual(likes, ['/users/gary/lists/11/like']);
  const rows = await (await api('/api/rows')).json();
  const added = rows.filter((r: Row) => r.id === 'list.gary.11');
  assert.deepEqual(
    added.map((r: Row) => [r.type, r.enabled, r.name]),
    [
      ['all', true, 'A24'],
      ['movie', false, 'A24'],
      ['series', false, 'A24'],
    ],
  );
  saveLists(user.id, []);
  fetchMock.mock.restore();
});

test('a list whose owner has no Trakt slug can be previewed, added, liked and served', async () => {
  const paths: string[] = [];
  const top = listJson('Top Rated', null, 44);
  const fetchMock = mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    const { pathname } = new URL(String(url));
    if (pathname.includes('/44')) paths.push(`${init?.method ?? 'GET'} ${pathname}`);
    if (init?.method === 'POST') return new Response(null, { status: 204 });
    if (pathname === '/lists/trending') return Response.json([{ list: top }]);
    if (pathname === '/lists/44') return Response.json(top);
    if (pathname.startsWith('/lists/44/items'))
      return Response.json([{ movie: { title: 'One', ids: { imdb: 'tt1' } } }]);
    return Response.json([]);
  });
  const [card] = (await (await api('/api/public-lists?kind=trending')).json()).lists;
  assert.equal((await api('/api/public-lists', 'POST', { user: card.user, id: card.id })).status, 204);
  assert.equal((await api(`/api/public-lists/${card.user}/${card.id}/like`, 'POST')).status, 204);

  const rows: Row[] = await (await api('/api/rows')).json();
  const added = rows.find((r) => r.source.kind === 'list' && r.source.id === '44');
  assert.equal(added?.name, 'Top Rated');
  await api('/api/rows', 'PUT', rows);
  const catalog = await (await app.request(`/${user.id}/catalog/Trakt/${added?.id}.json`)).json();
  assert.equal(catalog.metas[0].id, 'tt1');
  assert.deepEqual(
    [...new Set(paths)],
    [
      'GET /lists/44/items/movie,show',
      'GET /lists/44',
      'POST /lists/44/like',
      'GET /lists/44/items/movie,show/rank/asc',
    ],
  );
  saveLists(user.id, []);
  fetchMock.mock.restore();
});

test('owners saved in list names are dropped once, when the app first starts', async () => {
  const listRow = (owner: string | null, name: string) =>
    row(`list.${owner}.${name}`, { name, source: { kind: 'list', user: owner as string, id: '7' } });
  saveRows(user.id, [
    listRow(null, 'IMDB Top (null)'),
    listRow('sam', 'Noir (sam)'),
    listRow('sam', 'Dune (2021)'),
    row('watchlist', { name: 'Mine (sam)' }),
  ]);
  const names = async () =>
    (await (await app.request(`/${user.id}/manifest.json`)).json()).catalogs.map((c: { name: string }) => c.name);
  const restart = (n: number) => import(`../src/db.ts?restart=${n}`);
  const db = new DatabaseSync(join(config.dataDir, 'traktio.db'));
  db.exec('PRAGMA user_version = 0');
  db.close();
  await restart(1);
  assert.deepEqual(await names(), ['IMDB Top', 'Noir', 'Dune (2021)', 'Mine (sam)']);
  saveRows(user.id, [listRow('sam', 'Best of (sam)')]);
  await restart(2);
  assert.deepEqual(await names(), ['Best of (sam)'], 'names are only cleaned once');
});

test('lists added at the same time are all kept, each once', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async (url: string) => {
    const id = Number(new URL(String(url)).pathname.split('/').pop());
    return Response.json(listJson(`List ${id}`, 'gary', id));
  });
  const add = (owner: string, id: string) => api('/api/public-lists', 'POST', { user: owner, id });
  await Promise.all([add('gary', '55'), add('gary', '56'), add('null', '55')]);
  assert.deepEqual(
    getUser(user.id)
      ?.lists.map((list) => `${list.user}/${list.id}`)
      .sort(),
    ['gary/55', 'gary/56'],
  );
  saveLists(user.id, []);
  fetchMock.mock.restore();
});

test('only a refused token asks the user to reconnect, not a Trakt outage', async () => {
  const reconnect = async (name: string, status: number) => {
    const expired = upsertUser(
      { slug: name, uuid: `${name}-uuid` },
      { accessToken: 'old', refreshToken: 'r', expiresAt: 0 },
    );
    const fetchMock = mock.method(globalThis, 'fetch', async () => new Response('', { status }));
    const me = await (await app.request('/api/me', { headers: { Cookie: `uid=${expired.id}` } })).json();
    fetchMock.mock.restore();
    return me.reconnect;
  };
  assert.equal(await reconnect('outage', 503), false);
  assert.equal(await reconnect('refused', 400), true);
});

test('smart, liked and personal lists can be removed and restored; built-in rows cannot', () => {
  const smart = row('smart.x', { source: { kind: 'smart', slug: 'x' } });
  const discovered = [row('watchlist'), smart];
  const saved = mergeRows(
    discovered.map((r) => ({ ...r, removed: true })),
    discovered,
  );
  assert.deepEqual(
    saved.map((r) => [r.id, r.enabled, r.removed]),
    [
      ['watchlist', true, undefined],
      ['smart.x', true, true],
    ],
  );
  const restored = mergeRows([{ ...saved[1], removed: false }], discovered);
  assert.deepEqual([restored[0].enabled, restored[0].removed], [true, undefined]);
});

test('a removed public list leaves Stremio on save and can be restored as it was', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async (url: string) =>
    Response.json(new URL(String(url)).pathname === '/users/gary/lists/66' ? listJson('Gone', 'gary', 66) : []),
  );
  const setRemoved = async (removed: boolean) => {
    const rows: Row[] = await (await api('/api/rows')).json();
    await api(
      '/api/rows',
      'PUT',
      rows.map((r) => (r.id === 'list.gary.66' ? { ...r, removed } : r)),
    );
    const { catalogs } = await (await app.request(`/${user.id}/manifest.json`)).json();
    return catalogs.some((c: { id: string }) => c.id === 'list.gary.66');
  };
  await api('/api/public-lists', 'POST', { user: 'gary', id: '66' });
  assert.equal(await setRemoved(false), true);
  assert.equal(await setRemoved(true), false);
  assert.equal(await setRemoved(false), true);
  saveLists(user.id, []);
  fetchMock.mock.restore();
});

test('manifests carry the release version, newer than any earlier per-user version', async () => {
  assert.equal((await (await app.request('/manifest.json')).json()).version, version);
  const mine = (await (await app.request(`/${user.id}/manifest.json`)).json()).version;
  assert.equal(mine, version);
  const [major, minor] = mine.split('.').map(Number);
  assert.ok(major > 0 || minor > 2, `${mine} sorts above the 0.2.<timestamp> versions installed before`);
});

test('unliking a list keeps it in Traktio', async () => {
  const calls: string[] = [];
  let liked = true;
  const noir = listJson('Noir', 'sam', 77);
  const fetchMock = mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    const { pathname } = new URL(String(url));
    if (init?.method) {
      calls.push(`${init.method} ${pathname}`);
      liked = false;
      return new Response(null, { status: 204 });
    }
    if (pathname === '/users/likes/lists') return Response.json(liked ? [{ list: noir }] : []);
    if (pathname === '/users/sam/lists/77') return Response.json(noir);
    return Response.json([]);
  });
  assert.equal((await api('/api/public-lists/sam/77/like', 'DELETE')).status, 204);
  assert.deepEqual(calls, ['DELETE /users/sam/lists/77/like']);
  const rows: Row[] = await (await api('/api/rows')).json();
  const kept = rows.find((r) => r.id === 'list.sam.77');
  assert.deepEqual([kept?.name, kept?.liked], ['Noir', undefined]);
  saveLists(user.id, []);
  fetchMock.mock.restore();
});

test('a failed unlike still keeps the list in Traktio', async () => {
  const noir = listJson('Noir', 'sam', 78);
  const fetchMock = mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    if (init?.method === 'DELETE') throw new Error('timed out');
    const { pathname } = new URL(String(url));
    return Response.json(pathname === '/users/sam/lists/78' ? noir : []);
  });
  assert.equal((await api('/api/public-lists/sam/78/like', 'DELETE')).status, 500);
  assert.deepEqual(
    getUser(user.id)?.lists.map((list) => list.id),
    ['78'],
  );
  saveLists(user.id, []);
  fetchMock.mock.restore();
});

const OFF = {
  showRatings: false,
  streamActions: false,
  titleChips: false,
  markWatched: false,
  myActivity: false,
  communityStats: false,
  topComment: false,
};

const HISTORY_CHANGED = { added: { movies: 1, episodes: 1 }, deleted: { movies: 1, episodes: 1 } };

function traktRoutes(
  routes: Record<string, unknown>,
  posts: Record<string, unknown[]> = {},
  written: unknown = HISTORY_CHANGED,
) {
  return mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    const { pathname } = new URL(String(url));
    if (init?.method === 'POST') {
      (posts[pathname] ??= []).push(JSON.parse(String(init.body)));
      return Response.json(written, { status: 201 });
    }
    const key = Object.keys(routes).find((route) => String(url).includes(route));
    const value = key ? routes[key] : [];
    if (typeof value === 'function') return value();
    return value instanceof Response ? value : Response.json(value);
  });
}

test('mark as watched turns on streams and title pages; your activity and stats turn on title pages', async () => {
  const resources = async () =>
    (await (await app.request(`/${user.id}/manifest.json`)).json()).resources.map((r: string | { name: string }) =>
      typeof r === 'string' ? r : r.name,
    );
  await api('/api/settings', 'PUT', { ...OFF, markWatched: true });
  assert.deepEqual(await resources(), ['catalog', 'stream', 'meta']);
  await api('/api/settings', 'PUT', { ...OFF, myActivity: true });
  assert.deepEqual(await resources(), ['catalog', 'meta']);
  await api('/api/settings', 'PUT', { ...OFF, communityStats: true });
  assert.deepEqual(await resources(), ['catalog', 'meta']);
});

test('the stream list marks an episode watched once, then removes only its last play', async () => {
  await api('/api/settings', 'PUT', { ...OFF, markWatched: true });
  let watched = false;
  const posts: Record<string, unknown[]> = {};
  const fetchMock = traktRoutes(
    {
      '/shows/tt5/progress/watched': () =>
        Response.json({
          aired: 2,
          completed: watched ? 1 : 0,
          seasons: [
            {
              number: 1,
              episodes: [
                { number: 1, completed: watched },
                { number: 2, completed: false },
              ],
            },
          ],
        }),
      '/shows/tt5/seasons/1/episodes/1': { ids: { trakt: 99 } },
      '/sync/history/episodes/99': [{ id: 555 }],
    },
    posts,
  );
  const streams = async () => (await (await app.request(`/${user.id}/stream/series/tt5:1:1.json`)).json()).streams;
  const [mark] = await streams();
  assert.equal(mark.title, 'Mark episode as watched');
  const res = await app.request(new URL(mark.url).pathname);
  assert.equal(res.headers.get('Location'), `${config.baseUrl}/actions/marked-watched.mp4`);
  await app.request(new URL(mark.url).pathname, { method: 'HEAD' });
  assert.deepEqual(posts['/sync/history'], [
    { shows: [{ ids: { imdb: 'tt5' }, seasons: [{ number: 1, episodes: [{ number: 1 }] }] }] },
  ]);
  watched = true;
  const [unmark] = await streams();
  assert.equal(unmark.title, '✓ Episode watched · Mark unwatched');
  await app.request(new URL(unmark.url).pathname);
  assert.deepEqual(posts['/sync/history/remove'], [{ ids: [555] }]);
  fetchMock.mock.restore();
});

test('a movie page shows your plays and rating, and removes the last play', async () => {
  await api('/api/settings', 'PUT', { ...OFF, markWatched: true, myActivity: true });
  const posts: Record<string, unknown[]> = {};
  const fetchMock = traktRoutes(
    {
      'cinemeta.strem.io/meta/movie/tt31.json': { meta: { id: 'tt31', name: 'Film' } },
      '/sync/watched/movies': [
        { plays: 2, last_watched_at: '2026-03-03T20:00:00.000Z', movie: { ids: { imdb: 'tt31' } } },
      ],
      '/sync/ratings/movies': [{ rating: 8, movie: { ids: { imdb: 'tt31' } } }],
      '/search/imdb/tt31': [{ movie: { ids: { slug: 'film' } } }],
      '/movies/tt31': { ids: { trakt: 31 } },
      '/sync/history/movies/31': [{ id: 777 }],
    },
    posts,
  );
  const { meta } = await (await app.request(`/${user.id}/meta/movie/tt31.json`)).json();
  const links = (category: string) =>
    meta.links
      .filter((l: { category: string }) => l.category === category)
      .map((l: { name: string; url: string }) => [l.name, l.url]);
  assert.deepEqual(links('Your Trakt'), [
    ['✓ Watched 2 times · 3 Mar 2026 · Undo last play', 'stremio:///detail/movie/traktio:unwatched:tt31'],
    ['Your rating ★★★★', 'https://trakt.tv/movies/film'],
  ]);
  const done = await (await app.request(`/${user.id}/meta/movie/traktio:unwatched:tt31.json`)).json();
  assert.equal(done.meta.name, 'Removed from your Trakt history');
  assert.deepEqual(posts['/sync/history/remove'], [{ ids: [777] }]);
  fetchMock.mock.restore();
});

test('a show page shows how many episodes you have watched', async () => {
  await api('/api/settings', 'PUT', { ...OFF, markWatched: true, myActivity: true });
  const fetchMock = traktRoutes({
    'cinemeta.strem.io/meta/series/tt32.json': { meta: { id: 'tt32', name: 'Show' } },
    '/shows/tt32/progress/watched': { aired: 20, completed: 12, last_watched_at: '2026-03-03T20:00:00.000Z' },
    '/search/imdb/tt32': [{ show: { ids: { slug: 'show' } } }],
  });
  const { meta } = await (await app.request(`/${user.id}/meta/series/tt32.json`)).json();
  assert.deepEqual(
    meta.links.map((l: { category: string; name: string }) => [l.category, l.name]),
    [['Your Trakt', 'Watched 12 of 20 episodes · 3 Mar 2026']],
  );
  fetchMock.mock.restore();
});

test('Trakt stats show counts, and the top comment skips spoilers', async () => {
  await api('/api/settings', 'PUT', { ...OFF, communityStats: true, topComment: true });
  const fetchMock = traktRoutes({
    'cinemeta.strem.io/meta/movie/tt41.json': { meta: { id: 'tt41', name: 'Film', description: 'A film.' } },
    '/movies/tt41/stats': { watchers: 48_200, plays: 999_600, lists: 9_100, collectors: 1, comments: 2, votes: 5 },
    '/movies/tt41/comments': [
      { comment: 'The twist is he was dead', spoiler: true, user: { username: 'amy' } },
      { comment: 'Gorgeous film.', spoiler: false, user: { username: 'sam' } },
    ],
    '/search/imdb/tt41': [{ movie: { ids: { slug: 'film' } } }],
  });
  const { meta } = await (await app.request(`/${user.id}/meta/movie/tt41.json`)).json();
  assert.deepEqual(
    meta.links.map((l: { category: string; name: string }) => [l.category, l.name]),
    [['Trakt', '48k watchers · 1M plays · 9.1k lists']],
  );
  assert.equal(meta.description, 'A film.\n\n“Gorgeous film.” — sam (Trakt)');
  fetchMock.mock.restore();
});

test('Friends Activity shows what friends watched, newest first, once per title', async () => {
  saveRows(user.id, [row('friends', { type: 'all', source: { kind: 'friends' } })]);
  const fetchMock = traktRoutes({
    '/users/me/friends': [
      { user: { ids: { slug: 'amy' } } },
      { user: { ids: { slug: 'ben' } } },
      { user: { ids: { slug: 'shy' } } },
    ],
    '/users/amy/history': [
      { watched_at: '2026-12-20T10:00:00.000Z', movie: { title: 'A', ids: { imdb: 'tt51' } } },
      { watched_at: '2026-12-01T10:00:00.000Z', show: { title: 'S', ids: { imdb: 'tt52' } } },
    ],
    '/users/ben/history': [{ watched_at: '2026-12-21T10:00:00.000Z', show: { title: 'S', ids: { imdb: 'tt52' } } }],
    '/users/shy/history': new Response('', { status: 401 }),
  });
  const res = await app.request(`/${user.id}/catalog/Trakt/friends.json`);
  assert.deepEqual(
    (await res.json()).metas.map((m: { id: string }) => m.id),
    ['tt52', 'tt51'],
  );
  fetchMock.mock.restore();
});

test('marking watched fails when Trakt has no match for the title', async () => {
  await api('/api/settings', 'PUT', { ...OFF, markWatched: true });
  const fetchMock = traktRoutes(
    {},
    {},
    { added: { movies: 0, episodes: 0 }, not_found: { movies: [{ ids: { imdb: 'tt61' } }] } },
  );
  const res = await app.request(`/${user.id}/action/watched/movie/tt61`);
  assert.equal(res.headers.get('Location'), `${config.baseUrl}/actions/failed.mp4`);
  fetchMock.mock.restore();
});

test('marking a movie watched again does not add a second play', async () => {
  await api('/api/settings', 'PUT', { ...OFF, markWatched: true });
  const posts: Record<string, unknown[]> = {};
  const fetchMock = traktRoutes({ '/sync/watched/movies': [{ plays: 1, movie: { ids: { imdb: 'tt71' } } }] }, posts);
  const res = await app.request(`/${user.id}/action/watched/movie/tt71`);
  assert.equal(res.headers.get('Location'), `${config.baseUrl}/actions/marked-watched.mp4`);
  assert.equal(posts['/sync/history'], undefined);
  fetchMock.mock.restore();
});

test('a watchlist add Trakt cannot match plays the failed clip', async () => {
  const fetchMock = traktRoutes({}, {}, { added: { movies: 0 }, not_found: { movies: [{ ids: { imdb: 'tt72' } }] } });
  const res = await app.request(`/${user.id}/action/watchlist-add/movie/tt72`);
  assert.equal(res.headers.get('Location'), `${config.baseUrl}/actions/failed.mp4`);
  fetchMock.mock.restore();
});

test('stats and the top comment are separate settings', async () => {
  const fetchMock = traktRoutes({
    'cinemeta.strem.io/meta/movie/tt42.json': { meta: { id: 'tt42', name: 'Film', description: 'A film.' } },
    '/movies/tt42/stats': { watchers: 10, plays: 20, lists: 30 },
    '/movies/tt42/comments': [{ comment: 'Lovely.', spoiler: false, user: { username: 'sam' } }],
  });
  await api('/api/settings', 'PUT', { ...OFF, topComment: true });
  const { meta } = await (await app.request(`/${user.id}/meta/movie/tt42.json`)).json();
  assert.equal(meta.description, 'A film.\n\n“Lovely.” — sam (Trakt)');
  assert.deepEqual(meta.links, []);
  fetchMock.mock.restore();
});

test('the stream list offers to undo the last play of a rewatched movie', async () => {
  await api('/api/settings', 'PUT', { ...OFF, markWatched: true });
  const fetchMock = traktRoutes({ '/sync/watched/movies': [{ plays: 3, movie: { ids: { imdb: 'tt81' } } }] });
  const { streams } = await (await app.request(`/${user.id}/stream/movie/tt81.json`)).json();
  assert.deepEqual(
    streams.map((s: { title: string }) => s.title),
    ['✓ Watched 3 times · Undo last play'],
  );
  fetchMock.mock.restore();
});
