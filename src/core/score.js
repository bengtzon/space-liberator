// All score rules live here, so a high score list can be added later.
(function (SL) {
  'use strict';
  const RULES = SL.CONFIG.score;

  SL.score = {
    create() {
      return { points: 0, multiplier: 1, chain: 0, nextExtraLife: RULES.firstExtraLife };
    },
    step(score) {
      if (score.chain > 0 && --score.chain === 0) score.multiplier = 1;
    },
    // Registers a kill and returns { gained, extraLives }.
    kill(score, basePoints) {
      if (score.chain > 0) score.multiplier = Math.min(RULES.maxMultiplier, score.multiplier + 1);
      score.chain = RULES.chainSteps;
      const gained = basePoints * score.multiplier;
      score.points += gained;
      let extraLives = 0;
      // Only so many per game: otherwise replaying a checkpoint could go on for ever.
      const last = RULES.firstExtraLife + RULES.extraLifeEvery * (RULES.maxExtraLives - 1);
      while (score.points >= score.nextExtraLife && score.nextExtraLife <= last) {
        extraLives++;
        score.nextExtraLife += RULES.extraLifeEvery;   // 30 000, 70 000, 110 000, ...
      }
      return { gained, extraLives };
    },
    breakChain(score) {
      score.chain = 0;
      score.multiplier = 1;
    }
  };
})(globalThis.SL || (globalThis.SL = {}));
