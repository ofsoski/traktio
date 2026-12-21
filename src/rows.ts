import { listPath, toRef, type TraktList } from './publicLists.ts';
import { TraktError, type Trakt } from './trakt.ts';
import {
  HIDEABLE,
  REMOVABLE,
  SORT_KEYS,
  SORTABLE,
  type PublicList,
  type Row,
  type RowType,
  type SortKey,
  type Source,
  type StremioType,
} from './types.ts';

const TRAKT_PAGE_SIZE = 100;
const ALL_TYPES: RowType[] = ['all', 'movie', 'series'];

/** Stremio type for combined rows. Stremio titles Board rows "<name> - <type>". */
export const COMBINED_TYPE = 'Trakt';
export const stremioCatalogType = (type: RowType) => (type === 'all' ? COMBINED_TYPE : type);

const PLURAL = { movie: 'movies', series: 'shows', all: 'all' } as const;
const LIST_TYPE = { movie: 'movie', series: 'show', all: 'movie,show' } as const;

const SORTS: Record<SortKey, string> = {
  rank: 'rank/asc',
  added: 'added/desc',
  released: 'released/desc',
  rating: 'percentage/desc',
  title: 'title/asc',
  random: 'random/asc',
};

interface Media {
  title: string;
  year?: number | null;
  ids: { trakt?: number; imdb?: string | null };
}

interface Item {
  movie?: Media | null;
  show?: Media | null;
}

interface SmartList {
  name: string;
  ids: { slug: string };
  media_type: string;
}

export interface MetaPreview {
  id: string;
  type: StremioType;
  name: string;
  poster: string;
  releaseInfo?: string;
}

function rowsFor(source: Source, id: string, name: string, types: RowType[], enabled: RowType[]): Row[] {
  return types.map((type) => ({
    id,
    type,
    name,
    source,
    enabled: enabled.includes(type),
    sort: 'rank',
    hideWatched: false,
  }));
}

const smartListTypes = (mediaType: string): RowType[] =>
  mediaType === 'movies' ? ['movie'] : mediaType === 'shows' ? ['series'] : ALL_TYPES;

const listRows = ({ user, id }: { user: string; id: string }, name: string, enabled: RowType[] = []) =>
  rowsFor({ kind: 'list', user, id }, `list.${user}.${id}`, name, ALL_TYPES, enabled);

const asArray = <T>(value: T[] | object): T[] => (Array.isArray(value) ? value : []);

async function smartLists(trakt: Trakt): Promise<SmartList[]> {
  try {
    return asArray(await trakt<SmartList[]>('/users/me/smart-lists'));
  } catch (err) {
    if (err instanceof TraktError && (err.status === 403 || err.status === 404)) return [];
    throw err;
  }
}

/** Everything the connected account can show, in the default order. Mixed lists default to one combined row. */
export async function discoverRows(trakt: Trakt, added: PublicList[] = []): Promise<Row[]> {
  const [smart, personal, liked] = await Promise.all([
    smartLists(trakt),
    trakt<TraktList[]>('/users/me/lists').then(asArray),
    trakt<{ list: TraktList }[]>('/users/likes/lists?limit=100').then(asArray),
  ]);
  const rows = [
    ...rowsFor({ kind: 'upnext' }, 'upnext', 'Up Next', ['series'], ['series']),
    ...rowsFor({ kind: 'calendar' }, 'calendar', 'Airing This Week', ['series'], ['series']),
    ...rowsFor({ kind: 'watchlist' }, 'watchlist', 'Watchlist', ALL_TYPES, ['all']),
    ...rowsFor({ kind: 'history' }, 'history', 'Recently Watched', ALL_TYPES, []),
    ...rowsFor({ kind: 'friends' }, 'friends', 'Friends Activity', ALL_TYPES, []),
    ...rowsFor({ kind: 'favorites' }, 'favorites', 'Favorites', ALL_TYPES, []),
    ...rowsFor({ kind: 'collection' }, 'collection', 'Collection', ALL_TYPES, []),
    ...smart.flatMap((list) => {
      const types = smartListTypes(list.media_type);
      return rowsFor(
        { kind: 'smart', slug: list.ids.slug },
        `smart.${list.ids.slug}`,
        list.name,
        types,
        types.slice(0, 1),
      );
    }),
    ...rowsFor({ kind: 'recommendations' }, 'recommendations', 'Recommended', ALL_TYPES, ['all']),
    ...personal.flatMap((list) => listRows(toRef(list), list.name)),
    ...liked
      .map(({ list }) => toRef(list))
      .flatMap((list) => listRows(list, list.name).map((row): Row => ({ ...row, liked: true }))),
    ...rowsFor({ kind: 'trending' }, 'trending', 'Trending', ALL_TYPES, []),
    ...rowsFor({ kind: 'popular' }, 'popular', 'Popular', ALL_TYPES, []),
  ];
  const known = new Set(rows.map((row) => row.id));
  return [
    ...rows,
    ...added
      .filter((list) => !known.has(`list.${list.user}.${list.id}`))
      .flatMap((list) => listRows(list, list.name, ['all'])),
  ];
}

