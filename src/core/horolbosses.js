// The bosses of Horol: the Abacus (mission 9) and Director Quill in the Great Clock
// (mission 10). Built like the bosses of Veyra.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const CY = (C.play.top + C.play.bottom) / 2;

  // Beads in a row, flying level.
  const row = (x, y, count, speed) => Array.from({ length: count }, (v, k) => [x - k * 30, y, -speed, 0]);

  // A column across the field with one way through, near the ship.
  function wall(world, x, speed, half) {
    const gap = W().clamp(world.ship.y + (world.rng() < 0.5 ? -100 : 100), C.play.top + 90, C.play.bottom - 90);
    const shots = [];
    for (let y = C.play.top + 20; y < C.play.bottom - 10; y += 48) {
      if (Math.abs(y - gap) > half) shots.push([x, y, -speed, 0]);
    }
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

  // ---- the Abacus ----
  // Phase 1: the three rails of beads. Phase 2: the two stamp arms, with walls of beads.
  // Phase 3: the account book, which only hurts while it lies open.
  SL.abacus = SL.makeBoss({
    id: 'abacus', name: 'THE ABACUS', radius: 105, speaker: 'quill', bare: 0.75,
    rewards: [3000, 6000, 44000],
    lines: {
      1: 'YOU HAVE ARRIVED FOUR MINUTES AHEAD OF SCHEDULE.',
      2: 'CORRECTION. YOUR REMAINING TIME HAS BEEN REDUCED.',
      3: 'THE BOOK IS NOT FOR VISITORS. CLOSE YOUR EYES.',
      end: 'I HAVE COUNTED WRONG. I WILL CORRECT IT.'
    },
    tips: {
      1: 'SHOOT THE THREE BEAD RAILS',
      2: 'BREAK BOTH STAMP ARMS - GO THROUGH THE GAP IN EACH WALL',
      3: 'HIT THE BOOK WHILE IT LIES OPEN'
    },
    parts: [['rail0', 96, 40, 30, 1], ['rail1', 96, 40, 30, 1], ['rail2', 96, 40, 30, 1],
      ['arm0', 64, 64, 60, 2], ['arm1', 64, 64, 60, 2], ['book', 84, 84, 200, 3]],
    place(b, p) {
      for (let i = 0; i < 3; i++) {
        p[i].x = b.x - 140;
        p[i].y = CY + (i - 1) * 175 + Math.sin(b.clock / 55 + i * 2) * 34;
      }
      for (let i = 0; i < 2; i++) {
        p[3 + i].x = b.x - 140;
        p[3 + i].y = CY + (i ? 1 : -1) * 150 + Math.sin(b.clock / 46 + i * 3) * 48;
      }
      p[5].x = b.x - 100;
      p[5].y = b.y;
      p[5].closed = b.phase === 3 && b.t % 280 >= 190;
    },
    attack(world, b, mark) {
      const ship = world.ship;
      if (b.phase === 1 && b.t % (b.bare ? 105 : 80) === 20) {
        const live = b.parts.filter(p => p.phase === 1 && p.hp > 0);
        if (!live.length) return;
        const p = live.reduce((a, o) => Math.abs(o.y - ship.y) < Math.abs(a.y - ship.y) ? o : a);
        mark(world, p.x - 56, p.y, row(p.x - 56, p.y, b.bare ? 3 : 4, b.bare ? 3 : 3.5));
      }
      if (b.phase === 2 && b.t % (b.bare ? 215 : 170) === 40) {
        const way = wall(world, b.x - 200, b.bare ? 2 : 2.3, b.bare ? 74 : 64);
        mark(world, b.x - 200, way.gap, way.shots);
      }
      if (b.phase === 3) {
        const p = b.parts[5];
        const turn = b.t % 280;
        if (turn === 195 || turn === 240 && !b.bare) mark(world, p.x - 40, p.y, fan(world, p.x - 40, p.y, 2.5, 0.19, 5));
        if (b.t % 140 === 70) mark(world, p.x - 46, ship.y, row(p.x - 46, W().clamp(ship.y, C.play.top + 24, C.play.bottom - 24), 3, 3.2));
        b.y += W().clamp(CY + Math.sin(b.t / 120) * 150 - b.y, -1.6, 1.6);
      } else b.y += W().clamp(CY - b.y, -1.5, 1.5);
    }
  });

  // ---- the Great Clock ----
  // Phase 1: the two hands. Phase 2: the two mainsprings. Phase 3: Quill's desk. A ring of
  // cogs runs round the machine and covers the parts for much of each round. The clockwork
  // in the arena stops the ring, and with it the whole of the machine's own attacks.
  const ROUND = 200, GAP = 120, REST = 600;
  function dial(world, b) {
    b.frozen = world.freeze > 0;
    // Under the ceiling in the second phase, on the floor in the others.
    const y = b.phase === 2 ? C.play.top + 70 : C.play.bottom - 70;
    const found = world.enemies.find(e => e.type === 'clockwork' && !e.dead);
    if (found) found.y = y;
    // It rests after each stop, or the machine would hardly ever get to strike.
    else W().spawn(world, 'clockwork', { x: C.width * 0.4, y, restFor: REST });
  }

  SL.greatclock = SL.makeBoss({
    id: 'greatclock', name: 'THE GREAT CLOCK', radius: 115, speaker: 'quill', bare: 0.75,
    rewards: [4000, 8000, 60000],
    lines: {
      1: 'SKYLARK. LINE SIX. YOU ARE LONG OVERDUE.',
      2: 'YOUR MOTHER WAS ALWAYS ON TIME, CAPTAIN. BE LIKE HER.',
      3: 'I HAVE TWELVE MINUTES LEFT. I HAVE CHECKED TWICE.',
      end: 'THE COUNT... STOPS AT... NOTHING AT ALL...'
    },
    tips: {
      1: 'SHOOT THE TWO HANDS - THE STOP CLOCK HOLDS THE WHEELS',
      2: 'SHOOT THE STOP CLOCK - THEN BREAK BOTH OPEN SPRINGS',
      3: 'HIT THE DESK WHERE QUILL SITS'
    },
    parts: [['hand0', 92, 40, 30, 1], ['hand1', 92, 40, 30, 1], ['spring0', 64, 64, 40, 2], ['spring1', 64, 64, 40, 2],
      ['desk', 72, 78, 140, 3]],
    arena: dial,
    place(b, p) {
      for (let i = 0; i < 2; i++) {
        p[i].x = b.x - 140;
        p[i].y = CY + (i ? 1 : -1) * (110 + Math.sin(b.clock / 90) * 70);
        p[2 + i].x = b.x - 140;
        p[2 + i].y = CY + (i ? 1 : -1) * 170 + Math.sin(b.clock / 60 + i * 3) * 40;
      }
      p[4].x = b.x - 140;
      p[4].y = CY + Math.sin(b.clock / 100) * 190;
      p.forEach((part, i) => {
        part.closed = !b.frozen && (b.t + i * 45) % ROUND >= GAP + (b.bare ? 25 : 0);
      });
    },
    attack(world, b, mark) {
      const ship = world.ship, running = !b.frozen;
      if (b.phase === 1 && running && b.t % (b.bare ? 110 : 85) === 30) {
        const hands = b.parts.filter(p => p.phase === 1 && p.hp > 0);
        if (!hands.length) return;
        const p = hands[Math.floor(b.t / 85) % hands.length];
        mark(world, p.x - 50, p.y, fan(world, p.x - 50, p.y, 2.5, 0.22, b.bare ? 2 : 3));
      }
      if (b.phase === 2 && running && b.t % (b.bare ? 220 : 175) === 40) {
        const way = wall(world, b.x - 210, b.bare ? 2 : 2.3, b.bare ? 76 : 66);
        mark(world, b.x - 210, way.gap, way.shots);
      }
      if (b.phase === 3) {
        const p = b.parts[4];
        // Quill is no machine: the desk throws whether or not the ring is held.
        if (b.t % (b.bare ? 130 : 100) === 20) mark(world, p.x - 40, p.y, fan(world, p.x - 40, p.y, 2.4, 0.2, b.bare ? 3 : 4));
        if (running && b.t % 240 === 150) {
          const y = W().clamp(ship.y, C.play.top + 24, C.play.bottom - 24);
          mark(world, b.x - 180, y, row(b.x - 180, y, 3, 3.4));
        }
      }
    }
  });
})(globalThis.SL || (globalThis.SL = {}));
