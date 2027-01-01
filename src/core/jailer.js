// The Jailer, boss of mission 2: a flying war serpent. Phase 1: shoot the pods off its
// back. Phase 2: hurt its head while it charges. Phase 3: hit the core in its open jaws.
// Every attack is announced at least 0.6 s ahead.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const NAME = 'THE JAILER';
  const CY = (C.play.top + C.play.bottom) / 2;
  const PODS = 8;
  const POD_HP = 10, HEAD_HP = 100, CORE_HP = 120;
  const SPACING = 9;             // trail points between two segments
  const WARN = Object.freeze({ pod: 40, spit: 42, charge: 60, wheel: 42, spiral: 42 });
  const JAWS = Object.freeze({ closed: 170, opening: 30, open: 210, closing: 30 });
  const TIPS = {
    1: 'SHOOT THE GLOWING PODS ON ITS BACK',
    2: 'MOVE OFF THE DASHED LINES WHEN THE HEAD CHARGES',
    3: 'FIRE INTO ITS JAWS WHILE THEY ARE OPEN'
  };

  const LINES = {
    1: 'JAILER! COLLECT ONE MORE PRISONER.',
    again: 'STILL ALIVE? JAILER, AGAIN!',
    2: 'ITS TEETH ARE ENOUGH FOR YOU!',
    3: 'OPEN WIDE! SWALLOW THAT SHIP!',
    end: 'NO! NOT MY JAILER! THE CROWN WILL...'
  };

  function say(world, key) {
    const text = LINES[key];
    world.boss.taunt = { text, until: world.time + 210 };
    W().emit(world, 'speech', { who: 'zhurr', text });
  }

  function start(world, phase) {
    world.level.broken = world.level.broken || {};
    const gone = world.level.broken;
    const boss = {
      impl: 'jailer', phase: phase || 1, t: 0, clock: 0, pause: 0, dying: 0, entering: true, limit: C.width,
      x: C.width + 90, y: CY, angle: Math.PI, trail: [], mode: 'glide', modeT: 0, open: 0, taunt: null,
      pods: Array.from({ length: PODS }, (_, i) => ({
        id: 'pod' + i, x: C.width + 200, y: CY, w: 36, h: 36, hp: gone['pod' + i] ? 0 : POD_HP, maxHp: POD_HP, flash: 0
      })),
      head: { id: 'head', x: 0, y: 0, w: 76, h: 60, hp: gone.head ? 0 : HEAD_HP, maxHp: HEAD_HP, flash: 0 },
      core: { id: 'core', x: 0, y: 0, w: 44, h: 44, hp: gone.core ? 0 : CORE_HP, maxHp: CORE_HP, flash: 0 }
    };
    world.boss = boss;
    say(world, boss.phase === 1 ? 1 : 'again');
    W().emit(world, 'bossStart', { phase: boss.phase });
    advance(world);
  }

  function targets(world) {
    const b = world.boss;
    if (!b || b.entering || b.pause > 0 || b.dying) return [];
    if (b.phase === 1) return b.pods.filter(p => p.hp > 0 && p.x < C.width - 10 && p.x > 0);
    if (b.phase === 2) return b.head.hp > 0 && b.head.x < C.width - 10 ? [b.head] : [];
    return b.core.hp > 0 && b.open > 0.6 ? [b.core] : [];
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
    const gained = W().reward(world, p.id === 'core' ? 20000 : p.id === 'head' ? 6000 : 1200);
    W().emit(world, 'explosion', { x: p.x, y: p.y, kind: p.id === 'core' ? 'part' : 'turret', gained });
    advance(world);
  }

  function advance(world) {
    const b = world.boss;
    const done = b.phase === 1 ? b.pods.every(p => p.hp <= 0) : b.phase === 2 ? b.head.hp <= 0 : b.core.hp <= 0;
    if (!done) return;
    W().compact(world.bullets, () => false);
    world.hazards = null;
    if (b.phase < 3) {
      b.phase++;
      b.t = 0;
      b.mode = 'glide';
      b.modeT = 0;
      b.pause = 150;
      say(world, b.phase === 2 ? 2 : 3);
      W().emit(world, 'bossPhase', { phase: b.phase });
      if (world.bombs < C.bomb.max) SL.items.drop(world, 'bomb', 500, CY);
      // The second missed phase is forgiven with a shield.
      if (b.phase === 3 && !world.shield) SL.items.drop(world, 'shield', 560, CY - 90);
    } else {
      b.dying = 1;
      world.ship.invulnerable = 1e6;
      world.enemies.length = 0;
      say(world, 'end');
      W().emit(world, 'bossDown', { x: b.x, y: b.y });
    }
  }

  // Moves the head towards a point, turning its face the way it goes.
  function steer(b, x, y, speed) {
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy);
    if (d > 0.5) {
      const move = Math.min(speed, d);
      b.x += dx / d * move;
      b.y += dy / d * move;
      b.angle = Math.atan2(dy, dx);
    }
    return d <= speed;
  }

  // The long loop it flies when it is not doing anything else.
  function path(t) {
    return { x: C.width - 370 + Math.cos(t / 150) * 320, y: CY + Math.sin(t / 97) * 230 };
  }

  function follow(b) {
    const last = b.trail[0];
    if (!last || Math.hypot(b.x - last.x, b.y - last.y) >= 4) {
      b.trail.unshift({ x: b.x, y: b.y });
      if (b.trail.length > (PODS + 2) * SPACING) b.trail.pop();
    }
    b.pods.forEach((p, i) => {
      const at = b.trail[Math.min(b.trail.length - 1, (i + 1) * SPACING)];
      // Before the body has followed in, segments wait off screen behind the head.
      const known = b.trail.length > (i + 1) * SPACING;
      p.x = known ? at.x : b.x + (i + 1) * 36;
      p.y = known ? at.y : b.y;
      if (p.flash > 0) p.flash--;
    });
    const h = b.head, c = b.core;
    h.x = b.x;
    h.y = b.y;
    c.x = b.x - 22;
    c.y = b.y;
    if (h.flash > 0) h.flash--;
    if (c.flash > 0) c.flash--;
  }

  const near = (world, p, r) => Math.hypot(p.x - world.ship.x, p.y - world.ship.y) < r;

  function spit(world, x, y, count, gap, speed) {
    for (let i = 0; i < count; i++) W().aim(world, x, y, speed, (i - (count - 1) / 2) * gap);
    W().emit(world, 'enemyShot', { x, y });
  }

  function phaseOne(world) {
    const b = world.boss;
    const p = path(b.clock);
    steer(b, p.x, p.y, 3.4);
    // The living pods take turns to shoot, each glowing first.
    const alive = b.pods.filter(q => q.hp > 0);
    for (const q of b.pods) q.charging = false;
    if (alive.length) {
      const period = 42;
      const who = alive[Math.floor(b.t / period) % alive.length];
      const t = b.t % period;
      who.charging = t >= period - WARN.pod && who.x < C.width - 20;
      if (t === period - 1 && who.x < C.width - 20 && who.x > 60 && !near(world, who, 130) && world.ship.alive) {
        spit(world, who.x, who.y, 3, 0.2, 3.2);
      }
    }
  }

  function phaseTwo(world) {
    const b = world.boss;
    b.modeT++;
    if (b.mode === 'glide') {
      const p = path(b.clock);
      steer(b, p.x, p.y, 4);
      const t = b.modeT % 110;
      if (t === 40) W().emit(world, 'telegraph', { x: b.x, y: b.y });
      if (t === 40 + WARN.spit && !near(world, b, 170) && world.ship.alive) spit(world, b.x - 30, b.y, 7, 0.19, 3.6);
      if (b.modeT > 250) {
        b.mode = 'aim';
        b.modeT = 0;
      }
    } else if (b.mode === 'aim') {
      // Draws back to the right edge; the height is locked halfway.
      if (b.modeT === 1 || b.modeT === 24) b.targetY = W().clamp(world.ship.y, C.play.top + 50, C.play.bottom - 50);
      if (b.modeT === 24) W().emit(world, 'telegraph', { x: b.x, y: b.targetY });
      const there = steer(b, C.width - 70, b.targetY, 9);
      b.angle = Math.PI;
      if (b.modeT >= 24 + WARN.charge && there) {
        b.mode = 'charge';
        b.modeT = 0;
        W().emit(world, 'claw', { x: b.x, y: b.y });
      }
    } else if (b.mode === 'charge') {
      if (steer(b, 90, b.targetY, 13)) {
        b.mode = 'wheel';
        b.modeT = 0;
        W().emit(world, 'telegraph', { x: b.x, y: b.y });
      }
    } else if (b.mode === 'wheel') {
      // Turns round first. It goes back the way it came, still marked by the lines.
      b.angle = 0;
      if (b.modeT >= WARN.wheel) {
        b.mode = 'return';
        b.modeT = 0;
      }
    } else if (steer(b, C.width * 0.67, b.targetY, 8)) {
      b.mode = 'glide';
      b.modeT = 0;
    }
  }

  function phaseThree(world) {
    const b = world.boss;
    steer(b, C.width - 150, CY + Math.sin(b.clock / 80) * 130, 3);
    b.angle = Math.PI;
    let t = b.t % (JAWS.closed + JAWS.opening + JAWS.open + JAWS.closing);
    const rage = b.core.hp < CORE_HP / 2;
    if (t < JAWS.closed) {
      b.open = 0;
      if (t === 30 || t === 80 || rage && t === 130) SL.hazards.lightning(world, 0);
    } else if ((t -= JAWS.closed) < JAWS.opening) {
      if (t === 0) W().emit(world, 'coreOpen', { x: b.x, y: b.y });
      b.open = t / JAWS.opening;
    } else if ((t -= JAWS.opening) < JAWS.open) {
      b.open = 1;
      if (t >= WARN.spiral && t % (rage ? 9 : 12) === 0) {
        const a = Math.PI + Math.sin(t / 30) * 1.15;
        W().addBullet(world, b.x - 60, b.y, Math.cos(a) * 3.3, Math.sin(a) * 3.3);
        if (rage) W().addBullet(world, b.x - 60, b.y, Math.cos(-a) * 2.8, Math.sin(-a) * 2.8);
        if (t % 48 === 0) W().emit(world, 'enemyShot', { x: b.x, y: b.y });
      }
    } else b.open = 1 - (t - JAWS.open) / JAWS.closing;
  }

  function update(world) {
    const b = world.boss;
    b.clock++;
    if (b.dying) {
      b.dying++;
      follow(b);
      if (b.dying % 10 === 0) {
        const p = b.pods[(b.dying / 10) % PODS | 0];
        W().emit(world, 'explosion', { x: b.dying % 20 ? p.x : b.x, y: b.dying % 20 ? p.y : b.y, kind: 'part', gained: 0 });
      }
      if (b.dying > 230) W().win(world);
      return;
    }
    if (b.entering) {
      const p = path(b.clock);
      steer(b, p.x, p.y, 3.4);
      follow(b);
      if (b.clock > 170) {
        b.entering = false;
        b.t = 0;
      }
      return;
    }
    if (b.pause > 0) {
      b.pause--;
      const p = path(b.clock);
      steer(b, p.x, p.y, 3);
      follow(b);
      return;
    }
    b.t++;
    if (b.phase === 1) phaseOne(world);
    else if (b.phase === 2) phaseTwo(world);
    else phaseThree(world);
    follow(b);
  }

  // Everything that is solid but cannot be hurt right now sends shots away.
  function hitBy(world, shot, cx, cy, w, h) {
    const b = world.boss;
    for (const p of targets(world)) {
      if (shot.hit.includes(p.id) || !W().overlap(cx, cy, w, h, p.x, p.y, p.w, p.h)) continue;
      shot.hit.push(p.id);
      hitPart(world, p, shot.damage, shot.x, shot.y);
      if (!shot.pierce) shot.dead = true;
      return;
    }
    if (b.entering || b.dying || shot.hit.includes('head')) return;
    const headBlocks = b.phase !== 2 && W().overlap(cx, cy, w, h, b.head.x, b.head.y, 70, 54) && !(b.phase === 3 && b.open > 0.6);
    const podBlocks = b.phase !== 1 && b.pods.slice(0, 5).some(p => W().overlap(cx, cy, w, h, p.x, p.y, 28, 28));
    if (headBlocks || podBlocks && !shot.pierce) {
      shot.dead = true;
      W().emit(world, 'clink', { x: shot.x, y: shot.y });
    }
  }

  function bomb(world, amount) {
    for (const p of targets(world).slice()) hitPart(world, p, amount, p.x, p.y);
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

  function touches(world, x, y, w, h) {
    const b = world.boss;
    if (!b || b.dying) return null;
    if (W().overlap(x, y, w, h, b.head.x, b.head.y, 62, 46)) return 'jailer';
    // In the later phases only the neck is left of the body.
    const body = b.phase === 1 ? b.pods : b.pods.slice(0, 5);
    return body.some(p => W().overlap(x, y, w, h, p.x, p.y, 26, 26)) ? 'jailer' : null;
  }

  // Used by the autopilot: is this place dangerous `ahead` steps from now?
  function threatens(world, x, y, ahead) {
    const b = world.boss;
    if (Math.abs(x - b.x) < 70 && Math.abs(y - b.y) < 56) return true;
    const coming = b.mode === 'aim' && b.modeT > 24 + WARN.charge - ahead || b.mode === 'charge' ||
      b.mode === 'wheel' || b.mode === 'return';
    if (b.phase === 2 && coming && Math.abs(y - b.targetY) < 50 && x < C.width * 0.73) return true;
    return b.pods.some((p, i) => (b.phase === 1 || i < 5) && Math.abs(x - p.x) < 36 && Math.abs(y - p.y) < 34);
  }

  function info(world) {
    const b = world.boss;
    let hp = b.head.hp + b.core.hp, max = HEAD_HP + CORE_HP;
    for (const p of b.pods) {
      hp += p.hp;
      max += POD_HP;
    }
    return { name: NAME, ratio: hp / max };
  }

  const broken = world => Object.keys(world.level.broken).length;
  const tip = world => TIPS[world.boss.phase];

  SL.jailer = {
    NAME, SPEAKER: 'zhurr', LINES, WARN, TIPS, PODS, POD_HP, HEAD_HP, CORE_HP,
    start, update, targets, hitBy, bomb, contact, touches, threatens, info, broken, tip
  };
  SL.bosses = SL.bosses || {};
  SL.bosses.jailer = SL.jailer;
})(globalThis.SL || (globalThis.SL = {}));
