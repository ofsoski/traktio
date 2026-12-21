import { promiseCache } from './cache.ts';
import type { User } from './db.ts';
import { traktFor, traktPost } from './trakt.ts';
import type { StremioType } from './types.ts';

export type Action = 'watchlist-add' | 'watchlist-remove' | 'rate' | 'unrate' | 'watched' | 'unwatched';
export const ACTIONS: Action[] = ['watchlist-add', 'watchlist-remove', 'rate', 'unrate', 'watched', 'unwatched'];

export const STARS = [1, 2, 3, 4, 5];
export const toStars = (value: unknown) => Math.min(5, Math.max(1, Math.round(Number(value)) || 1));

export interface TitleId {
  imdb: string;
  season?: number;
  episode?: number;
}

function parseTitleId(raw: string): TitleId | null {
  const match = /^(tt\d+)(?::(\d+):(\d+))?$/.exec(raw);
  if (!match) return null;
  return match[2] ? { imdb: match[1], season: Number(match[2]), episode: Number(match[3]) } : { imdb: match[1] };
}

export function actionTarget(action: Action, type: StremioType, raw: string): TitleId | null {
  const id = parseTitleId(raw);
  if (!ACTIONS.includes(action) || !id) return null;
  const watchedAction = action === 'watched' || action === 'unwatched';
  if (watchedAction && type === 'series' && id.episode === undefined) return null;
  return id;
}

const STATE_TTL_MS = 2 * 60 * 1000;

function perUser<T>(load: (user: User, key: string) => Promise<T>) {
  const cache = promiseCache<T>(STATE_TTL_MS);
  return {
    get: (user: User, key = '') => cache.get(`${user.id}:${key}`, () => load(user, key)),
    forget: (user: User, key = '') => cache.forget(`${user.id}:${key}`),
  };
}

type Entry = { movie?: { ids: { imdb?: string } }; show?: { ids: { imdb?: string } } };
const imdbOf = (entry: Entry) => (entry.movie ?? entry.show)?.ids.imdb;

const accounts = perUser(async (user) => {
  const trakt = await traktFor(user);
  type Rated = Entry & { rating?: number };
  const [watchlist, ratings] = await Promise.all([
    trakt<Entry[]>('/sync/watchlist/movie,show'),
    Promise.all([trakt<Rated[]>('/sync/ratings/movies'), trakt<Rated[]>('/sync/ratings/shows')]).then((r) => r.flat()),
  ]);
  return {
    watchlist: new Set(watchlist.map(imdbOf).filter((id) => id != null)),
    ratings: new Map(
      ratings.flatMap((entry) => (imdbOf(entry) && entry.rating ? [[imdbOf(entry)!, entry.rating]] : [])),
    ),
  };
});

export interface Watch {
  plays: number;
  lastWatchedAt?: string;
}

const watchedMovies = perUser(async (user) => {
  const trakt = await traktFor(user);
  const movies = await trakt<(Entry & { plays: number; last_watched_at?: string })[]>('/sync/watched/movies');
  return new Map(
    movies.flatMap((entry): [string, Watch][] =>
      imdbOf(entry) ? [[imdbOf(entry)!, { plays: entry.plays, lastWatchedAt: entry.last_watched_at }]] : [],
    ),
  );
});

export interface ShowProgress {
  aired: number;
  completed: number;
  lastWatchedAt?: string;
  episodes: Set<string>;
}

const progress = perUser(async (user, imdb): Promise<ShowProgress> => {
  const trakt = await traktFor(user);
  const body = await trakt<{
    aired: number;
    completed: number;
    last_watched_at?: string;
    seasons?: { number: number; episodes: { number: number; completed: boolean }[] }[];
  }>(`/shows/${imdb}/progress/watched?hidden=true&specials=true&count_specials=false`);
  return {
    aired: body.aired,
    completed: body.completed,
    lastWatchedAt: body.last_watched_at,
    episodes: new Set(
      (body.seasons ?? []).flatMap((season) =>
        season.episodes.filter((e) => e.completed).map((e) => `${season.number}:${e.number}`),
      ),
    ),
  };
});

export const unwatchLabel = (episode: boolean, plays = 1) =>
  plays > 1
    ? `✓ Watched ${plays} times · Undo last play`
    : `✓ ${episode ? 'Episode watched' : 'Watched'} · Mark unwatched`;

export const movieWatch = async (user: User, imdb: string) => (await watchedMovies.get(user)).get(imdb) ?? null;
export const showProgress = (user: User, imdb: string) => progress.get(user, imdb);

export async function isWatched(user: User, type: StremioType, id: TitleId): Promise<boolean | null> {
  if (type === 'movie') return (await movieWatch(user, id.imdb)) !== null;
  if (id.episode === undefined) return null;
  return (await showProgress(user, id.imdb)).episodes.has(`${id.season}:${id.episode}`);
}

/** The user's watchlist and rating for one title, with the rating on the five-star scale. */
export async function titleState(user: User, imdb: string) {
  const state = await accounts.get(user);
  const rated = state.ratings.get(imdb);
  return {
    onWatchlist: state.watchlist.has(imdb),
    rated: rated !== undefined,
    ratedStars: rated ? Math.round(rated / 2) : 0,
  };
}

export type TitleState = Awaited<ReturnType<typeof titleState>>;

const traktKey = (type: StremioType) => (type === 'movie' ? 'movies' : 'shows');

