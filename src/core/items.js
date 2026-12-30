// Items dropped by carriers: weapons, modules, speed,shield and bomb charges.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const CYCLE_STEPS = 140;   // how long a weapon or module item keeps one kind

  // kind: 'weapon', 'module', 'speed', 'shield' or 'bomb'.
  function drop(world, kind, x, y, extra) {
    const item = Object.assign({
      kind, x: SL.world.clamp(x, 80, C.width - 40), y: SL.world.clamp(y, C.play.top + 28, C.play.bottom - 28),
      t: 0, start: 0
    }, extra);
    // A module that would only repeat the one carried starts on another kind.
    if (kind === 'module' && !item.fixed && world.module) item.start = (SL.modules.TYPES.indexOf(world.module.type) + 1) % 3;
    // From mission 3 on the Arc is among the weapons.
    if (kind === 'weapon' && world.mission >= 2) item.arc = true;
    if (kind === 'weapon' && !item.fixed && world.weapon) item.start = Math.max(0, kindsOf(item).indexOf(world.weapon));
    world.items.push(item);
    SL.world.emit(world, 'drop', { x: item.x, y: item.y });
    return item;
  }

  const kindsOf = item => (item.fixed ? null : item.kind === 'weapon' ? (item.arc ? SL.weapons.ALL : SL.weapons.NAMES) :
    item.kind === 'module' ? SL.modules.TYPES : null);

  // What the item gives right now: the name of its picture.
  function kindOf(item) {
    if (item.fixed) return item.fixed;
    const list = kindsOf(item);
    return list ? list[(item.start + Math.floor(item.t / CYCLE_STEPS)) % list.length] : item.kind;
  }

  // For items that change: how far to the next change (0..1) and what comes next.
  function change(item) {
    const list = kindsOf(item);
    if (!list) return null;
    return {
      progress: (item.t % CYCLE_STEPS) / CYCLE_STEPS,
      next: list[(item.start + Math.floor(item.t / CYCLE_STEPS) + 1) % list.length]
    };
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
      // The first time each module is picked up it is explained.
      if (!world.briefed[name]) {
        world.briefed[name] = true;
        if (world.campaign) SL.world.brief(world, 'mod_' + name);
      }
    } else if (name === 'speed') {
      const more = world.speedLevel < C.ship.maxSpeedLevel;
      if (more) world.speedLevel++;
      label = (more ? 'SPEED UP ' : 'SPEED MAX ') + world.speedLevel + '/' + C.ship.maxSpeedLevel;
      type = 'speedUp';
    } else if (name === 'shield') {
      world.shield = true;
    } else if (name === 'pearl') {
      // The bonus goal of mission 4. Its clam stays gone.
      world.rescued[item.key] = true;
      // Also what is freed from the cages and jars of missions 5 and 6.
      const goal = item.goal || 'pearls';
      world.goals[goal] = (world.goals[goal] || 0) + 1;
      SL.world.reward(world, 1500);
      SL.world.emit(world, 'radio', { line: item.line || 'm4_pearl' });
    } else if (name === 'bomb') {
      world.bombs = Math.min(C.bomb.max, world.bombs + 1);
      label = 'NOVA BOMB';
    }
    SL.world.reward(world, 500);
    SL.world.emit(world, type, { x: item.x, y: item.y, label, level: world.speedLevel });
    // Sound and popup are separate for modules and speed.
    if (type !== 'pickup') SL.world.emit(world, 'pickup', { x: item.x, y: item.y, label, quiet: true });
  }

  SL.items = { drop, kindOf, change, collect, CYCLE_STEPS };
})(globalThis.SL || (globalThis.SL = {}));
