// The bosses of Cindra: the Great Crusher (mission 11) and Baron Grudd in the Walking
// Furnace (mission 12). The lava rises and sinks all through both fights.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const V = () => SL.lava;
  const CY = (C.play.top + C.play.bottom) / 2;
  const LOW = 60;

  // The lowest height the ship can be at.
  const floor = world => C.play.bottom - V().level(world, 1) - 26;
  const clampY = (world, y) => W().clamp(y, C.play.top + 24, floor(world));

  // Lumps in a row, flying level.
  const row = (x, y, count, speed) => Array.from({ length: count }, (v, k) => [x - k * 30, y, -speed, 0]);

  // A column over the open part of the field with one way through, near the ship. It takes
  // some seconds to arrive, so the way is kept above where the lava is going, too.
  function wall(world, x, speed, half) {
    const low = Math.min(floor(world), C.play.bottom - world.lava.floor.goal - 26);
    const gap = W().clamp(world.ship.y + (world.rng() < 0.5 ? -100 : 100), C.play.top + 90, low - 70);
    const shots = [];
    for (let y = C.play.top + 20; y < low + 10; y += 48) if (Math.abs(y - gap) > half) shots.push([x, y, -speed, 0]);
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

  // The tide of an arena: low for a time, then high, each change told as usual.
  function tide(cycle, high) {
    return (world, b) => {
      const t = b.clock % cycle;
      if (t === 30) V().surge(world, 1, LOW);
      if (t === cycle / 2) V().surge(world, 1, high);
    };
  }

  // ---- the Great Crusher ----
  // Phase 1: the two bucket wheels. Phase 2: the three steam pipes. Phase 3: the furnace,
  // which only hurts while its door stands open.
  SL.crusher = SL.makeBoss({
    id: 'crusher', name: 'THE GREAT CRUSHER', radius: 110, speaker: 'grudd', bare: 0.75,
    rewards: [3000, 6000, 46000],
    lines: {
      1: 'BEHOLD MY GREAT CRUSHER! YOU MAY GASP NOW.',
      2: 'MY WHEELS! DO YOU KNOW WHAT THOSE COST ME?',
      3: 'NOT MY FURNACE! NOBODY TOUCHES MY FIRE!',
      end: 'YOU DID NOT EVEN SAY IT WAS NICE...'
    },
    tips: {
      1: 'SHOOT THE TWO BUCKET WHEELS',
      2: 'BREAK ALL THREE STEAM PIPES',
      3: 'HIT THE FURNACE WHILE ITS DOOR STANDS OPEN'
    },
    parts: [['wheel0', 84, 84, 44, 1], ['wheel1', 84, 84, 44, 1], ['pipe0', 60, 48, 32, 2], ['pipe1', 60, 48, 32, 2], ['pipe2', 60, 48, 32, 2],
      ['furnace', 90, 90, 180, 3]],
    arena: tide(960, 190),
    place(b, p) {
      for (let i = 0; i < 2; i++) {
        p[i].x = b.x - 145;
        p[i].y = CY - 40 + (i ? 1 : -1) * 150 + Math.sin(b.clock / 55 + i * 3) * 34;
      }
      for (let i = 0; i < 3; i++) {
        p[2 + i].x = b.x - 140;
        p[2 + i].y = CY - 50 + (i - 1) * 150 + Math.sin(b.clock / 48 + i * 2) * 30;
      }
      p[5].x = b.x - 120;
      p[5].y = CY - 40 + Math.sin(b.clock / 90) * 130;
      p[5].closed = b.phase === 3 && b.t % 300 >= 200;
    },
    attack(world, b, mark) {
      const ship = world.ship;
      if (b.phase === 1 && b.t % (b.bare ? 110 : 85) === 20) {
        const live = b.parts.filter(p => p.phase === 1 && p.hp > 0);
        if (!live.length) return;
        const p = live[Math.floor(b.t / 85) % live.length];
        mark(world, p.x - 56, p.y, fan(world, p.x - 56, p.y, 2.5, 0.22, b.bare ? 2 : 3));
      }
      if (b.phase === 2 && b.t % (b.bare ? 220 : 180) === 40) {
        const way = wall(world, b.x - 200, b.bare ? 2 : 2.3, b.bare ? 76 : 66);
        mark(world, b.x - 200, way.gap, way.shots);
      }
      if (b.phase === 3) {
        const p = b.parts[5];
        if (b.t % (b.bare ? 130 : 105) === 20) mark(world, p.x - 50, p.y, fan(world, p.x - 50, p.y, 2.4, 0.2, b.bare ? 3 : 4));
        if (b.t % 220 === 150) {
          const y = clampY(world, ship.y);
          mark(world, b.x - 180, y, row(b.x - 180, y, 3, 3.3));
        }
      }
    }
  });

  // ---- the Walking Furnace ----
  // Phase 1: the two hammer arms. Phase 2: the grate low on its belly, which the lava hides
  // while it is high, and the chimney, which only blows its cap while the lava is high.
  // Phase 3: Grudd's chair, whose shutter opens to let the heat out when the lava is high.
  const HIGH = 230;
  SL.furnace = SL.makeBoss({
    id: 'furnace', name: 'THE WALKING FURNACE', radius: 118, speaker: 'grudd', bare: 0.75,
    rewards: [4000, 8000, 64000],
    lines: {
      1: 'MY FORGE, MY FIRE, MY FLOOR. AND MY LOVELY HAMMERS.',
      2: 'MY HAMMERS! FINE. FEEL THE HEAT OF MY CHIMNEY.',
      3: 'YOU MAY NOT LOOK AT MY CHAIR LIKE THAT!',
      end: 'IT WAS A GOOD FORGE. SOMEBODY SAY SO...'
    },
    tips: {
      1: 'SHOOT BOTH HAMMERS',
      2: 'LOW LAVA OPENS THE GRATE - HIGH LAVA OPENS THE CHIMNEY',
      3: 'HIT THE CHAIR WHILE THE LAVA STANDS HIGH'
    },
    parts: [['hammer0', 76, 66, 38, 1], ['hammer1', 76, 66, 38, 1], ['grate', 78, 56, 42, 2], ['chimney', 66, 66, 42, 2], ['chair', 82, 90, 112, 3]],
    arena: tide(720, HIGH),
    place(b, p) {
      for (let i = 0; i < 2; i++) {
        p[i].x = b.x - 170 - Math.max(0, Math.sin(b.clock / 40 + i * Math.PI)) * 46;
        p[i].y = CY - 60 + (i ? 1 : -1) * 150 + Math.sin(b.clock / 70 + i * 2) * 24;
      }
      p[2].x = b.x - 132;
      p[2].y = CY + 190;
      p[3].x = b.x - 110;
      p[3].y = CY - 225;
      p[4].x = b.x - 140;
      p[4].y = CY - 70 + Math.sin(b.clock / 80) * 60;
    },
    attack(world, b, mark) {
      const ship = world.ship;
      if (b.phase === 1 && b.t % (b.bare ? 140 : 110) === 30) {
        const hands = b.parts.filter(p => p.phase === 1 && p.hp > 0);
        if (!hands.length) return;
        const p = hands[Math.floor(b.t / 110) % hands.length];
        mark(world, p.x - 46, p.y, fan(world, p.x - 46, p.y, 2.5, 0.22, b.bare ? 2 : 3));
      }
      if (b.phase === 2 && b.t % (b.bare ? 230 : 190) === 40) {
        const way = wall(world, b.x - 210, b.bare ? 2 : 2.3, b.bare ? 78 : 68);
        mark(world, b.x - 210, way.gap, way.shots);
      }
      if (b.phase === 3) {
        const p = b.parts[4];
        if (b.t % (b.bare ? 160 : 132) === 20) mark(world, p.x - 44, p.y, fan(world, p.x - 44, p.y, 2.3, 0.2, 3));
        if (b.t % 320 === 150) {
          const y = clampY(world, ship.y);
          mark(world, b.x - 180, y, row(b.x - 180, y, 3, 3.4));
        }
      }
    }
  });

  // Which parts of the furnace the lava has opened. The boss is placed without a world, so
  // its update is wrapped to set this each step.
  const update = SL.furnace.update;
  SL.furnace.update = function (world) {
    const b = world.boss, h = V().level(world, 1);
    const high = h > 180, grate = b.parts[2];
    grate.closed = C.play.bottom - h < grate.y + grate.h / 2;
    b.parts[3].closed = !high;
    b.parts[4].closed = !high;
    update(world);
  };
})(globalThis.SL || (globalThis.SL = {}));
