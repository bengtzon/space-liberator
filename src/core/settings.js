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
    return { music: 7, sound: 8, shake: true, radio: true, tap: true, keys: SL.keys.preset('arrows') };
  }

  // Takes anything that was saved, also by an earlier version, and keeps what makes sense.
  function sanitize(raw) {
    const out = defaults();
    if (!raw || typeof raw !== 'object') return out;
    for (const k of ['music', 'sound']) {
      if (Number.isInteger(raw[k]) && raw[k] >= 0 && raw[k] <= 10) out[k] = raw[k];
    }
    for (const k of ['shake', 'radio', 'tap']) if (typeof raw[k] === 'boolean') out[k] = raw[k];
    if (SL.keys.valid(raw.keys)) {
      for (const a of SL.keys.ACTIONS) out.keys[a] = raw.keys[a];
      const turbo = raw.keys.turbo;
      if (SL.keys.bindable(turbo) && !SL.keys.ACTIONS.some(a => raw.keys[a] === turbo)) out.keys.turbo = turbo;
    }
    return out;
  }

  // Which missions have been reached (0 = only the first).
  function progress(raw) {
    const reached = raw && Number.isInteger(raw.reached) ? raw.reached : 0;
    return { reached: Math.max(0, Math.min(SL.story.MISSIONS.length - 1, reached)) };
  }

  SL.settings = { createStore, defaults, sanitize, progress };
})(globalThis.SL || (globalThis.SL = {}));
