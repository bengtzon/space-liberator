// Key bindings: two ready-made layouts and free remapping. No DOM here.
(function (SL) {
  'use strict';

  const ACTIONS = Object.freeze(['up', 'down', 'left', 'right', 'fire', 'module', 'bomb']);
  // Turbo works by tapping a direction twice; a key of its own is optional.
  const ALL = Object.freeze(ACTIONS.concat(['turbo']));
  const ACTION_NAMES = Object.freeze({
    up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT',
    fire: 'FIRE / CHARGE', module: 'MODULE', bomb: 'NOVA BOMB', turbo: 'TURBO KEY'
  });
  const LAYOUTS = Object.freeze({
    arrows: Object.freeze({
      name: 'ARROWS + ASD',
      map: Object.freeze({ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', fire: 'KeyA', module: 'KeyS', bomb: 'KeyD', turbo: '' })
    }),
    wasd: Object.freeze({
      name: 'WASD + JKL',
      map: Object.freeze({ up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', fire: 'KeyJ', module: 'KeyK', bomb: 'KeyL', turbo: '' })
    })
  });
  // These always mean the same thing and cannot be bound to a game action.
  const SYSTEM = Object.freeze({ KeyC: 'coin', KeyP: 'pause', Escape: 'pause', KeyM: 'mute', KeyF: 'fullscreen', KeyI: 'menu' });

  function name(code) {
    if (!code) return '-';
    const special = {
      ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Space: 'SPACE',
      ShiftLeft: 'L-SHIFT', ShiftRight: 'R-SHIFT', ControlLeft: 'L-CTRL', ControlRight: 'R-CTRL',
      Enter: 'ENTER', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", Minus: '-',
      Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Backspace: 'BACKSP', Tab: 'TAB'
    };
    if (special[code]) return special[code];
    return String(code).replace(/^Key|^Digit/, '').replace(/^Numpad/, 'NUM ').toUpperCase().slice(0, 9);
  }

  function preset(id) {
    return Object.assign({}, LAYOUTS[id].map);
  }

  // Returns 'arrows', 'wasd' or 'custom'.
  function layoutOf(map) {
    for (const id of Object.keys(LAYOUTS)) {
      if (ACTIONS.every(a => LAYOUTS[id].map[a] === map[a]) && !map.turbo) return id;
    }
    return 'custom';
  }

  function bindable(code) {
    return typeof code === 'string' && /^[A-Za-z0-9]+$/.test(code) && !SYSTEM[code] &&
      !/^(F\d+|Meta.*|Alt.*|Control.*|ContextMenu|CapsLock|NumLock|OS.*)$/.test(code);
  }

  // Binds a key. A key already in use is swapped with the old key of this action,
  // so that no action is ever left without a key.
  function rebind(map, action, code) {
    if (!bindable(code)) return { ok: false, message: name(code) + ' IS RESERVED' };
    const other = ALL.find(a => a !== action && map[a] === code);
    if (other && other !== 'turbo' && !map[action]) {
      return { ok: false, message: name(code) + ' IS USED BY ' + ACTION_NAMES[other] };
    }
    if (other) map[other] = map[action] || '';
    map[action] = code;
    return {
      ok: true,
      message: other
        ? name(code) + ' WAS ' + ACTION_NAMES[other] + ' - SWAPPED, NOW ' + name(map[other])
        : ACTION_NAMES[action] + ' IS NOW ' + name(code)
    };
  }

  function valid(map) {
    return !!map && ACTIONS.every(a => bindable(map[a])) && new Set(ACTIONS.map(a => map[a])).size === ACTIONS.length;
  }

  SL.keys = { ACTIONS, ALL, ACTION_NAMES, LAYOUTS, SYSTEM, name, preset, layoutOf, bindable, rebind, valid };
})(globalThis.SL || (globalThis.SL = {}));
