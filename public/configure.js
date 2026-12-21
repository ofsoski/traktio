const ICONS = {
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  compass:
    '<path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/><circle cx="12" cy="12" r="10"/>',
  library: '<rect width="18" height="14" x="3" y="7" rx="2"/><path d="M6 3h12"/>',
  calendar:
    '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  puzzle:
    '<path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"/>',
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  external:
    '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  refresh:
    '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:
    '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M14.08 14.16a3 3 0 0 1-4.24-4.24"/><path d="M17.48 17.5A10.15 10.15 0 0 1 12 19c-7 0-10-7-10-7a13.16 13.16 0 0 1 4.52-5.5"/><path d="m2 2 20 20"/>',
  sliders: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  trash:
    '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  settings:
    '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  warning:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  select:
    '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  group: '<rect width="18" height="7" x="3" y="3" rx="1"/><path d="M3 15h18"/><path d="M3 20h18"/>',
  toTop: '<path d="M5 3h14"/><path d="m18 13-6-6-6 6"/><path d="M12 7v14"/>',
  toBottom: '<path d="M12 17V3"/><path d="m6 11 6 6 6-6"/><path d="M19 21H5"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  heart:
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  restore: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  auto: '<circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z"/>',
  light:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  dark: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
};

const icon = (name, size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

const traktMark = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="24" r="24" fill="currentColor"/>
  <g transform="translate(9.600000000000001 9.600000000000001) scale(0.47213)" fill="none" stroke="var(--trakt-cut)"
    stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M56.00 38.95A27.5 27.5 0 1 1 36.19 3.20"/>
    <path d="M16.93 27.11L35.82 42.96M29.92 34.75L53.89 6.17M56.69 18.31L42.49 35.24M26.88 22.41L23.36 19.45"/>
  </g></svg>`;

const BOARD_TYPE = { all: 'Trakt', movie: 'Movie', series: 'Series' };
const SORT_LABELS = {
  rank: 'Trakt order',
  added: 'Recently added',
  released: 'Newest',
  rating: 'Top rated',
  title: 'A–Z',
  random: 'Shuffle',
};
const SORTS_BY_KIND = {
  smart: ['rank', 'released', 'rating', 'title', 'random'],
  list: ['rank', 'added', 'released', 'rating', 'title', 'random'],
  watchlist: ['rank', 'added', 'released', 'rating', 'title'],
  favorites: ['rank', 'added', 'released', 'title'],
};
const HIDEABLE = ['smart', 'list', 'watchlist', 'favorites', 'collection', 'recommendations', 'trending', 'popular'];
const REMOVABLE = ['smart', 'list'];
const LAYOUTS = {
  all: { label: 'Movies & shows', types: ['all'] },
  split: { label: 'Separate rows', types: ['movie', 'series'] },
  movie: { label: 'Movies only', types: ['movie'] },
  series: { label: 'Shows only', types: ['series'] },
};

let lists = [];
let settings = {};
let manifestUrl = '';
let openMenu = null;
let unsaved = false;
let dragging = null;
let settled = [];
const history = [];
const MAX_UNDO = 50;
let selecting = false;
let lastPicked = null;
const selected = new Set();
const posters = new Map();
const BROWSE_PAGE_SIZE = 20;
const browse = {
  kind: 'popular',
  query: '',
  page: 0,
  lists: [],
  expanded: null,
  focus: null,
  sort: 'trakt',
  done: false,
  token: 0,
  loaded: false,
};
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const THEME_KEY = 'traktio.theme';

const $ = (id) => document.getElementById(id);

const storage = (() => {
  try {
    localStorage.setItem('traktio.probe', '1');
    localStorage.removeItem('traktio.probe');
    return localStorage;
  } catch {
    return null;
  }
})();

const store = {
  get: (key) => {
    try {
      return JSON.parse(storage?.getItem(key) ?? 'null');
    } catch {
      return null;
    }
  },
  set: (key, value) => storage?.setItem(key, JSON.stringify(value)),
  remove: (key) => storage?.removeItem(key),
};

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

const httpsOnly = (url) => (/^https:\/\//.test(url) ? url : '#');

async function copyText(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    done?.();
  } catch {
    $('status').textContent = 'Couldn’t copy. Select and copy it yourself.';
  }
}

function button({ label, iconName, title, pressed, focusKey, onclick }) {
  const b = document.createElement('button');
  b.type = 'button';
  if (iconName) {
    b.className = 'icon-btn';
    b.innerHTML = icon(iconName);
  } else {
    b.textContent = label;
  }
  if (title) {
    b.title = title;
    b.setAttribute('aria-label', title);
  }
  if (pressed !== undefined) b.setAttribute('aria-pressed', pressed);
  if (focusKey) b.dataset.focus = focusKey;
  b.onclick = onclick;
  return b;
}

const placeholder = () => Object.assign(document.createElement('span'), { className: 'icon-btn slot' });

function moveButtons(key, index, move) {
  const wrap = document.createElement('div');
  wrap.className = 'move';
  wrap.append(
    button({ iconName: 'up', title: 'Move up', focusKey: `up:${key}`, onclick: () => move(index, index - 1) }),
    button({ iconName: 'down', title: 'Move down', focusKey: `down:${key}`, onclick: () => move(index, index + 1) }),
  );
  return wrap;
}

function makeReorderable(el, handle, index, move) {
  handle.onmousedown = () => {
    el.draggable = true;
  };
  el.onmouseup = () => {
    el.draggable = false;
  };
  el.ondragstart = (e) => {
    dragging = { move, index };
    el.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  };
  el.ondragend = () => {
    el.draggable = false;
    dragging = null;
    render();
  };
  el.ondragover = (e) => {
    if (dragging?.move !== move) return;
    e.preventDefault();
    el.classList.add('drop-above');
  };
  el.ondragleave = () => el.classList.remove('drop-above');
  el.ondrop = (e) => {
    e.preventDefault();
    if (dragging?.move === move) move(dragging.index, dragging.index < index ? index - 1 : index);
  };
}

function setBusy(busy) {
  $('layout').inert = busy;
  $('save').disabled = $('undo').disabled = busy;
}

function cachedPosters(url) {
  if (!posters.has(url)) {
    const metas = fetchJson(url)
      .then((body) => (body.metas || []).filter((m) => m.poster))
      .catch(() => {
        posters.delete(url);
        return [];
      });
    posters.set(url, metas);
  }
  return posters.get(url);
}

function fillPosters(strip, metasPromise) {
  strip.innerHTML = '<div class="poster"></div>'.repeat(7);
  metasPromise.then((metas) => {
    if (!metas.length) {
      strip.replaceWith(
        Object.assign(document.createElement('p'), { className: 'empty', textContent: 'Nothing here yet' }),
      );
      return;
    }
    strip.replaceChildren(
      ...metas.map((m) => {
        const p = document.createElement('div');
        p.className = 'poster';
        p.title = m.name;
        p.style.backgroundImage = `url("${m.poster}")`;
        return p;
      }),
    );
  });
}

function toLists(rows) {
  const byId = new Map();
  for (const row of rows) {
    if (!byId.has(row.id)) {
      byId.set(row.id, {
        id: row.id,
        name: row.name,
        source: row.source,
        sort: row.sort,
        hideWatched: row.hideWatched,
        removed: row.removed,
        liked: row.liked,
        types: {},
      });
    }
    byId.get(row.id).types[row.type] = row.enabled;
  }
  return [...byId.values()];
}

function toRows() {
  return lists.flatMap((list) =>
    Object.entries(list.types).map(([type, enabled]) => ({
      id: list.id,
      type,
      name: list.name,
      source: list.source,
      sort: list.sort,
      hideWatched: list.hideWatched,
      removed: list.removed,
      liked: list.liked,
      enabled,
    })),
  );
}

function setLists(rows) {
  const lastTypes = new Map(lists.map((list) => [list.id, list.lastTypes]));
  lists = toLists(rows);
  for (const list of lists) list.lastTypes = lastTypes.get(list.id);
  const fresh = new Map(lists.map((list) => [list.id, list]));
  const follow = (snapshot) => {
    const known = new Set(snapshot.map((list) => list.id));
    return [
      ...snapshot.filter((list) => fresh.has(list.id)),
      ...lists.filter((list) => !known.has(list.id)).map((list) => structuredClone(list)),
    ];
  };
  history.splice(0, history.length, ...history.map(follow));
  settled = structuredClone(lists);
}

const ignoringLikes = (all) => JSON.stringify(all, (key, value) => (key === 'liked' ? undefined : value));
const onListTabs = () => !$('rows-view').hidden || !$('public-view').hidden;

const isOn = (list) => !list.removed && Object.values(list.types).some(Boolean);
const keptLists = () => lists.filter((list) => !list.removed);
const shownFirst = () => [...lists.filter(isOn), ...lists.filter((list) => !isOn(list))];
const selection = () => keptLists().filter((list) => selected.has(list.id));
const layoutsFor = (list) => Object.keys(LAYOUTS).filter((key) => LAYOUTS[key].types.every((t) => t in list.types));

function layoutOf(types = {}) {
  if (types.all) return 'all';
  if (types.movie && types.series) return 'split';
  if (types.movie) return 'movie';
  if (types.series) return 'series';
  return null;
}

function setLayout(list, key) {
  for (const t of Object.keys(list.types)) list.types[t] = LAYOUTS[key].types.includes(t);
}

function setVisible(list, visible) {
  if (!visible) {
    list.lastTypes = { ...list.types };
    for (const t of Object.keys(list.types)) list.types[t] = false;
    return;
  }
  const restore = layoutOf(list.lastTypes) ? list.lastTypes : null;
  const first = Object.keys(list.types)[0];
  for (const t of Object.keys(list.types)) list.types[t] = restore ? restore[t] : t === first;
}

function menuItem(label, checked, onclick, count = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('role', 'menuitemcheckbox');
  b.setAttribute('aria-checked', checked);
  b.innerHTML = `<span></span><span class="applies"></span>${icon('check', 14)}`;
  b.firstChild.textContent = label;
  b.children[1].textContent = count;
  b.lastElementChild.classList.add('check');
  b.onclick = (e) => {
    e.stopPropagation();
    onclick();
  };
  return b;
}

function optionsMenu(targets, id) {
  const wrap = document.createElement('div');
  wrap.className = 'opts';
  const bulk = id === 'selection';
  const arrangeable = targets.filter((list) => layoutsFor(list).length > 1);
  const layouts = Object.keys(LAYOUTS).filter((key) => arrangeable.some((list) => layoutsFor(list).includes(key)));
  const layoutNow = (list) => layoutOf(list.types) ?? layoutOf(list.lastTypes) ?? layoutsFor(list)[0];
  const sortsFor = (list) => SORTS_BY_KIND[list.source.kind] ?? [];
  const sortable = targets.filter((list) => sortsFor(list).length);
  const sorts = Object.keys(SORT_LABELS).filter((key) => sortable.some((list) => sortsFor(list).includes(key)));
  const hideable = targets.filter((list) => HIDEABLE.includes(list.source.kind));
  const removable = targets.filter((list) => REMOVABLE.includes(list.source.kind));
  if (!bulk && !layouts.length && !sorts.length && !hideable.length) return placeholder();

  const toggle = button({
    iconName: 'sliders',
    title: bulk ? 'Options for selected lists' : 'List options',
    focusKey: `menu:${id}`,
    onclick: (e) => {
      e.stopPropagation();
      openMenu = openMenu === id ? null : id;
      render();
      if (openMenu && e.detail === 0) document.querySelector('.menu button')?.focus({ preventScroll: true });
    },
  });
  toggle.disabled = !layouts.length && !sorts.length && !hideable.length;
  toggle.setAttribute('aria-haspopup', 'menu');
  toggle.setAttribute('aria-expanded', openMenu === id);
  const changed = targets.some(
    (list) => layoutNow(list) !== layoutsFor(list)[0] || list.sort !== 'rank' || list.hideWatched,
  );
  if (changed && !bulk) toggle.insertAdjacentHTML('beforeend', '<span class="dot"></span>');
  wrap.append(toggle);
  if (openMenu !== id) return wrap;

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.setAttribute('role', 'menu');
  menu.onclick = (e) => e.stopPropagation();
  menu.onkeydown = (e) => {
    const items = [...menu.querySelectorAll('button')];
    const at = items.indexOf(document.activeElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    items[(next + items.length) % items.length].focus();
  };
  const applies = (some) => (some.length < targets.length ? `${some.length} list${some.length === 1 ? '' : 's'}` : '');
  const heading = (text) => Object.assign(document.createElement('h4'), { textContent: text });
  const section = (...items) => {
    if (menu.childElementCount) menu.append(document.createElement('hr'));
    menu.append(...items);
  };
  if (layouts.length) {
    section(
      heading('Layout'),
      ...layouts.map((key) =>
        menuItem(
          LAYOUTS[key].label,
          arrangeable.every((list) => layoutNow(list) === key && (bulk || isOn(list))),
          () => {
            for (const list of arrangeable.filter((list) => layoutsFor(list).includes(key))) {
              const staysHidden = bulk && !isOn(list);
              setLayout(list, key);
              if (staysHidden) setVisible(list, false);
            }
            change();
          },
          applies(arrangeable.filter((list) => layoutsFor(list).includes(key))),
        ),
      ),
    );
  }
  if (sorts.length) {
    section(
      heading('Sort'),
      ...sorts.map((key) =>
        menuItem(
          SORT_LABELS[key],
          sortable.every((list) => list.sort === key),
          () => {
            for (const list of sortable) if (sortsFor(list).includes(key)) list.sort = key;
            change();
          },
          applies(sortable.filter((list) => sortsFor(list).includes(key))),
        ),
      ),
    );
  }
  if (hideable.length) {
    const hidden = hideable.every((list) => list.hideWatched);
    section(
      menuItem(
        'Hide watched titles',
        hidden,
        () => {
          for (const list of hideable) list.hideWatched = !hidden;
          change();
        },
        applies(hideable),
      ),
    );
  }
  if (removable.length && !bulk) {
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'danger';
    remove.setAttribute('role', 'menuitem');
    remove.innerHTML = `<span>Remove list</span>${icon('trash', 14)}`;
    remove.onclick = () => {
      const keyboard = remove.matches(':focus-visible');
      const index = keptLists().indexOf(targets[0]);
      openMenu = null;
      removeLists(removable);
      if (keyboard) ($('rows').children[index] ?? $('rows').lastChild).querySelector('[data-focus^="eye:"]').focus();
    };
    section(remove);
  }
  wrap.append(menu);
  requestAnimationFrame(() => {
    const anchor = toggle.getBoundingClientRect();
    const below = $('footer').getBoundingClientRect().top - anchor.bottom - 14;
    const above = anchor.top - 14;
    const height = menu.offsetHeight;
    if (height > below && height <= above) return menu.classList.add('up');
    const lift = Math.min(Math.max(0, height - below), anchor.bottom);
    menu.style.top = `calc(100% + ${6 - lift}px)`;
    menu.style.maxHeight = `${below + lift}px`;
  });
  return wrap;
}

function moveLists(group, before) {
  const kept = keptLists();
  const anchor = before && kept.slice(kept.indexOf(before)).find((list) => !group.includes(list));
  const rest = lists.filter((list) => !group.includes(list));
  const at = anchor ? rest.indexOf(anchor) : rest.length;
  lists = [...rest.slice(0, at), ...group, ...rest.slice(at)];
  change();
}

function moveList(from, to) {
  const kept = keptLists();
  const group = selected.has(kept[from].id) ? selection() : [kept[from]];
  if (to < 0 || to >= kept.length || (from === to && group.length === 1)) return;
  moveLists(group, kept[to < from ? to : to + 1]);
}

function removeLists(group) {
  for (const list of group) {
    list.removed = true;
    selected.delete(list.id);
  }
  change();
  const what = group.length === 1 ? `“${group[0].name}”` : `${group.length} lists`;
  $('status').textContent = `Removed ${what}. Save to update Stremio.`;
}

function restoreLists() {
  for (const list of lists) list.removed = undefined;
  change();
}

function setSelecting(on) {
  selecting = on;
  lastPicked = null;
  selected.clear();
  render();
}

function pick(list, range) {
  const kept = keptLists();
  const on = !selected.has(list.id);
  const from = range ? kept.findIndex((other) => other.id === lastPicked) : -1;
  const ends = [kept.indexOf(list), from === -1 ? kept.indexOf(list) : from].sort((a, b) => a - b);
  for (const { id } of kept.slice(ends[0], ends[1] + 1)) {
    if (on) selected.add(id);
    else selected.delete(id);
  }
  lastPicked = list.id;
  render();
}

function limitsTip() {
  const tip = Object.assign(document.createElement('span'), { className: 'tip' });
  tip.innerHTML =
    `<button type="button" class="tip-btn" aria-label="About these lists" aria-describedby="tip-limits">${icon('info', 14)}</button>` +
    '<span class="tip-text" id="tip-limits" role="tooltip">Lists that come with Trakt, like Trending, can’t be removed, and some can’t be sorted.</span>';
  return tip;
}

function groupButton(kept) {
  const b = button({
    iconName: 'group',
    title: 'Move shown lists to the top',
    focusKey: 'bulk:group',
    onclick: () => {
      lists = shownFirst();
      change();
      $('status').textContent = 'Moved shown lists to the top.';
    },
  });
  b.className = 'select-text group';
  b.append(Object.assign(document.createElement('span'), { textContent: 'Group' }));
  b.disabled = kept.findLastIndex(isOn) < kept.filter(isOn).length;
  return b;
}

function renderSelectBar() {
  const bar = $('select-bar');
  const text = (label, focusKey, onclick) =>
    Object.assign(button({ label, focusKey, onclick }), { className: 'select-text' });
  bar.hidden = !selecting;
  $('tabs').hidden = selecting;
  if (!selecting) return bar.replaceChildren();

  const kept = keptLists();
  const group = selection();
  const removable = group.filter((list) => REMOVABLE.includes(list.source.kind));
  const all = group.length === kept.length;
  const show = (visible) => () => {
    for (const list of group) if (isOn(list) !== visible) setVisible(list, visible);
    change();
  };
  const action = (iconName, title, onclick, enabled = group.length) =>
    Object.assign(button({ iconName, title, focusKey: `bulk:${iconName}`, onclick }), { disabled: !enabled });
  const count = Object.assign(document.createElement('span'), { className: 'select-count' });
  count.append(String(group.length), Object.assign(document.createElement('span'), { textContent: ' selected' }));
  bar.replaceChildren(
    text(all ? 'None' : 'All', 'select-all', () => {
      selected.clear();
      if (!all) for (const list of kept) selected.add(list.id);
      render();
    }),
    count,
    ...(removable.length < group.length ? [limitsTip()] : []),
    groupButton(kept),
    Object.assign(
      action('toTop', 'Move to top', () => moveLists(group, kept[0])),
      { className: 'icon-btn touch' },
    ),
    Object.assign(
      action('toBottom', 'Move to bottom', () => moveLists(group)),
      { className: 'icon-btn touch' },
    ),
    action('eye', 'Show', show(true)),
    action('eyeOff', 'Hide', show(false)),
    optionsMenu(group, 'selection'),
    action(
      'trash',
      removable.length === group.length
        ? 'Remove'
        : `Remove ${removable.length} of ${group.length}. Lists that come with Trakt can only be hidden.`,
      () => removeLists(removable),
      removable.length,
    ),
    text('Done', 'select', () => setSelecting(false)),
  );
}

function listRow(list, index, number) {
  const on = isOn(list);
  const el = document.createElement('li');
  el.className = 'row' + (on ? '' : ' off');
  el.innerHTML = `
    <span class="no" title="Drag to reorder"></span>
    <input class="name" aria-label="List name">
    <div class="controls"></div>`;
  const no = el.querySelector('.no');
  if (on) no.append(Object.assign(document.createElement('span'), { textContent: String(number).padStart(2, '0') }));

  const name = el.querySelector('.name');
  name.value = list.name;
  name.dataset.focus = `name:${list.id}`;
  if (list.source.kind === 'list' && list.source.user !== 'null') name.title = `List by ${list.source.user}`;
  name.onchange = () => {
    record();
    $('undo').hidden = !history.length || !onListTabs();
  };
  name.oninput = () => {
    list.name = name.value;
    markUnsaved();
    for (const title of document.querySelectorAll(`#board [data-list="${CSS.escape(list.id)}"] b`))
      title.textContent = list.name;
  };

  if (selecting) {
    const box = Object.assign(document.createElement('input'), { type: 'checkbox', checked: selected.has(list.id) });
    box.setAttribute('aria-label', `Select ${list.name}`);
    box.dataset.focus = `pick:${list.id}`;
    no.replaceChildren(box);
    name.tabIndex = -1;
    el.classList.toggle('picked', box.checked);
    el.title = box.checked ? 'Drag to move the selected lists' : '';
    el.onclick = (e) => pick(list, e.shiftKey);
    makeReorderable(el, el, index, moveList);
    return el;
  }

  el.querySelector('.controls').append(
    optionsMenu([list], list.id),
    button({
      iconName: on ? 'eye' : 'eyeOff',
      title: on ? 'Hide list' : 'Show list',
      focusKey: `eye:${list.id}`,
      onclick: () => {
        setVisible(list, !on);
        change();
      },
    }),
    moveButtons(list.id, index, moveList),
  );
  makeReorderable(el, no, index, moveList);
  return el;
}

