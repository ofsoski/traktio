export type StremioType = 'movie' | 'series';

/** `all` is a single row mixing movies and shows. */
export type RowType = StremioType | 'all';

export type Source =
  | { kind: 'smart'; slug: string }
  | { kind: 'list'; user: string; id: string }
  | { kind: 'watchlist' }
  | { kind: 'favorites' }
  | { kind: 'collection' }
  | { kind: 'history' }
  | { kind: 'upnext' }
  | { kind: 'calendar' }
  | { kind: 'recommendations' }
  | { kind: 'trending' }
  | { kind: 'popular' }
  | { kind: 'friends' };

export type SourceKind = Source['kind'];

export const SORT_KEYS = ['rank', 'added', 'released', 'rating', 'title', 'random'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

/** Sources whose Trakt endpoints accept a sort. */
export const SORTABLE: SourceKind[] = ['smart', 'list', 'watchlist', 'favorites'];

/** Sources where hiding watched titles makes sense (not Up Next, the calendar or history, which are about watching). */
export const HIDEABLE: SourceKind[] = [
  'smart',
  'list',
  'watchlist',
  'favorites',
  'collection',
  'recommendations',
  'trending',
  'popular',
];

/** Sources the user can remove from Traktio; the built-in rows can only be hidden. */
export const REMOVABLE: SourceKind[] = ['smart', 'list'];

/** Account-wide options, separate from the rows. */
export interface Settings {
  showRatings: boolean;
  streamActions: boolean;
  titleChips: boolean;
  markWatched: boolean;
  myActivity: boolean;
  communityStats: boolean;
  topComment: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  showRatings: false,
  streamActions: false,
  titleChips: false,
  markWatched: false,
  myActivity: false,
  communityStats: false,
  topComment: false,
};

/** One row on the configure page, and one Stremio catalog when enabled. */
export interface Row {
  id: string;
  type: RowType;
  name: string;
  source: Source;
  enabled: boolean;
  sort: SortKey;
  hideWatched: boolean;
  removed?: true;
  liked?: true;
}

export interface PublicList {
  user: string;
  id: string;
  name: string;
}
