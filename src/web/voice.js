// Recorded voices, one mp3 file per line in src/voices/. Only files listed in clips.js
// are loaded, with plain audio elements and a relative address, which works from file://
// and from a web page. A file that fails is tried again a few times; a slow one is waited
// for. Nothing here touches the game: it only reads and listens.
(function (SL) {
  'use strict';
  const FOLDER = 'src/voices/';
  const KEPT = 16;                 // how many files are held at most
  const AHEAD = 12;                // how many of those wanted are looked at to load ahead
  const AGAIN = [30, 120, 300];    // steps before each new try of a file that failed
  const REST = 1800;               // after the last try it is left alone this long
  const LATE = 60;                 // not started by now: the radio beeps meanwhile
  const START_WAIT = 420;          // a line that has not started after this is passed over
  const SPARE = 180;               // how long past its length a line may run before it is stopped

  // Audio: the constructor of audio elements. clips: key -> seconds. Either may be missing.
  function create(Audio, clips, version) {
    const ready = new Map();   // key -> { el, fails, due, dead }, the least lately used first
    let current = null, clock = 0;

    const listed = key => !!clips && Object.prototype.hasOwnProperty.call(clips, key);
    const resting = entry => !!entry && entry.dead > clock;

    // Lets go of an element, so that they never pile up: a browser allows only so many.
    function release(entry) {
      const el = entry.el;
      entry.el = null;
      if (!el) return;
      el.onerror = el.onended = el.onplaying = null;
      try {
        el.pause();
        if (el.removeAttribute) {
          el.removeAttribute('src');
          el.load();
        }
      } catch (e) { /* a broken file must never stop the game */ }
    }

    function failed(entry) {
      release(entry);
      const wait = AGAIN[entry.fails++];
      if (wait !== undefined) {
        entry.due = clock + wait;
        return;
      }
      entry.fails = 0;
      entry.due = 0;
      entry.dead = clock + REST;
      if (current && current.entry === entry) {
        current.failed = true;
        current = null;
      }
    }

    function open(key, entry) {
      entry.due = 0;
      try {
        const el = new Audio();
        entry.el = el;
        el.onerror = () => {
          if (entry.el !== el) return;
          // The line that was waiting for it is played when a later try succeeds.
          if (current && current.entry === entry) current.played = false;
          failed(entry);
        };
        el.preload = 'auto';
        el.src = FOLDER + key + '.mp3?v=' + version;
      } catch (e) {
        // No element to be had: that is no passing fault of the network.
        release(entry);
        entry.dead = clock + REST;
      }
    }

    function load(key) {
      let entry = ready.get(key);
      if (entry) {
        ready.delete(key);
        ready.set(key, entry);
        if (!entry.el && !entry.due && !resting(entry)) open(key, entry);
        return entry;
      }
      entry = { key, el: null, fails: 0, due: 0, dead: 0 };
      ready.set(key, entry);
      open(key, entry);
      for (const [old, other] of ready) {
        if (ready.size <= KEPT) break;
        if (old === key || current && current.entry === other) continue;
        release(other);
        ready.delete(old);
      }
      return entry;
    }

    // Is there a recording of these words at all that may yet be heard?
    function may(who, words) {
      if (!Audio) return false;
      const key = SL.speech.key(who, words);
      return listed(key) && !resting(ready.get(key));
    }

    // ... and one that has not just failed?
    function has(who, words) {
      const entry = may(who, words) && ready.get(SL.speech.key(who, words));
      return may(who, words) && !(entry && entry.due);
    }

    // Loads at most one new file of those wanted, so that they never all come at once.
    // wanted: [who, words] pairs, the most urgent first.
    function preload(wanted) {
      if (!Audio) return;
      for (const [who, words] of wanted.slice(0, AHEAD)) {
        const key = SL.speech.key(who, words);
        const entry = ready.get(key);
        if (!listed(key) || entry && (entry.el || entry.due || resting(entry))) continue;
        load(key);
        return;
      }
    }

    function cancel() {
      if (!current) return;
      const line = current;
      current = null;
      try {
        if (line.entry.el) line.entry.el.pause();
      } catch (e) { /* a broken file must never stop the game */ }
    }

    function play(line) {
      const el = line.entry.el;
      const fail = () => {
        line.failed = true;
        if (current === line) current = null;
      };
      line.played = true;
      try {
        el.onplaying = () => {
          if (current !== line || line.started) return;
          line.started = true;
          line.left = Math.ceil((Number(clips[line.entry.key]) || 10) * 60) + SPARE;
        };
        el.onended = () => { if (current === line) current = null; };
        el.volume = line.volume;
        // A file played before starts again from the beginning.
        if (el.currentTime) el.currentTime = 0;
        const playing = el.play();
        // A browser may refuse to play before the player has touched a key. An element
        // that was let go of refuses too, and that is the business of its error.
        if (playing && playing.catch) playing.catch(() => { if (current === line && line.entry.el === el) fail(); });
      } catch (e) {
        fail();
      }
    }

    // Returns the line being played, or null if it will not be heard. Its `failed` turns
    // true if it is given up; `late` while it keeps the game waiting for its file.
    function say(who, words, volume) {
      if (!(volume > 0) || !may(who, words)) return null;
      cancel();
      const entry = load(SL.speech.key(who, words));
      if (resting(entry)) return null;
      const line = { entry, volume: Math.min(1, volume), started: false, failed: false, late: false, played: false, age: 0, left: START_WAIT };
      current = line;
      if (entry.el) play(line);
      return line.failed ? null : line;
    }

    // Once per game step.
    function update() {
      clock++;
      for (const entry of ready.values()) if (entry.due && entry.due <= clock) open(entry.key, entry);
      if (!current) return;
      if (!current.started) {
        if (!current.played && current.entry.el) play(current);
        if (!current) return;
        if (++current.age >= LATE) current.late = true;
      }
      if (--current.left > 0) return;
      // The file is not given up: it goes on loading and is there the next time.
      if (!current.started) current.failed = true;
      cancel();
    }

    return {
      has, may, say, cancel, update, preload,
      get speaking() { return current !== null; },
      // Is sound coming out, not only asked for?
      get sounding() { return current !== null && current.started; }
    };
  }

  SL.voice = { create, KEPT, AHEAD };
})(globalThis.SL || (globalThis.SL = {}));
