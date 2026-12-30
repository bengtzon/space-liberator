// Mission 7: The Hourly Shade, the first on Solm. The idea is taught without a stop:
// first a great tent with nothing about, then a few sand rays, then all of it at once.
(function (SL) {
  'use strict';

  SL.missions[6] = {
    id: 'shade', name: 'THE HOURLY SHADE', seed: 7411, boss: 'tally', pace: 1.78, sun: true,
    sections: [
      { name: 'THE WHITE DUNES', seconds: 66, speed: 1.5, shape: { floor: [24, 72] }, look: 29 },
      { name: 'THE TENT TOWN', seconds: 72, speed: 1.5, shape: { floor: [32, 48] }, look: 30 },
      { name: 'THE MIRROR FIELDS', seconds: 66, speed: 1.6, shape: { floor: [24, 80] }, look: 31 },
      { name: 'THE METER YARD', seconds: 46, speed: 1.5, shape: { floor: [32, 48] }, look: 32 },
      { name: 'THE TALLY TOWER', seconds: 10, speed: 1.4, shape: null, look: 33 }
    ],
    mid: [1, 46],
    arena: [0, 0],

    build(m) {
      const ray = (s, t) => m.enemy(s, t, 'sandray', 470);
      const guard = (s, t, y) => m.enemy(s, t, 'parasolguard', y);
      const tower = (s, t) => m.fixed('mirrortower', s, t, 1, 37);
      const awning = (s, t, lift) => m.fixed('awning', s, t, 1, lift || 190);
      const sail = (s, t, lift) => m.fixed('sail', s, t, -1, lift || 60);
      const cart = (s, t, lift) => m.fixed('shadecart', s, t, 1, lift || 190);
      const dune = (s, t, width) => m.shade(s, t, 'dune', 330, width || 300, 200);
      const tent = (s, t, y, width) => m.shade(s, t, 'tent', y || 90, width || 280, 180);
      const drones = (s, t, y, count) => m.wave(s, t, { count: count || 5, y, amp: 60, speed: 2.6 });
      // A meter once broken stays broken after a restart.
      const meter = (s, t, key) => {
        m.fixed('shademeter', s, t, 1, 32, { key });
        m.radio(s, t - 1, 'm7_meter');
      };

      // Part 1: the white dunes. A safe place first, with all the time in the world.
      m.brief(0, 0.1, 'm7_start');
      m.shade(0, 0.05, 'tent', 120, 560, 390, 920);
      m.carrier(0, 8, 'weapon', 270);
      dune(0, 9, 320);
      // Then one light foe at a time.
      m.radio(0, 11, 'm7_ray');
      ray(0, 12);
      ray(0, 15);
      dune(0, 17, 320);
      drones(0, 18, 200, 4);
      m.carrier(0, 20, 'speed', 300);
      tent(0, 24, 110, 300);
      m.radio(0, 25, 'm7_sun');
      // And then everything at once.
      ray(0, 27);
      drones(0, 29, 180, 5);
      m.carrier(0, 31, 'module', 270);
      dune(0, 32);
      ray(0, 33);
      ray(0, 34.5);
      meter(0, 37, 'meter1');
      tent(0, 40, 200, 260);
      drones(0, 41, 340, 6);
      m.carrier(0, 44, 'shield', 250);
      dune(0, 47);
      ray(0, 48);
      ray(0, 50);
      drones(0, 52, 160, 6);
      m.carrier(0, 54, 'weapon', 200);
      tent(0, 55, 100, 320);
      drones(0, 58, 270, 5);
      ray(0, 60);
      dune(0, 62);

      // Part 2: the tent town, and the Canopy Crawler.
      m.radio(1, 0.5, 'm7_town');
      awning(1, 2);
      drones(1, 4, 160, 5);
      m.radio(1, 6, 'm7_sail');
      sail(1, 8);
      m.carrier(1, 9, 'weapon', 270);
      m.radio(1, 13, 'm7_parasol');
      guard(1, 14, 140);
      awning(1, 16, 170);
      ray(1, 18);
      m.carrier(1, 20, 'bomb', 270);
      sail(1, 22);
      guard(1, 23, 220);
      drones(1, 25, 380, 5);
      meter(1, 28, 'meter2');
      awning(1, 31);
      guard(1, 33, 120);
      ray(1, 35);
      m.carrier(1, 37, 'shield', 270);
      sail(1, 39);
      tent(1, 41, 90, 300);
      drones(1, 42, 260, 5);
      m.midboss(1, 46, 'crawler', 'THE CANOPY CRAWLER', 270);
      // Said as it comes in: the level stands still until it is beaten.
      m.radio(1, 46, 'm7_crawler');
      awning(1, 55);
      m.carrier(1, 57, 'weapon', 270);
      guard(1, 59, 180);
      sail(1, 62);
      ray(1, 64);
      m.carrier(1, 66, 'module', 270);
      drones(1, 68, 200, 6);

      // Part 3: the mirror fields.
      awning(2, 1);
      m.radio(2, 3, 'm7_mirrors');
      tower(2, 5);
      dune(2, 7);
      m.carrier(2, 9, 'weapon', 250);
      m.radio(2, 11, 'm7_cart');
      cart(2, 12);
      tower(2, 14);
      drones(2, 16, 160, 5);
      m.radio(2, 19, 'm7_barge');
      m.barge(2, 20, 380);
      guard(2, 22, 150);
      ray(2, 24);
      tower(2, 27);
      cart(2, 29);
      drones(2, 31, 220, 6);
      meter(2, 34, 'meter3');
      awning(2, 36);
      tower(2, 39);
      drones(2, 41, 300, 6);
      m.barge(2, 43, 340);
      guard(2, 45, 130);
      m.carrier(2, 47, 'speed', 270);
      cart(2, 49);
      tower(2, 50);
      ray(2, 52);
      ray(2, 53.5);
      m.carrier(2, 55, 'bomb', 270);
      sail(2, 56);
      tower(2, 58);
      drones(2, 60, 180, 6);
      dune(2, 62);

      // Part 4: the meter yard.
      m.radio(3, 0.5, 'm7_yard');
      awning(3, 1);
      m.carrier(3, 3, 'weapon', 270);
      tower(3, 5);
      guard(3, 7, 200);
      sail(3, 9);
      ray(3, 11);
      drones(3, 13, 180, 6);
      cart(3, 16);
      tower(3, 18);
      m.carrier(3, 20, 'module', 270);
      m.turret(3, 22, 1);
      awning(3, 24);
      guard(3, 26, 120);
      ray(3, 28);
      tower(3, 30);
      drones(3, 32, 200, 6);
      m.barge(3, 33, 380);
      drones(3, 35, 340, 6);
      m.carrier(3, 38, 'bomb', 270);
      tent(3, 41, 100, 320);

      // More of them about, so that shade has to be fought for.
      m.turret(1, 27, 1);
      guard(1, 52, 140);
      tower(1, 70);
      m.turret(2, 18, 1);
      guard(2, 33, 210);
      tower(2, 45);
      m.turret(3, 14, 1);
      drones(3, 23, 260, 7);

      // Part 5: before the tower.
      tent(4, 0, 100, 340);
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm7_boss');
      m.warning(4, 7, 'THE TALLY TOWER', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));
