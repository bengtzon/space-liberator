// Items dropped by carriers: weapons, modules, speed, shield and bomb charges.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const CYCLE_STEPS = 150;   // how long a weapon or module item keeps one colour

  // kind: 'weapon', 'module', 'speed', 'shield' or 'bomb'.
  function drop(world, kind, x, y, extra) {
    const item = Object.assign({
      kind, x: SL.world.clamp(x, 60, C.width - 30), y: SL.world.clamp(y, C.play.top + 20, C.play.bottom - 20),
      t: 0, start: 0
    }, extra);
    world.items.push(item);
    SL.world.emit(world, 'drop', { x: item.x, y: item.y });
    return item;
  }

  // What the item gives right now: the name of its picture.
  function kindOf(item) {
    const turn = item.start + Math.floor(item.t / CYCLE_STEPS);
    if (item.fixed) return item.fixed;
    if (item.kind === 'weapon') return SL.weapons.NAMES[turn % SL.weapons.NAMES.length];
    if (item.kind === 'module') return SL.modules.TYPES[turn % SL.modules.TYPES.length];
    return item.kind;
  }

  function collect(world, item) {
    const name = kindOf(item);
    let label = name.toUpperCase();
    let type = 'pickup';
    if (item.kind === 'weapon') {
      if (world.weapon === name) world.weaponLevel = Math.min(3, world.weaponLevel + 1);
      world.weapon = name;
      label += ' LV ' + world.weaponLevel;
    } else if (item.kind === 'module') {
      SL.modules.give(world, name);
      type = 'moduleGet';
    } else if (name === 'speed') {
      world.speedLevel = Math.min(C.ship.maxSpeedLevel, world.speedLevel + 1);
      label = 'SPEED UP';
    } else if (name === 'shield') {
      world.shield = true;
    } else if (name === 'bomb') {
      world.bombs = Math.min(C.bomb.max, world.bombs + 1);
      label = 'NOVA BOMB';
    }
    SL.world.reward(world, 500);
    SL.world.emit(world, type, { x: item.x, y: item.y, label });
    // Sound and popup are the same for modules.
    if (type === 'moduleGet') SL.world.emit(world, 'pickup', { x: item.x, y: item.y, label, quiet: true });
  }

  SL.items = { drop, kindOf, collect, CYCLE_STEPS };
})(globalThis.SL || (globalThis.SL = {}));
