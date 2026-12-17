import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { app } from '../src/app.ts';
import { getUser, saveRows, upsertUser } from '../src/db.ts';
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
  assert.deepEqual(await res.json(), { showRatings: false, streamActions: true, titleChips: false });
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
      added: false,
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

test('a list is still added when Trakt refuses the like', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) =>
    init?.method === 'POST' ? new Response('', { status: 422 }) : Response.json(listJson('Mine', 'tester', 33)),
  );
  assert.equal((await api('/api/public-lists', 'POST', { user: 'tester', id: '33', like: true })).status, 204);
  const rows = await (await api('/api/rows')).json();
  assert.ok(rows.some((r: Row) => r.id === 'list.tester.33'));
  assert.equal((await api('/api/public-lists/tester/33', 'DELETE')).status, 204);
  fetchMock.mock.restore();
});

test('adding a public list makes it a row, and likes it on Trakt only when asked', async () => {
  const likes: string[] = [];
  const fetchMock = traktStub(likes);
  assert.equal((await api('/api/public-lists', 'POST', { user: '../x', id: '11' })).status, 400);
  assert.equal((await api('/api/public-lists', 'POST', { user: 'gone', id: '9' })).status, 404);
  assert.equal((await api('/api/public-lists', 'POST', { user: 'gary', id: '11', like: false })).status, 204);
  assert.deepEqual(likes, []);
  const rows = await (await api('/api/rows')).json();
  const added = rows.filter((r: Row) => r.id === 'list.gary.11');
  assert.deepEqual(
    added.map((r: Row) => [r.type, r.enabled, r.name]),
    [
      ['all', true, 'A24 (gary)'],
      ['movie', false, 'A24 (gary)'],
      ['series', false, 'A24 (gary)'],
    ],
  );
  const browse = await (await api('/api/public-lists?kind=popular')).json();
  assert.equal(browse.lists[0].added, true);

  await api('/api/public-lists', 'POST', { user: 'gary', id: '11', like: true });
  assert.deepEqual(likes, ['/users/gary/lists/11/like']);

  assert.equal((await api('/api/public-lists/gary/11', 'DELETE')).status, 204);
  const after = await (await api('/api/rows')).json();
  assert.ok(!after.some((r: Row) => r.id === 'list.gary.11'));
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
  const browse = async () => (await (await api('/api/public-lists?kind=trending')).json()).lists[0];
  const card = await browse();
  assert.equal((await api('/api/public-lists', 'POST', { user: card.user, id: card.id, like: true })).status, 204);
  assert.equal((await browse()).added, true);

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
  assert.equal((await api(`/api/public-lists/${card.user}/44`, 'DELETE')).status, 204);
  assert.equal((await browse()).added, false);
  fetchMock.mock.restore();
});

test('names saved with a "(null)" owner are cleaned up when the app starts', async () => {
  saveRows(user.id, [row('list.null.7', { name: 'IMDB Top (null)' }), row('list.sam.8', { name: 'Noir (sam)' })]);
  const restarted = '../src/db.ts?restarted';
  await import(restarted);
  const manifest = await (await app.request(`/${user.id}/manifest.json`)).json();
  assert.deepEqual(
    manifest.catalogs.map((c: { name: string }) => c.name),
    ['IMDB Top', 'Noir (sam)'],
  );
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
  for (const id of ['55', '56']) await api(`/api/public-lists/gary/${id}`, 'DELETE');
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
      ['smart.x', false, true],
    ],
  );
  const restored = mergeRows([{ ...saved[1], removed: false }], discovered);
  assert.equal(restored[0].removed, undefined);
});

test('saving a removed public list drops it, unless Trakt still lists it as liked', async () => {
  let liked = false;
  const fetchMock = mock.method(globalThis, 'fetch', async (url: string) => {
    const { pathname } = new URL(String(url));
    if (pathname === '/users/gary/lists/66') return Response.json(listJson('Gone', 'gary', 66));
    if (pathname === '/users/likes/lists') return Response.json(liked ? [{ list: listJson('Gone', 'gary', 66) }] : []);
    return Response.json([]);
  });
  const removeAndSave = async () => {
    await api('/api/public-lists', 'POST', { user: 'gary', id: '66' });
    const rows: Row[] = await (await api('/api/rows')).json();
    const body = rows.map((r) => (r.id === 'list.gary.66' ? { ...r, removed: true } : r));
    const saved: Row[] = await (await api('/api/rows', 'PUT', body)).json();
    assert.deepEqual(getUser(user.id)?.lists, []);
    return saved.filter((r) => r.id === 'list.gary.66');
  };
  assert.deepEqual(await removeAndSave(), []);
  liked = true;
  assert.ok((await removeAndSave()).every((r) => r.removed && !r.enabled));
  const reloaded: Row[] = await (await api('/api/rows')).json();
  assert.ok(reloaded.find((r) => r.id === 'list.gary.66')?.removed);
  fetchMock.mock.restore();
});
