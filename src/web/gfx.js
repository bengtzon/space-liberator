// Small drawing helpers: off-screen canvases, sprites and pixel discs.
(function (SL) {
  'use strict';

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // With an outline the image gets one extra pixel on every side.
  function sprite(rows, outline) {
    const pad = outline ? 1 : 0;
    const c = canvas(rows[0].length + pad * 2, rows.length + pad * 2);
    const ctx = c.getContext('2d');
    function each(fn) {
      for (let y = 0; y < rows.length; y++) {
        for (let x = 0; x < rows[y].length; x++) if (rows[y][x] !== '.') fn(x + pad, y + pad, rows[y][x]);
      }
    }
    if (outline) {
      ctx.fillStyle = outline;
      each((x, y) => {
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      });
    }
    each((x, y, key) => {
      ctx.fillStyle = SL.art.PALETTE[key];
      ctx.fillRect(x, y, 1, 1);
    });
    return c;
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

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  SL.gfx = { canvas, sprite, disc, rect };
})(globalThis.SL || (globalThis.SL = {}));
