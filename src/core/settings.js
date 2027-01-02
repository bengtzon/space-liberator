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
    return { music: 7, sound: 8, shake: true, radio: 'nopause', autofire: true, voices: true, voice: 8,
      rev: REV, keys: SL.keys.preset('arrows'), pad: null };
  }

  // Raised when a default changes that saved settings should also get, once.
  const REV = 2;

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
    for (const k of ['music', 'sound', 'voice']) {
      if (Number.isInteger(raw[k]) && raw[k] >= 0 && raw[k] <= 10) out[k] = raw[k];
    }
    for (const k of ['shake', 'autofire', 'voices']) if (typeof raw[k] === 'boolean') out[k] = raw[k];
    // Version 1.1.0 saved the radio as on or off.
    if (typeof raw.radio === 'boolean') out.radio = raw.radio ? 'pause' : 'off';
    else if (RADIO.includes(raw.radio)) out.radio = raw.radio;
    // Since 1.3.0 messages do not stop the game unless that is chosen anew.
    if (!(raw.rev >= REV) && out.radio === 'pause') out.radio = 'nopause';
    const keys = completeKeys(raw.keys);
    if (SL.keys.valid(keys)) for (const a of SL.keys.ACTIONS) out.keys[a] = keys[a];
    out.pad = SL.pad.sanitize(raw.pad);
    return out;
  }

  // Which missions have been reached (0 = only the first). `all` is set once the last
  // one has been won, so that the map can show it as freed.
  // `count` is how many missions there were then: who had won them all before new ones
  // came has reached the first new one. Older versions saved no count: there it follows
  // from the last mission reached (four in 1.2.0, two in 1.1.0).
  function progress(raw) {
    const total = SL.story.MISSIONS.length;
    let reached = raw && Number.isInteger(raw.reached) ? raw.reached : 0;
    let all = false;
    if (raw && raw.all === true) {
      const count = Number.isInteger(raw.count) ? raw.count : reached + 1;
      if (count >= total) all = true;
      else reached = Math.max(reached, count);
    }
    const out = { reached: Math.max(0, Math.min(total - 1, reached)) };
    if (all) {
      out.all = true;
      out.count = total;
    }
    return out;
  }

  SL.settings = { createStore, defaults, sanitize, progress, RADIO };
})(globalThis.SL || (globalThis.SL = {}));
