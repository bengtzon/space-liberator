// The Sovereign, Zhurr's flagship and the last boss of Orune. Phase 1: the deck guns.
// Phase 2: the two shield generators. Phase 3: Zhurr himself in his battle throne,
// hopping about the arena. Every attack and every hop is announced ahead.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const NAME = 'THE SOVEREIGN';
  const CY = (C.play.top + C.play.bottom) / 2;
  const HULL_EDGE = 170;             // the hull reaches this far in from the right edge
  const GUN_HP = 30, GENERATOR_HP = 70, THRONE_HP = 190;
  const GUN_Y = [-232, -82, 82, 232];
  const WARN = Object.freeze({ gun: 42, pulse: 48, beam: 80, hop: 55 });
  const BEAM_STEPS = 45, BEAM_HALF = 19;
  const STAND = 170;
  const TIPS = {
    1: 'DESTROY THE FOUR DECK GUNS - THE HULL IS ARMOUR',
    2: 'SHOOT THE TWO SHIELD GENERATORS AS THEY CROSS YOUR LINE',
    3: 'WATCH THE FLASHING RING - THAT IS WHERE HE COMES NEXT'
  };
  const LINES = {
    1: 'MY FLAGSHIP! WIPE YOUR FEET.',
    2: 'SHIELDS! I PAID EXTRA FOR THE SHIELDS!',
    3: 'FINE! I WILL DO IT MYSELF. SITTING DOWN.',
    end: 'THE CROWN... WILL HEAR... OF THIS...'
  };

  function say(world, key) {
    world.boss.taunt = { text: LINES[key], until: world.time + 210 };
    W().emit(world, 'speech', { who: 'zhurr', text: LINES[key] });
  }

  function start(world, phase) {
    const gone = world.level.broken = world.level.broken || {};
    const part = (id, x, y, w, h, hp, owner) => ({ id, x, y, w, h, hp: gone[id] ? 0 : hp, maxHp: hp, flash: 0, phase: owner });
    const boss = {
      impl: 'sovereign', phase: phase || 1, t: 0, pause: 0, dying: 0, entering: true, x: C.width + 180, y: CY,
      limit: C.width, beam: null, taunt: null, mode: 'stand', modeT: 0, hops: 0, next: null,
      parts: GUN_Y.map((dy, i) => part('gun' + i, C.width + 200, CY + dy, 66, 48, GUN_HP, 1))
        .concat([0, 1].map(i => part('gen' + i, C.width + 200, CY, 56, 56, GENERATOR_HP, 2)),
          [part('throne', C.width - 260, CY, 76, 84, THRONE_HP, 3)])
    };
    world.boss = boss;
    place(world);
    say(world, boss.phase);
    W().emit(world, 'bossStart', { phase: boss.phase });
    advance(world);
  }

  function place(world) {
    const boss = world.boss;
    const hull = boss.x - HULL_EDGE;
    for (const p of boss.parts) {
      if (p.phase === 1) p.x = hull - 30;
      else if (p.phase === 2) {
        const i = p.id === 'gen1' ? Math.PI : 0;
        p.y = CY + Math.sin(boss.t / 95 + i) * 225;
        p.x = hull - 100 - Math.cos(boss.t / 95 + i) * 55;
      }
    }
    // In the last phase the hull has fallen back and the whole arena is open.
    boss.limit = boss.phase === 3 ? C.ship.maxX : hull - 190;
  }

  function targets(world) {
    const b = world.boss;
    if (!b || b.entering || b.pause > 0 || b.dying) return [];
    return b.parts.filter(p => p.hp > 0 && p.phase === b.phase && (b.phase !== 3 || b.mode === 'stand'));
  }

  function hitPart(world, p, amount, x, y) {
    p.hp -= amount;
    p.flash = 5;
    if (p.hp > 0) {
      W().emit(world, 'hit', { x, y, kind: 'boss' });
      return;
    }
    p.hp = 0;
    world.level.broken[p.id] = true;
    const gained = W().reward(world, p.phase === 3 ? 30000 : p.phase === 2 ? 5000 : 2500);
    W().emit(world, 'explosion', { x: p.x, y: p.y, kind: p.phase === 1 ? 'turret' : 'part', gained });
    advance(world);
  }

  function advance(world) {
    const b = world.boss;
    if (b.parts.some(p => p.phase === b.phase && p.hp > 0)) return;
    W().compact(world.bullets, () => false);
    b.beam = null;
    if (b.phase < 3) {
      b.phase++;
      b.t = 0;
      b.pause = 160;
      if (b.phase === 3) {
        b.mode = 'hop';
        b.modeT = 0;
        b.next = { x: Math.round(C.width * 0.72), y: CY };
      }
      say(world, b.phase);
      W().emit(world, 'bossPhase', { phase: b.phase });
      if (world.bombs < C.bomb.max) SL.items.drop(world, 'bomb', 500, CY);
      SL.items.drop(world, 'weapon', 560, CY - 110);
    } else {
      b.dying = 1;
      world.ship.invulnerable = 1e6;
      world.enemies.length = 0;
      say(world, 'end');
      W().emit(world, 'bossDown', { x: b.parts[6].x, y: b.parts[6].y });
    }
  }

  function hullTouches(b, x, y, w, h) {
    return b.phase < 3 && W().overlap(x, y, w, h, b.x - HULL_EDGE / 2 + 100, CY, HULL_EDGE + 200, C.play.bottom - C.play.top);
  }

  function hitBy(world, shot, cx, cy, w, h) {
    const b = world.boss;
    for (const p of targets(world)) {
      if (shot.hit.includes(p.id) || !W().overlap(cx, cy, w, h, p.x, p.y, p.w, p.h)) continue;
      shot.hit.push(p.id);
      hitPart(world, p, shot.damage, shot.x, shot.y);
      if (!shot.pierce) shot.dead = true;
      return;
    }
    if (hullTouches(b, cx, cy, w, h)) {
      shot.dead = true;
      W().emit(world, 'clink', { x: shot.x, y: shot.y });
    }
  }

  function bomb(world, amount) {
    for (const p of targets(world)) hitPart(world, p, amount, p.x, p.y);
  }

  function contact(world, x, y, w, h) {
    for (const p of targets(world)) {
      if (W().overlap(x, y, w, h, p.x, p.y, p.w, p.h)) {
        hitPart(world, p, 1, x, y);
        return true;
      }
    }
    return false;
  }

  const beamActive = b => b.beam && b.beam.t > WARN.beam;

  function touches(world, x, y, w, h) {
    const b = world.boss;
    if (!b || b.dying) return null;
    if (hullTouches(b, x, y, w, h)) return 'boss';
    for (const p of b.parts) {
      if (p.hp <= 0 || p.phase !== b.phase || b.phase === 3 && b.mode !== 'stand') continue;
      if (W().overlap(x, y, w, h, p.x, p.y, p.w * 0.8, p.h * 0.8)) return 'boss';
    }
    if (beamActive(b) && x < b.x - HULL_EDGE && Math.abs(y - b.beam.y) < BEAM_HALF + h / 2) return 'beam';
    return null;
  }

  function threatens(world, x, y, ahead) {
    const b = world.boss;
    if (b.phase < 3 && x > b.x - HULL_EDGE - 60) return true;
    if (b.beam && b.beam.t + ahead > WARN.beam && Math.abs(y - b.beam.y) < BEAM_HALF + 14) return true;
    if (b.phase === 3) {
      const t = b.parts[6];
      const at = b.mode === 'hop' ? b.next : t;
      return Math.abs(x - at.x) < 80 && Math.abs(y - at.y) < 80;
    }
    return false;
  }

  function guns(world) {
    const b = world.boss;
    for (let i = 0; i < 4; i++) {
      const p = b.parts[i];
      if (p.hp <= 0) continue;
      const t = (b.t + i * 50) % 200;
      if (t === 200 - WARN.gun) W().emit(world, 'telegraph', { x: p.x, y: p.y });
      p.charging = t >= 200 - WARN.gun;
      if (t === 199 && world.ship.alive) {
        for (let k = -1; k <= 1; k++) W().aim(world, p.x - 40, p.y, 3, k * 0.2);
        W().emit(world, 'enemyShot', { x: p.x, y: p.y });
      }
    }
    // Fighters launch from the middle of the deck.
    const t = b.t % 420;
    if (t === 300) W().emit(world, 'telegraph', { x: b.x - HULL_EDGE, y: CY });
    if (t >= 340 && t <= 370 && t % 15 === 10 && Math.hypot(b.x - HULL_EDGE - world.ship.x, CY - world.ship.y) > 200) {
      W().spawn(world, 'dart', { x: b.x - HULL_EDGE, y: CY, leader: t === 340 });
    }
  }

  function beam(world) {
    const b = world.boss;
    const muzzle = b.x - HULL_EDGE;
    if (b.beam) {
      b.beam.t++;
      if (b.beam.t === WARN.beam + 1) W().emit(world, 'beamFire', { x: muzzle, y: b.beam.y });
      if (b.beam.t > WARN.beam + BEAM_STEPS) b.beam = null;
    } else if (b.t % 360 === 200 && world.ship.alive) {
      b.beam = { t: 0, y: W().clamp(world.ship.y, C.play.top + 40, C.play.bottom - 40) };
      W().emit(world, 'beamCharge', { x: muzzle, y: b.beam.y });
    }
  }

  function generators(world) {
    const b = world.boss;
    for (let i = 0; i < 2; i++) {
      const p = b.parts[4 + i];
      if (p.hp <= 0) continue;
      const t = (b.t + i * 85) % 170;
      if (t === 170 - WARN.pulse) W().emit(world, 'telegraph', { x: p.x, y: p.y });
      p.charging = t >= 170 - WARN.pulse;
      if (t === 169 && world.ship.alive && Math.hypot(p.x - world.ship.x, p.y - world.ship.y) > 130) {
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2 + i * 0.4;
          W().addBullet(world, p.x + Math.cos(a) * 30, p.y + Math.sin(a) * 30, Math.cos(a) * 2.4, Math.sin(a) * 2.4);
        }
        W().emit(world, 'enemyShot', { x: p.x, y: p.y });
      }
    }
    beam(world);
  }

  // Where to hop next: never close to the ship.
  function choose(world) {
    for (let i = 0; i < 12; i++) {
      const x = Math.round(C.width * (0.42 + world.rng() * 0.48));
      const y = Math.round(C.play.top + 90 + world.rng() * (C.play.bottom - C.play.top - 180));
      if (Math.hypot(x - world.ship.x, y - world.ship.y) > 320) return { x, y };
    }
    return { x: world.ship.x < C.width / 2 ? C.width - 160 : 200, y: world.ship.y < CY ? C.play.bottom - 120 : C.play.top + 120 };
  }

  function throne(world) {
    const b = world.boss, p = b.parts[6];
    const rage = p.hp < p.maxHp / 2;
    b.modeT++;
    if (b.mode === 'hop') {
      if (b.modeT === 1) W().emit(world, 'telegraph', { x: b.next.x, y: b.next.y });
      if (b.modeT >= WARN.hop) {
        p.x = b.next.x;
        p.y = b.next.y;
        b.mode = 'stand';
        b.modeT = 0;
        b.hops++;
        W().emit(world, 'dash', { x: p.x, y: p.y });
      }
      return;
    }
    const style = b.hops % 3;
    if (b.modeT === 20 || rage && b.modeT === 110) W().emit(world, 'telegraph', { x: p.x, y: p.y });
    if (world.ship.alive) {
      if (style === 0 && (b.modeT === 62 || rage && b.modeT === 152)) {
        for (let k = -3; k <= 3; k++) W().aim(world, p.x, p.y, 3.1, k * 0.17);
        W().emit(world, 'enemyShot', { x: p.x, y: p.y });
      } else if (style === 1 && (b.modeT === 62 || b.modeT === 92 || rage && b.modeT === 122)) {
        for (let k = 0; k < 12; k++) {
          const a = k / 12 * Math.PI * 2 + b.modeT * 0.01;
          W().addBullet(world, p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 40, Math.cos(a) * 2.4, Math.sin(a) * 2.4);
        }
        W().emit(world, 'enemyShot', { x: p.x, y: p.y });
      } else if (style === 2 && b.modeT >= 62 && b.modeT <= 140 && b.modeT % (rage ? 9 : 13) === 0) {
        W().aim(world, p.x, p.y, 3.4, Math.sin(b.modeT / 11) * 0.45);
        W().emit(world, 'enemyShot', { x: p.x, y: p.y });
      }
    }
    if (b.modeT >= STAND) {
      b.mode = 'hop';
      b.modeT = 0;
      b.next = choose(world);
    }
  }

  function update(world) {
    const b = world.boss;
    for (const p of b.parts) if (p.flash > 0) p.flash--;
    if (b.dying) {
      b.dying++;
      if (b.dying % 8 === 0) {
        const k = b.dying / 8;
        W().emit(world, 'explosion', {
          x: b.parts[6].x - 160 + (k * 97) % 320, y: 80 + (k * 139) % 560, kind: k % 3 ? 'turret' : 'part', gained: 0
        });
      }
      if (b.dying > 250) W().win(world);
      return;
    }
    if (b.entering) {
      b.x -= 1.8;
      if (b.x <= C.width) {
        b.x = C.width;
        b.entering = false;
        b.t = 0;
      }
      place(world);
      return;
    }
    // The hull falls back once Zhurr takes to his throne.
    if (b.phase === 3 && b.x < C.width + 260) b.x += 2;
    if (b.pause > 0) {
      b.pause--;
      place(world);
      return;
    }
    b.t++;
    place(world);
    if (b.phase === 1) guns(world);
    else if (b.phase === 2) generators(world);
    else throne(world);
  }

  function info(world) {
    let hp = 0, max = 0;
    for (const p of world.boss.parts) {
      hp += p.hp;
      max += p.maxHp;
    }
    return { name: NAME, ratio: hp / max };
  }

  const tip = world => TIPS[world.boss.phase];
  const broken = world => Object.keys(world.level.broken).length;

  SL.sovereign = {
    NAME, SPEAKER: 'zhurr', WARN, TIPS, LINES, HULL_EDGE, BEAM_HALF,
    start, update, targets, hitBy, bomb, contact, touches, threatens, info, broken, tip, beamActive
  };
  SL.bosses = SL.bosses || {};
  SL.bosses.sovereign = SL.sovereign;
})(globalThis.SL || (globalThis.SL = {}));
