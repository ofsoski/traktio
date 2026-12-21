const STREMIO_API = 'https://api.strem.io/api/';
const STREMIO_LINK = 'https://link.stremio.com/api/v2/';
const STREMIO_AUTH = 'traktio.stremio-auth';
const STREMIO_BACKUP = 'traktio.stremio-backup';
const STREMIO_HIDDEN = 'traktio.stremio-hidden';
const STREMIO_BAD_SESSION = 1;
const LINK_PENDING = 101;
const LINK_TTL_MS = 5 * 60 * 1000;
const LINK_POLL_MS = 3000;

const stremio = {
  auth: null,
  addons: null,
  synced: '',
  live: new Map(),
  expanded: new Set(),
  continueWatching: [],
  linkAttempt: 0,
};
let hiddenMemory = null;

async function stremioCall(method, body) {
  const data = await fetchJson(STREMIO_API + method, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: method[0].toUpperCase() + method.slice(1), ...body }),
  });
  if (data.error)
    throw Object.assign(new Error(data.error.message || 'Stremio refused the request'), { code: data.error.code });
  return data.result;
}

function isOurs(addon) {
  try {
    return new URL(addon.transportUrl).pathname === new URL(manifestUrl).pathname;
  } catch {
    return false;
  }
}

const addonBase = (addon) => addon.transportUrl.replace(/\/manifest\.json$/, '');
const catalogKey = (cat) => `${cat.type}/${cat.id}`;
const typeLabel = (type) => (type ? type[0].toUpperCase() + type.slice(1) : '');
const catalogName = (addon, cat) => cat.name || addon.manifest.name;
const onBoard = (cat) => !(cat.extra || []).some((e) => e.isRequired) && !(cat.extraRequired || []).length;
const visibleBoardCatalogs = (addon) => (addon.manifest.catalogs || []).filter(onBoard);
const removable = (addon) => !isOurs(addon) && !addon.flags?.protected;

const hiddenByAddon = () => (hiddenMemory ??= store.get(STREMIO_HIDDEN) || {});

function rememberHidden(addon, cat) {
  const all = hiddenByAddon();
  all[addon.transportUrl] = [...(all[addon.transportUrl] || []).filter((c) => catalogKey(c) !== catalogKey(cat)), cat];
  store.set(STREMIO_HIDDEN, all);
}

function allCatalogs(addon) {
  const seen = new Set();
  const live = stremio.live.get(addon.transportUrl)?.catalogs || [];
  const hidden = hiddenByAddon()[addon.transportUrl] || [];
  return [...live, ...hidden, ...(addon.manifest.catalogs || [])].filter((c) => {
    if (seen.has(catalogKey(c))) return false;
    seen.add(catalogKey(c));
    return true;
  });
}

function searchOnly(cat) {
  if (cat.extra?.some((e) => e.name === 'search')) {
    return { ...cat, extra: cat.extra.map((e) => (e.name === 'search' ? { ...e, isRequired: true } : e)) };
  }
  if (!cat.extra && cat.extraSupported?.includes('search')) {
    return { ...cat, extraRequired: [...new Set([...(cat.extraRequired || []), 'search'])] };
  }
  return null;
}

function setCatalogVisible(addon, cat, visible) {
  const key = catalogKey(cat);
  if (!visible) rememberHidden(addon, cat);
  const stored = new Map((addon.manifest.catalogs || []).map((c) => [catalogKey(c), c]));
  const catalogs = allCatalogs(addon).flatMap((c) => {
    if (catalogKey(c) !== key) return stored.has(catalogKey(c)) ? [stored.get(catalogKey(c))] : [];
    const replacement = visible ? c : searchOnly(c);
    return replacement ? [replacement] : [];
  });
  addon.manifest = { ...addon.manifest, catalogs };
}

async function loadStremio() {
  const auth = stremio.auth;
  const { addons } = await stremioCall('addonCollectionGet', { authKey: auth.key, update: true });
  const firstOurs = addons.findIndex(isOurs);
  const collection = addons.filter((addon, i) => !isOurs(addon) || i === firstOurs);
  if (firstOurs === -1) {
    collection.unshift({
      transportUrl: manifestUrl,
      transportName: '',
      manifest: await fetchJson(manifestUrl),
      flags: {},
    });
  }
  if (stremio.auth !== auth) return;
  stremio.addons = collection;
  stremio.synced = JSON.stringify(addons);
  render();
  loadContinueWatching(auth).catch(() => {});
  for (const addon of collection) {
    if (isOurs(addon)) continue;
    fetchJson(addon.transportUrl).then(
      (manifest) => {
        if (stremio.auth !== auth) return;
        stremio.live.set(addon.transportUrl, manifest);
        render();
      },
      () => {},
    );
  }
}

const CONTINUE_WATCHING_PREVIEW = 12;

