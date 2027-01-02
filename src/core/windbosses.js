// The bosses of Windfall: the Collection Engine (mission 13) and Chairman Bellows in his
// airship, the Landlord (mission 14). The wind of both fights follows a breath that is told
// in advance, and a valve low on the machine turns it round for a while. Turned wind blows
// the boss's own shots back at it. Both fights can be won without ever touching the valve.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const CY = (C.play.top + C.play.bottom) / 2;
  // How long the valve holds the wind turned, and the shots it takes.
  const VALVE = Object.freeze({ turned: 330, hits: 3, boost: 1.5 });
  const FILL = 100;

  const clampY = y => W().clamp(y, C.play.top + 24, C.play.bottom - 24);
  const row = (x, y, count, speed) => Array.from({ length: count }, (v, k) => [x - k * 30, y, -speed, 0]);

  // A column with one way through, near the ship.
  function wall(world, x, speed, half) {
    const gap = W().clamp(world.ship.y + (world.rng() < 0.5 ? -110 : 110), C.play.top + 90, C.play.bottom - 100);
    const shots = [];
    for (let y = C.play.top + 20; y < C.play.bottom - 10; y += 48) if (Math.abs(y - gap) > half) shots.push([x, y, -speed, 0]);
    return { gap, shots };
  }

  // A fan from (x, y) towards the ship, with a hole to one side of it.
  function fan(world, x, y, speed, spread, side) {
    const to = Math.atan2(world.ship.y - y, world.ship.x - x) + (world.rng() < 0.5 ? spread : -spread) * 1.4;
    const shots = [];
    for (let i = -side; i <= side; i++) {
      if (Math.abs(i) <= 1) continue;
      const a = to + i * spread;
      shots.push([x, y, Math.cos(a) * speed, Math.sin(a) * speed]);
    }
    return shots;
  }

  SL.enemies.types.valve = {
    w: 52, h: 52, hp: 1, points: 0, harmless: true, sturdy: true, drifts: true, heavy: true,
    struck(world) {
      const b = world.boss;
      if (!b || b.turned > 0 || b.entering) return;
      b.valveHits = (b.valveHits || 0) + 1;
      if (b.valveHits < VALVE.hits) return;
      b.valveHits = 0;
      b.turned = VALVE.turned;
      // Also while the way back is being told: that telling starts over.
      if (b.breath || b.filling || b.hush > 0) b.hush = FILL;
      W().emit(world, 'reverse', { x: b.x - 220, y: C.play.bottom - 50 });
    },
    update(world, e) {
      if (!world.boss) e.gone = true;
    }
  };

  // The breath: a list of [steps, direction]; 0 is rest, and before every gust the last
  // FILL steps of the rest are the warning. Direction 1 draws towards the boss.
  function breathe(parts) {
    const cycle = parts.reduce((n, p) => n + p[0], 0);
    return (world, b) => {
      let valve = world.enemies.find(e => e.type === 'valve' && !e.dead);
      if (!valve) valve = W().spawn(world, 'valve', { x: C.width + 200, y: C.play.bottom - 46 });
      valve.x = b.x - 235;
      // A wind that is turned, or turns back, is told anew: a still moment with the new
      // way marked. The breath waits meanwhile.
      const hushed = b.hush > 0;
      if (hushed) b.hush--;
      else {
        // The breath has a clock of its own, which starts when the boss is in place.
        if (!b.entering) b.air = (b.air || 0) + 1;
        if (b.turned > 0 && --b.turned === 0 && (b.breath || b.filling)) b.hush = FILL;
      }
      let t = (b.air || 0) % cycle, i = 0;
      while (t >= parts[i][0]) t -= parts[i++][0];
      const [steps, dir] = parts[i];
      const next = parts[(i + 1) % parts.length][1];
      const filling = !dir && !!next && t >= steps - FILL && !b.entering;
      const sign = b.turned > 0 ? -1 : 1;
      if (filling && !b.filling) W().emit(world, 'intake', { x: b.x - 120, y: b.y, dx: next * sign });
      if (dir && !b.breath && !(b.hush > 0)) W().emit(world, 'gust', { x: b.x - 120, y: b.y, dx: dir * sign });
      b.filling = filling;
      b.coming = filling ? next * sign : 0;
      b.left = filling ? steps - t : 0;
      if (b.hush > 0) {
        b.coming = (dir || next) * sign;
        b.left = b.hush;
        b.breath = null;
        return;
      }
      b.breath = dir ? { x: dir * sign * SL.wind.WIND.push * 0.85, turns: b.turned > 0 && dir * sign > 0 } : null;
    };
  }

  const boost = world => (world.boss && world.boss.turned > 0 ? VALVE.boost : 1);

  // ---- the Collection Engine ----
  // Phase 1: two suction horns. Phase 2: three air tanks. Phase 3: the cash drum, which only
  // hurts while its lid stands open, or while the wind is turned.
  SL.collector = SL.makeBoss({
    id: 'collector', name: 'THE COLLECTION ENGINE', radius: 112, speaker: 'bellows', bare: 0.75, boost,
    rewards: [3000, 6000, 48000],
    lines: {
      1: 'YOUR BILL, FRIEND! I BROUGHT THE COLLECTION ENGINE.',
      2: 'MY HORNS! THAT GOES ON THE BILL.',
      3: 'NOT THE CASH DRUM! THAT IS MY SAVINGS!',
      end: 'AND WHO... WILL PAY FOR THE REPAIRS?'
    },
    tips: {
      1: 'SHOOT THE TWO SUCTION HORNS - THE LOW VALVE TURNS THE WIND',
      2: 'BREAK ALL THREE AIR TANKS - TURNED WIND SENDS SHOTS BACK',
      3: 'HIT THE CASH DRUM WHILE ITS LID IS OPEN'
    },
    parts: [['horn0', 84, 70, 46, 1], ['horn1', 84, 70, 46, 1], ['tank0', 60, 60, 34, 2], ['tank1', 60, 60, 34, 2], ['tank2', 60, 60, 34, 2],
      ['drum', 92, 92, 190, 3]],
    arena: breathe([[320, 0], [200, -1], [300, 0], [180, 1]]),
    place(b, p) {
      for (let i = 0; i < 2; i++) {
        p[i].x = b.x - 150;
        p[i].y = CY - 40 + (i ? 1 : -1) * 150 + Math.sin(b.clock / 55 + i * 3) * 30;
      }
      for (let i = 0; i < 3; i++) {
        p[2 + i].x = b.x - 140;
        p[2 + i].y = CY - 40 + (i - 1) * 145 + Math.sin(b.clock / 48 + i * 2) * 26;
      }
      p[5].x = b.x - 125;
      p[5].y = CY - 40 + Math.sin(b.clock / 90) * 130;
      p[5].closed = b.phase === 3 && b.t % 320 >= 200 && !(b.turned > 0);
    },
    attack(world, b, mark) {
      const ship = world.ship;
      if (b.phase === 1 && b.t % (b.bare ? 115 : 90) === 20) {
        const live = b.parts.filter(p => p.phase === 1 && p.hp > 0);
        if (!live.length) return;
        const p = live[Math.floor(b.t / 90) % live.length];
        mark(world, p.x - 56, p.y, fan(world, p.x - 56, p.y, 2.5, 0.22, b.bare ? 2 : 3));
      }
      if (b.phase === 2 && b.t % (b.bare ? 220 : 185) === 40) {
        const way = wall(world, b.x - 200, b.bare ? 2 : 2.3, b.bare ? 78 : 68);
        mark(world, b.x - 200, way.gap, way.shots);
      }
      if (b.phase === 3) {
        const p = b.parts[5];
        if (b.t % (b.bare ? 135 : 108) === 20) mark(world, p.x - 52, p.y, fan(world, p.x - 52, p.y, 2.4, 0.2, b.bare ? 3 : 4));
        if (b.t % 230 === 150) {
          const y = clampY(ship.y);
          mark(world, b.x - 180, y, row(b.x - 180, y, 3, 3.3));
        }
      }
    }
  });

  // ---- the Landlord ----
  // Phase 1: the two propeller guns. Phase 2: the two air tanks on the great bellows.
  // Phase 3: the Chairman's office. Shutters open and close in turn; turned wind forces
  // them open at once.
  const shut = (b, period, open) => !(b.turned > 0) && b.t % period >= open;
  SL.landlord = SL.makeBoss({
    id: 'landlord', name: 'THE LANDLORD', radius: 120, speaker: 'bellows', bare: 0.75, boost,
    rewards: [4000, 8000, 68000],
    lines: {
      1: 'WELCOME ABOARD. EVERY BREATH HERE... COSTS DOUBLE.',
      2: 'MY LOVELY PROPELLERS! I WAS SO GENEROUS TO YOU.',
      3: 'NOT MY OFFICE! THE BILLS ARE IN THERE!',
      end: 'TAKE THE AIR THEN... IT WAS NEVER... MINE.'
    },
    tips: {
      1: 'SHOOT THE TWO PROPELLER GUNS',
      2: 'BREAK BOTH AIR TANKS - THE LOW VALVE OPENS THEM AT ONCE',
      3: 'HIT THE OFFICE WHILE ITS SHUTTER IS OPEN'
    },
    parts: [['gun0', 80, 64, 50, 1], ['gun1', 80, 64, 50, 1], ['air0', 66, 80, 60, 2], ['air1', 66, 80, 60, 2], ['office', 90, 84, 200, 3]],
    arena: breathe([[200, 0], [170, 1], [180, 0], [200, -1]]),
    place(b, p) {
      for (let i = 0; i < 2; i++) {
        p[i].x = b.x - 165;
        p[i].y = CY - 30 + (i ? 1 : -1) * 165 + Math.sin(b.clock / 60 + i * 2) * 28;
        p[2 + i].x = b.x - 140;
        p[2 + i].y = CY - 40 + (i ? 1 : -1) * 105 + Math.sin(b.clock / 50 + i * 3) * 24;
        p[2 + i].closed = b.phase === 2 && shut(b, 300, 210);
      }
      p[4].x = b.x - 145;
      p[4].y = CY - 60 + Math.sin(b.clock / 85) * 140;
      p[4].closed = b.phase === 3 && shut(b, 320, 190);
    },
    attack(world, b, mark) {
      const ship = world.ship;
      if (b.phase === 1 && b.t % (b.bare ? 120 : 92) === 30) {
        const guns = b.parts.filter(p => p.phase === 1 && p.hp > 0);
        if (!guns.length) return;
        const p = guns[Math.floor(b.t / 92) % guns.length];
        mark(world, p.x - 46, p.y, fan(world, p.x - 46, p.y, 2.5, 0.22, b.bare ? 2 : 3));
      }
      if (b.phase === 2 && b.t % (b.bare ? 230 : 190) === 40) {
        const way = wall(world, b.x - 210, b.bare ? 2 : 2.2, b.bare ? 80 : 70);
        mark(world, b.x - 210, way.gap, way.shots);
      }
      if (b.phase === 3) {
        const p = b.parts[4];
        if (b.t % (b.bare ? 160 : 130) === 20) mark(world, p.x - 48, p.y, fan(world, p.x - 48, p.y, 2.3, 0.2, b.bare ? 3 : 4));
        if (b.t % 300 === 150) {
          const y = clampY(ship.y);
          mark(world, b.x - 180, y, row(b.x - 180, y, 3, 3.4));
        }
      }
    }
  });

  SL.windbosses = { VALVE };
})(globalThis.SL || (globalThis.SL = {}));