function boardRow(row) {
  const el = document.createElement('div');
  el.className = 'board-row';
  el.dataset.list = row.id;
  el.innerHTML = '<h3><b></b><span></span></h3><div class="posters"></div>';
  el.querySelector('b').textContent = row.name;
  el.querySelector('h3 span').textContent = ` - ${BOARD_TYPE[row.type]}`;
  const query = new URLSearchParams({ sort: row.sort, hideWatched: row.hideWatched ? '1' : '0' });
  fillPosters(
    el.querySelector('.posters'),
    cachedPosters(`/api/preview/${encodeURIComponent(row.type)}/${encodeURIComponent(row.id)}?${query}`),
  );
  return el;
}

function renderBoard() {
  const ours = toRows()
    .filter((row) => row.enabled && !row.removed)
    .map(boardRow);
  if (!ours.length)
    ours.push(
      Object.assign(document.createElement('p'), {
        className: 'empty none-shown',
        textContent: stremio.addons
          ? 'No Traktio lists are shown. Any other rows here come from your other Stremio addons.'
          : 'No lists are shown.',
      }),
    );
  if (!stremio.addons) return $('board').replaceChildren(...ours);
  $('board').replaceChildren(
    ...(stremio.continueWatching.length ? [continueWatchingRow()] : []),
    ...stremio.addons.flatMap((addon) =>
      addon.removed ? [] : isOurs(addon) ? ours : visibleBoardCatalogs(addon).map((cat) => otherBoardRow(addon, cat)),
    ),
  );
}

