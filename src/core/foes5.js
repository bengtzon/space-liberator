// What grows in Matron Sill's gardens (mission 5) and what keeps time in her vault
// (mission 6), with the two mid bosses, the Pruner and the Cantor.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const E = () => SL.enemies;
  const MID = (C.play.top + C.play.bottom) / 2;

  // Everything in the vault moves to the same beat.
  const BEAT = 48;
  const CREEPER = Object.freeze({ cycle: 260, warn: 60, grow: 40, hold: 80, length: 250, half: 14 });
  const PRUNER = Object.freeze({ cycle: 320, warn: 100, close: 160, open: 220, reach: 430, high: 170, low: 34, half: 13 });
  // beats: how long one swing over and back takes.
  const METRONOME = Object.freeze({ arm: 170, swing: 0.7, radius: 15, beats: 4 });
  const CANTOR = Object.freeze({ headY: -70, headHalf: 34, rows: 9, spacing: 66 });

  const inside = e => e.x < C.width - 20 && e.x > 40;

  // How far a creeper has grown out, 0 to 1, and whether it is about to.
  function creeperGrowth(t) {
    const k = t % CREEPER.cycle - CREEPER.warn;
    if (k < 0) return 0;
    if (k < CREEPER.grow) return k / CREEPER.grow;
    if (k < CREEPER.grow + CREEPER.hold) return 1;
    return Math.max(0, 1 - (k - CREEPER.grow - CREEPER.hold) / CREEPER.grow);
  }

  // The two blades of the Pruner: how far out they are and how far from its middle.
  function blades(e) {
    const t = e.t % PRUNER.cycle;
    if (e.mode !== 'work' || t < PRUNER.warn || t >= PRUNER.open + 40) return null;
    const out = t < PRUNER.close ? Math.min(1, (t - PRUNER.warn) / 25) : t < PRUNER.open ? 1 : 1 - (t - PRUNER.open) / 40;
    const shut = Math.max(0, Math.min(1, (t - PRUNER.close) / 45));
    const off = PRUNER.high - (PRUNER.high - PRUNER.low) * shut;
    return { reach: PRUNER.reach * out, ys: [e.y - off, e.y + off] };
  }

  // Where the weight of a metronome is. side: 1 on the floor, -1 on the ceiling.
  function weight(e, time) {
    const a = Math.sin(time / (BEAT * METRONOME.beats) * Math.PI * 2) * METRONOME.swing;
    return { x: e.x + Math.sin(a) * METRONOME.arm, y: e.y - Math.cos(a) * METRONOME.arm * (e.side || 1) };
  }

  const cage = (goal, line, missed) => ({
    w: 56, h: 60, hp: 12, points: 1500, sturdy: true, wanted: true,
    update(world, e) {
      e.x = e.worldX - world.scrollX;
      if (e.x < -e.w && !e.told) {
        e.told = true;
        W().emit(world, 'radio', { line: missed });
      }
    },
    onDeath(world, e, scoring) {
      if (!scoring) return;
      SL.items.drop(world, 'pearl', e.x, e.y - 40, { fixed: 'pearl', key: e.key, goal, line });
    }
  });

  function midDrops(world, e) {
    world.midDown = true;
    SL.items.drop(world, 'weapon', e.x - 110, e.y - 80);
    SL.items.drop(world, 'bomb', e.x - 110, e.y + 80);
    SL.items.drop(world, 'module', e.x - 150, e.y);
  }

  Object.assign(E().types, {
    // ---- the gardens ----

    // Drifts in and bursts into seeds when it is close, or when shot too late.
    pod: {
      w: 38, h: 46, hp: 5, points: 350, sturdy: true,
      update(world, e) {
        e.x -= 1.5;
        e.y += Math.sin(e.t / 30 + e.id) * 0.8;
        e.y = W().clamp(e.y, C.play.top + 30, C.play.bottom - 30);
        if (e.ripe === undefined) {
          if (world.ship.alive && inside(e) && Math.hypot(e.x - world.ship.x, e.y - world.ship.y) < 250) {
            e.ripe = 0;
            W().emit(world, 'telegraph', { x: e.x, y: e.y });
          }
        } else if (++e.ripe >= 55) {
          for (let i = -2; i <= 2; i++) W().addBullet(world, e.x - 20, e.y, -2.4, i * 0.8);
          W().emit(world, 'split', { x: e.x, y: e.y });
          W().destroy(world, e, false);
        }
      }
    },

    // A vine rooted in floor or ceiling that grows out across the way. It shakes first,
    // and can be shot down to open the way for good.
    creeper: {
      w: 54, h: 40, hp: 14, points: 600, sturdy: true,
      update(world, e) {
        e.x = e.worldX - world.scrollX;
        if (e.clock === undefined) e.clock = e.phase || 0;
        if (e.x < C.width + 20) e.clock++;
        const t = e.clock % CREEPER.cycle;
        e.warning = t < CREEPER.warn;
        e.length = CREEPER.length * creeperGrowth(e.clock);
        if (world.ship.alive && e.length > 0 && this.threatens(world, e, world.ship.x, world.ship.y, 0)) {
          W().hurtShip(world, 'creeper');
        }
      },
      threatens(world, e, x, y, ahead) {
        const length = CREEPER.length * creeperGrowth((e.clock || 0) + ahead);
        const tip = e.y - (e.side || 1) * length;
        const from = Math.min(e.y, tip), to = Math.max(e.y, tip);
        const at = e.x - (world.level ? SL.level.speed(world) * ahead : 0);
        return length > 0 && Math.abs(x - at) < CREEPER.half + 6 && y > from - 6 && y < to + 6;
      }
    },

    // A sac of spores that lets out a slow ring now and then.
    puffer: {
      w: 44, h: 44, hp: 6, points: 450, sturdy: true,
      update(world, e) {
        e.x -= 1.1;
        e.y += Math.sin(e.t / 45 + e.id) * 0.6;
        e.y = W().clamp(e.y, C.play.top + 30, C.play.bottom - 30);
        const t = (e.t + e.id * 29) % 170;
        if (t === 110 && inside(e)) W().emit(world, 'telegraph', { x: e.x, y: e.y });
        if (t === 150 && E().mayShoot(world, e)) {
          for (let i = 0; i < 6; i++) {
            const a = i / 6 * Math.PI * 2 + e.id;
            W().addBullet(world, e.x, e.y, Math.cos(a) * 1.9, Math.sin(a) * 1.9);
          }
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
      }
    },

    // A gardening drone: finds its height, opens its blades and dashes.
    shears: {
      w: 48, h: 30, hp: 4, points: 500,
      update(world, e) {
        if (e.stop === undefined) e.stop = C.width - 80 - (e.id % 3) * 60;
        if (e.dash) e.x -= 8;
        else if (e.x > e.stop) e.x -= 3;
        else {
          e.aim = (e.aim || 0) + 1;
          if (e.aim < 40) e.y += W().clamp(world.ship.y - e.y, -2, 2);
          if (e.aim === 40) W().emit(world, 'telegraph', { x: e.x, y: e.y });
          if (e.aim >= 80) {
            e.dash = true;
            W().emit(world, 'dash', { x: e.x, y: e.y });
          }
        }
      }
    },

    fishcage: cage('songs', 'm5_fish', 'm5_fish_missed'),

    // The mid boss of the gardens: two long blades that close on each other. Only the
    // eye between them can be hurt.
    pruner: {
      w: 150, h: 130, hp: 150, points: 14000, sturdy: true, holds: true, title: 'THE PRUNER',
      tip: 'SHOOT THE EYE - LEAVE THE BLADES BEFORE THEY CLOSE',
      aimPoints(e) { return [{ x: e.x - 60, y: e.y }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return source.y === undefined || Math.abs(source.y - e.y) > (e.bare ? 40 : 30);
      },
      update(world, e) {
        // With nothing but the basic gun the machine is a gentler one.
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.bare = !world.weapon;
          if (e.bare) e.hp = e.maxHp = Math.min(e.hp, 130);
        }
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 150) {
            e.mode = 'work';
            e.t = 0;
          }
          return;
        }
        const t = e.t % PRUNER.cycle;
        // Follows slowly, but stands still while the blades are out.
        if (t < PRUNER.warn) e.y += W().clamp(W().clamp(world.ship.y, MID - 130, MID + 130) - e.y, -1.3, 1.3);
        if (t === PRUNER.warn - 55) W().emit(world, 'telegraph', { x: e.x - 90, y: e.y });
        if (t === PRUNER.warn) W().emit(world, 'claw', { x: e.x, y: e.y });
        if ((t === 30 || t === 290) && E().mayShoot(world, e)) {
          const side = e.bare ? 1 : 2;
          for (let i = -side; i <= side; i++) W().aim(world, e.x - 70, e.y, e.bare ? 2.7 : 2.8, i * (e.bare ? 0.3 : 0.25));
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
        if (world.ship.alive && this.threatens(world, e, world.ship.x, world.ship.y, 0)) W().hurtShip(world, 'pruner');
      },
      threatens(world, e, x, y, ahead) {
        const b = blades({ mode: e.mode, t: e.t + ahead, x: e.x, y: e.y });
        return !!b && x > e.x - 60 - b.reach - 10 && x < e.x && b.ys.some(by => Math.abs(y - by) < PRUNER.half + 6);
      },
      onDeath(world, e, scoring) {
        if (scoring) midDrops(world, e);
      }
    },

    // ---- the vault ----

    // Flies in a straight line and rings, up and down, on every other beat.
    fork: {
      w: 30, h: 52, hp: 4, points: 350,
      update(world, e) {
        e.x -= 1.8;
        const beat = world.playTime % (BEAT * 2);
        e.ringing = beat >= BEAT;
        if (beat === 0 && E().mayShoot(world, e)) {
          W().addBullet(world, e.x, e.y - 26, -0.8, -2.2);
          W().addBullet(world, e.x, e.y + 26, -0.8, 2.2);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
      }
    },

    // A swinging weight on floor or ceiling. The rod is harmless, the weight is not.
    metronome: {
      w: 44, h: 40, hp: 10, points: 600, sturdy: true,
      update(world, e) {
        e.x = e.worldX - world.scrollX;
        e.time = world.playTime;
        if (world.ship.alive && this.threatens(world, e, world.ship.x, world.ship.y, 0)) W().hurtShip(world, 'metronome');
      },
      threatens(world, e, x, y, ahead) {
        const p = weight(e, (e.time || 0) + ahead);
        const moved = world.level ? SL.level.speed(world) * ahead : 0;
        return Math.hypot(x - (p.x - moved), y - p.y) < METRONOME.radius + 7;
      }
    },

    // A usher that hops one step each beat and fires on every fourth.
    usher: {
      w: 40, h: 40, hp: 6, points: 550, sturdy: true,
      update(world, e) {
        const beat = world.playTime % BEAT;
        if (beat < 16) {
          e.x -= 4.2;
          if (e.way === undefined) e.way = e.y > MID ? -1 : 1;
          e.y = W().clamp(e.y + e.way * 2.4, C.play.top + 30, C.play.bottom - 30);
          if (e.y <= C.play.top + 30 || e.y >= C.play.bottom - 30) e.way = -e.way;
        }
        const bar = world.playTime % (BEAT * 4);
        if (bar === BEAT * 3 && inside(e)) W().emit(world, 'telegraph', { x: e.x, y: e.y });
        if (bar === 0 && E().mayShoot(world, e)) {
          W().aim(world, e.x - 20, e.y, 3.2);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
      }
    },

    // A loose note, stepping in on the beat.
    note: {
      w: 26, h: 34, hp: 1, points: 150,
      update(world, e) {
        const beat = world.playTime % (BEAT / 2);
        e.x -= beat < 10 ? 5.6 : 0.3;
        if (e.base === undefined) e.base = e.y;
        const step = Math.floor(world.playTime / (BEAT / 2) + e.id) % 4;
        e.y += W().clamp(e.base + [0, -34, 0, 34][step] - e.y, -3, 3);
      }
    },

    voicejar: cage('voices', 'm6_voice', 'm6_voice_missed'),

    // The mid boss of the vault: a conductor of brass. It draws rows of notes with one
    // gap, on the beat. Only the head can be hurt.
    cantor: {
      w: 130, h: 220, hp: 160, points: 15000, sturdy: true, holds: true, title: 'THE CANTOR',
      tip: 'HIT THE HEAD - SLIP THROUGH THE GAP IN EACH ROW',
      aimPoints(e) { return [{ x: e.x - 40, y: e.y + CANTOR.headY }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return source.y === undefined || Math.abs(source.y - e.y - CANTOR.headY) > CANTOR.headHalf;
      },
      update(world, e) {
        if (e.mode === undefined) e.mode = 'enter';
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 120) {
            e.mode = 'work';
            e.t = 0;
          }
          return;
        }
        e.y = MID + Math.sin(e.t / 150) * 150;
        const bar = e.t % (BEAT * 4);
        // The gap is chosen near the ship and shown one beat before the row leaves.
        if (bar === BEAT * 2) {
          const near = Math.round((world.ship.y - C.play.top - 40) / CANTOR.spacing);
          e.gap = W().clamp(near + (world.rng() < 0.5 ? -1 : 1), 0, CANTOR.rows - 2);
          W().emit(world, 'telegraph', { x: e.x - 70, y: e.y });
        }
        if (bar === BEAT * 3 && e.gap !== undefined) {
          for (let i = 0; i < CANTOR.rows; i++) {
            if (i === e.gap || i === e.gap + 1) continue;
            W().addBullet(world, e.x - 70, C.play.top + 40 + i * CANTOR.spacing, -2.4, 0);
          }
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
          e.gap = undefined;
        }
        if (bar === BEAT && e.t % (BEAT * 8) > BEAT * 4 && E().mayShoot(world, e)) {
          for (let i = -1; i <= 1; i++) W().aim(world, e.x - 40, e.y + CANTOR.headY, 3, i * 0.2);
        }
      },
      onDeath(world, e, scoring) {
        if (scoring) midDrops(world, e);
      }
    }
  });

  Object.assign(E(), { BEAT, CREEPER, PRUNER, METRONOME, CANTOR, blades, weight, cage, midDrops });
})(globalThis.SL || (globalThis.SL = {}));
