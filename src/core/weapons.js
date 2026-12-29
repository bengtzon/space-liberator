// The four weapons to pick up. They fire together with the basic shot.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;

  const NAMES = Object.freeze(['laser', 'missile', 'spread', 'beam']);
  const COOLDOWN = { laser: 16, missile: 36, spread: 9, beam: 26 };
  const LASER = [
    { angles: [-0.55, 0.55], bounces: 2 },
    { angles: [-0.55, 0, 0.55], bounces: 3 },
    { angles: [-0.8, -0.35, 0.35, 0.8], bounces: 4 }
  ];
  const SPREAD = [
    [-0.2, 0, 0.2],
    [-0.34, -0.17, 0, 0.17, 0.34],
    [-0.48, -0.32, -0.16, 0, 0.16, 0.32, 0.48]
  ];
  const BEAM = [
    { w: 46, h: 5, damage: 3 },
    { w: 60, h: 9, damage: 4 },
    { w: 76, h: 14, damage: 5 }
  ];
  const MISSILE_SPEED = 7;

  function add(world, shot) {
    shot.hit = [];
    world.shots.push(shot);
    return shot;
  }

  function fire(world) {
    const ship = world.ship;
    const level = world.weaponLevel - 1;
    const x = ship.x + 14, y = ship.y + 1;
    if (world.weapon === 'laser') {
      for (const a of LASER[level].angles) {
        add(world, {
          kind: 'laser', x, y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, w: 8, h: 4,
          damage: 1, pierce: true, bounces: LASER[level].bounces, bounced: false, life: 100
        });
      }
    } else if (world.weapon === 'missile') {
      const count = level + 2;
      for (let i = 0; i < count; i++) {
        const side = i % 2 ? 1 : -1;
        add(world, {
          kind: 'missile', x: ship.x, y: ship.y + side * 8, vx: 2, vy: side * (3 + (i >> 1) * 1.5), w: 10, h: 8,
          damage: 1, pierce: false, life: 110, age: 0
        });
      }
    } else if (world.weapon === 'spread') {
      for (const a of SPREAD[level]) {
        add(world, {
          kind: 'spread', x, y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, w: 7, h: 7,
          damage: 1, pierce: false, life: 30
        });
      }
    } else if (world.weapon === 'beam') {
      const b = BEAM[level];
      add(world, {
        kind: 'beam', x: x + b.w / 2, y, vx: 15, vy: 0, w: b.w, h: b.h,
        damage: b.damage, pierce: true, throughArmor: true, life: 60
      });
    }
    ship.weaponCooldown = COOLDOWN[world.weapon];
    SL.world.emit(world, 'weapon', { weapon: world.weapon });
  }

  // The nearest enemy, preferring those ahead of the ship.
  function nearest(world, x, y) {
    let best = null, bestD = Infinity;
    for (const e of world.enemies) {
      if (e.dead || !SL.world.onScreen(e)) continue;
      const d = Math.hypot(e.x - x, e.y - y) + (e.x < x ? 90 : 0);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    if (world.boss && SL.boss) {
      for (const p of SL.boss.targets(world)) {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < bestD) {
          bestD = d;
          best = p;
        }
      }
    }
    return best;
  }

  function moveMissile(world, s) {
    s.age++;
    if (s.age > 10) {
      const t = nearest(world, s.x, s.y);
      const tx = t ? t.x - s.x : 100, ty = t ? t.y - s.y : 0;
      const d = Math.hypot(tx, ty) || 1;
      // Turns gradually towards the target while gaining speed.
      s.vx += (tx / d * MISSILE_SPEED - s.vx) * 0.14;
      s.vy += (ty / d * MISSILE_SPEED - s.vy) * 0.14;
    } else {
      s.vy *= 0.93;
      s.vx += 0.25;
    }
    s.x += s.vx;
    s.y += s.vy;
  }

  function moveLaser(world, s) {
    const nx = s.x + s.vx;
    let ny = s.y + s.vy;
    const solid = (x, y) => y < C.play.top + 2 || y > C.play.bottom - 2 || SL.world.solid(world, x, y, 3, 3);
    let turned = false;
    if (solid(nx, ny)) {
      if (!solid(nx, s.y - s.vy)) {
        s.vy = -s.vy;
        ny = s.y + s.vy;
        turned = true;
      } else if (!solid(s.x - s.vx, ny)) {
        s.vx = -s.vx;
        turned = true;
      } else {
        s.dead = true;
        return;
      }
      s.bounced = true;
    }
    if (turned && --s.bounces < 0) {
      s.dead = true;
      return;
    }
    s.x += s.vx;
    s.y = ny;
  }

  function move(world, s) {
    if (s.life !== undefined && --s.life <= 0) {
      s.dead = true;
      return;
    }
    if (s.kind === 'missile') moveMissile(world, s);
    else if (s.kind === 'laser') moveLaser(world, s);
    else {
      s.x += s.vx;
      s.y += s.vy;
    }
  }

  SL.weapons = { NAMES, COOLDOWN, fire, move, nearest };
})(globalThis.SL || (globalThis.SL = {}));
