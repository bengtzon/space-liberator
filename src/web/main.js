// Wires the parts together and runs the fixed-step loop.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const STEP = 1000 / C.stepsPerSecond;

  const screen = document.getElementById('screen');
  const out = screen.getContext('2d');
  const picture = SL.gfx.canvas(C.width, C.height);
  const renderer = SL.render.create(picture.getContext('2d'));
  const audio = SL.audio.create();
  const input = SL.input.create(window, () => audio.unlock());
  const flow = SL.flow.create(Date.now() >>> 0);

  // Whole-number scaling keeps every pixel sharp.
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.max(1, Math.floor(Math.min(window.innerWidth * dpr / C.width, window.innerHeight * dpr / C.height)));
    screen.width = C.width * scale;
    screen.height = C.height * scale;
    screen.style.width = screen.width / dpr + 'px';
    screen.style.height = screen.height / dpr + 'px';
    out.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);
  resize();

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
      if (keys.mute) audio.toggleMute();
      if (lostFocus && (flow.state === 'countdown' || flow.state === 'playing')) {
        if (!flow.paused) keys.pause = true;
        lostFocus = false;
      }
      SL.flow.step(flow, keys);
      renderer.update(flow);
      audio.handle(flow.events);
    }
    renderer.draw(flow);
    out.drawImage(picture, 0, 0, screen.width, screen.height);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})(globalThis.SL);
