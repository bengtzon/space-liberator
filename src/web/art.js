// Palette and a small pixel painter. An image is { w, h, px } where px holds colour
// strings or null. No canvas here, so all art can be checked by tests.
(function (SL) {
  'use strict';

  function hex(rgb) {
    return '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  }
  function parse(c) {
    const n = parseInt(c.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  // Eight shades from dark to light through the given anchor colours.
  function ramp(anchors) {
    const out = [];
    for (let i = 0; i < 8; i++) {
      const t = i / 7 * (anchors.length - 1);
      const a = Math.min(anchors.length - 2, Math.floor(t));
      const c0 = parse(anchors[a]), c1 = parse(anchors[a + 1]);
      out.push(hex(c0.map((v, k) => v + (c1[k] - v) * (t - a))));
    }
    return out;
  }

  const RAMPS = {
    steel: ramp(['#141a2c', '#3b4a6b', '#7a8fb4', '#c4d4ea']),
    hull: ramp(['#2a3350', '#6b7da4', '#b4c6e0', '#ffffff']),
    gun: ramp(['#0e1018', '#2b3040', '#4f586c', '#8b96ac']),
    orange: ramp(['#3a1206', '#a3360d', '#ff8a2a', '#ffd489']),
    gold: ramp(['#3c2404', '#9a6a0c', '#ffc22e', '#fff6b0']),
    red: ramp(['#2e0610', '#8c1426', '#e8333f', '#ff9c8c']),
    rust: ramp(['#1e0f0c', '#59301f', '#9b5b36', '#d9a06a']),
    olive: ramp(['#12160a', '#384420', '#6d7f36', '#b9c670']),
    green: ramp(['#04201a', '#0d6a42', '#2fc46a', '#b6ffb8']),
    teal: ramp(['#041c24', '#0e5560', '#259c98', '#8fe8d4']),
    cyan: ramp(['#06223c', '#1270a8', '#35d2ff', '#d8fbff']),
    blue: ramp(['#080c36', '#1c2e96', '#3f6cf0', '#a8c8ff']),
    violet: ramp(['#120a2a', '#35206a', '#6a52b8', '#b8a8ee']),
    smoke: ramp(['#14151c', '#363a47', '#666c7c', '#a9aebb']),
    night: ramp(['#04050c', '#0a0d20', '#141a36', '#232c50']),
    deep: ramp(['#05070f', '#0b1620', '#122832', '#1d3d46']),
    dusk: ramp(['#07040e', '#150c24', '#271838', '#3d2850']),
    ember: ramp(['#0a0406', '#1c090c', '#341014', '#55191a'])
  };
  // Enemy bullets alone use this magenta, always with a dark rim.
  const BULLET = Object.freeze({ core: '#ffe4fa', glow: '#ff2fd0', rim: '#2b0022' });
  const BASE = Object.freeze({ black: '#000000', white: '#ffffff', outline: '#07060f' });

  const PALETTE = [...new Set([].concat(...Object.values(RAMPS), Object.values(BULLET), Object.values(BASE)))];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function image(w, h) {
    return { w, h, px: new Array(w * h).fill(null) };
  }

  // Picks a shade for a level 0..1, dithering between neighbouring shades.
  function shade(name, level, x, y, dither) {
    const r = RAMPS[name];
    const t = Math.max(0, Math.min(7, level * 7));
    const jitter = dither === 0 ? 0.5 : 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.7;
    return r[Math.max(0, Math.min(7, Math.floor(t + jitter)))];
  }

  const METALS = new Set(['steel', 'hull', 'gun', 'violet', 'rust', 'olive']);

  function painter(w, h) {
    const img = image(w, h);
    const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h;

    function set(x, y, color) {
      x = Math.round(x);
      y = Math.round(y);
      if (inside(x, y)) img.px[y * w + x] = color;
    }

    // Fills a mask with a lit, bevelled surface. Light comes from the upper left.
    // box: [x0, y0, x1, y1] that holds the whole shape, so that only that is searched.
    function fill(test, name, level, opts, box) {
      opts = opts || {};
      let minY = h, maxY = 0;
      const mask = new Uint8Array(w * h);
      const x0 = box ? Math.max(0, Math.floor(box[0])) : 0, y0 = box ? Math.max(0, Math.floor(box[1])) : 0;
      const x1 = box ? Math.min(w, Math.ceil(box[2]) + 1) : w, y1 = box ? Math.min(h, Math.ceil(box[3]) + 1) : h;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          if (!test(x, y)) continue;
          mask[y * w + x] = 1;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      const has = (x, y) => inside(x, y) && mask[y * w + x] === 1;
      const bevel = opts.bevel === undefined ? 0.22 : opts.bevel;
      const grad = opts.grad === undefined ? 0.28 : opts.grad;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          if (!mask[y * w + x]) continue;
          let l = level + grad * (0.5 - (y - minY) / Math.max(1, maxY - minY));
          if (!has(x, y - 1)) l += bevel;
          else if (!has(x, y - 2)) l += bevel * 0.45;
          if (!has(x - 1, y)) l += bevel * 0.6;
          if (!has(x, y + 1)) l -= bevel;
          else if (!has(x, y + 2)) l -= bevel * 0.45;
          if (!has(x + 1, y)) l -= bevel * 0.6;
          if (METALS.has(name) && bevel > 0) {
            // A slanting glint across the metal, and warm light reflected from below.
            const glint = (x + y * 2) % 29;
            if (glint < 2 && has(x, y - 1) && has(x, y + 1)) l += glint ? 0.09 : 0.17;
            if (!has(x, y + 1) && has(x, y - 2) && (x + y) % 3) {
              img.px[y * w + x] = RAMPS.orange[3];
              continue;
            }
          }
          img.px[y * w + x] = shade(name, l, x, y, opts.dither);
        }
      }
    }

    const api = {
      img, set, fill,
      rect(x0, y0, rw, rh, name, level, opts) {
        fill((x, y) => x >= x0 && x < x0 + rw && y >= y0 && y < y0 + rh, name, level, opts, [x0, y0, x0 + rw, y0 + rh]);
      },
      poly(points, name, level, opts) {
        fill((x, y) => {
          const cx = x + 0.5, cy = y + 0.5;
          let odd = false;
          for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
            const [ax, ay] = points[i], [bx, by] = points[j];
            if ((ay > cy) !== (by > cy) && cx < (bx - ax) * (cy - ay) / (by - ay) + ax) odd = !odd;
          }
          return odd;
        }, name, level, opts, [Math.min(...points.map(p => p[0])), Math.min(...points.map(p => p[1])),
          Math.max(...points.map(p => p[0])), Math.max(...points.map(p => p[1]))]);
      },
      ellipse(cx, cy, rx, ry, name, level, opts) {
        fill((x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1, name, level, opts, [cx - rx - 1, cy - ry - 1, cx + rx, cy + ry]);
      },
      // A lit ball.
      sphere(cx, cy, r, name, level) {
        level = level === undefined ? 0.5 : level;
        for (let y = Math.floor(cy - r); y <= cy + r; y++) {
          for (let x = Math.floor(cx - r); x <= cx + r; x++) {
            const dx = (x + 0.5 - cx) / r, dy = (y + 0.5 - cy) / r;
            const d = dx * dx + dy * dy;
            if (d > 1 || !inside(x, y)) continue;
            const lambert = -dx * 0.5 - dy * 0.62 + Math.sqrt(1 - d) * 0.6;
            img.px[y * w + x] = shade(name, level + (lambert - 0.3) * 0.62, x, y);
          }
        }
      },
      line(x0, y0, x1, y1, color) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
      },
      // A panel seam: dark line with a light edge under it.
      seam(x0, y0, x1, y1, name) {
        api.line(x0, y0, x1, y1, RAMPS[name][1]);
        if (Math.abs(y1 - y0) < Math.abs(x1 - x0)) api.line(x0, y0 + 1, x1, y1 + 1, RAMPS[name][6]);
        else api.line(x0 + 1, y0, x1 + 1, y1, RAMPS[name][5]);
      },
      // A small glowing lamp.
      lamp(x, y, name, big) {
        const r = RAMPS[name];
        set(x, y, r[7]);
        set(x + 1, y, r[5]);
        if (big) {
          set(x, y + 1, r[5]);
          set(x + 1, y + 1, r[4]);
          set(x - 1, y, r[3]);
          set(x, y - 1, r[3]);
        }
      },
      // One dark pixel around everything, so figures stand out from the background.
      outline(color) {
        const src = img.px.slice();
        const at = (x, y) => (inside(x, y) ? src[y * w + x] : null);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (!src[y * w + x] && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) {
              img.px[y * w + x] = color || BASE.outline;
            }
          }
        }
        return img;
      }
    };
    return api;
  }

  function flipV(img) {
    const out = image(img.w, img.h);
    for (let y = 0; y < img.h; y++) {
      for (let x = 0; x < img.w; x++) out.px[y * img.w + x] = img.px[(img.h - 1 - y) * img.w + x];
    }
    return out;
  }

  // A solid silhouette, used to flash things that are hit.
  function silhouette(img, color) {
    return { w: img.w, h: img.h, px: img.px.map(p => (p ? color : null)) };
  }

  SL.art = { RAMPS, BULLET, BASE, PALETTE, image, painter, shade, flipV, silhouette };
})(globalThis.SL || (globalThis.SL = {}));
