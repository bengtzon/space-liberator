// Power modules: one at a time. They cannot be destroyed, they stop ordinary enemy
// shots and hurt what they touch, but they do not stop the bosses' great beams.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;

  const TYPES = Object.freeze(['orbiter', 'aegis', 'hunter']);
  const SIZE = { orbiter: [18, 18], aegis: [14, 38], hunter: [18, 14] };
  const CONTACT_GAP = 12;   // steps between two hits on the same contact

  function give(world, type) {
    const ship = world.ship;
    world.module = {
      type, mode: 0, x: ship.x, y: ship.y, angle: 0, radius: 36,
      offset: 42, timer: 0, cooldown: 0, w: SIZE[type][0], h: SIZE[type][1]
    };
    place(world, world.module);
  }

  function toggle(world) {
    world.module.mode = 1 - world.module.mode;
    SL.world.emit(world, 'moduleToggle', { module: world.module.type, mode: world.module.mode });
  }

  function approach(m, x, y, speed) {
    const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy);
    if (d <= speed) {
      m.x = x;
      m.y = y;
    } else {
      m.x += dx / d * speed;
      m.y += dy / d * speed;
    }
  }

  function place(world, m) {
    const ship = world.ship;
    if (m.type === 'orbiter') {
      m.radius += ((m.mode ? 84 : 38) - m.radius) * 0.12;
      m.angle += m.mode ? 0.075 : 0.11;
      m.x = ship.x + Math.cos(m.angle) * m.radius;
      m.y = ship.y + Math.sin(m.angle) * m.radius;
    } else if (m.type === 'aegis') {
      const goal = m.mode ? -42 : 42;
      m.offset += SL.world.clamp(goal - m.offset, -8, 8);
      m.x = ship.x + m.offset;
      m.y = ship.y;
    }
  }

  function moveHunter(world, m) {
    const ship = world.ship;
    const target = m.mode === 0 ? SL.weapons.nearest(world, m.x, m.y) : null;
    if (target) {
      // Keeps a little distance in front of its prey.
      const side = target.x > m.x - 20 ? -60 : 60;
      approach(m, SL.world.clamp(target.x + side, 20, C.width - 20), target.y, 5);
    } else approach(m, ship.x - 40, ship.y - 34, 6);
    if (m.cooldown > 0) m.cooldown--;
    else if (ship.alive) {
      const aim = target || (m.mode === 1 ? { x: m.x + 100, y: m.y } : null);
      if (aim) {
        const d = Math.hypot(aim.x - m.x, aim.y - m.y) || 1;
        world.shots.push({
          kind: 'seeker', x: m.x, y: m.y, vx: (aim.x - m.x) / d * 13, vy: (aim.y - m.y) / d * 13,
          w: 6, h: 6, damage: 1, pierce: false, hit: [], life: 45
        });
        m.cooldown = 20;
      }
    }
  }

  // Before the start: the module keeps by the ship, fires nothing and harms nothing.
  function follow(world) {
    const m = world.module, ship = world.ship;
    if (m.type === 'hunter') approach(m, ship.x - 40, ship.y - 34, 6);
    else place(world, m);
  }

  function update(world) {
    const m = world.module;
    if (m.type === 'hunter') moveHunter(world, m);
    else place(world, m);
    if (!world.ship.alive && m.type !== 'hunter') return;
    for (const b of world.bullets) {
      if (SL.world.overlap(m.x, m.y, m.w, m.h, b.x, b.y, 8, 8)) {
        b.dead = true;
        SL.world.emit(world, 'clink', { x: b.x, y: b.y });
      }
    }
    SL.world.compact(world.bullets, b => !b.dead);
    // While the ship is down the module does no damage.
    if (!world.ship.alive) return;
    if (m.timer > 0) m.timer--;
    else {
      const source = { kind: 'module', x: m.x, y: m.y, vx: 0 };
      for (const e of world.enemies) {
        // What only gives shade is left standing.
        if (e.dead || SL.enemies.types[e.type].harmless || !SL.world.onScreen(e) ||
          !SL.world.overlap(m.x, m.y, m.w, m.h, e.x, e.y, e.w, e.h)) continue;
        SL.world.damage(world, e, 1, source);
        m.timer = CONTACT_GAP;
      }
      if (world.boss && SL.world.bossOf(world).contact(world, m.x, m.y, m.w, m.h)) m.timer = CONTACT_GAP;
    }
  }

  SL.modules = { TYPES, give, toggle, follow, update };
})(globalThis.SL || (globalThis.SL = {}));
