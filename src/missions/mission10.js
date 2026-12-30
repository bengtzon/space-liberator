// Mission 10: The Stopped Clock, the last on Horol, inside the Great Clock. New here:
// pendulums, keys that wind the machines up again, and auditors that can only be hurt
// while time stands still.
(function (SL) {
  'use strict';

  SL.missions[9] = {
    id: 'clock', name: 'THE STOPPED CLOCK', seed: 9907, boss: 'greatclock', pace: 1.97, machines: true,
    sections: [
      { name: 'THE ARCHIVE STREET', seconds: 66, speed: 1.5, shape: { floor: [24, 32] }, look: 44 },
      { name: 'THE PENDULUM HALL', seconds: 70, speed: 1.5, shape: { floor: [24, 32], ceil: [24, 32] }, look: 45 },
      { name: 'THE SPRING WORKS', seconds: 66, speed: 1.6, shape: { floor: [24, 40], ceil: [24, 32] }, look: 46 },
      { name: 'THE HEART OF THE CLOCK', seconds: 48, speed: 1.5, shape: { floor: [24, 32] }, look: 47 },
      { name: 'THE GREAT CLOCK', seconds: 10, speed: 1.4, shape: null, look: 48 }
    ],
    mid: [1, 46],
    arena: [0, 0],

    build(m) {
      const cog = (s, t, side) => m.enemy(s, t, 'cog', side > 0 ? 450 : 90, { side: side || 1 });
      const stamper = (s, t, y) => m.enemy(s, t, 'stamper', y || 110);
      const courier = (s, t, y) => m.enemy(s, t, 'courier', y);
      const winder = (s, t, y) => m.enemy(s, t, 'winder', y || 200);
      const auditor = (s, t, y) => m.enemy(s, t, 'auditor', y || 270);
      const drones = (s, t, y, count) => m.wave(s, t, { count: count || 5, y, amp: 60, speed: 2.8 });
      const gear = (s, t, y, amp) => m.crate(s, t, y || 270, (amp || 150) * 0.8, 270);
      const swing = (s, t, offset) => m.pendulum(s, t, 240, 250, offset || 0);
      const clock = (s, t, side, lift) => m.clockwork(s, t, side || 1, lift || 120);
      // A page once saved stays saved after a restart.
      const cabinet = (s, t, key) => {
        m.fixed('cabinet', s, t, 1, 32, { key });
        m.radio(s, t - 1, 'm10_sheet');
      };

      // Part 1: the archive street. First a key, alone, by a held press.
      m.brief(0, 0.1, 'm10_start');
      m.radio(0, 2, 'm10_street');
      clock(0, 4);
      m.press(0, 6, 1, 280, 0);
      m.radio(0, 7, 'm10_winder');
      winder(0, 8, 160);
      m.carrier(0, 10, 'weapon', 270);
      clock(0, 13, -1);
      m.press(0, 15, -1, 270, 40);
      m.press(0, 17, -1, 270, 100);
      winder(0, 17, 340);
      courier(0, 19, 200);
      m.carrier(0, 21, 'speed', 270);
      clock(0, 24);
      m.belt(0, 26, 400, 780, 1.3);
      drones(0, 27, 180, 5);
      cog(0, 29, 1);
      m.carrier(0, 31, 'module', 270);
      stamper(0, 33);
      clock(0, 35);
      m.gate(0, 37, 60);
      winder(0, 37, 140);
      cabinet(0, 40, 'sheet1');
      courier(0, 43, 160);
      cog(0, 44, -1);
      drones(0, 46, 320, 6);
      m.carrier(0, 48, 'shield', 270);
      clock(0, 50, -1);
      gear(0, 52, 270, 150);
      m.press(0, 54, 1, 300, 30);
      winder(0, 54, 120);
      stamper(0, 56, 130);
      drones(0, 58, 200, 6);
      m.carrier(0, 60, 'weapon', 270);
      courier(0, 62, 300);

      // Part 2: the pendulum hall, and the Warden.
      m.radio(1, 1, 'm10_pendulum');
      clock(1, 3);
      swing(1, 5);
      swing(1, 9, 115);
      courier(1, 7, 420);
      m.carrier(1, 11, 'weapon', 300);
      m.radio(1, 12, 'm10_auditor');
      clock(1, 13);
      auditor(1, 15, 300);
      drones(1, 17, 420, 5);
      m.carrier(1, 19, 'bomb', 300);
      swing(1, 21, 50);
      cog(1, 23, 1);
      clock(1, 25);
      swing(1, 27);
      auditor(1, 28, 380);
      winder(1, 30, 420);
      stamper(1, 32);
      m.carrier(1, 34, 'module', 300);
      // No machine stays on the screen with the Warden.
      courier(1, 39, 400);
      cog(1, 41, 1);
      m.carrier(1, 42, 'weapon', 270);
      m.midboss(1, 46, 'warden', 'THE PENDULUM WARDEN', 270);
      m.radio(1, 46, 'm10_warden');
      drones(1, 52, 200, 6);
      m.carrier(1, 54, 'speed', 270);
      clock(1, 55);
      swing(1, 57);
      cabinet(1, 61, 'sheet2');
      auditor(1, 63, 260);
      courier(1, 65, 420);
      cog(1, 66, 1);

      // Part 3: the spring works.
      m.carrier(2, 25, 'shield', 270);
      m.radio(2, 0.5, 'm10_works');
      clock(2, 2);
      m.gate(2, 4);
      m.press(2, 6, 1, 270, 0);
      winder(2, 6, 180);
      auditor(2, 9, 250);
      m.carrier(2, 11, 'weapon', 270);
      clock(2, 13, -1);
      gear(2, 15, 200, 110);
      gear(2, 17, 340, 110);
      drones(2, 18, 270, 7);
      stamper(2, 20);
      cog(2, 21, -1);
      clock(2, 24);
      m.belt(2, 26, 180, 1040, 1.3);
      m.press(2, 28, 1, 260, 60);
      courier(2, 30, 320);
      winder(2, 31, 120);
      m.carrier(2, 33, 'bomb', 270);
      auditor(2, 35, 300);
      stamper(2, 37, 100);
      drones(2, 39, 340, 6);
      clock(2, 41);
      swing(2, 43);
      m.press(2, 46, -1, 200, 90);
      m.carrier(2, 48, 'module', 270);
      cog(2, 49, 1);
      courier(2, 50, 140);
      m.turret(2, 52, 1);
      winder(2, 53, 300);
      clock(2, 55);
      m.gate(2, 57, 150);
      drones(2, 59, 180, 6);
      m.carrier(2, 62, 'speed', 270);
      auditor(2, 63, 270);

      // Part 4: the heart of the clock.
      m.radio(3, 0.5, 'm10_heart');
      clock(3, 2);
      swing(3, 4, 30);
      m.carrier(3, 6, 'weapon', 300);
      winder(3, 7, 420);
      m.press(3, 10, 1, 280, 0);
      auditor(3, 11, 200);
      clock(3, 14, -1);
      gear(3, 16, 270, 150);
      drones(3, 17, 200, 6);
      cabinet(3, 20, 'sheet3');
      cog(3, 23, 1);
      courier(3, 24, 160);
      m.carrier(3, 26, 'module', 270);
      clock(3, 29);
      m.press(3, 31, 1, 290, 60);
      m.press(3, 33, -1, 220, 140);
      m.gate(3, 36, 80);
      stamper(3, 37);
      drones(3, 39, 340, 6);
      m.carrier(3, 43, 'bomb', 270);

      // The heart is busy.
      swing(2, 37.5, 60);
      swing(3, 12.5, 100);
      auditor(3, 34, 300);

      // Part 5: before the Great Clock.
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm10_boss');
      m.warning(4, 7, 'THE GREAT CLOCK', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));
