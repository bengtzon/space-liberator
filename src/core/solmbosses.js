// The bosses of Solm: the Tally Tower (mission 7) and Proprietor Vesk under the Gilded
// Parasol (mission 8). Built like the bosses of Veyra, with shade in the arena.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const S = () => SL.sun;
  const CY = (C.play.top + C.play.bottom) / 2;
  const clampY = y => W().clamp(y, C.play.top + 24, C.play.bottom - 24);
  const live = (b, phase) => b.parts.filter(p => p.phase === phase && p.hp > 0);

  // Two cloths that drift to and fro, one high and one low: the places to cool down.
  function cloths(world) {
    const sway = Math.sin(world.time / 260);
    S().hold(world, 'arena0', { kind: 'awning', x: 250 + sway * 110, y: CY - 190, w: 180, h: 140 });
    S().hold(world, 'arena1', { kind: 'awning', x: 290 - sway * 130, y: CY + 70, w: 180, h: C.play.bottom - CY - 70 });
  }

  // A beam from a part of the boss, aimed at the ship, marked well before it is lit.
  const ray = (world, p, warn) => S().beam(world, { x: p.x, y: p.y, part: p.id, track: true, warn });

  // A fan from (x, y) towards the ship, with room to stand in next to it.
  function fan(world, x, y, speed, spread, side, hole) {
    const to = Math.atan2(world.ship.y - y, world.ship.x - x) + (world.rng() < 0.5 ? spread : -spread) * 1.4;
    const shots = [];
    for (let i = -side; i <= side; i++) {
      if (Math.abs(i) <= hole) continue;
      const a = to + i * spread;
      shots.push([x, y, Math.cos(a) * speed, Math.sin(a) * speed]);
    }
    return shots;
  }

  // A column of coins across the field with one way through, near the ship.
  function wall(world, x, speed, half) {
    const gap = W().clamp(world.ship.y + (world.rng() < 0.5 ? -100 : 100), C.play.top + 90, C.play.bottom - 90);
    const shots = [];
    for (let y = C.play.top + 20; y < C.play.bottom - 10; y += 48) {
      if (Math.abs(y - gap) > half) shots.push([x, y, -speed, 0]);
    }
    return { gap, shots };
  }

  // ---- the Tally Tower ----
  // Phase 1: its three mirrors burn. Phase 2: two chutes pour walls of coins. Phase 3: the
  // dial opens and shuts, and only hurts when open.
  SL.tally = SL.makeBoss({
    id: 'tally', name: 'THE TALLY TOWER', radius: 100, speaker: 'vesk', bare: 0.75,
    rewards: [3000, 6000, 42000],
    lines: {
      1: 'WELCOME! YOU ARE NUMBER NINE THOUSAND AND SIX.',
      2: 'YOU MUST PAY A LATE FEE. ALL OF IT, NOW.',
      3: 'DO NOT TOUCH THE CLOCK FACE. IT EARNS ME MY MONEY.',
      end: 'CLOSED! THE OFFICE IS CLOSED! NO REFUNDS!'
    },
    tips: {
      1: 'SHOOT THE THREE MIRRORS - HIDE FROM THEIR BEAMS IN SHADE',
      2: 'BREAK BOTH COIN CHUTES - GO THROUGH THE GAP IN EACH WALL',
      3: 'HIT THE CLOCK FACE WHEN IT STANDS OPEN'
    },
    parts: [['mirror0', 48, 48, 26, 1], ['mirror1', 48, 48, 26, 1], ['mirror2', 48, 48, 26, 1],
      ['chute0', 64, 56, 58, 2], ['chute1', 64, 56, 58, 2], ['dial', 84, 84, 200, 3]],
    arena: cloths,
    place(b, p) {
      for (let i = 0; i < 3; i++) {
        p[i].x = b.x - 130 - (i === 1 ? 70 : 0);
        p[i].y = CY + (i - 1) * 190 + Math.sin(b.clock / 60 + i * 2) * 30;
      }
      for (let i = 0; i < 2; i++) {
        p[3 + i].x = b.x - 130;
        p[3 + i].y = CY + (i ? 1 : -1) * 130 + Math.sin(b.clock / 50 + i * 3) * 50;
      }
      p[5].x = b.x - 90;
      p[5].y = b.y;
      p[5].closed = b.phase === 3 && b.t % 260 >= 170;
    },
    attack(world, b, mark) {
      if (b.phase === 1) {
        const mirrors = live(b, 1);
        if (!mirrors.length) return;
        const p = mirrors[Math.floor(b.t / 150) % mirrors.length];
        if (b.t % 150 === 30) ray(world, p, b.bare ? 120 : 100);
        if (b.t % 150 === 110) mark(world, p.x - 24, p.y, fan(world, p.x - 24, p.y, 2.4, 0.28, b.bare ? 1 : 2, -1));
      }
      if (b.phase === 2 && b.t % (b.bare ? 210 : 165) === 40) {
        const way = wall(world, b.x - 190, b.bare ? 2 : 2.3, b.bare ? 74 : 64);
        mark(world, b.x - 190, way.gap, way.shots);
      }
      if (b.phase === 3) {
        const p = b.parts[5];
        const turn = b.t % 260;
        if (turn === 180 || turn === 226 && !b.bare) mark(world, p.x - 40, p.y, fan(world, p.x - 40, p.y, 2.5, 0.19, 5, 1));
        if (b.t % 390 === 60) ray(world, p, 110);
        b.y += W().clamp(CY + Math.sin(b.t / 120) * 150 - b.y, -1.6, 1.6);
      } else b.y += W().clamp(CY - b.y, -1.5, 1.5);
    }
  });

  // ---- the Gilded Parasol ----
  // Phase 1: the four spokes of the parasol. Phase 2: two sun glasses, and two mirrors that
  // can be turned on them. Phase 3: Vesk's own chair.
  function mirrors(world, b) {
    if (b.phase < 2 || world.enemies.some(e => e.type === 'turnmirror' && !e.dead)) return;
    for (const side of [1, -1]) {
      // The upper one stands clear of the boss's name plate.
      W().spawn(world, 'turnmirror', { x: C.width * (side > 0 ? 0.46 : 0.27), y: side > 0 ? C.play.bottom - 40 : C.play.top + 40, side, tame: true });
    }
  }

  SL.parasol = SL.makeBoss({
    // A turned mirror bites a third as hard here, or it would do the whole fight.
    id: 'parasol', name: 'THE GILDED PARASOL', radius: 105, speaker: 'vesk', bare: 0.72, sunShare: 1 / 3,
    rewards: [3000, 7000, 48000],
    lines: {
      1: 'PLEASE, SIT. THE CHAIR IS EXTRA. SO IS SITTING.',
      2: 'MY LOVELY GLASSES! THE CROWN LENT ME THOSE.',
      3: 'KEST, DEAR BOY. COME BACK TO WORK. I WILL PAY YOU WELL.',
      end: 'NAME A PRICE! ANY PRICE! SOMEBODY!'
    },
    tips: {
      1: 'SHOOT THE FOUR SPOKES - SLIP OUT OF THE MARKED SHOTS',
      2: 'SHOOT A MIRROR - ITS BEAM BURNS THE TWO SUN GLASSES',
      3: 'HIT THE CHAIR - THE TURNED MIRRORS BURN IT TOO'
    },
    parts: [['spoke0', 44, 44, 26, 1], ['spoke1', 44, 44, 26, 1], ['spoke2', 44, 44, 26, 1], ['spoke3', 44, 44, 26, 1],
      ['glass0', 60, 60, 80, 2], ['glass1', 60, 60, 80, 2], ['chair', 68, 76, 230, 3]],
    arena(world, b) {
      cloths(world);
      mirrors(world, b);
    },
    place(b, p) {
      for (let i = 0; i < 4; i++) {
        const a = Math.PI * (0.62 + i * 0.25) + Math.sin(b.clock / 90) * 0.12;
        p[i].x = b.x + Math.cos(a) * 190;
        p[i].y = CY + Math.sin(a) * 250;
      }
      for (let i = 0; i < 2; i++) {
        p[4 + i].x = b.x - 140;
        p[4 + i].y = CY + (i ? 1 : -1) * 150 + Math.sin(b.clock / 70 + i * 3) * 60;
      }
      p[6].x = b.x - 120;
      p[6].y = CY + Math.sin(b.clock / 90) * 190;
    },
    attack(world, b, mark) {
      if (b.phase === 1 && b.t % (b.bare ? 120 : 85) === 30) {
        const spokes = live(b, 1);
        if (!spokes.length) return;
        const p = spokes[Math.floor(b.t / 85) % spokes.length];
        mark(world, p.x - 20, p.y, fan(world, p.x - 20, p.y, 2.6, 0.24, b.bare ? 1 : 2, -1));
      }
      if (b.phase === 2) {
        const glasses = live(b, 2);
        if (glasses.length && b.t % (b.bare ? 220 : 170) === 40) ray(world, glasses[Math.floor(b.t / 170) % glasses.length], 110);
        if (b.t % 240 === 180) {
          const way = wall(world, b.x - 200, 2.1, b.bare ? 82 : 68);
          mark(world, b.x - 200, way.gap, way.shots);
        }
      }
      if (b.phase === 3) {
        const p = b.parts[6];
        if (b.t % (b.bare ? 190 : 140) === 50) mark(world, p.x - 40, p.y, fan(world, p.x - 40, p.y, 2.4, 0.2, b.bare ? 4 : 5, 1));
        if (b.t % 330 === 200) ray(world, p, 110);
        if (b.t % 420 === 320) {
          const y = clampY(world.ship.y);
          mark(world, b.x - 190, y, [0, 1, 2].map(k => [b.x - 190 + k * 30, y, -3.4, 0]));
        }
      }
      b.y += W().clamp(CY - b.y, -1.5, 1.5);
    }
  });
})(globalThis.SL || (globalThis.SL = {}));
