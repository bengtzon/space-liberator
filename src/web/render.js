// Draws the current state of the flow onto the 960 x 540 picture.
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
    const storyArt = SL.storyArt.create(ctx, screens, sprites);
    const terrain = SL.terrain.create();
    let boss = null;      // painted when first needed, so that the game starts quickly
    const jailer = SL.jailerArt.create(sprites);
    const bossArt = world => (world.boss.impl === 'jailer' ? jailer : boss || (boss = SL.bossArt.create()));
    const radio = SL.story.createRadio();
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
        case 'sceneReset':
        case 'coinStart':
          effects.clear();
          radio.clear();
          banner = null;
          hint = null;
          return;
        case 'radio': if (!e.demo) radio.line(e.line); return;
        case 'speech': if (!e.demo) radio.say('zhurr', e.text); return;
        case 'hint': if (!e.demo) hint = { text: e.text, until: clock + 200 }; return;
        case 'tip': hint = { text: e.text, until: clock + 300 }; return;
        case 'go': if (!e.demo) say('GO!', R.gold[7], 40); return;
        case 'section': if (!e.demo) say(e.title, R.cyan[6], 150, e.name); return;
        case 'checkpoint': if (!e.demo) say('CHECKPOINT', R.green[6], 90); return;
        case 'warning': say('WARNING', R.red[5], e.steps || 150, e.text); return;
        case 'extraLife': say('EXTRA LIFE', R.green[7], 90); break;
      }
      effects.handle(e);
    }

    function barFor(world) {
      if (world.boss) return SL.world.bossOf(world).info(world);
      const foe = world.enemies.find(e => SL.enemies.types[e.type].title);
      return foe ? { name: SL.enemies.types[foe.type].title, ratio: foe.hp / foe.maxHp } : null;
    }

    function drawBanner(time) {
      if (!banner || clock >= banner.until) return;
      const warning = banner.text === 'WARNING';
      if (warning && Math.floor(time / 10) % 3 === 2) return;
      screens.center(banner.text, 136, banner.color, warning ? 7 : 4);
      if (banner.sub) screens.center(banner.sub, warning ? 194 : 176, R.hull[6], 3);
    }

    // Filled in when drawn, so a change of keys shows at once.
    function drawHint(settings) {
      if (!hint || clock >= hint.until) return;
      const text = hint.text.replace(/\{(\w+)\}/g, (m, action) => SL.keys.name(settings.keys[action]));
      screens.center(text, C.play.bottom - 34, R.hull[7]);
    }

    function drawScene(flow, world) {
      const info = world && world.level ? SL.level.info(world) : null;
      let look = 0, next;
      if (info) {
        const sections = world.level.data.sections;
        look = sections[info.index].look;
        next = sections[info.index + 1] && sections[info.index + 1].look;
      } else if (flow.state === 'briefing' && flow.mission === 1) look = 5;
      background.draw(ctx, drift, look, next, info ? info.blend : 0);
    }

    return {
      effects, sprites, radio,
      // Call once per simulation step, after flow.step.
      update(flow) {
        if (flow.paused || flow.menu) return;
        clock++;
        for (const e of flow.events) handle(e, flow);
        const world = shown(flow);
        drift += world && world.level ? Math.max(0.4, SL.level.speed(world) / 1.8) : 1;
        if (world && world.boss) bossArt(world).smoke(world, effects, clock);
        effects.step();
        if (flow.settings.radio) {
          const pitch = radio.step();
          if (pitch) flow.events.push({ type: 'blip', pitch });
        } else radio.clear();
      },
      draw(flow) {
        if (flow.menu) {
          screens.menu(flow, flow.time);
          return;
        }
        const world = shown(flow);
        const shake = flow.paused || !flow.settings.shake ? 0 : effects.shake;
        const sx = shake ? Math.round(Math.sin(clock * 2.1) * shake / 4) : 0;
        const sy = shake ? Math.round(Math.cos(clock * 2.7) * shake / 5) : 0;
        drawScene(flow, world);

        // Shake moves the action, never the HUD.
        ctx.save();
        ctx.translate(sx, sy);
        if (world) {
          if (world.level) {
            actors.behind(ctx, world, clock);
            terrain.draw(ctx, world, clock);
          }
          if (world.boss) bossArt(world).draw(ctx, world, clock);
          actors.draw(ctx, world, clock);
        }
        effects.draw(ctx);
        ctx.restore();

        if (flow.state === 'playing') {
          hud.draw(ctx, world, { section: SL.level.info(world).name, boss: barFor(world) });
          if (!world.live) screens.countdown(world, flow.settings);
          else {
            drawBanner(flow.time);
            drawHint(flow.settings);
            if (!world.ship.alive && world.lives > 0) screens.center('SHIP LOST', 240, R.red[6], 5);
          }
          storyArt.radio(radio.current, world, clock);
          if (flow.paused) screens.paused();
        } else if (flow.state === 'demo') {
          const phase = flow.demo.phase;
          if (phase === 'play') {
            hud.draw(ctx, world, { section: 'DEMO', boss: barFor(world) });
            drawBanner(flow.time);
          } else if (phase === 'title') {
            const p = screens.title(flow);
            actors.ship(ctx, { ship: { x: p.x, y: p.y, alive: true, invulnerable: 0, tilt: 0, charge: 0, dash: 0 } }, clock);
          } else if (phase === 'story') storyArt.briefing(flow.demo.mission, flow.demo.timer, null, clock);
          else screens.scores(flow, clock);
          screens.demoOverlay(flow, clock);
        } else if (flow.state === 'coin') screens.coin(flow);
        else if (flow.state === 'select') screens.select(flow, clock);
        else if (flow.state === 'briefing') storyArt.briefing(flow.mission, flow.timer, flow.settings, clock);
        else if (flow.state === 'victory') {
          const m = SL.story.MISSIONS[flow.mission];
          const lines = m.kestSaved ? m.outro.concat([flow.world.kestSaved ? m.kestSaved : m.kestAlone]) : m.outro;
          storyArt.victory(flow.mission, flow.timer, lines, clock);
        } else if (flow.state === 'result') storyArt.result(flow.mission, flow.world, flow.timer, flow.settings, clock);
        else if (flow.state === 'gameover') screens.gameOver(flow, clock);
        else screens.entry(flow, clock);
      }
    };
  }

  SL.render = { create };
})(globalThis.SL || (globalThis.SL = {}));
