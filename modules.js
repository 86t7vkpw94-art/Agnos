// ES module: bağımlılıksız kalıcı yerel ayar deposu.
// Yalnızca yapılandırma tercihleri saklar (oda/lab/hazır komut listesi).
// Ağ yok, ücretli servis yok, kişisel/anahtar veri yok.

const SCHEMA_VERSION = 2;
const STORAGE_KEY = 'agnos.modules.v2';
const CATEGORIES = ['room', 'lab', 'command'];

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function safeClone(v) {
  try {
    return JSON.parse(JSON.stringify(v));
  } catch {
    return null;
  }
}

function makeId(prefix, existing) {
  const base = prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  let id = base;
  let n = 0;
  while (existing.has(id)) {
    n += 1;
    id = base + '-' + n;
  }
  existing.add(id);
  return id;
}

function validateItem(raw, fallbackCategory) {
  if (!isPlainObject(raw)) return null;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : null;
  if (!id) return null;
  const title = typeof raw.title === 'string' ? raw.title.slice(0, 200) : '';
  let category = CATEGORIES.includes(raw.category) ? raw.category : fallbackCategory;
  if (!CATEGORIES.includes(category)) category = 'room';
  const order = Number.isFinite(raw.order) ? Math.trunc(raw.order) : 0;
  const core = raw.core === true;
  const deletable = raw.deletable === false ? false : !core;
  return {
    id,
    title,
    category,
    order,
    core,
    deletable,
    meta: isPlainObject(raw.meta) ? safeClone(raw.meta) || {} : {},
  };
}

function normalizeList(list, fallbackCategory) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    const item = validateItem(raw, fallbackCategory);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  out.sort((a, b) => (a.order - b.order) || a.id.localeCompare(b.id));
  out.forEach((it, i) => { it.order = i; });
  return out;
}

function defaultState(defaults) {
  const d = isPlainObject(defaults) ? defaults : {};
  const room = normalizeList(d.room, 'room');
  const lab = normalizeList(d.lab, 'lab');
  const command = normalizeList(d.command, 'command');
  // İlk çekirdek home her zaman korunur.
  if (!room.some((x) => x.id === 'home')) {
    room.unshift({ id: 'home', title: d.homeTitle || 'Ana Oda', category: 'room', order: 0, core: true, deletable: false, meta: {} });
  } else {
    const home = room.find((x) => x.id === 'home');
    home.core = true;
    home.deletable = false;
  }
  return { version: SCHEMA_VERSION, room, lab, command };
}

function validateState(state, defaults) {
  if (!isPlainObject(state)) return defaultState(defaults);
  const base = defaultState(defaults);
  const room = normalizeList(state.room, 'room');
  const lab = normalizeList(state.lab, 'lab');
  const command = normalizeList(state.command, 'command');
  if (!room.length) room.push(...base.room);
  if (!room.some((x) => x.id === 'home')) room.unshift(...base.room.filter((x) => x.id === 'home'));
  const home = room.find((x) => x.id === 'home');
  home.core = true;
  home.deletable = false;
  return { version: SCHEMA_VERSION, room, lab, command };
}

function isQuotaError(err) {
  if (!err) return false;
  const name = String(err.name || '');
  const code = String(err.code || '');
  const msg = String(err.message || '');
  return name === 'QuotaExceededError' || code === '22' || code === '1014' || /quota/i.test(msg) || /storage.*full/i.test(msg);
}

