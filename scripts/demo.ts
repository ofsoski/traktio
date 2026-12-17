import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { DEFAULT_SETTINGS, type Row, type Settings } from '../src/types.ts';

const PORT = Number(process.env.PORT || 7124);
const PUBLIC = join(import.meta.dirname, '..', 'public');
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

const POSTERS = [
  'tt0816692',
  'tt1375666',
  'tt0468569',
  'tt1160419',
  'tt0137523',
  'tt15398776',
  'tt0903747',
  'tt0944947',
  'tt4574334',
  'tt2861424',
  'tt0367279',
  'tt0141842',
  'tt0306414',
  'tt7366338',
  'tt5753856',
  'tt0110912',
  'tt0133093',
  'tt0114369',
  'tt6751668',
  'tt0407887',
  'tt0482571',
  'tt2582802',
  'tt1392190',
  'tt2543164',
  'tt1856101',
  'tt4975722',
  'tt5052448',
  'tt7784604',
  'tt0245429',
  'tt0361748',
  'tt5013056',
  'tt3783958',
];

const list = (
  id: string,
  name: string,
  source: Row['source'],
  on?: Row['type'],
  types: Row['type'][] = ['all', 'movie', 'series'],
): Row[] =>
  types.map((type) => ({
    id,
    type,
    name,
    source,
    enabled: type === on,
    sort: 'rank',
    hideWatched: false,
  }));

let rows: Row[] = [
  ...list('upnext', 'Up Next', { kind: 'upnext' }, undefined, ['series']),
  ...list('calendar', 'Airing This Week', { kind: 'calendar' }, undefined, ['series']),
  ...list('recommendations', 'Recommended', { kind: 'recommendations' }, 'all'),
  ...list('smart:just-landed', 'Just Landed', { kind: 'smart', slug: 'just-landed' }),
  ...list('list:auteurs', 'The Auteurs', { kind: 'list', user: 'johnsmith', id: '1' }, 'all'),
  ...list('list:a24', 'A24 Essentials', { kind: 'list', user: 'johnsmith', id: '2' }, 'all'),
  ...list('list:critics', 'Critics’ Darlings', { kind: 'list', user: 'johnsmith', id: '3' }, 'all'),
  ...list('list:gems', 'Hidden Gems', { kind: 'list', user: 'johnsmith', id: '4' }, 'all'),
  ...list('watchlist', 'Watchlist', { kind: 'watchlist' }, 'all'),
  ...list('trending', 'Trending', { kind: 'trending' }),
  ...list('popular', 'Popular', { kind: 'popular' }),
  ...list('history', 'Recently Watched', { kind: 'history' }),
  ...list('favorites', 'Favorites', { kind: 'favorites' }),
  ...list('collection', 'Collection', { kind: 'collection' }),
];
let settings: Settings = { ...DEFAULT_SETTINGS };

const seed = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const metas = (id: string) => {
  const start = seed(id) % POSTERS.length;
  return Array.from({ length: 12 }, (_, i) => {
    const imdb = POSTERS[(start + i * 5) % POSTERS.length];
    return { id: imdb, type: 'movie', name: imdb, poster: `https://images.metahub.space/poster/medium/${imdb}/img` };
  });
};

const PUBLIC_LISTS = [
  ['null', 'Official Top Rated Movies', 250, 6500],
  ['garycrawford', 'Every A24 Film', 312, 4100],
  ['cinephile', 'Criterion Closet Picks', 186, 2830],
  ['moviemonk', 'Slow Cinema Starter Pack', 64, 1240],
  ['nightowl', 'Neo-Noir After Dark', 97, 980],
  ['tvaddict', 'Prestige TV, Ranked', 50, 15200],
  ['docfan', 'Documentaries That Stick', 140, 610],
  ...['Horror', 'Sci-Fi', 'Westerns', 'Anime', 'Korean Cinema', 'Comedies', 'Thrillers', 'War Films', 'Musicals']
    .flatMap((genre) => [
      ['listmaker', `Best ${genre} of All Time`, 100, 3000],
      ['weekendwatch', `${genre} for a Rainy Night`, 42, 520],
      ['deepcuts', `Underrated ${genre}`, 75, 310],
      ['oscarbuff', `Award-Winning ${genre}`, 58, 870],
      ['decades', `${genre} of the 2010s`, 120, 1900],
    ])
    .slice(0, 39),
].map(([user, name, itemCount, likes], i) => ({
  user: user as string,
  id: String(100 + i),
  name: name as string,
  itemCount: itemCount as number,
  likes: likes as number,
  posters: metas(String(name))
    .slice(0, 4)
    .map((m) => m.poster),
}));
const addedLists = new Set<string>();

