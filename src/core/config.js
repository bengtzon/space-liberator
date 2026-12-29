// Tuning values. Times are in fixed steps (60 per second), distances in internal pixels.
(function (SL) {
  'use strict';
  SL.VERSION = '1.0.0';
  SL.CONFIG = Object.freeze({
    width: 640,
    height: 360,
    stepsPerSecond: 60,
    play: Object.freeze({ top: 18, bottom: 340 }),
    ship: Object.freeze({
      startX: 100, startY: 180, speed: 3.0, speedStep: 0.45, maxSpeedLevel: 3,
      halfW: 17, halfH: 8,          // visible size, used for screen clamping
      maxX: 550,                    // enemies enter to the right of this, never on the ship
      hitW: 6, hitH: 4,             // hurtbox
      lives: 3, maxLives: 9, deathSteps: 100, invulnerableSteps: 120, shieldGrace: 60
    }),
    shot: Object.freeze({ speed: 11, w: 14, h: 4, damage: 1, cooldown: 7 }),
    charge: Object.freeze({
      delay: 10,                    // holding shorter than this is a tap
      fullSteps: 72,                // 1.2 s
      minRatio: 0.3,                // below this, releasing fires nothing extra
      damage: 10, speed: 9
    }),
    bomb: Object.freeze({ start: 2, max: 3, damage: 14, cooldown: 70, invulnerable: 50 }),
    score: Object.freeze({
      chainSteps: 90, maxMultiplier: 8,
      firstExtraLife: 20000, extraLifeEvery: 50000,
      lifeBonus: 5000, partBonus: 2000
    }),
    flow: Object.freeze({
      coinSteps: 90, countdownSteps: 180, gameOverSteps: 30 * 60, entrySteps: 30 * 60,
      victorySteps: 11 * 60,
      demoTitleSteps: 8 * 60, demoPlaySteps: 15 * 60, demoScoreSteps: 7 * 60
    })
  });
})(globalThis.SL || (globalThis.SL = {}));
