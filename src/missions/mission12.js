// Mission 12: The Crown Forge, the last on Cindra. New here: hammer arms over anvils, gates
// that let lava fall, and tongs that fly. The lava goes higher and changes more often.
(function (SL) {
  'use strict';

  SL.missions[11] = {
    id: 'forge', name: 'THE CROWN FORGE', seed: 10211, boss: 'furnace', pace: 1.92, lava: true,
    sections: [
      { name: 'THE ANVIL HALLS', seconds: 66, speed: 1.5, shape: { floor: [24, 32], ceil: [24, 32] }, look: 54 },
      { name: 'THE CASTING FLOOR', seconds: 70, speed: 1.5, shape: { floor: [24, 32], ceil: [24, 32] }, look: 55 },
      { name: 'THE CHAIN LIFTS', seconds: 64, speed: 1.6, shape: { floor: [24, 40], ceil: [24, 40] }, look: 56 },
      { name: 'THE CROWN HALL', seconds: 52, speed: 1.5, shape: { floor: [24, 32], ceil: [24, 32] }, look: 57 },
      { name: 'THE WALKING FURNACE', seconds: 10, speed: 1.4, shape: null, look: 58 }
    ],
    mid: [1, 46],
    arena: [0, 0],

    build(m) {
      const crawler = (s, t, side) => m.enemy(s, t, 'slagcrawler',side < 0 ? 90 : 460, { side: side || 1 });
      const cart = (s, t, y) => m.enemy(s, t, 'minecart', y || 360);
      const bat = (s, t, y) => m.enemy(s, t, 'ashbat', y || 150);
      const tongs = (s, t, y) => m.enemy(s, t, 'tongs', y || 200);
      const drones = (s, t, y, count) => m.wave(s, t, { count: count || 5, y, amp: 50, speed: 2.8 });
      const bucket = (s, t, y, amp) => m.crate(s, t, y || 230, amp || 90, 260);
      const lava = (s, t, h) => m.lava(s, t, h, 1);
      const channel = (s, t, h) => m.lava(s, t, h, -1);
      // A hammer arm with its anvil beneath.
      const arm = (s, t, offset) => {
        m.fixed('smitharm', s, t, -1, 70, { offset: offset || 0 });
        m.fixed('anvil', s, t, 1, 20);
      };
      const gate = (s, t, offset) => m.fixed('lavagate', s, t, -1, 23, { offset: offset || 0 });
      // A drawing once saved stays saved after a restart.
      const chest = (s, t, key) => {
        m.fixed('planchest', s, t, -1, 150, { key });
        m.radio(s, t - 1, 'm12_plan');
      };

      // Part 1: the anvil halls. First one hammer arm, alone.
      lava(0, 0, 20);
      m.brief(0, 0.1, 'm12_start');
      m.radio(0, 2, 'm12_halls');
      m.radio(0, 4, 'm12_arm');
      arm(0, 5);
      m.carrier(0, 9, 'weapon', 260);
      crawler(0, 11, 1);
      arm(0, 14, 90);
      m.carrier(0, 16, 'speed', 260);
      m.radio(0, 18, 'm12_tongs');
      tongs(0, 19, 200);
      lava(0, 22, 200);
      cart(0, 24, 280);
      crawler(0, 26, -1);
      bat(0, 28, 150);
      lava(0, 31, 20);
      arm(0, 34, 30);
      m.carrier(0, 36, 'shield', 270);
      m.carrier(0, 40, 'module', 270);
      chest(0, 43, 'plan1');
      crawler(0, 46, 1);
      tongs(0, 48, 320);
      drones(0, 50, 200, 6);
      lava(0, 52, 220);
      m.carrier(0, 54, 'shield', 240);
      cart(0, 55, 270);
      bat(0, 57, 130);
      tongs(0, 59, 260);
      lava(0, 61, 20);

      // Part 2: the casting floor, and the Steam Hammer.
      m.brief(1, 1, 'm12_gate');
      gate(1, 3);
      m.carrier(1, 7, 'weapon', 270);
      crawler(1, 10, 1);
      gate(1, 13, 100);
      m.radio(1, 14, 'm12_parts');
      cart(1, 16, 390);
      tongs(1, 18, 170);
      m.carrier(1, 20, 'bomb', 270);
      lava(1, 22, 190);
      m.carrier(1, 25, 'shield', 270);
      bat(1, 27, 260);
      drones(1, 29, 220, 6);
      lava(1, 30, 20);
      gate(1, 35, 40);
      crawler(1, 36, 1);
      m.carrier(1, 40, 'module', 270);
      // No lava stands high as the Steam Hammer comes in.
      lava(1, 42, 20);
      m.midboss(1, 46, 'steamhammer', 'THE STEAM HAMMER', 270);
      m.radio(1, 46, 'm12_hammer');
      m.carrier(1, 50, 'speed', 240);
      lava(1, 51, 200);
      cart(1, 53, 260);
      tongs(1, 55, 160);
      chest(1, 58, 'plan2');
      bat(1, 61, 300);
      lava(1, 62, 20);
      gate(1, 64, 200);
      m.carrier(1, 66, 'weapon', 270);

      // Part 3: the chain lifts.
      m.radio(2, 0.5, 'm12_lifts');
      channel(2, 2, 160);
      bucket(2, 5, 320, 80);
      bat(2, 7, 300);
      m.carrier(2, 9, 'weapon', 340);
      cart(2, 11, 420);
      channel(2, 13, 0);
      lava(2, 14, 230);
      tongs(2, 17, 130);
      cart(2, 19, 220);
      drones(2, 21, 160, 7);
      crawler(2, 23, -1);
      m.carrier(2, 15, 'shield', 270);
      m.carrier(2, 25, 'shield', 180);
      lava(2, 27, 20);
      arm(2, 30, 20);
      gate(2, 34, 140);
      tongs(2, 36, 340);
      m.turret(2, 38, -1);
      channel(2, 39, 150);
      lava(2, 41, 170);
      bucket(2, 43, 300, 50);
      bat(2, 45, 270);
      m.carrier(2, 47, 'module', 300);
      channel(2, 49, 0);
      lava(2, 49, 20);
      m.carrier(2, 53, 'shield', 270);
      m.carrier(3, 15, 'shield', 270);
      crawler(2, 55, 1);
      m.carrier(2, 57, 'speed', 270);
      gate(2, 59, 60);
      tongs(2, 61, 240);

      // Part 4: the crown hall.
      m.radio(3, 0.5, 'm12_grudd');
      arm(3, 3);
      m.carrier(3, 5, 'shield', 270);
      m.carrier(3, 7, 'weapon', 270);
      lava(3, 9, 200);
      cart(3, 11, 250);
      bat(3, 12, 140);
      crawler(3, 14, -1);
      lava(3, 17, 20);
      gate(3, 19, 90);
      tongs(3, 21, 330);
      chest(3, 24, 'plan3');
      m.carrier(3, 26, 'shield', 270);
      crawler(3, 28, 1);
      lava(3, 30, 210);
      channel(3, 31, 120);
      tongs(3, 33, 240);
      cart(3, 35, 300);
      drones(3, 37, 260, 6);
      m.carrier(3, 39, 'module', 260);
      channel(3, 40, 0);
      lava(3, 41, 20);
      arm(3, 43, 40);
      gate(3, 46, 180);
      m.carrier(3, 48, 'bomb', 270);

      // Part 5: before the Walking Furnace.
      lava(4, 0, 60);
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm12_boss');
      m.warning(4, 7, 'THE WALKING FURNACE', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));
