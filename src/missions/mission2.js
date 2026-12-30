// Mission 2: Surface of Orune. Through the storm, over the ruined city and the canyon to
// the prison camp.
(function (SL) {
  'use strict';

  SL.missions[1] = {
    id: 'surface', name: 'SURFACE OF ORUNE', seed: 7311, boss: 'jailer', pace: 0.95,
    sections: [
      { name: 'STORM CLOUDS', seconds: 46, speed: 1.8, shape: null, look: 5 },
      { name: 'RUINS OF LUME', seconds: 66, speed: 1.8, shape: { floor: [48, 160], blocky: true }, look: 6 },
      { name: 'THE CANYON', seconds: 66, speed: 1.8, shape: { floor: [56, 104], ceil: [56, 104] }, look: 7 },
      { name: 'PRISON CAMP', seconds: 52, speed: 1.5, shape: { floor: [40, 72] }, look: 8 },
      { name: 'THE YARD', seconds: 10, speed: 1.5, shape: { floor: [32, 40] }, look: 8 }
    ],
    mid: [2, 30],
    arena: [24, 0],

    build(m) {
      const walker = (s, t) => m.fixed('walker', s, t, 1, 20);
      const silo = (s, t, side) => m.fixed('silo', s, t, side || 1, 15);
      const borer = (s, t, side) => m.fixed('borer', s, t, side, -22);
      const kites = (s, t, list) => list.forEach((y, i) => m.enemy(s, t + i * 0.4, 'kite', y));

      // Part 1: the storm. Gusts and lightning.
      m.brief(0, 0.1, 'm2_start');
      kites(0, 2, [100, 140, 180]);
      m.carrier(0, 3, 'weapon', 300);
      m.wave(0, 5, { count: 7, amp: 90 });
      m.carrier(0, 6, 'module', 200);
      m.radio(0, 7, 'm2_wind');
      m.wind(0, 8, 1.5, 3.5);
      kites(0, 9, [440, 400, 360]);
      m.lightning(0, 12, 0);
      m.lightning(0, 13.5, 120);
      m.enemy(0, 14, 'sparker', 180);
      m.carrier(0, 16, 'speed', 340);
      m.wave(0, 17, { count: 8, y: 270, amp: 140, mirrored: true });
      m.wind(0, 20, -1.7, 3.5);
      kites(0, 21, [90, 450, 130, 410]);
      m.lightning(0, 24, 0);
      m.carrier(0, 25, 'shield', 270);
      m.enemy(0, 26, 'sparker', 360);
      m.enemy(0, 27, 'sparker', 150);
      m.enemy(0, 30, 'hunter', 200);
      m.enemy(0, 30.6, 'hunter', 340);
      m.carrier(0, 32, 'weapon', 270);
      m.lightning(0, 33, -60);
      m.lightning(0, 34, 60);
      m.lightning(0, 35, 180);
      m.carrier(0, 37, 'bomb', 220);
      m.wave(0, 38, { count: 9, amp: 80 });
      m.raider(0, 40);
      kites(0, 42, [120, 270, 420]);

      // More in the open sky.
      for (const [t, y] of [[4, 420], [11, 120], [15, 430], [19, 100], [23, 420], [29, 130], [36, 420], [44, 110]]) {
        m.wave(0, t, { count: 6, y, amp: 34 });
      }
      m.carrier(2, 37, 'shield', 270);
      // A little harder than the first mission.
      walker(3, 24);
      silo(3, 34);
      m.turret(1, 33, 1);
      m.turret(3, 40, 1);
      m.raider(2, 18);
      m.raider(3, 12);

      // Part 2: the ruined city. Falling blocks, walkers and silos.
      m.radio(1, 0.5, 'm2_city');
      m.carrier(1, 2, 'shield', 270);
      walker(1, 3);
      m.wave(1, 5, { count: 7, y: 130, amp: 40 });
      m.fall(1, 7, 90, 72, 56);
      silo(1, 9);
      m.carrier(1, 10, 'weapon', 150);
      walker(1, 12);
      m.fall(1, 14, 130, 80, 48);
      m.fall(1, 15.5, 70, 64, 64);
      kites(1, 17, [100, 160, 220]);
      m.turret(1, 20, 1);
      m.carrier(1, 21, 'speed', 180);
      silo(1, 23);
      m.raider(1, 24);
      m.enemy(1, 26, 'sparker', 140);
      walker(1, 28);
      m.carrier(1, 29, 'module', 160);
      m.fall(1, 31, 100, 96, 48);
      m.wind(1, 32, 1.2, 3);
      m.enemy(1, 34, 'guard', 160);
      m.carrier(1, 36, 'bomb', 140);
      m.radio(1, 38, 'm2_kest');
      m.event(1, 38, w => SL.allies.kest(w, 30));
      m.wave(1, 39, { count: 9, y: 150, amp: 60 });
      silo(1, 41);
      walker(1, 43);
      m.enemy(1, 45, 'hunter', 130);
      m.enemy(1, 45.6, 'hunter', 230);
      m.fall(1, 47, 80, 72, 56);
      m.fall(1, 48.5, 150, 72, 56);
      m.turret(1, 50, 1);
      m.carrier(1, 52, 'weapon', 170);
      m.enemy(1, 54, 'splitter', 160);
      walker(1, 56);
      m.raider(1, 58);
      silo(1, 60);
      m.carrier(1, 62, 'speed', 150);
      m.radio(1, 64, 'm2_kest_leaves');

      // Part 3: the canyon. Borers and the Stormcaller.
      m.radio(2, 0.5, 'm2_canyon');
      m.carrier(2, 2, 'shield', 270);
      borer(2, 4, 1);
      m.carrier(2, 6, 'weapon', 270);
      borer(2, 9, -1);
      kites(2, 11, [220, 270, 320]);
      borer(2, 13, 1);
      borer(2, 14, -1);
      m.enemy(2, 17, 'sparker', 270);
      m.carrier(2, 19, 'module', 270);
      m.turret(2, 21, -1);
      m.turret(2, 22, 1);
      m.carrier(2, 24, 'shield', 240);
      m.carrier(2, 26, 'bomb', 300);
      m.midboss(2, 30, 'stormcaller', 'THE STORMCALLER');
      m.radio(2, 32, 'm2_stormcaller');
      m.wind(2, 40, -1.3, 2.5);
      borer(2, 42, 1);
      borer(2, 43.5, -1);
      m.carrier(2, 45, 'speed', 270);
      m.enemy(2, 47, 'guard', 270);
      m.wave(2, 50, { count: 8, y: 270, amp: 40 });
      borer(2, 52, -1);
      borer(2, 53, 1);
      m.carrier(2, 55, 'weapon', 270);
      m.raider(2, 57);
      m.enemy(2, 59, 'sparker', 270);
      borer(2, 61, 1);
      kites(2, 63, [230, 310]);

      // Part 4: the camp. Protect the transports.
      m.brief(3, 0.5, 'm2_camp');
      m.carrier(3, 2, 'weapon', 200);
      const transport = (t, y) => {
        m.event(3, t, w => SL.allies.refugee(w, m.y(y), 'transport' + t));
        // Attackers go for the transport, each wave announced by the radio before it.
        m.wave(3, t + 4, { count: 5, y, amp: 16 });
        m.enemy(3, t + 8, 'hunter', y);
        kites(3, t + 10, [y - 90, y + 90]);
      };
      transport(4, 150);
      silo(3, 9);
      m.carrier(3, 14, 'module', 300);
      walker(3, 16);
      transport(18, 320);
      m.turret(3, 22, 1);
      m.carrier(3, 26, 'shield', 200);
      m.raider(3, 29);
      transport(32, 220);
      m.lightning(3, 36, 0);
      silo(3, 40);
      walker(3, 42);
      m.carrier(3, 45, 'bomb', 270);
      m.enemy(3, 47, 'guard', 200);
      m.carrier(3, 49, 'speed', 340);

      // Part 5: a short calm, a warning, the boss.
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm2_boss');
      m.warning(4, 7, 'THE JAILER', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));
