// What lives and stands on Solm (missions 7 and 8): the enemies, the things that give
// shade, the mirrors and the two mid bosses, the Canopy Crawler and the Lens Barge.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const E = () => SL.enemies;
  const S = () => SL.sun;
  const MID = (C.play.top + C.play.bottom) / 2;

  const RAY = Object.freeze({ boil: 70, leap: 170, speed: 2.1 });
  const TOWER = Object.freeze({ cycle: 340, at: 60 });
  // atVesk: how long a mirror rests in Vesk's arena. Vesk turns back every second mirror:
  // the warning comes `warn` steps after it was turned, the turning back at `back`.
  const TURNED = Object.freeze({ steps: 360, rest: 120, atVesk: 360, warn: 150, back: 240, spin: 24 });
  const atVesk = world => !!world.boss && world.boss.impl === 'parasol';
  const CRAWLER = Object.freeze({ cycle: 540, fold: 400, lantern: 24, band: 30 });

  const inside = e => e.x < C.width - 20 && e.x > 40;
  const floorUnder = (world, x) => C.play.bottom - (world.level ? SL.level.floorAt(x + world.scrollX, world.level.data) : 0);
  // What stands on the ground goes by with it.
  const stand = (world, e) => { e.x = e.worldX - world.scrollX + (e.push || 0); };
  // The shade that something holds under itself, down to the ground.
  const cover = (world, e, kind, dx, top, width) =>
    S().hold(world, 'e' + e.id, { kind, x: e.x + dx, y: top, w: width, h: Math.max(20, C.play.bottom - top) });

  // Where a turned mirror points: a debt book first, then the boss or whatever is nearest.
  function quarry(world, e) {
    const seen = world.enemies.filter(o => !o.dead && o !== e && W().onScreen(o) && !E().types[o.type].harmless && !E().types[o.type].ghost);
    const near = list => list.reduce((a, o) => !a || Math.hypot(o.x - e.x, o.y - e.y) < Math.hypot(a.x - e.x, a.y - e.y) ? o : a, null);
    const found = near(seen.filter(o => o.type === 'debtbook')) || near(seen.filter(o => E().types[o.type].title));
    if (found) return E().types[found.type].aimPoints ? E().types[found.type].aimPoints(found)[0] : found;
    if (world.boss) {
      const part = near(W().bossOf(world).targets(world));
      if (part) return part;
    }
    return near(seen);
  }

  const bare = world => !world.weapon;

  Object.assign(E().types, {
    // A ray that swims in the sand. The sand boils first, then it leaps and spits at the top.
    sandray: {
      w: 62, h: 30, hp: 4, points: 450,
      harmlessSteps: RAY.boil,
      blocks(e, source) { return e.t < RAY.boil && source.kind !== 'bomb'; },
      update(world, e) {
        e.x -= e.t < RAY.boil ? 1.2 : RAY.speed;
        if (e.t < RAY.boil) {
          e.y = floorUnder(world, e.x) - 8;
          e.base = e.y;
          if (e.t === 20) W().emit(world, 'telegraph', { x: e.x, y: e.y });
          return;
        }
        const k = (e.t - RAY.boil) / RAY.leap;
        if (e.top === undefined) e.top = W().clamp(world.ship.y, C.play.top + 60, e.base - 160);
        e.y = e.base - Math.max(0, Math.sin(Math.PI * Math.min(1, k))) * (e.base - e.top);
        if (e.t === RAY.boil + Math.floor(RAY.leap / 2) && E().mayShoot(world, e)) {
          for (let i = -1; i <= 1; i++) W().aim(world, e.x - 26, e.y, 2.8, i * 0.3);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
        if (k >= 1) e.gone = true;
      }
    },

    // Holds a great parasol. It shoots only at who stands in the sun, and its shade goes
    // with it when it falls.
    parasolguard: {
      w: 44, h: 46, hp: 7, points: 600, sturdy: true,
      update(world, e) {
        if (e.stop === undefined) e.stop = C.width - 150 - (e.id % 3) * 90;
        e.x -= e.x > e.stop && e.t < 200 ? 2.2 : 0.7;
        e.y = W().clamp(e.y + Math.sin(e.t / 50 + e.id) * 0.5, C.play.top + 60, C.play.bottom - 120);
        cover(world, e, 'parasol', -6, e.y + 26, 112);
        const beat = e.t % 130;
        const exposed = world.ship.alive && !S().inShade(world, world.ship.x, world.ship.y);
        if (beat === 90 && inside(e) && exposed) W().emit(world, 'telegraph', { x: e.x, y: e.y - 20 });
        if (beat === 0 && inside(e) && exposed && E().mayShoot(world, e)) {
          W().aim(world, e.x - 22, e.y - 6, 3);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
      }
    },

    // A tower with a mirror: a dotted line first, then a beam of sunlight.
    mirrortower: {
      w: 40, h: 74, hp: 12, points: 800, sturdy: true,
      update(world, e) {
        stand(world, e);
        const t = (e.t + e.id * 47) % TOWER.cycle;
        if (t === TOWER.at && inside(e) && world.ship.alive && e.x > world.ship.x + 60) {
          S().beam(world, { x: e.x, y: e.y - (e.side || 1) * 30, dy: -(e.side || 1) * 30, owner: e.id, track: true });
        }
      }
    },

    // A great cloth on a pole. Its shade lasts until it is shot to rags.
    awning: {
      w: 150, h: 26, hp: 22, points: 100, sturdy: true, harmless: true,
      update(world, e) {
        stand(world, e);
        cover(world, e, 'awning', 0, e.y + 10, 158);
      }
    },

    // A rolled sail on a mast. A shot lets it fall open, and then it gives shade.
    sail: {
      w: 56, h: 26, hp: 1, points: 0, sturdy: true, harmless: true,
      blocks(e) {
        e.open = true;
        return true;
      },
      update(world, e) {
        stand(world, e);
        if (e.open) cover(world, e, 'sail', 0, e.y + 12, 164);
      }
    },

    // A sunshade on wheels. Every hit rolls it a little further on.
    shadecart: {
      w: 70, h: 34, hp: 1, points: 0, sturdy: true, harmless: true,
      blocks(e) {
        e.push = Math.min(420, (e.push || 0) + 9);
        return true;
      },
      update(world, e) {
        stand(world, e);
        cover(world, e, 'cart', 0, e.y + 12, 130);
      }
    },

    shademeter: E().cage('meters', 'm7_meter_got', 'm7_meter_missed'),

    // A lens with wings. It gathers the sun into a beam straight down.
    lensfly: {
      w: 38, h: 34, hp: 5, points: 550,
      update(world, e) {
        if (e.shots === undefined) e.shots = 0;
        e.wait = e.wait === undefined ? 0 : e.wait + 1;
        const busy = world.beams.some(b => b.owner === e.id);
        if (e.shots >= 2 && !busy) e.x -= 3.2;
        else if (e.x > C.width - 140) e.x -= 2.6;
        else if (!busy) {
          e.x += W().clamp(world.ship.x - e.x, -2, 2);
          e.y += W().clamp(C.play.top + 70 - e.y, -2, 2);
          if (e.wait > 90 && world.ship.alive && Math.abs(e.x - world.ship.x) < 30) {
            S().beam(world, { x: e.x, y: e.y + 12, dy: 12, angle: Math.PI / 2, owner: e.id, warn: 90, on: 30 });
            e.shots++;
            e.wait = 0;
          }
        }
        if (e.wait > 600) e.x -= 3;
      }
    },

    // A collector: it makes for the nearest shade and rolls it up.
    roller: {
      w: 44, h: 36, hp: 6, points: 650, sturdy: true,
      update(world, e) {
        const found = world.shades.filter(s => s.worldX !== undefined && s.x < C.width - 20 && s.x > 60)
          .sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0];
        if (!found) {
          e.x -= 2.4;
          return;
        }
        const dx = found.x - e.x, dy = found.y + 8 - e.y;
        if (Math.hypot(dx, dy) > 12) {
          e.x += W().clamp(dx, -2.6, 2.6);
          e.y += W().clamp(dy, -2, 2);
        } else {
          e.x = found.x;
          found.w -= 1.1;
        }
      }
    },

    // A mirror that can be turned. Left alone it burns at the ship; hit, it serves us.
    turnmirror: {
      w: 46, h: 58, hp: 1, points: 0, sturdy: true, harmless: true,
      blocks(e, source) {
        // A sunbeam, which does not travel, leaves it be. The ship's own BEAM turns it.
        const sunlight = source.kind === 'sunbeam' || source.kind === 'beam' && !source.vx;
        if (!sunlight && !e.turned && !e.rest) e.hit = true;
        return true;
      },
      update(world, e) {
        if (e.worldX !== undefined) stand(world, e);
        const up = e.side || 1, lens = { x: e.x, y: e.y - up * 24 };
        if (e.rest > 0) e.rest--;
        const shine = (warn, on) => S().beam(world,
          { x: lens.x, y: lens.y, dy: -up * 24, owner: e.id, friendly: true, warn, on, half: 12, angle: -up * 0.6 });
        if (e.spin > 0) e.spin--;
        // Only one mirror at a time serves us against Vesk.
        if (e.hit && atVesk(world) && world.enemies.some(o => o !== e && o.type === 'turnmirror' && !o.dead && o.turned > 0)) {
          e.hit = false;
          W().emit(world, 'clink', { x: e.x, y: e.y });
        }
        if (e.hit) {
          e.hit = false;
          e.turned = TURNED.steps;
          e.spin = TURNED.spin;
          e.flash = 8;
          e.warning = false;
          e.recall = false;
          if (atVesk(world)) {
            e.recall = !!world.boss.recallNext;
            world.boss.recallNext = !world.boss.recallNext;
          }
          W().compact(world.beams, b => b.owner !== e.id);
          e.beam = shine(20, TURNED.steps - 20);
          W().emit(world, 'mirrorTurned', { x: e.x, y: e.y });
          // Said the first time a mirror serves us.
          if (!world.done.mirror) {
            world.done.mirror = true;
            W().emit(world, 'radio', { line: 'm8_turned' });
          }
        }
        if (e.turned > 0) {
          // A boss changing phase puts out every beam: a turned mirror lights again.
          if (!world.beams.includes(e.beam)) e.beam = shine(20, Math.max(1, e.turned - 20));
          const at = quarry(world, e);
          if (at && e.beam) e.beam.angle = Math.atan2(at.y - e.beam.y, at.x - e.beam.x);
          e.aim = at ? { x: at.x, y: at.y } : null;
          if (e.recall && atVesk(world) && e.turned === TURNED.steps - TURNED.warn) {
            e.warning = true;
            W().emit(world, 'telegraph', { x: e.x, y: e.y });
          }
          if (e.recall && atVesk(world) && e.turned === TURNED.steps - TURNED.back) {
            e.turned = 1;
            W().compact(world.beams, b => b.owner !== e.id);
          }
          if (--e.turned === 0) {
            e.warning = false;
            e.aim = null;
            e.rest = atVesk(world) ? TURNED.atVesk : TURNED.rest;
            e.beam = null;
          }
        } else if (!e.tame && (e.t + e.id * 61) % TOWER.cycle === TOWER.at * 3 && inside(e) && world.ship.alive && e.x > world.ship.x + 60) {
          S().beam(world, { x: lens.x, y: lens.y, dy: -up * 24, owner: e.id, track: true });
        }
      }
    },

    // The bonus goal of the second mission: only a turned mirror can burn it.
    debtbook: Object.assign(E().cage('ledgers', 'm8_ledger_got', 'm8_ledger_missed'), {
      hp: 8,
      sealed: true,
      blocks(e, source) { return source.kind !== 'sunbeam'; }
    }),

    // The mid boss of the tent towns: a walking tent. Only the lantern under its cloth can
    // be hurt. Now and then it folds the cloth, and there is no shade for a while.
    crawler: {
      w: 190, h: 150, hp: 160, points: 16000, sturdy: true, holds: true, title: 'THE CANOPY CRAWLER',
      tip: 'HIT THE LANTERN UNDER THE CLOTH',
      aimPoints(e) { return [{ x: e.x - 70, y: e.y + CRAWLER.lantern }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb' || source.kind === 'sunbeam') return false;
        return source.y === undefined || Math.abs(source.y - e.y - CRAWLER.lantern) > (e.bare ? CRAWLER.band + 10 : CRAWLER.band);
      },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.bare = bare(world);
          if (e.bare) e.hp = e.maxHp = Math.min(e.hp, 130);
        }
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 120) {
            e.mode = 'work';
            e.t = 0;
          }
          cover(world, e, 'crawler', -190, e.y - 62, 250);
          return;
        }
        const t = e.t % CRAWLER.cycle;
        e.y = MID + Math.sin(e.t / 190) * 130;
        e.folded = t >= CRAWLER.fold;
        if (!e.folded) cover(world, e, 'crawler', -190, e.y - 62, 250);
        if (t === CRAWLER.fold - 60) W().emit(world, 'telegraph', { x: e.x - 80, y: e.y - 70 });
        const beat = e.t % (e.bare ? 170 : 130);
        if (beat === 70) W().emit(world, 'telegraph', { x: e.x - 70, y: e.y + CRAWLER.lantern });
        if (beat === 100 && E().mayShoot(world, e)) {
          const side = e.bare ? 1 : 2;
          for (let i = -side; i <= side; i++) W().aim(world, e.x - 90, e.y + CRAWLER.lantern, 2.7, i * 0.27);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
        if (e.t % CRAWLER.cycle === 250 && !e.bare) W().spawn(world, 'sandray', { x: C.width - 40, y: C.play.bottom - 10 });
      },
      onDeath(world, e, scoring) {
        if (scoring) E().midDrops(world, e);
      }
    },

    // The mid boss of the lens fields: a ship with a great lens. The glass at its bow is
    // what hurts it; its hull throws a shadow to rest in.
    lensbarge: {
      w: 200, h: 90, hp: 190, points: 17000, sturdy: true, holds: true, title: 'THE LENS BARGE',
      tip: 'HIT THE GLASS AT THE BOW - A TURNED MIRROR HELPS',
      aimPoints(e) { return [{ x: e.x - 80, y: e.y }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb' || source.kind === 'sunbeam') return false;
        return source.y === undefined || Math.abs(source.y - e.y) > (e.bare ? 36 : 28);
      },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.bare = bare(world);
          if (e.bare) e.hp = e.maxHp = Math.min(e.hp, 150);
        }
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 130) {
            e.mode = 'work';
            e.t = 0;
            // Two mirrors stand on the ground for as long as the barge is there.
            for (const [x, side] of [[C.width * 0.42, 1], [C.width * 0.52, -1]]) {
              W().spawn(world, 'turnmirror', { x, y: side > 0 ? C.play.bottom - 60 : C.play.top + 60, side, tame: true });
            }
          }
          return;
        }
        e.y = MID + Math.sin(e.t / 160) * 170;
        cover(world, e, 'barge', -130, e.y + 46, 230);
        if (e.t % 300 === 120 && world.ship.alive) {
          S().beam(world, { x: world.ship.x, y: C.play.top + 4, angle: Math.PI / 2, warn: e.bare ? 120 : 100 });
        }
        const beat = e.t % (e.bare ? 170 : 125);
        if (beat === 80) W().emit(world, 'telegraph', { x: e.x - 90, y: e.y });
        if (beat === 110 && E().mayShoot(world, e)) {
          const side = e.bare ? 1 : 2;
          for (let i = -side; i <= side; i++) W().aim(world, e.x - 100, e.y, 2.7, i * 0.24);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        E().midDrops(world, e);
        W().compact(world.enemies, o => o.type !== 'turnmirror' || o.worldX !== undefined);
        W().compact(world.beams, b => !b.friendly);
      }
    }
  });

  Object.assign(E(), { RAY, TOWER, TURNED, CRAWLER });
})(globalThis.SL || (globalThis.SL = {}));