const body = async (req: import('node:http').IncomingMessage) => {
  let text = '';
  for await (const chunk of req) text += chunk;
  return JSON.parse(text || 'null');
};

createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const json = (data: unknown, status = 200) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  };
  const signedOut = (req.headers.referer || '').includes('signed-out');

  if (url.pathname === '/api/me') {
    if (signedOut) return json({ error: 'Not connected' }, 401);
    return json({
      traktUser: 'johnsmith',
      manifestUrl: `http://localhost:${PORT}/demo/manifest.json`,
      settings,
      reconnect: false,
    });
  }
  if (url.pathname === '/demo/manifest.json') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    return json({
      id: 'community.traktio',
      version: '0.1.0',
      name: 'Traktio',
      logo: `http://localhost:${PORT}/logo.png`,
      resources: ['catalog'],
      types: ['movie', 'series'],
      catalogs: rows.filter((r) => r.enabled).map((r) => ({ type: r.type, id: r.id, name: r.name })),
    });
  }
  if (url.pathname === '/api/rows') {
    if (req.method === 'PUT') rows = await body(req);
    return json(rows);
  }
  if (url.pathname === '/api/settings') {
    settings = await body(req);
    return json(settings);
  }
  if (url.pathname === '/api/public-lists') {
    if (req.method === 'POST') {
      const { user, id } = await body(req);
      const added = PUBLIC_LISTS.find((l) => l.user === user && l.id === id);
      if (!added) return json({ error: 'Not found' }, 404);
      addedLists.add(`${user}/${id}`);
      rows.push(
        ...list(
          `list.${user}.${id}`,
          user === 'null' ? added.name : `${added.name} (${user})`,
          { kind: 'list', user, id },
          'all',
        ),
      );
      return json({});
    }
    const query = (url.searchParams.get('query') || '').toLowerCase();
    const found = PUBLIC_LISTS.filter((l) => l.name.toLowerCase().includes(query));
    const ordered = url.searchParams.get('kind') === 'trending' ? [...found].reverse() : found;
    const page = Number(url.searchParams.get('page')) || 1;
    return json({
      lists: ordered
        .slice((page - 1) * 20, page * 20)
        .map((l) => ({ ...l, added: addedLists.has(`${l.user}/${l.id}`) })),
    });
  }
  if (url.pathname.startsWith('/api/public-lists/')) {
    const [user, id] = url.pathname.split('/').slice(3);
    if (req.method === 'GET') {
      const found = PUBLIC_LISTS.find((l) => l.user === user && l.id === id);
      return json({ metas: found ? metas(found.name) : [] });
    }
    addedLists.delete(`${user}/${id}`);
    rows = rows.filter((r) => r.id !== `list.${user}.${id}`);
    return json({});
  }
  if (url.pathname.startsWith('/api/preview/')) return json({ metas: metas(url.pathname) });
  if (url.pathname === '/auth/logout' || url.pathname === '/auth/device') return json({ error: 'Demo only' }, 400);

  const file =
    url.pathname === '/' || url.pathname === '/configure'
      ? 'configure.html'
      : normalize(url.pathname).replace(/^[/\\]+/, '');
  try {
    const data = await readFile(join(PUBLIC, file));
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Demo: http://localhost:${PORT}/configure  (signed out: http://localhost:${PORT}/configure?signed-out)`);
});
