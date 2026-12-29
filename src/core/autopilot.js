// Plays the game by itself, for the demo and for balance runs. It looks a short way
// ahead for each possible direction and takes the safest one that helps it aim.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const MOVES = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  const LOOK = [2, 5, 9, 14, 20, 28, 38];

  function velocity(e) {
    return { vx: e.seenX === undefined ? -1.5 : e.seenX, vy: e.seenY || 0 };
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
    let total = 0;
    for (let k = 0; k < LOOK.length; k++) {
      const t = LOOK[k];
      const x = SL.world.clamp(ship.x + dx * speed * t, C.ship.halfW, world.boss ? Math.min(C.ship.maxX, world.boss.x - SL.boss.KEEP_OUT) : C.ship.maxX);
      const y = SL.world.clamp(ship.y + dy * speed * t, C.play.top + C.ship.halfH, C.play.bottom - C.ship.halfH);
      const weight = 60 / (t + 4);
      if (world.campaign && SL.level && SL.level.solid(world, x, y, 14, 14, t)) total += weight * 3;
      for (const b of world.bullets) {
        if (Math.abs(b.x + b.vx * t - x) < 11 && Math.abs(b.y + b.vy * t - y) < 10) total += weight;
      }
      for (const e of world.enemies) {
        const v = velocity(e);
        if (Math.abs(e.x + v.vx * t - x) < e.w / 2 + 12 && Math.abs(e.y + v.vy * t - y) < e.h / 2 + 9) total += weight;
      }
      if (world.boss && SL.boss && SL.boss.threatens(world, x, y, t)) total += weight * 2;
    }
    return total;
  }

  function chooseTarget(world) {
    const ship = world.ship;
    let best = null, bestScore = 1e9;
    const consider = (x, y, bias) => {
      if (x < ship.x + 20 || x > C.width - 4) return;
      const s = Math.abs(y - ship.y) + (x - ship.x) * 0.25 - bias;
      if (s < bestScore) {
        bestScore = s;
        best = { x, y };
      }
    };
    for (const item of world.items) if (item.x < C.width - 10) return { x: item.x, y: item.y, item: true };
    for (const e of world.enemies) consider(e.x, e.y, e.type === 'carrier' || e.type === 'foreman' ? 120 : 0);
    if (world.boss && SL.boss) for (const p of SL.boss.targets(world)) consider(p.x, p.y, 60);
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
        const speed = C.ship.speed + world.speedLevel * C.ship.speedStep;
        const target = chooseTarget(world);
        const wantY = target ? target.y : (world.campaign && SL.level ? SL.level.freeY(world, ship.x + 80, ship.y) : 180 + Math.sin(time / 60) * 70);
        const wantX = target && target.item ? target.x : 120 + Math.sin(time / 110) * 40;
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
      const input = Object.assign({}, bot.input);
      // Tap mostly; now and then hold for a charged shot.
      const cycle = time % 300;
      const tough = world.enemies.some(e => e.hp >= 6 && e.x > ship.x && e.x < C.width) || !!world.boss;
      input.fire = tough && cycle < 80 ? true : cycle % 10 < 4;
      if (!opts.aimOnly) {
        let near = 0;
        for (const b of world.bullets) if (Math.hypot(b.x - ship.x, b.y - ship.y) < 60) near++;
        input.bomb = world.bombs > 0 && ship.invulnerable === 0 && (near >= 4 || bot.threat > 14);
        input.module = !!world.module && time % 900 === 450;
      }
      return input;
    };
    return bot;
  }

  SL.createBot = createBot;
})(globalThis.SL || (globalThis.SL = {}));
