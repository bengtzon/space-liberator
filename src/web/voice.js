// Voices from the browser's own speech synthesis. Only voices that live on this computer
// are used (localService), so no text leaves it. Without one, nothing is spoken and the
// radio beeps as before. Nothing here touches the game: it only reads and listens.
(function (SL) {
  'use strict';

  // One profile per person, always the same. `like` picks among the voices there are.
  const PROFILES = Object.freeze({
    mira: { pitch: 1.0, rate: 0.95, like: /samantha|hazel|zira|libby|female|serena|karen/i, pick: 0 },
    kest: { pitch: 1.15, rate: 1.22, like: /daniel|ryan|male(?!.*fe)|alex|aaron|guy/i, pick: 1 },
    tavi: { pitch: 1.35, rate: 1.1, like: /moira|tessa|susan|jenny|aria|fiona/i, pick: 2 },
    zhurr: { pitch: 0.45, rate: 0.85, like: /george|david|fred|mark|arthur|rishi/i, pick: 3 },
    sill: { pitch: 0.8, rate: 0.7, like: /victoria|martha|kate|catherine|sonia|female/i, pick: 4 },
    // Smooth and well pleased: a little high, and never in a hurry.
    vesk: { pitch: 1.2, rate: 0.82, like: /oliver|gordon|thomas|eddy|james|nathan/i, pick: 5 }
  });

  // Text is shown in capitals; a voice would spell some of those out.
  const spoken = text => text.replace(/\b[A-Z]{2,}\b/g, w => w.toLowerCase());

  // synth and Utterance default to the browser's; either may be missing.
  function create(synth, Utterance) {
    let current = null, left = 0;

    function voices() {
      try {
        return (synth.getVoices() || []).filter(v => v.localService === true && /^en([-_]|$)/i.test(v.lang))
          .sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
      } catch (e) {
        return [];
      }
    }

    function voiceFor(who, list) {
      const p = PROFILES[who];
      return list.find(v => p.like.test(v.name)) || list[p.pick % list.length];
    }

    function cancel() {
      if (!current) return;
      current = null;
      left = 0;
      try {
        synth.cancel();
      } catch (e) { /* a broken voice must never stop the game */ }
    }

    // Returns true if the line will be read.
    function say(who, text, volume) {
      if (!synth || !Utterance || !PROFILES[who] || !(volume > 0)) return false;
      const list = voices();
      if (!list.length) return false;
      cancel();
      const p = PROFILES[who];
      try {
        const u = new Utterance(spoken(text));
        u.voice = voiceFor(who, list);
        u.lang = u.voice.lang;
        u.pitch = p.pitch;
        u.rate = p.rate;
        u.volume = Math.min(1, volume);
        const done = () => {
          if (current === u) current = null;
        };
        u.onend = done;
        u.onerror = done;
        current = u;
        // Some browsers never report the end: after this many steps it is taken as read.
        left = Math.ceil(text.length * 6 / p.rate) + 60 * 4;
        // A synthesis left paused by another page would otherwise stay silent.
        if (synth.paused) synth.resume();
        synth.speak(u);
      } catch (e) {
        current = null;
        return false;
      }
      return true;
    }

    // Once per game step.
    function update() {
      if (current && --left <= 0) cancel();
    }

    return {
      say, cancel, update, voiceFor: who => voiceFor(who, voices()),
      get available() { return !!synth && !!Utterance && voices().length > 0; },
      get speaking() { return current !== null; }
    };
  }

  SL.voice = { create, PROFILES };
})(globalThis.SL || (globalThis.SL = {}));
