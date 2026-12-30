// Recorded voices, one mp3 file per line in src/voices/. Only files listed in clips.js
// are loaded, with plain audio elements and a relative address, which works from file://
// and from a web page. A file that is missing, broken or slow is simply not heard.
// Nothing here touches the game: it only reads and listens.
(function (SL) {
  'use strict';
  const FOLDER = 'src/voices/';
  const KEPT = 16;           // how many files are held ready at most
  const START_WAIT = 60;     // a file that has not started after this many steps is given up
  const SPARE = 180;         // how long past its length a line may run before it is stopped

  // Audio: the constructor of audio elements. clips: key -> seconds. Either may be missing.
  function create(Audio, clips, version) {
    const ready = new Map();   // key -> { el, broken }, the least lately used first
    let current = null;

    const listed = key => !!clips && Object.prototype.hasOwnProperty.call(clips, key);

    function finish(line) {
      if (current === line) current = null;
    }

    function halt(line) {
      try {
        line.entry.el.pause();
      } catch (e) { /* a broken file must never stop the game */ }
    }

    function load(key) {
      let entry = ready.get(key);
      if (entry) {
        ready.delete(key);
        ready.set(key, entry);
        return entry;
      }
      entry = { el: null, broken: false };
      try {
        const el = new Audio();
        el.onerror = () => {
          entry.broken = true;
          if (current && current.entry === entry) {
            current.failed = true;
            current = null;
          }
        };
        el.preload = 'auto';
        el.src = FOLDER + key + '.mp3?v=' + version;
        entry.el = el;
      } catch (e) {
        entry.broken = true;
      }
      ready.set(key, entry);
      for (const [old, other] of ready) {
        if (ready.size <= KEPT) break;
        if (current && current.entry === other) continue;
        if (other.el) other.el.onerror = other.el.onended = other.el.onplaying = null;
        ready.delete(old);
      }
      return entry;
    }

    // Is there a recording of these words that can be tried?
    function has(who, words) {
      if (!Audio) return false;
      const key = SL.speech.key(who, words);
      if (!listed(key)) return false;
      const entry = ready.get(key);
      return !entry || !entry.broken;
    }

    // Loads at most one new file of those wanted, so that they never all come at once.
    // wanted: [who, words] pairs, the most urgent first.
    function preload(wanted) {
      if (!Audio) return;
      for (const [who, words] of wanted.slice(0, KEPT - 4)) {
        const key = SL.speech.key(who, words);
        if (!listed(key) || ready.has(key)) continue;
        load(key);
        return;
      }
    }

    function cancel() {
      if (!current) return;
      const line = current;
      current = null;
      halt(line);
    }

    // Returns the line being played, or null if it will not be heard. Its `failed` turns
    // true if the file turns out not to play.
    function say(who, words, volume) {
      if (!(volume > 0) || !has(who, words)) return null;
      cancel();
      const key = SL.speech.key(who, words), entry = load(key);
      if (entry.broken) return null;
      const el = entry.el;
      const line = { entry, started: false, failed: false, left: START_WAIT };
      const fail = () => {
        line.failed = true;
        finish(line);
      };
      try {
        el.onplaying = () => {
          if (current !== line || line.started) return;
          line.started = true;
          line.left = Math.ceil((Number(clips[key]) || 10) * 60) + SPARE;
        };
        el.onended = () => finish(line);
        el.volume = Math.min(1, volume);
        // A file played before starts again from the beginning.
        if (el.currentTime) el.currentTime = 0;
        current = line;
        const playing = el.play();
        // A browser may refuse to play before the player has touched a key.
        if (playing && playing.catch) playing.catch(() => { if (current === line) fail(); });
      } catch (e) {
        fail();
        return null;
      }
      return line;
    }

    // Once per game step.
    function update() {
      if (!current || --current.left > 0) return;
      if (!current.started) current.failed = true;
      cancel();
    }

    return {
      has, say, cancel, update, preload,
      get speaking() { return current !== null; },
      // Is sound coming out, not only asked for?
      get sounding() { return current !== null && current.started; }
    };
  }

  SL.voice = { create };
})(globalThis.SL || (globalThis.SL = {}));
