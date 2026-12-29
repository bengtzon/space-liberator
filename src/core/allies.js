// Friends on the field: prison capsules to free, refugee ships to protect and Kest's
// fighter. They are what the bonus goals are about.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const REFUGEE_HP = 8;
  const CAPSULE_POINTS = 2000, REFUGEE_POINTS = 3000;

  // A sentry that circles the capsule it guards.
  SL.enemies.types.warder = {
    w: 24, h: 24, hp: 3, points: 300, sturdy: true, harmlessSteps: 30,
    update(world, e) {
      const capsule = world.allies.find(a => a.group === e.group);
      if (!capsule) {
        e.x -= 4;
        return;
      }
      const a = e.turn + e.t * 0.025;
      e.x = capsule.x + Math.cos(a) * 62;
      e.y = capsule.y + Math.sin(a) * 62;
      if (e.t % 130 === Math.floor(e.turn * 20) % 130 && SL.enemies.mayShoot(world, e)) {
        W().aim(world, e.x, e.y, 3.2);
        W().emit(world, 'enemyShot', { x: e.x, y: e.y });
      }
    }
  };

  function add(world, ally) {
    world.allies.push(Object.assign({ t: 0, flash: 0 }, ally));
  }

  // A locked capsule with its guards.
  function capsule(world, y, group, kest) {
    // Once rescued it does not come back after a restart.
    if (world.rescued[group]) return;
    add(world,{ type: 'capsule', x: C.width + 90, y, group, open: false, kest: !!kest, w: 34, h: 30 });
    for (let i = 0; i < 3; i++) {
      W().spawn(world, 'warder', { x: C.width + 90, y, group, turn: i * Math.PI * 2 / 3 });
    }
    W().emit(world, 'radio', { line: 'm1_capsule' });
  }

  function refugee(world, y, id) {
    if (world.rescued[id]) return;
    add(world, { type: 'refugee', id, x: -40, y, hp: REFUGEE_HP, maxHp: REFUGEE_HP, w: 58, h: 26 });
    W().emit(world, 'radio', { line: 'm2_refugee' });
  }

  // Kest flies at your side for a while.
  function kest(world, seconds) {
    add(world, { type: 'kest', x: -30, y: world.ship.y - 60, left: seconds * 60, w: 36, h: 18 });
  }

  function updateCapsule(world, a) {
    a.x -= 1.1;
    if (!a.open && !world.enemies.some(e => !e.dead && e.group === a.group)) {
      a.open = true;
      W().emit(world, 'unlock', { x: a.x, y: a.y });
    }
    const ship = world.ship;
    if (a.open && ship.alive && W().overlap(ship.x, ship.y, 52, 34, a.x, a.y, a.w, a.h)) {
      a.gone = true;
      world.rescued[a.group] = true;
      world.goals.capsules =(world.goals.capsules || 0) + 1;
      W().reward(world, CAPSULE_POINTS);
      if (a.kest) world.kestSaved = true;
      W().emit(world, 'rescue', { x: a.x, y: a.y, label: 'PRISONERS SAVED' });
      W().emit(world, 'radio', { line: a.kest ? 'm1_kest' : 'm1_saved' });
    }
    if (a.x < -40) {
      a.gone = true;
      W().emit(world, 'radio', { line: a.kest ? 'm1_kest_escaped' : 'm1_missed' });
    }
  }

  function updateRefugee(world, a) {
    a.x += 0.95 * C.pace;
    for (const b of world.bullets) {
      if (!b.dead && W().overlap(a.x, a.y, a.w, a.h, b.x, b.y, 6, 6)) {
        b.dead = true;
        a.hp--;
        a.flash = 8;
        W().emit(world, 'allyHit', { x: b.x, y: b.y });
      }
    }
    W().compact(world.bullets, b => !b.dead);
    for (const e of world.enemies) {
      if (e.dead || SL.enemies.types[e.type].title || !W().overlap(a.x, a.y, a.w, a.h, e.x, e.y, e.w, e.h)) continue;
      a.hp -= 2;
      a.flash = 8;
      W().destroy(world, e, false);
    }
    if (a.hp <= 0) {
      a.gone = true;
      W().emit(world, 'explosion', { x: a.x, y: a.y, kind: 'carrier', gained: 0 });
      W().emit(world, 'radio', { line: 'm2_lost' });
    } else if (a.x > C.width + 40) {
      a.gone = true;
      world.rescued[a.id] = true;
      world.goals.refugees =(world.goals.refugees || 0) + 1;
      W().reward(world, REFUGEE_POINTS);
      W().emit(world, 'rescue', { x: C.width - 60, y: a.y, label: 'TRANSPORT SAFE' });
      W().emit(world, 'radio', { line: 'm2_safe' });
    }
  }

  function updateKest(world, a) {
    const ship = world.ship;
    if (a.left > 0) {
      a.left--;
      const x = W().clamp(ship.x - 30, 40, C.width - 100), y = W().clamp(ship.y + (ship.y > 140 ? -70 : 70), 50, C.height - 50);
      a.x += W().clamp(x - a.x, -5, 5);
      a.y += W().clamp(y - a.y, -4, 4);
      if (a.t % 12 === 0 && ship.alive) {
        world.shots.push({ kind: 'seeker', x: a.x + 18, y: a.y, vx: 14, vy: 0, w: 8, h: 6, damage: 1, pierce: false, hit: [], life: 70 });
      }
    } else {
      a.x += 7;
      if (a.x > C.width + 40) a.gone = true;
    }
  }

  function update(world) {
    for (const a of world.allies) {
      a.t++;
      if (a.flash > 0) a.flash--;
      if (a.type === 'capsule') updateCapsule(world, a);
      else if (a.type === 'refugee') updateRefugee(world, a);
      else updateKest(world, a);
    }
    W().compact(world.allies, a => !a.gone);
  }

  SL.allies = { capsule, refugee, kest, update, REFUGEE_HP, CAPSULE_POINTS, REFUGEE_POINTS };
})(globalThis.SL || (globalThis.SL = {}));
