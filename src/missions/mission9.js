// Mission 9: The Counted Minute, the first on Horol. Time is taught without a stop: first
// a clockwork and one cog with nothing about, then a few couriers, then all at once.
(function (SL) {
  'use strict';

  SL.missions[8] = {
    id: 'minutes', name: 'THE COUNTED MINUTE', seed: 9203, boss: 'abacus', pace: 1.95, machines: true,
    sections: [
      { name: 'THE MINUTE SQUARE', seconds: 68, speed: 1.5, shape: { floor: [24, 32] }, look: 39 },
      { name: 'THE BELT HALL', seconds: 70, speed: 1.5, shape: { floor: [24, 32], ceil: [24, 32] }, look: 40 },
      { name: 'THE COG SHAFT', seconds: 66, speed: 1.6, shape: { floor: [24, 40], ceil: [24, 32] }, look: 41 },
      { name: 'THE COUNTING HOUSE', seconds: 48, speed: 1.5, shape: { floor: [24, 32] }, look: 42 },
      { name: 'THE ABACUS ROOM', seconds: 10, speed: 1.4, shape: null, look: 43 }
    ],
    mid: [1, 46],
    arena: [0, 0],

    build(m) {
      const cog = (s, t, side) => m.enemy(s, t, 'cog', side > 0 ? 450 : 90, { side: side || 1 });
      const stamper = (s, t, y) => m.enemy(s, t, 'stamper', y || 110);
      const courier = (s, t, y) => m.enemy(s, t, 'courier', y);
      const drones = (s, t, y, count) => m.wave(s, t, { count: count || 5, y, amp: 60, speed: 2.8 });
      const gear = (s, t, y, amp) => m.crate(s, t, y || 270, (amp || 150) * 0.6, 320);
      const clock = (s, t, side, lift) => m.clockwork(s, t, side || 1, lift || 120);
      // A counter once shut off stays off after a restart.
      const counter = (s, t, key) => {
        m.fixed('counter', s, t, 1, 32, { key });
        m.radio(s, t - 1, 'm9_counter');
      };

      // Part 1: the Minute Square. A dial, one great cog, and all the time in the world.
      m.brief(0, 0.1, 'm9_start');
      clock(0, 3.5);
      m.hint(0, 3.5, 'SHOOT THE STOP CLOCK TO STOP THE MACHINES');
      gear(0, 6, 270, 170);
      m.carrier(0, 10, 'weapon', 270);
      // Then a light foe at a time.
      m.radio(0, 12, 'm9_courier');
      courier(0, 14, 160);
      courier(0, 17, 300);
      m.radio(0, 19, 'm9_press');
      clock(0, 20, -1);
      m.press(0, 22, 1, 280, 0);
      m.press(0, 24, 1, 280, 80);
      courier(0, 25, 140);
      m.carrier(0, 27, 'speed', 270);
      // And then everything at once.
      clock(0, 30);
      m.press(0, 32, -1, 260, 40);
      gear(0, 34, 320, 110);
      cog(0, 33, 1);
      drones(0, 35, 200, 5);
      m.carrier(0, 37, 'module', 270);
      counter(0, 40, 'counter1');
      cog(0, 43, 1);
      cog(0, 44, -1);
      clock(0, 46, -1);
      m.gate(0, 48);
      stamper(0, 50);
      drones(0, 52, 340, 6);
      m.carrier(0, 54, 'shield', 270);
      courier(0, 56, 200);
      courier(0, 57, 340);
      clock(0, 59);
      m.press(0, 61, 1, 300, 0);
      m.press(0, 61, -1, 200, 120);
      drones(0, 63, 270, 6);
      m.carrier(0, 66, 'weapon', 270);

      // Part 2: the belt hall, and the Time Clock.
      m.radio(1, 1, 'm9_belt');
      clock(1, 3);
      m.belt(1, 5, 390, 1040, 1.3);
      courier(1, 7, 150);
      stamper(1, 9);
      drones(1, 11, 200, 5);
      m.carrier(1, 13, 'weapon', 270);
      clock(1, 15, -1);
      m.press(1, 17, -1, 280, 0);
      m.press(1, 19, -1, 280, 60);
      cog(1, 18, 1);
      cog(1, 20, 1);
      courier(1, 22, 330);
      stamper(1, 24);
      m.carrier(1, 25, 'shield', 270);
      m.carrier(1, 26, 'bomb', 270);
      clock(1, 25.5);
      // Early enough to have left the screen before the Time Clock holds it.
      m.belt(1, 27, 170, 780, 1.2);
      m.press(1, 33, 1, 250, 20);
      drones(1, 32, 340, 6);
      stamper(1, 35, 130);
      m.carrier(1, 37, 'module', 270);
      cog(1, 38, -1);
      courier(1, 40, 250);
      m.carrier(1, 42, 'weapon', 270);
      m.midboss(1, 46, 'timeclock', 'THE TIME CLOCK', 270);
      m.radio(1, 46, 'm9_timeclock');
      drones(1, 52, 200, 6);
      m.carrier(1, 54, 'speed', 270);
      clock(1, 55);
      gear(1, 57, 270, 160);
      counter(1, 61, 'counter2');
      courier(1, 63, 180);
      cog(1, 65, 1);
      cog(1, 66, -1);

      // Part 3: the cog shaft.
      m.radio(2, 0.5, 'm9_shaft');
      clock(2, 2);
      m.gate(2, 4);
      gear(2, 7, 270, 140);
      cog(2, 8, 1);
      courier(2, 10, 200);
      m.carrier(2, 12, 'weapon', 270);
      clock(2, 14, -1);
      gear(2, 16, 200, 100);
      m.carrier(2, 18, 'shield', 270);
      drones(2, 19, 270, 7);
      stamper(2, 21);
      cog(2, 23, -1);
      cog(2, 24, 1);
      clock(2, 26);
      m.gate(2, 28, 100);
      m.gate(2, 32, 200);
      courier(2, 30, 270);
      m.carrier(2, 34, 'bomb', 270);
      stamper(2, 36, 100);
      stamper(2, 38, 160);
      drones(2, 40, 340, 6);
      clock(2, 42);
      m.press(2, 44, 1, 280, 0);
      m.press(2, 45.5, -1, 240, 90);
      m.press(2, 47, 1, 280, 160);
      m.carrier(2, 50, 'module', 270);
      cog(2, 51, 1);
      courier(2, 52, 140);
      courier(2, 53, 330);
      m.turret(2, 55, 1);
      gear(2, 57, 270, 170);
      drones(2, 59, 180, 6);
      m.carrier(2, 62, 'speed', 270);
      drones(2, 63, 330, 6);

      // Part 4: the counting house.
      m.radio(3, 0.5, 'm9_house');
      clock(3, 2);
      m.belt(3, 4, 410, 780, 1.3);
      stamper(3, 5);
      m.carrier(3, 7, 'weapon', 270);
      m.press(3, 10, -1, 270, 0);
      courier(3, 11, 300);
      cog(3, 13, 1);
      clock(3, 15, -1);
      gear(3, 17, 270, 150);
      drones(3, 18, 200, 6);
      counter(3, 21, 'counter3');
      stamper(3, 24, 140);
      courier(3, 25, 160);
      m.carrier(3, 27, 'module', 270);
      clock(3, 29);
      m.press(3, 31, 1, 300, 60);
      m.press(3, 33, -1, 220, 140);
      m.gate(3, 36, 50);
      drones(3, 37, 340, 6);
      cog(3, 39, -1);
      m.turret(3, 40, 1);
      m.carrier(3, 43, 'bomb', 270);

      // Part 5: before the Abacus.
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm9_boss');
      m.warning(4, 7, 'THE ABACUS', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));
