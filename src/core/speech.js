// What is actually said aloud, and the name of the recording of it. Pure text logic.
(function (SL) {
  'use strict';

  // Said instead of the name of a key, which the player can change.
  const SAY = {
    fire: 'the fire button', auto: 'the autofire button', bomb: 'the bomb button', module: 'the module button'
  };
  const NAMES = ['Kest', 'Skylark', 'Mira', 'Tavi', 'Lio', 'Sill', 'Vesk', 'Quill', 'Zhurr',
    'Orune', 'Veyra', 'Solm', 'Horol', 'Lume', 'Jailer', 'Sovereign', 'Crown', 'Cindra', 'Grudd', 'Windfall'];

  const capital = text => text.charAt(0).toUpperCase() + text.slice(1);

  // The spoken form of a text: keys are described, and words shown in capitals are
  // written as words, since a voice might spell them out.
  function spoken(template) {
    let text = String(template).replace(/\{(\w+)\}/g, (m, action) => SAY[action] || 'that button');
    text = text.replace(/\b[A-Z]{2,}\b/g, w => {
      const low = w.toLowerCase();
      return NAMES.find(n => n.toLowerCase() === low) || low;
    });
    // A capital at the start of each sentence, but not after three dots.
    text = text.replace(/(^|[^.][.!?] +)([a-z])/g, (m, before, letter) => before + letter.toUpperCase());
    return capital(text.replace(/\bi\b/g, 'I'));
  }

  // 64 bits from two runs of FNV-1a: the same person and words always give the same name,
  // and any change of either gives another.
  function hash(text, seed) {
    let h = seed >>> 0;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    return h.toString(16).padStart(8, '0');
  }
  const key = (who, words) => {
    const text = who + '|' + words;
    return who + '-' + hash(text, 2166136261) + hash(text, 3340675893);
  };

  SL.speech = { SAY, spoken, key };
})(globalThis.SL || (globalThis.SL = {}));