function render() {
  const active = document.activeElement;
  const focused = active?.matches(':focus-visible') ? active.dataset.focus : undefined;
  let number = 0;
  const kept = keptLists();
  const removed = lists.length - kept.length;
  $('rows').replaceChildren(...kept.map((list, i) => listRow(list, i, isOn(list) ? ++number : 0)));
  $('rows').classList.toggle('selecting', selecting);
  renderSelectBar();
  $('undo').hidden = !history.length || !onListTabs();
  $('restore').hidden = !removed;
  $('restore').textContent = `Restore ${removed} removed list${removed > 1 ? 's' : ''}`;
  renderStremio();
  renderBoard();
  if (!focused) return;
  const usable = (el) => el?.isConnected && !el.disabled && el.offsetParent;
  if (usable(active)) return;
  const target = [
    `[data-focus="${CSS.escape(focused)}"]`,
    '[data-focus="select-all"]',
    '#rows [data-focus^="eye:"]',
    '#rows input',
  ]
    .map((selector) => document.querySelector(selector))
    .find(usable);
  target?.focus();
}

function markUnsaved() {
  unsaved = true;
  document.body.classList.add('dirty');
  $('status').textContent = 'Unsaved changes';
}

function record() {
  if (ignoringLikes(lists) === ignoringLikes(settled)) return;
  history.push(settled);
  if (history.length > MAX_UNDO) history.shift();
  settled = structuredClone(lists);
}

