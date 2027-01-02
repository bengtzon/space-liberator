// Tuning values. Times are in fixed steps (60 per second), distances in internal pixels.
(function (SL) {
  'use strict';
  SL.VERSION = '1.8.0';      // also in the script addresses of index.html
  SL.CONFIG = Object.freeze({
    // The playing field. Figures keep their size in pixels, so a larger field shows
    // more of the world.
    width: 1280,
    height: 720,
    stepsPerSecond: 60,
    play: Object.freeze({ top: 38, bottom: 680 }),
    // Text, HUD and menus are laid out on their own layer, scaled to the same window.
    ui: Object.freeze({ width: 960, height: 540 }),
    // Levels are written for a field of this size and are fitted to the one above.
    design: Object.freeze({ width: 960, top: 28, bottom: 510, corridor: 1.2 }),
    // How much faster enemies, shots and bullets cross the larger field.
    pace: 1.2,
    ship: Object.freeze({
      startX: 200, startY: 359,
      speed: 4.8, speedStep: 1.2,   // every speed step is a quarter of the basic speed
      maxSpeedLevel: 4,
      halfW: 24, halfH: 11,         // visible size, used for screen clamping
      maxX: 1080,                 // enemies enter to the right of this, never on the ship
      hitW: 6, hitH: 4,             // hurtbox
      lives: 3, maxLives: 9, deathSteps: 100, invulnerableSteps: 120, shieldGrace: 60
    }),
    // autoCooldown: autofire is a little slower than hammering the button.
    shot: Object.freeze({ speed: 16, w: 20, h: 4, damage: 1, cooldown: 7, autoCooldown: 9 }),
    charge: Object.freeze({
      delay: 10,                    // holding shorter than this is a tap
      fullSteps: 72,                // 1.2 s
      minRatio: 0.3,                // below this, releasing fires nothing extra
      damage: 14, speed: 13,        // well worth letting autofire rest for
      perLevel: 5                   // extra damage per level of the weapon carried
    }),
    bomb: Object.freeze({ start: 2, max: 3, damage: 14, cooldown: 70, invulnerable: 50 }),
    score: Object.freeze({
      // scale: what an enemy, a part or an item is worth of the value in its table.
      scale: 0.1,
      chainSteps: 60, maxMultiplier: 4,
      firstExtraLife: 30000, extraLifeEvery: 40000, maxExtraLives: 6,
      lifeBonus: 1000, partBonus: 300, goalBonus: 2000
    }),
    flow: Object.freeze({
      coinSteps: 90, countdownSteps: 180, dialogGuard: 30, resumeSteps: 60,
      // With nobody there the game goes on after a while, and ends by itself.
      dialogSteps: 90 * 60, gameOverSteps: 30 * 60, entrySteps: 30 * 60,
      selectSteps: 20 * 60, briefingSteps: 30 * 60, briefingGuard: 40,
      // A wait for a joystick button that nobody answers is given up.
      bindSteps: 10 * 60,
      // Long enough for the hymn to reach full orchestra; fire skips it.
      victorySteps: 28 * 60, victoryGuard: 5 * 60, resultSteps: 20 * 60,
      demoTitleSteps: 8 * 60, demoPlaySteps: 14 * 60, demoScoreSteps: 6 * 60, demoStorySteps: 9 * 60
    })
  });
})(globalThis.SL || (globalThis.SL = {}));