/** Sort and hide-watched only apply where the source supports them. */
export function rowOptions(base: Row, saved: Partial<Row>): Pick<Row, 'sort' | 'hideWatched'> {
  const sort = SORT_KEYS.find((key) => key === saved.sort);
  return {
    sort: sort && SORTABLE.includes(base.source.kind) ? sort : base.sort,
    hideWatched:
      typeof saved.hideWatched === 'boolean' && HIDEABLE.includes(base.source.kind)
        ? saved.hideWatched
        : base.hideWatched,
  };
}

/**
 * Applies the user's order, names and toggles to what the account currently has.
 * Lists deleted on Trakt drop out; new ones are appended with their defaults.
 */
export function mergeRows(saved: unknown[], discovered: Row[]): Row[] {
  const key = (row: Partial<Row>) => `${row.type}:${row.id}`;
  const available = new Map(discovered.map((row) => [key(row), row]));
  const kept = new Map<string, Row>();
  for (const item of saved) {
    if (!item || typeof item !== 'object') continue;
    const row = item as Partial<Row>;
    const base = available.get(key(row));
    if (!base || kept.has(key(row))) continue;
    kept.set(key(row), {
      ...base,
      name: typeof row.name === 'string' && row.name.trim() ? row.name.trim().slice(0, 100) : base.name,
      enabled: typeof row.enabled === 'boolean' ? row.enabled : base.enabled,
      ...rowOptions(base, row),
      ...(row.removed && REMOVABLE.includes(base.source.kind) ? { removed: true } : {}),
    });
  }
  return [...kept.values(), ...discovered.filter((row) => !kept.has(key(row)))];
}

async function smartListItems(trakt: Trakt, row: Row & { source: { kind: 'smart' } }, query: string) {
  const slug = encodeURIComponent(row.source.slug);
  const ignore = row.hideWatched ? '&ignore_watched=true' : '';
  try {
    return asArray(
      await trakt<Item[]>(`/smart-lists/${slug}/items/${PLURAL[row.type]}/${SORTS[row.sort]}?${query}${ignore}`),
    );
  } catch (err) {
    if (!(err instanceof TraktError && err.status === 404)) throw err;
  }
  const items = asArray(await trakt<Item[]>(`/smart-lists/${slug}/items?${query}${ignore}`));
  return row.type === 'all' ? items : items.filter((item) => (row.type === 'movie' ? item.movie : item.show));
}

const interleave = <T>(a: T[], b: T[]): T[] =>
  Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]])
    .flat()
    .filter((item): item is T => item !== undefined);

async function perType(
  type: RowType,
  fetchType: (type: StremioType, limit: number) => Promise<(Media | Item)[]>,
): Promise<Item[]> {
  const fetchWrapped = async (t: StremioType, limit: number) =>
    asArray(await fetchType(t, limit)).map((item): Item =>
      'ids' in item ? (t === 'movie' ? { movie: item } : { show: item }) : item,
    );
  if (type !== 'all') return fetchWrapped(type, TRAKT_PAGE_SIZE);
  const [movies, shows] = await Promise.all([
    fetchWrapped('movie', TRAKT_PAGE_SIZE / 2),
    fetchWrapped('series', TRAKT_PAGE_SIZE / 2),
  ]);
  return interleave(movies, shows);
}

const newestFirst = <T extends { collected_at?: string; last_collected_at?: string }>(items: T[]) =>
  [...items].sort(
    (a, b) =>
      Date.parse(b.last_collected_at ?? b.collected_at ?? '') - Date.parse(a.last_collected_at ?? a.collected_at ?? ''),
  );

async function airingThisWeek(trakt: Trakt): Promise<Item[]> {
  const today = new Date().toLocaleDateString('en-CA');
  const episodes = asArray(await trakt<{ show: Media }[]>(`/calendars/my/shows/${today}/7`));
  const shows = new Map<string, Item>();
  for (const { show } of episodes) {
    const key = String(show.ids.trakt ?? show.ids.imdb ?? show.title);
    if (!shows.has(key)) shows.set(key, { show });
  }
  return [...shows.values()];
}

const MAX_FRIENDS = 20;
const FRIEND_HISTORY = 20;