function continueWatchingFrom(items) {
  return (Array.isArray(items) ? items : [])
    .filter(
      (item) => !['other', 'tv'].includes(item.type) && (!item.removed || item.temp) && item.state?.timeOffset > 0,
    )
    .sort((a, b) => Date.parse(b._mtime) - Date.parse(a._mtime))
    .slice(0, CONTINUE_WATCHING_PREVIEW)
    .map((item) => ({
      name: item.name,
      poster:
        item.poster || (item._id?.startsWith('tt') ? `https://images.metahub.space/poster/medium/${item._id}/img` : ''),
      progress: item.state.duration > 0 ? Math.min(1, item.state.timeOffset / item.state.duration) : 0,
    }));
}

async function loadContinueWatching(auth) {
  const items = await stremioCall('datastoreGet', { authKey: auth.key, collection: 'libraryItem', ids: [], all: true });
  if (stremio.auth !== auth) return;
  stremio.continueWatching = continueWatchingFrom(items);
  render();
}

function continueWatchingRow() {
  const el = document.createElement('div');
  el.className = 'board-row';
  el.innerHTML = '<h3><b>Continue watching</b></h3><div class="posters"></div>';
  el.querySelector('.posters').replaceChildren(
    ...stremio.continueWatching.map((item) => {
      const poster = document.createElement('div');
      poster.className = 'poster';
      poster.title = item.name;
      if (item.poster) poster.style.backgroundImage = `url("${item.poster}")`;
      const bar = document.createElement('span');
      bar.className = 'progress';
      bar.style.width = `${Math.round(item.progress * 100)}%`;
      poster.append(bar);
      return poster;
    }),
  );
  return el;
}

async function connectStremio(authKey, email) {
  $('stremio-error').textContent = '';
  stremio.linkAttempt++;
  stremio.auth = { key: authKey, email: email || (await stremioCall('getUser', { authKey })).email };
  store.set(STREMIO_AUTH, stremio.auth);
  try {
    await loadStremio();
  } catch (err) {
    forgetStremio();
    $('stremio-error').textContent = `Couldn’t load your Stremio addons: ${err.message}`;
  }
}

function forgetStremio() {
  store.remove(STREMIO_AUTH);
  stremio.linkAttempt++;
  Object.assign(stremio, { auth: null, addons: null, synced: '', continueWatching: [] });
  stremio.live.clear();
  stremio.expanded.clear();
  $('stremio-link').hidden = true;
  $('stremio-link-btn').hidden = false;
  render();
}

async function disconnectStremio() {
  const { key } = stremio.auth;
  forgetStremio();
  await stremioCall('logout', { authKey: key }).catch((err) => {
    if (err.code !== STREMIO_BAD_SESSION) console.warn('Stremio logout failed:', err);
  });
}

function mergeCollection(remote) {
  const loaded = new Set(JSON.parse(stremio.synced).map((addon) => addon.transportUrl));
  const remoteUrls = new Set(remote.map((addon) => addon.transportUrl));
  const kept = stremio.addons.filter(
    (addon) =>
      !addon.removed && (isOurs(addon) || remoteUrls.has(addon.transportUrl) || !loaded.has(addon.transportUrl)),
  );
  const keptUrls = new Set(kept.map((addon) => addon.transportUrl));
  const installedElsewhere = remote.filter(
    (addon) => !loaded.has(addon.transportUrl) && !keptUrls.has(addon.transportUrl),
  );
  return [...kept, ...installedElsewhere].map(({ removed, ...addon }) => addon);
}

async function syncStremio() {
  const { key, email } = stremio.auth;
  const ours = stremio.addons.find(isOurs);
  ours.transportUrl = manifestUrl;
  ours.manifest = await fetchJson(manifestUrl);
  const { addons: remote } = await stremioCall('addonCollectionGet', { authKey: key, update: true });
  const addons = mergeCollection(remote);
  if (JSON.stringify(addons) !== JSON.stringify(remote)) {
    store.set(STREMIO_BACKUP, { email, addons: remote });
    await stremioCall('addonCollectionSet', { authKey: key, addons });
  }
  stremio.addons = addons;
  stremio.synced = JSON.stringify(addons);
}

const undoBackup = () => {
  const backup = store.get(STREMIO_BACKUP);
  return backup?.email === stremio.auth?.email ? backup : null;
};

async function undoStremioSync() {
  const backup = undoBackup();
  if (
    !backup ||
    !confirm('Put your Stremio addons back how they were before your last save? This changes them on all your devices.')
  )
    return;
  setBusy(true);
  $('status').textContent = 'Restoring…';
  try {
    await stremioCall('addonCollectionSet', { authKey: stremio.auth.key, addons: backup.addons });
    store.remove(STREMIO_BACKUP);
    await loadStremio();
    $('status').textContent = 'Addons restored';
  } catch (err) {
    $('status').textContent = `Restore failed: ${err.message}`;
  } finally {
    setBusy(false);
  }
}