export async function actionStreams(user: User, baseUrl: string, type: StremioType, stremioId: string) {
  const id = parseTitleId(stremioId);
  if (!id) return [];
  const { streamActions, markWatched } = user.settings;
  const [state, watched] = await Promise.all([
    streamActions ? titleState(user, id.imdb) : null,
    markWatched ? isWatched(user, type, id) : null,
  ]);
  const plays = type === 'movie' && watched ? (await movieWatch(user, id.imdb))?.plays : 1;
  const url = (action: Action, target = id.imdb, stars?: number) =>
    `${baseUrl}/${user.id}/action/${action}/${type}/${target}${stars ? `/${stars}` : ''}`;
  const episode = id.episode !== undefined;
  return [
    ...(state
      ? [
          {
            name: 'Trakt',
            title: state.onWatchlist ? '✓ On watchlist · Remove' : '＋ Add to watchlist',
            url: url(state.onWatchlist ? 'watchlist-remove' : 'watchlist-add'),
          },
        ]
      : []),
    ...(watched === null
      ? []
      : [
          {
            name: 'Trakt',
            title: watched ? unwatchLabel(episode, plays) : `Mark ${episode ? 'episode ' : ''}as watched`,
            url: url(watched ? 'unwatched' : 'watched', stremioId),
          },
        ]),
    ...(state
      ? [
          ...STARS.map((stars) => ({
            name: 'Trakt',
            title: `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}${stars === state.ratedStars ? '  Your rating' : ''}`,
            url: url('rate', id.imdb, stars),
          })),
          ...(state.rated ? [{ name: 'Trakt', title: 'Clear rating', url: url('unrate') }] : []),
        ]
      : []),
  ];
}

const historyWrites = promiseCache<void>(10_000);
const OPPOSITE = { watched: 'unwatched', unwatched: 'watched' } as const;

type WriteResult = {
  added?: Record<string, number>;
  deleted?: Record<string, number>;
  not_found?: Record<string, unknown[]>;
} | null;

async function write(user: User, path: string, body: unknown): Promise<WriteResult> {
  const res = await traktPost<WriteResult>(user, path, body);
  if (Object.values(res?.not_found ?? {}).some((items) => items.length > 0))
    throw new Error(`Trakt has no match for ${path}`);
  return res;
}
const changed = (counts?: Record<string, number>) => Object.values(counts ?? {}).some((n) => n > 0);

async function latestPlay(user: User, id: TitleId): Promise<number | null> {
  const trakt = await traktFor(user);
  const episode = id.episode !== undefined;
  const media = await trakt<{ ids: { trakt: number } }>(
    episode ? `/shows/${id.imdb}/seasons/${id.season}/episodes/${id.episode}` : `/movies/${id.imdb}`,
  );
  const [play] = await trakt<{ id: number }[]>(
    `/sync/history/${episode ? 'episodes' : 'movies'}/${media.ids.trakt}?limit=1`,
  );
  return play?.id ?? null;
}

async function changeHistory(user: User, action: 'watched' | 'unwatched', type: StremioType, id: TitleId) {
  if (action === 'watched') {
    watchedMovies.forget(user);
    progress.forget(user, id.imdb);
    if (await isWatched(user, type, id)) return;
    const item = { ids: { imdb: id.imdb } };
    const body =
      id.episode === undefined
        ? { [traktKey(type)]: [item] }
        : { shows: [{ ...item, seasons: [{ number: id.season, episodes: [{ number: id.episode }] }] }] };
    const res = await write(user, '/sync/history', body);
    if (!changed(res?.added)) throw new Error(`Trakt has no match for ${id.imdb}`);
    return;
  }
  const play = await latestPlay(user, id);
  const res = play === null ? null : await write(user, '/sync/history/remove', { ids: [play] });
  if (!changed(res?.deleted)) throw new Error(`No play of ${id.imdb} to remove`);
}

/** Runs one button's action; returns the confirmation clip to play. */
export async function runAction(
  user: User,
  action: Action,
  type: StremioType,
  id: TitleId,
  stars: number,
): Promise<string> {
  const item = { ids: { imdb: id.imdb } };
  const body = (extra: object = {}) => ({ [traktKey(type)]: [{ ...item, ...extra }] });
  switch (action) {
    case 'watchlist-add':
      await write(user, '/sync/watchlist', body());
      break;
    case 'watchlist-remove':
      await write(user, '/sync/watchlist/remove', body());
      break;
    case 'rate':
      await write(user, '/sync/ratings', body({ rating: toStars(stars) * 2 }));
      break;
    case 'unrate':
      await write(user, '/sync/ratings/remove', body());
      break;
    case 'watched':
    case 'unwatched':
      await historyWrites.get(`${user.id}:${action}:${id.imdb}:${id.season}:${id.episode}`, () =>
        changeHistory(user, action, type, id),
      );
      historyWrites.forget(`${user.id}:${OPPOSITE[action]}:${id.imdb}:${id.season}:${id.episode}`);
      break;
  }
  accounts.forget(user);
  watchedMovies.forget(user);
  progress.forget(user, id.imdb);
  const clips: Record<Action, string> = {
    'watchlist-add': 'watchlist-added',
    'watchlist-remove': 'watchlist-removed',
    rate: 'rated',
    unrate: 'rating-removed',
    watched: 'marked-watched',
    unwatched: 'marked-unwatched',
  };
  return clips[action];
}
