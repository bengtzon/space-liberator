// Draws the current state of the flow onto the 384 x 216 picture.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const P = SL.art.PALETTE;
  const gfx = SL.gfx;
  const font = SL.font;

  const STORY = [
    ['A TYRANT HAS SEIZED', 'THE ORBITAL STATION.'],
    ['THE WORLD BELOW', 'IS SEALED BEHIND ITS MACHINES.'],
    ['BREAK THE BLOCKADE.', 'SET THEM FREE.']
  ];

  function create(ctx) {
    const art = SL.art.sprites;
    const sprites = {
      ship: gfx.sprite(art.SHIP), shipUp: gfx.sprite(art.SHIP_UP), shipDown: gfx.sprite(art.SHIP_DOWN),
      drone: art.DRONE.map(rows => gfx.sprite(rows, P.m)), coin: gfx.sprite(art.COIN), life: gfx.sprite(art.LIFE)
    };
    const background = SL.background.create();
    const effects = SL.effects.create();
    let clock = 0;   // drives all animation and stands still during pause

    function center(text, y, color, scale) {
      const x = (C.width - font.width(text, scale)) / 2;
      const drop = Math.min(scale || 1, 2);
      font.draw(ctx, text, x + drop, y + drop, P.k, scale);
      font.draw(ctx, text, x, y, color, scale);
    }

    function drawShip(ship, time) {
      if (!ship.alive) return;
      // Invulnerable ships flicker.
      if (ship.invulnerable > 0 && Math.floor(time / 4) % 2) return;
      const x = Math.round(ship.x), y = Math.round(ship.y);
      const flame = 5 + (Math.floor(time / 3) % 3) * 2;
      gfx.rect(ctx, x - 14 - flame, y - 1, flame, 3, P.o);
      gfx.rect(ctx, x - 14 - flame + 3, y, flame - 3, 1, P.y);
      gfx.rect(ctx, x - 14 - flame - 3, y, 2, 1, P.r);
      const img = ship.tilt < 0 ? sprites.shipUp : ship.tilt > 0 ? sprites.shipDown : sprites.ship;
      ctx.drawImage(img, x - 14, y - 6);
      // The orb at the nose grows while charging and pulses when full.
      if (ship.charge > 0) {
        const full = ship.charge >= 1;
        const r = 1 + Math.round(ship.charge * 4) + (full && Math.floor(time / 4) % 2 ? 1 : 0);
        gfx.disc(ctx, x + 17, y + 1, r, full ? P.c : P.t);
        gfx.disc(ctx, x + 17, y + 1, Math.max(0, r - 2), P.C);
        for (let i = 0; i < 4; i++) {
          const a = time / 7 + i * Math.PI / 2;
          const d = r + 2 + (1 - (time % 16) / 16) * 6;
          gfx.rect(ctx, x + 17 + Math.cos(a) * d, y + 1 + Math.sin(a) * d, 1, 1, P.C);
        }
      }
    }

    function drawShot(s, time) {
      const x = Math.round(s.x), y = Math.round(s.y);
      if (!s.charged) {
        gfx.rect(ctx, x - 9, y, 5, 1, P.t);
        gfx.rect(ctx, x - 4, y - 1, 8, 3, P.c);
        gfx.rect(ctx, x - 2, y, 7, 1, P.W);
        return;
      }
      const r = Math.round(s.h / 2);
      for (let i = 1; i <= 4; i++) {
        const wobble = Math.round(Math.sin(time / 2 + i * 2) * r * 0.5);
        gfx.disc(ctx, x - i * (r + 1), y + wobble, Math.max(1, r - i), i < 3 ? P.c : P.t);
      }
      gfx.disc(ctx, x, y, r + 1, P.t);
      gfx.disc(ctx, x + 1, y, r, P.c);
      gfx.disc(ctx, x + 2, y, Math.max(1, r - 2), P.C);
      gfx.disc(ctx, x + 3, y, Math.max(0, r - 4), P.W);
    }

    function drawWorld(world, time) {
      for (const s of world.shots) drawShot(s, time);
      for (const d of world.drones) {
        const img = sprites.drone[Math.floor((d.age + d.id * 3) / 10) % 2];
        ctx.drawImage(img, Math.round(d.x) - 7, Math.round(d.y) - 6);
      }
      drawShip(world.ship, time);
    }

    function drawHud(world) {
      gfx.rect(ctx, 0, 0, C.width, 12, P.k);
      gfx.rect(ctx, 0, 12, C.width, 1, P.d);
      font.draw(ctx, 'SCORE ' + String(world.score.points).padStart(7, '0'), 4, 3, P.w);
      if (world.score.multiplier > 1) font.draw(ctx, 'X' + world.score.multiplier, 90, 3, P.O);
      const spare = Math.max(0, world.lives);
      font.draw(ctx, 'LIVES', C.width - 100, 3, P.B);
      for (let i = 0; i < (spare > 5 ? 4 : spare); i++) ctx.drawImage(sprites.life, C.width - 66 + i * 13, 4);
      if (spare > 5) font.draw(ctx, '+', C.width - 12, 3, P.w);

      gfx.rect(ctx, 0, 204, C.width, 12, P.k);
      gfx.rect(ctx, 0, 203, C.width, 1, P.d);
      const charge = world.ship.charge;
      font.draw(ctx, 'CHARGE', 4, 207, charge >= 1 ? P.C : P.B);
      gfx.rect(ctx, 46, 206, 104, 9, P.s);
      gfx.rect(ctx, 47, 207, 102, 7, P.n);
      gfx.rect(ctx, 48, 208, Math.round(100 * charge), 5, charge >= 1 ? P.C : P.t);
      if (charge > 0 && charge < 1) gfx.rect(ctx, 48, 208, Math.round(100 * charge), 1, P.c);
      // Notch: the smallest charge that fires.
      gfx.rect(ctx, 48 + Math.round(100 * C.charge.minRatio), 206, 1, 2, P.w);
    }

    function insertCoinText(time) {
      const phase = (time % 100) / 100;
      const color = phase < 0.35 ? P.y : phase < 0.5 ? P.O : phase < 0.85 ? P.o : P.O;
      center('INSERT [C]OIN TO PLAY', 184, color);
    }

    function drawTitle(flow) {
      const t = flow.demo.timer;
      const gradient = colors => row => colors[row];
      const top = [P.W, P.W, P.C, P.C, P.c, P.c, P.t];
      const low = [P.y, P.y, P.O, P.O, P.o, P.o, P.r];
      center('SPACE', 30, gradient(top), 4);
      center('LIBERATOR', 64, gradient(low), 4);
      gfx.rect(ctx, 84, 98, 216, 1, P.s);
      gfx.rect(ctx, 132, 98, 120, 1, P.B);
      const page = Math.min(STORY.length - 1, Math.floor(t / (C.flow.demoTitleSteps / STORY.length)));
      STORY[page].forEach((line, i) => center(line, 112 + i * 12, P.w));
      // The ship glides past under the story.
      const x = -30 + (t / C.flow.demoTitleSteps) * (C.width + 60);
      drawShip({ x, y: 154 + Math.sin(t / 30) * 6, alive: true, invulnerable: 0, tilt: 0, charge: 0 }, clock);
    }

    function drawCoin(flow) {
      const t = flow.timer;
      const cx = C.width / 2;
      // Coin slot panel.
      gfx.rect(ctx, cx - 50, 70, 100, 92, P.d);
      gfx.rect(ctx, cx - 50, 70, 100, 2, P.B);
      gfx.rect(ctx, cx - 50, 160, 100, 2, P.n);
      gfx.rect(ctx, cx - 26, 108, 52, 40, P.s);
      gfx.rect(ctx, cx - 24, 110, 48, 36, P.b);
      gfx.rect(ctx, cx - 3, 116, 6, 24, P.k);
      gfx.rect(ctx, cx - 4, 116, 1, 24, P.w);
      const accepted = t >= 66;
      center('1 COIN  1 PLAY', 152, P.O);
      for (const x of [cx - 40, cx + 36]) gfx.rect(ctx, x, 80, 4, 4, accepted ? P.y : P.m);
      if (t < 45) {
        // Falls towards the slot, turning as it goes.
        const k = t / 45;
        const y = 20 + k * k * 94;
        const w = Math.max(3, Math.round(Math.abs(Math.cos(t / 6 * (1 - k))) * 12));
        // The face narrows as it turns, then lines up with the slot.
        if (k < 0.8) ctx.drawImage(sprites.coin, cx - w, Math.round(y), w * 2, 24);
        else drawEdge(cx, Math.round(y), 24);
      } else if (t < 58) {
        const sink = Math.floor((t - 45) / 13 * 22);
        drawEdge(cx, 116 + sink, 24 - sink);
        for (let i = 0; i < 6; i++) {
          gfx.rect(ctx, cx + (i - 2.5) * (t - 44), 116 - Math.abs(i - 2.5) * 2, 2, 2, P.y);
        }
      }
      if (accepted) center('CREDIT 1', 172, P.y, 2);
      else center('INSERTING COIN', 176, P.B);
    }

    function drawEdge(cx, y, h) {
      gfx.rect(ctx, cx - 2, y, 4, h, P.O);
      gfx.rect(ctx, cx - 2, y, 1, h, P.y);
      gfx.rect(ctx, cx + 1, y, 1, h, P.o);
    }

    function drawGameOver(flow) {
      const world = flow.world;
      center('GAME OVER', 52, row => [P.y, P.O, P.O, P.o, P.R, P.r, P.m][row], 4);
      center('FINAL SCORE', 104, P.B);
      center(String(world.score.points).padStart(7, '0'), 118, P.W, 3);
      center('PRESS [C] TO PLAY AGAIN', 160, Math.floor(clock / 30) % 2 ? P.O : P.y);
      center(String(SL.flow.gameOverSeconds(flow)), 188, P.b);
    }

    return {
      effects,
      // Call once per simulation step, after flow.step.
      update(flow) {
        if (flow.paused) return;
        clock++;
        for (const e of flow.events) {
          if (e.type === 'sceneReset' || e.type === 'coinStart') effects.clear();
          else effects.handle(e);
        }
        effects.step();
      },
      draw(flow) {
        const shake = flow.paused ? 0 : effects.shake;
        const sx = shake ? Math.round(Math.sin(clock * 2.1) * shake / 5) : 0;
        const sy = shake ? Math.round(Math.cos(clock * 2.7) * shake / 6) : 0;
        gfx.rect(ctx, 0, 0, C.width, C.height, P.k);
        background.draw(ctx, clock);

        const playing = flow.state === 'countdown' || flow.state === 'playing';
        const demoPlay = flow.state === 'demo' && flow.demo.phase === 'play';
        const world = demoPlay ? flow.demo.world : flow.world;

        // Shake moves the action, never the HUD.
        ctx.save();
        ctx.translate(sx, sy);
        if (playing || demoPlay) drawWorld(world, clock);
        effects.draw(ctx);
        ctx.restore();

        if (playing) {
          drawHud(world);
          if (flow.state === 'countdown') {
            const n = 3 - Math.floor(flow.timer / 60);
            const pop = flow.timer % 60 < 8;
            center(String(n), pop ? 72 : 76, P.y, pop ? 8 : 7);
            center('GET READY', 140, P.C, 2);
          } else {
            if (flow.timer < 40) center('GO!', 90, P.y, 4);
            if (!world.ship.alive && world.lives > 0) center('SHIP LOST', 96, P.R, 2);
          }
          if (flow.paused) {
            gfx.rect(ctx, 130, 88, 124, 40, P.k);
            center('PAUSED', 94, P.w, 2);
            center('P TO RESUME', 114, P.B);
          }
        } else if (flow.state === 'demo') {
          if (demoPlay) {
            drawHud(world);
            center('DEMO', 20, P.B);
          } else drawTitle(flow);
          insertCoinText(clock);
        } else if (flow.state === 'coin') {
          drawCoin(flow);
        } else if (flow.state === 'gameover') {
          drawGameOver(flow);
        }
      }
    };
  }

  SL.render = { create, STORY };
})(globalThis.SL || (globalThis.SL = {}));
