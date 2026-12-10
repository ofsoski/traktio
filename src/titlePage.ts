import { ACTIONS, runAction, STARS, titleState, toStars, type Action, type TitleState } from './actions.ts';
import { sweepExpired } from './cache.ts';
import type { User } from './db.ts';
import { FETCH_TIMEOUT_MS, traktFor } from './trakt.ts';
import type { Settings, StremioType } from './types.ts';

const CINEMETA = 'https://v3-cinemeta.strem.io/meta';
export const ACTION_PREFIX = 'traktio:';

/** Traktio supplies title pages when either title-page setting is on. */
export const servesTitlePages = (settings: Settings) => settings.titleChips || settings.showRatings;

interface Meta {
  id: string;
  type: string;
  name: string;
  poster?: string;
  background?: string;
  logo?: string;
  links?: { name: string; category: string; url: string }[];
  [key: string]: unknown;
}

async function cinemeta(type: StremioType, id: string): Promise<Meta | null> {
  const res = await fetch(`${CINEMETA}/${type}/${encodeURIComponent(id)}.json`, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) return null;
  return ((await res.json()) as { meta?: Meta }).meta ?? null;
}

const chip = (category: string, name: string, type: StremioType, path: string) => ({
  category,
  name,
  url: `stremio:///detail/${type}/${path}`,
});

const RATING_TTL_MS = 6 * 60 * 60 * 1000;
const ratings = new Map<string, { at: number; rating: Promise<TraktRating | null> }>();
sweepExpired(ratings, RATING_TTL_MS, (hit) => hit.at);

interface TraktRating {
  rating: number;
  votes: number;
  url: string;
}

function traktRating(user: User, type: StremioType, imdb: string): Promise<TraktRating | null> {
  const key = `${type}:${imdb}`;
  const hit = ratings.get(key);
  if (hit && Date.now() - hit.at < RATING_TTL_MS) return hit.rating;
  const traktType = type === 'movie' ? 'movie' : 'show';
  const rating = traktFor(user)
    .then((trakt) =>
      trakt<Record<string, { rating?: number; votes?: number; ids: { slug: string } }>[]>(
        `/search/imdb/${imdb}?type=${traktType}&extended=full`,
      ),
    )
    .then(([result]) => {
      const media = result?.[traktType];
      if (!media?.rating || !media.votes) return null;
      return { rating: media.rating, votes: media.votes, url: `https://trakt.tv/${traktType}s/${media.ids.slug}` };
    });
  rating.catch(() => ratings.delete(key));
  ratings.set(key, { at: Date.now(), rating });
  return rating;
}

const formatVotes = (votes: number) =>
  votes >= 1000 ? `${(votes / 1000).toFixed(votes >= 10_000 ? 0 : 1)}k` : String(votes);

/** Cinemeta's details for the title, with the Trakt rating and chips the user switched on. */
export async function titleMeta(user: User, type: StremioType, imdb: string): Promise<Meta | null> {
  const { titleChips, showRatings } = user.settings;
  const [meta, state, rating] = await Promise.all([
    cinemeta(type, imdb),
    titleChips ? titleState(user, imdb) : null,
    showRatings ? traktRating(user, type, imdb).catch(() => null) : null,
  ]);
  if (!meta) return null;
  const links = [
    ...(rating
      ? [
          {
            category: 'Trakt',
            name: `★ ${rating.rating.toFixed(1)} · ${formatVotes(rating.votes)} votes`,
            url: rating.url,
          },
        ]
      : []),
    ...(state ? actionChips(state, type, imdb) : []),
  ];
  return { ...meta, links: [...(meta.links ?? []), ...links] };
}

function actionChips({ onWatchlist, rated, ratedStars }: TitleState, type: StremioType, imdb: string) {
  const action = (name: Action, stars?: number) => `${ACTION_PREFIX}${name}:${imdb}${stars ? `:${stars}` : ''}`;
  return [
    chip(
      'Trakt watchlist',
      onWatchlist ? '✓ On watchlist · Remove' : '＋ Add to watchlist',
      type,
      action(onWatchlist ? 'watchlist-remove' : 'watchlist-add'),
    ),
    ...STARS.map((stars) =>
      chip('Rate on Trakt', `${'★'.repeat(stars)}${stars === ratedStars ? ' ✓' : ''}`, type, action('rate', stars)),
    ),
    ...(rated ? [chip('Rate on Trakt', 'Clear', type, action('unrate'))] : []),
  ];
}

const CONFIRMATIONS: Record<Action, string> = {
  'watchlist-add': 'Added to your Trakt watchlist',
  'watchlist-remove': 'Removed from your Trakt watchlist',
  rate: 'Rating saved to Trakt',
  unrate: 'Rating removed from Trakt',
};

/** Runs a chip's action and returns a page confirming it, with a chip back to the title. */
export async function actionMeta(user: User, type: StremioType, id: string): Promise<Meta | null> {
  const [action, imdb, starsPart] = id.slice(ACTION_PREFIX.length).split(':') as [Action, string, string?];
  if (!ACTIONS.includes(action) || !/^tt\d+$/.test(imdb ?? '')) return null;
  const stars = toStars(starsPart);
  const title = await cinemeta(type, imdb);
  let name = CONFIRMATIONS[action];
  try {
    await runAction(user, action, type, imdb, stars);
  } catch (err) {
    console.error(`Trakt ${action} failed:`, err);
    name = 'Couldn’t update Trakt. Try again';
  }
  return {
    id,
    type,
    name,
    poster: title?.poster,
    background: title?.background,
    description: title ? `${title.name}${action === 'rate' ? ` · ${'★'.repeat(stars)}` : ''}` : undefined,
    links: title ? [chip('Back to', title.name, type, imdb)] : [],
  };
}
