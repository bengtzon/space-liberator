// Keyboard only. A tap shorter than one step is still seen by the next step.
(function (SL) {
  'use strict';
  const HELD = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Space: 'fire', KeyJ: 'fire'
  };
  const PRESS = { KeyC: 'coin', KeyP: 'pause', Escape: 'pause', KeyM: 'mute' };

  function create(target, onKey) {
    const down = new Set(), tapped = new Set(), pressed = new Set();

    target.addEventListener('keydown', e => {
      // Leave browser shortcuts such as Ctrl+W and Ctrl+C alone.
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!HELD[e.code] && !PRESS[e.code]) return;
      e.preventDefault();
      onKey();
      if (e.repeat) return;
      if (HELD[e.code]) {
        down.add(e.code);
        tapped.add(e.code);
      } else pressed.add(PRESS[e.code]);
    });
    target.addEventListener('keyup', e => down.delete(e.code));
    target.addEventListener('blur', () => down.clear());

    return {
      // Returns the input for one step and forgets the one-shot presses.
      read() {
        const input = {};
        for (const code of down) input[HELD[code]] = true;
        for (const code of tapped) input[HELD[code]] = true;
        for (const action of pressed) input[action] = true;
        tapped.clear();
        pressed.clear();
        return input;
      }
    };
  }

  SL.input = { create };
})(globalThis.SL || (globalThis.SL = {}));
