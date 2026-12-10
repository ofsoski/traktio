import { sweepExpired } from './cache.ts';
import type { User } from './db.ts';
import { traktFor, traktPost } from './trakt.ts';
import type { StremioType } from './types.ts';

export type Action = 'watchlist-add' | 'watchlist-remove' | 'rate' | 'unrate';
export const ACTIONS: Action[] = ['watchlist-add', 'watchlist-remove', 'rate', 'unrate'];

export const STARS = [1, 2, 3, 4, 5];
export const toStars = (value: unknown) => Math.min(5, Math.max(1, Math.round(Number(value)) || 1));

interface AccountState {
  watchlist: Set<string>;
  ratings: Map<string, number>;
}

const STATE_TTL_MS = 2 * 60 * 1000;
const states = new Map<string, { at: number; state: Promise<AccountState> }>();
sweepExpired(states, STATE_TTL_MS, (hit) => hit.at);

async function loadState(user: User): Promise<AccountState> {
  const trakt = await traktFor(user);
  type Entry = { movie?: { ids: { imdb?: string } }; show?: { ids: { imdb?: string } }; rating?: number };
  const [watchlist, ratings] = await Promise.all([
    trakt<Entry[]>('/sync/watchlist/movie,show'),
    Promise.all([trakt<Entry[]>('/sync/ratings/movies'), trakt<Entry[]>('/sync/ratings/shows')]).then((r) => r.flat()),
  ]);
  const imdb = (entry: Entry) => (entry.movie ?? entry.show)?.ids.imdb;
  return {
    watchlist: new Set(watchlist.map(imdb).filter((id) => id != null)),
    ratings: new Map(ratings.flatMap((entry) => (imdb(entry) && entry.rating ? [[imdb(entry)!, entry.rating]] : []))),
  };
}

async function stateFor(user: User): Promise<AccountState> {
  const cached = states.get(user.id);
  if (cached && Date.now() - cached.at < STATE_TTL_MS) return cached.state;
  const state = loadState(user);
  state.catch(() => states.delete(user.id));
  states.set(user.id, { at: Date.now(), state });
  return state;
}

/** The user's watchlist and rating for one title, with the rating on the five-star scale. */
export async function titleState(user: User, imdb: string) {
  const state = await stateFor(user);
  const rated = state.ratings.get(imdb);
  return {
    onWatchlist: state.watchlist.has(imdb),
    rated: rated !== undefined,
    ratedStars: rated ? Math.round(rated / 2) : 0,
  };
}

export type TitleState = Awaited<ReturnType<typeof titleState>>;

const traktKey = (type: StremioType) => (type === 'movie' ? 'movies' : 'shows');

/** The buttons for one title. Episodes (tt123:1:2) act on their show. */
export async function actionStreams(user: User, baseUrl: string, type: StremioType, stremioId: string) {
  const imdb = stremioId.split(':')[0];
  const { onWatchlist, rated, ratedStars } = await titleState(user, imdb);
  const url = (action: Action, stars?: number) =>
    `${baseUrl}/${user.id}/action/${action}/${type}/${imdb}${stars ? `/${stars}` : ''}`;
  return [
    {
      name: 'Trakt',
      title: onWatchlist ? '✓ On watchlist · Remove' : '＋ Add to watchlist',
      url: url(onWatchlist ? 'watchlist-remove' : 'watchlist-add'),
    },
    ...STARS.map((stars) => ({
      name: 'Trakt',
      title: `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}${stars === ratedStars ? '  Your rating' : ''}`,
      url: url('rate', stars),
    })),
    ...(rated ? [{ name: 'Trakt', title: 'Clear rating', url: url('unrate') }] : []),
  ];
}

/** Runs one button's action; returns the confirmation clip to play. */
export async function runAction(
  user: User,
  action: Action,
  type: StremioType,
  imdb: string,
  stars: number,
): Promise<string> {
  const item = { ids: { imdb } };
  const body = (extra: object = {}) => ({ [traktKey(type)]: [{ ...item, ...extra }] });
  switch (action) {
    case 'watchlist-add':
      await traktPost(user, '/sync/watchlist', body());
      break;
    case 'watchlist-remove':
      await traktPost(user, '/sync/watchlist/remove', body());
      break;
    case 'rate':
      await traktPost(user, '/sync/ratings', body({ rating: toStars(stars) * 2 }));
      break;
    case 'unrate':
      await traktPost(user, '/sync/ratings/remove', body());
      break;
  }
  states.delete(user.id);
  const clips: Record<Action, string> = {
    'watchlist-add': 'watchlist-added',
    'watchlist-remove': 'watchlist-removed',
    rate: 'rated',
    unrate: 'rating-removed',
  };
  return clips[action];
}
