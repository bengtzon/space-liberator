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
  const store = SL.settings.createStore(() => window.localStorage);
  const flow = SL.flow.create(Date.now() >>> 0, { store });
  const audio = SL.audio.create();
  // The recordings are plain audio elements, not joined to Web Audio, which would be
  // silent from file://.
  const narrator = SL.narrator.create(SL.voice.create(window.Audio, SL.voiceClips, SL.VERSION), () => audio.muted);
  const renderer = SL.render.create(picture.getContext('2d'), overlay.getContext('2d'), narrator);
  // A joystick press tries to start the sound too; the browser may refuse it.
  const input = SL.input.create(window, () => flow.settings.keys, () => audio.unlock(), () => flow.settings.pad);
  audio.configure(flow.settings);

  // Each layer is drawn to the screen once. By a whole factor the pixels are copied as
  // they are. In between, the field is smoothed, which keeps moving figures even. Text is
  // first enlarged by a whole factor and then fitted, so that it stays sharp.
  const big = SL.gfx.canvas(overlay.width, overlay.height);
  // Without a graphics card the smoothing may cost too much. It is then left out.
  const watch = { last: null, gaps: [], plain: false };
  // Slow is more than the screen's own pace, which its quickest frames show. No screen is
  // taken to be slower than 50 pictures a second.
  // A fast screen that drops a frame now and then is still well above 55 a second.
  const SLOWER = 1.12, SLOWEST_SCREEN_MS = 20.5, FAST_ENOUGH_MS = 18.2, WATCH_FRAMES = 120;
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
    const factor = Math.max(1, Math.ceil(screen.width / overlay.width - 0.001));
    big.width = overlay.width * factor;
    big.height = overlay.height * factor;
    big.getContext('2d').imageSmoothingEnabled = false;
    Object.assign(watch, { last: null, gaps: [], plain: false });
  }
  window.addEventListener('resize', resize);
  resize();

  // Gives up the smoothing of the field if the pictures come too slowly.
  function measure(now) {
    const gap = watch.last === null ? 0 : now - watch.last;
    watch.last = now;
    // Long gaps come from a hidden window, not from slow drawing.
    if (watch.plain || gap <= 0 || gap >= 100 || screen.width % picture.width === 0) return;
    watch.gaps.push(gap);
    if (watch.gaps.length < WATCH_FRAMES) return;
    const average = watch.gaps.reduce((a, b) => a + b, 0) / WATCH_FRAMES;
    const own = watch.gaps.sort((a, b) => a - b)[WATCH_FRAMES / 10];
    watch.plain = average > Math.max(FAST_ENOUGH_MS, Math.min(own, SLOWEST_SCREEN_MS) * SLOWER);
    watch.gaps = [];
  }

  function present() {
    out.imageSmoothingEnabled = screen.width % picture.width !== 0 && !watch.plain;
    out.drawImage(picture, 0, 0, screen.width, screen.height);
    // A whole factor needs no help, and nor does shrinking.
    const whole = screen.width % overlay.width === 0;
    if (whole || big.width === overlay.width) {
      out.imageSmoothingEnabled = !whole;
      out.drawImage(overlay, 0, 0, screen.width, screen.height);
      return;
    }
    const ctx = big.getContext('2d');
    ctx.clearRect(0, 0, big.width, big.height);
    ctx.drawImage(overlay, 0, 0, big.width, big.height);
    out.imageSmoothingEnabled = true;
    out.drawImage(big, 0, 0, screen.width, screen.height);
  }

  // Leaving the window pauses a running game.
  let lostFocus = false;
  window.addEventListener('blur', () => {
    lostFocus = true;
    narrator.focus(false);
  });
  window.addEventListener('focus', () => {
    lostFocus = false;
    narrator.focus(true);
  });
  // A voice would otherwise talk on after the page is gone.
  window.addEventListener('pagehide', () => narrator.focus(false));
  window.addEventListener('pageshow', () => narrator.focus(true));

  let last = null, pending = 0;
  function frame(now) {
    if (last !== null) pending += Math.min(100, now - last);
    last = now;
    input.poll();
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
      flow.needSound = !!flow.settings.padShown && !audio.running;
      renderer.update(flow);
      narrator.update(flow, renderer.radio);
      audio.handle(flow.events, flow, narrator.talking(flow, renderer.radio));
    }
    renderer.draw(flow);
    measure(now);
    present();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})(globalThis.SL);
