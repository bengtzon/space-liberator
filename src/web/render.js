// Draws the current state of the flow onto the 960 x 540 picture.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;

  // ctx: the field. ui: the layer above it for HUD, text and menus.
  // narrator: what reads aloud, if anything does.
  function create(ctx, ui, narrator) {
    const UI = SL.CONFIG.ui;
    const toUi = UI.width / C.width;
    const sprites = SL.actors.load();
    const actors = SL.actors.create(sprites);
    const background = SL.background.create();
    const effects = SL.effects.create();
    const hud = SL.hud.create(sprites);
    const screens = SL.screens.create(ui, sprites);
    const storyArt = SL.storyArt.create(ui, screens, sprites);
    const terrain = SL.terrain.create();
    let boss = null;      // painted when first needed, so that the game starts quickly
    const jailer = SL.jailerArt.create(sprites);
    const artists = {};
    const bossArt = world => {
      const impl = world.boss.impl;
      if (impl === 'jailer') return jailer;
      if (impl) return artists[impl] || (artists[impl] = SL.bossArtists[impl](gfx));
      return boss || (boss = SL.bossArt.create());
    };
    const radio = SL.story.createRadio();
    let clock = 0;          // drives all animation and stands still during pause
    let banner = null;      // short message in the middle of the screen
    let drift = 0;          // background position; keeps moving slowly when the level stops
    let hint = null;        // the hint on screen, from the queue below
    const hints = SL.story.createHints();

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
          hints.clear();
          return;
        case 'radio': if (!e.demo) radio.line(e.line); return;
        case 'brief':
          // Shown in the radio box when it does not stop the game.
          if (!e.demo && (flow.settings.radio !== 'pause' || e.late)) {
            radio.brief(SL.story.briefLines(e.id, flow.settings));
          }
          return;
        case 'autofire': say(e.on ? 'AUTOFIRE ON' : 'AUTOFIRE OFF', e.on ? R.green[6] : R.steel[5], 50); return;
        case 'speech': if (!e.demo) radio.taunt(e.who, e.text); return;
        case 'hint': if (!e.demo) hints.push(e.text, 200, clock); return;
        case 'tip': hints.push(e.text, 300, clock, e.about); return;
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
      // Below the radio box, so the two never cover each other.
      screens.center(banner.text, 206, banner.color, warning ? 7 : 4);
      if (banner.sub) screens.center(banner.sub, warning ? 264 : 246, R.hull[6], 3);
    }

    const hinting = () => !!hint && clock < hint.until;

    function drawHint(settings) {
      if (!hinting()) return;
      screens.center(SL.story.fill(hint.text, settings), C.design.bottom - 34, R.hull[7]);
    }

    // How dark it is here, easing in and out at the borders of a dark part.
    function darkness(world) {
      if (!world.level || world.boss) return 0;
      const data = world.level.data, at = world.level.section, own = data.sections[at];
      const next = data.sections[at + 1];
      const into = world.scrollX - own.start;
      let dark = (own.dark || 0) * Math.min(1, into / 400);
      if (own.dark && next && !next.dark) dark *= Math.min(1, (next.start - world.scrollX) / 300);
      return Math.max(0, dark);
    }

    // Darkness with a pool of light around the ship, laid on in blocks.
    function veil(ctx, world, dark) {
      const size = 20, ship = world.ship;
      const night = R.night[0];
      for (let y = C.play.top; y < C.play.bottom; y += size) {
        let from = 0, level = -1;
        for (let x = 0; x <= C.width; x += size) {
          // The lamp of the ship reaches forward further than back.
          const dx = (x + size / 2 - ship.x) * (x > ship.x ? 0.6 : 1), dy = y + size / 2 - ship.y;
          const k = x < C.width ? Math.round(Math.max(0, Math.min(1, (Math.hypot(dx, dy) - 90) / 180)) * 5) : -2;
          if (k === level) continue;
          if (level > 0) {
            ctx.globalAlpha = dark * level / 5;
            gfx.rect(ctx, from, y, x - from, size, night);
          }
          from = x;
          level = k;
        }
      }
      ctx.globalAlpha = 1;
    }

    function drawScene(flow, world) {
      const info = world && world.level ? SL.level.info(world) : null;
      let look = 0, next;
      if (info) {
        const sections = world.level.data.sections;
        look = sections[info.index].look;
        next = sections[info.index + 1] && sections[info.index + 1].look;
      } else if (flow.state === 'briefing') look = SL.missions[flow.mission].sections[0].look;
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
        hint = hints.step(clock, world);
        drift += world && world.level ? Math.max(0.4, SL.level.speed(world) / 1.8) : 1;
        if (world && world.boss) bossArt(world).smoke(world, effects, clock);
        effects.step();
        // A skipped briefing leaves layers unpainted: the next part's are made early.
        if (world && world.level && clock % 30 === 0) {
          const next = world.level.data.sections[world.level.section + 1];
          if (next) background.warm(next.look);
        }
        if (flow.state === 'briefing') {
          // One layer every few steps: the briefing stays smooth.
          const sections = SL.missions[flow.mission].sections;
          if (clock % 6 === 0) background.warm(sections[Math.floor(clock / 24) % sections.length].look);
          if (clock % 6 === 3 && SL.missions[flow.mission].lava) SL.cindraArt.warm(gfx);
        }
        // The same for the lava, should the briefing have been skipped.
        if (world && world.lava && clock % 20 === 0) SL.cindraArt.warm(gfx);
        if (flow.settings.radio !== 'off') {
          const playing = flow.state === 'playing';
          // Nothing moves on behind a message that has stopped the game.
          if (playing && (flow.dialog || flow.resume)) return;
          const pitch = radio.step({
            speaking: !!narrator && narrator.reading(radio.current),
            // A boss fight is never calm, so there is nothing to wait for.
            busy: playing && !flow.world.boss && !SL.world.calm(flow.world),
            done: tip => playing && SL.coach.done(flow.world, tip)
          });
          // A line that is read aloud needs no beeps.
          if (pitch && !(narrator && narrator.voiced(radio.current))) flow.events.push({ type: 'blip', pitch });
        } else radio.clear();
      },
      draw(flow) {
        ui.clearRect(0, 0, UI.width, UI.height);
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
            if (world.level.data.def.machines) SL.horolArt.backdrop(ctx, world, clock);
            if (world.lava) SL.cindraArt.backdrop(ctx, world, clock);
            SL.ambient.draw(ctx, world, clock);
            actors.behind(ctx, world, clock);
            terrain.draw(ctx, world, clock);
            // The lava lies over the ground and under all that flies.
            if (world.lava) SL.cindraArt.lava(ctx, world, clock);
          }
          // Shade lies on the land and under all that flies.
          const sunny = SL.sun.active(world);
          if (sunny) SL.solmArt.shades(gfx, ctx, world, clock);
          if (SL.wind.active(world)) SL.windArt.wind(gfx, ctx, world, clock);
          if (world.boss) bossArt(world).draw(ctx, world, clock);
          if (sunny) {
            SL.solmArt.backing(gfx, ctx, world);
            SL.solmArt.beams(gfx, ctx, world, clock);
          }
          actors.draw(ctx, world, clock);
          if (world.lava) SL.cindraArt.heat(ctx, world, clock);
          if (sunny) SL.solmArt.heat(gfx, ctx, world, clock);
          if (world.level && world.level.data.def.machines) SL.horolArt.stopped(ctx, world, clock);
          const dark = darkness(world);
          if (dark > 0) {
            veil(ctx, world, dark);
            terrain.rim(ctx, world);
            actors.lights(ctx, world, clock);
          }
        }
        effects.draw(ctx, !!world && (SL.sun.active(world) || SL.wind.active(world)));
        ctx.restore();

        if (flow.state === 'playing') {
          hud.draw(ui, world, { section: world.level && SL.level.info(world).name,boss: barFor(world), auto: flow.settings.autofire });
          if (!world.live) screens.countdown(world, flow.settings);
          else if (!flow.resume) {   // the countdown after a message has the middle to itself
            drawBanner(flow.time);
            drawHint(flow.settings);
            if (!world.ship.alive && world.lives > 0) screens.center('SHIP LOST', 240, R.red[6], 5);
          }
          if (flow.dialog) {
            storyArt.pause(SL.story.briefLines(flow.dialog.id, flow.settings), flow.dialog.t, flow.settings, flow.time);
          } else storyArt.radio(radio.current, world, clock, hinting());
          if (flow.resume) screens.center(flow.resume > 30 ? 'READY' : 'GO', 230, R.gold[7], 7);
          if (flow.paused) screens.paused(flow.settings);
        } else if (flow.state === 'demo') {
          const phase = flow.demo.phase;
          if (phase === 'play') {
            hud.draw(ui, world, { section: 'DEMO', boss: barFor(world), auto: true });
            drawBanner(flow.time);
          } else if (phase === 'title') {
            const p = screens.title(flow);
            // The title is laid out on the upper layer; the ship flies on the field.
            actors.ship(ctx, { ship: { x: p.x / toUi, y: p.y / toUi, alive: true, invulnerable: 0, tilt: 0, charge: 0 } }, clock);
          } else if (phase === 'story') storyArt.briefing(flow.demo.mission, flow.demo.timer, null, clock);
          else screens.scores(flow, clock);
          screens.demoOverlay(flow, clock);
        } else if (flow.state === 'coin') screens.coin(flow);
        else if (flow.state === 'select') screens.select(flow, clock);
        else if (flow.state === 'briefing') {
          storyArt.briefing(flow.mission, flow.timer, flow.settings, clock, narrator && narrator.script);
        } else if (flow.state === 'victory') {
          const lines = SL.story.outroLines(flow.mission, flow.world.kestSaved);
          storyArt.victory(flow.mission, flow.timer, lines, clock, narrator && narrator.script);
        } else if (flow.state === 'result') storyArt.result(flow.mission, flow.world, flow.timer, flow.settings, clock);
        else if (flow.state === 'gameover') screens.gameOver(flow, clock);
        else screens.entry(flow, clock);
        // Fire leaves the title at once, so the screens that follow say it too.
        if (flow.state === 'coin' || flow.state === 'select' || flow.state === 'briefing') screens.needSound(flow, 4);
      }
    };
  }

  SL.render = { create };
})(globalThis.SL || (globalThis.SL = {}));
