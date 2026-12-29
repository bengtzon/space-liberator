// Keyboard only. A tap shorter than one step is still seen by the next step.
(function (SL) {
  'use strict';
  const MENU_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Space', 'Tab', 'Backspace'];

  // getKeys returns the current bindings, so that remapping takes effect at once.
  function create(target, getKeys, onKey) {
    const down = new Set(), tapped = new Set(), codes = [];

    target.addEventListener('keydown', e => {
      // Leave browser shortcuts such as Ctrl+W and Ctrl+C alone.
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Function keys stay with the browser.
      if (/^F\d+$/.test(e.code)) return;
      const keys = getKeys();
      const used = SL.keys.SYSTEM[e.code] || MENU_KEYS.includes(e.code) ||
        SL.keys.ACTIONS.some(a => keys[a] === e.code);
      if (used) e.preventDefault();
      onKey(e.code);
      if (e.repeat) return;
      down.add(e.code);
      tapped.add(e.code);
      codes.push(e.code);
    });
    target.addEventListener('keyup', e => down.delete(e.code));
    target.addEventListener('blur', () => down.clear());

    return {
      // Returns the input for one step and forgets the one-shot presses.
      read() {
        const keys = getKeys();
        const input = { codes: codes.slice() };
        for (const a of SL.keys.ACTIONS) input[a] = down.has(keys[a]) || tapped.has(keys[a]);
        for (const code of codes) {
          const system = SL.keys.SYSTEM[code];
          if (system) input[system] = true;
        }
        tapped.clear();
        codes.length = 0;
        return input;
      }
    };
  }

  SL.input = { create };
})(globalThis.SL || (globalThis.SL = {}));
