import { sweepExpired } from './cache.ts';
import type { Trakt } from './trakt.ts';
import type { PublicList } from './types.ts';

const CACHE_TTL_MS = 60 * 60 * 1000;
const PAGE_SIZE = 20;
const POSTERS_PER_LIST = 4;
const ITEMS_PER_LIST = 20;
export const MAX_ADDED_LISTS = 100;

export const BROWSE_KINDS = ['popular', 'trending', 'search'] as const;
export type BrowseKind = (typeof BROWSE_KINDS)[number];

const SLUG = /^[\w.-]{1,100}$/;
const LIST_ID = /^\d{1,12}$/;
export const isListRef = (user: unknown, id: unknown): user is string =>
  typeof user === 'string' && typeof id === 'string' && SLUG.test(user) && LIST_ID.test(id);

const NO_OWNER = 'null';
export const listPath = (user: string, id: string) =>
  user === NO_OWNER ? `/lists/${id}` : `/users/${user}/lists/${id}`;
export const titleWithOwner = ({ user, name }: PublicList) => (user === NO_OWNER ? name : `${name} (${user})`);

export interface TraktList {
  name: string;
  item_count?: number;
  likes?: number;
  ids: { trakt: number };
  user: { ids: { slug?: string | null } };
}

export interface ListCard extends PublicList {
  itemCount: number;
  likes: number;
  posters: string[];
}

interface Entry<T> {
  at: number;
  value: Promise<T>;
}

const browseCache = new Map<string, Entry<ListCard[]>>();
const itemCache = new Map<string, Entry<ListItem[]>>();
sweepExpired(browseCache, CACHE_TTL_MS, (hit) => hit.at);
sweepExpired(itemCache, CACHE_TTL_MS, (hit) => hit.at);

function cached<T>(cache: Map<string, Entry<T>>, key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  const value = load();
  value.catch(() => cache.delete(key));
  cache.set(key, { at: Date.now(), value });
  return value;
}

export interface ListItem {
  id: string;
  type: 'movie' | 'series';
  name: string;
  poster: string;
}

export function listItems(trakt: Trakt, user: string, id: string, viewer: string): Promise<ListItem[]> {
  return cached(itemCache, `${viewer}:${user}/${id}`, async () => {
    const items = await trakt<
      {
        movie?: { title: string; ids: { imdb?: string | null } };
        show?: { title: string; ids: { imdb?: string | null } };
      }[]
    >(`${listPath(user, id)}/items/movie,show?page=1&limit=${ITEMS_PER_LIST}`);
    return (Array.isArray(items) ? items : []).flatMap((item): ListItem[] => {
      const media = item.movie ?? item.show;
      const imdb = media?.ids.imdb;
      if (!imdb) return [];
      return [
        {
          id: imdb,
          type: item.movie ? 'movie' : 'series',
          name: media.title,
          poster: `https://images.metahub.space/poster/medium/${imdb}/img`,
        },
      ];
    });
  });
}

export const toRef = (list: TraktList): PublicList => ({
  user: list.user.ids.slug ?? NO_OWNER,
  id: String(list.ids.trakt),
  name: list.name,
});

export function browseLists(trakt: Trakt, kind: BrowseKind, query: string, page: number): Promise<ListCard[]> {
  const path =
    kind === 'search'
      ? `/search/list?query=${encodeURIComponent(query)}&page=${page}&limit=${PAGE_SIZE}`
      : `/lists/${kind}?page=${page}&limit=${PAGE_SIZE}`;
  return cached(browseCache, path, async () => {
    const results = await trakt<{ list?: TraktList }[]>(path);
    const lists = (Array.isArray(results) ? results : []).flatMap((r) => (r.list ? [r.list] : []));
    return Promise.all(
      lists.map(async (list): Promise<ListCard> => {
        const ref = toRef(list);
        return {
          ...ref,
          itemCount: list.item_count ?? 0,
          likes: list.likes ?? 0,
          posters: await listItems(trakt, ref.user, ref.id, 'browse')
            .then((items) => items.slice(0, POSTERS_PER_LIST).map((item) => item.poster))
            .catch(() => []),
        };
      }),
    );
  });
}

export async function fetchList(trakt: Trakt, user: string, id: string): Promise<PublicList> {
  return toRef(await trakt<TraktList>(listPath(user, id)));
}