const isCinemeta = (addon) => addon.manifest.id === 'com.linvo.cinemeta';
function aboveCinemeta() {
  if (![...document.querySelectorAll('[data-above-cinemeta]')].some((input) => input.checked)) return true;
  const cinemeta = stremio.addons.findIndex((addon) => isCinemeta(addon) && !addon.removed);
  return cinemeta === -1 || stremio.addons.findIndex(isOurs) < cinemeta;
}

function keepAboveCinemeta() {
  if (!stremio.addons) return false;
  const ours = stremio.addons.findIndex(isOurs);
  const cinemeta = stremio.addons.findIndex(isCinemeta);
  if (ours > cinemeta && cinemeta !== -1) {
    const [addon] = stremio.addons.splice(ours, 1);
    stremio.addons.splice(cinemeta, 0, addon);
  }
  return true;
}

function moveAddon(from, to) {
  if (to < 0 || to >= stremio.addons.length || from === to) return;
  const [addon] = stremio.addons.splice(from, 1);
  stremio.addons.splice(to, 0, addon);
  change();
}

function addonRow(addon, index) {
  const ours = isOurs(addon);
  const key = addon.transportUrl;
  const boardCats = allCatalogs(addon).filter(onBoard);
  const shownKeys = new Set(visibleBoardCatalogs(addon).map(catalogKey));
  const boardCount = ours ? toRows().filter((row) => row.enabled && !row.removed).length : shownKeys.size;
  const expanded = stremio.expanded.has(key);

  const el = document.createElement('li');
  el.className = 'row addon' + (boardCount ? '' : ' no-board') + (addon.removed ? ' removed' : '');
  el.innerHTML = `
    <span class="no" title="Drag to reorder"><span></span></span>
    <div class="name"><span class="addon-logo"></span><span class="addon-name"></span></div>
    <div class="controls"><span class="count"></span></div>`;
  el.querySelector('.no span').textContent = index + 1;
  const logo = el.querySelector('.addon-logo');
  logo.textContent = (addon.manifest.name || '?')[0].toUpperCase();
  if (addon.manifest.logo) {
    const img = Object.assign(new Image(), { className: 'addon-logo', alt: '', src: addon.manifest.logo });
    img.onerror = () => img.replaceWith(logo);
    logo.replaceWith(img);
  }
  el.querySelector('.addon-name').textContent = ours ? 'Traktio (this addon)' : addon.manifest.name;
  if (ours && !aboveCinemeta()) {
    const warn = Object.assign(document.createElement('span'), { className: 'tip warn' });
    warn.innerHTML =
      `<button type="button" class="tip-btn" aria-label="Warning" aria-describedby="tip-cinemeta">${icon('warning')}</button>` +
      '<span class="tip-text" id="tip-cinemeta" role="tooltip">Some settings may not work as expected while Traktio is below Cinemeta.</span>';
    el.querySelector('.name').append(warn);
  }
  const total = ours ? boardCount : boardCats.length;
  const rows = (n) => `${n} row${n === 1 ? '' : 's'}`;
  const countText = addon.removed
    ? 'Removed on save'
    : !total
      ? ''
      : boardCount === total
        ? rows(total)
        : `${boardCount} of ${rows(total)}`;
  const count = el.querySelector('.count');
  if (boardCats.length && !ours && !addon.removed) {
    const toggle = Object.assign(document.createElement('button'), { type: 'button', className: 'count count-btn' });
    toggle.innerHTML = icon(expanded ? 'up' : 'down');
    toggle.prepend(countText);
    toggle.title = expanded ? 'Collapse' : 'Choose rows';
    toggle.setAttribute(
      'aria-label',
      `${countText}. ${expanded ? 'Collapse' : 'Choose rows'} for ${addon.manifest.name}`,
    );
    toggle.setAttribute('aria-expanded', expanded);
    toggle.dataset.focus = `expand:${key}`;
    toggle.onclick = () => {
      if (expanded) stremio.expanded.delete(key);
      else stremio.expanded.add(key);
      render();
    };
    count.replaceWith(toggle);
  } else {
    count.textContent = countText;
  }

  const controls = el.querySelector('.controls');
  controls.append(
    removable(addon)
      ? button({
          iconName: addon.removed ? 'restore' : 'trash',
          title: addon.removed ? 'Keep addon' : 'Remove addon (on save)',
          focusKey: `remove:${key}`,
          onclick: () => {
            addon.removed = !addon.removed;
            stremio.expanded.delete(key);
            change();
          },
        })
      : placeholder(),
    moveButtons(key, index, moveAddon),
  );

  if (expanded && !ours) {
    const list = document.createElement('ul');
    list.className = 'addon-rows';
    const anyShown = shownKeys.size > 0;
    const all = document.createElement('li');
    all.className = 'all';
    all.append(
      Object.assign(document.createElement('button'), {
        type: 'button',
        className: 'text-btn',
        textContent: anyShown ? 'Hide all' : 'Show all',
        onclick: () => {
          for (const cat of boardCats) setCatalogVisible(addon, cat, !anyShown);
          change();
        },
      }),
    );
    all.lastChild.dataset.focus = `catalogs:${key}`;
    list.append(
      all,
      ...boardCats.map((cat) => {
        const visible = shownKeys.has(catalogKey(cat));
        const item = document.createElement('li');
        item.className = visible ? '' : 'off';
        item.append(
          Object.assign(document.createElement('span'), {
            textContent: `${catalogName(addon, cat)} - ${typeLabel(cat.type)}`,
          }),
          button({
            iconName: visible ? 'eye' : 'eyeOff',
            title: visible ? 'Hide row' : 'Show row',
            focusKey: `catalog:${key}:${catalogKey(cat)}`,
            onclick: () => {
              setCatalogVisible(addon, cat, !visible);
              change();
            },
          }),
        );
        return item;
      }),
    );
    el.append(list);
  }

  makeReorderable(el, el.querySelector('.no'), index, moveAddon);
  return el;
}

