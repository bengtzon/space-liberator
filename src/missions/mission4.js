// Mission 4: The Silent Deep, the first on Veyra. Through the kelp, down the trench,
// past the pump works and into the silent city.
(function (SL) {
  'use strict';

  SL.missions[3] = {
    id: 'deep', name: 'THE SILENT DEEP', seed: 4421, boss: 'hushbell', pace: 1.5,
    sections: [
      { name: 'THE KELP SHALLOWS', seconds: 60, speed: 1.6, shape: { floor: [40, 112] }, look: 14 },
      { name: 'THE TRENCH', seconds: 72, speed: 1.6, shape: { floor: [56, 128], ceil: [56, 128] }, look: 15 },
      { name: 'THE PUMP WORKS', seconds: 62, speed: 1.8, shape: { floor: [48, 96], ceil: [48, 96], blocky: true }, look: 16 },
      // Dark: only what is dangerous gives light.
      { name: 'THE SILENT CITY', seconds: 58, speed: 1.6, shape: { floor: [48, 144], blocky: true }, look: 17, dark: 0.7 },
      { name: 'THE BELL HALL', seconds: 10, speed: 1.4, shape: null, look: 18 }
    ],
    mid: [1, 38],
    arena: [0, 0],

    build(m) {
      // A shoal: jellies one after another.
      const shoal = (s, t, list) => list.forEach((y, i) => m.enemy(s, t + i * 0.45, 'jelly', y));
      const jelly = (s, t, y) => m.enemy(s, t, 'jelly', y);
      const angler = (s, t, y) => m.enemy(s, t, 'angler', y);
      const eel = (s, t, y) => m.event(s, t, w => { SL.world.spawn(w, 'eel', { x: SL.CONFIG.width + 50, y: m.y(y) }); });
      const urchin = (s, t, y) => m.enemy(s, t, 'urchin', y);
      const diver = (s, t, y) => m.enemy(s, t, 'diver', y);
      const vent = (s, t, side, phase) => m.fixed('vent', s, t, side || 1, 2, { phase: phase || 0 });
      const current = (s, t, x, y, seconds) => m.event(s, t, w => SL.hazards.current(w, x, y, seconds));
      // Once a pearl is taken its clam stays gone after a restart.
      const clam = (s, t, key) => {
        m.fixed('clam', s, t, 1, 24, { key });
        m.radio(s, t - 1, 'm4_clam');
      };

      // Part 1: the kelp. Jellies, urchins and the first current.
      m.brief(0, 0.1, 'm4_start');
      shoal(0, 3, [160, 210, 260, 310]);
      m.carrier(0, 4, 'weapon', 250);
      urchin(0, 7, 150);
      urchin(0, 8, 300);
      shoal(0, 10, [380, 330, 280]);
      m.carrier(0, 11, 'speed', 200);
      diver(0, 13, 180);
      urchin(0, 15, 220);
      m.radio(0, 16, 'm4_current');
      current(0, 17, -1.4, 0, 4);
      shoal(0, 18, [120, 170, 220, 270, 320]);
      m.carrier(0, 20, 'module', 250);
      diver(0, 23, 120);
      diver(0, 23.5, 340);
      clam(0, 27, 'pearl1');
      angler(0, 29, 200);
      shoal(0, 31, [100, 140, 180]);
      current(0, 34, 0, -1.3, 3.5);
      urchin(0, 35, 160);
      urchin(0, 36, 260);
      urchin(0, 37, 360);
      m.carrier(0, 39, 'shield', 220);
      m.raider(0, 40);
      diver(0, 42, 250);
      angler(0, 44, 320);
      shoal(0, 46, [150, 230, 310, 390]);
      m.carrier(0, 48, 'weapon', 180);
      eel(0, 50, 200);
      current(0, 52, 1.2, 1.0, 4);
      shoal(0, 53, [120, 200, 280]);
      diver(0, 56, 160);
      urchin(0, 57, 280);

      // Part 2: the trench. Vents, morays and the Dredger.
      m.brief(1, 0.5, 'm4_trench');
      vent(1, 5, 1);
      eel(1, 7, 270);
      vent(1, 9, -1, 90);
      m.carrier(1, 10, 'weapon', 270);
      shoal(1, 12, [220, 270, 320]);
      vent(1, 14, 1, 60);
      vent(1, 16, 1, 150);
      angler(1, 17, 270);
      eel(1, 19, 200);
      eel(1, 20.2, 340);
      m.carrier(1, 22, 'shield', 270);
      vent(1, 24, -1, 30);
      urchin(1, 25, 270);
      diver(1, 27, 200);
      vent(1, 29, 1, 100);
      m.turret(1, 31, 1);
      m.carrier(1, 33, 'bomb', 270);
      m.midboss(1, 38, 'dredger', 'THE DREDGER');
      m.radio(1, 38, 'm4_dredger');
      vent(1, 52, 1);
      vent(1, 54, -1, 115);
      m.carrier(1, 55, 'speed', 270);
      shoal(1, 57, [200, 250, 300, 350]);
      eel(1, 60, 270);
      angler(1, 62, 220);
      m.carrier(1, 63, 'module', 270);
      vent(1, 65, 1, 40);
      vent(1, 67, 1, 130);
      eel(1, 69, 160);

      // Part 3: the pump works. Gates, currents that pull, guns and vents.
      m.radio(2, 0.5, 'm4_pumps');
      m.carrier(2, 1, 'shield', 270);
      m.carrier(2, 35, 'shield', 270);
      m.turret(2, 4, 1);
      m.turret(2, 5, -1);
      m.carrier(2, 6, 'weapon', 270);
      m.gate(2, 8, 0);
      current(2, 9, 0, 1.4, 4);
      diver(2, 11, 200);
      diver(2, 11.5, 340);
      m.gate(2, 14, 80);
      clam(2, 17, 'pearl2');
      m.turret(2, 19, -1);
      urchin(2, 21, 200);
      urchin(2, 22, 340);
      m.carrier(2, 24, 'weapon', 270);
      current(2, 26, -1.6, 0, 4);
      shoal(2, 27, [200, 260, 320]);
      m.gate(2, 30, 40);
      m.gate(2, 32, 150);
      eel(2, 34, 250);
      vent(2, 36, 1);
      vent(2, 37, -1, 115);
      m.enemy(2, 39, 'sparker', 270);
      m.carrier(2, 41, 'bomb', 270);
      current(2, 43, 0, -1.4, 4);
      m.gate(2, 45, 200);
      angler(2, 47, 260);
      diver(2, 48, 180);
      m.turret(2, 50, 1);
      m.turret(2, 50, -1);
      m.carrier(2, 52, 'speed', 270);
      m.gate(2, 54, 20);
      eel(2, 56, 200);
      eel(2, 57, 320);
      m.raider(2, 59);

      // Part 4: the silent city, in the dark.
      m.radio(3, 0.5, 'm4_city');
      m.carrier(3, 2, 'weapon', 200);
      m.carrier(3, 20, 'shield', 270);
      shoal(3, 4, [140, 200, 260]);
      angler(3, 7, 160);
      urchin(3, 9, 250);
      m.carrier(3, 11, 'module', 200);
      diver(3, 13, 150);
      vent(3, 15, 1, 50);
      angler(3, 18, 300);
      shoal(3, 20, [340, 290, 240, 190]);
      clam(3, 24, 'pearl3');
      m.radio(3, 25, 'm4_dark');
      urchin(3, 27, 120);
      urchin(3, 28, 320);
      m.carrier(3, 30, 'weapon', 220);
      eel(3, 32, 180);
      diver(3, 34, 120);
      diver(3, 34.5, 300);
      jelly(3, 37, 200);
      angler(3, 38, 200);
      angler(3, 41, 340);
      vent(3, 43, 1);
      vent(3, 45, 1, 100);
      m.carrier(3, 46, 'bomb', 180);
      shoal(3, 48, [120, 180, 240, 300]);
      eel(3, 51, 250);
      urchin(3, 53, 200);
      m.carrier(3, 55, 'speed', 200);

      // The deep is crowded: guns on the sea bed and more hunters between everything else.
      m.turret(0, 26, 1);
      m.turret(0, 45, 1);
      angler(0, 54, 250);
      m.enemy(1, 13, 'sparker', 250);
      m.turret(1, 18, -1);
      m.enemy(1, 26, 'sparker', 290);
      diver(1, 58, 230);
      diver(1, 66, 310);
      m.enemy(2, 13, 'sparker', 250);
      angler(2, 23, 300);
      m.turret(2, 38, 1);
      angler(2, 53, 240);
      diver(3, 10, 260);
      m.enemy(3, 22, 'sparker', 200);
      angler(3, 30, 250);
      diver(3, 40, 170);
      m.enemy(3, 50, 'sparker', 280);

      m.enemy(1, 48, 'sparker', 240);
      m.enemy(2, 44, 'sparker', 300);
      m.enemy(2, 58, 'sparker', 240);
      m.enemy(3, 36, 'sparker', 260);
      m.turret(3, 44, 1);

      urchin(1, 45, 300);
      vent(1, 61, -1, 50);
      angler(2, 16, 260);
      diver(2, 40, 200);
      vent(2, 49, 1, 80);
      eel(3, 16, 270);
      m.enemy(3, 26, 'sparker', 240);
      eel(3, 47, 190);
      m.raider(3, 52);

      // Part 5: the bell hall.
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm4_boss');
      m.warning(4, 7, 'THE HUSH BELL', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));
