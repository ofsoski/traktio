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
const posters = new Map();
const BROWSE_PAGE_SIZE = 20;
const browse = {
  kind: 'popular',
  query: '',
  page: 0,
  lists: [],
  open: null,
  expanded: null,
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
  $('save').disabled = busy;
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
      enabled,
    })),
  );
}

function setLists(rows) {
  const lastTypes = new Map(lists.map((list) => [list.id, list.lastTypes]));
  lists = shownFirst(toLists(rows));
  for (const list of lists) list.lastTypes = lastTypes.get(list.id);
}

const isOn = (list) => Object.values(list.types).some(Boolean);
const shownFirst = (all) => {
  const kept = all.filter((list) => !list.removed);
  return [...kept.filter(isOn), ...kept.filter((list) => !isOn(list)), ...all.filter((list) => list.removed)];
};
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

function menuItem(label, checked, onclick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('role', 'menuitemcheckbox');
  b.setAttribute('aria-checked', checked);
  b.innerHTML = `<span></span>${icon('check', 14)}`;
  b.firstChild.textContent = label;
  b.lastElementChild.classList.add('check');
  b.onclick = (e) => {
    e.stopPropagation();
    onclick();
  };
  return b;
}

function optionsMenu(list) {
  const wrap = document.createElement('div');
  wrap.className = 'opts';
  const layouts = layoutsFor(list);
  const layout = layoutOf(list.types) ?? layoutOf(list.lastTypes) ?? layouts[0];
  const sorts = SORTS_BY_KIND[list.source.kind];
  const hideable = HIDEABLE.includes(list.source.kind);
  if (layouts.length < 2 && !sorts && !hideable) return placeholder();

  const toggle = button({
    iconName: 'sliders',
    title: 'List options',
    focusKey: `menu:${list.id}`,
    onclick: (e) => {
      e.stopPropagation();
      openMenu = openMenu === list.id ? null : list.id;
      render();
      if (openMenu && e.detail === 0) document.querySelector('.menu button')?.focus({ preventScroll: true });
    },
  });
  toggle.setAttribute('aria-haspopup', 'menu');
  toggle.setAttribute('aria-expanded', openMenu === list.id);
  const changed = layout !== layouts[0] || (sorts && list.sort !== 'rank') || list.hideWatched;
  if (changed) toggle.insertAdjacentHTML('beforeend', '<span class="dot"></span>');
  wrap.append(toggle);
  if (openMenu !== list.id) return wrap;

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
  const heading = (text) => Object.assign(document.createElement('h4'), { textContent: text });
  const section = (...items) => {
    if (menu.childElementCount) menu.append(document.createElement('hr'));
    menu.append(...items);
  };
  if (layouts.length > 1) {
    section(
      heading('Layout'),
      ...layouts.map((key) =>
        menuItem(LAYOUTS[key].label, layout === key && isOn(list), () => {
          setLayout(list, key);
          change();
        }),
      ),
    );
  }
  if (sorts) {
    section(
      heading('Sort'),
      ...sorts.map((key) =>
        menuItem(SORT_LABELS[key], list.sort === key, () => {
          list.sort = key;
          change();
        }),
      ),
    );
  }
  if (hideable) {
    section(
      menuItem('Hide watched titles', list.hideWatched, () => {
        list.hideWatched = !list.hideWatched;
        change();
      }),
    );
  }
  wrap.append(menu);
  requestAnimationFrame(() => {
    const anchor = toggle.getBoundingClientRect();
    const below = $('footer').getBoundingClientRect().top - anchor.bottom - 14;
    const above = anchor.top - 14;
    const up = menu.offsetHeight > below && above > below;
    menu.classList.toggle('up', up);
    menu.style.maxHeight = `${up ? above : below}px`;
  });
  return wrap;
}

function moveList(from, to) {
  const shown = lists.filter(isOn).length;
  const [first, last] = isOn(lists[from]) ? [0, shown - 1] : [shown, lists.filter((list) => !list.removed).length - 1];
  to = Math.min(last, Math.max(first, to));
  if (from === to) return;
  const [list] = lists.splice(from, 1);
  lists.splice(to, 0, list);
  change();
}

function removeList(list) {
  if (isOn(list)) setVisible(list, false);
  list.removed = true;
  change();
  $('status').textContent = `Removed “${list.name}”. Save to update Stremio.`;
}

