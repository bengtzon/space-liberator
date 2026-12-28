// Tuning values. Times are in fixed steps (60 per second), distances in internal pixels.
(function (SL) {
  'use strict';
  SL.CONFIG = Object.freeze({
    width: 384,
    height: 216,
    stepsPerSecond: 60,
    screenShake: true,
    play: Object.freeze({ top: 14, bottom: 202 }),
    ship: Object.freeze({
      startX: 60, startY: 108, speed: 2.2,
      halfW: 14, halfH: 6,          // visible size, used for screen clamping
      hitW: 6, hitH: 4,             // hurtbox
      lives: 3, deathSteps: 90, invulnerableSteps: 120
    }),
    shot: Object.freeze({ speed: 7, w: 9, h: 3, damage: 1, cooldown: 7 }),
    charge: Object.freeze({
      delay: 10,                    // holding shorter than this is a tap
      fullSteps: 72,                // 1.2 s
      minRatio: 0.3,                // below this, releasing fires nothing extra
      damage: 10, speed: 6
    }),
    drone: Object.freeze({ w: 13, h: 11, hp: 1, points: 100 }),
    score: Object.freeze({
      chainSteps: 90, maxMultiplier: 8,
      firstExtraLife: 20000, extraLifeEvery: 50000
    }),
    flow: Object.freeze({
      coinSteps: 90, countdownSteps: 180, gameOverSteps: 30 * 60,
      demoTitleSteps: 7 * 60, demoPlaySteps: 16 * 60
    })
  });
})(globalThis.SL || (globalThis.SL = {}));