function undo() {
  if ($('save').disabled || !history.length || !onListTabs()) return;
  const now = new Map(lists.map((list) => [list.id, list]));
  lists = history.pop().map((list) => ({ ...list, liked: now.get(list.id)?.liked }));
  settled = structuredClone(lists);
  change();
  renderPublic();
  $('status').textContent = 'Change undone.';
}

function change() {
  record();
  markUnsaved();
  render();
}

function closeMenu({ refocus = false } = {}) {
  if (!openMenu) return;
  const id = openMenu;
  openMenu = null;
  render();
  if (refocus) document.querySelector(`[data-focus="${CSS.escape(`menu:${id}`)}"]`)?.focus();
}

async function save() {
  setBusy(true);
  $('status').textContent = 'Saving…';
  try {
    setLists(
      await fetchJson('/api/rows', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toRows()),
      }),
    );
    settings = await fetchJson('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    unsaved = false;
    document.body.classList.remove('dirty');
    render();
    if (!stremio.addons) {
      $('status').textContent = 'Saved. Install the addon or restart Stremio to see changes.';
      return;
    }
    $('status').textContent = 'Applying to Stremio…';
    try {
      await syncStremio();
      $('status').textContent = 'Saved and applied to Stremio.';
    } catch (err) {
      $('status').textContent = `Saved, but couldn’t update Stremio: ${err.message}`;
    }
    render();
  } catch (err) {
    $('status').textContent = `Save failed: ${err.message}`;
  } finally {
    setBusy(false);
  }
}

