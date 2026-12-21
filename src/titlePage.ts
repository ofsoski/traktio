import {
  actionTarget,
  isWatched,
  unwatchLabel,
  movieWatch,
  runAction,
  showProgress,
  STARS,
  titleState,
  toStars,
  type Action,
  type TitleState,
} from './actions.ts';
import { promiseCache } from './cache.ts';
import type { User } from './db.ts';
import { FETCH_TIMEOUT_MS, traktFor } from './trakt.ts';
import type { Settings, StremioType } from './types.ts';

const CINEMETA = 'https://v3-cinemeta.strem.io/meta';
export const ACTION_PREFIX = 'traktio:';

export const servesTitlePages = (s: Settings) =>
  s.titleChips || s.showRatings || s.markWatched || s.myActivity || s.communityStats || s.topComment;

export const servesStreams = (s: Settings) => s.streamActions || s.markWatched;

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

const SHARED_TTL_MS = 6 * 60 * 60 * 1000;

function shared<T>(load: (user: User, type: StremioType, imdb: string) => Promise<T>) {
  const cache = promiseCache<T>(SHARED_TTL_MS);
  return (user: User, type: StremioType, imdb: string) => cache.get(`${type}:${imdb}`, () => load(user, type, imdb));
}

const traktType = (type: StremioType) => (type === 'movie' ? 'movie' : 'show');

const traktTitle = shared(async (user, type, imdb) => {
  const trakt = await traktFor(user);
  const [result] = await trakt<Record<string, { rating?: number; votes?: number; ids: { slug: string } }>[]>(
    `/search/imdb/${imdb}?type=${traktType(type)}&extended=full`,
  );
  const media = result?.[traktType(type)];
  if (!media) return null;
  return { rating: media.rating, votes: media.votes, url: `https://trakt.tv/${traktType(type)}s/${media.ids.slug}` };
});

interface Comment {
  comment: string;
  spoiler: boolean;
  user: { username: string };
}

const COMMENT_LENGTH = 280;

const communityStats = shared(async (user, type, imdb) =>
  (await traktFor(user))<{ watchers: number; plays: number; lists: number }>(`/${traktType(type)}s/${imdb}/stats`),
);

const topComment = shared(async (user, type, imdb) => {
  const comments = await (await traktFor(user))<Comment[]>(`/${traktType(type)}s/${imdb}/comments/likes?limit=20`);
  const top = comments.find((c) => !c.spoiler && !/\[spoiler\]/i.test(c.comment));
  const text =
    top && (top.comment.length > COMMENT_LENGTH ? `${top.comment.slice(0, COMMENT_LENGTH - 1)}…` : top.comment);
  return top ? `“${text}” — ${top.user.username} (Trakt)` : null;
});

const compact = (count: number, unit: number, suffix: string) =>
  `${(count / unit).toFixed(count >= unit * 10 ? 0 : 1).replace(/\.0$/, '')}${suffix}`;

const formatCount = (count: number) =>
  count >= 1_000_000 ? compact(count, 1_000_000, 'M') : count >= 1000 ? compact(count, 1000, 'k') : String(count);

const formatDate = (iso?: string) =>
  iso
    ? ` · ${new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}`
    : '';

async function watchedLine(user: User, type: StremioType, imdb: string): Promise<string> {
  if (type === 'movie') {
    const watch = await movieWatch(user, imdb);
    if (!watch) return 'Not watched yet';
    return `Watched${watch.plays > 1 ? ` ${watch.plays} times` : ''}${formatDate(watch.lastWatchedAt)}`;
  }
  const show = await showProgress(user, imdb);
  if (!show.completed) return 'Not watched yet';
  return `Watched ${show.completed} of ${show.aired} episodes${formatDate(show.lastWatchedAt)}`;
}

export async function titleMeta(user: User, type: StremioType, imdb: string): Promise<Meta | null> {
  if (!/^tt\d+$/.test(imdb)) return null;
  const {
    titleChips,
    showRatings,
    markWatched,
    myActivity,
    communityStats: wantsStats,
    topComment: wantsComment,
  } = user.settings;
  const [meta, state, title, watched, activity, stats, comment] = await Promise.all([
    cinemeta(type, imdb),
    titleChips || myActivity ? titleState(user, imdb).catch(() => null) : null,
    showRatings || myActivity || wantsStats ? traktTitle(user, type, imdb).catch(() => null) : null,
    markWatched && type === 'movie' ? isWatched(user, type, { imdb }).catch(() => null) : null,
    myActivity ? watchedLine(user, type, imdb).catch(() => null) : null,
    wantsStats ? communityStats(user, type, imdb).catch(() => null) : null,
    wantsComment ? topComment(user, type, imdb).catch(() => null) : null,
  ]);
  if (!meta) return null;
  const plays = watched ? (await movieWatch(user, imdb).catch(() => null))?.plays : 1;
  const traktUrl = title?.url ?? `https://trakt.tv/search/imdb/${imdb}`;
  const unwatch = plays && plays > 1 ? 'Undo last play' : 'Mark unwatched';
  const watchedChip =
    watched === null
      ? null
      : chip(
          'Your Trakt',
          watched ? (activity ? `✓ ${activity} · ${unwatch}` : unwatchLabel(false, plays)) : 'Mark as watched',
          type,
          `${ACTION_PREFIX}${watched ? 'unwatched' : 'watched'}:${imdb}`,
        );
  const links = [
    ...(showRatings && title?.rating && title.votes
      ? [
          {
            category: 'Trakt',
            name: `★ ${title.rating.toFixed(1)} · ${formatCount(title.votes)} votes`,
            url: title.url,
          },
        ]
      : []),
    ...(stats
      ? [
          {
            category: 'Trakt',
            name: `${formatCount(stats.watchers)} watchers · ${formatCount(stats.plays)} plays · ${formatCount(stats.lists)} lists`,
            url: traktUrl,
          },
        ]
      : []),
    ...(watchedChip ? [watchedChip] : activity ? [{ category: 'Your Trakt', name: activity, url: traktUrl }] : []),
    ...(titleChips && state ? actionChips(state, type, imdb) : []),
    ...(myActivity && !titleChips && state?.rated
      ? [{ category: 'Your Trakt', name: `Your rating ${'★'.repeat(state.ratedStars)}`, url: traktUrl }]
      : []),
  ];
  const description = comment ? [meta.description, comment].filter(Boolean).join('\n\n') : meta.description;
  return { ...meta, description, links: [...(meta.links ?? []), ...links] };
}

function actionChips({ onWatchlist, rated, ratedStars }: TitleState, type: StremioType, imdb: string) {
  const action = (name: Action, stars?: number) => `${ACTION_PREFIX}${name}:${imdb}${stars ? `:${stars}` : ''}`;
  return [
    chip(
      'Your Trakt',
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
  watched: 'Marked as watched on Trakt',
  unwatched: 'Removed from your Trakt history',
};

/** Runs a chip's action and returns a page confirming it, with a chip back to the title. */
export async function actionMeta(user: User, type: StremioType, id: string): Promise<Meta | null> {
  const [action, imdb, starsPart] = id.slice(ACTION_PREFIX.length).split(':') as [Action, string, string?];
  const target = /^tt\d+$/.test(imdb ?? '') ? actionTarget(action, type, imdb) : null;
  if (!target) return null;
  const stars = toStars(starsPart);
  const title = await cinemeta(type, imdb);
  let name = CONFIRMATIONS[action];
  try {
    await runAction(user, action, type, target, stars);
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
