// The four weapons to pick up. They fire together with the basic shot, and each level
// looks and sounds clearly stronger than the one before.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;

  const NAMES = Object.freeze(['laser', 'missile', 'spread', 'beam']);
  const COOLDOWN = { laser: 16, missile: 36, spread: 10, beam: 26 };
  const LASER = [
    { angles: [-0.55, 0.55], bounces: 2, w: 8 },
    { angles: [-0.7, -0.3, 0.3, 0.7], bounces: 3, w: 10 },
    { angles: [-0.85, -0.5, -0.2, 0.2, 0.5, 0.85], bounces: 4, w: 12 }
  ];
  const MISSILES = [2, 3, 5];
  const SPREAD = [
    [-0.18, 0, 0.18],
    [-0.34, -0.17, 0, 0.17, 0.34],
    [-0.52, -0.39, -0.26, -0.13, 0, 0.13, 0.26, 0.39, 0.52]
  ];
  const BEAM = [
    { w: 60, h: 6, damage: 3 },
    { w: 90, h: 14, damage: 4 },
    { w: 130, h: 28, damage: 5 }
  ];
  const MISSILE_SPEED = 10;
  // Arc, from mission 3 on: lightning that jumps between enemies close to each other.
  const ALL = Object.freeze(NAMES.concat(['arc']));
  const ARC = Object.freeze({ reach: 460, jump: 190, jumps: [2, 3, 5], damage: 2, cooldown: 20 });
  COOLDOWN.arc = ARC.cooldown;

  function add(world, shot) {
    shot.hit = [];
    world.shots.push(shot);
    return shot;
  }

  function fire(world) {
    const ship = world.ship;
    const level = world.weaponLevel - 1;
    const x = ship.x + 20, y = ship.y + 1;
    if (world.weapon === 'laser') {
      for (const a of LASER[level].angles) {
        add(world, {
          kind: 'laser', x, y, vx: Math.cos(a) * 13, vy: Math.sin(a) * 13, w: LASER[level].w, h: 5, level: level + 1,
          damage: 1, pierce: true, bounces: LASER[level].bounces, bounced: false, life: 110
        });
      }
    } else if (world.weapon === 'missile') {
      for (let i = 0; i < MISSILES[level]; i++) {
        const side = i % 2 ? 1 : -1;
        add(world, {
          kind: 'missile', x: ship.x, y: ship.y + side * 10, vx: 3, vy: side * (4 + (i >> 1) * 1.8), w: 14, h: 10,
          level: level + 1, damage: 1, pierce: false, life: 120, age: 0
        });
      }
    } else if (world.weapon === 'spread') {
      for (const a of SPREAD[level]) {
        add(world, {
          kind: 'spread', x, y, vx: Math.cos(a) * 13, vy: Math.sin(a) * 13, w: 8 + level, h: 8 + level, level: level + 1,
          damage: 1, pierce: false, life: 30 + level * 3
        });
      }
    } else if (world.weapon === 'arc') {
      discharge(world, x, y, level);
    } else if (world.weapon === 'beam') {
      const b = BEAM[level];
      add(world, {
        kind: 'beam', x: x + b.w / 2, y, vx: 21, vy: 0, w: b.w, h: b.h, level: level + 1,
        damage: b.damage, pierce: true, throughArmor: true, life: 60
      });
    }
    ship.weaponCooldown = COOLDOWN[world.weapon];
    SL.world.emit(world, 'weapon', { weapon: world.weapon, level: level + 1 });
  }

  // Everything the lightning could reach: enemies and the soft parts of a boss.
  // What no weapon goes looking for: ghosts, shade, and what only a mirror can burn.
  const unsought = def => !!(def.ghost || def.harmless || def.sealed);

  function conductors(world) {
    const list = [];
    for (const e of world.enemies) {
      if (e.dead || !SL.world.onScreen(e) || unsought(SL.enemies.types[e.type])) continue;
      const def = SL.enemies.types[e.type];
      for (const at of def.aimPoints ? def.aimPoints(e) : [e]) list.push({ x: at.x, y: at.y, enemy: e });
    }
    if (world.boss) {
      for (const p of SL.world.bossOf(world).targets(world)) list.push({ x: p.x, y: p.y, part: p });
    }
    return list;
  }

  // Strikes at once: first something ahead of the ship, then on to its neighbours.
  function discharge(world, x, y, level) {
    const left = conductors(world);
    const points = [{ x, y }];
    let from = null;
    for (let n = 0; n <= ARC.jumps[level]; n++) {
      let best = -1, bestD = from ? ARC.jump : ARC.reach;
      for (let i = 0; i < left.length; i++) {
        const t = left[i];
        // The first strike goes forward, in a widening cone.
        if (!from && (t.x < x || Math.abs(t.y - y) > 50 + (t.x - x) * 0.45)) continue;
        const d = Math.hypot(t.x - (from || points[0]).x, t.y - (from || points[0]).y);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      if (best < 0) break;
      from = left.splice(best, 1)[0];
      points.push({ x: from.x, y: from.y });
    }
    // With nothing to reach it crackles a short way ahead.
    if (points.length === 1) points.push({ x: x + 150, y });
    SL.world.emit(world, 'arc', { points, level: level + 1 });
    const struck = conductors(world);
    for (let i = 1; i < points.length; i++) {
      const t = struck.find(o => o.x === points[i].x && o.y === points[i].y);
      if (!t) continue;
      if (t.enemy) SL.world.damage(world, t.enemy, ARC.damage, { kind: 'arc', x: t.x, y: t.y, vx: 1 });
      else if (world.boss) {
        SL.world.bossOf(world).hitBy(world, { kind: 'arc', x: t.x, y: t.y, vx: 1, damage: ARC.damage, pierce: false, hit: [] }, t.x, t.y, 4, 4);
      }
    }
  }

  // The nearest enemy, preferring those ahead of the ship.
  function nearest(world, x, y) {
    let best = null, bestD = Infinity;
    for (const e of world.enemies) {
      if (e.dead || !SL.world.onScreen(e) || unsought(SL.enemies.types[e.type])) continue;
      const def = SL.enemies.types[e.type];
      for (const at of def.aimPoints ? def.aimPoints(e) : [e]) {
        const d = Math.hypot(at.x - x, at.y - y) + (at.x < x ? 130 : 0);
        if (d < bestD) {
          bestD = d;
          best = at;
        }
      }
    }
    if (world.boss) {
      for (const p of SL.world.bossOf(world).targets(world)) {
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
      s.vx += 0.35;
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

  SL.weapons = { NAMES, ALL, ARC, COOLDOWN, fire, move, nearest };
})(globalThis.SL || (globalThis.SL = {}));