export function createModuleStore(storage, defaults) {
  const backend = storage && typeof storage.getItem === 'function' && typeof storage.setItem === 'function'
    ? storage
    : (typeof globalThis !== 'undefined' && globalThis.localStorage) || null;

  let state = defaultState(defaults);
  let loadIssue = null;
  const listeners = new Set();

  function notify(reason) {
    for (const fn of Array.from(listeners)) {
      try {
        fn({ reason, state: get() });
      } catch {
        // Dinleyici hatası depoyu etkilemez.
      }
    }
  }

  function migrate(raw) {
    if (!isPlainObject(raw)) return defaultState(defaults);
    const version = Number.isFinite(raw.version) ? raw.version : 1;
    if (version > SCHEMA_VERSION) {
      // Gelecek sürüm: bilinmeyen alanları yok say, tanıdık kısmı kullan.
      return validateState(raw, defaults);
    }
    if (version < SCHEMA_VERSION) {
      const migrated = validateState({
        room: raw.room,
        lab: raw.lab,
        command: raw.command || raw.commands,
      }, defaults);
      migrated.version = SCHEMA_VERSION;
      return migrated;
    }
    return validateState(raw, defaults);
  }

  function load() {
    loadIssue = null;
    if (!backend) {
      state = defaultState(defaults);
      loadIssue = 'no-storage';
      return;
    }
    let raw = null;
    try {
      raw = backend.getItem(STORAGE_KEY);
    } catch (err) {
      state = defaultState(defaults);
      loadIssue = 'read-error';
      return;
    }
    if (raw === null || raw === undefined || raw === '') {
      state = defaultState(defaults);
      return;
    }
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      state = defaultState(defaults);
      loadIssue = 'corrupt-json';
      persist({ silent: true });
      return;
    }
    if (!isPlainObject(parsed)) {
      state = defaultState(defaults);
      loadIssue = 'corrupt-shape';
      persist({ silent: true });
      return;
    }
    state = migrate(parsed);
  }

  function persist(opts) {
    const silent = !!(opts && opts.silent);
    if (!backend) return { ok: false, error: 'no-storage' };
    let payload;
    try {
      payload = JSON.stringify(state);
    } catch {
      return { ok: false, error: 'serialize-error' };
    }
    try {
      backend.setItem(STORAGE_KEY, payload);
      return { ok: true };
    } catch (err) {
      const quota = isQuotaError(err);
      if (!silent) loadIssue = quota ? 'quota' : 'write-error';
      return { ok: false, error: quota ? 'quota' : 'write-error' };
    }
  }

  function get() {
    return safeClone({ version: state.version, room: state.room, lab: state.lab, command: state.command, issue: loadIssue }) || { version: SCHEMA_VERSION, room: [], lab: [], command: [], issue: loadIssue };
  }

  function listFor(category) {
    if (!CATEGORIES.includes(category)) return [];
    return state[category].slice().sort((a, b) => (a.order - b.order) || a.id.localeCompare(b.id));
  }

  function allIds() {
    const s = new Set();
    for (const c of CATEGORIES) for (const it of state[c]) s.add(it.id);
    return s;
  }

  function add(input) {
    if (!isPlainObject(input)) return { ok: false, error: 'invalid-input' };
    const category = CATEGORIES.includes(input.category) ? input.category : null;
    if (!category) return { ok: false, error: 'invalid-category' };
    const ids = allIds();
    let id;
    if (typeof input.id === 'string' && input.id.trim()) {
      id = input.id.trim();
      if (ids.has(id)) return { ok: false, error: 'duplicate-id' };
      ids.add(id);
    } else {
      id = makeId(category, ids);
    }
    const title = typeof input.title === 'string' ? input.title.slice(0, 200) : '';
    const item = {
      id,
      title,
      category,
      order: listFor(category).length,
      core: false,
      deletable: true,
      meta: isPlainObject(input.meta) ? safeClone(input.meta) || {} : {},
    };
    state[category].push(item);
    const res = persist();
    if (!res.ok) {
      state[category].pop();
      return { ok: false, error: res.error, reason: 'persist-failed' };
    }
    notify('add');
    return { ok: true, item: safeClone(item) };
  }

  function update(id, patch) {
    if (typeof id !== 'string' || !id) return { ok: false, error: 'invalid-id' };
    if (!isPlainObject(patch)) return { ok: false, error: 'invalid-patch' };
    let category = null;
    let target = null;
    for (const c of CATEGORIES) {
      const found = state[c].find((x) => x.id === id);
      if (found) { category = c; target = found; break; }
    }
    if (!target) return { ok: false, error: 'not-found' };
    const prev = safeClone(target);
    if (typeof patch.title === 'string') target.title = patch.title.slice(0, 200);
    if (isPlainObject(patch.meta)) target.meta = safeClone(patch.meta) || {};
    if (target.core) {
      target.deletable = false;
    } else if (patch.deletable === false || patch.deletable === true) {
      target.deletable = patch.deletable;
    }
    if (patch.category && CATEGORIES.includes(patch.category) && patch.category !== category) {
      if (target.core) {
        Object.assign(target, prev);
        return { ok: false, error: 'core-immutable' };
      }
      state[category] = state[category].filter((x) => x.id !== id);
      state[category].forEach((x, i) => { x.order = i; });
      const dest = patch.category;
      target.category = dest;
      target.order = listFor(dest).length;
      state[dest].push(target);
      const res = persist();
      if (!res.ok) {
        state[dest] = state[dest].filter((x) => x.id !== id);
        state[category].push(target);
        state[category].forEach((x, i) => { x.order = i; });
        return { ok: false, error: res.error };
      }
      notify('update');
      return { ok: true, item: safeClone(target) };
    }
    const res = persist();
    if (!res.ok) {
      Object.assign(target, prev);
      return { ok: false, error: res.error };
    }
    notify('update');
    return { ok: true, item: safeClone(target) };
  }

  function remove(id) {
    if (typeof id !== 'string' || !id) return { ok: false, error: 'invalid-id' };
    if (id === 'home') return { ok: false, error: 'core-protected' };
    for (const c of CATEGORIES) {
      const idx = state[c].findIndex((x) => x.id === id);
      if (idx === -1) continue;
      const target = state[c][idx];
      if (target.core || target.deletable === false) return { ok: false, error: 'core-protected' };
      state[c].splice(idx, 1);
      state[c].forEach((x, i) => { x.order = i; });
      const res = persist();
      if (!res.ok) {
        state[c].splice(idx, 0, target);
        state[c].forEach((x, i) => { x.order = i; });
        return { ok: false, error: res.error };
      }
      notify('remove');
      return { ok: true };
    }
    return { ok: false, error: 'not-found' };
  }

  function move(id, direction) {
    if (typeof id !== 'string' || !id) return { ok: false, error: 'invalid-id' };
    const dir = direction === 'up' || direction === -1 ? -1 : direction === 'down' || direction === 1 ? 1 : 0;
    if (!dir) return { ok: false, error: 'invalid-direction' };
    let category = null;
    for (const c of CATEGORIES) {
      if (state[c].some((x) => x.id === id)) { category = c; break; }
    }
    if (!category) return { ok: false, error: 'not-found' };
    const sorted = state[category].slice().sort((a, b) => (a.order - b.order) || a.id.localeCompare(b.id));
    const idx = sorted.findIndex((x) => x.id === id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= sorted.length) return { ok: false, error: 'out-of-range' };
    const before = state[category].map((x) => ({ id: x.id, order: x.order }));
    const a = sorted[idx];
    const b = sorted[swapIdx];
    sorted[idx] = b;
    sorted[swapIdx] = a;
    // Normalize: sıralamayı yeniden ata.
    sorted.forEach((x, i) => { x.order = i; });
    state[category] = sorted;
    const res = persist();
    if (!res.ok) {
      for (const rec of before) {
        const it = state[category].find((x) => x.id === rec.id);
        if (it) it.order = rec.order;
      }
      return { ok: false, error: res.error };
    }
    notify('move');
    return { ok: true, order: listFor(category).map((x) => x.id) };
  }

  function reset() {
    const prev = state;
    state = defaultState(defaults);
    const res = persist();
    if (!res.ok) {
      state = prev;
      return { ok: false, error: res.error };
    }
    notify('reset');
    return { ok: true };
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }

  load();

  return {
    get,
    add,
    update,
    remove,
    move,
    reset,
    subscribe,
    list: listFor,
    categories: CATEGORIES.slice(),
    schemaVersion: SCHEMA_VERSION,
    storageKey: STORAGE_KEY,
    issue: () => loadIssue,
  };
}

export { CATEGORIES, SCHEMA_VERSION, STORAGE_KEY };
export default createModuleStore;
