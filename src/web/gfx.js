// Small drawing helpers: off-screen canvases, sprites, pixel discs and glows.
(function (SL) {
  'use strict';

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // Turns a painted image into a canvas, one rectangle per run of equal pixels.
  function sprite(img) {
    const c = canvas(img.w, img.h);
    const ctx = c.getContext('2d');
    for (let y = 0; y < img.h; y++) {
      let x = 0;
      while (x < img.w) {
        const color = img.px[y * img.w + x];
        let end = x + 1;
        while (end < img.w && img.px[y * img.w + end] === color) end++;
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, end - x, 1);
        }
        x = end;
      }
    }
    return c;
  }

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  // Filled circle built from horizontal runs, so that edges stay hard.
  function disc(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r + r - y * y));
      ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
    }
  }

  // Draws a sprite centred on a point.
  function blit(ctx, img, x, y) {
    ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2));
  }

  // Soft light, made once per colour and size and then added on top of the picture.
  const glows = new Map();
  function glow(ctx, x, y, r, color, strength) {
    const key = color + r;
    let img = glows.get(key);
    if (!img) {
      img = canvas(r * 2 + 1, r * 2 + 1);
      const g = img.getContext('2d');
      g.globalAlpha = 0.09;
      for (let i = 6; i >= 1; i--) disc(g, r, r, r * i / 6, color);
      glows.set(key, img);
    }
    ctx.globalCompositeOperation = 'lighter';
    if (strength !== undefined) ctx.globalAlpha = strength;
    blit(ctx, img, x, y);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  SL.gfx = { canvas, sprite, rect, disc, blit, glow };
})(globalThis.SL || (globalThis.SL = {}));
