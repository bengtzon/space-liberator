// Wires the parts together and runs the fixed-step loop.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const STEP = 1000 / C.stepsPerSecond;

  const screen = document.getElementById('screen');
  const out = screen.getContext('2d');
  const picture = SL.gfx.canvas(C.width, C.height);
  const renderer = SL.render.create(picture.getContext('2d'));
  const store = SL.settings.createStore(() => window.localStorage);
  const flow = SL.flow.create(Date.now() >>> 0, { store });
  const audio = SL.audio.create();
  const input = SL.input.create(window, () => flow.settings.keys, () => audio.unlock());
  audio.configure(flow.settings);

  // The picture is first enlarged by a whole factor, so that pixels stay sharp, and then
  // fitted to the window.
  const big = SL.gfx.canvas(C.width, C.height);
  let factor = 1;
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    let scale = Math.min(window.innerWidth * dpr / C.width, window.innerHeight * dpr / C.height);
    scale = Math.max(0.25, scale);
    // A whole factor is used as it is when it fills nearly as much.
    if (scale >= 1 && scale - Math.floor(scale) < 0.08) scale = Math.floor(scale);
    screen.width = Math.round(C.width * scale);
    screen.height = Math.round(C.height * scale);
    screen.style.width = screen.width / dpr + 'px';
    screen.style.height = screen.height / dpr + 'px';
    factor = Math.max(1, Math.ceil(scale - 0.001));
    big.width = C.width * factor;
    big.height = C.height * factor;
    big.getContext('2d').imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);
  resize();

  function present() {
    if (screen.width === big.width) {
      out.imageSmoothingEnabled = false;
      out.drawImage(picture, 0, 0, screen.width, screen.height);
      return;
    }
    big.getContext('2d').drawImage(picture, 0, 0, big.width, big.height);
    out.imageSmoothingEnabled = true;
    out.drawImage(big, 0, 0, screen.width, screen.height);
  }

  function toggleFullscreen() {
    try {
      const done = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (done && done.catch) done.catch(() => {});
    } catch (e) {
      // Full screen is a convenience; the game goes on without it.
    }
  }
  // Full screen is only allowed directly from a key press.
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !(flow.menu && flow.menu.waiting)) {
      toggleFullscreen();
    }
  });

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