async function friendsActivity(trakt: Trakt, type: RowType): Promise<Item[]> {
  const friends = asArray(await trakt<{ user: { ids: { slug?: string | null } } }[]>('/users/me/friends'))
    .flatMap(({ user }) => (user.ids.slug ? [user.ids.slug] : []))
    .slice(0, MAX_FRIENDS);
  const path = type === 'all' ? '' : `/${PLURAL[type]}`;
  const histories = await Promise.all(
    friends.map((slug) =>
      trakt<(Item & { watched_at: string })[]>(
        `/users/${encodeURIComponent(slug)}/history${path}?limit=${FRIEND_HISTORY}`,
      )
        .then(asArray)
        .catch((err) => {
          if (err instanceof TraktError && [401, 403, 404].includes(err.status)) return [];
          throw err;
        }),
    ),
  );
  const seen = new Set<string>();
  return histories
    .flat()
    .sort((a, b) => Date.parse(b.watched_at) - Date.parse(a.watched_at))
    .filter((item) => {
      const imdb = (item.movie ?? item.show)?.ids.imdb;
      if (!imdb || seen.has(imdb)) return false;
      seen.add(imdb);
      return true;
    });
}

function fetchItems(trakt: Trakt, row: Row, page: number): Promise<Item[]> {
  const { source, type } = row;
  const query = `page=${page}&limit=${TRAKT_PAGE_SIZE}`;
  switch (source.kind) {
    case 'smart':
      return smartListItems(trakt, { ...row, source }, query);
    case 'list': {
      const path = listPath(encodeURIComponent(source.user), encodeURIComponent(source.id));
      return trakt<Item[]>(`${path}/items/${LIST_TYPE[type]}/${SORTS[row.sort]}?${query}`).then(asArray);
    }
    case 'watchlist':
      return trakt<Item[]>(
        `/users/me/watchlist/${type === 'all' ? 'movie,show' : PLURAL[type]}/${SORTS[row.sort]}?${query}`,
      ).then(asArray);
    case 'favorites':
      return perType(type, (t, limit) =>
        trakt(`/users/me/favorites/${PLURAL[t]}/${SORTS[row.sort].split('/')[0]}?page=${page}&limit=${limit}`),
      );
    case 'collection':
      if (page > 1) return Promise.resolve([]);
      return perType(type, (t) =>
        trakt<(Item & { collected_at?: string })[]>(
          `/sync/collection/${PLURAL[t]}${t === 'series' ? '?extended=noseasons' : ''}`,
        ).then((items) => newestFirst(asArray(items))),
      );
    case 'history':
      return trakt<Item[]>(`/sync/history${type === 'all' ? '' : `/${PLURAL[type]}`}?${query}`).then(asArray);
    case 'upnext':
      return trakt<Item[]>(`/sync/progress/up_next?${query}`).then(asArray);
    case 'calendar':
      return page > 1 ? Promise.resolve([]) : airingThisWeek(trakt);
    case 'friends':
      return page > 1 ? Promise.resolve([]) : friendsActivity(trakt, type);
    case 'recommendations':
      if (page > 1) return Promise.resolve([]);
      return perType(type, (t) => trakt(`/recommendations/${PLURAL[t]}?limit=100&ignore_collected=true`));
    case 'trending':
      return perType(type, (t, limit) => trakt(`/${PLURAL[t]}/trending?page=${page}&limit=${limit}`));
    case 'popular':
      return perType(type, (t, limit) => trakt(`/${PLURAL[t]}/popular?page=${page}&limit=${limit}`));
  }
}

/** IMDb ids of every movie watched and every show started. */
export async function fetchWatched(trakt: Trakt): Promise<Set<string>> {
  const [movies, shows] = await Promise.all([
    trakt<{ movie: Media }[]>('/sync/watched/movies').then(asArray),
    trakt<{ show: Media }[]>('/sync/watched/shows?extended=noseasons').then(asArray),
  ]);
  return new Set(
    [...movies.map((m) => m.movie.ids.imdb), ...shows.map((s) => s.show.ids.imdb)].filter((id) => id != null),
  );
}

/** Whether the row needs the watched set: smart lists filter on Trakt's side instead. */
export const needsWatched = (row: Row) => row.hideWatched && row.source.kind !== 'smart';

/**
 * One Trakt page of a row as Stremio items. Items without an IMDb id, or watched ones when hidden,
 * are dropped, so pages vary in length; `done` is set once Trakt has nothing more.
 */
export async function fetchRowPage(
  trakt: Trakt,
  row: Row,
  page: number,
  watched?: Set<string>,
): Promise<{ metas: MetaPreview[]; done: boolean }> {
  const items = await fetchItems(trakt, row, page);
  const metas = items.flatMap((item): MetaPreview[] => {
    const media = item.movie ?? item.show;
    const imdb = media?.ids.imdb;
    if (!media || !imdb || watched?.has(imdb)) return [];
    return [
      {
        id: imdb,
        type: item.movie ? 'movie' : 'series',
        name: media.title,
        poster: `https://images.metahub.space/poster/medium/${imdb}/img`,
        releaseInfo: media.year ? String(media.year) : undefined,
      },
    ];
  });
  return { metas, done: items.length === 0 };
}