async function refresh() {
  $('refresh').classList.add('spinning');
  try {
    const fresh = await fetchJson('/api/rows');
    const key = (row) => `${row.type}:${row.id}`;
    const current = toRows();
    const freshRows = new Map(fresh.map((row) => [key(row), row]));
    const currentKeys = new Set(current.map(key));
    const knownIds = new Set(current.map((row) => row.id));
    const added = new Set(fresh.filter((row) => !knownIds.has(row.id)).map((row) => row.id)).size;
    setLists([
      ...current
        .filter((row) => freshRows.has(key(row)))
        .map((row) => ({ ...row, liked: freshRows.get(key(row)).liked })),
      ...fresh.filter((row) => !currentKeys.has(key(row))),
    ]);
    for (const url of posters.keys()) if (url.startsWith('/api/preview/')) posters.delete(url);
    render();
    $('status').textContent = added ? `${added} new list${added > 1 ? 's' : ''} added` : 'Up to date';
  } catch {
    $('status').textContent = 'Couldn’t reach Trakt';
  } finally {
    $('refresh').classList.remove('spinning');
  }
}

const listKey = (list) => `${list.user}/${list.id}`;

function finishLoading() {
  $('public-lists').removeAttribute('aria-busy');
  Object.assign($('public-more'), { disabled: false, textContent: 'Show more' });
  $('public-more').hidden = browse.done || !browse.lists.length;
}

async function loadPublic({ reset = false } = {}) {
  const token = ++browse.token;
  const page = reset ? 1 : browse.page + 1;
  for (const b of document.querySelectorAll('[data-browse]'))
    b.setAttribute('aria-pressed', !browse.query && b.dataset.browse === browse.kind);
  $('public-lists').setAttribute('aria-busy', 'true');
  Object.assign($('public-more'), { disabled: true, textContent: 'Loading…' });
  if (!browse.lists.length) $('public-status').textContent = 'Loading…';
  const query = new URLSearchParams({
    kind: browse.query ? 'search' : browse.kind,
    query: browse.query,
    page: String(page),
  });
  let lists;
  try {
    lists = (await fetchJson(`/api/public-lists?${query}`)).lists;
  } catch (err) {
    if (token !== browse.token) return;
    if (reset) {
      browse.lists = [];
      renderPublic();
    }
    $('public-status').textContent = `Couldn’t load lists: ${err.message}`;
    finishLoading();
    return;
  }
  if (token !== browse.token) return;
  if (reset) browse.lists = [];
  browse.page = page;
  browse.done = lists.length < BROWSE_PAGE_SIZE;
  const known = new Set(browse.lists.map(listKey));
  const fresh = lists.filter((list) => !known.has(listKey(list)));
  browse.lists.push(...fresh);
  renderPublic();
  $('public-status').textContent = browse.lists.length
    ? ''
    : browse.query
      ? `No public lists match “${browse.query}”`
      : 'Trakt has nothing to show here right now';
  finishLoading();
  if (reset && $('public-view').getBoundingClientRect().top < 0) $('public-view').scrollIntoView();
}

function renderPublic() {
  const lists =
    browse.sort === 'trakt' ? browse.lists : [...browse.lists].sort((a, b) => b[browse.sort] - a[browse.sort]);
  $('public-lists').replaceChildren(...lists.map(publicRow));
}

function updateRow(key) {
  const list = browse.lists.find((l) => listKey(l) === key);
  const el = $('public-lists').querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (!list || !el) return;
  const row = publicRow(list);
  el.replaceWith(row);
  if (browse.focus?.key !== key) return;
  (row.querySelector(`[data-focus="${browse.focus.part}"]`) ?? row.querySelector('.controls').lastChild).focus();
  browse.focus = null;
}

function keepFocus(b, list) {
  browse.focus = b.matches(':focus-visible') ? { key: listKey(list), part: b.dataset.focus } : null;
}

const findPublic = ({ user, id }) => lists.find((list) => list.id === `list.${user}.${id}`);

let adding = Promise.resolve();