function restoreLists() {
  for (const list of lists) list.removed = undefined;
  change();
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
  name.oninput = () => {
    list.name = name.value;
    markUnsaved();
    for (const title of document.querySelectorAll(`#board [data-list="${CSS.escape(list.id)}"] b`))
      title.textContent = list.name;
  };

  el.querySelector('.controls').append(
    ...(REMOVABLE.includes(list.source.kind)
      ? [
          button({
            iconName: 'trash',
            title: 'Remove from Traktio (stays on Trakt)',
            focusKey: `remove:${list.id}`,
            onclick: () => removeList(list),
          }),
        ]
      : []),
    optionsMenu(list),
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
    .filter((row) => row.enabled)
    .map(boardRow);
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
  const kept = lists.filter((list) => !list.removed);
  const removed = lists.length - kept.length;
  $('rows').replaceChildren(...kept.map((list, i) => listRow(list, i, isOn(list) ? ++number : 0)));
  $('restore').hidden = !removed;
  $('restore').textContent = `Restore ${removed} removed list${removed > 1 ? 's' : ''}`;
  renderStremio();
  renderBoard();
  if (focused) document.querySelector(`[data-focus="${CSS.escape(focused)}"]`)?.focus();
}

function markUnsaved() {
  unsaved = true;
  document.body.classList.add('dirty');
  $('status').textContent = 'Unsaved changes';
}

function change() {
  lists = shownFirst(lists);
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
    const freshKeys = new Set(fresh.map(key));
    const currentKeys = new Set(current.map(key));
    const knownIds = new Set(current.map((row) => row.id));
    const added = new Set(fresh.filter((row) => !knownIds.has(row.id)).map((row) => row.id)).size;
    setLists([
      ...current.filter((row) => freshKeys.has(key(row))),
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
      Object.assign(browse, { lists: [], open: null });
      renderPublic();
    }
    $('public-status').textContent = `Couldn’t load lists: ${err.message}`;
    finishLoading();
    return;
  }
  if (token !== browse.token) return;
  if (reset) Object.assign(browse, { lists: [], open: null });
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
  if (list && el) el.replaceWith(publicRow(list));
}

function setOpen(key) {
  const previous = browse.open;
  browse.open = key;
  if (previous) updateRow(previous);
  if (key) updateRow(key);
}

const findPublic = ({ user, id }) => lists.find((list) => list.id === `list.${user}.${id}`);

function setPublicVisible({ user, id }, visible) {
  const list = findPublic({ user, id });
  if (list) list.removed = visible ? undefined : true;
  if (list && isOn(list) !== visible) setVisible(list, visible);
  change();
}

async function addPublic(list, like) {
  try {
    await fetchJson('/api/public-lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: list.user, id: list.id, like }),
    });
  } catch (err) {
    $('status').textContent = `Couldn’t add “${list.name}”: ${err.message}`;
    return;
  }
  list.added = true;
  setOpen(null);
  await refresh();
  setPublicVisible(list, true);
  updateRow(listKey(list));
  $('status').textContent = `Added “${list.name}”${like ? ' and liked it on Trakt' : ''}. Save to show it in Stremio.`;
}

async function removePublic(list) {
  try {
    await fetchJson(`/api/public-lists/${encodeURIComponent(list.user)}/${encodeURIComponent(list.id)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    $('status').textContent = `Couldn’t remove “${list.name}”: ${err.message}`;
    return;
  }
  list.added = false;
  await refresh();
  setPublicVisible(list, false);
  updateRow(listKey(list));
  $('status').textContent = `Removed “${list.name}”. Save to update Stremio.`;
}

function confirmAdd(list) {
  const el = document.createElement('div');
  el.className = 'confirm';
  el.innerHTML = `
    <label class="like"><input type="checkbox" role="switch" class="switch"> Also like it on Trakt</label>
    <span class="hint">Shows on your Trakt profile.</span>
    <div class="actions"><button class="text-btn">Cancel</button><button class="primary">Add list</button></div>`;
  const [cancel, add] = el.querySelectorAll('button');
  cancel.onclick = () => setOpen(null);
  add.onclick = () => {
    add.disabled = true;
    addPublic(list, el.querySelector('input').checked);
  };
  return el;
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
  const inTraktio = findPublic(list);
  if (list.added && inTraktio && !inTraktio.removed) {
    const remove = Object.assign(document.createElement('button'), { className: 'text-btn', textContent: 'Remove' });
    remove.onclick = () => removePublic(list);
    controls.append(
      Object.assign(document.createElement('span'), { className: 'added', textContent: 'Added' }),
      remove,
    );
  } else if (browse.open !== listKey(list)) {
    const add = Object.assign(document.createElement('button'), { className: 'ghost', textContent: 'Add' });
    add.onclick = () => {
      setOpen(listKey(list));
      document.querySelector('#public-lists .confirm .primary')?.focus();
    };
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
  if (browse.open === listKey(list)) el.append(confirmAdd(list));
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

function showView(view) {
  $('rows-view').hidden = view !== 'rows';
  $('public-view').hidden = view !== 'public';
  if (view === 'public' && !browse.loaded) {
    browse.loaded = true;
    loadPublic({ reset: true });
  } else if (view === 'public') renderPublic();
  $('stremio-view').hidden = view !== 'stremio';
  $('settings-view').hidden = view !== 'settings';
  for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', b.dataset.view === view);
}

function togglePreview() {
  const open = document.body.classList.toggle('show-preview');
  $('preview-toggle').setAttribute('aria-expanded', open);
  $('preview-toggle').firstElementChild.innerHTML = icon(open ? 'up' : 'down');
  $('preview-toggle').lastElementChild.textContent = open ? 'Hide preview' : 'Show preview';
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
    if (e.key === 'Escape') closeMenu({ refocus: true });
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
  for (const input of document.querySelectorAll('[data-setting]')) {
    const { setting } = input.dataset;
    input.checked = settings[setting];
    input.onchange = () => {
      settings[setting] = input.checked;
      const placed = !input.checked || input.dataset.aboveCinemeta === undefined || keepAboveCinemeta();
      change();
      if (!placed) $('status').textContent = 'Connect Stremio to move Traktio above Cinemeta, or move it in Stremio.';
    };
  }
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
  for (const b of document.querySelectorAll('[data-view]')) b.onclick = () => showView(b.dataset.view);
  $('preview-toggle').onclick = togglePreview;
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
