// Mission 11: The Glow Mines, the first on Cindra. The lava rises and sinks. It is taught in
// three steps: first alone in a safe place, then the glow against an easy foe, then all at
// once. Lava heights are in pixels from the bottom of the field, or from the top.
(function (SL) {
  'use strict';

  SL.missions[10] = {
    id: 'mines', name: 'THE GLOW MINES', seed: 10103, boss: 'crusher', pace: 2.04, lava: true,
    sections: [
      { name: 'THE OLD WORKINGS', seconds: 68, speed: 1.4, shape: { floor: [24, 32], ceil: [24, 32] }, look: 49 },
      { name: 'THE CART LINES', seconds: 70, speed: 1.5, shape: { floor: [24, 32], ceil: [24, 32] }, look: 50 },
      { name: 'THE HANGING GALLERIES', seconds: 64, speed: 1.5, shape: { floor: [24, 32], ceil: [24, 48] }, look: 51 },
      { name: 'THE DEEP SEAM', seconds: 52, speed: 1.6, shape: { floor: [24, 32], ceil: [24, 40] }, look: 52 },
      { name: 'THE GREAT CRUSHER', seconds: 10, speed: 1.4, shape: null, look: 53 }
    ],
    mid: [1, 46],
    arena: [0, 0],

    build(m) {
      const crawler = (s, t, side) => m.enemy(s, t, 'slagcrawler',side < 0 ? 90 : 460, { side: side || 1 });
      const cart = (s, t, y) => m.enemy(s, t, 'minecart', y || 360);
      const bat = (s, t, y) => m.enemy(s, t, 'ashbat', y || 150);
      const drones = (s, t, y, count) => m.wave(s, t, { count: count || 5, y, amp: 50, speed: 2.8 });
      const bucket = (s, t, y, amp) => m.crate(s, t, y || 230, amp || 90, 280);
      const lava = (s, t, h) => m.lava(s, t, h, 1);
      const channel = (s, t, h) => m.lava(s, t, h, -1);
      // Miners once freed stay free after a restart.
      const cage = (s, t, key) => {
        m.fixed('minercage', s, t, -1, 150, { key });
        m.radio(s, t - 1, 'm11_cage');
      };

      // Part 1: the old workings. First the lava alone, in an empty place.
      lava(0, 0, 20);
      m.brief(0, 0.1, 'm11_start');
      lava(0, 4, 250);
      m.carrier(0, 8, 'weapon', 200);
      lava(0, 11, 20);
      // Then the glow, against carts that hardly hurt.
      m.radio(0, 16, 'm11_glow');
      lava(0, 17, 170);
      m.carrier(0, 20, 'speed', 200);
      m.radio(0, 22, 'm11_cart');
      cart(0, 23, 300);
      cart(0, 27, 260);
      m.radio(0, 29, 'm11_crawler');
      crawler(0, 30, -1);
      lava(0, 31, 20);
      // Then all of it at once.
      crawler(0, 36, 1);
      crawler(0, 37, -1);
      cage(0, 40, 'miners1');
      lava(0, 43, 220);
      m.carrier(0, 45, 'module', 220);
      m.radio(0, 46, 'm11_bats');
      bat(0, 47, 130);
      cart(0, 50, 260);
      drones(0, 52, 180, 5);
      lava(0, 51, 20);
      crawler(0, 56, 1);
      bat(0, 58, 260);
      m.carrier(0, 60, 'weapon', 270);
      crawler(0, 61, -1);
      drones(0, 63, 260, 6);

      // Part 2: the cart lines, and the Ladle Master.
      m.radio(1, 1, 'm11_lines');
      cart(1, 3, 330);
      lava(1, 4, 200);
      cart(1, 6, 250);
      bat(1, 8, 120);
      m.carrier(1, 10, 'weapon', 220);
      crawler(1, 12, -1);
      lava(1, 10, 20);
      crawler(1, 15, 1);
      cart(1, 17, 420);
      drones(1, 19, 200, 6);
      channel(1, 20, 170);
      m.carrier(1, 22, 'shield', 350);
      cart(1, 24, 430);
      bat(1, 26, 330);
      cart(1, 28, 360);
      m.turret(1, 30, 1);
      channel(1, 30, 0);
      m.carrier(1, 33, 'bomb', 270);
      crawler(1, 34, -1);
      bat(1, 36, 200);
      m.carrier(1, 42, 'module', 220);
      // No lava stands high as the Ladle comes in.
      lava(1, 42, 20);
      m.midboss(1, 46, 'ladle', 'THE LADLE MASTER', 270);
      m.radio(1, 46, 'm11_ladle');
      m.carrier(1, 50, 'speed', 220);
      lava(1, 51, 210);
      cart(1, 53, 260);
      bat(1, 55, 140);
      drones(1, 57, 220, 6);
      crawler(1, 59, -1);
      lava(1, 58, 20);
      crawler(1, 64, 1);
      m.carrier(1, 66, 'weapon', 270);

      // Part 3: the hanging galleries.
      m.radio(2, 0.5, 'm11_dark');
      channel(2, 2, 150);
      bat(2, 4, 300);
      crawler(2, 5, 1);
      bucket(2, 7, 300, 80);
      m.carrier(2, 9, 'weapon', 300);
      cart(2, 11, 380);
      channel(2, 13, 0);
      lava(2, 14, 230);
      m.turret(2, 17, -1);
      cart(2, 18, 270);
      drones(2, 20, 200, 7);
      bat(2, 22, 130);
      m.carrier(2, 24, 'shield', 220);
      lava(2, 23, 20);
      crawler(2, 28, 1);
      crawler(2, 29, -1);
      bucket(2, 32, 330, 90);
      m.turret(2, 34, -1);
      cage(2, 37, 'miners2');
      lava(2, 40, 190);
      bat(2, 42, 200);
      m.carrier(2, 44, 'module', 240);
      cart(2, 46, 300);
      drones(2, 48, 160, 6);
      lava(2, 48, 20);
      channel(2, 51, 160);
      crawler(2, 53, 1);
      m.carrier(2, 55, 'speed', 400);
      cart(2, 57, 420);
      channel(2, 60, 0);
      bat(2, 61, 250);

      // Part 4: the deep seam.
      m.radio(3, 0.5, 'm11_seam');
      lava(3, 1, 200);
      cart(3, 3, 280);
      crawler(3, 4, -1);
      m.carrier(3, 6, 'weapon', 240);
      bat(3, 8, 130);
      bat(3, 9, 320);
      lava(3, 9, 20);
      channel(3, 13, 150);
      crawler(3, 14, 1);
      cart(3, 16, 420);
      drones(3, 18, 340, 7);
      channel(3, 21, 0);
      cage(3, 25, 'miners3');
      m.carrier(3, 27, 'speed', 270);
      lava(3, 29, 260);
      bat(3, 31, 150);
      cart(3, 33, 250);
      crawler(3, 35, -1);
      m.turret(3, 37, -1);
      m.carrier(3, 39, 'module', 220);
      lava(3, 38, 20);
      crawler(3, 43, 1);
      drones(3, 45, 260, 6);
      m.carrier(3, 47, 'bomb', 270);

      // Part 5: before the Great Crusher.
      lava(4, 0, 60);
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm11_boss');
      m.warning(4, 7, 'THE GREAT CRUSHER', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));