async function addPublic(list) {
  try {
    await fetchJson('/api/public-lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: list.user, id: list.id }),
    });
  } catch (err) {
    $('status').textContent = `Couldn’t add “${list.name}”: ${err.message}`;
    updateRow(listKey(list));
    return;
  }
  const known = findPublic(list);
  await refresh();
  const added = findPublic(list);
  if (!added) {
    updateRow(listKey(list));
    $('status').textContent = `Added “${list.name}”, but couldn’t load it. Reload the page to see it.`;
    return;
  }
  if (!known) {
    lists.splice(lists.indexOf(added), 1);
    lists.splice(lists.findLastIndex(isOn) + 1, 0, added);
  }
  added.removed = undefined;
  if (!isOn(added)) setVisible(added, true);
  if (!known) for (const snapshot of history) snapshot.find((other) => other.id === added.id).removed = true;
  if (!known) settled.find((other) => other.id === added.id).removed = true;
  change();
  updateRow(listKey(list));
  $('status').textContent = `Added “${list.name}”. Save to show it in Stremio.`;
}

async function likePublic(list, liked) {
  try {
    await fetchJson(`/api/public-lists/${encodeURIComponent(list.user)}/${encodeURIComponent(list.id)}/like`, {
      method: liked ? 'POST' : 'DELETE',
    });
    findPublic(list).liked = liked || undefined;
    $('status').textContent = `${liked ? 'Liked' : 'Unliked'} “${list.name}” on Trakt.`;
  } catch (err) {
    $('status').textContent = `Couldn’t ${liked ? 'like' : 'unlike'} “${list.name}”: ${err.message}`;
  }
  updateRow(listKey(list));
}

function likeButton(list, added) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'like' + (added.liked ? ' liked' : '');
  b.innerHTML = `${icon('heart', 14)}<span></span>`;
  b.lastChild.textContent = added.liked ? 'Liked' : 'Like on Trakt';
  b.title = added.liked ? 'Unlike on Trakt' : 'Like on Trakt';
  b.setAttribute('aria-label', b.title);
  b.dataset.focus = 'like';
  b.onclick = () => {
    keepFocus(b, list);
    b.disabled = true;
    likePublic(list, !added.liked);
  };
  return b;
}

function publicRow(list) {
  const el = document.createElement('li');
  el.className = 'row public';
  el.dataset.key = listKey(list);
  const expanded = browse.expanded === listKey(list);
  el.innerHTML = `
    <button class="peek" aria-expanded="${expanded}" title="${expanded ? 'Hide titles' : 'See titles'}">
      <div class="covers"></div>
      <div class="list-info"><b></b><span></span></div>
    </button>
    <div class="controls"></div>`;
  el.querySelector('.peek').onclick = () => {
    const previous = browse.expanded;
    browse.expanded = expanded ? null : listKey(list);
    if (previous && previous !== listKey(list)) updateRow(previous);
    updateRow(listKey(list));
  };
  el.querySelector('.covers').append(
    ...Array.from({ length: 4 }, (_, i) => {
      const p = document.createElement('div');
      p.className = 'poster';
      if (list.posters[i]) p.style.backgroundImage = `url("${list.posters[i]}")`;
      return p;
    }),
  );
  el.querySelector('b').textContent = list.name;
  el.querySelector('.list-info span').textContent =
    `${list.user === 'null' ? '' : `${list.user} · `}${list.itemCount.toLocaleString('en')} titles · ${compact.format(list.likes)} likes`;
  const controls = el.querySelector('.controls');
  const added = findPublic(list);
  if (added && isOn(added)) {
    controls.append(
      likeButton(list, added),
      button({
        iconName: 'trash',
        title: 'Remove list',
        onclick: (e) => {
          keepFocus(e.currentTarget, list);
          removeLists([added]);
          updateRow(listKey(list));
        },
      }),
    );
  } else {
    const add = button({
      iconName: 'plus',
      title: 'Add list',
      onclick: () => {
        keepFocus(add, list);
        add.disabled = true;
        adding = adding.then(() => addPublic(list));
      },
    });
    controls.append(add);
  }
  if (expanded) {
    const strip = Object.assign(document.createElement('div'), { className: 'posters' });
    el.append(strip);
    fillPosters(
      strip,
      cachedPosters(`/api/public-lists/${encodeURIComponent(list.user)}/${encodeURIComponent(list.id)}`),
    );
  }
  return el;
}

function setupPublic() {
  let typing;
  for (const b of document.querySelectorAll('[data-browse]'))
    b.onclick = () => {
      browse.kind = b.dataset.browse;
      browse.query = $('list-search').value = '';
      loadPublic({ reset: true });
    };
  $('list-search').oninput = () => {
    clearTimeout(typing);
    typing = setTimeout(() => {
      browse.query = $('list-search').value.trim();
      loadPublic({ reset: true });
    }, 350);
  };
  $('list-sort').onchange = () => {
    browse.sort = $('list-sort').value;
    renderPublic();
  };
  $('public-more').onclick = () => loadPublic();
}

const THEMES = {
  auto: { next: 'light', label: 'Theme: matches your system' },
  light: { next: 'dark', label: 'Theme: light' },
  dark: { next: 'auto', label: 'Theme: dark' },
};

