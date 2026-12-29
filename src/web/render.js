// Draws the current state of the flow onto the 640 x 360 picture.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;

  function create(ctx) {
    const sprites = SL.actors.load();
    const actors = SL.actors.create(sprites);
    const background = SL.background.create();
    const effects = SL.effects.create();
    const hud = SL.hud.create(sprites);
    const screens = SL.screens.create(ctx, sprites);
    const terrain = SL.terrain ? SL.terrain.create(sprites) : null;
    const boss = SL.bossArt ? SL.bossArt.create() : null;
    let clock = 0;          // drives all animation and stands still during pause
    let banner = null;      // short message in the middle of the screen
    let drift = 0;          // background position; keeps moving slowly when the level stops
    let hint = null;

    function say(text, color, time, sub) {
      banner = { text, color, until: clock + time, sub: sub || '' };
    }

    // The world that is on screen, if any.
    function shown(flow) {
      if (flow.state === 'demo') return flow.demo.phase === 'play' ? flow.demo.world : null;
      return flow.state === 'playing' ? flow.world : null;
    }

    function handle(e, flow) {
      switch (e.type) {
        case 'hint':
          if (!e.demo) hint = { text: e.text, until: clock + 200 };
          return;
        case 'sceneReset':
        case 'coinStart':
          effects.clear();
          banner = null;
          hint = null;
          return;
        case 'go': if (!e.demo) say('GO!', R.gold[7], 40); return;
        case 'section': if (!e.demo) say(e.title, R.cyan[6], 150, e.name); return;
        case 'checkpoint': if (!e.demo) say('CHECKPOINT', R.green[6], 90); return;
        case 'warning': say('WARNING', R.red[5], e.steps || 150, e.text); return;
        case 'extraLife': say('EXTRA LIFE', R.green[7], 90); break;
      }
      effects.handle(e);
    }

    function sectionInfo(world) {
      return world.campaign && SL.level ? SL.level.info(world) : null;
    }

    function drawBanner(time) {
      if (!banner || clock >= banner.until) return;
      const warning = banner.text === 'WARNING';
      if (warning && Math.floor(time / 10) % 3 === 2) return;
      screens.center(banner.text, 88, banner.color, warning ? 5 : 3);
      if (banner.sub) screens.center(banner.sub, warning ? 130 : 116, R.hull[6], 2);
    }

    return {
      effects, sprites,
      // Call once per simulation step, after flow.step.
      update(flow) {
        if (flow.paused || flow.menu) return;
        clock++;
        for (const e of flow.events) handle(e, flow);
        const world = shown(flow);
        drift += world && world.campaign ? Math.max(0.3, SL.level.speed(world) / 1.2) : 1;
        if (world && world.boss && SL.bossArt) boss.smoke(world, effects, clock);
        effects.step();
      },
      draw(flow) {
        if (flow.menu) {
          screens.menu(flow, flow.time);
          return;
        }
        const world = shown(flow);
        const shake = flow.paused || !flow.settings.shake ? 0 : effects.shake;
        const sx = shake ? Math.round(Math.sin(clock * 2.1) * shake / 5) : 0;
        const sy = shake ? Math.round(Math.cos(clock * 2.7) * shake / 6) : 0;

        const info = world ? sectionInfo(world) : null;
        background.draw(ctx, drift, info ? info.index : 0, info ? info.blend : 0);

        // Shake moves the action, never the HUD.
        ctx.save();
        ctx.translate(sx, sy);
        if (world) {
          if (terrain && world.campaign) terrain.draw(ctx, world, clock);
          if (world.boss && boss) boss.draw(ctx, world, clock);
          actors.draw(ctx, world, clock);
        }
        effects.draw(ctx);
        ctx.restore();

        if (flow.state === 'playing') {
          hud.draw(ctx, world, {
            section: info && info.name,
            boss: world.boss && SL.boss ? SL.boss.info(world) : null
          });
          if (!world.live) screens.countdown(world, flow.settings);
          else {
            drawBanner(flow.time);
            if (hint && clock < hint.until) {
              // Filled in when drawn, so a change of keys shows at once.
              const text = hint.text.replace(/\{(\w+)\}/g, (m, action) => SL.keys.name(flow.settings.keys[action]));
              screens.center(text, 316, R.hull[6], 2);
            }
            if (!world.ship.alive && world.lives > 0) screens.center('SHIP LOST', 160, R.red[6], 3);
          }
          if (world.boss && boss) boss.speech(ctx, screens, world);
          if (flow.paused) screens.paused();
        } else if (flow.state === 'demo') {
          if (flow.demo.phase === 'play') {
            hud.draw(ctx, world, { section: 'DEMO' });
            drawBanner(flow.time);
          } else if (flow.demo.phase === 'title') {
            const p = screens.title(flow, clock);
            actors.ship(ctx, { ship: { x: p.x, y: p.y, alive: true, invulnerable: 0, tilt: 0, charge: 0 } }, clock);
          } else screens.scores(flow, clock);
          screens.demoOverlay(flow, clock);
        } else if (flow.state === 'coin') {
          screens.coin(flow);
        } else if (flow.state === 'gameover') {
          screens.gameOver(flow, clock);
        } else if (flow.state === 'victory') {
          screens.victory(flow, clock);
        } else {
          screens.entry(flow, clock);
        }
      }
    };
  }

  SL.render = { create };
})(globalThis.SL || (globalThis.SL = {}));
