// Keyboard and joystick. A tap shorter than one step is still seen by the next step.
(function (SL) {
  'use strict';
  const MENU_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Space', 'Tab', 'Backspace'];

  // getKeys returns the current bindings, so that remapping takes effect at once.
  // getPad returns the saved joystick bindings.
  function create(target, getKeys, onKey, getPad) {
    const down = new Set(), tapped = new Set(), codes = [];
    const pad = SL.pad.createReader();
    // 'key' or 'pad': the one used since the last step.
    let device = null, focused = true;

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
      device = 'key';
      down.add(e.code);
      tapped.add(e.code);
      codes.push(e.code);
    });
    target.addEventListener('keyup', e => down.delete(e.code));
    target.addEventListener('blur', () => {
      down.clear();
      focused = false;
      pad.reset();
    });
    target.addEventListener('focus', () => { focused = true; });

    // Browsers without the Gamepad API, or that refuse it, play with the keyboard.
    function gamepads() {
      const nav = target.navigator;
      if (!nav || !nav.getGamepads) return [];
      try {
        return nav.getGamepads() || [];
      } catch (e) {
        return [];
      }
    }

    return {
      // Call once a frame.
      poll() {
        if (focused) pad.poll(gamepads(), getPad ? getPad() : null);
      },
      // Returns the input for one step and forgets the one-shot presses.
      read() {
        const keys = getKeys();
        const stick = pad.read();
        const input = { codes: codes.concat(stick.codes) };
        for (const a of SL.keys.ACTIONS) input[a] = down.has(keys[a]) || tapped.has(keys[a]);
        input.keyFire = input.fire;
        input.keyModule = input.module;
        input.padFire = stick.fire;
        input.padModule = stick.module;
        for (const a of SL.keys.ACTIONS) input[a] = input[a] || stick[a];
        for (const code of codes) {
          const system = SL.keys.SYSTEM[code];
          if (system) input[system] = true;
        }
        if (stick.used) {
          device = 'pad';
          onKey(null);
        }
        if (stick.lost) {
          input.padLost = true;
          device = 'key';
        }
        input.device = device;
        input.pad = stick.info;
        input.padDown = stick.pushed;
        device = null;
        tapped.clear();
        codes.length = 0;
        return input;
      }
    };
  }

  SL.input = { create };
})(globalThis.SL || (globalThis.SL = {}));
