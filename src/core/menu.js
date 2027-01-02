// The [I] screen: instruction pages and settings. Pure logic, driven by key codes.
(function (SL) {
  'use strict';
  const K = SL.keys;
  const PAGES = Object.freeze(['SETTINGS', 'HOW TO PLAY', 'ARSENAL', 'ENEMIES', 'FAR ENEMIES', 'JOYSTICK']);
  const JOYSTICK = PAGES.indexOf('JOYSTICK');

  function rows(page) {
    if (page === JOYSTICK) return ['page'].concat(K.ACTIONS.map(a => 'pad:' + a), ['padReset', 'close']);
    if (page !== 0) return ['page'];
    return ['page', 'music', 'sound', 'shake', 'radio', 'voices', 'voice', 'autofire', 'layout']
      .concat(K.ACTIONS.map(a => 'key:' + a), ['reset', 'progress', 'close']);
  }

  function create() {
    // slot: which of an action's two joystick buttons is chosen.
    return { page: 0, row: 0, slot: 0, waiting: null, waited: 0, message: '', sure: false };
  }

  // Handles one pressed key. Returns { changed, close, sound, resetProgress }.
  function press(menu, code, settings) {
    const out = { changed: false, close: false, sound: null, resetProgress: false };
    if (menu.waiting) {
      if (code === 'Escape' || code === 'KeyI') {
        menu.waiting = null;
        menu.message = 'CANCELLED';
        return out;
      }
      if (menu.waiting.startsWith('pad:')) {
        if (code.startsWith('Pad:')) bindPad(menu, code.slice(4), settings, out);
        return out;
      }
      const result = K.rebind(settings.keys, menu.waiting, code);
      menu.message = result.message;
      out.sound = result.ok ? 'menuSelect' : 'menuError';
      if (result.ok) {
        menu.waiting = null;
        out.changed = true;
      }
      return out;
    }

    const list = rows(menu.page);
    const row = list[menu.row];
    const k = settings.keys;
    let dir = 0;
    // Arrows and Enter always work, and so do the keys chosen for the game.
    if (code === 'Escape' || code === 'KeyI') {
      out.close = true;
      return out;
    }
    // An arrow always means its own direction, also when bound to something else.
    const own = !code.startsWith('Arrow');
    const up = code === 'ArrowUp' || own && code === k.up;
    if (up || code === 'ArrowDown' || own && code === k.down) {
      menu.row = (menu.row + list.length + (up ? -1 : 1)) % list.length;
      menu.message = '';
      menu.sure = false;
      out.sound = 'menuMove';
      return out;
    }
    if (code === 'ArrowLeft' || own && code === k.left) dir = -1;
    else if (code === 'ArrowRight' || own && code === k.right) dir = 1;
    const select = code === 'Enter' || code === 'Space' || code === k.fire;
    if (!dir && !select) return out;

    const done = () => {
      out.changed = true;
      out.sound = 'menuSelect';
    };
    if (row.startsWith('pad:')) {
      if (dir) {
        menu.slot = dir < 0 ? 0 : 1;
        out.sound = 'menuMove';
      } else if (!settings.padInfo) {
        menu.message = 'NO JOYSTICK - PRESS A BUTTON ON IT FIRST';
        out.sound = 'menuError';
      } else {
        menu.waiting = row;
        menu.waited = 0;
        const what = K.ACTION_NAMES[row.slice(4)];
        menu.message = 'PRESS A BUTTON OR PUSH THE STICK FOR ' + what + ' (ESC CANCELS)';
        out.sound = 'menuSelect';
      }
    } else if (row === 'padReset' && select) {
      settings.pad = null;
      menu.message = 'JOYSTICK DEFAULTS RESTORED';
      done();
    } else if (row === 'page') {
      menu.page = (menu.page + (dir || 1) + PAGES.length) % PAGES.length;
      menu.row = 0;
      out.sound = 'menuSelect';
    } else if (row === 'music' || row === 'sound' || row === 'voice') {
      const next = Math.max(0, Math.min(10, settings[row] + (dir || 1)));
      out.changed = next !== settings[row];
      settings[row] = next;
      out.sound = 'menuSelect';
    } else if (row === 'shake' || row === 'autofire' || row === 'voices') {
      settings[row] = !settings[row];
      done();
    } else if (row === 'radio') {
      const list = SL.settings.RADIO;
      settings.radio = list[(list.indexOf(settings.radio) + (dir || 1) + list.length) % list.length];
      done();
    } else if (row === 'layout') {
      const id = K.layoutOf(settings.keys) === 'arrows' ? 'wasd' : 'arrows';
      settings.keys = K.preset(id);
      menu.message = 'LAYOUT ' + K.LAYOUTS[id].name;
      done();
    } else if (row.startsWith('key:') && select) {
      menu.waiting = row.slice(4);
      menu.message = 'PRESS A KEY FOR ' + K.ACTION_NAMES[menu.waiting] + ' (ESC CANCELS)';
      out.sound = 'menuSelect';
    } else if (row === 'reset' && select) {
      Object.assign(settings, SL.settings.defaults());
      menu.message = 'DEFAULTS RESTORED';
      done();
    } else if (row === 'progress' && select) {
      // Asks once more, since it cannot be undone.
      if (!menu.sure) {
        menu.sure = true;
        menu.message = 'PRESS AGAIN TO FORGET THE MISSIONS REACHED';
      } else {
        menu.sure = false;
        menu.message = 'PROGRESS RESET';
        out.resetProgress = true;
      }
      out.sound = 'menuSelect';
    } else if (row === 'close' && select) {
      out.close = true;
    }
    return out;
  }

  function bindPad(menu, code, settings, out) {
    const info = settings.padInfo;
    if (!info) return;
    const map = {};
    const from = SL.pad.mapFor(info, settings.pad);
    for (const a of K.ACTIONS) map[a] = from[a].slice();
    const result = SL.pad.rebind(map, menu.waiting.slice(4), menu.slot, code);
    menu.message = result.message;
    out.sound = result.ok ? 'menuSelect' : 'menuError';
    if (!result.ok) return;
    menu.waiting = null;
    settings.pad = { id: info.id, map };
    out.changed = true;
  }

  SL.menu = { PAGES, rows, create, press };
})(globalThis.SL || (globalThis.SL = {}));
