// Settings, progress and other saved data. The game must work even when storage does not.
(function (SL) {
  'use strict';
  const PREFIX = 'space-liberator.';

  // getStorage may throw or return nothing; every access is guarded.
  function createStore(getStorage) {
    return {
      load(key) {
        try {
          const text = getStorage().getItem(PREFIX + key);
          return text ? JSON.parse(text) : null;
        } catch (e) {
          return null;
        }
      },
      save(key, value) {
        try {
          getStorage().setItem(PREFIX + key, JSON.stringify(value));
          return true;
        } catch (e) {
          return false;
        }
      }
    };
  }

  function defaults() {
    return { music: 7, sound: 8, shake: true, radio: 'pause', autofire: true, keys: SL.keys.preset('arrows') };
  }

  const RADIO = Object.freeze(['pause', 'nopause', 'off']);

  // Saved keys from an earlier version have no autofire key: it gets F, or the first
  // free letter if F was taken.
  function completeKeys(raw) {
    if (!raw || typeof raw !== 'object' || raw.auto) return raw;
    const used = SL.keys.ACTIONS.map(a => raw[a]);
    const free = ['KeyF', 'KeyG', 'KeyH', 'KeyV', 'KeyB', 'KeyN'].find(code => !used.includes(code));
    return Object.assign({}, raw, { auto: free });
  }

  // Takes anything that was saved, also by an earlier version, and keeps what makes sense.
  function sanitize(raw) {
    const out = defaults();
    if (!raw || typeof raw !== 'object') return out;
    for (const k of ['music', 'sound']) {
      if (Number.isInteger(raw[k]) && raw[k] >= 0 && raw[k] <= 10) out[k] = raw[k];
    }
    for (const k of ['shake', 'autofire']) if (typeof raw[k] === 'boolean') out[k] = raw[k];
    // Version 1.1.0 saved the radio as on or off.
    if (typeof raw.radio === 'boolean') out.radio = raw.radio ? 'pause' : 'off';
    else if (RADIO.includes(raw.radio)) out.radio = raw.radio;
    const keys = completeKeys(raw.keys);
    if (SL.keys.valid(keys)) for (const a of SL.keys.ACTIONS) out.keys[a] = keys[a];
    return out;
  }

  // Which missions have been reached (0 = only the first). `all` is set once the last
  // one has been won, so that the map can show it as freed.
  function progress(raw) {
    const reached = raw && Number.isInteger(raw.reached) ? raw.reached : 0;
    const out = { reached: Math.max(0, Math.min(SL.story.MISSIONS.length - 1, reached)) };
    if (raw && raw.all === true) out.all = true;
    return out;
  }

  SL.settings = { createStore, defaults, sanitize, progress, RADIO };
})(globalThis.SL || (globalThis.SL = {}));
