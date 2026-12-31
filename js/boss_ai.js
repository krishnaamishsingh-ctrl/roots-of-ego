/* Roots of Ego V3 — 6 Unique Moving Boss AIs, Anti-Spam Burst & Real Time Zero */
window.ROE_BOSS_AI = (() => {
  'use strict';

  function triggerGravityCrush(env, dur = 6.5, strict = true) {
    const { game, hero, boss, AUDIO, GROUND_Y, floorCracks, spawnParts, showBanner } = env;
    game.gravityTimer = dur;
    game.gravityStrict = strict;
    game.shake = 19;
    game.flashAlpha = 0.42;
    game.flashColor = '#9333ea';
    game.speedLinesAlpha = 0.85;
    AUDIO.playGravityLock();

    hero.isFlying = false; hero.isCharging = false; hero.chargeTime = 0;
    hero.gravityStage = 0; hero.gravityProgress = 0; hero.struggling = false;
    if (hero.y < GROUND_Y - 12) hero.vy = 1320;
    floorCracks.push({ x: hero.x, width: 155, life: 7.5 });
    spawnParts(hero.x, GROUND_Y - 8, 22, '#c084fc', 340, 4.5, 0.5, 340);
    showBanner('GRAVITY CRUSH', 'HOLD ▲ FLY TO PUSH UP & BREAK FREE!', 2.8);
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

  function spawnOrb(env, sx, sy, kind, color, speed = 250, dmg = 18) {
    const { hero, projectiles } = env;
    const ang = Math.atan2((hero.y - 42) - sy, hero.x - sx);
    projectiles.push({
      kind, x: sx, y: sy, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      radius: kind === 'plagueWisp' ? 24 : 32, life: 6.0,
      homingTime: kind === 'plagueWisp' ? 2.4 : 1.9, parried: false, color, dmg
    });
  }

  function spawnAuraBurst(env, color = '#ff2e5b', maxR = 230) {
    const { boss, hero, game, AUDIO, hazards, spawnParts, addText, clamp } = env;
    const cy = boss.id === 'vaelkor' ? boss.y - 40 : boss.y - 110;
    hazards.push({ kind: 'auraBurst', x: boss.x, y: cy, r: 32, maxR, life: 0.36, maxLife: 0.36, color });
    AUDIO.playBurst();
    game.shake = Math.max(game.shake, 14);
    spawnParts(boss.x, cy, 20, color, 420, 4.5, 0.42, 40);
    const dx = hero.x - boss.x;
    if (Math.abs(dx) < maxR) {
      const dir = dx >= 0 ? 1 : -1;
      hero.vx = dir * 580; hero.vy = Math.min(hero.vy, -240);
      addText(hero.x, hero.y - 84, 'REPULSED!', color, 20);
    }
    if (boss.id === 'vexar' || boss.id === 'kronath') {
      boss.x = clamp(hero.x + (hero.x > 640 ? -340 : 340), 120, 1140);
    } else if (boss.id === 'morveth') {
      boss.moveTargetX = hero.x > 640 ? 220 : 1040;
    } else if (boss.id === 'dravos') {
      boss.x = clamp(boss.x + (dx >= 0 ? -190 : 190), 130, 1130);
    }
  }

  /* Anti-spam gate: stops player from melting bosses in 35 seconds */
  function onBossHit(env, dmg) {
    const { boss } = env;
    if (boss.state === 'dying' || boss.state === 'stunned' || boss.state === 'transform') return;
    boss.burstHits = (boss.burstHits || 0) + 1;
    boss.burstDmg = (boss.burstDmg || 0) + dmg;
    const hitLimit = boss.id === 'vexar' ? 8 : 6;
    const hpLimit = boss.maxHp * 0.11;
    if ((boss.burstCooldown || 0) <= 0 && (boss.burstHits >= hitLimit || boss.burstDmg >= hpLimit)) {
      boss.burstHits = 0; boss.burstDmg = 0; boss.burstCooldown = boss.id === 'vaelkor' ? 4.4 : 5.4;
      const cols = { vexar: '#38bdf8', karnok: '#f97316', morveth: '#a3e635', kronath: '#fde047', dravos: '#d946ef', vaelkor: '#ff2e5b' };
      spawnAuraBurst(env, cols[boss.id] || '#ff2e5b', 240);
    }
  }

  function checkThresholds(env) {
    const { boss, game, AUDIO, spawnParts, showBanner, bossSay, addText, clamp } = env;
    if (boss.state === 'dying' || boss.hp <= 0) return;
    const pct = boss.hp / boss.maxHp;

    if (boss.id === 'karnok' && !game.phase2 && pct <= 0.50) {
      game.phase2 = true; boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.1;
      spawnAuraBurst(env, '#f97316', 290); AUDIO.playSlam();
      spawnParts(boss.x, boss.y - 120, 42, '#fbbf24', 440, 5, 0.7, 120);
      showBanner('MOLTEN FURNACE', 'KARNOK OVERHEATS HIS IRON ARMOR!', 2.6); bossSay('phase2', 4.0);
    } else if (boss.id === 'morveth' && !game.phase2 && pct <= 0.52) {
      game.phase2 = true; game.curseWorldTimer = 9.0; boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.05;
      spawnAuraBurst(env, '#84cc16', 270); AUDIO.playCurseHex();
      showBanner('DECAY WORLD', 'AURA ROT INTENSIFIES — AVOID POOLS!', 2.8); bossSay('curseCast', 4.2);
    } else if (boss.id === 'kronath' && !boss.rewindUsed && pct <= 0.30) {
      boss.rewindUsed = true; game.phase2 = true;
      const heal = Math.round(boss.maxHp * 0.28);
      boss.hp = Math.min(boss.maxHp, boss.hp + heal); boss.displayHpTrail = boss.hp;
      boss.x = clamp(env.hero.x > 640 ? 220 : 1040, 120, 1140);
      game.timeFreezeTimer = 0.85; game.flashAlpha = 0.55; game.flashColor = '#93c5fd';
      AUDIO.playTimeRewind(); addText(boss.x, boss.y - 200, `+${heal} REWIND`, '#fde047', 28);
      showBanner('TIME REWIND', 'KRONATH REVERSES HIS WOUNDS!', 2.8); bossSay('rewind', 4.2);
    } else if (boss.id === 'dravos') {
      if (boss.powerLevel === 0 && pct <= 0.68) {
        boss.powerLevel = 1; boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.2;
        spawnAuraBurst(env, '#d946ef', 280);
        showBanner('DRAVOS — 80% POWER', 'HALF-WING & BOULDER GRAVITY!', 2.8); bossSay('power80', 4.2);
      } else if (boss.powerLevel === 1 && pct <= 0.36) {
        boss.powerLevel = 2; game.phase2 = true; boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.25;
        addSkyCracks(game); game.impactFrameTimer = 0.24; spawnAuraBurst(env, '#ff2e5b', 310);
        showBanner('DRAVOS — 100% POSSESSION', 'FULL DEVIL VESSEL UNLEASHED!', 3.0); bossSay('power100', 4.4);
      }
    } else if (boss.id === 'vaelkor' && !game.phase2 && pct <= 0.50) {
      game.phase2 = true; addSkyCracks(game); game.impactFrameTimer = 0.30;
      game.shake = 24; game.flashAlpha = 0.72; game.flashColor = '#e11d48';
      boss.state = 'transform'; boss.pattern = 'gravityMagic'; boss.patternTimer = 1.05;
      boss.patternData = { casted: false, debrisTick: 0.35, forceAwaken: true };
      spawnParts(boss.x, boss.y - 40, 52, '#ff2e5b', 500, 6, 0.85, 40);
      showBanner('TRUE GRAVITY DOMAIN', 'HOLD ▲ FLY — UNLEASH 100% POTENTIAL!', 3.2); bossSay('gravityCast', 4.0);
    }
  }
  function pickNextPattern(env) {
    const { boss, hero, game } = env;
    const id = boss.id, d = Math.abs(hero.x - boss.x);
    if (id === 'vexar') {
      if (boss.specialCooldown <= 0) { boss.specialCooldown = 11.5; return 'vexBlunder'; }
      if (d > 340) return Math.random() < 0.55 ? 'vexDaggers' : 'vexDecoyJump';
      return Math.random() < 0.45 ? 'vexDashSlash' : (Math.random() < 0.5 ? 'vexDecoyJump' : 'vexDaggers');
    }
    if (id === 'karnok') {
      if (boss.specialCooldown <= 0 && d > 270) { boss.specialCooldown = 8.0; return 'karnokChainHook'; }
      if (d > 330) return Math.random() < 0.65 ? 'karnokLeapSlam' : 'karnokChainHook';
      return Math.random() < 0.7 ? 'karnokAxeCleave' : 'karnokLeapSlam';
    }
    if (id === 'morveth') {
      if (boss.specialCooldown <= 0) { boss.specialCooldown = game.phase2 ? 8.2 : 10.2; return 'morvethCursePools'; }
      return (d < 220 && Math.random() < 0.65) ? 'morvethSiphonRing' : 'morvethWisps';
    }
    if (id === 'kronath') {
      if (boss.specialCooldown <= 0) { boss.specialCooldown = game.phase2 ? 9.0 : 10.8; return 'kronathTimeZero'; }
      return Math.random() < 0.52 ? 'kronathBlinkThrust' : 'kronathClockDarts';
    }
    if (id === 'dravos') {
      if (boss.powerLevel >= 1 && boss.specialCooldown <= 0) { boss.specialCooldown = boss.powerLevel >= 2 ? 12.0 : 14.5; return 'gravityMagic'; }
      if (boss.powerLevel >= 1 && boss.orbCooldown <= 0) { boss.orbCooldown = 7.0; return 'dravosBoulders'; }
      return (d < 260 && Math.random() < 0.58) ? 'dravosShoveCombo' : 'dravosOrb';
    }
    if (boss.specialCooldown <= 0) { boss.specialCooldown = game.phase2 ? 13.0 : 16.0; return 'gravityMagic'; }
    const r = Math.random();
    if (r < 0.24) return 'vaelkorVortex';
    if (r < 0.48) return 'vaelkorMeteors';
    if (r < 0.68) return 'vaelkorBeam';
    if (r < 0.84) return 'vaelkorClawSpikes';
    return 'vaelkorOrbs';
  }

  function startPattern(env, name) {
    const { boss, hero, game, hazards, AUDIO, GROUND_Y, clamp, bossSay, showBanner } = env;
    boss.pattern = name; boss.state = 'telegraph'; boss.alpha = 1;
    const p2 = !!game.phase2, dir = hero.x >= boss.x ? 1 : -1;
    boss.facing = dir;

    if (name === 'vexDaggers') {
      boss.patternData = { fired: false, startY: boss.y }; boss.patternTimer = 0.46; boss.vy = -420;
    } else if (name === 'vexDashSlash') {
      const tx = clamp(hero.x + dir * 130, 95, 1170);
      boss.patternData = { startX: boss.x, endX: tx, dir, didHit: false, execDur: 0.34 };
      boss.patternTimer = 0.52;
      hazards.push({ kind: 'sweepTelegraph', x1: boss.x, y1: GROUND_Y - 52, x2: tx, y2: GROUND_Y - 52, timer: 0.52, maxTimer: 0.52 });
    } else if (name === 'vexDecoyJump') {
      boss.patternData = { teleported: false, didHit: false }; boss.patternTimer = 0.42; boss.alpha = 0.28;
    } else if (name === 'vexBlunder') {
      const tx = clamp(hero.x, 120, 1140);
      boss.patternData = { startX: boss.x, endX: tx, execDur: 0.46, didHit: false }; boss.patternTimer = 0.48;
    } else if (name === 'karnokAxeCleave') {
      boss.patternData = { slammed: false, execDur: 0.26, dir }; boss.patternTimer = p2 ? 0.56 : 0.68; boss.weaponAngle = 0.92;
    } else if (name === 'karnokChainHook') {
      boss.patternData = { fired: false }; boss.patternTimer = 0.44;
    } else if (name === 'karnokLeapSlam') {
      const sx = clamp(hero.x, 130, 1130);
      boss.patternData = { startX: boss.x, slamX: sx, execDur: 0.58, slammed: false }; boss.patternTimer = 0.45;
      hazards.push({ kind: 'slamColumn', x: sx, width: 130, timer: 1.03, maxTimer: 1.03 });
    } else if (name === 'morvethWisps') {
      boss.patternData = { fired: false, count: p2 ? 4 : 3 }; boss.patternTimer = 0.52; boss.weaponAngle = -0.7;
    } else if (name === 'morvethCursePools') {
      boss.patternData = {}; boss.patternTimer = 0.55; boss.weaponAngle = -0.78;
      AUDIO.playCurseHex(); bossSay('curseCast', 3.4);
      game.curseWorldTimer = Math.max(game.curseWorldTimer, p2 ? 7.0 : 5.0);
      hazards.push({ kind: 'cursePool', x: clamp(hero.x, 120, 1140), radius: 96, life: 6.2, tick: 0.45 });
      if (p2) hazards.push({ kind: 'cursePool', x: clamp(hero.x + (hero.x > 640 ? -240 : 240), 120, 1140), radius: 84, life: 5.8, tick: 0.45 });
    } else if (name === 'morvethSiphonRing') {
      boss.patternData = { pulsed: false }; boss.patternTimer = 0.65;
    } else if (name === 'kronathTimeZero') {
      boss.patternData = { step: 0, markTimer: 0.45 }; boss.patternTimer = 0.35;
      AUDIO.playTimeFreeze(); bossSay('timeStop', 3.6);
      showBanner('TIME ZERO', 'TIME FROZEN — WATCH THE CUT MARKS!', 2.6);
    } else if (name === 'kronathBlinkThrust') {
      const side = hero.x > 640 ? -1 : 1;
      boss.x = clamp(hero.x + side * 190, 95, 1170); boss.facing = -side;
      boss.patternData = { startX: boss.x, endX: clamp(hero.x - side * 120, 95, 1170), didHit: false, execDur: 0.24 };
      boss.patternTimer = 0.48; boss.weaponAngle = -0.05;
      hazards.push({ kind: 'sweepTelegraph', x1: boss.x, y1: GROUND_Y - 96, x2: boss.patternData.endX, y2: GROUND_Y - 96, timer: 0.48, maxTimer: 0.48 });
    } else if (name === 'kronathClockDarts') {
      boss.patternData = { fired: false, count: p2 ? 5 : 4 }; boss.patternTimer = 0.44;
    } else if (name === 'dravosShoveCombo') {
      boss.patternData = { startX: boss.x, endX: clamp(hero.x, 120, 1140), didHit: false, execDur: 0.34 }; boss.patternTimer = 0.50;
    } else if (name === 'dravosOrb') {
      boss.patternData = { count: boss.powerLevel >= 2 ? 2 : 1 }; boss.patternTimer = 0.58;
    } else if (name === 'dravosBoulders') {
      boss.patternData = { count: boss.powerLevel >= 2 ? 4 : 3 }; boss.patternTimer = 0.42;
      for (let i = 0; i < boss.patternData.count; i++) {
        hazards.push({ kind: 'boulder', x: clamp(hero.x + (i - 1) * 145, 120, 1140), y: 170 - (i % 2) * 35, vx: 0, vy: 0, radius: 28, hover: 0.72 + i * 0.22, life: 4.5, hit: false });
      }
    } else if (name === 'vaelkorVortex') {
      boss.patternData = { tick: 0.85 }; boss.patternTimer = 0.45;
      hazards.push({ kind: 'vortex', x: clamp(hero.x + 220, 420, 860), y: GROUND_Y - 125, r: 195, life: 3.1, pull: 255 });
    } else if (name === 'vaelkorMeteors') {
      boss.patternData = { left: p2 ? 6 : 4, tick: 0.1 }; boss.patternTimer = 0.35;
    } else if (name === 'vaelkorBeam') {
      const bx = clamp(hero.x, 130, 1100);
      boss.patternData = { bx }; boss.patternTimer = 0.4;
      hazards.push({ kind: 'annihilationBeam', x: bx, width: 108, telegraph: 0.85, firing: false, life: 1.6, tick: 0.2 });
    } else if (name === 'vaelkorClawSpikes') {
      const sx = clamp(hero.x, 140, 860);
      boss.patternData = { slamX: sx, slammed: false, execDur: 0.26 }; boss.patternTimer = 0.72;
      boss.handL.targetX = sx; boss.handL.targetY = 175;
      hazards.push({ kind: 'slamColumn', x: sx, width: 128, timer: 0.72, maxTimer: 0.72 });
    } else if (name === 'vaelkorOrbs') {
      boss.patternData = { fired: false }; boss.patternTimer = 0.56;
    } else if (name === 'gravityMagic') {
      boss.patternData = { casted: false, debrisTick: 0.35 }; boss.patternTimer = 0.85;
      boss.handL.targetX = 610; boss.handL.targetY = 195; boss.handR.targetX = 1090; boss.handR.targetY = 195;
      bossSay('gravityCast', 3.4);
    }
  }
  function updateVexar(dt, env) {
    const { boss, hero, projectiles, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero, addText, spawnParts } = env;
    const pd = boss.patternData;
    if (boss.state === 'idle') {
      boss.alpha = 1; boss.weaponAngle = -0.35;
      const goal = hero.x + (boss.x >= hero.x ? 260 : -260);
      const tx = clamp(goal, 110, 1160), dx = tx - boss.x;
      boss.vx = Math.abs(dx) > 18 ? Math.sign(dx) * 265 : 0;
      boss.x = clamp(boss.x + boss.vx * dt, 90, 1180);
      boss.cooldown -= dt;
      if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env));
      return;
    }
    boss.patternTimer -= dt;
    if (boss.pattern === 'vexDaggers') {
      if (boss.state === 'telegraph') {
        boss.vy += 1200 * dt; boss.y = Math.min(GROUND_Y, boss.y + boss.vy * dt);
        if (boss.patternTimer <= 0) {
          boss.state = 'executing'; boss.patternTimer = 0.4; AUDIO.playThrowBlade();
          const a0 = Math.atan2((hero.y - 44) - (boss.y - 90), hero.x - boss.x);
          [-0.22, 0, 0.22].forEach(off => projectiles.push({ kind: 'dagger', x: boss.x, y: boss.y - 90, vx: Math.cos(a0 + off) * 580, vy: Math.sin(a0 + off) * 580, radius: 18, life: 2.8, dmg: 14 }));
        }
      } else { boss.vy += 1500 * dt; boss.y = Math.min(GROUND_Y, boss.y + boss.vy * dt); if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.05; } }
    } else if (boss.pattern === 'vexDashSlash') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; AUDIO.playSlash(1); }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.vx = pd.dir * 680; boss.x = lerp(pd.startX, pd.endX, p); boss.weaponAngle = -0.1;
        if (!pd.didHit && dist(hero.x, hero.y - 40, boss.x, boss.y - 60) < 76) { pd.didHit = true; damageHero(16, pd.dir * 340); }
        if (boss.patternTimer <= 0) { boss.vx = 0; boss.state = 'idle'; boss.cooldown = 1.0; }
      }
    } else if (boss.pattern === 'vexDecoyJump') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.alpha = 1; boss.x = clamp(hero.x - hero.facing * 135, 95, 1170); boss.facing = hero.x >= boss.x ? 1 : -1;
        boss.state = 'executing'; boss.patternTimer = 0.36; boss.weaponAngle = -0.05;
        AUDIO.playDash(); addText(boss.x, boss.y - 165, 'BEHIND YOU!', '#7dd3fc', 18);
      } else if (boss.state === 'executing') {
        if (boss.patternTimer < 0.22 && !pd.didHit && dist(hero.x, hero.y - 40, boss.x, boss.y - 60) < 92) { pd.didHit = true; damageHero(15, boss.facing * 320); }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.1; }
      }
    } else if (boss.pattern === 'vexBlunder') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.x = lerp(pd.startX, pd.endX, p); boss.y = GROUND_Y - Math.sin(p * Math.PI) * 145;
        if (!pd.didHit && p > 0.72 && dist(hero.x, hero.y - 36, boss.x, boss.y - 36) < 72) { pd.didHit = true; damageHero(18, -320); }
        if (boss.patternTimer <= 0) {
          boss.y = GROUND_Y; boss.vx = 0; spawnParts(boss.x, GROUND_Y - 6, 14, '#7dd3fc', 240, 3.5, 0.4, 240);
          boss.state = 'stunned'; boss.patternTimer = 2.1; env.bossSay('blunder', 2.8);
        }
      }
    }
  }

  function updateKarnok(dt, env) {
    const { boss, hero, game, hazards, floorCracks, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero, spawnParts } = env;
    const pd = boss.patternData;
    if (boss.state === 'idle') {
      boss.weaponAngle = lerp(boss.weaponAngle || -0.65, -0.65, dt * 6);
      const dx = hero.x - boss.x;
      if (Math.abs(dx) > 155) {
        boss.vx = Math.sign(dx) * (game.phase2 ? 155 : 112); boss.x = clamp(boss.x + boss.vx * dt, 100, 1170);
        boss.stepTick = (boss.stepTick || 0) - dt;
        if (boss.stepTick <= 0) { boss.stepTick = 0.56; AUDIO.playBossStep(); game.shake = Math.max(game.shake, 3.5); }
      } else boss.vx = 0;
      boss.cooldown -= dt;
      if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env));
      return;
    }
    boss.vx = 0; boss.patternTimer -= dt;
    if (boss.pattern === 'karnokAxeCleave') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.weaponAngle = lerp(0.92, -1.95, p * p);
        if (!pd.slammed && p >= 0.85) {
          pd.slammed = true; const ix = clamp(boss.x + pd.dir * 120, 80, 1200);
          AUDIO.playSlam(); game.shake = Math.max(game.shake, 18); floorCracks.push({ x: ix, width: 170, life: 6.5 });
          spawnParts(ix, GROUND_Y - 6, 26, '#fb923c', 360, 5, 0.5, 380);
          if (dist(hero.x, hero.y - 36, ix, GROUND_Y - 35) < 118) damageHero(24, pd.dir * 420);
          [-1, 1].forEach(sd => hazards.push({ kind: 'shockwave', x: ix + sd * 30, y: GROUND_Y, vx: sd * (game.phase2 ? 520 : 400), w: 46, h: 72, life: 2.0, hit: false, color: game.phase2 ? '#fde047' : '#f97316' }));
        }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = game.phase2 ? 0.9 : 1.3; }
      }
    } else if (boss.pattern === 'karnokChainHook') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.85; AUDIO.playChainHook();
        const ang = Math.atan2((hero.y - 46) - (boss.y - 126), hero.x - boss.x);
        hazards.push({ kind: 'chainHook', sx: boss.x, sy: boss.y - 126, hx: boss.x, hy: boss.y - 126, vx: Math.cos(ang) * 980, vy: Math.sin(ang) * 980, timer: 0.42, returning: false, hit: false });
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 0.85; }
    } else if (boss.pattern === 'karnokLeapSlam') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.x = lerp(pd.startX, pd.slamX, p); boss.y = GROUND_Y - Math.sin(p * Math.PI) * 205;
        if (!pd.slammed && p >= 0.94) {
          pd.slammed = true; AUDIO.playSlam(); game.shake = 20; floorCracks.push({ x: pd.slamX, width: 190, life: 7 });
          if (dist(hero.x, hero.y - 36, pd.slamX, GROUND_Y - 30) < 120) damageHero(26, hero.x < pd.slamX ? -380 : 380);
          [-1, 1].forEach(sd => hazards.push({ kind: 'shockwave', x: pd.slamX + sd * 34, y: GROUND_Y, vx: sd * (game.phase2 ? 540 : 420), w: 48, h: 78, life: 2.1, hit: false, color: '#fb923c' }));
        }
        if (boss.patternTimer <= 0) { boss.y = GROUND_Y; boss.state = 'idle'; boss.cooldown = 1.25; }
      }
    }
  }

  function updateMorveth(dt, env) {
    const { boss, hero, game, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero, spawnParts } = env;
    const pd = boss.patternData;
    boss.y = lerp(boss.y, GROUND_Y - 46 + Math.sin(game.time * 2.2) * 16, dt * 6);
    if (boss.state === 'idle') {
      boss.weaponAngle = lerp(boss.weaponAngle || -0.18, -0.18, dt * 5);
      if (boss.moveTargetX === undefined || Math.abs(boss.moveTargetX - hero.x) < 260) {
        boss.moveTargetX = hero.x > 640 ? 210 + Math.random() * 140 : 940 + Math.random() * 140;
      }
      boss.x = lerp(boss.x, clamp(boss.moveTargetX, 120, 1140), dt * 1.4);
      boss.cooldown -= dt;
      if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env));
      return;
    }
    boss.patternTimer -= dt;
    if (boss.pattern === 'morvethWisps') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.45; AUDIO.playCurseHex();
        for (let i = 0; i < pd.count; i++) spawnOrb(env, boss.x + (i - 1) * 32, boss.y - 165 - (i % 2) * 28, 'plagueWisp', '#a3e635', 225 + i * 25, 16);
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.2; }
    } else if (boss.pattern === 'morvethCursePools') {
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    } else if (boss.pattern === 'morvethSiphonRing') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.35; AUDIO.playCurseHex();
        env.hazards.push({ kind: 'auraBurst', x: boss.x, y: boss.y - 110, r: 30, maxR: 215, life: 0.36, maxLife: 0.36, color: '#a3e635' });
        spawnParts(boss.x, boss.y - 110, 18, '#a3e635', 300, 4, 0.4, -40);
        if (dist(hero.x, hero.y - 40, boss.x, boss.y - 90) < 205) { damageHero(18, hero.x < boss.x ? -380 : 380); boss.hp = Math.min(boss.maxHp, boss.hp + 200); }
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.1; }
    }
  }

  function updateKronath(dt, env) {
    const { boss, hero, game, hazards, projectiles, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero, spawnParts } = env;
    const pd = boss.patternData;
    if (boss.state === 'idle') {
      boss.weaponAngle = lerp(boss.weaponAngle || -0.35, -0.35, dt * 8);
      boss.moveTimer = (boss.moveTimer || 1.6) - dt;
      if (boss.moveTimer <= 0) {
        boss.moveTimer = 2.0; spawnParts(boss.x, boss.y - 100, 10, '#93c5fd', 200, 3, 0.3, 0);
        boss.x = clamp(hero.x > 640 ? 220 + Math.random() * 140 : 920 + Math.random() * 140, 110, 1160);
      }
      boss.cooldown -= dt;
      if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env));
      return;
    }
    boss.patternTimer -= dt;
    if (boss.pattern === 'kronathTimeZero') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 2.6; game.timeFreezeTimer = 2.6;
      } else if (boss.state === 'executing') {
        pd.markTimer -= dt;
        if (pd.markTimer <= 0 && pd.step < 3) {
          const angles = [-0.52, 0.54, 0.06], offsets = [130, -135, 110];
          boss.x = clamp(hero.x + offsets[pd.step], 95, 1170); boss.facing = hero.x >= boss.x ? 1 : -1;
          spawnParts(boss.x, boss.y - 100, 10, '#fde047', 190, 3, 0.25, 0);
          hazards.push({ kind: 'timeCut', x: hero.x + (pd.step - 1) * 18, y: hero.y - 46, angle: angles[pd.step], timer: boss.patternTimer + 0.55, ready: false, life: boss.patternTimer + 0.92, hit: false });
          pd.step++; pd.markTimer = 0.55; AUDIO.playSlash(3);
        }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.45; }
      }
    } else if (boss.pattern === 'kronathBlinkThrust') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; AUDIO.playSlash(2); }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.x = lerp(pd.startX, pd.endX, p);
        if (!pd.didHit && dist(hero.x, hero.y - 42, boss.x, boss.y - 90) < 88) { pd.didHit = true; damageHero(20, boss.facing * 360); }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.05; }
      }
    } else if (boss.pattern === 'kronathClockDarts') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.35; AUDIO.playThrowBlade();
        const a0 = Math.atan2((hero.y - 44) - (boss.y - 135), hero.x - boss.x);
        for (let i = 0; i < pd.count; i++) {
          const a = a0 + (i - (pd.count - 1) * 0.5) * 0.16;
          projectiles.push({ kind: 'clockDart', x: boss.x, y: boss.y - 135, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, radius: 16, life: 2.6, dmg: 15 });
        }
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.1; }
    }
  }
  function updateDravos(dt, env) {
    const { boss, hero, game, hazards, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero } = env;
    const pd = boss.patternData, lv = boss.powerLevel || 0;
    if (lv >= 2) boss.y = lerp(boss.y, GROUND_Y - 56 + Math.sin(game.time * 2.5) * 14, dt * 6);
    if (boss.state === 'idle') {
      const dx = hero.x - boss.x, spd = lv === 0 ? 115 : (lv === 1 ? 220 : 255);
      if (Math.abs(dx) > (lv === 0 ? 150 : 240)) {
        boss.vx = Math.sign(dx) * spd; boss.x = clamp(boss.x + boss.vx * dt, 105, 1165);
      } else boss.vx = 0;
      boss.cooldown -= dt;
      if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env));
      return;
    }
    boss.vx = 0; boss.patternTimer -= dt;
    if (boss.pattern === 'dravosShoveCombo') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; AUDIO.playSlash(1); }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.x = lerp(pd.startX, pd.endX, p);
        if (!pd.didHit && dist(hero.x, hero.y - 40, boss.x, boss.y - 80) < 88) { pd.didHit = true; damageHero(lv >= 2 ? 22 : 18, boss.facing * 440); }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = lv >= 2 ? 0.9 : 1.3; }
      }
    } else if (boss.pattern === 'dravosOrb') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.4; AUDIO.playCue('heartbeat_rise');
        spawnOrb(env, boss.x + boss.facing * 40, boss.y - 125, 'gravityOrb', '#d946ef', 255, 19);
        if (pd.count > 1) spawnOrb(env, boss.x - boss.facing * 18, boss.y - 175, 'gravityOrb', '#ff2e5b', 270, 19);
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    } else if (boss.pattern === 'dravosBoulders') {
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.2; }
    } else if (boss.pattern === 'gravityMagic') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 4.2; triggerGravityCrush(env, 4.2, true); pd.debrisTick = 0.55;
      } else if (boss.state === 'executing') {
        pd.debrisTick -= dt;
        if (pd.debrisTick <= 0) {
          pd.debrisTick = 0.95;
          hazards.push({ kind: 'debrisColumn', x: clamp(hero.x + (Math.random() - 0.5) * 180, 110, 1150), y: -90, vy: 0, width: 58, telegraph: 0.72, falling: false, hit: false });
        }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.35; }
      }
    }
  }

  function updateVaelkor(dt, env) {
    const { boss, hero, game, hazards, floorCracks, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero, spawnParts } = env;
    const pd = boss.patternData;
    boss.baseX = 870 + Math.sin(game.time * 0.42) * 95;
    if (boss.state === 'idle') {
      boss.handL.targetX = boss.x - 195 + Math.sin(game.time * 1.5) * 16;
      boss.handL.targetY = boss.y + 15 + Math.cos(game.time * 2.1) * 18;
      boss.handR.targetX = boss.x + 185 + Math.cos(game.time * 1.5) * 16;
      boss.handR.targetY = boss.y + 10 + Math.sin(game.time * 2.0) * 18;
      boss.cooldown -= dt;
      if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env));
      return;
    }
    boss.patternTimer -= dt;
    if (boss.pattern === 'vaelkorVortex') {
      if (boss.patternTimer <= 0 && boss.state === 'telegraph') {
        boss.state = 'executing'; boss.patternTimer = 2.4;
        hazards.push({ kind: 'meteor', x: clamp(hero.x, 120, 1080), y: -80, vx: -60, vy: 560, hit: false, life: 2.5 });
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.1; }
    } else if (boss.pattern === 'vaelkorMeteors') {
      pd.tick -= dt;
      if (pd.tick <= 0 && pd.left > 0) {
        pd.tick = game.phase2 ? 0.34 : 0.46; pd.left--;
        hazards.push({ kind: 'meteor', x: clamp(hero.x + (Math.random() - 0.5) * 260, 100, 1140), y: -60, vx: (Math.random() - 0.5) * 90, vy: 640, hit: false, life: 2.6 });
      }
      if (pd.left <= 0 && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.05; }
    } else if (boss.pattern === 'vaelkorBeam') {
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.25; }
    } else if (boss.pattern === 'vaelkorClawSpikes') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.handL.x = pd.slamX; boss.handL.y = lerp(175, GROUND_Y - 26, p * p);
        boss.handL.targetX = boss.handL.x; boss.handL.targetY = boss.handL.y;
        if (!pd.slammed && p >= 0.9) {
          pd.slammed = true; AUDIO.playSlam(); game.shake = 20; floorCracks.push({ x: pd.slamX, width: 175, life: 6.5 });
          spawnParts(pd.slamX, GROUND_Y - 6, 26, '#ff2e5b', 380, 5, 0.5, 380);
          if (dist(hero.x, hero.y - 36, pd.slamX, GROUND_Y - 30) < 105) damageHero(24, hero.x < pd.slamX ? -380 : 380);
          [-1, 1].forEach(sd => hazards.push({ kind: 'shockwave', x: pd.slamX + sd * 34, y: GROUND_Y, vx: sd * (game.phase2 ? 530 : 410), w: 50, h: 86, life: 2.1, hit: false, color: '#ff2e5b' }));
        }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = game.phase2 ? 0.9 : 1.3; }
      }
    } else if (boss.pattern === 'vaelkorOrbs') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.4; AUDIO.playCue('silence_drop_boom');
        spawnOrb(env, boss.handL.x - 18, boss.handL.y, 'gravityOrb', '#9333ea', 260, 20);
        spawnOrb(env, boss.handR.x - 18, boss.handR.y, 'gravityOrb', '#ff2e5b', 275, 20);
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    } else if (boss.pattern === 'gravityMagic') {
      boss.jawOpenTarget = 0.92;
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 5.2; triggerGravityCrush(env, 5.2, true);
      } else if (boss.state === 'executing') {
        pd.debrisTick -= dt;
        if (pd.debrisTick <= 0) {
          pd.debrisTick = game.phase2 ? 0.72 : 0.92;
          hazards.push({ kind: 'debrisColumn', x: clamp(hero.x + (Math.random() - 0.5) * 200, 110, 1120), y: -90, vy: 0, width: 58, telegraph: 0.72, falling: false, hit: false });
        }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.jawOpenTarget = 0; boss.cooldown = 1.25; }
      }
    }
  }

  function update(dt, env) {
    const { boss, hero, game, GROUND_Y, clamp, lerp, spawnParts } = env;
    if (boss.displayHpTrail > boss.hp) boss.displayHpTrail = Math.max(boss.hp, boss.displayHpTrail - 460 * dt);
    if (boss.hitFlash > 0) boss.hitFlash -= dt;
    if (boss.armorBreakTimer > 0) boss.armorBreakTimer -= dt;
    if (boss.burstCooldown > 0) boss.burstCooldown -= dt;
    if (boss.burstHits > 0 && boss.burstCooldown <= 0) boss.burstDecay = (boss.burstDecay || 1.2) - dt;
    if ((boss.burstDecay || 1.2) <= 0) { boss.burstHits = Math.max(0, (boss.burstHits || 0) - 1); boss.burstDmg = 0; boss.burstDecay = 0.9; }
    if (boss.specialCooldown > 0) boss.specialCooldown -= dt;
    if (boss.orbCooldown > 0) boss.orbCooldown -= dt;
    if (boss.speakRingTimer > 0) { boss.speakRingTimer -= dt; boss.jawOpenTarget = 0.6 + Math.sin(game.time * 16) * 0.25; }
    else if (boss.state !== 'transform' && boss.pattern !== 'gravityMagic') boss.jawOpenTarget = 0;
    boss.jawOpen = lerp(boss.jawOpen, boss.jawOpenTarget, clamp(dt * 12, 0, 1));
    if (boss.state === 'dying') {
      boss.jawOpenTarget = 1.0;
      if (Math.random() < 0.45) spawnParts(boss.x + (Math.random() - 0.5) * 160, boss.y - 80 + (Math.random() - 0.5) * 140, 3, '#ff2e5b', 220, 4, 0.5, -40);
      return;
    }
    if (boss.state === 'stunned') {
      boss.vx = 0; boss.patternTimer -= dt;
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 0.85; }
    } else if (boss.state === 'transform') {
      boss.vx = 0; boss.jawOpenTarget = 1.0; boss.patternTimer -= dt;
      if (boss.patternTimer <= 0) {
        if (boss.pattern === 'gravityMagic') { boss.state = 'telegraph'; boss.patternTimer = 0.15; }
        else { boss.state = 'idle'; boss.jawOpenTarget = 0; boss.cooldown = 0.85; }
      }
    } else {
      boss.facing = hero.x >= boss.x ? 1 : -1;
      if (boss.id === 'vexar') updateVexar(dt, env);
      else if (boss.id === 'karnok') updateKarnok(dt, env);
      else if (boss.id === 'morveth') updateMorveth(dt, env);
      else if (boss.id === 'kronath') updateKronath(dt, env);
      else if (boss.id === 'dravos') updateDravos(dt, env);
      else updateVaelkor(dt, env);
    }
    if (boss.id === 'vaelkor') {
      boss.x = lerp(boss.x, boss.baseX, dt * 4); boss.y = boss.baseY + Math.sin(game.time * 1.7) * 12;
      [boss.handL, boss.handR].forEach(h => { if (boss.pattern !== 'vaelkorClawSpikes' || boss.state !== 'executing') { h.x = lerp(h.x, h.targetX, clamp(dt * 9, 0, 1)); h.y = lerp(h.y, h.targetY, clamp(dt * 9, 0, 1)); } });
    } else if (boss.id !== 'morveth' && !(boss.id === 'dravos' && boss.powerLevel >= 2) && boss.pattern !== 'karnokLeapSlam' && boss.pattern !== 'vexDaggers' && boss.pattern !== 'vexBlunder') {
      boss.y = lerp(boss.y, GROUND_Y, clamp(dt * 12, 0, 1));
    }
  }

  return { checkThresholds, update, onBossHit, triggerGravityCrush };
})();
