// Tuning values. Times are in fixed steps (60 per second), distances in internal pixels.
(function (SL) {
  'use strict';
  SL.VERSION = '1.1.0';
  SL.CONFIG = Object.freeze({
    width: 960,
    height: 540,
    stepsPerSecond: 60,
    play: Object.freeze({ top: 28, bottom: 510 }),
    ship: Object.freeze({
      startX: 150, startY: 270,
      speed: 4.0, speedStep: 1.0,   // every speed step is a quarter of the basic speed
      maxSpeedLevel: 4,
      halfW: 24, halfH: 11,         // visible size, used for screen clamping
      maxX: 820,                    // enemies enter to the right of this, never on the ship
      hitW: 6, hitH: 4,             // hurtbox
      lives: 3, maxLives: 9, deathSteps: 100, invulnerableSteps: 120, shieldGrace: 60
    }),
    turbo: Object.freeze({
      tapSteps: 14,                 // two taps closer than this make a dash
      steps: 9, speed: 16, invulnerable: 18, cooldown: 90
    }),
    shot: Object.freeze({ speed: 16, w: 20, h: 4, damage: 1, cooldown: 7 }),
    charge: Object.freeze({
      delay: 10,                    // holding shorter than this is a tap
      fullSteps: 72,                // 1.2 s
      minRatio: 0.3,                // below this, releasing fires nothing extra
      damage: 10, speed: 13
    }),
    bomb: Object.freeze({ start: 2, max: 3, damage: 14, cooldown: 70, invulnerable: 50 }),
    score: Object.freeze({
      chainSteps: 90, maxMultiplier: 8,
      firstExtraLife: 20000, extraLifeEvery: 50000,
      lifeBonus: 5000, partBonus: 2000, goalBonus: 5000
    }),
    flow: Object.freeze({
      coinSteps: 90, countdownSteps: 180, gameOverSteps: 30 * 60, entrySteps: 30 * 60,
      selectSteps: 20 * 60, briefingSteps: 30 * 60, briefingGuard: 40,
      // Long enough for the hymn to reach full orchestra; fire skips it.
      victorySteps: 28 * 60, victoryGuard: 5 * 60, resultSteps: 20 * 60,
      demoTitleSteps: 8 * 60, demoPlaySteps: 14 * 60, demoScoreSteps: 6 * 60, demoStorySteps: 9 * 60
    })
  });
})(globalThis.SL || (globalThis.SL = {}));