function renderStremio() {
  $('stremio-connect').hidden = Boolean(stremio.auth);
  $('stremio-panel').hidden = !stremio.auth;
  $('install').hidden = Boolean(stremio.auth);
  if (!stremio.auth) return;
  $('stremio-email').textContent = stremio.auth.email;
  $('stremio-undo').hidden = !undoBackup();
  $('addons').replaceChildren(...(stremio.addons || []).map(addonRow));
}

function otherBoardRow(addon, cat) {
  const url = `${addonBase(addon)}/catalog/${encodeURIComponent(cat.type)}/${encodeURIComponent(cat.id)}.json`;
  const el = document.createElement('div');
  el.className = 'board-row';
  el.innerHTML = '<h3><b></b><span></span><span class="from"></span></h3><div class="posters"></div>';
  el.querySelector('b').textContent = catalogName(addon, cat);
  el.querySelector('h3 span').textContent = ` - ${typeLabel(cat.type)}`;
  el.querySelector('.from').textContent = addon.manifest.name;
  fillPosters(el.querySelector('.posters'), cachedPosters(url));
  return el;
}

async function linkStremio() {
  const attempt = ++stremio.linkAttempt;
  const current = () => attempt === stremio.linkAttempt;
  $('stremio-error').textContent = '';
  $('stremio-link-btn').hidden = true;
  try {
    const { result } = await fetchJson(`${STREMIO_LINK}create?type=Create`);
    $('stremio-link').hidden = false;
    $('stremio-link-url').href = httpsOnly(result.link);
    $('stremio-link-text').textContent = result.link.replace(/^https?:\/\//, '');
    $('stremio-code').textContent = result.code;

    const expiresAt = Date.now() + LINK_TTL_MS;
    while (current()) {
      if (Date.now() > expiresAt) throw new Error('The code expired');
      await new Promise((resolve) => setTimeout(resolve, LINK_POLL_MS));
      if (!current()) return;
      let data;
      try {
        data = await fetchJson(`${STREMIO_LINK}read?type=Read&code=${encodeURIComponent(result.code)}`);
      } catch {
        continue;
      }
      if (data.result?.authKey) return await connectStremio(data.result.authKey, data.result.user?.email);
      if (data.error && data.error.code !== LINK_PENDING) throw new Error(data.error.message);
    }
  } catch (err) {
    if (current()) $('stremio-error').textContent = `${err.message}. Try again.`;
  } finally {
    if (current() || stremio.auth) {
      $('stremio-link').hidden = true;
      $('stremio-link-btn').hidden = false;
    }
  }
}

function setupStremio() {
  $('stremio-login').onsubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    try {
      const { authKey, user } = await stremioCall('login', {
        email: form.get('email'),
        password: form.get('password'),
      });
      e.target.reset();
      await connectStremio(authKey, user.email);
    } catch (err) {
      $('stremio-error').textContent = `Couldn’t sign in: ${err.message}`;
    }
  };
  $('stremio-link-btn').onclick = linkStremio;
  $('stremio-logout').onclick = disconnectStremio;
  $('stremio-undo').onclick = undoStremioSync;

  stremio.auth = store.get(STREMIO_AUTH);
  if (!stremio.auth) return;
  loadStremio().catch((err) => {
    if (err.code === STREMIO_BAD_SESSION) {
      forgetStremio();
      $('stremio-error').textContent = 'You’re signed out of Stremio. Connect again to manage your addons.';
      return;
    }
    stremio.auth = null;
    render();
  });
}
