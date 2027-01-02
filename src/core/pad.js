// Joysticks and gamepads: presets, bindings, and what was pressed since the last step.
// No DOM here: input.js hands over what navigator.getGamepads() gives.
//
// A binding is a short code: 'b3' is button 3, 'a1-' is axis 1 pushed towards -1.
// Every action has two slots. The codes a step gets are 'Pad:b3' for the raw button or
// direction, and 'PadFire', 'PadUp' and so on for the action it is bound to.
(function (SL) {
  'use strict';
  const ACTIONS = SL.keys.ACTIONS;
  const DEAD_ZONE = 0.4;
  // How long the autofire button is held to pause instead: 0.8 s.
  const HOLD_STEPS = 48;
  const LOGICAL = Object.freeze({
    up: 'PadUp', down: 'PadDown', left: 'PadLeft', right: 'PadRight',
    fire: 'PadFire', module: 'PadModule', bomb: 'PadBomb'
  });

  const isThec64 = id => /THEC64 Joystick/i.test(id) || /1c59/i.test(id) && /0024/.test(id);

  function preset(pad) {
    const stick = {
      up: ['a1-', null], down: ['a1+', null], left: ['a0-', null], right: ['a0+', null]
    };
    if (pad && isThec64(String(pad.id))) {
      return Object.assign(stick, {
        fire: ['b0', 'b4'], module: ['b1', 'b5'], bomb: ['b2', 'b6'], auto: ['b3', 'b7']
      });
    }
    if (pad && pad.mapping === 'standard') {
      stick.up[1] = 'b12';
      stick.down[1] = 'b13';
      stick.left[1] = 'b14';
      stick.right[1] = 'b15';
    }
    return Object.assign(stick, {
      fire: ['b0', null], module: ['b1', null], bomb: ['b2', null], auto: ['b3', null]
    });
  }

  const isCode = code => typeof code === 'string' && /^(b\d{1,2}|a\d{1,2}[+-])$/.test(code);

  // What was saved: the bindings and the joystick they were made for, or null.
  function sanitize(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.map) return null;
    const map = {}, used = new Set();
    for (const action of ACTIONS) {
      const slots = raw.map[action];
      if (!Array.isArray(slots)) return null;
      map[action] = [0, 1].map(i => {
        const code = slots[i];
        if (!isCode(code) || used.has(code)) return null;
        used.add(code);
        return code;
      });
      if (!map[action][0] && !map[action][1]) return null;
    }
    return { id: raw.id, map };
  }

  // The saved bindings count for the joystick they were made for.
  function mapFor(pad, saved) {
    return saved && pad && saved.id === pad.id ? saved.map : preset(pad);
  }

  function codeName(code) {
    if (!code) return '-';
    if (code[0] === 'b') return 'BUTTON ' + (Number(code.slice(1)) + 1);
    return 'AXIS ' + (Number(code.slice(1, -1)) + 1) + ' ' + code.slice(-1);
  }

  // How each action is named in texts on the screen.
  function labels(map) {
    const out = {};
    for (const action of ACTIONS) {
      const code = map[action][0] || map[action][1];
      const direction = action === 'up' || action === 'down' || action === 'left' || action === 'right';
      out[action] = direction && code && code[0] === 'a' ? 'STICK ' + action.toUpperCase() : codeName(code);
    }
    return out;
  }

  // Binds a button or direction to one of the two slots of an action. One already in use
  // changes places with what was there, so that no action is left with nothing.
  function rebind(map, action, slot, code) {
    if (!isCode(code)) return { ok: false, message: 'THAT CANNOT BE USED' };
    const old = map[action][slot];
    for (const other of ACTIONS) {
      for (let i = 0; i < 2; i++) {
        if (map[other][i] !== code || other === action && i === slot) continue;
        if (!old && other !== action && !map[other][1 - i]) {
          return { ok: false, message: codeName(code) + ' IS THE ONLY ONE FOR ' + SL.keys.ACTION_NAMES[other] };
        }
        map[other][i] = old;
      }
    }
    map[action][slot] = code;
    return { ok: true, message: SL.keys.ACTION_NAMES[action] + ' HAS ' + codeName(code) };
  }

  // The buttons and directions that are pushed right now.
  function active(pad) {
    const out = [];
    const buttons = pad.buttons || [], axes = pad.axes || [];
    for (let i = 0; i < buttons.length; i++) {
      const b = buttons[i];
      if (b && (b.pressed || b.value > 0.5)) out.push('b' + i);
    }
    for (let i = 0; i < axes.length; i++) {
      if (axes[i] <= -DEAD_ZONE) out.push('a' + i + '-');
      else if (axes[i] >= DEAD_ZONE) out.push('a' + i + '+');
    }
    return out;
  }

  // Keeps track between polls (every frame) and steps. A press shorter than one step is
  // still seen by the next step.
  function createReader() {
    let raw = new Set(), actions = new Set(), ignored = new Set();
    let known = new Map();          // index -> id of the joysticks seen at the last poll
    const tapped = new Set(), queue = [];
    let held = 0, lost = false, used = false, fresh = false, info = null;

    function release() {
      raw = new Set();
      actions = new Set();
      tapped.clear();
      queue.length = 0;
      held = 0;
    }

    return {
      // The window lost the focus: nothing stays pressed, and what is still held when it
      // comes back does not count until it has been let go.
      reset() {
        release();
        fresh = true;
      },
      poll(pads, saved) {
        const list = Array.from(pads || []).filter(p => p && p.connected !== false);
        const now = new Map(list.map(p => [p.index, p.id]));
        for (const index of known.keys()) {
          if (!now.has(index)) {
            lost = true;
            release();
          }
        }
        known = now;
        if (!list.length) {
          info = null;
          // A joystick not yet seen held nothing when the focus was lost.
          fresh = false;
          return;
        }
        // pressed: the actions of what went down just now. A button that is only held while
        // it gets a new action is no new press.
        const down = new Set(), done = new Set(), all = new Set(), pressed = new Set();
        let shown = info && list.find(p => p.index === info.index) || list[0];
        for (const pad of list) {
          const codes = active(pad).map(code => [pad.index + ':' + code, code]);
          for (const [own] of codes) all.add(own);
          const map = mapFor(pad, saved);
          for (const [own, code] of codes) {
            if (fresh) ignored.add(own);
            if (ignored.has(own)) continue;
            down.add(own);
            const isNew = !raw.has(own);
            if (isNew) {
              shown = pad;
              used = true;
              queue.push('Pad:' + code);
            }
            for (const action of ACTIONS) {
              if (!map[action].includes(code)) continue;
              done.add(action);
              if (isNew) pressed.add(action);
            }
          }
        }
        fresh = false;
        for (const own of ignored) if (!all.has(own)) ignored.delete(own);
        for (const action of done) {
          if (actions.has(action) || !pressed.has(action)) continue;
          tapped.add(action);
          if (LOGICAL[action]) queue.push(LOGICAL[action]);
        }
        raw = down;
        actions = done;
        info = { index: shown.index, id: shown.id, mapping: shown.mapping, map: mapFor(shown, saved) };
      },
      // What one step gets, and forgets the one-shot presses.
      read() {
        const out = { codes: queue.slice(), lost, used, info, pushed: Array.from(raw, own => own.split(':')[1]) };
        for (const action of ACTIONS) out[action] = actions.has(action) || tapped.has(action);
        // The autofire button switches when let go; held long it pauses.
        if (out.auto) {
          if (++held === HOLD_STEPS) out.codes.push('PadHold');
        } else {
          if (held > 0 && held < HOLD_STEPS) out.codes.push('PadAuto');
          held = 0;
        }
        tapped.clear();
        queue.length = 0;
        lost = false;
        used = false;
        return out;
      }
    };
  }

  SL.pad = { DEAD_ZONE, HOLD_STEPS, isThec64, preset, sanitize, mapFor, codeName, labels, rebind, active, createReader };
})(globalThis.SL || (globalThis.SL = {}));
