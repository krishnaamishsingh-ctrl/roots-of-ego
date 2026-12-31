/* Roots of Ego — 6-Boss Unique AI, Phases, Curse, Time & Gravity Patterns */
window.ROE_BOSS_AI = (() => {
  'use strict';

  function triggerGravityCrush(env, dur = 4.6) {
    const { game, hero, boss, AUDIO, GROUND_Y, floorCracks, spawnParts, showBanner } = env;
    game.gravityTimer = dur;
    game.shake = 19;
    game.flashAlpha = 0.42;
    game.flashColor = '#9333ea';
    game.speedLinesAlpha = 0.85;
    AUDIO.playGravityLock();

    hero.isFlying = false;
    hero.isCharging = false;
    hero.chargeTime = 0;
    hero.gravityStage = 0;
    hero.gravityProgress = 0;
    hero.struggling = false;
    if (hero.y < GROUND_Y - 12) hero.vy = 1280;
    floorCracks.push({ x: hero.x, width: 145, life: 7.0 });
    spawnParts(hero.x, GROUND_Y - 8, 22, '#c084fc', 340, 4.5, 0.5, 340);
    showBanner('GRAVITY CRUSH', 'HOLD ▲ FLY TO PUSH UP & BREAK FREE!', 2.6);
    if (boss.patternData) boss.patternData.casted = true;
  }

  function addSkyCracks(game) {
    game.skyCracks = [];
    for (let i = 0; i < 6; i++) {
      const pts = [];
      let cx = 130 + i * 205 + (Math.random() - 0.5) * 70, cy = 0;
      pts.push({ x: cx, y: cy });
      for (let s = 0; s < 5; s++) {
        cx += (Math.random() - 0.5) * 85;
        cy += 62 + Math.random() * 52;
        pts.push({ x: cx, y: cy });
      }
      game.skyCracks.push(pts);
    }
  }

  function spawnOrb(env, sx, sy, kind, color, speed = 240) {
    const { hero, projectiles } = env;
    const ang = Math.atan2((hero.y - 42) - sy, hero.x - sx);
    projectiles.push({
      kind, x: sx, y: sy,
      vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      radius: 34, life: 6.2, homingTime: 2.1, parried: false, color
    });
  }

  function checkThresholds(env) {
    const { boss, game, AUDIO, spawnParts, showBanner, bossSay, addText } = env;
    if (boss.state === 'dying' || boss.hp <= 0) return;
    const pct = boss.hp / boss.maxHp;

    if (boss.id === 'karnok' && !game.phase2 && pct <= 0.50) {
      game.phase2 = true;
      boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.1;
      game.shake = 18; game.flashAlpha = 0.55; game.flashColor = '#f97316';
      AUDIO.playSlam(); spawnParts(boss.x, boss.y, 40, '#fbbf24', 440, 5, 0.7, 120);
      showBanner('MOLTEN OVERDRIVE', 'KARNOK SHEDS HIS ARMOR!', 2.6);
      bossSay('phase2', 4.0);
    } else if (boss.id === 'morveth' && !game.phase2 && pct <= 0.52) {
      game.phase2 = true; game.curseWorldTimer = 7.5;
      boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.05;
      game.shake = 15; game.flashAlpha = 0.48; game.flashColor = '#84cc16';
      showBanner('DECAY WORLD', 'AURA WEAKENED — STAY OUT OF POOLS!', 2.8);
      bossSay('curseCast', 4.2);
    } else if (boss.id === 'kronath' && !boss.rewindUsed && pct <= 0.28) {
      boss.rewindUsed = true; game.phase2 = true;
      const heal = Math.round(boss.maxHp * 0.25);
      boss.hp = Math.min(boss.maxHp, boss.hp + heal);
      boss.displayHpTrail = boss.hp;
      game.timeFreezeTimer = 0.9; game.flashAlpha = 0.52; game.flashColor = '#7dd3fc';
      addText(boss.x, boss.y - 120, `+${heal} REWIND`, '#7dd3fc', 28);
      showBanner('TIME REWIND', 'KRONATH REVERSES HIS WOUNDS!', 2.8);
      bossSay('rewind', 4.2);
    } else if (boss.id === 'dravos') {
      if (boss.powerLevel === 0 && pct <= 0.68) {
        boss.powerLevel = 1; game.phase2 = false;
        boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.15;
        game.shake = 18; game.flashAlpha = 0.55; game.flashColor = '#c026d3';
        showBanner('DRAVOS — 80% POWER', 'GRAVITY MAGIC AWAKENS!', 2.8);
        bossSay('power80', 4.2);
      } else if (boss.powerLevel === 1 && pct <= 0.36) {
        boss.powerLevel = 2; game.phase2 = true;
        boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.25;
        addSkyCracks(game); game.impactFrameTimer = 0.22;
        game.shake = 22; game.flashAlpha = 0.68; game.flashColor = '#e11d48';
        showBanner('DRAVOS — 100% POSSESSION', 'FULL DEVIL VESSEL UNLEASHED!', 3.0);
        bossSay('power100', 4.4);
      }
    } else if (boss.id === 'vaelkor' && !game.phase2 && pct <= 0.50) {
      game.phase2 = true; addSkyCracks(game);
      game.impactFrameTimer = 0.30; game.shake = 24;
      game.flashAlpha = 0.72; game.flashColor = '#e11d48';
      game.speedLinesAlpha = 1.0;
      boss.state = 'transform'; boss.pattern = 'gravityMagic';
      boss.patternData = { telegraphDur: 0.9, casted: false, debrisTick: 0.25, forceAwaken: true };
      boss.patternTimer = 0.9;
      boss.handL.pose = 'open_rune'; boss.handL.targetX = 610; boss.handL.targetY = 190; boss.handL.glow = 1.4;
      boss.handR.pose = 'open_rune'; boss.handR.targetX = 1105; boss.handR.targetY = 190; boss.handR.glow = 1.4;
      spawnParts(boss.x, boss.y - 30, 52, '#ff2e5b', 500, 6, 0.85, 40);
      showBanner('TRUE GRAVITY DOMAIN', 'HOLD ▲ FLY — UNLEASH 100% POTENTIAL!', 3.2);
      bossSay('gravityCast', 4.0);
    }
  }

  function startPattern(env, name) {
    const { boss, hero, game, hazards, GROUND_Y, clamp, bossSay } = env;
    boss.pattern = name;
    boss.state = 'telegraph';
    const spd = (game.phase2 ? 1.24 : 1.0) * (boss.id === 'vaelkor' ? 1.12 : boss.id === 'vexar' ? 0.88 : 1.0);
    const useL = Math.random() < 0.58;
    const hand = useL ? boss.handL : boss.handR;

    if (name === 'clawSweep') {
      const ty = clamp(hero.y - 45, 175, GROUND_Y - 52);
      const pd = { useL, hand, startX: 985, startY: ty - 30, endX: 110, endY: ty + 18, execDur: 0.36 / spd, didHit: false, doubleSwipe: game.phase2 && Math.random() < 0.5 };
      boss.patternData = pd;
      hand.pose = 'claw'; hand.targetX = pd.startX; hand.targetY = pd.startY; hand.targetRot = -0.35; hand.glow = 1.0;
      boss.patternTimer = 0.72 / spd;
      hazards.push({ kind: 'sweepTelegraph', x1: pd.startX, y1: pd.startY, x2: pd.endX, y2: pd.endY, timer: boss.patternTimer, maxTimer: boss.patternTimer });
    } else if (name === 'fistSlam' || name === 'blunderSlam') {
      const sx = clamp(hero.x + hero.vx * 0.16, 130, 820);
      const pd = { useL, hand, slamX: sx, execDur: 0.24 / spd, slammed: false, isBlunder: name === 'blunderSlam' };
      boss.patternData = pd;
      hand.pose = 'fist'; hand.targetX = sx; hand.targetY = 175; hand.targetRot = 0; hand.glow = 1.0;
      boss.patternTimer = 0.76 / spd;
      hazards.push({ kind: 'slamColumn', x: sx, width: 118, timer: boss.patternTimer, maxTimer: boss.patternTimer });
    } else if (name === 'orbAttack') {
      const mapCol = { vexar: '#2dd4bf', karnok: '#f97316', morveth: '#a3e635', kronath: '#7dd3fc', dravos: '#d946ef', vaelkor: '#9333ea' };
      boss.patternData = { count: (game.phase2 || boss.id === 'vaelkor') ? 2 : 1, color: mapCol[boss.id] || '#9333ea', kind: boss.id === 'vaelkor' || boss.id === 'dravos' ? 'gravityOrb' : 'darkOrb' };
      boss.handL.pose = 'open_rune'; boss.handL.targetX = 650; boss.handL.targetY = 270; boss.handL.glow = 1.0;
      if (boss.patternData.count > 1) { boss.handR.pose = 'open_rune'; boss.handR.targetX = 760; boss.handR.targetY = 390; boss.handR.glow = 1.0; }
      boss.patternTimer = 0.65 / spd;
    } else if (name === 'cursePools') {
      boss.patternData = {}; boss.patternTimer = 0.55;
      boss.handL.pose = 'open_rune'; boss.handL.targetY = 250; boss.handR.pose = 'open_rune'; boss.handR.targetY = 250;
      game.curseWorldTimer = Math.max(game.curseWorldTimer, 4.5);
      hazards.push({ kind: 'cursePool', x: clamp(hero.x, 120, 820), radius: 92, life: 6.0, tick: 0.4 });
      if (game.phase2) hazards.push({ kind: 'cursePool', x: clamp(hero.x + 220, 140, 840), radius: 80, life: 5.5, tick: 0.4 });
      bossSay('curseCast', 3.4);
    } else if (name === 'timeStop') {
      boss.patternData = { cutSpawned: false }; boss.patternTimer = 0.55;
      boss.handL.pose = 'open_rune'; boss.handR.pose = 'open_rune';
      game.timeFreezeTimer = 1.35; game.flashAlpha = 0.35; game.flashColor = '#cbd5e1';
      hazards.push({ kind: 'timeCut', x: hero.x, y: hero.y - 42, timer: 1.05, ready: false, life: 1.45, hit: false });
      hazards.push({ kind: 'timeCut', x: clamp(hero.x + 95, 110, 860), y: hero.y - 68, timer: 1.25, ready: false, life: 1.65, hit: false });
    } else if (name === 'gravityMagic') {
      boss.patternData = { casted: false, debrisTick: 0.2 }; boss.patternTimer = 0.85;
      boss.handL.pose = 'open_rune'; boss.handL.targetX = 610; boss.handL.targetY = 195; boss.handL.glow = 1.4;
      boss.handR.pose = 'open_rune'; boss.handR.targetX = 1105; boss.handR.targetY = 195; boss.handR.glow = 1.4;
      bossSay('gravityCast', 3.4);
    }
  }

  function pickNextPattern(env) {
    const { boss, hero, game } = env;
    const id = boss.id;
    if (boss.specialCooldown <= 0) {
      if (id === 'vaelkor') { boss.specialCooldown = game.phase2 ? 11.5 : 14.5; return 'gravityMagic'; }
      if (id === 'dravos' && boss.powerLevel >= 1) { boss.specialCooldown = boss.powerLevel >= 2 ? 12.5 : 15.5; return 'gravityMagic'; }
      if (id === 'morveth') { boss.specialCooldown = 10.5; return 'cursePools'; }
      if (id === 'kronath') { boss.specialCooldown = 9.5; return 'timeStop'; }
      if (id === 'vexar') { boss.specialCooldown = 11; return 'blunderSlam'; }
    }
    if (boss.orbCooldown <= 0) { boss.orbCooldown = game.phase2 ? 6.5 : 8.5; return 'orbAttack'; }
    return (hero.y < env.GROUND_Y - 85 ? Math.random() < 0.65 : Math.random() < 0.42) ? 'clawSweep' : 'fistSlam';
  }

  function update(dt, env) {
    const { boss, hero, game, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero, spawnParts, floorCracks, hazards, bossSay } = env;
    if (boss.displayHpTrail > boss.hp) boss.displayHpTrail = Math.max(boss.hp, boss.displayHpTrail - 420 * dt);
    if (boss.hitFlash > 0) boss.hitFlash -= dt;
    if (boss.armorBreakTimer > 0) boss.armorBreakTimer -= dt;
    if (boss.speakRingTimer > 0) { boss.speakRingTimer -= dt; boss.jawOpenTarget = 0.62 + Math.sin(game.time * 18) * 0.25; }
    else if (boss.state !== 'transform' && boss.pattern !== 'gravityMagic') boss.jawOpenTarget = 0;
    boss.jawOpen = lerp(boss.jawOpen, boss.jawOpenTarget, clamp(dt * 12, 0, 1));
    boss.x = boss.baseX + Math.sin(game.time * 1.1) * 10;
    boss.y = boss.baseY + Math.sin(game.time * 1.7) * 12;

    if (boss.state === 'dying') {
      boss.jawOpenTarget = 1.0;
      if (Math.random() < 0.45) spawnParts(boss.x + (Math.random() - 0.5) * 180, boss.y + (Math.random() - 0.5) * 200, 3, '#ff2e5b', 220, 4, 0.5, -40);
      return;
    }
    if (boss.specialCooldown > 0) boss.specialCooldown -= dt;
    if (boss.orbCooldown > 0) boss.orbCooldown -= dt;

    if (boss.state === 'stunned') {
      boss.patternTimer -= dt;
      boss.handL.targetY = GROUND_Y - 18; boss.handR.targetY = GROUND_Y - 18;
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 0.9; }
    } else if (boss.state === 'transform') {
      boss.jawOpenTarget = 1.0;
      boss.handL.targetX = 620; boss.handL.targetY = 230; boss.handL.pose = 'claw';
      boss.handR.targetX = 1110; boss.handR.targetY = 230; boss.handR.pose = 'claw';
      boss.patternTimer -= dt;
      if (boss.patternTimer <= 0) {
        if (boss.pattern === 'gravityMagic') { boss.state = 'telegraph'; boss.patternTimer = 0.15; }
        else { boss.state = 'idle'; boss.jawOpenTarget = 0; boss.cooldown = 0.85; }
      }
    } else if (boss.state === 'idle') {
      boss.handL.pose = 'idle'; boss.handR.pose = 'idle';
      boss.handL.targetX = boss.x - 195 + Math.sin(game.time * 1.5) * 14;
      boss.handL.targetY = boss.y + 30 + Math.cos(game.time * 2.1) * 18;
      boss.handL.targetRot = -0.18; boss.handL.glow = lerp(boss.handL.glow, 0, dt * 4);
      boss.handR.targetX = boss.x + 175 + Math.cos(game.time * 1.5) * 14;
      boss.handR.targetY = boss.y + 25 + Math.sin(game.time * 2.0) * 18;
      boss.handR.targetRot = 0.22; boss.handR.glow = lerp(boss.handR.glow, 0, dt * 4);
      boss.cooldown -= dt;
      if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env));
    } else if (boss.pattern === 'clawSweep') {
      const pd = boss.patternData, h = pd.hand;
      boss.patternTimer -= dt;
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = pd.execDur;
        game.speedLinesAlpha = Math.max(game.speedLinesAlpha, 0.5); AUDIO.playSlash(1);
      } else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1), ease = 1 - Math.pow(1 - p, 3);
        h.x = lerp(pd.startX, pd.endX, ease); h.y = lerp(pd.startY, pd.endY, ease);
        h.targetX = h.x; h.targetY = h.y; h.rot = lerp(-0.35, -1.2, ease);
        if (!pd.didHit && dist(hero.x, hero.y - 40, h.x, h.y) < 76) { pd.didHit = true; damageHero(boss.id === 'vexar' ? 14 : 18, -360); }
        if (boss.patternTimer <= 0) {
          if (pd.doubleSwipe) {
            pd.doubleSwipe = false; pd.hand = pd.useL ? boss.handR : boss.handL; pd.didHit = false;
            const ny = clamp(hero.y - 45, 180, GROUND_Y - 58);
            pd.startX = 990; pd.startY = ny - 22; pd.endX = 110; pd.endY = ny + 18;
            boss.state = 'telegraph'; boss.patternTimer = 0.44;
            hazards.push({ kind: 'sweepTelegraph', x1: pd.startX, y1: pd.startY, x2: pd.endX, y2: pd.endY, timer: 0.44, maxTimer: 0.44 });
          } else { boss.state = 'idle'; boss.cooldown = game.phase2 ? 0.72 : 1.15; }
        }
      }
    } else if (boss.pattern === 'fistSlam' || boss.pattern === 'blunderSlam') {
      const pd = boss.patternData, h = pd.hand;
      boss.patternTimer -= dt;
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        h.x = pd.slamX; h.y = lerp(175, GROUND_Y - 26, p * p); h.targetX = h.x; h.targetY = h.y;
        if (!pd.slammed && p >= 0.92) {
          pd.slammed = true; game.shake = Math.max(game.shake, 16); AUDIO.playSlam();
          floorCracks.push({ x: pd.slamX, width: 150, life: 6.5 });
          spawnParts(pd.slamX, GROUND_Y - 6, 22, boss.id === 'karnok' ? '#f97316' : '#ff2e5b', 360, 5, 0.5, 380);
          if (dist(hero.x, hero.y - 36, pd.slamX, GROUND_Y - 30) < 92) damageHero(boss.id === 'vexar' ? 14 : 22, hero.x < pd.slamX ? -340 : 340);
          const col = boss.id === 'karnok' ? '#f97316' : '#ff2e5b';
          [-1, 1].forEach(dir => hazards.push({ kind: 'shockwave', x: pd.slamX + dir * 34, y: GROUND_Y, vx: dir * (game.phase2 ? 490 : 380), w: 44, h: 64, life: 1.8, hit: false, color: col }));
        }
        if (boss.patternTimer <= 0) {
          if (pd.isBlunder) { boss.state = 'stunned'; boss.patternTimer = 2.2; bossSay('blunder', 2.8); }
          else { boss.state = 'idle'; boss.cooldown = game.phase2 ? 0.72 : 1.15; }
        }
      }
    } else if (boss.pattern === 'orbAttack') {
      const pd = boss.patternData; boss.patternTimer -= dt;
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.45;
        spawnOrb(env, boss.handL.x - 18, boss.handL.y, pd.kind, pd.color, 235);
        if (pd.count > 1) spawnOrb(env, boss.handR.x - 18, boss.handR.y, pd.kind, pd.color, 245);
        AUDIO.playCue('silence_drop_boom');
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = game.phase2 ? 0.8 : 1.2; }
    } else if (boss.pattern === 'cursePools' || boss.pattern === 'timeStop') {
      boss.patternTimer -= dt;
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.05; }
    } else if (boss.pattern === 'gravityMagic') {
      const pd = boss.patternData; boss.patternTimer -= dt; boss.jawOpenTarget = 0.92;
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 4.6; triggerGravityCrush(env, 4.6);
      } else if (boss.state === 'executing') {
        pd.debrisTick -= dt;
        if (pd.debrisTick <= 0) {
          pd.debrisTick = game.phase2 ? 0.62 : 0.78;
          hazards.push({ kind: 'debrisColumn', x: clamp(hero.x + (Math.random() - 0.5) * 230, 110, 820), y: -90, vy: 0, width: 58, telegraph: 0.72, falling: false, hit: false });
        }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.jawOpenTarget = 0; boss.cooldown = game.phase2 ? 0.85 : 1.3; }
      }
    }

    [boss.handL, boss.handR].forEach(h => {
      if (boss.state !== 'executing' || !['clawSweep', 'fistSlam', 'blunderSlam'].includes(boss.pattern)) {
        h.x = lerp(h.x, h.targetX, clamp(dt * 9, 0, 1));
        h.y = lerp(h.y, h.targetY, clamp(dt * 9, 0, 1));
        h.rot = lerp(h.rot, h.targetRot, clamp(dt * 9, 0, 1));
      }
    });
  }

  return { checkThresholds, update, triggerGravityCrush };
})();
