/* Roots of Ego V8 — Fixed Seal Dialogues, V6 Attack Queue, Kronath 3s Heal & Bigger V8 Hazards */
window.ROE_BOSS_AI = (() => {
  'use strict';

  function triggerGravityCrush(env, dur = 6.2, strict = true) {
    const { game, hero, boss, AUDIO, GROUND_Y, floorCracks, spawnParts, showBanner } = env;
    game.gravityTimer = dur; game.gravityStrict = strict;
    game.shake = 19; game.flashAlpha = 0.42; game.flashColor = '#9333ea'; game.speedLinesAlpha = 0.85;
    AUDIO.playGravityLock();
    hero.isFlying = false; hero.isCharging = false; hero.chargeTime = 0;
    hero.gravityStage = 0; hero.gravityProgress = 0; hero.struggling = false;
    if (hero.y < GROUND_Y - 12) hero.vy = 1320;
    floorCracks.push({ x: hero.x, width: 155, life: 7.5 });
    spawnParts(hero.x, GROUND_Y - 8, 22, '#c084fc', 340, 4.5, 0.5, 340);
    showBanner('GRAVITY CRUSH', 'HOLD ▲ / UP ON JOYSTICK TO BREAK FREE!', 2.8);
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
    AUDIO.playBurst(); game.shake = Math.max(game.shake, 14);
    spawnParts(boss.x, cy, 20, color, 420, 4.5, 0.42, 40);
    const dx = hero.x - boss.x;
    if (Math.abs(dx) < maxR) {
      hero.vx = (dx >= 0 ? 1 : -1) * 560; hero.vy = Math.min(hero.vy, -220);
      addText(hero.x, hero.y - 84, 'REPULSED!', color, 20);
    }
    if (boss.id === 'vexar' || boss.id === 'kronath') boss.x = clamp(hero.x + (hero.x > 640 ? -340 : 340), 120, 1140);
    else if (boss.id === 'morveth') boss.moveTargetX = hero.x > 640 ? 220 : 1040;
    else if (boss.id === 'dravos') boss.x = clamp(boss.x + (dx >= 0 ? -185 : 185), 130, 1130);
  }

  function onBossHit(env, dmg) {
    const { boss } = env;
    if (boss.state === 'dying' || boss.state === 'stunned' || boss.state === 'transform' || boss.pattern === 'chronoSeal' || boss.pattern === 'chronoHeal') return;
    boss.burstHits = (boss.burstHits || 0) + 1; boss.burstDmg = (boss.burstDmg || 0) + dmg;
    const hitLimit = boss.id === 'vexar' ? 8 : 7, hpLimit = boss.maxHp * 0.13;
    if ((boss.burstCooldown || 0) <= 0 && (boss.burstHits >= hitLimit || boss.burstDmg >= hpLimit)) {
      boss.burstHits = 0; boss.burstDmg = 0; boss.burstCooldown = boss.id === 'vaelkor' ? 5.2 : 5.8;
      const cols = { vexar: '#38bdf8', karnok: '#f97316', morveth: '#a3e635', kronath: '#fde047', dravos: '#d946ef', vaelkor: '#ff2e5b' };
      spawnAuraBurst(env, cols[boss.id] || '#ff2e5b', 235);
    }
  }

  function startVaelkorSeal(env, stage) {
    const { boss, game, AUDIO, hazards, projectiles, spawnParts, showBanner, bossSay } = env;
    if (boss.hp <= 0) boss.hp = Math.max(1, Math.round(boss.maxHp * 0.10));
    boss.chronoStage = stage; boss.chronoSealUsed = true; boss.v6Queue = null; game.phase2 = true;
    if (!game.skyCracks || !game.skyCracks.length) addSkyCracks(game);
    hazards.length = 0; projectiles.length = 0;
    game.gravityTimer = 0; game.gravityStrict = false;
    const sealDurs = [0, 3.0, 5.0, 7.0], healPcts = [0, 0.30, 0.34, 0.40];
    const holdSec = sealDurs[stage] || 3.0;
    const healTotal = Math.round(boss.maxHp * (healPcts[stage] || 0.30));
    boss.state = 'transform'; boss.pattern = 'chronoSeal';
    boss.patternTimer = 2.05; boss.specialCooldown = 12.5;
    boss.patternData = { stage, healTotal, healed: 0, healDur: holdSec, tickSound: 0.42, healPopupShown: false };
    game.impactFrameTimer = 0.28; game.shake = 22 + stage * 3;
    game.flashAlpha = 0.56; game.flashColor = stage === 3 ? '#ff2e5b' : '#67e8f9';
    if (AUDIO.playDemonRoar) AUDIO.playDemonRoar(0.9 + stage * 0.15);
    else AUDIO.playIncantation('vaelkor');
    spawnParts(boss.x, boss.y - 78, 36 + stage * 8, stage === 3 ? '#ff2e5b' : '#67e8f9', 480, 5, 0.78, 20);
    const titles = ['', 'ETERNITY AWAKENS', 'WRATH AWAKENING', 'ROOT OF EGO — FINAL FORM'];
    const subs = ['', '1ST CHRONO SEAL — 3 SEC FREEZE!', '2ND CHRONO SEAL — 5 SEC FREEZE!', '3RD CHRONO SEAL — 7 SEC FREEZE!'];
    const lineKeys = ['', 'chronoSeal', 'chronoSeal2', 'chronoSeal3'];
    showBanner(titles[stage] || titles[1], subs[stage] || subs[1], 2.6);
    bossSay(lineKeys[stage] || 'chronoSeal', 6.4, true);
  }

  function checkThresholds(env) {
    const { boss, game, AUDIO, spawnParts, showBanner, bossSay, addText, clamp } = env;
    if (boss.state === 'dying') return;
    const pct = boss.hp / boss.maxHp;

    if (boss.id === 'vaelkor' && (boss.chronoStage || 0) < 3 && boss.pattern !== 'chronoSeal' && boss.pattern !== 'chronoHeal' && pct <= 0.22) {
      startVaelkorSeal(env, (boss.chronoStage || 0) + 1);
      return;
    }

    if (boss.hp <= 0) return;
    if (boss.id === 'karnok' && !game.phase2 && pct <= 0.50) {
      game.phase2 = true; boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.15;
      AUDIO.playIncantation('karnok'); spawnAuraBurst(env, '#f97316', 290); AUDIO.playSlam();
      spawnParts(boss.x, boss.y - 120, 42, '#fbbf24', 440, 5, 0.7, 120);
      showBanner('MOLTEN FURNACE', 'KARNOK OVERHEATS HIS IRON ARMOR!', 2.6); bossSay('phase2', 4.0, true);
    } else if (boss.id === 'morveth' && !game.phase2 && pct <= 0.52) {
      game.phase2 = true; game.curseWorldTimer = 9.0; boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.1;
      AUDIO.playIncantation('morveth'); spawnAuraBurst(env, '#84cc16', 270); AUDIO.playCurseHex();
      showBanner('DECAY DOMAIN', 'AURA ROT INTENSIFIES — AVOID POOLS!', 2.8); bossSay('phase2', 4.2, true);
    } else if (boss.id === 'kronath' && !boss.rewindUsed && pct <= 0.30) {
      if (boss.hp <= 0) boss.hp = Math.max(1, Math.round(boss.maxHp * 0.12));
      boss.rewindUsed = true; game.phase2 = true;
      boss.x = clamp(env.hero.x > 640 ? 220 : 1040, 120, 1140);
      boss.state = 'transform'; boss.pattern = 'kronathHeal'; boss.patternTimer = 3.0;
      boss.patternData = { healTotal: Math.round(boss.maxHp * 0.24), healed: 0, healDur: 3.0, tickSound: 0.45 };
      game.timeFreezeTimer = 0.85; game.bossHealFxTimer = 3.0; game.flashAlpha = 0.55; game.flashColor = '#67e8f9';
      AUDIO.playIncantation('kronath'); AUDIO.playTimeRewind();
      addText(boss.x, boss.y - 200, 'REWINDING...', '#fde047', 26);
      showBanner('REVERSED DIAL', 'KRONATH REWINDS HIS WOUNDS (3 SEC)!', 2.8); bossSay('rewind', 4.2, true);
    } else if (boss.id === 'dravos') {
      if (boss.powerLevel === 0 && pct <= 0.68) {
        boss.powerLevel = 1; boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.25;
        AUDIO.playIncantation('dravos'); spawnAuraBurst(env, '#d946ef', 280);
        showBanner('DRAVOS — 80% POWER', 'HALF-WING & GRAVITY SCEPTER!', 2.8); bossSay('power80', 4.2, true);
      } else if (boss.powerLevel === 1 && pct <= 0.36) {
        boss.powerLevel = 2; game.phase2 = true; boss.state = 'transform'; boss.pattern = null; boss.patternTimer = 1.3;
        addSkyCracks(game); game.impactFrameTimer = 0.24; AUDIO.playIncantation('dravos'); AUDIO.playCrack(0.05, 1.0);
        spawnAuraBurst(env, '#ff2e5b', 310);
        showBanner('DRAVOS — 100% POSSESSION', 'FULL VESSEL & ABYSSAL HALBERD!', 3.0); bossSay('power100', 4.4, true);
      }
    } else if (boss.id === 'vaelkor' && !game.phase2 && pct <= 0.52) {
      game.phase2 = true; addSkyCracks(game); game.impactFrameTimer = 0.30;
      game.shake = 24; game.flashAlpha = 0.72; game.flashColor = '#e11d48';
      boss.state = 'transform'; boss.pattern = 'gravityMagic'; boss.patternTimer = 1.1;
      boss.patternData = { casted: false, debrisTick: 0.35, forceAwaken: true };
      AUDIO.playIncantation('vaelkor'); AUDIO.playCrack(0.04, 1.1);
      spawnParts(boss.x, boss.y - 40, 52, '#ff2e5b', 500, 6, 0.85, 40);
      showBanner('TRUE GRAVITY DOMAIN', 'HOLD ▲ / UP — UNLEASH 100% POTENTIAL!', 3.2); bossSay('gravityCast', 4.0, true);
    }
  }
  function pickNextPattern(env) {
    const { boss, hero, game } = env;
    const id = boss.id, d = Math.abs(hero.x - boss.x);
    if (id === 'vexar') {
      if (boss.specialCooldown <= 0) { boss.specialCooldown = 11.2; return 'vexBlunder'; }
      if (d > 340) return Math.random() < 0.55 ? 'vexDaggers' : 'vexDecoyJump';
      return Math.random() < 0.45 ? 'vexDashSlash' : (Math.random() < 0.5 ? 'vexDecoyJump' : 'vexDaggers');
    }
    if (id === 'karnok') {
      if (boss.specialCooldown <= 0 && d > 270) { boss.specialCooldown = 8.4; return 'karnokChainHook'; }
      if (d > 330) return Math.random() < 0.65 ? 'karnokLeapSlam' : 'karnokChainHook';
      return Math.random() < 0.7 ? 'karnokAxeCleave' : 'karnokLeapSlam';
    }
    if (id === 'morveth') {
      if (boss.specialCooldown <= 0) { boss.specialCooldown = game.phase2 ? 8.5 : 10.5; return 'morvethCursePools'; }
      return (d < 220 && Math.random() < 0.65) ? 'morvethSiphonRing' : 'morvethWisps';
    }
    if (id === 'kronath') {
      if (boss.specialCooldown <= 0) { boss.specialCooldown = game.phase2 ? 10.2 : 11.8; return 'kronathTimeZero'; }
      return Math.random() < 0.52 ? 'kronathBlinkThrust' : 'kronathClockDarts';
    }
    if (id === 'dravos') {
      if (boss.powerLevel >= 1 && boss.specialCooldown <= 0) { boss.specialCooldown = boss.powerLevel >= 2 ? 13.0 : 15.0; return 'gravityMagic'; }
      if (boss.powerLevel >= 1 && boss.orbCooldown <= 0) { boss.orbCooldown = 7.2; return 'dravosBoulders'; }
      return (d < 260 && Math.random() < 0.58) ? 'dravosShoveCombo' : 'dravosOrb';
    }
    const lv = boss.chronoStage || 0;
    if (boss.specialCooldown <= 0) { boss.specialCooldown = lv >= 2 ? 13.2 : (game.phase2 ? 14.2 : 16.5); return 'gravityMagic'; }
    if (lv >= 2) {
      if (!Array.isArray(boss.v6Queue) || !boss.v6Queue.length || boss.v6QueueLv !== lv) {
        boss.v6QueueLv = lv;
        boss.v6Queue = lv >= 3
          ? ['vaelkorRootEruption', 'vaelkorRealitySever', 'vaelkorSupernova', 'vaelkorEclipseSlash', 'vaelkorSoulChains', 'vaelkorSkySpears']
          : ['vaelkorSoulChains', 'vaelkorEclipseSlash', 'vaelkorSkySpears', 'vaelkorBeam', 'vaelkorOrbs', 'vaelkorVortex'];
      }
      return boss.v6Queue.shift();
    }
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
    const p2 = !!game.phase2, lv = boss.chronoStage || 0, dir = hero.x >= boss.x ? 1 : -1;
    boss.facing = dir;

    if (name === 'vexDaggers') {
      boss.patternData = { fired: false, startY: boss.y }; boss.patternTimer = 0.46; boss.vy = -420;
    } else if (name === 'vexDashSlash') {
      const tx = clamp(hero.x + dir * 130, 95, 1170);
      boss.patternData = { startX: boss.x, endX: tx, dir, didHit: false, execDur: 0.34 }; boss.patternTimer = 0.52;
      hazards.push({ kind: 'sweepTelegraph', x1: boss.x, y1: GROUND_Y - 52, x2: tx, y2: GROUND_Y - 52, timer: 0.52, maxTimer: 0.52 });
    } else if (name === 'vexDecoyJump') {
      boss.patternData = { didHit: false }; boss.patternTimer = 0.42; boss.alpha = 0.28;
      if ((boss.trickLineCd || 0) <= 0) { boss.trickLineCd = 11; bossSay('trickCast', 2.4, true); AUDIO.playIncantation('vexar'); }
    } else if (name === 'vexBlunder') {
      boss.patternData = { startX: boss.x, endX: clamp(hero.x, 120, 1140), execDur: 0.46, didHit: false }; boss.patternTimer = 0.48;
    } else if (name === 'karnokAxeCleave') {
      boss.patternData = { slammed: false, execDur: 0.26, dir }; boss.patternTimer = p2 ? 0.56 : 0.68; boss.weaponAngle = 1.05;
    } else if (name === 'karnokChainHook') {
      boss.patternData = { fired: false }; boss.patternTimer = 0.52;
      if ((boss.trickLineCd || 0) <= 0) { boss.trickLineCd = 10; bossSay('chainCast', 2.4, true); AUDIO.playIncantation('karnok'); }
    } else if (name === 'karnokLeapSlam') {
      const sx = clamp(hero.x, 130, 1130);
      boss.patternData = { startX: boss.x, slamX: sx, execDur: 0.58, slammed: false }; boss.patternTimer = 0.46;
      hazards.push({ kind: 'slamColumn', x: sx, width: 130, timer: 1.04, maxTimer: 1.04 });
    } else if (name === 'morvethWisps') {
      boss.patternData = { fired: false, count: p2 ? 4 : 3 }; boss.patternTimer = 0.52; boss.weaponAngle = -0.82;
    } else if (name === 'morvethCursePools') {
      boss.patternData = {}; boss.patternTimer = 0.62; boss.weaponAngle = -0.92;
      AUDIO.playIncantation('morveth'); AUDIO.playCurseHex(); bossSay('curseCast', 3.4, true);
      game.curseWorldTimer = Math.max(game.curseWorldTimer, p2 ? 6.8 : 4.8);
      hazards.push({ kind: 'cursePool', x: clamp(hero.x, 120, 1140), radius: 96, life: 6.0, tick: 0.45 });
      if (p2) hazards.push({ kind: 'cursePool', x: clamp(hero.x + (hero.x > 640 ? -240 : 240), 120, 1140), radius: 84, life: 5.5, tick: 0.45 });
    } else if (name === 'morvethSiphonRing') {
      boss.patternData = { pulsed: false }; boss.patternTimer = 0.65;
    } else if (name === 'kronathTimeZero') {
      boss.patternData = { step: 0, markTimer: 0.45 }; boss.patternTimer = 0.62;
      AUDIO.playIncantation('kronath'); AUDIO.playTimeFreeze(); bossSay('timeStop', 3.6, true);
      showBanner('SHATTERED HOUR — ZERO', 'TIME FROZEN — WATCH THE CUT MARKS!', 2.6);
    } else if (name === 'kronathBlinkThrust') {
      const side = hero.x > 640 ? -1 : 1;
      boss.x = clamp(hero.x + side * 190, 95, 1170); boss.facing = -side;
      boss.patternData = { startX: boss.x, endX: clamp(hero.x - side * 120, 95, 1170), didHit: false, execDur: 0.24 };
      boss.patternTimer = 0.48; boss.weaponAngle = -0.04;
      hazards.push({ kind: 'sweepTelegraph', x1: boss.x, y1: GROUND_Y - 96, x2: boss.patternData.endX, y2: GROUND_Y - 96, timer: 0.48, maxTimer: 0.48 });
    } else if (name === 'kronathClockDarts') {
      boss.patternData = { fired: false, count: p2 ? 5 : 4 }; boss.patternTimer = 0.44;
    } else if (name === 'dravosShoveCombo') {
      boss.patternData = { startX: boss.x, endX: clamp(hero.x, 120, 1140), didHit: false, execDur: 0.34 };
      boss.patternTimer = 0.50; boss.weaponAngle = 0.68;
    } else if (name === 'dravosOrb') {
      boss.patternData = { count: boss.powerLevel >= 2 ? 2 : 1 }; boss.patternTimer = 0.58; boss.weaponAngle = -0.85;
    } else if (name === 'dravosBoulders') {
      boss.patternData = { count: boss.powerLevel >= 2 ? 4 : 3 }; boss.patternTimer = 0.44; boss.weaponAngle = -1.25;
      AUDIO.playCrack(0, 0.72);
      for (let i = 0; i < boss.patternData.count; i++) {
        hazards.push({ kind: 'boulder', x: clamp(hero.x + (i - 1) * 145, 120, 1140), y: 170 - (i % 2) * 35, vx: 0, vy: 0, radius: 28, hover: 0.72 + i * 0.22, life: 4.5, hit: false });
      }
    } else if (name === 'vaelkorSkySpears') {
      const count = lv >= 3 ? 6 : 5;
      boss.patternData = { count, spawned: 0, tick: 0.06 }; boss.patternTimer = count * 0.22 + 1.15;
      boss.handL.targetY = 160; boss.handR.targetY = 160;
      showBanner('DEMONIC SKY SPEARS', 'DARK PORTALS OPEN ABOVE!', 1.7);
    } else if (name === 'vaelkorSoulChains') {
      boss.patternData = { fired: false }; boss.patternTimer = 2.05;
      const hy = clamp(hero.y - 42, 220, GROUND_Y - 35);
      hazards.push({ kind: 'soulChain', x1: -40, y1: GROUND_Y - 40, x2: 1320, y2: clamp(hy - 205, 115, 360), telegraph: 0.72, maxTele: 0.72, firing: false, life: 1.95, maxLife: 1.95, hit: false, width: 26 });
      hazards.push({ kind: 'soulChain', x1: -40, y1: clamp(hy - 210, 105, 355), x2: 1320, y2: GROUND_Y - 36, telegraph: 0.72, maxTele: 0.72, firing: false, life: 1.95, maxLife: 1.95, hit: false, width: 26 });
      hazards.push({ kind: 'soulChain', x1: clamp(hero.x - 195, 70, 960), y1: -30, x2: clamp(hero.x + 175, 180, 1210), y2: GROUND_Y + 30, telegraph: 0.78, maxTele: 0.78, firing: false, life: 1.98, maxLife: 1.98, hit: false, width: 26 });
      hazards.push({ kind: 'soulChain', x1: -40, y1: clamp(hy - 120, 175, 420), x2: 1320, y2: clamp(hy + 14, 240, GROUND_Y - 22), telegraph: 0.84, maxTele: 0.84, firing: false, life: 2.0, maxLife: 2.0, hit: false, width: 26 });
      if (lv >= 3) hazards.push({ kind: 'soulChain', x1: clamp(hero.x + 210, 260, 1180), y1: -30, x2: clamp(hero.x - 210, 80, 960), y2: GROUND_Y + 30, telegraph: 0.9, maxTele: 0.9, firing: false, life: 2.05, maxLife: 2.05, hit: false, width: 26 });
      if (AUDIO.playSoulChains) AUDIO.playSoulChains();
      showBanner('SOUL CHAINS', 'DASH TO THE OPEN GAPS!', 1.7);
    } else if (name === 'vaelkorEclipseSlash') {
      boss.patternData = { shots: lv >= 3 ? 2 : 1, tick: 0.12 }; boss.patternTimer = lv >= 3 ? 1.45 : 1.05;
      boss.weaponAngle = -1.08; game.flashAlpha = 0.25; game.flashColor = '#ff2e5b';
      showBanner('ECLIPSE SLASH', 'GIANT BLOOD WAVE INCOMING!', 1.6);
    } else if (name === 'vaelkorRootEruption') {
      boss.patternData = { count: 6, spawned: 0, tick: 0.05 }; boss.patternTimer = 2.35;
      if (AUDIO.playDemonRoar) AUDIO.playDemonRoar(1.1);
      showBanner('ABYSSAL ROOT ERUPTION', 'WATCH THE CRACKS — JUMP / FLY!', 1.9);
    } else if (name === 'vaelkorRealitySever') {
      boss.patternData = { cutCount: 5, spawned: 0, tick: 0.05 }; boss.patternTimer = 2.25;
      game.impactFrameTimer = 0.14; game.flashAlpha = 0.34; game.flashColor = '#c084fc';
      if (AUDIO.playRealitySever) AUDIO.playRealitySever();
      showBanner('REALITY SEVER', 'SPACE IS SPLITTING — EVADE THE TEARS!', 1.9);
    } else if (name === 'vaelkorSupernova') {
      const sx = 560, sy = GROUND_Y - 215;
      boss.patternData = { sx, sy }; boss.patternTimer = 2.4;
      hazards.push({ kind: 'supernova', x: sx, y: sy, r: 36, maxR: 430, charge: 1.45, maxCharge: 1.45, exploded: false, life: 2.35, maxLife: 2.35, hit: false, pull: 310 });
      if (AUDIO.playSupernova) AUDIO.playSupernova();
      showBanner('SINGULARITY SUPERNOVA', 'DASH AWAY BEFORE DETONATION!', 2.0);
    } else if (name === 'vaelkorVortex') {
      boss.patternData = { tick: 0.85 }; boss.patternTimer = 0.45; AUDIO.playVortexHum();
      hazards.push({ kind: 'vortex', x: clamp(hero.x + 220, 420, 860), y: GROUND_Y - 125, r: 195, life: 3.1, pull: 240 });
    } else if (name === 'vaelkorMeteors') {
      boss.patternData = { left: p2 ? 5 : 4, tick: 0.1 }; boss.patternTimer = 0.35;
    } else if (name === 'vaelkorBeam') {
      const bx = clamp(hero.x, 130, 1100);
      boss.patternData = { bx }; boss.patternTimer = 0.42; AUDIO.playIncantation('vaelkor');
      hazards.push({ kind: 'annihilationBeam', x: bx, width: 108, telegraph: 0.88, firing: false, life: 1.62, tick: 0.2 });
    } else if (name === 'vaelkorClawSpikes') {
      const sx = clamp(hero.x, 140, 860);
      boss.patternData = { slamX: sx, slammed: false, execDur: 0.26 }; boss.patternTimer = 0.72;
      boss.handL.targetX = sx; boss.handL.targetY = 175;
      hazards.push({ kind: 'slamColumn', x: sx, width: 128, timer: 0.72, maxTimer: 0.72 });
    } else if (name === 'vaelkorOrbs') {
      boss.patternData = { fired: false }; boss.patternTimer = 0.56;
    } else if (name === 'gravityMagic') {
      boss.patternData = { casted: false, debrisTick: 0.35 }; boss.patternTimer = 0.92;
      boss.handL.targetX = 610; boss.handL.targetY = 195; boss.handR.targetX = 1090; boss.handR.targetY = 195;
      AUDIO.playIncantation(boss.id); bossSay('gravityCast', 3.4, true);
    }
  }
  function updateVexar(dt, env) {
    const { boss, hero, projectiles, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero, addText, spawnParts } = env;
    const pd = boss.patternData;
    if (boss.state === 'idle') {
      boss.alpha = 1; boss.weaponAngle = -0.35;
      const goal = hero.x + (boss.x >= hero.x ? 260 : -260), tx = clamp(goal, 110, 1160), dx = tx - boss.x;
      boss.vx = Math.abs(dx) > 18 ? Math.sign(dx) * 265 : 0; boss.x = clamp(boss.x + boss.vx * dt, 90, 1180);
      boss.cooldown -= dt; if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env)); return;
    }
    boss.patternTimer -= dt;
    if (boss.pattern === 'vexDaggers') {
      if (boss.state === 'telegraph') {
        boss.vy += 1200 * dt; boss.y = Math.min(GROUND_Y, boss.y + boss.vy * dt);
        if (boss.patternTimer <= 0) {
          boss.state = 'executing'; boss.patternTimer = 0.4; AUDIO.playThrowBlade();
          const a0 = Math.atan2((hero.y - 44) - (boss.y - 90), hero.x - boss.x);
          [-0.22, 0, 0.22].forEach(off => projectiles.push({ kind: 'dagger', x: boss.x, y: boss.y - 90, vx: Math.cos(a0 + off) * 580, vy: Math.sin(a0 + off) * 580, radius: 18, life: 2.8, dmg: 13 }));
        }
      } else { boss.vy += 1500 * dt; boss.y = Math.min(GROUND_Y, boss.y + boss.vy * dt); if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.05; } }
    } else if (boss.pattern === 'vexDashSlash') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; AUDIO.playSlash(1); }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.vx = pd.dir * 680; boss.x = lerp(pd.startX, pd.endX, p); boss.weaponAngle = -0.05;
        if (!pd.didHit && dist(hero.x, hero.y - 40, boss.x, boss.y - 60) < 76) { pd.didHit = true; damageHero(15, pd.dir * 340); }
        if (boss.patternTimer <= 0) { boss.vx = 0; boss.state = 'idle'; boss.cooldown = 1.0; }
      }
    } else if (boss.pattern === 'vexDecoyJump') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.alpha = 1; boss.x = clamp(hero.x - hero.facing * 135, 95, 1170); boss.facing = hero.x >= boss.x ? 1 : -1;
        boss.state = 'executing'; boss.patternTimer = 0.36; boss.weaponAngle = -0.05;
        AUDIO.playDash(); addText(boss.x, boss.y - 165, 'BEHIND YOU!', '#7dd3fc', 18);
      } else if (boss.state === 'executing') {
        if (boss.patternTimer < 0.22 && !pd.didHit && dist(hero.x, hero.y - 40, boss.x, boss.y - 60) < 92) { pd.didHit = true; damageHero(14, boss.facing * 320); }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.1; }
      }
    } else if (boss.pattern === 'vexBlunder') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.x = lerp(pd.startX, pd.endX, p); boss.y = GROUND_Y - Math.sin(p * Math.PI) * 145;
        if (!pd.didHit && p > 0.72 && dist(hero.x, hero.y - 36, boss.x, boss.y - 36) < 72) { pd.didHit = true; damageHero(16, -320); }
        if (boss.patternTimer <= 0) {
          boss.y = GROUND_Y; boss.vx = 0; spawnParts(boss.x, GROUND_Y - 6, 14, '#7dd3fc', 240, 3.5, 0.4, 240);
          boss.state = 'stunned'; boss.patternTimer = 2.15; env.bossSay('blunder', 2.8);
        }
      }
    }
  }

  function updateKarnok(dt, env) {
    const { boss, hero, game, hazards, floorCracks, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero, spawnParts } = env;
    const pd = boss.patternData;
    if (boss.state === 'idle') {
      boss.weaponAngle = lerp(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.65, -0.65, dt * 6);
      const dx = hero.x - boss.x;
      if (Math.abs(dx) > 155) {
        boss.vx = Math.sign(dx) * (game.phase2 ? 155 : 112); boss.x = clamp(boss.x + boss.vx * dt, 100, 1170);
        boss.stepTick = (boss.stepTick || 0) - dt;
        if (boss.stepTick <= 0) { boss.stepTick = 0.56; AUDIO.playBossStep(); game.shake = Math.max(game.shake, 3.5); }
      } else boss.vx = 0;
      boss.cooldown -= dt; if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env)); return;
    }
    boss.vx = 0; boss.patternTimer -= dt;
    if (boss.pattern === 'karnokAxeCleave') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1); boss.weaponAngle = lerp(1.05, -1.95, p * p);
        if (!pd.slammed && p >= 0.85) {
          pd.slammed = true; const ix = clamp(boss.x + pd.dir * 120, 80, 1200);
          AUDIO.playSlam(); game.shake = Math.max(game.shake, 18); floorCracks.push({ x: ix, width: 170, life: 6.5 });
          spawnParts(ix, GROUND_Y - 6, 26, '#fb923c', 360, 5, 0.5, 380);
          if (dist(hero.x, hero.y - 36, ix, GROUND_Y - 35) < 118) damageHero(22, pd.dir * 420);
          [-1, 1].forEach(sd => hazards.push({ kind: 'shockwave', x: ix + sd * 30, y: GROUND_Y, vx: sd * (game.phase2 ? 520 : 400), w: 46, h: 72, life: 2.0, hit: false, color: game.phase2 ? '#fde047' : '#f97316' }));
        }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = game.phase2 ? 0.95 : 1.3; }
      }
    } else if (boss.pattern === 'karnokChainHook') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.85; AUDIO.playChainHook();
        const ang = Math.atan2((hero.y - 46) - (boss.y - 126), hero.x - boss.x);
        hazards.push({ kind: 'chainHook', sx: boss.x, sy: boss.y - 126, hx: boss.x, hy: boss.y - 126, vx: Math.cos(ang) * 980, vy: Math.sin(ang) * 980, timer: 0.42, returning: false, hit: false });
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 0.9; }
    } else if (boss.pattern === 'karnokLeapSlam') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1);
        boss.x = lerp(pd.startX, pd.slamX, p); boss.y = GROUND_Y - Math.sin(p * Math.PI) * 205;
        if (!pd.slammed && p >= 0.94) {
          pd.slammed = true; AUDIO.playSlam(); game.shake = 20; floorCracks.push({ x: pd.slamX, width: 190, life: 7 });
          if (dist(hero.x, hero.y - 36, pd.slamX, GROUND_Y - 30) < 120) damageHero(24, hero.x < pd.slamX ? -380 : 380);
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
      boss.weaponAngle = lerp(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.18, -0.18, dt * 5);
      if (boss.moveTargetX === undefined || Math.abs(boss.moveTargetX - hero.x) < 260) boss.moveTargetX = hero.x > 640 ? 210 + Math.random() * 140 : 940 + Math.random() * 140;
      boss.x = lerp(boss.x, clamp(boss.moveTargetX, 120, 1140), dt * 1.4);
      boss.cooldown -= dt; if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env)); return;
    }
    boss.patternTimer -= dt;
    if (boss.pattern === 'morvethWisps') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.45; AUDIO.playCurseHex();
        for (let i = 0; i < pd.count; i++) spawnOrb(env, boss.x + (i - 1) * 32, boss.y - 165 - (i % 2) * 28, 'plagueWisp', '#a3e635', 225 + i * 25, 15);
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.2; }
    } else if (boss.pattern === 'morvethCursePools') {
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    } else if (boss.pattern === 'morvethSiphonRing') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.35; AUDIO.playCurseHex();
        env.hazards.push({ kind: 'auraBurst', x: boss.x, y: boss.y - 110, r: 30, maxR: 215, life: 0.36, maxLife: 0.36, color: '#a3e635' });
        spawnParts(boss.x, boss.y - 110, 18, '#a3e635', 300, 4, 0.4, -40);
        if (dist(hero.x, hero.y - 40, boss.x, boss.y - 90) < 205) { damageHero(16, hero.x < boss.x ? -380 : 380); boss.hp = Math.min(boss.maxHp, boss.hp + 160); }
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    }
  }

  function updateKronath(dt, env) {
    const { boss, hero, game, hazards, projectiles, AUDIO, clamp, lerp, dist, damageHero, spawnParts } = env;
    const pd = boss.patternData;
    if (boss.state === 'idle') {
      boss.weaponAngle = lerp(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35, -0.35, dt * 8);
      boss.moveTimer = (boss.moveTimer || 1.6) - dt;
      if (boss.moveTimer <= 0) { boss.moveTimer = 2.1; spawnParts(boss.x, boss.y - 100, 10, '#67e8f9', 200, 3, 0.3, 0); boss.x = clamp(hero.x > 640 ? 220 + Math.random() * 140 : 920 + Math.random() * 140, 110, 1160); }
      boss.cooldown -= dt; if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env)); return;
    }
    boss.patternTimer -= dt;
    if (boss.pattern === 'kronathTimeZero') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = 2.4; game.timeFreezeTimer = 2.4; }
      else if (boss.state === 'executing') {
        pd.markTimer -= dt;
        if (pd.markTimer <= 0 && pd.step < 3) {
          const angles = [-0.52, 0.54, 0.06], offsets = [130, -135, 110];
          boss.x = clamp(hero.x + offsets[pd.step], 95, 1170); boss.facing = hero.x >= boss.x ? 1 : -1;
          spawnParts(boss.x, boss.y - 100, 10, '#fde047', 190, 3, 0.25, 0);
          hazards.push({ kind: 'timeCut', x: hero.x + (pd.step - 1) * 18, y: hero.y - 46, angle: angles[pd.step], timer: boss.patternTimer + 0.55, ready: false, life: boss.patternTimer + 0.92, hit: false });
          pd.step++; pd.markTimer = 0.55; AUDIO.playClockTick(); AUDIO.playSlash(4);
        }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.5; }
      }
    } else if (boss.pattern === 'kronathBlinkThrust') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; AUDIO.playSlash(4); }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1); boss.x = lerp(pd.startX, pd.endX, p);
        if (!pd.didHit && dist(hero.x, hero.y - 42, boss.x, boss.y - 90) < 88) { pd.didHit = true; damageHero(17, boss.facing * 360); }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.1; }
      }
    } else if (boss.pattern === 'kronathClockDarts') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.35; AUDIO.playThrowBlade();
        const a0 = Math.atan2((hero.y - 44) - (boss.y - 135), hero.x - boss.x);
        for (let i = 0; i < pd.count; i++) {
          const a = a0 + (i - (pd.count - 1) * 0.5) * 0.16;
          projectiles.push({ kind: 'clockDart', x: boss.x, y: boss.y - 135, vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, radius: 16, life: 2.6, dmg: 14 });
        }
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    }
  }
  function updateDravos(dt, env) {
    const { boss, hero, game, hazards, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero } = env;
    const pd = boss.patternData, lv = boss.powerLevel || 0;
    if (lv >= 2) boss.y = lerp(boss.y, GROUND_Y - 56 + Math.sin(game.time * 2.5) * 14, dt * 6);
    if (boss.state === 'idle') {
      boss.weaponAngle = lerp(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35, lv === 0 ? -0.18 : -0.45, dt * 6);
      const dx = hero.x - boss.x, spd = lv === 0 ? 115 : (lv === 1 ? 215 : 245);
      if (Math.abs(dx) > (lv === 0 ? 150 : 240)) { boss.vx = Math.sign(dx) * spd; boss.x = clamp(boss.x + boss.vx * dt, 105, 1165); } else boss.vx = 0;
      boss.cooldown -= dt; if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env)); return;
    }
    boss.vx = 0; boss.patternTimer -= dt;
    if (boss.pattern === 'dravosShoveCombo') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; AUDIO.playSlash(1); }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1); boss.x = lerp(pd.startX, pd.endX, p); boss.weaponAngle = lerp(0.68, -1.25, p);
        if (!pd.didHit && dist(hero.x, hero.y - 40, boss.x, boss.y - 80) < 88) { pd.didHit = true; damageHero(lv >= 2 ? 19 : 16, boss.facing * 420); }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = lv >= 2 ? 0.98 : 1.3; }
      }
    } else if (boss.pattern === 'dravosOrb') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.4; AUDIO.playCue('heartbeat_rise');
        spawnOrb(env, boss.x + boss.facing * 40, boss.y - 125, 'gravityOrb', '#d946ef', 250, 17);
        if (pd.count > 1) spawnOrb(env, boss.x - boss.facing * 18, boss.y - 175, 'gravityOrb', '#ff2e5b', 265, 17);
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.2; }
    } else if (boss.pattern === 'dravosBoulders') {
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.25; }
    } else if (boss.pattern === 'gravityMagic') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = 4.0; triggerGravityCrush(env, 4.0, true); pd.debrisTick = 0.6; }
      else if (boss.state === 'executing') {
        pd.debrisTick -= dt;
        if (pd.debrisTick <= 0) { pd.debrisTick = 1.0; hazards.push({ kind: 'debrisColumn', x: clamp(hero.x + (Math.random() - 0.5) * 180, 110, 1150), y: -90, vy: 0, width: 58, telegraph: 0.72, falling: false, hit: false }); }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.35; }
      }
    }
  }

  function updateVaelkor(dt, env) {
    const { boss, hero, game, hazards, floorCracks, AUDIO, GROUND_Y, clamp, lerp, dist, damageHero, spawnParts, addText, showBanner } = env;
    const pd = boss.patternData;
    boss.baseX = 870 + Math.sin(game.time * 0.42) * 95;
    if (boss.pattern === 'chronoHeal') {
      boss.jawOpenTarget = 0.55; boss.weaponAngle = lerp(boss.weaponAngle !== undefined ? boss.weaponAngle : -1.65, -2.18, dt * 3);
      boss.handL.targetX = boss.x - 165; boss.handL.targetY = boss.y - 98;
      boss.handR.targetX = boss.x + 175; boss.handR.targetY = boss.y - 24;
      boss.patternTimer -= dt;
      if (!pd.healPopupShown) { pd.healPopupShown = true; addText(boss.x, boss.y - 220, `+${pd.healTotal} REWIND`, '#67e8f9', 28); }
      if (pd.healed < pd.healTotal && boss.patternTimer > 0.05) {
        const add = Math.min(pd.healTotal - pd.healed, (pd.healTotal / pd.healDur) * dt);
        pd.healed += add; boss.hp = Math.min(boss.maxHp, boss.hp + add); boss.displayHpTrail = boss.hp;
        if ((pd.tickSound -= dt) <= 0) { pd.tickSound = 0.48; AUDIO.playClockTick(); spawnParts(boss.x, boss.y - 78, 5, pd.stage === 3 ? '#ff2e5b' : '#67e8f9', 180, 3.5, 0.45, -90); }
      }
      if (boss.patternTimer <= 0) {
        const st = pd.stage || boss.chronoStage || 1;
        boss.hp = Math.round(boss.hp); boss.displayHpTrail = boss.hp;
        game.chronoSealTimer = 0; game.chronoSealMax = 0; game.bossHealFxTimer = 0; hero.egoSwordBonus = st * 10;
        if (AUDIO.playEgoSurge) AUDIO.playEgoSurge(st);
        addText(hero.x, hero.y - 108, `EGO SURGE +${hero.egoSwordBonus} SWORD`, '#fde047', 22);
        const bt = ['', 'CHRONO SEAL SHATTERED', 'WRATH FORM UNLEASHED', 'FINAL FORM — NO MORE HEALS'];
        const bs = ['', 'SWORD +10 DMG! PUSH ON!', 'SWORD +20 DMG — NEW POWERS!', 'SWORD +30 DMG — FINISH HIM!'];
        game.flashAlpha = 0.52; game.flashColor = st === 3 ? '#ff2e5b' : '#fde047'; game.shake = 18;
        AUDIO.playCrack(0, 1.0); spawnAuraBurst(env, st === 3 ? '#ff2e5b' : '#67e8f9', 270);
        showBanner(bt[st] || bt[1], bs[st] || bs[1], 2.8);
        boss.state = 'idle'; boss.pattern = null; boss.jawOpenTarget = 0; boss.cooldown = 1.05; boss.specialCooldown = 12.2;
      }
      return;
    }
    if (boss.state === 'idle') {
      boss.weaponAngle = lerp(boss.weaponAngle !== undefined ? boss.weaponAngle : -2.38, -2.38 + Math.sin(game.time * 1.4) * 0.08, dt * 5);
      boss.handL.targetX = boss.x - 195 + Math.sin(game.time * 1.5) * 16; boss.handL.targetY = boss.y + 15 + Math.cos(game.time * 2.1) * 18;
      boss.handR.targetX = boss.x + 185 + Math.cos(game.time * 1.5) * 16; boss.handR.targetY = boss.y + 10 + Math.sin(game.time * 2.0) * 18;
      boss.cooldown -= dt; if (boss.cooldown <= 0) startPattern(env, pickNextPattern(env)); return;
    }
    boss.patternTimer -= dt;
    if (boss.pattern === 'vaelkorSkySpears') {
      if ((pd.tick -= dt) <= 0 && pd.spawned < pd.count) {
        pd.tick = 0.22;
        const spread = [hero.x, 220, 440, 680, 920, 560];
        const tx = clamp(pd.spawned === 0 ? hero.x : spread[pd.spawned % spread.length] + (Math.random() - 0.5) * 44, 110, 1080);
        const sx = clamp(tx + (pd.spawned % 2 === 0 ? 150 : -150), 90, 1180), sy = 88 + (pd.spawned % 2) * 32;
        const a = Math.atan2(GROUND_Y - sy, tx - sx);
        hazards.push({ kind: 'skySpear', sx, sy, tx, ty: GROUND_Y, x: sx, y: sy, vx: Math.cos(a) * 1020, vy: Math.sin(a) * 1020, angle: a, telegraph: 0.62, maxTele: 0.62, launched: false, life: 1.85, hit: false, radius: 28 });
        pd.spawned++;
      }
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.1; }
    } else if (boss.pattern === 'vaelkorSoulChains' || boss.pattern === 'vaelkorSupernova') {
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    } else if (boss.pattern === 'vaelkorEclipseSlash') {
      if ((pd.tick -= dt) <= 0 && pd.shots > 0) {
        pd.tick = 0.42; pd.shots--; boss.weaponAngle = -0.35; if (AUDIO.playEclipseSlash) AUDIO.playEclipseSlash();
        const sx = boss.x - 120, sy = clamp(hero.y - 54, 240, GROUND_Y - 56), a = Math.atan2((hero.y - 44) - sy, hero.x - sx);
        hazards.push({ kind: 'eclipseSlash', x: sx, y: sy, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, angle: a, len: 255, cross: pd.shots === 0, life: 2.2, maxLife: 2.2, hit: false });
      }
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.1; }
    } else if (boss.pattern === 'vaelkorRootEruption') {
      if ((pd.tick -= dt) <= 0 && pd.spawned < pd.count) {
        pd.tick = 0.15; const spots = [190, 380, 570, 760, 940];
        const rx = pd.spawned === 0 ? clamp(hero.x, 120, 1080) : clamp(spots[(pd.spawned - 1) % spots.length] + (Math.random() - 0.5) * 48, 100, 1140);
        hazards.push({ kind: 'abyssRoot', x: rx, width: 72, height: 0, maxH: 410 + (pd.spawned % 2) * 80, telegraph: 0.62, maxTele: 0.62, erupting: false, life: 2.35, maxLife: 2.35, hit: false, tilt: (Math.random() - 0.5) * 0.22 });
        pd.spawned++;
      }
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    } else if (boss.pattern === 'vaelkorRealitySever') {
      if ((pd.tick -= dt) <= 0 && pd.spawned < pd.cutCount) {
        pd.tick = 0.12; const angs = [-0.42, 0.44, 0.05, -0.78, 0.72];
        const pos = [[560, 355], [460, 445], [700, 290], [610, 470], [430, 255]];
        const [cx, cy] = pos[pd.spawned % pos.length];
        hazards.push({ kind: 'realityCrack', x: cx, y: cy, angle: angs[pd.spawned % angs.length], len: 480 + (pd.spawned % 2) * 100, telegraph: 0.78, maxTele: 0.78, triggered: false, life: 1.85, hit: false });
        pd.spawned++;
      }
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    } else if (boss.pattern === 'vaelkorVortex') {
      if (boss.patternTimer <= 0 && boss.state === 'telegraph') { boss.state = 'executing'; boss.patternTimer = 2.4; hazards.push({ kind: 'meteor', x: clamp(hero.x, 120, 1080), y: -80, vx: -60, vy: 560, hit: false, life: 2.5 }); }
      else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.15; }
    } else if (boss.pattern === 'vaelkorMeteors') {
      pd.tick -= dt;
      if (pd.tick <= 0 && pd.left > 0) { pd.tick = game.phase2 ? 0.36 : 0.48; pd.left--; hazards.push({ kind: 'meteor', x: clamp(hero.x + (Math.random() - 0.5) * 260, 100, 1140), y: -60, vx: (Math.random() - 0.5) * 90, vy: 620, hit: false, life: 2.6 }); }
      if (pd.left <= 0 && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.1; }
    } else if (boss.pattern === 'vaelkorBeam') {
      if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.25; }
    } else if (boss.pattern === 'vaelkorClawSpikes') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = pd.execDur; }
      else if (boss.state === 'executing') {
        const p = 1 - clamp(boss.patternTimer / pd.execDur, 0, 1); boss.weaponAngle = lerp(-2.38, -0.55, p);
        boss.handL.x = pd.slamX; boss.handL.y = lerp(175, GROUND_Y - 26, p * p); boss.handL.targetX = boss.handL.x; boss.handL.targetY = boss.handL.y;
        if (!pd.slammed && p >= 0.9) {
          pd.slammed = true; AUDIO.playSlam(); game.shake = 20; floorCracks.push({ x: pd.slamX, width: 175, life: 6.5 });
          spawnParts(pd.slamX, GROUND_Y - 6, 26, '#ff2e5b', 380, 5, 0.5, 380);
          if (dist(hero.x, hero.y - 36, pd.slamX, GROUND_Y - 30) < 105) damageHero(21, hero.x < pd.slamX ? -380 : 380);
          [-1, 1].forEach(sd => hazards.push({ kind: 'shockwave', x: pd.slamX + sd * 34, y: GROUND_Y, vx: sd * (game.phase2 ? 520 : 400), w: 50, h: 86, life: 2.1, hit: false, color: '#ff2e5b' }));
        }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = game.phase2 ? 0.98 : 1.3; }
      }
    } else if (boss.pattern === 'vaelkorOrbs') {
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) {
        boss.state = 'executing'; boss.patternTimer = 0.4; AUDIO.playCue('silence_drop_boom');
        spawnOrb(env, boss.handL.x - 18, boss.handL.y, 'gravityOrb', '#9333ea', 255, 18);
        spawnOrb(env, boss.handR.x - 18, boss.handR.y, 'gravityOrb', '#ff2e5b', 270, 18);
      } else if (boss.state === 'executing' && boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 1.2; }
    } else if (boss.pattern === 'gravityMagic') {
      boss.jawOpenTarget = 0.92;
      if (boss.state === 'telegraph' && boss.patternTimer <= 0) { boss.state = 'executing'; boss.patternTimer = 4.9; triggerGravityCrush(env, 4.9, true); }
      else if (boss.state === 'executing') {
        if ((pd.debrisTick -= dt) <= 0) { pd.debrisTick = game.phase2 ? 0.78 : 0.98; hazards.push({ kind: 'debrisColumn', x: clamp(hero.x + (Math.random() - 0.5) * 200, 110, 1120), y: -90, vy: 0, width: 58, telegraph: 0.72, falling: false, hit: false }); }
        if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.jawOpenTarget = 0; boss.cooldown = 1.3; }
      }
    }
  }

  function update(dt, env) {
    const { boss, hero, game, AUDIO, GROUND_Y, clamp, lerp, spawnParts, addText, showBanner } = env;
    if (boss.displayHpTrail > boss.hp) boss.displayHpTrail = Math.max(boss.hp, boss.displayHpTrail - 460 * dt);
    ['hitFlash', 'armorBreakTimer', 'burstCooldown', 'specialCooldown', 'orbCooldown', 'trickLineCd'].forEach(k => { if (boss[k] > 0) boss[k] -= dt; });
    if (boss.burstHits > 0 && boss.burstCooldown <= 0) boss.burstDecay = (boss.burstDecay || 1.2) - dt;
    if ((boss.burstDecay || 1.2) <= 0) { boss.burstHits = Math.max(0, (boss.burstHits || 0) - 1); boss.burstDmg = 0; boss.burstDecay = 0.9; }
    if (boss.speakRingTimer > 0) { boss.speakRingTimer -= dt; boss.jawOpenTarget = 0.6 + Math.sin(game.time * 16) * 0.25; }
    else if (boss.state !== 'transform' && boss.pattern !== 'gravityMagic' && boss.pattern !== 'chronoHeal') boss.jawOpenTarget = 0;
    boss.jawOpen = lerp(boss.jawOpen, boss.jawOpenTarget, clamp(dt * 12, 0, 1));
    if (boss.state === 'dying') { boss.jawOpenTarget = 1.0; if (Math.random() < 0.45) spawnParts(boss.x + (Math.random() - 0.5) * 160, boss.y - 80 + (Math.random() - 0.5) * 140, 3, '#ff2e5b', 220, 4, 0.5, -40); return; }
    if (boss.state === 'stunned') { boss.vx = 0; boss.patternTimer -= dt; if (boss.patternTimer <= 0) { boss.state = 'idle'; boss.cooldown = 0.85; } }
    else if (boss.state === 'transform') {
      boss.vx = 0; boss.patternTimer -= dt;
      if (boss.pattern === 'kronathHeal') {
        const pd = boss.patternData;
        if (pd.healed < pd.healTotal && boss.patternTimer > 0.05) {
          const add = Math.min(pd.healTotal - pd.healed, (pd.healTotal / pd.healDur) * dt);
          pd.healed += add; boss.hp = Math.min(boss.maxHp, boss.hp + add); boss.displayHpTrail = boss.hp;
          if ((pd.tickSound -= dt) <= 0) { pd.tickSound = 0.45; AUDIO.playClockTick(); spawnParts(boss.x, boss.y - 125, 6, '#67e8f9', 180, 3.5, 0.45, -80); }
        }
        if (boss.patternTimer <= 0) { boss.hp = Math.round(boss.hp); boss.displayHpTrail = boss.hp; game.bossHealFxTimer = 0; AUDIO.playCrack(0, 0.72); addText(boss.x, boss.y - 210, `+${pd.healTotal} REWIND`, '#fde047', 26); boss.state = 'idle'; boss.pattern = null; boss.cooldown = 0.95; }
      } else {
        boss.jawOpenTarget = 1.0;
        if (boss.pattern === 'chronoSeal') { boss.weaponAngle = lerp(boss.weaponAngle !== undefined ? boss.weaponAngle : -2.38, -1.65, dt * 5); boss.handL.targetX = boss.x - 165; boss.handL.targetY = boss.y - 98; }
        if (boss.patternTimer <= 0) {
          if (boss.pattern === 'chronoSeal') {
            const pd = boss.patternData; boss.pattern = 'chronoHeal'; boss.state = 'executing';
            boss.patternTimer = pd.healDur; game.chronoSealTimer = pd.healDur; game.chronoSealMax = pd.healDur; game.bossHealFxTimer = pd.healDur;
            game.flashAlpha = 0.62; game.flashColor = pd.stage === 3 ? '#ff2e5b' : '#67e8f9'; game.shake = 20;
            AUDIO.playChronoSphere(pd.healDur); showBanner(`CHRONO SEAL ${pd.stage}/3`, `FROZEN ${pd.healDur}s — VAELKOR IS HEALING!`, 3.0);
            spawnParts(hero.x, hero.y - 44, 24, pd.stage === 3 ? '#ff2e5b' : '#67e8f9', 320, 4, 0.55, 0);
          } else if (boss.pattern === 'gravityMagic') { boss.state = 'telegraph'; boss.patternTimer = 0.15; }
          else { boss.state = 'idle'; boss.jawOpenTarget = 0; boss.cooldown = 0.85; }
        }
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
