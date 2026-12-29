// Wires the parts together and runs the fixed-step loop.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const STEP = 1000 / C.stepsPerSecond;

  const screen = document.getElementById('screen');
  const out = screen.getContext('2d');
  // Two layers: the field, and on top of it text and menus, which are laid out smaller
  // so that they stay as large on the screen as the field grows.
  const picture = SL.gfx.canvas(C.width, C.height);
  const overlay = SL.gfx.canvas(C.ui.width, C.ui.height);
  const renderer = SL.render.create(picture.getContext('2d'), overlay.getContext('2d'));
  const store = SL.settings.createStore(() => window.localStorage);
  const flow = SL.flow.create(Date.now() >>> 0, { store });
  const audio = SL.audio.create();
  const input = SL.input.create(window, () => flow.settings.keys, () => audio.unlock());
  audio.configure(flow.settings);

  // Each layer is first enlarged by a whole factor, so that pixels stay sharp and even,
  // and then fitted to the window.
  const layers = [picture, overlay].map(source => ({ source, big: SL.gfx.canvas(source.width, source.height) }));
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    let scale = Math.min(window.innerWidth * dpr / C.width, window.innerHeight * dpr / C.height);
    scale = Math.max(0.2, scale);
    // A whole factor is used as it is when it fills nearly as much.
    if (scale >= 1 && scale - Math.floor(scale) < 0.08) scale = Math.floor(scale);
    screen.width = Math.round(C.width * scale);
    screen.height = Math.round(C.height * scale);
    screen.style.width = screen.width / dpr + 'px';
    screen.style.height = screen.height / dpr + 'px';
    for (const layer of layers) {
      const factor = Math.max(1, Math.ceil(screen.width / layer.source.width - 0.001));
      layer.big.width = layer.source.width * factor;
      layer.big.height = layer.source.height * factor;
      layer.big.getContext('2d').imageSmoothingEnabled = false;
    }
  }
  window.addEventListener('resize', resize);
  resize();

  function present() {
    for (const { source, big } of layers) {
      // A whole factor needs no help, and nor does shrinking a layer that was not enlarged.
      if (screen.width % source.width === 0 || big.width === source.width) {
        out.imageSmoothingEnabled = screen.width % source.width !== 0;
        out.drawImage(source, 0, 0, screen.width, screen.height);
        continue;
      }
      const ctx = big.getContext('2d');
      ctx.clearRect(0, 0, big.width, big.height);
      ctx.drawImage(source, 0, 0, big.width, big.height);
      out.imageSmoothingEnabled = true;
      out.drawImage(big, 0, 0, screen.width, screen.height);
    }
  }

  // Leaving the window pauses a running game.
  let lostFocus = false;
  window.addEventListener('blur', () => { lostFocus = true; });
  window.addEventListener('focus', () => { lostFocus = false; });

  let last = null, pending = 0;
  function frame(now) {
    if (last !== null) pending += Math.min(100, now - last);
    last = now;
    // Half a millisecond of slack avoids stutter on screens running at 60 Hz.
    while (pending >= STEP - 0.5) {
      pending -= STEP;
      const keys = input.read();
      if (keys.mute && !(flow.menu && flow.menu.waiting)) audio.toggleMute();
      if (lostFocus && flow.state === 'playing') {
        if (!flow.paused) keys.pause = true;
        lostFocus = false;
      }
      SL.flow.step(flow, keys);
      renderer.update(flow);
      audio.handle(flow.events, flow);
    }
    renderer.draw(flow);
    present();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})(globalThis.SL);
