// How the Jailer looks: a chain of armoured segments and a head with two jaws.
(function (SL) {
  'use strict';
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;
  const C = SL.CONFIG;

  function create(sprites) {
    function draw(ctx, world, time) {
      const b = world.boss;
      const fly = b.phase === 1;
      // Tail first, so the body overlaps towards the head.
      const count = fly ? b.pods.length : 5;
      for (let i = count - 1; i >= 0; i--) {
        const p = b.pods[i];
        const lit = fly && p.hp > 0;
        const img = p.flash > 2 ? sprites.white[lit ? 'pod' : 'segment'] : sprites[lit ? 'pod' : 'segment'];
        gfx.blit(ctx, img, p.x, p.y);
        if (lit) {
          gfx.glow(ctx, p.x, p.y, 18, R.orange[4]);
          if (p.charging) {
            gfx.glow(ctx, p.x, p.y, 30, SL.art.BULLET.glow);
            gfx.disc(ctx, p.x, p.y, 4 + time % 4, SL.art.BULLET.glow);
          }
        }
      }
      // The head is drawn facing left and mirrored when it flies to the right.
      const right = Math.cos(b.angle) > 0.2;
      const x = Math.round(b.x), y = Math.round(b.y);
      const gape = b.phase === 3 ? Math.round(b.open * 24) : b.mode === 'charge' ? 10 : 3 + Math.round(Math.sin(time / 12) * 2);
      ctx.save();
      if (right) {
        ctx.translate(x * 2, 0);
        ctx.scale(-1, 1);
      }
      const flash = b.head.flash > 2;
      if (b.phase === 3 && b.core.hp > 0) {
        gfx.glow(ctx, x - 22, y, 34 + gape, R.red[4]);
        const core = b.core.flash > 2 ? sprites.white.jailerCore : sprites.jailerCore;
        gfx.blit(ctx, core[Math.floor(time / 10) % 2], x - 22, y);
      }
      gfx.blit(ctx, flash ? sprites.white.jawTop : sprites.jawTop, x - 4, y - 17 - gape);
      gfx.blit(ctx, flash ? sprites.white.jawLow : sprites.jawLow, x - 4, y + 17 + gape);
      if (b.phase === 2 && b.head.hp > 0) {
        for (const dy of [-18 - gape, 18 + gape]) gfx.glow(ctx, x - 6, y + dy, 16, R.gold[5]);
      }
      ctx.restore();

      // Where it is going to charge, and where it will come back.
      const marked = b.mode === 'aim' && b.modeT >= 24 || b.mode === 'wheel' || b.mode === 'return';
      if (b.phase === 2 && marked && Math.floor(time / 5) % 2) {
        for (let px = 20; px < C.width - 100; px += 34) {
          gfx.rect(ctx, px, b.targetY - 36, 16, 3, R.gold[5]);
          gfx.rect(ctx, px, b.targetY + 33, 16, 3, R.gold[5]);
        }
      }
    }

    function smoke(world, effects, clock) {
      const b = world.boss;
      if (clock % 6) return;
      if (b.phase === 1) {
        for (const p of b.pods) if (p.hp <= 0 && (clock / 6 + p.y) % 4 < 1) effects.smoke(p.x, p.y, 1, 16);
      } else if (b.head.hp < b.head.maxHp / 2 || b.core.hp < b.core.maxHp / 2) effects.smoke(b.x + 20, b.y - 16, 1, 30);
    }

    return { draw, smoke };
  }

  SL.jailerArt = { create };
})(globalThis.SL || (globalThis.SL = {}));
