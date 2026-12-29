// Settings and other saved data. The game must work even when storage does not.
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
    return { music: 7, sound: 8, shake: true, keys: SL.keys.preset('arrows') };
  }

  // Takes anything that was saved and keeps only what makes sense.
  function sanitize(raw) {
    const out = defaults();
    if (!raw || typeof raw !== 'object') return out;
    for (const k of ['music', 'sound']) {
      if (Number.isInteger(raw[k]) && raw[k] >= 0 && raw[k] <= 10) out[k] = raw[k];
    }
    if (typeof raw.shake === 'boolean') out.shake = raw.shake;
    if (SL.keys.valid(raw.keys)) {
      for (const a of SL.keys.ACTIONS) out.keys[a] = raw.keys[a];
    }
    return out;
  }

  SL.settings = { createStore, defaults, sanitize };
})(globalThis.SL || (globalThis.SL = {}));
