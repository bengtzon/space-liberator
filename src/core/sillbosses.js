// The last two bosses of Veyra: the Rootheart (mission 5) and Matron Sill in the Iron
// Organ (mission 6). Both are a body with parts that are shot off phase by phase, and
// everything they throw is bullets that are announced by marks on the field.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const CY = (C.play.top + C.play.bottom) / 2;
  const WARN = 60;

  // def: { id, name, lines, tips, radius, rewards, parts, place, attack }.
  // def may also name a `speaker` and have `arena(world, b)`, run every step of the fight.
  function makeBoss(def) {
    const speaker = def.speaker || 'sill';
    function say(world, key) {
      world.boss.taunt = { text: def.lines[key], until: world.time + 210 };
      W().emit(world, 'speech', { who: speaker, text: def.lines[key] });
    }

    function place(world) {
      const b = world.boss;
      def.place(b, b.parts);
      b.limit = b.x - def.radius - 150;
    }

    const targets = world => {
      const b = world.boss;
      if (!b || b.entering || b.pause > 0 || b.dying) return [];
      return b.parts.filter(p => p.hp > 0 && p.phase === b.phase && !p.closed);
    };

    function advance(world) {
      const b = world.boss;
      if (b.parts.some(p => p.phase === b.phase && p.hp > 0)) return;
      W().compact(world.bullets, () => false);
      if (world.beams) world.beams.length = 0;
      b.marks.length = 0;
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
        world.wind = world.current = 0;
        world.hazards = null;
        say(world, 'end');
        W().emit(world, 'bossDown', { x: b.x, y: b.y });
      }
    }

    function hitPart(world, p, amount, x, y) {
      // Some bosses take more while the fight has been turned against them.
      p.hp -= amount * (def.boost ? def.boost(world) : 1);
      p.flash = 5;
      if (p.hp > 0) {
        W().emit(world, 'hit', { x, y, kind: 'boss' });
        return;
      }
      p.hp = 0;
      world.level.broken[p.id] = true;
      const gained = W().reward(world, def.rewards[p.phase - 1]);
      W().emit(world, 'explosion', { x: p.x, y: p.y, kind: p.phase === 3 ? 'part' : 'turret', gained });
      advance(world);
    }

    function start(world, phase) {
      const gone = world.level.broken = world.level.broken || {};
      // Some bosses go easier on a ship that has nothing but its basic gun.
      // `evenly` gives every ship that same mild fight, so that a weapon can only help.
      const bare = !!def.bare && (!!def.evenly || !world.weapon);
      const parts = def.parts.map(([id, w, h, full, owner]) => {
        const hp = bare ? Math.ceil(full * def.bare) : full;
        return { id, x: C.width + 300, y: CY, w, h, hp: gone[id] ? 0 : hp, maxHp: hp, flash: 0, phase: owner };
      });
      world.boss = {
        impl: def.id, bare, phase: phase || 1, t: 0, clock: 0, pause: 0, dying: 0, entering: true,
        x: C.width + 220, y: CY, limit: C.width, taunt: null, marks: [], parts
      };
      place(world);
      say(world, world.boss.phase);
      W().emit(world, 'bossStart', { phase: world.boss.phase });
      advance(world);
    }

    function update(world) {
      const b = world.boss;
      for (const p of b.parts) if (p.flash > 0) p.flash--;
      // Places are reckoned from a clock that never starts over, so nothing jumps when a
      // new phase sets b.t back for the attacks.
      if (!b.dying) b.clock++;
      // The shade of an arena is there for the whole fight, also while the boss enters.
      if (def.arena && !b.dying) def.arena(world, b);
      if (b.dying) {
        b.dying++;
        if (b.dying % 8 === 0) {
          const k = b.dying / 8;
          W().emit(world, 'explosion', {
            x: b.x - 130 + (k * 89) % 260, y: b.y - 150 + (k * 131) % 300, kind: k % 3 ? 'turret' : 'part', gained: 0
          });
        }
        if (b.dying > 250) W().win(world);
        return;
      }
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
      place(world);
      // Marks count down to the shot they announce.
      for (const m of b.marks) {
        if (++m.t !== WARN) continue;
        for (const s of m.shots) W().addBullet(world, s[0], s[1], s[2], s[3]);
        W().emit(world, 'enemyShot', { x: m.x, y: m.y });
      }
      W().compact(b.marks, m => m.t < WARN);
      if (world.ship.alive) def.attack(world, b, mark);
    }

    // Announces a volley at (x, y). shots: [x, y, vx, vy].
    function mark(world, x, y, shots) {
      world.boss.marks.push({ x, y, t: 0, shots });
      W().emit(world, 'telegraph', { x, y });
    }

    function hitBy(world, shot, cx, cy, w, h) {
      const b = world.boss;
      for (const p of targets(world)) {
        if (shot.hit.includes(p.id) || !W().overlap(cx, cy, w, h, p.x, p.y, p.w, p.h)) continue;
        shot.hit.push(p.id);
        hitPart(world, p, shot.damage, shot.x, shot.y);
        if (!shot.pierce) shot.dead = true;
        return;
      }
      if (Math.hypot(cx - b.x, cy - b.y) < def.radius) {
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

    const touches = (world, x, y) => {
      const b = world.boss;
      return b && !b.dying && Math.hypot(x - b.x, y - b.y) < def.radius - 8 ? 'boss' : null;
    };
    const threatens = (world, x, y) => Math.hypot(x - world.boss.x, y - world.boss.y) < def.radius + 40;

    function info(world) {
      let hp = 0, max = 0;
      for (const p of world.boss.parts) {
        hp += p.hp;
        max += p.maxHp;
      }
      return { name: def.name, ratio: hp / max };
    }

    const boss = {
      NAME: def.name, SPEAKER: speaker, LINES: def.lines, TIPS: def.tips, RADIUS: def.radius, WARN,
      // A turned sunbeam on one of the parts.
      burn: (world, p, amount) => hitPart(world, p, amount * (def.sunShare || 1), p.x, p.y),
      start, update, targets, hitBy, bomb, contact, touches, threatens, info,
      tip: world => def.tips[world.boss.phase],
      broken: world => Object.keys(world.level.broken).length
    };
    SL.bosses = SL.bosses || {};
    SL.bosses[def.id] = boss;
    return boss;
  }

  SL.makeBoss = makeBoss;

  const clampY = y => W().clamp(y, C.play.top + 24, C.play.bottom - 24);

  // ---- the Rootheart ----
  // Phase 1: four buds on long roots throw thorns in rows. Phase 2: three spore sacs,
  // while the water pushes. Phase 3: the heart opens and closes, and only hurts when open.
  SL.rootheart = makeBoss({
    id: 'rootheart', name: 'THE ROOTHEART', radius: 100,
    rewards: [3000, 5000, 34000],
    lines: {
      1: 'MIND THE FLOWERS, DEAR. THEY TOOK YEARS.',
      2: 'PRUNING IS MY WORK. NOT YOURS.',
      3: 'THAT ROOT CARRIES ALL THE SONGS. LEAVE IT.',
      end: 'THE VAULT... YOU MUST NOT WAKE THE VAULT...'
    },
    tips: {
      1: 'SHOOT THE FOUR BUDS - STEP OUT OF THE MARKED ROWS',
      2: 'BURST THE THREE SPORE SACS',
      3: 'HIT THE HEART WHEN IT OPENS'
    },
    parts: [['bud0', 48, 48, 26, 1], ['bud1', 48, 48, 26, 1], ['bud2', 48, 48, 26, 1], ['bud3', 48, 48, 26, 1],
      ['sac0', 56, 56, 40, 2], ['sac1', 56, 56, 40, 2], ['sac2', 56, 56, 40, 2], ['heart', 80, 84, 190, 3]],
    place(b, p) {
      const reach = [-230, -90, 90, 230];
      for (let i = 0; i < 4; i++) {
        p[i].x = b.x - 190 - (i % 2 ? 0 : 60) + Math.sin(b.clock / 50 + i * 2) * 14;
        p[i].y = CY + reach[i] + Math.sin(b.clock / 70 + i) * 24;
      }
      for (let i = 0; i < 3; i++) {
        p[4 + i].x = b.x - 140 - (i === 1 ? 80 : 0);
        p[4 + i].y = CY + (i - 1) * 180 + Math.sin(b.clock / 60 + i * 2) * 50;
      }
      p[7].x = b.x - 80;
      p[7].y = b.y;
      p[7].closed = b.phase === 3 && b.t % 240 >= 150;
    },
    attack(world, b, mark) {
      const ship = world.ship;
      if (b.phase === 1 && b.t % 80 === 20) {
        const live = b.parts.filter(p => p.phase === 1 && p.hp > 0);
        if (!live.length) return;
        const p = live[Math.floor(b.t / 80) % live.length];
        const y = clampY(ship.y);
        mark(world, p.x, y, [0, 1, 2, 3, 4].map(k => [p.x - 20 + k * 26, y, -3.6, 0]));
      }
      if (b.phase === 2) {
        if (b.t % 130 === 30) {
          const live = b.parts.filter(p => p.phase === 2 && p.hp > 0);
          const p = live[Math.floor(b.t / 130) % live.length];
          const turn = world.rng() * 6;
          mark(world, p.x, p.y, Array.from({ length: 8 }, (v, i) => {
            const a = i / 8 * Math.PI * 2 + turn;
            return [p.x, p.y, Math.cos(a) * 2, Math.sin(a) * 2];
          }));
        }
        if (b.t % 420 === 200) SL.hazards.current(world, 0, ship.y > CY ? -1.2 : 1.2, 2.5);
      }
      if (b.phase === 3) {
        // Closed, it throws a wide fan with a gap where the ship is not quite.
        if (b.t % 240 === 130 || b.t % 240 === 180) {
          const x = b.x - 120, y = b.y;
          const to = Math.atan2(ship.y - y, ship.x - x) + (world.rng() < 0.5 ? 0.28 : -0.28);
          const shots = [];
          for (let i = -5; i <= 5; i++) {
            if (Math.abs(i) <= 1) continue;
            const a = to + i * 0.19;
            shots.push([x, y, Math.cos(a) * 2.6, Math.sin(a) * 2.6]);
          }
          mark(world, x, y, shots);
        }
        b.y += W().clamp(CY + Math.sin(b.t / 110) * 140 - b.y, -1.6, 1.6);
      } else b.y += W().clamp(CY - b.y, -1.5, 1.5);
    }
  });

  // ---- the Iron Organ ----
  // Phase 1: five pipes blow notes along their rows, two at a time. Phase 2: two great
  // bellows send walls of notes with a way through. Phase 3: Matron Sill's pulpit.
  const BEAT = 48;
  SL.organ = makeBoss({
    id: 'organ', name: 'THE IRON ORGAN', radius: 110, bare: 0.72, evenly: true,
    rewards: [3000, 6000, 40000],
    lines: {
      1: 'SIT DOWN, DEAR. THE RECITAL IS MINE.',
      2: 'I HELD EVERY VOICE SAFE. SAFE AND SILENT.',
      3: 'IF THEY SING, THE CROWN WILL HEAR THEM!',
      end: 'I KEPT ONE... JUST ONE... TAKE CARE OF HER.'
    },
    tips: {
      1: 'SHOOT THE FIVE PIPES - STAY OUT OF THE MARKED ROWS',
      2: 'BREAK BOTH BELLOWS - GO THROUGH THE GAP IN EACH WALL',
      3: 'HIT THE PULPIT WHERE MATRON SILL STANDS'
    },
    parts: [['pipe0', 56, 40, 22, 1], ['pipe1', 56, 40, 22, 1], ['pipe2', 56, 40, 22, 1], ['pipe3', 56, 40, 22, 1],
      ['pipe4', 56, 40, 22, 1], ['lung0', 70, 60, 60, 2], ['lung1', 70, 60, 60, 2], ['pulpit', 64, 72, 210, 3]],
    place(b, p) {
      for (let i = 0; i < 5; i++) {
        p[i].x = b.x - 130;
        p[i].y = CY + (i - 2) * 112;
      }
      for (let i = 0; i < 2; i++) {
        p[5 + i].x = b.x - 120;
        p[5 + i].y = CY + (i ? 1 : -1) * 190 + Math.sin(b.clock / 45 + i * 3) * 45;
      }
      p[7].x = b.x - 140;
      p[7].y = CY + Math.sin(b.clock / 100) * 210;
    },
    attack(world, b, mark) {
      const ship = world.ship;
      // Against the basic gun it plays one pipe at a time, and slower.
      if (b.phase === 1 && b.t % (BEAT * (b.bare ? 3 : 2)) === BEAT) {
        const live = b.parts.filter(p => p.phase === 1 && p.hp > 0);
        if (!live.length) return;
        const nearest = live.reduce((a, p) => Math.abs(p.y - ship.y) < Math.abs(a.y - ship.y) ? p : a);
        const other = live[Math.floor(world.rng() * live.length)];
        for (const p of b.bare || nearest === other ? [nearest] : [nearest, other]) {
          mark(world, p.x - 30, p.y, (b.bare ? [0, 1, 2] : [0, 1, 2, 3]).map(k => [p.x - 40 + k * 28, p.y, b.bare ? -3.2 : -3.8, 0]));
        }
      }
      if (b.phase === 2 && b.t % (BEAT * (b.bare ? 5 : 4)) === BEAT) {
        const gap = W().clamp(ship.y + (world.rng() < 0.5 ? -110 : 110), C.play.top + 90, C.play.bottom - 90);
        const x = b.x - 190, shots = [];
        for (let y = C.play.top + 20; y < C.play.bottom - 10; y += 46) {
          if (Math.abs(y - gap) > (b.bare ? 74 : 62)) shots.push([x, y, b.bare ? -2 : -2.3, 0]);
        }
        mark(world, x, gap, shots);
      }
      if (b.phase === 3) {
        const p = b.parts[7];
        if (b.t % (BEAT * (b.bare ? 4 : 3)) === BEAT) {
          const x = p.x - 30, y = p.y, shots = [];
          const to = Math.atan2(ship.y - y, ship.x - x);
          const hole = to + (world.rng() < 0.5 ? 0.3 : -0.3);
          for (let i = 0; i < 22; i++) {
            const a = i / 22 * Math.PI * 2;
            if (Math.abs(Math.atan2(Math.sin(a - hole), Math.cos(a - hole))) < 0.32) continue;
            shots.push([x, y, Math.cos(a) * 2.3, Math.sin(a) * 2.3]);
          }
          mark(world, x, y, shots);
        }
        if (b.t % (BEAT * 8) === BEAT * 6) {
          const y = clampY(ship.y);
          mark(world, b.x - 160, y, [0, 1, 2].map(k => [b.x - 160 + k * 30, y, -3.4, 0]));
        }
      }
    }
  });
})(globalThis.SL || (globalThis.SL = {}));
