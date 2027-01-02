// Plays the game by itself, for the demo and for balance runs. It looks a short way
// ahead for each possible direction and takes the safest one that helps it aim.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const MOVES = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  const LOOK = [2, 5, 9, 14, 20, 28, 38];
  const MID = (C.play.top + C.play.bottom) / 2;

  function velocity(e) {
    return { vx: e.seenX === undefined ? -2 : e.seenX, vy: e.seenY || 0 };
  }

  // Remembers where things were, to know where they are going.
  function track(bot, world) {
    const next = new Map();
    for (const e of world.enemies) {
      const last = bot.last.get(e.id);
      if (last) {
        e.seenX = e.x - last.x;
        e.seenY = e.y - last.y;
      }
      next.set(e.id, { x: e.x, y: e.y });
    }
    bot.last = next;
  }

  // wallSight: how many steps ahead walls count; a slow player must look further.
  // What can reach the ship within the time looked ahead. The rest need not be weighed.
  function near(world, speed) {
    const ship = world.ship, far = LOOK[LOOK.length - 1];
    const reach = (speed + Math.abs(world.current) + 1) * far;
    return {
      bullets: world.bullets.filter(b => !b.turned && Math.abs(b.x - ship.x) <= Math.abs(b.vx) * far + reach + 13),
      // What only gives shade can be flown through.
      enemies: world.enemies.filter(e => !SL.enemies.types[e.type].harmless && (e.type === 'vent' || e.type === 'eel' || e.type === 'dredger' ||
        e.type === 'cannon' || e.type === 'foreman' || SL.enemies.types[e.type].threatens ||
        Math.abs(e.x - ship.x) <= Math.abs(velocity(e).vx) * far + reach + e.w / 2 + 16))
    };
  }

  function danger(world, around, dx, dy, speed, wallSight) {
    const ship = world.ship;
    const limit = SL.world.maxX(world);
    let total = 0;
    // The wind where the ship is, and in the shots round it.
    const blown = world.streams.length ? SL.wind.at(world, ship.x, ship.y) : { x: 0, y: 0 };
    for (let k = 0; k < LOOK.length; k++) {
      const t = LOOK[k];
      const x = SL.world.clamp(ship.x + (dx * speed + world.current + blown.x) * t, C.ship.halfW, limit);
      const y = SL.world.clamp(ship.y + (dy * speed + world.wind + blown.y) * t, C.play.top + C.ship.halfH, C.play.bottom - C.ship.halfH);
      const weight = 60 / (t + 4);
      // Walls only matter a short way ahead: a player stops before hitting one.
      if (world.level && t <= wallSight && SL.level.solid(world, x, y, 20, 18, t)) total += weight * 3;
      // Lava is seen well ahead of time, and a player keeps a little way off it.
      if (world.lava && t <= 6 && SL.lava.covers(world, y - 30, y + 30, t + 40)) total += weight * 1.5;
      for (const b of around.bullets) {
        const by = b.y + b.vy * t + b.ay * t * t / 2;
        if (Math.abs(b.x + b.vx * t - x) < 13 && Math.abs(by - y) < 12) total += weight;
      }
      for (const e of around.enemies) {
        const v = velocity(e);
        const ground = world.level ? SL.level.speed(world) * t : 0;
        // Blades, vines and swinging weights say themselves where they will be.
        const own = SL.enemies.types[e.type].threatens;
        if (own && own.call(SL.enemies.types[e.type], world, e, x, y, t)) total += weight;
        if (e.type === 'vent') {
          // A column of boiling water, announced by bubbles.
          if ((e.warning || e.erupting) && Math.abs(e.x - ground - x) < 34 &&
            (e.side > 0 ? y > e.y - SL.enemies.VENT.height - 14 : y < e.y + SL.enemies.VENT.height + 14)) total += weight * 2;
          continue;
        }
        // The marked line of a moray, and the sweep of the Dredger's arm.
        if (e.type === 'eel' && x > e.x - 70 - 9 * t && Math.abs(y - e.y) < 28) total += weight * 2;
        if (e.type === 'dredger' && e.angle !== undefined && (e.warning || e.angle < Math.PI * 1.34) &&
          Math.hypot(x - (e.x - 70), y - (e.y - 40)) < SL.enemies.DREDGER.arm + 34 && x < e.x - 90 && y > e.y - 320) total += weight;
        if (Math.abs(e.x + v.vx * t - x) < e.w / 2 + 16 && Math.abs(e.y + v.vy * t - y) < e.h / 2 + 12) total += weight;
        // The beam a hull gun is about to raise.
        if (e.type === 'cannon' && (e.charging || e.firing) && Math.abs(e.x - (world.level ? SL.level.speed(world) * t : 0) - x) < 26) total += weight * 2;
        // The forks of the mid boss.
        if (e.type === 'foreman' && (e.mode === 'warn' || e.mode === 'lunge') && x < e.x &&
          SL.enemies.FOREMAN.forkY.some(off => Math.abs(y - e.y - off) < 20)) total += weight;
      }
      if (world.boss && SL.world.bossOf(world).threatens(world, x, y, t)) total += weight * 2;
      if (world.hazards && SL.hazards.threatens(world, x, t)) total += weight * 3;
      if (world.beams && world.beams.length && SL.sun.threatens(world, x, y, t)) total += weight * 2;
    }
    return total;
  }

  function chooseTarget(world) {
    const ship = world.ship;
    // A ring from the bell: make for its way through, as a player would.
    const bell = world.boss && world.boss.impl === 'hushbell' ? world.boss : null;
    if (bell) {
      const d = Math.hypot(ship.x - bell.x, ship.y - bell.y);
      const coming = bell.rings.filter(r => r.r < d + 12).sort((a, b) => b.r - a.r)[0] ||
        bell.next && { x: bell.x, y: bell.y, gaps: bell.next.gaps };
      if (coming) {
        const places = coming.gaps.map(g => ({ x: coming.x + Math.cos(g) * d, y: coming.y + Math.sin(g) * d, item: true }))
          .filter(p => p.y > C.play.top + 12 && p.y < C.play.bottom - 12);
        places.sort((a, b) => Math.abs(a.y - ship.y) - Math.abs(b.y - ship.y));
        if (places.length) return places[0];
      }
    }
    // Capsules that have been freed, then items.
    for (const a of world.allies) if (a.type === 'capsule' && a.open && a.x < C.width - 20) return { x: a.x, y: a.y, item: true };
    for (const item of world.items) if (item.x < C.width - 10) return { x: item.x, y: item.y, item: true };
    let best = null, bestScore = 1e9;
    const consider = (x, y, bias) => {
      if (x < ship.x + 30 || x > C.width - 4) return;
      const s = Math.abs(y - ship.y) + (x - ship.x) * 0.25 - bias;
      if (s < bestScore) {
        bestScore = s;
        best = { x, y };
      }
    };
    for (const e of world.enemies) {
      let y = e.y;
      // Aim for the parts that take damage.
      if (e.type === 'foreman') y = e.y + SL.enemies.FOREMAN.coreY;
      if (e.type === 'stormcaller') y = e.y + SL.enemies.ENGINES.y[ship.y < e.y ? 0 : 1];
      if (SL.enemies.types[e.type].ghost || e.type === 'clam' && !e.open) continue;
      // A mirror that can be turned is worth a shot; other things of shade are not.
      if (e.type === 'turnmirror') {
        if (!e.turned && !e.rest) consider(e.x, e.y, 120);
        continue;
      }
      if (SL.enemies.types[e.type].harmless || e.type === 'debtbook') continue;
      if (e.type === 'dredger') {
        consider(e.x - 50, e.y + SL.enemies.DREDGER.cabY, 240);
        continue;
      }
      if (e.type === 'broadside') {
        const port = e.open !== undefined ? e.open : e.opening;
        if (port !== undefined) consider(e.x - 90, e.y + SL.enemies.PORTS.y[port], 260);
        continue;
      }
      const def = SL.enemies.types[e.type];
      if (def.aimPoints && def.title && e.type !== 'foreman' && e.type !== 'stormcaller') {
        for (const p of def.aimPoints(e)) consider(p.x, p.y, 240);
        continue;
      }
      // What shields others, and the bonus goal, come first.
      const wanted = e.type === 'bulwark' ? 220 : e.type === 'transmitter' || e.type === 'clam' || def.wanted ? 200 : 0;
      consider(e.x, y, wanted || (e.type === 'carrier' || SL.enemies.types[e.type].title ? 180 : 0));
    }
    if (world.boss) for (const p of SL.world.bossOf(world).targets(world)) consider(p.x, p.y, 90);
    return best;
  }

  function shadeSpot(world) {
    const ship = world.ship, limit = SL.world.maxX(world);
    let best = null, far = Infinity;
    for (const s of world.shades || []) {
      // Where the shade is widest within reach, a little ahead of its trailing edge.
      const x = SL.world.clamp(s.x, C.ship.halfW + 30, limit);
      if (Math.abs(x - s.x) > s.w / 2 - 20) continue;
      // Well clear of the ground, which the shade reaches down to.
      const low = Math.min(s.y + s.h - 40, C.play.bottom - 130);
      const y = SL.world.clamp(ship.y, s.y + 24, Math.max(s.y + 24, low));
      const d = Math.abs(x - ship.x) + Math.abs(y - ship.y);
      if (d < far) {
        far = d;
        best = { x, y, item: true };
      }
    }
    return best;
  }

  // opts: reaction (steps between decisions), noise (chance of a wrong move),
  // aimOnly (never uses bomb or module).
  function createBot(opts) {
    opts = opts || {};
    const bot = { last: new Map(), input: {}, wait: 0, rng: SL.createRng(opts.seed || 17) };
    bot.decide = function (world) {
      const ship = world.ship;
      track(bot, world);
      const time = world.time;
      if (bot.wait > 0) {
        bot.wait--;
      } else {
        bot.wait = opts.reaction || 0;
        const speed = SL.world.shipSpeed(world);
        // A hot ship goes to the nearest shade and stays a while.
        if (world.overheated || world.heat > 0.75) bot.cooling = true;
        else if (!(world.heat > 0.2)) bot.cooling = false;
        const target = bot.cooling && shadeSpot(world) || chooseTarget(world);
        let wantY = target ? target.y : (world.level ? SL.level.freeY(world, ship.x + 120, ship.y) : MID + Math.sin(time / 60) * 100);
        // Much on Solm stands on the ground: it is shot from above the dunes, not flown into.
        if (SL.sun && SL.sun.active(world)) {
          const at = ship.x + world.scrollX;
          const rise = Math.max(...[0, 60, 130].map(d => SL.level.floorAt(at + d, world.level.data)));
          wantY = Math.min(wantY, C.play.bottom - rise - 26);
        }
        const wantX = target && target.item ? target.x : C.width * 0.19 + Math.sin(time / 110) * C.width * 0.06;
        let best = null, bestCost = Infinity;
        const around = near(world, speed);
        for (const [mx, my] of MOVES) {
          const norm = mx && my ? Math.SQRT1_2 : 1;
          const dx = mx * norm, dy = my * norm;
          let cost = danger(world, around, dx, dy, speed, 14 + (opts.reaction || 0) * 3) * 100;
          // Lining up matters enough not to hover just beside the target.
          cost += Math.abs(ship.y + dy * speed * 6 - wantY) * 1.6 +Math.abs(ship.x + dx * speed * 6 - wantX) * 0.2;
          if (cost < bestCost) {
            bestCost = cost;
            best = [mx, my];
          }
        }
        if (opts.noise && bot.rng() < opts.noise) best = MOVES[Math.floor(bot.rng() * MOVES.length)];
        bot.input = { up: best[1] < 0, down: best[1] > 0, left: best[0] < 0, right: best[0] > 0 };
        bot.threat = bestCost / 100;
      }
      // Autofire on; against tough things it charges a shot now and then.
      const input = Object.assign({ auto: true }, bot.input);
      const cycle = time % 260;
      const tough = world.enemies.some(e => e.hp >= 6 && e.x > ship.x && e.x < C.width) || !!world.boss;
      input.fire = tough && cycle < 80;
      if (!opts.aimOnly) {
        let near = 0;
        for (const b of world.bullets) if (Math.hypot(b.x - ship.x, b.y - ship.y) < 80) near++;
        input.bomb = world.bombs > 0 && ship.invulnerable === 0 && (near >= 4 || bot.threat > 14);
        input.module = !!world.module && time % 900 === 450;
      }
      return input;
    };
    return bot;
  }

  SL.createBot = createBot;
})(globalThis.SL || (globalThis.SL = {}));
