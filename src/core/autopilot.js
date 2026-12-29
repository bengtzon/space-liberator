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

  function danger(world, dx, dy, speed) {
    const ship = world.ship;
    const limit = SL.world.maxX(world);
    let total = 0;
    for (let k = 0; k < LOOK.length; k++) {
      const t = LOOK[k];
      const x = SL.world.clamp(ship.x + dx * speed * t, C.ship.halfW, limit);
      const y = SL.world.clamp(ship.y + (dy * speed + world.wind) * t, C.play.top + C.ship.halfH, C.play.bottom - C.ship.halfH);
      const weight = 60 / (t + 4);
      if (world.level && SL.level.solid(world, x, y, 20, 18, t)) total += weight * 3;
      for (const b of world.bullets) {
        const by = b.y + b.vy * t + b.ay * t * t / 2;
        if (Math.abs(b.x + b.vx * t - x) < 13 && Math.abs(by - y) < 12) total += weight;
      }
      for (const e of world.enemies) {
        const v = velocity(e);
        if (Math.abs(e.x + v.vx * t - x) < e.w / 2 + 16 && Math.abs(e.y + v.vy * t - y) < e.h / 2 + 12) total += weight;
        // The forks of the mid boss.
        if (e.type === 'foreman' && (e.mode === 'warn' || e.mode === 'lunge') && x < e.x &&
          SL.enemies.FOREMAN.forkY.some(off => Math.abs(y - e.y - off) < 20)) total += weight;
      }
      if (world.boss && SL.world.bossOf(world).threatens(world, x, y, t)) total += weight * 2;
      if (world.hazards && SL.hazards.threatens(world, x, t)) total += weight * 3;
    }
    return total;
  }

  function chooseTarget(world) {
    const ship = world.ship;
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
      consider(e.x, y, e.type === 'carrier' || SL.enemies.types[e.type].title ? 180 : 0);
    }
    if (world.boss) for (const p of SL.world.bossOf(world).targets(world)) consider(p.x, p.y, 90);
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
        const target = chooseTarget(world);
        const wantY = target ? target.y : (world.level ? SL.level.freeY(world, ship.x + 120, ship.y) : MID + Math.sin(time / 60) * 100);
        const wantX = target && target.item ? target.x : 180 + Math.sin(time / 110) * 60;
        let best = null, bestCost = Infinity;
        for (const [mx, my] of MOVES) {
          const norm = mx && my ? Math.SQRT1_2 : 1;
          const dx = mx * norm, dy = my * norm;
          let cost = danger(world, dx, dy, speed) * 100;
          cost += Math.abs(ship.y + dy * speed * 6 - wantY) * 0.5 + Math.abs(ship.x + dx * speed * 6 - wantX) * 0.2;
          if (cost < bestCost) {
            bestCost = cost;
            best = [mx, my];
          }
        }
        if (opts.noise && bot.rng() < opts.noise) best = MOVES[Math.floor(bot.rng() * MOVES.length)];
        bot.input = { up: best[1] < 0, down: best[1] > 0, left: best[0] < 0, right: best[0] > 0 };
        bot.threat = bestCost / 100;
      }
      // The bot never dashes by tapping twice.
      const input = Object.assign({ notap: true }, bot.input);
      // Tap mostly; now and then hold for a charged shot.
      const cycle = time % 300;
      const tough = world.enemies.some(e => e.hp >= 6 && e.x > ship.x && e.x < C.width) || !!world.boss;
      input.fire = tough && cycle < 80 ? true : cycle % 10 < 4;
      if (!opts.aimOnly) {
        let near = 0;
        for (const b of world.bullets) if (Math.hypot(b.x - ship.x, b.y - ship.y) < 80) near++;
        input.bomb = world.bombs > 0 && ship.invulnerable === 0 && (near >= 4 || bot.threat > 14);
        input.module = !!world.module && time % 900 === 450;
        input.turbo = world.turbo && ship.invulnerable === 0 && bot.threat > 8;
      }
      return input;
    };
    return bot;
  }

  SL.createBot = createBot;
})(globalThis.SL || (globalThis.SL = {}));