function setTheme(theme) {
  if (theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  const b = $('theme');
  b.innerHTML = icon(theme);
  b.title = `${THEMES[theme].label}. Click to change.`;
  b.setAttribute('aria-label', b.title);
  b.onclick = () => {
    const next = THEMES[theme].next;
    if (next === 'auto') store.remove(THEME_KEY);
    else store.set(THEME_KEY, next);
    setTheme(next);
  };
}

const DEMO_LISTS = {
  upnext: {
    name: 'Up Next',
    source: 'Series',
    posters: ['tt0903747', 'tt0944947', 'tt7366338', 'tt0306414', 'tt5753856', 'tt0141842', 'tt0367279', 'tt4574334'],
  },
  watchlist: {
    name: 'Watchlist',
    source: 'Trakt',
    posters: ['tt0816692', 'tt1375666', 'tt0468569', 'tt1160419', 'tt0137523', 'tt15398776', 'tt2861424', 'tt0110912'],
  },
  a24: {
    name: 'A24 Essentials',
    source: 'Trakt',
    posters: ['tt4975722', 'tt5052448', 'tt7784604', 'tt6751668', 'tt2582802', 'tt1392190', 'tt0482571', 'tt0407887'],
  },
};
const DEMO_FRAMES = [
  { order: ['upnext', 'watchlist', 'a24'], off: ['a24'], focus: null },
  { order: ['upnext', 'watchlist', 'a24'], off: ['a24'], focus: 'a24' },
  { order: ['upnext', 'watchlist', 'a24'], off: [], focus: 'a24' },
  { order: ['upnext', 'watchlist', 'a24'], off: [], focus: 'watchlist' },
  { order: ['watchlist', 'upnext', 'a24'], off: [], focus: 'watchlist' },
  { order: ['watchlist', 'upnext', 'a24'], off: [], focus: 'a24' },
  { order: ['watchlist', 'upnext', 'a24'], off: [], focus: 'a24', rename: 'Weekend picks' },
  { order: ['watchlist', 'upnext', 'a24'], off: [], focus: null, rename: 'Weekend picks' },
];
const DEMO_STEP_MS = 1300;

const demoPoster = (imdb) => `https://images.metahub.space/poster/medium/${imdb}/img`;

function renderDemoFrame(frame) {
  const name = (key) => (key === 'a24' && frame.rename) || DEMO_LISTS[key].name;
  let number = 0;
  $('demo-lists').replaceChildren(
    ...frame.order.map((key) => {
      const on = !frame.off.includes(key);
      const li = document.createElement('li');
      li.className = 'row' + (on ? '' : ' off') + (frame.focus === key ? ' focus' : '');
      li.dataset.key = key;
      li.innerHTML =
        '<span class="no"></span><span class="name"></span><div class="controls"><span class="icon-btn"></span></div>';
      if (on) li.firstChild.textContent = String(++number).padStart(2, '0');
      li.querySelector('.name').textContent = name(key);
      li.querySelector('.icon-btn').innerHTML = icon(on ? 'eye' : 'eyeOff');
      return li;
    }),
  );
  $('demo-screen').replaceChildren(
    ...frame.order
      .filter((key) => !frame.off.includes(key))
      .map((key) => {
        const row = document.createElement('div');
        row.className = 'board-row';
        row.dataset.key = key;
        row.innerHTML = '<h3><b></b><span></span></h3><div class="posters"></div>';
        row.querySelector('b').textContent = name(key);
        row.querySelector('h3 span').textContent = ` - ${DEMO_LISTS[key].source}`;
        row.lastChild.append(
          ...DEMO_LISTS[key].posters.map((imdb) => {
            const poster = document.createElement('div');
            poster.className = 'poster';
            poster.style.backgroundImage = `url("${demoPoster(imdb)}")`;
            return poster;
          }),
        );
        return row;
      }),
  );
}

function slideIntoPlace(ids, render) {
  const before = new Map();
  for (const id of ids) for (const el of $(id).children) before.set(`${id}:${el.dataset.key}`, el.offsetTop);
  render();
  for (const id of ids)
    for (const el of $(id).children) {
      const top = before.get(`${id}:${el.dataset.key}`);
      if (top === undefined) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' });
      else if (top !== el.offsetTop)
        el.animate([{ transform: `translateY(${top - el.offsetTop}px)` }, { transform: 'none' }], {
          duration: 450,
          easing: 'ease-out',
        });
    }
}

function playDemo() {
  for (const list of Object.values(DEMO_LISTS)) for (const imdb of list.posters) new Image().src = demoPoster(imdb);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return renderDemoFrame(DEMO_FRAMES.at(-1));
  let step = 0;
  const tick = () => {
    if ($('connect').hidden) return;
    const frame = DEMO_FRAMES[step];
    slideIntoPlace(['demo-lists', 'demo-screen'], () => renderDemoFrame(frame));
    step = (step + 1) % DEMO_FRAMES.length;
    setTimeout(tick, step === 0 ? DEMO_STEP_MS * 2 : DEMO_STEP_MS);
  };
  tick();
}

function showConnect(message) {
  $('loading').hidden = true;
  document.body.classList.add('signed-out');
  $('connect').hidden = false;
  if (message) $('connect-text').textContent = message;
  playDemo();
  $('connect-btn').onclick = connect;
}

function resetConnectButton(label) {
  $('device').hidden = true;
  $('connect-btn').hidden = false;
  $('connect-btn').lastElementChild.textContent = label;
}

async function connect() {
  $('connect-btn').hidden = true;
  let device;
  try {
    device = await fetchJson('/auth/device', { method: 'POST' });
  } catch {
    return resetConnectButton('Couldn’t reach Trakt. Try again');
  }
  $('device').hidden = false;
  $('device-url').href = httpsOnly(device.verificationUrl);
  $('device-url').textContent = device.verificationUrl.replace(/^https?:\/\//, '');
  $('device-code').textContent = device.userCode;
  $('device-code').onclick = () => copyText(device.userCode);

  const expiresAt = Date.now() + device.expiresIn * 1000;
  const poll = async () => {
    const { status } = await fetchJson(`/auth/device/${device.id}`, { method: 'POST' }).catch(() => ({
      status: 'pending',
    }));
    if (status === 'done') return location.reload();
    if (status === 'pending' && Date.now() < expiresAt) return setTimeout(poll, device.interval * 1000);
    resetConnectButton(status === 'denied' ? 'Access denied. Try again' : 'Code expired. Try again');
  };
  setTimeout(poll, device.interval * 1000);
}

const PREVIEW_HIDDEN = 'traktio.preview-hidden';
let peeking = [];

function renderTitlePreview() {
  for (const el of document.querySelectorAll('#title-preview [data-for]')) {
    const on = settings[el.dataset.for];
    const peek = peeking.includes(el.dataset.for);
    el.hidden = !on && !peek;
    el.classList.toggle('hinted', peek);
    el.classList.toggle('off', !on);
  }
  for (const row of document.querySelectorAll('#title-preview .tp-link:has(i[data-for])'))
    row.hidden = !row.querySelector('i[data-for]:not([hidden])');
  const box = $('title-preview');
  const target = box.querySelector('.hinted');
  if (
    target &&
    (target.offsetTop < box.scrollTop || target.offsetTop + target.offsetHeight > box.scrollTop + box.clientHeight)
  )
    box.scrollTo({ top: target.offsetTop - 16, behavior: 'smooth' });
}

function peekAt(row) {
  peeking = row ? [...row.querySelectorAll('[data-setting]')].map((input) => input.dataset.setting) : [];
  renderTitlePreview();
}

function showView(view) {
  $('rows-view').hidden = $('select').hidden = view !== 'rows';
  $('public-view').hidden = view !== 'public';
  if (view === 'public' && !browse.loaded) {
    browse.loaded = true;
    loadPublic({ reset: true });
  } else if (view === 'public') renderPublic();
  $('stremio-view').hidden = view !== 'stremio';
  $('settings-view').hidden = view !== 'settings';
  $('board').hidden = $('app-search').hidden = view === 'settings';
  $('title-preview').hidden = view !== 'settings';
  $('undo').hidden = !history.length || !onListTabs();
  for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', b.dataset.view === view);
}

function togglePreview(open = !document.body.classList.contains('show-preview')) {
  document.body.classList.toggle('show-preview', open);
  store.set(PREVIEW_HIDDEN, !open);
  $('preview-toggle').setAttribute('aria-expanded', open);
  const action = $('preview-toggle').querySelector('.preview-toggle-action');
  action.innerHTML = icon(open ? 'up' : 'down');
  action.prepend(open ? 'Hide' : 'Show');
}

function setupInstall() {
  if (manifestUrl.startsWith('https://')) {
    $('install').href = manifestUrl.replace(/^https:\/\//, 'stremio://');
  } else {
    $('install').title = 'Copy URL to paste into Stremio (opening Stremio directly needs https)';
    $('install').onclick = (e) => {
      e.preventDefault();
      copyText(manifestUrl, () => {
        $('status').textContent = 'URL copied. Paste it into the search box on Stremio’s Addons page.';
      });
    };
  }
  $('copy').onclick = () =>
    copyText(manifestUrl, () => {
      $('copy').firstElementChild.innerHTML = icon('check');
      setTimeout(() => {
        $('copy').firstElementChild.innerHTML = icon('link');
      }, 1500);
    });
}

async function init() {
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon);
  setTheme(document.documentElement.dataset.theme || 'auto');
  for (const el of document.querySelectorAll('[data-trakt]'))
    el.innerHTML = traktMark(el.closest('.primary') ? 18 : el.closest('.tabs, .account') ? 14 : 16);
  document.addEventListener('click', () => closeMenu());
  window.addEventListener('beforeunload', (e) => {
    if (unsaved) e.preventDefault();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key === 'z' && !e.target.matches('input:not([type=checkbox])')) {
      e.preventDefault();
      undo();
    }
    if (e.key !== 'Escape') return;
    if (openMenu) closeMenu({ refocus: true });
    else if (selecting) setSelecting(false);
  });

  let me;
  try {
    const res = await fetch('/api/me');
    if (res.status === 401) return showConnect();
    if (!res.ok) throw new Error();
    me = await res.json();
  } catch {
    $('loading').textContent = 'Couldn’t reach Traktio. Check your connection and reload.';
    return;
  }
  if (me.reconnect) {
    await fetch('/auth/logout', { method: 'POST' }).catch(() => null);
    return showConnect('Your Trakt sign-in has expired. Connect again to pick up where you left off.');
  }

  manifestUrl = me.manifestUrl;
  settings = me.settings;
  for (const row of document.querySelectorAll('#settings-view .row')) {
    row.onmouseenter = row.onfocusin = () => peekAt(row);
    row.onmouseleave = row.onfocusout = () => peekAt(null);
  }
  for (const input of document.querySelectorAll('[data-setting]')) {
    const { setting } = input.dataset;
    input.checked = settings[setting];
    input.onchange = () => {
      settings[setting] = input.checked;
      renderTitlePreview();
      const placed = !input.checked || input.dataset.aboveCinemeta === undefined || keepAboveCinemeta();
      change();
      if (!placed) $('status').textContent = 'Connect Stremio to move Traktio above Cinemeta, or move it in Stremio.';
    };
  }
  renderTitlePreview();
  $('account').hidden = false;
  $('user').textContent = me.traktUser;
  $('trakt-link').href = $('manage').href = `https://app.trakt.tv/users/${encodeURIComponent(me.traktUser)}/lists`;
  $('refresh').onclick = refresh;
  $('logout').onclick = async () => {
    await fetch('/auth/logout', { method: 'POST' }).catch(() => null);
    location.reload();
  };
  $('delete-data').onclick = async () => {
    if (!confirm('Delete your Traktio data? This revokes Trakt access and your Stremio addon stops working.')) return;
    try {
      await fetchJson('/api/delete-account', { method: 'POST' });
    } catch (err) {
      $('status').textContent = `Couldn’t delete your data: ${err.message}`;
      return;
    }
    location.reload();
  };
  setupInstall();
  $('save').onclick = save;
  $('restore').onclick = restoreLists;
  $('undo').onclick = undo;
  $('select').onclick = () => setSelecting(true);
  for (const b of document.querySelectorAll('[data-view]')) b.onclick = () => showView(b.dataset.view);
  $('preview-toggle').onclick = () => togglePreview();
  if (store.get(PREVIEW_HIDDEN)) togglePreview(false);
  setupPublic();

  try {
    setLists(await fetchJson('/api/rows'));
  } catch {
    $('loading').textContent = 'Couldn’t load your Trakt lists. Try refreshing in a minute.';
    return;
  }
  $('loading').hidden = true;
  $('layout').hidden = false;
  $('footer').hidden = false;
  render();
  setupStremio();
}

init();
