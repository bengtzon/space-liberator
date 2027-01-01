// The Tyrant Engine, boss of mission 1: three phases, parts that are shot off, and clear
// warnings before every attack (at least 36 steps, 0.6 s).
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;

  const NAME = 'THE TYRANT ENGINE';
  const HOME = C.width - 130;      // centre of the body
  const CY = (C.play.top + C.play.bottom) / 2;
  const WARN = Object.freeze({ fan: 42, hatch: 45, claw: 48, beam: 80, core: 40 });
  const BEAM_STEPS = 50, BEAM_HALF = 19;
  const KEEP_OUT = 232;           // how close to the body centre the ship can fly
  const CLAW_REST = 210;           // distance of the resting claws from the body centre
  const CORE_CYCLE = Object.freeze({ closed: 150, opening: 30, open: 190, closing: 30 });

  const PARTS = {
    cannonTop: { phase: 1, x: -120, y: CY - 153, w: 68, h: 44, hp: 38, points: 3000 },
    cannonLow: { phase: 1, x: -120, y: CY + 153, w: 68, h: 44, hp: 38, points: 3000 },
    jointTop: { phase: 2, x: -130, y: CY - 108, w: 40, h: 40, hp: 32, points: 4000 },
    jointLow: { phase: 2, x: -130, y: CY + 108, w: 40, h: 40, hp: 32, points: 4000 },
    core: { phase: 3, x: -101, y: CY, w: 58, h: 58, hp: 105, points: 20000 }
  };
  const TIPS = {
    1: 'SHOOT THE TWO GLOWING CANNONS - THE HULL IS ARMOUR',
    2: 'SHOOT THE ARM JOINTS - STAY OFF THE DASHED LINES',
    3: 'HIT THE CORE WHILE ITS SHUTTERS ARE OPEN'
  };
  const LINES = {
    1: 'YOU DARE TOUCH MY STATION?',
    2: 'ARMOUR IS NOTHING. FEEL MY HANDS!',
    3: 'ORUNE WILL KNEEL FOREVER!',
    end: 'IMPOSSIBLE! TO THE SURFACE!'
  };
  // The body cannot be damaged: boxes relative to the body centre x, absolute y.
  const HULL = [
    { x: 31, y: CY, w: 196, h: C.play.bottom - C.play.top },   // the whole height of the field
    { x: -81, y: CY - 216, w: 52, h: 48 },
    { x: -81, y: CY + 216, w: 52, h: 48 }
  ];

  function say(world, key) {
    world.boss.taunt = { text: LINES[key], until: world.time + 210 };
    W().emit(world, 'speech', { who: 'zhurr', text: LINES[key] });
  }

  function makePart(world, id) {
    const def = PARTS[id];
    const broken = !!world.level.broken[id];
    return { id, x: 0, y: def.y, w: def.w, h: def.h, hp: broken ? 0 : def.hp, maxHp: def.hp, flash: 0 };
  }

  function start(world, phase) {
    world.level.broken = world.level.broken || {};
    const boss = {
      phase: phase || 1, t: 0, x: C.width + 200, entering: true, pause: 0, dying: 0, limit: C.width,
      parts: Object.keys(PARTS).map(id => makePart(world, id)),
      claws: [CY - 108, CY + 108].map((y, i) => ({
        id: i ? 'jointLow' : 'jointTop', restY: y, x: C.width, y, mode: 'rest', t: 0, targetY: y
      })),
      beam: null, core: { t: 0, open: 0 }, hatch: 0, taunt: null
    };
    world.boss = boss;
    place(world);
    say(world, boss.phase);
    W().emit(world, 'bossStart', { phase: boss.phase });
    // A phase with nothing left to break is passed at once.
    advance(world);
  }

  function part(world, id) {
    return world.boss.parts.find(p => p.id === id);
  }

  function place(world) {
    const boss = world.boss;
    boss.limit = boss.x - KEEP_OUT;
    for (const p of boss.parts) p.x = boss.x + PARTS[p.id].x;
    for (const claw of boss.claws) if (claw.mode === 'rest') claw.x = boss.x - CLAW_REST;
  }

  // Parts that can be damaged right now.
  function targets(world) {
    const boss = world.boss;
    if (!boss || boss.entering || boss.pause > 0 || boss.dying) return [];
    return boss.parts.filter(p => p.hp > 0 && PARTS[p.id].phase === boss.phase && (p.id !== 'core' || boss.core.open > 0.6));
  }

  function hitPart(world, p, amount, x, y) {
    p.hp -= amount;
    p.flash = 5;
    if (p.hp > 0) {
      W().emit(world, 'hit', { x, y, kind: 'boss' });
      return;
    }
    p.hp = 0;
    world.level.broken[p.id] = true;
    const gained = W().reward(world, PARTS[p.id].points);
    W().emit(world, 'explosion', { x: p.x, y: p.y, kind: 'part', gained });
    advance(world);
  }

  function advance(world) {
    const boss = world.boss;
    if (boss.parts.some(p => PARTS[p.id].phase === boss.phase && p.hp > 0)) return;
    W().compact(world.bullets, () => false);
    boss.beam = null;
    boss.hatch = 0;
    for (const claw of boss.claws) claw.mode = 'rest';
    if (boss.phase < 3) {
      boss.phase++;
      boss.t = 0;
      boss.pause = 160;
      say(world, boss.phase);
      W().emit(world, 'bossPhase', { phase: boss.phase });
      // A breather and something to recover with.
      if (world.bombs < C.bomb.max) SL.items.drop(world, 'bomb', 500, CY);
    } else {
      boss.dying = 1;
      world.ship.invulnerable = 1e6;
      world.enemies.length = 0;
      say(world, 'end');
      W().emit(world, 'bossDown', { x: boss.x, y: CY });
    }
  }

  // A player shot against the boss. Parts take damage, the hull sends shots away.
  function hitBy(world, shot, cx, cy, w, h) {
    const boss = world.boss;
    for (const p of targets(world)) {
      if (shot.hit.includes(p.id) || !W().overlap(cx, cy, w, h, p.x, p.y, p.w, p.h)) continue;
      shot.hit.push(p.id);
      hitPart(world, p, shot.damage, shot.x, shot.y);
      if (!shot.pierce) shot.dead = true;
      return;
    }
    const core = part(world, 'core');
    const bounce = HULL.some(box => W().overlap(cx, cy, w, h, boss.x + box.x, box.y, box.w, box.h)) ||
      // A closed core sends shots away as well.
      (core.hp > 0 && boss.core.open <= 0.6 && W().overlap(cx, cy, w, h, core.x, core.y, core.w + 20, core.h + 20));
    if (bounce) {
      shot.dead = true;
      W().emit(world, 'clink', { x: shot.x, y: shot.y });
    }
  }

  function bomb(world, amount) {
    for (const p of targets(world)) hitPart(world, p, amount, p.x, p.y);
  }

  function contact(world, x, y, w, h) {
    for (const p of targets(world)) {
      if (W().overlap(x, y, w, h, p.x, p.y, p.w, p.h)) {
        hitPart(world, p, 1, x, y);
        return true;
      }
    }
    return false;
  }

  function beamActive(boss) {
    return boss.beam && boss.beam.t > WARN.beam;
  }

  // Returns what the box touches, or null.
  function touches(world, x, y, w, h) {
    const boss = world.boss;
    if (!boss || boss.dying) return null;
    for (const box of HULL) if (W().overlap(x, y, w, h, boss.x + box.x, box.y, box.w, box.h)) return 'boss';
    for (const p of boss.parts) {
      if (p.hp > 0 && PARTS[p.id].phase <= 2 && PARTS[p.id].phase >= boss.phase && W().overlap(x, y, w, h, p.x, p.y, p.w, p.h)) return 'boss';
    }
    if (boss.phase === 2) {
      for (const claw of boss.claws) {
        if (part(world, claw.id).hp > 0 && W().overlap(x, y, w, h, claw.x, claw.y, 52, 34)) return 'claw';
      }
    }
    if (beamActive(boss) && x < boss.x - 80 && Math.abs(y - boss.beam.y) < BEAM_HALF + h / 2) return 'beam';
    return null;
  }

  // Used by the autopilot: is this place dangerous `ahead` steps from now?
  function threatens(world, x, y, ahead) {
    const boss = world.boss;
    if (x > boss.x - 110) return true;
    if (boss.beam && boss.beam.t + ahead > WARN.beam && Math.abs(y - boss.beam.y) < BEAM_HALF + 14) return true;
    for (const claw of boss.claws) {
      if (claw.mode === 'warn' && claw.t + ahead > WARN.claw - 8 && Math.abs(y - claw.targetY) < 34) return true;
      if ((claw.mode === 'lunge' || claw.mode === 'retract') && Math.abs(y - claw.y) < 32 && Math.abs(x - claw.x) < 130) return true;
    }
    return false;
  }

  function fan(world, x, y, count, gap, speed) {
    for (let i = 0; i < count; i++) W().aim(world, x, y, speed, (i - (count - 1) / 2) * gap);
    W().emit(world, 'enemyShot', { x, y });
  }

  function cannons(world) {
    const boss = world.boss;
    ['cannonTop', 'cannonLow'].forEach((id, i) => {
      const p = part(world, id);
      if (p.hp <= 0) return;
      const t = (boss.t + i * 90) % 180;
      if (t === 130) W().emit(world, 'telegraph', { x: p.x, y: p.y });
      p.charging = t >= 180 - WARN.fan;
      if (t === 179 && world.ship.alive) fan(world, p.x - 40, p.y, 5, 0.22, 2.8);
    });
    // Hatches open, then let drones out.
    const t = boss.t % 330;
    boss.hatch = t > 250 - WARN.hatch && t < 320 ? 1 : 0;
    if (t >= 250 && t <= 310 && t % 15 === 10) {
      for (const y of [CY - 204, CY + 204]) {
        if (Math.hypot(boss.x - 100 - world.ship.x, y - world.ship.y) < 150) continue;
        SL.enemies.drone(world, { baseY: y, amp: y < CY ? 70 : -70, freq: 0.03, phase: 0, speed: 3.2 }).x = boss.x - 92;
      }
    }
  }

  function claws(world) {
    const boss = world.boss;
    boss.claws.forEach((claw, i) => {
      if (part(world, claw.id).hp <= 0) return;
      claw.t++;
      const rest = boss.x - CLAW_REST;
      if (claw.mode === 'rest') {
        claw.y += W().clamp(claw.restY - claw.y, -3, 3);
        if ((boss.t + i * 110) % 220 === 60 && world.ship.alive) {
          claw.mode = 'warn';
          claw.t = 0;
          claw.targetY = W().clamp(world.ship.y, C.play.top + 30, C.play.bottom - 30);
          W().emit(world, 'telegraph', { x: claw.x, y: claw.y });
        }
      } else if (claw.mode === 'warn') {
        claw.y += W().clamp(claw.targetY - claw.y, -8, 8);
        if (claw.t >= WARN.claw) {
          claw.mode = 'lunge';
          W().emit(world, 'claw', { x: claw.x, y: claw.y });
        }
      } else if (claw.mode === 'lunge') {
        claw.x -= 12;
        if (claw.x <= 80) claw.mode = 'retract';
      } else {
        claw.x += 6;
        if (claw.x >= rest) {
          claw.x = rest;
          claw.mode = 'rest';
        }
      }
    });
  }

  function beam(world, period, offset) {
    const boss = world.boss;
    if (boss.beam) {
      const b = boss.beam;
      b.t++;
      if (b.t === WARN.beam + 1) W().emit(world, 'beamFire', { x: boss.x - 125, y: b.y });
      if (b.t > WARN.beam + BEAM_STEPS) boss.beam = null;
    } else if (boss.t % period === offset && world.ship.alive) {
      boss.beam = { t: 0, y: W().clamp(world.ship.y, C.play.top + 40, C.play.bottom - 40) };
      W().emit(world, 'beamCharge', { x: boss.x - 125, y: boss.beam.y });
    }
  }

  function core(world) {
    const boss = world.boss, c = boss.core;
    const p = part(world, 'core');
    const cycle = CORE_CYCLE.closed + CORE_CYCLE.opening + CORE_CYCLE.open + CORE_CYCLE.closing;
    c.t = boss.t % cycle;
    let t = c.t;
    const rage = p.hp < p.maxHp / 2;
    if (t < CORE_CYCLE.closed) {
      c.open = 0;
      // A glint, and WARN.core steps later the fan.
      const period = rage ? 70 : 90;
      if (t % period === 8) W().emit(world, 'telegraph', { x: p.x, y: p.y });
      if (t % period === 8 + WARN.core && world.ship.alive) fan(world, p.x - 26, p.y, rage ? 5 : 3, 0.24, 2.5);
    } else if ((t -= CORE_CYCLE.closed) < CORE_CYCLE.opening) {
      if (t === 0) W().emit(world, 'coreOpen', { x: p.x, y: p.y });
      c.open = t / CORE_CYCLE.opening;
    } else if ((t -= CORE_CYCLE.opening) < CORE_CYCLE.open) {
      c.open = 1;
      // The spiral starts only after the core has stood open for a moment.
      if (t >= WARN.core && t % (rage ? 15 : 19) === 0) {
        const a = Math.PI + Math.sin(t / 40) * 1.1;
        W().addBullet(world, p.x - 32, p.y, Math.cos(a) * 2.5, Math.sin(a) * 2.5);
        if (rage) W().addBullet(world, p.x - 32, p.y, Math.cos(a + 0.7) * 2.1, Math.sin(a + 0.7) * 2.1);
        if (t % 40 === 0) W().emit(world, 'enemyShot', { x: p.x, y: p.y });
      }
    } else c.open = 1 - (t - CORE_CYCLE.open) / CORE_CYCLE.closing;
  }

  const broken = world => Object.keys(world.level.broken).length;

  function update(world) {
    const boss = world.boss;
    for (const p of boss.parts) if (p.flash > 0) p.flash--;
    if (boss.dying) {
      boss.dying++;
      if (boss.dying % 9 === 0) {
        const k = boss.dying / 9;
        W().emit(world, 'explosion', {
          x: boss.x - 110 + (k * 83) % 230, y: 60 + (k * 131) % 420, kind: k % 3 ? 'turret' : 'part', gained: 0
        });
      }
      if (boss.dying > 230) W().win(world);
      return;
    }
    if (boss.entering) {
      boss.x -= 1.8;
      if (boss.x <= HOME) {
        boss.x = HOME;
        boss.entering = false;
        boss.t = 0;
      }
      place(world);
      return;
    }
    place(world);
    if (boss.pause > 0) {
      boss.pause--;
      return;
    }
    boss.t++;
    if (boss.phase === 1) cannons(world);
    else if (boss.phase === 2) {
      claws(world);
      beam(world, 320, 200);
    } else {
      core(world);
      beam(world, 700, 90);
    }
  }

  // For the health bar.
  function info(world) {
    let hp = 0, max = 0;
    for (const p of world.boss.parts) {
      hp += p.hp;
      max += p.maxHp;
    }
    return { name: NAME, ratio: hp / max };
  }

  const tip = world => TIPS[world.boss.phase];

  SL.boss = {
    NAME, SPEAKER: 'zhurr', PARTS, HULL, WARN, KEEP_OUT, BEAM_STEPS, BEAM_HALF, LINES, TIPS,
    start, update, targets, hitBy, bomb, contact, touches, threatens, info, beamActive, broken, tip
  };
  SL.bosses = SL.bosses || {};
  SL.bosses.engine = SL.boss;
})(globalThis.SL || (globalThis.SL = {}));
