// The Hush Bell, Matron Sill's diving bell and the boss of mission 4. It tolls silence:
// rings that spread through the water, each with a way through that is shown before the
// ring leaves. Phase 1: the two valves. Phase 2: the three lamps that circle it.
// Phase 3: the bell is open and swings about, and the jar of stolen voices can be hit.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const NAME = 'THE HUSH BELL';
  const CY = (C.play.top + C.play.bottom) / 2;
  const RADIUS = 105;                // the body of the bell
  const VALVE_HP = 45, LAMP_HP = 34, JAR_HP = 200;
  const RING = Object.freeze({ warn: 60, speed: 3.7, thick: 9, gap: 0.22 });
  const TIPS = {
    1: 'FLY THROUGH THE GAP IN EACH RING - SHOOT THE TWO VALVES',
    2: 'SHOOT THE LAMPS AS THEY SWING PAST THE FRONT',
    3: 'HIT THE GLASS JAR - AND KEEP OUT OF THE WAY OF THE BELL'
  };
  const LINES = {
    1: 'HUSH, DEAR. YOU ARE DISTURBING EVERYONE.',
    2: 'SUCH A NOISY CHILD. TURN ON THE LAMPS.',
    3: 'NOW LOOK. YOU HAVE MADE ME RAISE MY VOICE.',
    end: 'NO... THE SINGING... SOMEBODY STOP THEM...'
  };

  function say(world, key) {
    world.boss.taunt = { text: LINES[key], until: world.time + 210 };
    W().emit(world, 'speech', { who: 'sill', text: LINES[key] });
  }

  function start(world, phase) {
    const gone = world.level.broken = world.level.broken || {};
    const part = (id, w, h, hp, owner) => ({ id, x: C.width + 300, y: CY, w, h, hp: gone[id] ? 0 : hp, maxHp: hp, flash: 0, phase: owner });
    const boss = {
      impl: 'hushbell', phase: phase || 1, t: 0, clock: 0, pause: 0, dying: 0, entering: true,
      x: C.width + 200, y: CY, limit: C.width, taunt: null, rings: [], next: null,
      parts: [part('valve0', 52, 52, VALVE_HP, 1), part('valve1', 52, 52, VALVE_HP, 1)]
        .concat([0, 1, 2].map(i => part('lamp' + i, 46, 46, LAMP_HP, 2)), [part('jar', 70, 80, JAR_HP, 3)])
    };
    world.boss = boss;
    place(world);
    say(world, boss.phase);
    W().emit(world, 'bossStart', { phase: boss.phase });
    advance(world);
  }

  function place(world) {
    const b = world.boss;
    const p = b.parts;
    p[0].x = p[1].x = b.x - RADIUS - 8;
    p[0].y = b.y - 70;
    p[1].y = b.y + 70;
    for (let i = 0; i < 3; i++) {
      const a = b.clock / 80 + i * Math.PI * 2 / 3;
      p[2 + i].x = b.x + Math.cos(a) * 165;
      p[2 + i].y = b.y + Math.sin(a) * 165;
    }
    p[5].x = b.x - 40;
    p[5].y = b.y + 14;
    b.limit = b.phase === 3 ? C.ship.maxX : b.x - RADIUS - 130;
  }

  function targets(world) {
    const b = world.boss;
    if (!b || b.entering || b.pause > 0 || b.dying) return [];
    return b.parts.filter(p => p.hp > 0 && p.phase === b.phase);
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
    const gained = W().reward(world, p.phase === 3 ? 34000 : p.phase === 2 ? 4000 : 5000);
    W().emit(world, 'explosion', { x: p.x, y: p.y, kind: p.phase === 3 ? 'part' : 'turret', gained });
    advance(world);
  }

  function advance(world) {
    const b = world.boss;
    if (b.parts.some(p => p.phase === b.phase && p.hp > 0)) return;
    W().compact(world.bullets, () => false);
    b.rings.length = 0;
    b.next = null;
    if (b.phase < 3) {
      b.phase++;
      b.t = 0;
      b.pause = 150;
      say(world, b.phase);
      W().emit(world, 'bossPhase', { phase: b.phase });
      if (world.bombs < C.bomb.max) SL.items.drop(world, 'bomb', 480, CY);
      SL.items.drop(world, 'weapon', 540, CY - 100);
    } else {
      b.dying = 1;
      world.ship.invulnerable = 1e6;
      world.enemies.length = 0;
      say(world, 'end');
      W().emit(world, 'bossDown', { x: b.x, y: b.y });
    }
  }

  // Parts take damage; the rest of the bell rings and sends the shot away.
  function hitBy(world, shot, cx, cy, w, h) {
    const b = world.boss;
    for (const p of targets(world)) {
      if (shot.hit.includes(p.id) || !W().overlap(cx, cy, w, h, p.x, p.y, p.w, p.h)) continue;
      shot.hit.push(p.id);
      hitPart(world, p, shot.damage, shot.x, shot.y);
      if (!shot.pierce) shot.dead = true;
      return;
    }
    if (Math.hypot(cx - b.x, cy - b.y) < RADIUS) {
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

  const turn = a => Math.atan2(Math.sin(a), Math.cos(a));

  // Is the point inside a ring, outside its gaps?
  function inRing(ring, x, y, margin) {
    const d = Math.hypot(x - ring.x, y - ring.y);
    if (Math.abs(d - ring.r) > RING.thick / 2 + margin) return false;
    const a = Math.atan2(y - ring.y, x - ring.x);
    return !ring.gaps.some(g => Math.abs(turn(a - g)) < ring.half);
  }

  function touches(world, x, y) {
    const b = world.boss;
    if (!b || b.dying) return null;
    if (Math.hypot(x - b.x, y - b.y) < RADIUS - 8) return 'boss';
    if (b.rings.some(ring => inRing(ring, x, y, 2))) return 'ring';
    return null;
  }

  function threatens(world, x, y, ahead) {
    const b = world.boss;
    if (Math.hypot(x - b.x, y - b.y) < RADIUS + 40) return true;
    return b.rings.some(ring => inRing({ x: ring.x, y: ring.y, r: ring.r + RING.speed * ahead, gaps: ring.gaps, half: ring.half }, x, y, 9));
  }

  // The way through is chosen near where the ship is, and shown before the ring leaves.
  function prepare(world, gaps) {
    const b = world.boss;
    const toShip = Math.atan2(world.ship.y - b.y, world.ship.x - b.x);
    // Towards the middle of the field, so that the gap is never out of reach. The bell is
    // to the right of the ship, so a larger angle lies higher up.
    const side = world.ship.y > CY ? 1 : -1;
    const first = toShip + side * (0.12 + world.rng() * 0.2);
    b.next = { t: 0, gaps: gaps > 1 ? [first, first - side * 0.7] : [first] };
    W().emit(world, 'telegraph', { x: b.x, y: b.y });
  }

  function toll(world) {
    const b = world.boss;
    for (const ring of b.rings) ring.r += RING.speed;
    W().compact(b.rings, ring => ring.r < C.width + 100);
    const every = b.phase === 1 ? 160 : b.phase === 2 ? 170 : 150;
    if (b.t % every === 40) prepare(world, b.phase === 1 ? 2 : 1);
    if (b.next && ++b.next.t >= RING.warn) {
      b.rings.push({ x: b.x, y: b.y, r: RADIUS, gaps: b.next.gaps, half: b.phase === 3 ? RING.gap * 1.25 : RING.gap });
      b.next = null;
      W().emit(world, 'toll', { x: b.x, y: b.y });
    }
  }

  function update(world) {
    const b = world.boss;
    for (const p of b.parts) if (p.flash > 0) p.flash--;
    if (b.dying) {
      b.dying++;
      b.rings.length = 0;
      if (b.dying % 8 === 0) {
        const k = b.dying / 8;
        W().emit(world, 'explosion', {
          x: b.x - 130 + (k * 89) % 260, y: b.y - 120 + (k * 131) % 240, kind: k % 3 ? 'turret' : 'part', gained: 0
        });
      }
      if (b.dying > 250) W().win(world);
      return;
    }
    b.clock++;
    if (b.entering) {
      b.x -= 1.8;
      if (b.x <= C.width - 190) {
        b.x = C.width - 190;
        b.entering = false;
        b.t = 0;
      }
      place(world);
      return;
    }
    if (b.pause > 0) {
      b.pause--;
      place(world);
      return;
    }
    b.t++;
    if (b.phase === 2) b.y = CY + Math.sin(b.t / 140) * 130;
    else if (b.phase === 3) {
      // Swings in a wide slow arc; the middle of the swing reaches furthest in.
      const k = b.t / 120;
      const x = C.width - 300 - Math.abs(Math.sin(k / 2)) * C.width * 0.26, y = CY + Math.sin(k) * 175;
      b.x += W().clamp(x - b.x, -2.6, 2.6);
      b.y += W().clamp(y - b.y, -2.6, 2.6);
    } else b.y += W().clamp(CY - b.y, -1.5, 1.5);
    place(world);
    toll(world);
    if (b.phase === 2 && b.t % 260 === 200) {
      for (const dy of [-200, 200]) {
        const y = W().clamp(CY + dy, C.play.top + 30, C.play.bottom - 30);
        if (Math.hypot(C.width - 40 - world.ship.x, y - world.ship.y) > 200) W().spawn(world, 'jelly', { x: C.width - 20, y });
      }
    }
    if ((b.phase === 3 && b.t % 200 === 130 || b.phase === 1 && b.t % 190 === 150) && world.ship.alive) {
      const jar = b.parts[5];
      for (let i = -2; i <= 2; i++) W().aim(world, jar.x - 30, jar.y, 2.8, i * 0.24);
      W().emit(world, 'enemyShot', { x: jar.x, y: jar.y });
    }
  }

  function info(world) {
    let hp = 0, max = 0;
    for (const p of world.boss.parts) {
      hp += p.hp;
      max += p.maxHp;
    }
    return { name: NAME, ratio: hp / max };
  }

  const tip = world => TIPS[world.boss.phase];
  const broken = world => Object.keys(world.level.broken).length;

  SL.hushbell = {
    NAME, SPEAKER: 'sill', RADIUS, RING, TIPS, LINES,
    start, update, targets, hitBy, bomb, contact, touches, threatens, info, broken, tip, inRing
  };
  SL.bosses = SL.bosses || {};
  SL.bosses.hushbell = SL.hushbell;
})(globalThis.SL || (globalThis.SL = {}));
