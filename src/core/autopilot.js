// Plays the game by itself for the demo. Uses only what is on screen.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;

  SL.autopilot = function (world) {
    const ship = world.ship;
    const ahead = world.drones.filter(d => d.x > ship.x + 10 && d.x < C.width);
    let target = null;
    for (const d of ahead) if (!target || d.x < target.x) target = d;

    let wantY = target ? target.y : 108 + Math.sin(world.time / 50) * 40;
    let wantX = 62 + Math.sin(world.time / 90) * 26;

    // Step aside from anything that is about to arrive.
    for (const d of world.drones) {
      if (d.x > ship.x - 14 && d.x < ship.x + 55 && Math.abs(d.y - ship.y) < 20) {
        wantY = ship.y + (d.y > ship.y ? -30 : 30);
        if (wantY < C.play.top + 12) wantY = ship.y + 30;
        if (wantY > C.play.bottom - 12) wantY = ship.y - 30;
      }
    }

    // Charge for a while, release, then tap a few times.
    const cycle = world.time % 260;
    const fire = cycle < 90 ? true : cycle % 12 < 4;
    return {
      up: wantY < ship.y - 2, down: wantY > ship.y + 2,
      left: wantX < ship.x - 3, right: wantX > ship.x + 3,
      fire
    };
  };
})(globalThis.SL || (globalThis.SL = {}));
