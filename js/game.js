/* Roots of Ego V7 — Restored Scarf/Hammer SFX/Dive-Smash, 10x Hammer, ChronoMax & Crash Fixes */
(() => {
  'use strict';

  const DATA = window.ROE_DATA, AUDIO = window.ROE_AUDIO;
  const RBOSS = window.ROE_RENDER_BOSS, RWORLD = window.ROE_RENDER_WORLD, AI = window.ROE_BOSS_AI;
  if (!DATA || !AUDIO || !RBOSS || !RWORLD || !AI) { console.error('Roots of Ego: Missing module.'); return; }

  const ARENA_W = 1280, ARENA_H = 720, GROUND_Y = 590, SAVE_KEY = 'roe_progress_v1';
  const S = DATA.settings || {};
  const CHRONO_CD = S.chronoHealCooldown || 15, HAMMER_CD = S.hammerCooldown || 8, HAMMER_DMG = S.hammerDamage || 650;
  const HAMMER_CHARGES = S.hammerChargesByGate || { 4: 4, 5: 4, 6: 10 };
  const $ = (id) => document.getElementById(id);
  const canvas = $('gameCanvas'), ctx = canvas.getContext('2d');

  const ui = {
    hudTop: $('hudTop'), controls: $('controlsOverlay'),
    title: $('titleScreen'), gateMap: $('gateMapScreen'), blackout: $('blackoutScreen'), end: $('endScreen'),
    hpFill: $('playerHpFill'), auraFill: $('playerAuraFill'),
    bossName: $('bossNameLabel'), bossTag: $('bossPhaseTag'),
    bossPct: $('bossHpPct'), bossFill: $('bossHpFill'), bossTrail: $('bossHpTrail'),
    pills: [null, $('pillSword1'), $('pillSword2'), $('pillSword3'), $('pillSword4')],
    hammerBadge: $('hammerCdBadge'), cdBadge: $('chronoCdBadge'), atkSub: $('atkBtnSub'),
    evBanner: $('eventBanner'), evTitle: $('eventBannerTitle'), evSub: $('eventBannerSub'),
    subBanner: $('subtitleBanner'), subSpk: $('subtitleSpeaker'), subTxt: $('subtitleText'),
    statusPill: $('statusPill'), muteBtn: $('muteBtn'), mapBtn: $('mapBtn'),
    joyZone: $('joystickZone'), joyBase: $('joystickBase'), joyKnob: $('joystickKnob'), joyLbl: $('joystickDirLabel'),
    btnSword: $('btnSword'), btnDash: $('btnDash'), btnAtk: $('btnAttack'),
    gatesGrid: $('gatesGrid'), mapLore: $('mapLoreText'), heroProg: $('heroProgressBar'),
    boSpk: $('blackoutSpeaker'), boLine: $('blackoutLine'), boLaugh: $('blackoutLaugh'), boActs: $('blackoutActions'),
    egoNote: $('egoBoostNote'), nextGateBtn: $('nextGateBtn')
  };

  const SWORD_INFO = {};
  DATA.swords.forEach(s => { SWORD_INFO[s.id] = s; });

  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
      return { clearedGate: Math.max(0, Math.min(6, Number(raw.clearedGate) || 0)), retries: raw.retries || {} };
    } catch (_) { return { clearedGate: 0, retries: {} }; }
  }
  const save = loadSave();
  function persistSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {} }

  const game = {
    state: 'title', time: 0, battleTime: 0, hitStop: 0, shake: 0, camZoom: 1,
    flashAlpha: 0, flashColor: '#ff2e5b', speedLinesAlpha: 0, phase2: false,
    gravityTimer: 0, gravityStrict: false, curseWorldTimer: 0, timeFreezeTimer: 0,
    chronoSealTimer: 0, chronoSealMax: 0, chronoHealFxTimer: 0, bossHealFxTimer: 0, heroTimePauseTimer: 0,
    impactFrameTimer: 0, eventBannerTimer: 0, subtitleTimer: 0,
    combo: 0, comboTimer: 0, maxCombo: 0, parries: 0, totalDamage: 0,
    skyCracks: [], activeBossData: DATA.bosses[0], _sfxCtx: null
  };

  const hero = {
    x: 240, y: GROUND_Y, vx: 0, vy: 0, facing: 1,
    hp: 120, maxHp: 120, aura: 100, maxAura: 100, form: 1, auraFlare: 0,
    grounded: true, isFlying: false, invuln: 0, hitFlash: 0,
    dashTimer: 0, dashCooldown: 0, dashDirX: 1, dashDirY: 0,
    gravityStage: 0, gravityProgress: 0, struggling: false,
    activeSword: 1, unlockedSwords: { 1: true, 2: false, 3: false, 4: false },
    egoSwordBonus: 0, chronoCooldown: 0, chronoHealTimer: 0,
    hammerCooldown: 0, hammerCharges: 0, hammerAwakenLevel: 1,
    hammerHoverTimer: 0, hammerDiveTimer: 0, hammerPendingStrike: false, hammerSmashFxTimer: 0,
    attackCooldown: 0, attackTimer: 0, swingTimer: 0, swingDur: 0.24, swingId: 0, swingComboFlip: 1,
    chargeTime: 0, isCharging: false, bookX: 205, bookY: GROUND_Y - 52, bookFlipTimer: 0,
    scarf: Array.from({ length: 7 }, () => ({ x: 240, y: GROUND_Y - 46 })), afterimages: []
  };

  const boss = {
    id: 'vexar', gate: 1, x: 920, y: GROUND_Y, baseX: 870, baseY: 350,
    vx: 0, vy: 0, facing: -1, alpha: 1, weaponAngle: undefined, phase2: false,
    hp: 3200, maxHp: 3200, displayHpTrail: 3200, hitFlash: 0,
    jawOpen: 0, jawOpenTarget: 0, speakRingTimer: 0, armorBreakTimer: 0,
    rewindUsed: false, chronoSealUsed: false, chronoStage: 0, powerLevel: 0,
    burstHits: 0, burstDmg: 0, burstCooldown: 0, burstDecay: 1.2, trickLineCd: 0,
    state: 'idle', pattern: null, patternData: null, patternTimer: 0,
    cooldown: 1.3, specialCooldown: 3.8, orbCooldown: 5.0, moveTargetX: undefined, moveTimer: 1.6, stepTick: 0,
    lastSwingHitIds: new Set(),
    handL: { x: 685, y: 375, targetX: 685, targetY: 375 }, handR: { x: 1055, y: 370, targetX: 1055, targetY: 370 }
  };

  const titleBoss = {
    id: 'vaelkor', x: 825, y: 392, facing: -1, alpha: 0.94, hitFlash: 0, jawOpen: 0.12,
    speakRingTimer: 0, weaponAngle: -2.3, chronoStage: 1, phase2: true,
    handL: { x: 635, y: 405 }, handR: { x: 1005, y: 396 }
  };

  const particles = [], slashes = [], projectiles = [], hazards = [], floatTexts = [], floorCracks = [];
  const ambientEmbers = Array.from({ length: 42 }, () => {
    const isCrimson = Math.random() < 0.72;
    return {
      x: Math.random() * ARENA_W, y: Math.random() * ARENA_H,
      vx: -16 - Math.random() * 22, vy: -24 - Math.random() * 42,
      size: 1.2 + Math.random() * 2.4, alpha: 0.24 + Math.random() * 0.56,
      hue: isCrimson ? 'crimson' : 'violet', color: isCrimson ? '#ff2e5b' : '#c084fc'
    };
  });

  let viewScale = 1, originX = 0, originY = 0, cssW = window.innerWidth, cssH = window.innerHeight, dpr = 1;
  let lastJoyLbl = 'MOVE', lastAtkSub = 'BREAKER', localMuted = false, victoryTimer = null;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  function distToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function syncHudDisplay() {
    if (game.state !== 'playing') { ui.hudTop.style.display = 'none'; ui.controls.style.display = 'none'; return; }
    ui.hudTop.style.display = (window.innerWidth <= 680 && window.innerHeight > window.innerWidth) ? 'grid' : 'flex';
    ui.controls.style.display = 'flex';
  }
  function resizeCanvas() {
    cssW = window.innerWidth; cssH = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
    if (cssH > cssW * 1.05) {
      viewScale = cssW / 1240; originX = (cssW - ARENA_W * viewScale) * 0.5;
      const topSafe = 152, availH = Math.max(240, cssH - 225 - topSafe);
      originY = topSafe + Math.max(0, (availH - ARENA_H * viewScale) * 0.3);
    } else {
      viewScale = Math.min(cssW / 1240, cssH / 710);
      originX = (cssW - ARENA_W * viewScale) * 0.5; originY = (cssH - ARENA_H * viewScale) * 0.5 + 10;
    }
    syncHudDisplay();
  }
  window.addEventListener('resize', resizeCanvas); resizeCanvas();
  /* Input, UI Helpers & Restored Original Heavy Thunder Hammer SFX */
  const keys = Object.create(null), joy = { id: null, x: 0, y: 0, active: false }, atkPtrs = new Set();
  let touchAttack = false, attackHeld = false, prevAttackHeld = false;
  const getMoveX = () => (Math.abs(joy.x) > 0.16 ? joy.x : ((keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0)));
  const getMoveY = () => (Math.abs(joy.y) > 0.16 ? joy.y : ((keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] || keys['Space'] ? 1 : 0)));
  const isAtk = () => keys['KeyJ'] || keys['KeyZ'] || keys['Enter'] || touchAttack;

  function setJoyLabel(txt) { if (lastJoyLbl !== txt) { lastJoyLbl = txt; ui.joyLbl.textContent = txt; } }
  function resetJoy() {
    joy.id = null; joy.x = 0; joy.y = 0; joy.active = false;
    ui.joyKnob.style.transform = 'translate3d(0px,0px,0px)';
    ui.joyBase.classList.remove('active'); setJoyLabel('MOVE');
  }
  function updateJoyFromPointer(e) {
    const r = ui.joyBase.getBoundingClientRect(), maxR = Math.max(28, r.width * 0.32);
    const rawX = e.clientX - (r.left + r.width * 0.5), rawY = e.clientY - (r.top + r.height * 0.5);
    const len = Math.hypot(rawX, rawY) || 1, mag = Math.min(len, maxR);
    const dx = (rawX / len) * mag, dy = (rawY / len) * mag;
    joy.x = mag > 4 ? dx / maxR : 0; joy.y = mag > 4 ? dy / maxR : 0;
    ui.joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0px)`;
    if (mag / maxR > 0.2) {
      const deg = (Math.atan2(joy.y, joy.x) * 180) / Math.PI;
      setJoyLabel(deg >= -22.5 && deg < 22.5 ? 'E ▶' : deg >= 22.5 && deg < 67.5 ? 'SE ↘' : deg >= 67.5 && deg < 112.5 ? 'S ▼' : deg >= 112.5 && deg < 157.5 ? 'SW ↙' : deg >= 157.5 || deg < -157.5 ? 'W ◀' : deg >= -157.5 && deg < -112.5 ? 'NW ↖' : deg >= -112.5 && deg < -67.5 ? 'N ▲' : 'NE ↗');
    } else setJoyLabel('MOVE');
  }

  ui.joyZone.addEventListener('pointerdown', (e) => {
    if (joy.id !== null) return; e.preventDefault(); joy.id = e.pointerId; joy.active = true;
    try { ui.joyZone.setPointerCapture(e.pointerId); } catch (_) {}
    ui.joyBase.classList.add('active'); updateJoyFromPointer(e);
  });
  ui.joyZone.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) { e.preventDefault(); updateJoyFromPointer(e); } });
  const endJoy = (e) => { if (e.pointerId === joy.id) resetJoy(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => ui.joyZone.addEventListener(ev, endJoy));
  ui.joyZone.addEventListener('contextmenu', (e) => e.preventDefault());

  ui.btnAtk.addEventListener('pointerdown', (e) => {
    e.preventDefault(); try { ui.btnAtk.setPointerCapture(e.pointerId); } catch (_) {}
    atkPtrs.add(e.pointerId); touchAttack = true; ui.btnAtk.classList.add('active');
  });
  const endAtk = (e) => { atkPtrs.delete(e.pointerId); touchAttack = atkPtrs.size > 0; ui.btnAtk.classList.toggle('active', touchAttack); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => ui.btnAtk.addEventListener(ev, endAtk));
  ui.btnAtk.addEventListener('contextmenu', (e) => e.preventDefault());

  ui.btnDash.addEventListener('pointerdown', (e) => { e.preventDefault(); ui.btnDash.classList.add('active'); if (game.state === 'playing') triggerDash(); });
  ['pointerup', 'pointercancel'].forEach(ev => ui.btnDash.addEventListener(ev, () => ui.btnDash.classList.remove('active')));
  ui.btnSword.addEventListener('pointerdown', (e) => { e.preventDefault(); ui.btnSword.classList.add('active'); if (game.state === 'playing') cycleSword(); });
  ['pointerup', 'pointercancel'].forEach(ev => ui.btnSword.addEventListener(ev, () => ui.btnSword.classList.remove('active')));

  window.addEventListener('blur', () => {
    Object.keys(keys).forEach(k => { keys[k] = false; });
    resetJoy(); atkPtrs.clear(); touchAttack = false; ui.btnAtk.classList.remove('active');
  });
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return; keys[e.code] = true; if (game.state !== 'playing') return;
    if (['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyX'].includes(e.code)) triggerDash();
    else if (['KeyQ', 'KeyE', 'KeyC'].includes(e.code)) cycleSword();
    else if (e.code === 'Digit1') selectSword(1); else if (e.code === 'Digit2') selectSword(2);
    else if (e.code === 'Digit3') selectSword(3); else if (e.code === 'Digit4') selectSword(4);
    else if (e.code === 'KeyM') updateMuteIcon(AUDIO.toggleMute());
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  const updateMuteIcon = (m) => { localMuted = !!m; ui.muteBtn.textContent = m ? '🔇' : '🔊'; };
  const showBanner = (t, s, d = 2.4) => {
    ui.evTitle.textContent = t; ui.evSub.textContent = s;
    ui.evBanner.classList.add('visible'); game.eventBannerTimer = d;
  };
  const showSubtitle = (b, txt, d = 4.2) => {
    ui.subSpk.textContent = `${b.name} — ${b.title}`; ui.subTxt.textContent = `"${txt}"`;
    ui.subBanner.classList.add('visible'); game.subtitleTimer = d;
    boss.speakRingTimer = Math.min(2.3, d * 0.65); boss.jawOpenTarget = 0.85;
  };
  const showHeroLine = (txt, d = 2.4) => {
    ui.subSpk.textContent = hero.activeSword === 3 ? 'YOU — THUNDER HAMMER' : 'YOU — CHRONO RAPIER';
    ui.subTxt.textContent = `"${txt}"`; ui.subBanner.classList.add('visible'); game.subtitleTimer = d;
  };
  const bossSay = (k, d = 4.0, skipCue = false) => AUDIO.speakBossLine(game.activeBossData, k, { skipCue, onSubtitle: (b, txt) => showSubtitle(b, txt, d) });
  const addText = (x, y, text, color = '#fff', size = 22) => floatTexts.push({
    x: x + (Math.random() - 0.5) * 22, y: y + (Math.random() - 0.5) * 14,
    vy: -78, text, color, size, life: 0.85, maxLife: 0.85
  });
  function spawnParts(x, y, n, color, speed = 260, size = 4, life = 0.5, grav = 200) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (0.25 + Math.random() * 0.85) * speed;
      particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color,
        size: size * (0.6 + Math.random() * 0.8), life: life * (0.6 + Math.random() * 0.6), maxLife: life, grav
      });
    }
  }

  function playThunderHammerSfx(full) {
    if (localMuted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!game._sfxCtx) game._sfxCtx = new AC();
      const ac = game._sfxCtx; if (ac.state === 'suspended') ac.resume();
      const now = ac.currentTime;
      const slam = (offset, peak) => {
        const osc = ac.createOscillator(), og = ac.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(118, now + offset); osc.frequency.exponentialRampToValueAtTime(26, now + offset + 0.45);
        og.gain.setValueAtTime(peak, now + offset); og.gain.exponentialRampToValueAtTime(0.001, now + offset + (full ? 0.68 : 0.46));
        osc.connect(og); og.connect(ac.destination); osc.start(now + offset); osc.stop(now + offset + (full ? 0.72 : 0.5));
        const dur = full ? 1.25 : 0.78, len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.35);
        const ns = ac.createBufferSource(), flt = ac.createBiquadFilter(), ng = ac.createGain();
        ns.buffer = buf; flt.type = 'lowpass';
        flt.frequency.setValueAtTime(full ? 3200 : 2100, now + offset); flt.frequency.exponentialRampToValueAtTime(160, now + offset + dur);
        ng.gain.setValueAtTime(full ? 0.72 : 0.46, now + offset); ng.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        ns.connect(flt); flt.connect(ng); ng.connect(ac.destination); ns.start(now + offset);
      };
      slam(0, full ? 0.85 : 0.62);
      const ping = ac.createOscillator(), pg = ac.createGain();
      ping.type = 'sawtooth'; ping.frequency.setValueAtTime(420, now); ping.frequency.exponentialRampToValueAtTime(95, now + 0.14);
      pg.gain.setValueAtTime(0.24, now); pg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      ping.connect(pg); pg.connect(ac.destination); ping.start(now); ping.stop(now + 0.18);
      if (full) slam(0.15, 0.7);
    } catch (_) {}
  }
  /* Weapons, Gate Map, Start Gate & Hero Active Moves */
  const updateSwordHUD = () => {
    for (let i = 1; i <= 4; i++) {
      if (ui.pills[i]) {
        ui.pills[i].classList.toggle('unlocked', !!hero.unlockedSwords[i]);
        ui.pills[i].classList.toggle('active', hero.activeSword === i);
      }
    }
  };
  function selectSword(n) {
    if (!hero.unlockedSwords[n] || hero.activeSword === n) return;
    hero.activeSword = n; hero.isCharging = false; hero.chargeTime = 0; hero.bookFlipTimer = 0.65;
    ui.btnSword.classList.remove('glow-unlock'); AUDIO.playBookChime();
    spawnParts(hero.bookX, hero.bookY, 14, SWORD_INFO[n].color, 210, 4, 0.4, -40); updateSwordHUD();
  }
  function cycleSword() {
    const list = [1, 2, 3, 4].filter(id => hero.unlockedSwords[id]);
    if (list.length > 1) selectSword(list[(list.indexOf(hero.activeSword) + 1) % list.length]);
  }
  const getBaseForm = (g) => (g >= 5 ? 3 : g >= 3 ? 2 : 1);
  const getAdapt = (id) => {
    const r = Math.min(4, Number(save.retries[id]) || 0);
    return { retries: r, hp: r * 12, aura: r * 8, dmgMult: 1 + r * 0.04, gravRate: 0.36 + r * 0.03 };
  };
  function hideAllScreens() {
    [ui.title, ui.gateMap, ui.blackout, ui.end].forEach(el => el.classList.add('hidden'));
    ui.subBanner.classList.remove('visible'); ui.evBanner.classList.remove('visible'); ui.statusPill.classList.remove('visible');
    resetJoy();
  }

  function openGateMap() {
    if (victoryTimer) { clearTimeout(victoryTimer); victoryTimer = null; }
    AUDIO.stopSpeech(); AUDIO.stopAmbient(); game.state = 'map'; hideAllScreens(); syncHudDisplay();
    ui.mapLore.textContent = DATA.world.summary;
    const allDone = save.clearedGate >= 6, nextGate = Math.min(6, save.clearedGate + 1);
    const formObj = DATA.heroForms[getBaseForm(nextGate) - 1];
    const wCount = DATA.swords.filter(s => nextGate >= s.unlockGate || (allDone && s.id <= 4)).length;
    ui.heroProg.innerHTML = `<span>CLEARED: ${save.clearedGate}/6 GATES</span><span>FORM: ${formObj.name.toUpperCase()}</span><span>WEAPONS: ${wCount}/4</span><span>${allDone ? 'ALL CLEARED' : `NEXT: GATE ${nextGate}`}</span>`;
    ui.gatesGrid.innerHTML = '';
    DATA.bosses.forEach(b => {
      const unlocked = b.gate <= save.clearedGate + 1, cleared = b.gate <= save.clearedGate, rCount = Number(save.retries[b.id]) || 0;
      const card = document.createElement('div');
      card.className = `gate-card ${cleared ? 'cleared' : (unlocked ? 'current' : 'locked')} ${b.gate === 6 ? 'final-boss' : ''}`;
      card.innerHTML = `<div class="gate-top"><span class="gate-num">GATE ${b.gate}${b.gate === 6 ? ' · FINAL' : ''}</span><span class="gate-state">${cleared ? 'CLEARED' : (unlocked ? 'READY' : 'SEALED')}</span></div>
        <div class="gate-name">${b.name}</div><div class="gate-title">${b.title} (${b.category})</div>
        <div class="gate-meta">${b.magicType} · HP ${b.maxHp}${rCount ? ` · Retries: ${rCount}` : ''}</div><div class="gate-phases">${b.powerPhases.join(' → ')}</div>
        <button class="gate-btn" ${unlocked ? '' : 'disabled'}>${cleared ? 'REMATCH' : (unlocked ? 'ENTER GATE' : 'LOCKED')}</button>`;
      if (unlocked) card.querySelector('.gate-btn').addEventListener('click', () => { AUDIO.init(); startGate(b.gate); });
      ui.gatesGrid.appendChild(card);
    });
    ui.gateMap.classList.remove('hidden');
  }

  function startGate(gateNum) {
    if (victoryTimer) { clearTimeout(victoryTimer); victoryTimer = null; }
    const bData = DATA.bosses.find(b => b.gate === gateNum) || DATA.bosses[0], adapt = getAdapt(bData.id);
    const riftGate = (SWORD_INFO[2] && SWORD_INFO[2].unlockGate) || 2;
    const hammerGate = (SWORD_INFO[3] && SWORD_INFO[3].unlockGate) || 4;
    const chronoGate = (SWORD_INFO[4] && SWORD_INFO[4].unlockGate) || 5;
    game.activeBossData = bData; game.state = 'playing'; game.battleTime = 0; game.hitStop = 0; game.shake = 10; game.camZoom = 1;
    game.flashAlpha = 0; game.speedLinesAlpha = 0; game.phase2 = false; game.gravityTimer = 0; game.gravityStrict = false;
    game.curseWorldTimer = 0; game.timeFreezeTimer = 0; game.chronoSealTimer = 0; game.chronoSealMax = 0;
    game.chronoHealFxTimer = 0; game.bossHealFxTimer = 0; game.heroTimePauseTimer = 0; game.impactFrameTimer = 0;
    game.eventBannerTimer = 0; game.subtitleTimer = 0; game.combo = 0; game.comboTimer = 0; game.maxCombo = 0;
    game.parries = 0; game.totalDamage = 0; game.skyCracks = [];

    hero.x = 240; hero.y = GROUND_Y; hero.vx = 0; hero.vy = 0; hero.facing = 1;
    hero.maxHp = 120 + adapt.hp; hero.hp = hero.maxHp; hero.maxAura = 100 + adapt.aura; hero.aura = hero.maxAura;
    hero.form = getBaseForm(bData.gate); hero.auraFlare = 0; hero.grounded = true; hero.isFlying = false; hero.invuln = 0; hero.hitFlash = 0;
    hero.dashTimer = 0; hero.dashCooldown = 0; hero.gravityStage = 0; hero.gravityProgress = 0; hero.struggling = false;
    hero.unlockedSwords = { 1: true, 2: bData.gate >= riftGate, 3: bData.gate >= hammerGate, 4: bData.gate >= chronoGate };
    hero.activeSword = 1; hero.egoSwordBonus = 0; hero.chronoCooldown = 0; hero.chronoHealTimer = 0; hero.hammerCooldown = 0;
    hero.hammerCharges = HAMMER_CHARGES[bData.gate] !== undefined ? HAMMER_CHARGES[bData.gate] : (bData.gate >= 6 ? 10 : 4);
    hero.hammerAwakenLevel = bData.gate >= 6 ? 2 : 1; hero.hammerHoverTimer = 0; hero.hammerDiveTimer = 0;
    hero.hammerPendingStrike = false; hero.hammerSmashFxTimer = 0;
    hero.attackCooldown = 0; hero.attackTimer = 0; hero.swingTimer = 0; hero.chargeTime = 0; hero.isCharging = false;
    hero.bookX = 205; hero.bookY = GROUND_Y - 52; hero.bookFlipTimer = 0.5; hero.afterimages = [];
    hero.scarf.forEach((n, i) => { n.x = hero.x - i * 8; n.y = hero.y - 46; });

    boss.id = bData.id; boss.gate = bData.gate; boss.maxHp = bData.maxHp; boss.hp = bData.maxHp; boss.displayHpTrail = bData.maxHp;
    boss.vx = 0; boss.vy = 0; boss.facing = -1; boss.alpha = 1; boss.weaponAngle = undefined; boss.phase2 = false;
    if (bData.id === 'vaelkor') { boss.baseX = 870; boss.baseY = 350; boss.x = 870; boss.y = 350; }
    else if (bData.id === 'morveth') { boss.x = 940; boss.y = GROUND_Y - 46; } else { boss.x = 920; boss.y = GROUND_Y; }
    boss.hitFlash = 0; boss.jawOpen = 0; boss.jawOpenTarget = 0; boss.speakRingTimer = 0; boss.armorBreakTimer = 0;
    boss.rewindUsed = false; boss.chronoSealUsed = false; boss.chronoStage = 0; boss.powerLevel = 0;
    boss.burstHits = 0; boss.burstDmg = 0; boss.burstCooldown = 0; boss.burstDecay = 1.2; boss.trickLineCd = 0;
    boss.state = 'idle'; boss.pattern = null; boss.patternData = null; boss.patternTimer = 0;
    boss.cooldown = 1.3; boss.specialCooldown = bData.id === 'kronath' ? 3.8 : (bData.gate >= 5 ? 6.8 : 7.5);
    boss.orbCooldown = 4.6; boss.moveTargetX = undefined; boss.moveTimer = 1.6; boss.stepTick = 0; boss.lastSwingHitIds.clear();
    boss.handL = { x: 685, y: 375, targetX: 685, targetY: 375 }; boss.handR = { x: 1055, y: 370, targetX: 1055, targetY: 370 };
    [particles, slashes, projectiles, hazards, floatTexts, floorCracks].forEach(arr => { arr.length = 0; });
    ui.bossName.textContent = bData.name;
    ui.btnSword.classList.toggle('glow-unlock', !!(hero.unlockedSwords[2] || hero.unlockedSwords[3] || hero.unlockedSwords[4]));
    ui.btnAtk.classList.remove('charging'); hideAllScreens(); syncHudDisplay(); updateSwordHUD();
    AUDIO.startAmbient(0.052, bData.id); bossSay(adapt.retries > 0 ? 'retry' : 'entry', 4.5);
  }

  function getBossHitTargets() {
    if (boss.id === 'vaelkor') return [{ x: boss.x, y: boss.y - 165, r: 70, mult: 1.25, crit: true }, { x: boss.x, y: boss.y - 50, r: 98, mult: 1.0, crit: false }, { x: boss.handL.x, y: boss.handL.y, r: 56, mult: 0.92, crit: false }, { x: boss.handR.x, y: boss.handR.y, r: 56, mult: 0.92, crit: false }];
    if (boss.id === 'karnok') return [{ x: boss.x, y: boss.y - 210, r: 52, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 120, r: 78, mult: 1.0, crit: false }];
    if (boss.id === 'vexar') return [{ x: boss.x, y: boss.y - 122, r: 38, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 68, r: 48, mult: 1.0, crit: false }];
    if (boss.id === 'morveth') return [{ x: boss.x, y: boss.y - 188, r: 44, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 108, r: 60, mult: 1.0, crit: false }];
    if (boss.id === 'kronath') return [{ x: boss.x, y: boss.y - 188, r: 44, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 105, r: 56, mult: 1.0, crit: false }];
    return [{ x: boss.x, y: boss.y - 178, r: 42, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 100, r: 54, mult: 1.0, crit: false }];
  }
  const isHeroFrozen = () => (game.chronoSealTimer || 0) > 0 || (game.timeFreezeTimer > 0 && game.activeBossData.id === 'kronath');

  function triggerDash() {
    if (hero.dashCooldown > 0 || hero.dashTimer > 0 || isHeroFrozen() || (game.gravityTimer > 0 && hero.gravityStage === 0)) return;
    let dx = getMoveX(), dy = getMoveY(); if (Math.hypot(dx, dy) < 0.16) { dx = hero.facing; dy = 0; }
    const len = Math.hypot(dx, dy) || 1;
    hero.dashDirX = dx / len; hero.dashDirY = game.gravityTimer > 0 ? Math.max(0, dy / len) : dy / len;
    if (Math.abs(dx) > 0.1) hero.facing = dx > 0 ? 1 : -1;
    hero.dashTimer = 0.22; hero.dashCooldown = 0.54; hero.invuln = Math.max(hero.invuln, 0.28);
    game.speedLinesAlpha = Math.max(game.speedLinesAlpha, 0.45);
    AUDIO.playDash(); spawnParts(hero.x, hero.y - 38, 12, '#c084fc', 240, 3.5, 0.32, 0);
  }
  function triggerChronoHeal() {
    if (hero.chronoCooldown > 0 || isHeroFrozen()) return;
    hero.chronoCooldown = CHRONO_CD; game.chronoHealFxTimer = 1.65; hero.chronoHealTimer = 1.65; game.heroTimePauseTimer = 1.35;
    hero.invuln = Math.max(hero.invuln, 1.25);
    const heal = Math.max(45, Math.round(hero.maxHp * 0.38));
    hero.hp = Math.min(hero.maxHp, hero.hp + heal); hero.aura = Math.min(hero.maxAura, hero.aura + 35);
    hero.auraFlare = 0.9; game.flashAlpha = 0.42; game.flashColor = '#67e8f9'; game.shake = Math.max(game.shake, 10);
    AUDIO.playChronoHeal(); showBanner('CHRONO REWIND', 'TIME PAUSED — WOUNDS REVERSED!', 2.1);
    showHeroLine((DATA.heroLines && DATA.heroLines.chronoHeal) || 'Hourglass... Halt! Rewind my wounds!', 2.4);
    addText(hero.x, hero.y - 84, `+${heal} HP`, '#67e8f9', 26); spawnParts(hero.x, hero.y - 44, 24, '#67e8f9', 280, 4, 0.55, -80);
  }
  /* Crisp Immediate Dive-Smash Hammer, Straight-Down Thunder Pillars, Sword Scaling & Victory */
  function startHammerDive() {
    if ((hero.hammerCooldown || 0) > 0 || (hero.hammerCharges || 0) <= 0 || isHeroFrozen() || hero.hammerPendingStrike) return;
    const full = hero.hammerAwakenLevel >= 2;
    hero.hammerCharges = Math.max(0, hero.hammerCharges - 1); hero.hammerCooldown = HAMMER_CD;
    hero.hammerPendingStrike = true; hero.hammerHoverTimer = 0; hero.hammerDiveTimer = 0.42;
    hero.hammerSmashFxTimer = full ? 1.55 : 0.95;
    hero.invuln = Math.max(hero.invuln, 0.78); hero.auraFlare = full ? 1.0 : 0.65;
    if (hero.y >= GROUND_Y - 76) hero.y = GROUND_Y - 122;
    hero.grounded = false; hero.isFlying = false; hero.vx = 0; hero.vy = 1650;
    if (boss.x !== hero.x) hero.facing = boss.x > hero.x ? 1 : -1;
    game.speedLinesAlpha = Math.max(game.speedLinesAlpha, full ? 0.85 : 0.55);
    spawnParts(hero.x, hero.y - 46, full ? 28 : 14, full ? '#fde047' : '#ff2e5b', 340, 4, 0.45, 80);
    showHeroLine(full ? ((DATA.heroLines && DATA.heroLines.hammerFull) || 'Rise, shadow... Fall beneath my thunder!') : ((DATA.heroLines && DATA.heroLines.hammerHalf) || 'Thunder... Strike!'), 2.2);
  }

  function executeHammerImpact() {
    hero.hammerPendingStrike = false; hero.hammerHoverTimer = 0; hero.hammerDiveTimer = 0;
    hero.attackTimer = 0.30;
    const full = hero.hammerAwakenLevel >= 2, ty = boss.id === 'vaelkor' ? boss.y - 55 : boss.y - 105;
    playThunderHammerSfx(full); AUDIO.playMeteorCrash(); AUDIO.playCrack(0, full ? 1.5 : 1.15);
    if (full) {
      AUDIO.playHeroAwaken();
      setTimeout(() => { if (game.state === 'playing') { AUDIO.playCrack(0, 1.35); AUDIO.playBeamRoar(); } }, 110);
    }
    game.hitStop = full ? 0.095 : 0.065; game.shake = Math.max(game.shake, full ? 28 : 18);
    game.camZoom = Math.max(game.camZoom, full ? 1.05 : 1.025);
    game.flashAlpha = full ? 0.62 : 0.36; game.flashColor = full ? '#ff2e5b' : '#fecaca';
    if (full) game.impactFrameTimer = 0.14;
    floorCracks.push({ x: hero.x, width: full ? 230 : 155, life: 6.5, color: full ? '#fde047' : '#ef4444' });
    floorCracks.push({ x: boss.x, width: full ? 270 : 175, life: 7.0, color: full ? '#ff2e5b' : '#f87171' });
    slashes.push({ x: hero.x, y: GROUND_Y - 6, facing: 1, radius: full ? 205 : 135, type: 3, life: 0.36, maxLife: 0.36, color: full ? '#ff2e5b' : '#ef4444', core: '#fef08a' });
    hazards.push({ kind: 'thunderBolt', x: boss.x, targetY: ty, fullAwaken: full, life: full ? 0.85 : 0.52, maxLife: full ? 0.85 : 0.52, delay: 0, seed: Math.random() * 100 });
    if (full) {
      hazards.push({ kind: 'thunderBolt', x: boss.x - 108, targetY: ty + 18, fullAwaken: true, life: 0.62, maxLife: 0.62, delay: 0.08, seed: Math.random() * 100 + 21 });
      hazards.push({ kind: 'thunderBolt', x: boss.x + 98, targetY: ty - 14, fullAwaken: true, life: 0.62, maxLife: 0.62, delay: 0.16, seed: Math.random() * 100 + 47 });
      hazards.push({ kind: 'thunderBolt', x: boss.x + 12, targetY: ty - 45, fullAwaken: true, life: 0.55, maxLife: 0.55, delay: 0.24, seed: Math.random() * 100 + 73 });
      spawnParts(boss.x, ty, 38, '#fde047', 470, 5.2, 0.88, 290);
      spawnParts(boss.x, ty - 65, 32, '#ff2e5b', 420, 4.6, 0.8, 220);
      spawnParts(hero.x, GROUND_Y - 12, 26, '#fde047', 380, 4.2, 0.6, 360);
    } else {
      spawnParts(boss.x, ty, 18, '#fca5a5', 360, 4.2, 0.58, 260);
      spawnParts(hero.x, GROUND_Y - 10, 14, '#ef4444', 300, 3.6, 0.45, 340);
    }
    showBanner(full ? 'FULL AWAKENING · THUNDER!' : 'THUNDER SMASH!', `-${HAMMER_DMG} DMG · ${hero.hammerCharges} LEFT`, full ? 2.2 : 1.7);
    damageBoss(HAMMER_DMG, boss.x, ty - 24, true, full ? 2.2 : 1.6, true);
  }

  function performSlash() {
    if (hero.attackCooldown > 0 || (game.gravityTimer > 0 && hero.gravityStage === 0) || isHeroFrozen()) return;
    const sw = hero.activeSword; if (sw === 3) return;
    hero.swingId++; hero.swingComboFlip *= -1;
    const ego = hero.egoSwordBonus || 0, mult = getAdapt(boss.id).dmgMult * (hero.form >= 4 ? 1.2 : 1.0);
    if (sw === 1) {
      hero.attackCooldown = 0.30; hero.swingDur = 0.24; hero.swingTimer = 0.24; hero.attackTimer = 0.24; AUDIO.playSlash(1);
      slashes.push({ x: hero.x + hero.facing * 26, y: hero.y - 44, facing: hero.facing, radius: 144, type: 1, flip: hero.swingComboFlip, angle: 0, life: 0.22, maxLife: 0.22, color: ego >= 20 ? '#fde047' : '#ff2e5b', core: '#fff1f2' });
      checkMeleeHits(154, (82 + ego) * mult, 1.05, true, false, true);
    } else if (sw === 2) {
      hero.attackCooldown = 0.17; hero.swingDur = 0.15; hero.swingTimer = 0.15; hero.attackTimer = 0.15; AUDIO.playSlash(3);
      const toX = boss.x - hero.x; if (Math.abs(toX) < 340 && Math.abs(toX) > 45) { hero.facing = toX > 0 ? 1 : -1; hero.vx += hero.facing * 180; }
      hero.afterimages.push({ x: hero.x, y: hero.y, facing: hero.facing, alpha: 0.55, color: '#c084fc' });
      slashes.push({ x: hero.x + hero.facing * 24, y: hero.y - 44, facing: hero.facing, radius: 112, type: 2, flip: hero.swingComboFlip, angle: 0, life: 0.15, maxLife: 0.15, color: '#c084fc', core: '#f5d0fe' });
      checkMeleeHits(118, (44 + ego) * mult, 0.7, true, true, false);
    } else {
      hero.attackCooldown = 0.21; hero.swingDur = 0.17; hero.swingTimer = 0.17; hero.attackTimer = 0.17; AUDIO.playSlash(4);
      slashes.push({ x: hero.x + hero.facing * 28, y: hero.y - 44, facing: hero.facing, radius: 136, type: 4, flip: 1, angle: 0, life: 0.16, maxLife: 0.16, color: '#67e8f9', core: '#fef08a' });
      checkMeleeHits(136, (54 + ego) * mult, 0.85, true, false, false);
    }
  }

  function parryOrb(p) {
    const ty = boss.id === 'vaelkor' ? boss.y - 60 : boss.y - 105, ang = Math.atan2(ty - p.y, boss.x - p.x);
    p.parried = true; p.vx = Math.cos(ang) * 940; p.vy = Math.sin(ang) * 940; p.life = 1.6;
    game.parries++; game.hitStop = 0.07; game.shake = 15; game.flashAlpha = 0.34; game.flashColor = '#e879f9';
    AUDIO.playHit(true, true, hero.activeSword); addText(p.x, p.y - 24, 'PARRIED!', '#f0abfc', 25); spawnParts(p.x, p.y, 20, '#e879f9', 400, 5, 0.42, 0);
  }
  function checkMeleeHits(range, damage, shake, canParry, spawnRift, breaker) {
    const cx = hero.x + hero.facing * (range * 0.42), cy = hero.y - 46;
    if (canParry) projectiles.forEach(p => { if ((p.kind === 'gravityOrb' || p.kind === 'darkOrb' || p.kind === 'plagueWisp') && !p.parried && dist(cx, cy, p.x, p.y) < range * 0.72 + p.radius) parryOrb(p); });
    if (boss.alpha !== undefined && boss.alpha < 0.5) return;
    for (const t of getBossHitTargets()) {
      if (dist(cx, cy, t.x, t.y) <= range * 0.62 + t.r && !boss.lastSwingHitIds.has(hero.swingId)) {
        boss.lastSwingHitIds.add(hero.swingId); let dm = damage * t.mult;
        if (breaker && boss.id === 'karnok' && !game.phase2) { boss.armorBreakTimer = 3.5; dm *= 1.25; }
        if (boss.armorBreakTimer > 0) dm *= 1.18; if (boss.state === 'stunned') dm *= 1.3;
        damageBoss(Math.round(dm), t.x, t.y, t.crit, shake);
        if (spawnRift && boss.state !== 'dying' && boss.pattern !== 'chronoSeal' && boss.pattern !== 'chronoHeal') {
          hazards.push({ kind: 'riftCut', x: t.x + (Math.random() - 0.5) * 36, y: t.y + (Math.random() - 0.5) * 36, angle: (Math.random() - 0.5) * 1.6, timer: 0.14, damage: 20 });
        }
        break;
      }
    }
  }
  function damageBoss(dmg, hx, hy, crit, shake, isThunder = false) {
    if (boss.state === 'dying' || game.state !== 'playing' || boss.pattern === 'chronoSeal' || boss.pattern === 'chronoHeal') return;
    boss.hp = Math.max(0, boss.hp - dmg); boss.hitFlash = isThunder ? 0.22 : 0.12;
    game.totalDamage += dmg; game.combo++; game.comboTimer = 2.6; if (game.combo > game.maxCombo) game.maxCombo = game.combo;
    game.hitStop = Math.max(game.hitStop, crit ? 0.056 : 0.04); game.shake = Math.max(game.shake, 7.5 * shake);
    AUDIO.playHit(crit || shake >= 1.0, false, hero.activeSword);
    addText(hx, hy - 20, isThunder ? `${dmg}!!` : (crit ? `${dmg}!` : `${dmg}`), isThunder ? '#fde047' : (crit ? '#fde047' : '#fff'), isThunder ? 34 : (crit ? 27 : 21));
    spawnParts(hx, hy, crit ? 14 : 9, isThunder ? '#fde047' : (crit ? '#fbbf24' : '#ff2e5b'), 310, 4, 0.38, 150);
    AI.checkThresholds(aiEnv); if (boss.hp <= 0) triggerVictory(); else AI.onBossHit(aiEnv, dmg);
  }
  function damageHero(amount, knockX = -300) {
    if (hero.invuln > 0 || game.state !== 'playing' || boss.state === 'dying' || game.chronoSealTimer > 0) return;
    hero.hp = Math.max(0, hero.hp - amount); hero.invuln = 0.72; hero.hitFlash = 0.45; hero.vx = knockX; hero.vy = Math.min(hero.vy, -165);
    hero.isCharging = false; hero.chargeTime = 0; ui.btnAtk.classList.remove('charging');
    game.shake = Math.max(game.shake, 13); game.flashAlpha = 0.32; game.flashColor = '#be123c';
    AUDIO.playHeroDamage(); addText(hero.x, hero.y - 72, `-${amount}`, '#fb7185', 24); spawnParts(hero.x, hero.y - 40, 14, '#fb7185', 280, 4, 0.42, 180);
    if (hero.hp <= 0) triggerDefeat();
  }
  function triggerVictory() {
    boss.state = 'dying';
    const keepBolts = hazards.filter(h => h && h.kind === 'thunderBolt');
    hazards.length = 0; keepBolts.forEach(b => hazards.push(b)); projectiles.length = 0;
    game.gravityTimer = 0; game.gravityStrict = false; game.timeFreezeTimer = 0; game.chronoSealTimer = 0; game.chronoSealMax = 0;
    game.chronoHealFxTimer = 0; hero.chronoHealTimer = 0; game.bossHealFxTimer = 0; game.heroTimePauseTimer = 0;
    game.hitStop = 0.12; game.shake = 24; game.camZoom = 1.05; game.flashAlpha = 0.75; game.flashColor = '#fff';
    AUDIO.playCrack(0, 1.2); spawnParts(boss.x, boss.y - (boss.id === 'vaelkor' ? 20 : 100), 65, '#ff2e5b', 540, 6, 1.1, 70);
    save.clearedGate = Math.max(save.clearedGate, game.activeBossData.gate); persistSave();
    bossSay('defeated', 4.6); if (victoryTimer) clearTimeout(victoryTimer);
    victoryTimer = setTimeout(() => { victoryTimer = null; if (game.state === 'playing') showEndScreen(); }, 2500);
  }
  function triggerDefeat() {
    if (victoryTimer) { clearTimeout(victoryTimer); victoryTimer = null; }
    game.state = 'blackout'; save.retries[boss.id] = (Number(save.retries[boss.id]) || 0) + 1; persistSave(); hideAllScreens(); syncHudDisplay();
    [ui.boSpk, ui.boLine, ui.boLaugh, ui.boActs].forEach(el => el.classList.remove('visible'));
    ui.boSpk.textContent = `${game.activeBossData.name} — ${game.activeBossData.title}`; ui.boLine.textContent = ''; ui.blackout.classList.remove('hidden');
    AUDIO.playBlackoutVictory(game.activeBossData, {
      onLine: (_b, txt) => { ui.boLine.textContent = `"${txt}"`; ui.boSpk.classList.add('visible'); ui.boLine.classList.add('visible'); },
      onLaugh: () => ui.boLaugh.classList.add('visible'), onComplete: () => ui.boActs.classList.add('visible')
    });
  }
  function showEndScreen() {
    game.state = 'victory'; hideAllScreens(); syncHudDisplay();
    const mins = Math.floor(game.battleTime / 60), secs = String(Math.floor(game.battleTime % 60)).padStart(2, '0');
    $('statTime').textContent = `${mins}:${secs}`; $('statCombo').textContent = game.maxCombo; $('statParry').textContent = game.parries; $('statDmg').textContent = game.totalDamage;
    const g = game.activeBossData.gate, isFinal = g >= 6;
    $('endKicker').textContent = isFinal ? 'THE PASSAGE IS BROKEN' : `GATE ${g} SHATTERED`;
    $('endTitle').textContent = isFinal ? 'SUPREME VICTORY' : 'VICTORY';
    $('endSub').textContent = isFinal ? 'VAELKOR FALLS — 100% POTENTIAL MASTERED' : `${game.activeBossData.name} DEFEATED`;
    ui.egoNote.textContent = isFinal ? 'All 6 Devils conquered!' : (g === 1 ? 'Gate 2 + RIFT TWIN BLADE unlocked!' : (g === 3 ? 'Gate 4 + THUNDER HAMMER (4 Uses · Half Awakened) unlocked!' : (g === 4 ? 'Gate 5 + CHRONO RAPIER (15s Heal/Pause) unlocked!' : (g === 5 ? 'Gate 6 + THUNDER HAMMER FULL AWAKENING (10 Uses) unlocked!' : `Gate ${g + 1} unlocked!`))));
    ui.nextGateBtn.classList.toggle('hidden', isFinal); ui.end.classList.remove('hidden');
  }
  const aiEnv = { game, hero, boss, AUDIO, GROUND_Y, floorCracks, hazards, projectiles, clamp, lerp, dist, spawnParts, showBanner, bossSay, addText, damageHero };
  /* Crash-Proof Hazard Loop (Classic + 6 V6 Brutal Attacks) */
  function updateHazards(dt, bossPaused) {
    for (let i = hazards.length - 1; i >= 0; i--) {
      if (i >= hazards.length) continue;
      const h = hazards[i]; if (!h) { hazards.splice(i, 1); continue; }
      if (boss.state === 'dying' && h.kind !== 'thunderBolt') continue;
      if (bossPaused && h.kind !== 'riftCut' && h.kind !== 'thunderBolt') continue;
      if (h.kind === 'thunderBolt') {
        if ((h.delay || 0) > 0) { h.delay -= dt; continue; }
        if (!h.sparked && h.fullAwaken) {
          h.sparked = true;
          spawnParts(h.x, h.targetY || GROUND_Y - 80, 18, '#fde047', 430, 4.5, 0.72, 320);
          spawnParts(h.x, (h.targetY || GROUND_Y - 80) - 35, 14, '#ff2e5b', 350, 4, 0.65, 240);
        }
        if (h.fullAwaken && Math.random() < 0.6) spawnParts(h.x + (Math.random() - 0.5) * 90, 40 + Math.random() * 200, 1, Math.random() < 0.5 ? '#fde047' : '#ff2e5b', 180, 3.6, 0.45, 520);
        if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'sweepTelegraph' || h.kind === 'slamColumn') {
        if ((h.timer -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'shockwave') {
        h.x += h.vx * dt; h.life -= dt;
        if (!h.hit && Math.abs(hero.x - h.x) < (h.w || 46) * 0.68 && hero.y > GROUND_Y - (h.h || 66)) { h.hit = true; damageHero(16, h.vx > 0 ? 300 : -300); }
        if (game.state !== 'playing') break;
        if (h.life <= 0 || h.x < -80 || h.x > ARENA_W + 80) hazards.splice(i, 1);
      } else if (h.kind === 'debrisColumn') {
        if (!h.falling) { if ((h.telegraph -= dt) <= 0) { h.falling = true; h.vy = 1180; } }
        else {
          h.y += h.vy * dt;
          if (!h.hit && Math.abs(hero.x - h.x) < h.width * 0.55 && Math.abs((hero.y - 36) - h.y) < 58) {
            h.hit = true; damageHero(17, hero.x < h.x ? -260 : 260);
            if (game.gravityTimer > 0 && hero.gravityStage === 0) { hero.gravityProgress = Math.max(0, hero.gravityProgress - 0.25); addText(hero.x, hero.y - 96, 'CRUSHED!', '#c084fc', 20); }
          }
          if (game.state !== 'playing') break;
          if (h.y >= GROUND_Y - 10) { AUDIO.playCrack(0, 0.85); spawnParts(h.x, GROUND_Y - 6, 14, '#9333ea', 280, 4, 0.4, 340); hazards.splice(i, 1); }
        }
      } else if (h.kind === 'boulder') {
        h.life -= dt;
        if ((h.hover -= dt) > 0) h.y += Math.sin(game.time * 14) * 0.35;
        else {
          if (!h.launched) { h.launched = true; const a = Math.atan2((hero.y - 40) - h.y, hero.x - h.x); h.vx = Math.cos(a) * 760; h.vy = Math.sin(a) * 760; AUDIO.playDash(); }
          h.x += h.vx * dt; h.y += h.vy * dt;
          if (!h.hit && dist(hero.x, hero.y - 38, h.x, h.y) < h.radius + 20) { h.hit = true; damageHero(17, h.vx > 0 ? 320 : -320); if (i < hazards.length && hazards[i] === h) hazards.splice(i, 1); continue; }
          if (h.y >= GROUND_Y - 10) { AUDIO.playCrack(0, 0.85); spawnParts(h.x, GROUND_Y - 6, 12, '#c084fc', 260, 4, 0.38, 300); hazards.splice(i, 1); continue; }
        }
        if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'chainHook') {
        h.hx += h.vx * dt; h.hy += h.vy * dt;
        if (!h.returning) {
          if (!h.hit && dist(hero.x, hero.y - 40, h.hx, h.hy) < 28) { h.hit = true; hero.x = lerp(hero.x, boss.x + boss.facing * 120, 0.45); damageHero(16, 0); h.returning = true; }
          if ((h.timer -= dt) <= 0) h.returning = true;
        } else {
          const a = Math.atan2(h.sy - h.hy, h.sx - h.hx); h.vx = Math.cos(a) * 1050; h.vy = Math.sin(a) * 1050;
          if (dist(h.sx, h.sy, h.hx, h.hy) < 38) hazards.splice(i, 1);
        }
      } else if (h.kind === 'cursePool') {
        h.life -= dt; h.tick -= dt;
        if (Math.abs(hero.x - h.x) < h.radius && hero.y > GROUND_Y - 26) {
          hero.aura = Math.max(0, hero.aura - 14 * dt);
          if (h.tick <= 0) { h.tick = 0.9; damageHero(7, 0); }
        }
        if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'timeCut') {
        if (!h.ready && (h.timer -= dt) <= 0) { h.ready = true; AUDIO.playSlash(4); game.shake = Math.max(game.shake, 10); }
        if (h.ready && !h.hit && distToSeg(hero.x, hero.y - 38, h.x - Math.cos(h.angle) * 95, h.y - Math.sin(h.angle) * 95, h.x + Math.cos(h.angle) * 95, h.y + Math.sin(h.angle) * 95) < 24) { h.hit = true; damageHero(16, hero.x > boss.x ? 260 : -260); }
        if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'auraBurst') {
        h.r = lerp(h.r, h.maxR, clamp(dt * 12, 0, 1)); if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'vortex') {
        const dx = h.x - hero.x, dy = h.y - (hero.y - 38), d = Math.hypot(dx, dy) || 1;
        if (d < h.r * 1.9 && !isHeroFrozen()) { hero.vx += (dx / d) * (h.pull || 240) * dt; hero.vy += (dy / d) * (h.pull || 240) * dt * 0.4; }
        h.dmgTick = (h.dmgTick || 0) - dt;
        if (d < 64 && h.dmgTick <= 0) { h.dmgTick = 0.72; damageHero(12, dx < 0 ? 220 : -220); }
        if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'meteor') {
        h.x += h.vx * dt; h.y += h.vy * dt; h.life -= dt;
        if (!h.hit && dist(hero.x, hero.y - 38, h.x, h.y) < 42) { h.hit = true; damageHero(18, h.vx > 0 ? 320 : -320); hazards.splice(i, 1); continue; }
        if (h.y >= GROUND_Y - 12) { AUDIO.playMeteorCrash(); floorCracks.push({ x: h.x, width: 115, life: 5.0 }); spawnParts(h.x, GROUND_Y - 6, 18, '#ff2e5b', 340, 4.5, 0.48, 320); hazards.splice(i, 1); continue; }
        if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'annihilationBeam') {
        if (!h.firing) { if ((h.telegraph -= dt) <= 0) { h.firing = true; AUDIO.playBeamRoar(); game.shake = Math.max(game.shake, 18); } }
        else { h.tick -= dt; if (Math.abs(hero.x - h.x) < h.width * 0.46 && h.tick <= 0) { h.tick = 0.25; damageHero(16, hero.x < h.x ? -280 : 280); } }
        if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'riftCut') {
        if ((h.timer -= dt) <= 0) {
          hazards.splice(i, 1);
          slashes.push({ x: h.x, y: h.y, angle: h.angle || 0, facing: 1, flip: 1, radius: 48, type: 99, life: 0.14, maxLife: 0.14, color: '#c084fc', core: '#f5d0fe' });
          spawnParts(h.x, h.y, 7, '#c084fc', 220, 3, 0.28, 60);
          damageBoss(h.damage || 20, h.x, h.y, false, 0.55);
          if (game.state !== 'playing' || boss.state === 'dying' || boss.pattern === 'chronoSeal') break;
        }
      } else if (h.kind === 'skySpear') {
        if (!h.launched) { if ((h.telegraph -= dt) <= 0) { h.launched = true; if (AUDIO.playSkySpear) AUDIO.playSkySpear(); } }
        else {
          h.x += h.vx * dt; h.y += h.vy * dt;
          if (!h.hit && dist(hero.x, hero.y - 38, h.x, h.y) < (h.radius || 22) + 20) { h.hit = true; damageHero(18, h.vx > 0 ? 320 : -320); }
          if (h.y >= GROUND_Y - 6 && !h.impacted) { h.impacted = true; h.y = GROUND_Y - 6; h.vx = 0; h.vy = 0; game.shake = Math.max(game.shake, 11); AUDIO.playCrack(0, 0.72); floorCracks.push({ x: h.x, width: 90, life: 4.5 }); spawnParts(h.x, GROUND_Y - 6, 16, '#ff2e5b', 310, 4, 0.45, 320); h.life = Math.min(h.life, 0.28); }
        }
        if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'soulChain') {
        if (!h.firing) { if ((h.telegraph -= dt) <= 0) { h.firing = true; game.shake = Math.max(game.shake, 12); AUDIO.playCrack(0, 0.85); spawnParts((h.x1 + h.x2) * 0.5, (h.y1 + h.y2) * 0.5, 14, '#fde047', 300, 3.8, 0.35, 120); } }
        else if (!h.hit && distToSeg(hero.x, hero.y - 38, h.x1, h.y1, h.x2, h.y2) < (h.width || 20) * 0.65 + 16) { h.hit = true; damageHero(17, hero.x > boss.x ? 280 : -280); }
        if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'eclipseSlash') {
        h.x += h.vx * dt; h.y += h.vy * dt;
        if (!h.hit && dist(hero.x, hero.y - 40, h.x, h.y) < (h.cross ? 88 : 68)) { h.hit = true; damageHero(19, h.vx > 0 ? 360 : -360); }
        if ((h.life -= dt) <= 0 || h.x < -220 || h.x > ARENA_W + 220) hazards.splice(i, 1);
      } else if (h.kind === 'abyssRoot') {
        if (!h.erupting) { if ((h.telegraph -= dt) <= 0) { h.erupting = true; if (AUDIO.playRootEruption) AUDIO.playRootEruption(); game.shake = Math.max(game.shake, 14); floorCracks.push({ x: h.x, width: 110, life: 5.5 }); spawnParts(h.x, GROUND_Y - 8, 18, '#ff2e5b', 340, 4.5, 0.52, 260); } }
        else { h.height = Math.min(h.maxH || 360, (h.height || 0) + 1950 * dt); if (!h.hit && Math.abs(hero.x - h.x) < (h.width || 54) * 0.52 + 12 && hero.y > GROUND_Y - h.height) { h.hit = true; damageHero(21, hero.x < h.x ? -320 : 320); hero.vy = Math.min(hero.vy, -360); } }
        if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'realityCrack') {
        if (!h.triggered) { if ((h.telegraph -= dt) <= 0) { h.triggered = true; game.impactFrameTimer = Math.max(game.impactFrameTimer, 0.08); game.shake = Math.max(game.shake, 16); game.flashAlpha = Math.max(game.flashAlpha, 0.34); game.flashColor = '#f0abfc'; AUDIO.playCrack(0, 1.15); spawnParts(h.x, h.y, 18, '#c084fc', 380, 4.2, 0.45, 40); } }
        else { const hw = (h.len || 310) * 0.5, cx = Math.cos(h.angle || 0) * hw, cy = Math.sin(h.angle || 0) * hw; if (!h.hit && distToSeg(hero.x, hero.y - 38, h.x - cx, h.y - cy, h.x + cx, h.y + cy) < 42) { h.hit = true; damageHero(20, hero.x < h.x ? -340 : 340); } }
        if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'supernova') {
        if (!h.exploded) {
          const dx = h.x - hero.x, dy = h.y - (hero.y - 38), d = Math.hypot(dx, dy) || 1;
          if (d < 460 && !isHeroFrozen()) { const pullF = (h.pull || 285) * (1 - d / 560); hero.vx += (dx / d) * pullF * dt; hero.vy += (dy / d) * pullF * dt * 0.5; }
          if ((h.charge -= dt) <= 0) { h.exploded = true; h.life = 0.72; game.impactFrameTimer = 0.16; game.camZoom = Math.max(game.camZoom, 1.055); game.shake = Math.max(game.shake, 26); game.flashAlpha = 0.58; game.flashColor = '#fde047'; AUDIO.playCrack(0, 1.35); spawnParts(h.x, h.y, 44, '#ff2e5b', 540, 5.5, 0.78, 120); spawnParts(h.x, h.y, 28, '#fde047', 460, 4.5, 0.65, 90); }
        } else if (!h.hit && dist(hero.x, hero.y - 38, h.x, h.y) < (h.maxR || 365) * 0.85) { h.hit = true; damageHero(24, hero.x < h.x ? -460 : 460); }
        if ((h.life -= dt) <= 0) hazards.splice(i, 1);
      }
      if (game.state !== 'playing') break;
    }
  }
  /* Update (Restored Scarf Physics + Exact ChronoSealMax), HUD, Render & Events */
  function update(rawDt) {
    const dt = Math.min(rawDt, 0.04); game.time += dt;
    const frozen = game.state === 'playing' && isHeroFrozen(), bossPaused = game.state === 'playing' && game.heroTimePauseTimer > 0;
    if (!frozen && !bossPaused) {
      for (const e of ambientEmbers) {
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.y < -10) { e.y = ARENA_H + 10; e.x = Math.random() * ARENA_W; }
        if (e.x < -10) e.x = ARENA_W + 10;
      }
    }
    if (game.state !== 'playing') return;
    if (game.subtitleTimer > 0 && (game.subtitleTimer -= dt) <= 0) ui.subBanner.classList.remove('visible');
    if (game.eventBannerTimer > 0 && (game.eventBannerTimer -= dt) <= 0) ui.evBanner.classList.remove('visible');
    ['shake', 'flashAlpha', 'speedLinesAlpha'].forEach(k => { if (game[k] > 0) game[k] = Math.max(0, game[k] - (k === 'shake' ? 42 : 1.9) * dt); });
    game.camZoom = lerp(game.camZoom, 1, clamp(dt * 4.5, 0, 1));
    ['impactFrameTimer', 'chronoHealFxTimer', 'bossHealFxTimer', 'heroTimePauseTimer'].forEach(k => { if (game[k] > 0) game[k] = Math.max(0, game[k] - dt); });
    hero.chronoHealTimer = game.chronoHealFxTimer;
    if (hero.auraFlare > 0) hero.auraFlare = Math.max(0, hero.auraFlare - dt * 0.6);
    ['chronoCooldown', 'hammerCooldown', 'hammerSmashFxTimer', 'hitFlash'].forEach(k => { if (hero[k] > 0) hero[k] = Math.max(0, hero[k] - dt); });
    if (game.chronoSealTimer > 0 && boss.pattern !== 'chronoHeal') game.chronoSealTimer = Math.max(0, game.chronoSealTimer - dt);
    if (game.chronoSealTimer > 0) {
      if (boss.pattern === 'chronoHeal' && boss.patternData && boss.patternData.healDur) game.chronoSealMax = boss.patternData.healDur;
      else if (!game.chronoSealMax || game.chronoSealTimer > game.chronoSealMax) game.chronoSealMax = Math.max(game.chronoSealMax || 0, game.chronoSealTimer);
    } else game.chronoSealMax = 0;
    if (game.hitStop > 0) { game.hitStop -= dt; return; }
    game.battleTime += dt;
    if (game.gravityTimer > 0) game.gravityTimer = (game.gravityStrict && hero.gravityStage === 0) ? Math.max(0.25, game.gravityTimer - dt) : Math.max(0, game.gravityTimer - dt);
    if (game.curseWorldTimer > 0) game.curseWorldTimer = Math.max(0, game.curseWorldTimer - dt);
    if (game.timeFreezeTimer > 0) game.timeFreezeTimer = Math.max(0, game.timeFreezeTimer - dt);
    if (game.comboTimer > 0 && (game.comboTimer -= dt) <= 0) game.combo = 0;
    ['invuln', 'dashCooldown', 'attackCooldown', 'swingTimer', 'attackTimer', 'bookFlipTimer'].forEach(k => { if (hero[k] > 0) hero[k] -= dt; });
    const moveX = getMoveX(), moveY = getMoveY(), flyHeld = moveY < -0.25, downHeld = moveY > 0.35, gravLock = game.gravityTimer > 0, curseSlow = game.curseWorldTimer > 0 ? 0.78 : 1;
    ui.joyBase.classList.toggle('struggle', gravLock && hero.gravityStage === 0 && !frozen);
    if (gravLock && hero.gravityStage === 0 && !frozen && Math.abs(joy.y) < 0.25) setJoyLabel('HOLD ▲');
    if (frozen) { hero.vx = 0; hero.vy = 0; hero.isCharging = false; hero.chargeTime = 0; ui.btnAtk.classList.remove('charging'); }
    else if (hero.hammerPendingStrike) { hero.hammerDiveTimer -= dt; hero.vx = 0; hero.vy = 1650; }
    else if (gravLock && hero.gravityStage === 0) {
      hero.isFlying = false; hero.vx = lerp(hero.vx, 0, clamp(dt * 14, 0, 1)); hero.vy += 2600 * dt; hero.struggling = moveY < -0.35 && hero.grounded;
      if (hero.struggling) {
        hero.gravityProgress = clamp(hero.gravityProgress + getAdapt(boss.id).gravRate * dt, 0, 1);
        if (Math.random() < 0.3) { AUDIO.playStrugglePulse(hero.gravityProgress); spawnParts(hero.x, GROUND_Y - 6, 3, '#ff2e5b', 180, 3.5, 0.25, 160); }
        if (hero.gravityProgress >= 1) {
          hero.gravityStage = 1; hero.struggling = false; game.gravityStrict = false; game.gravityTimer = Math.min(game.gravityTimer, 2.2);
          hero.auraFlare = 1.0; game.shake = 18; AUDIO.playHeroAwaken(); floorCracks.push({ x: hero.x, width: 170, life: 6 });
          if (boss.id === 'vaelkor' && game.phase2 && hero.form < 4) { hero.form = 4; hero.aura = hero.maxAura; game.impactFrameTimer = 0.28; showBanner('100% POTENTIAL AWAKENED', 'BLACK SHADOW WINGS UNLEASHED!', 3.2); bossSay('heroAwaken', 4.0); }
          else showBanner('GRAVITY BROKEN!', 'STAND & STRIKE THROUGH THE PRESSURE!', 2.0);
        }
      } else hero.gravityProgress = Math.max(0, hero.gravityProgress - 0.26 * dt);
    } else if (hero.dashTimer > 0) {
      hero.dashTimer -= dt; hero.vx = hero.dashDirX * 920; hero.vy = hero.dashDirY * 820;
      if (Math.random() < 0.7) hero.afterimages.push({ x: hero.x, y: hero.y, facing: hero.facing, alpha: 0.45, color: '#ff2e5b' });
    } else {
      const spd = (gravLock ? 335 : (hero.grounded ? 435 : 480)) * curseSlow; hero.vx = lerp(hero.vx, moveX * spd, clamp(dt * 15, 0, 1));
      if (Math.abs(moveX) > 0.12 && !hero.isCharging) hero.facing = moveX > 0 ? 1 : -1;
      const canForceFly = !gravLock || (hero.gravityStage >= 1 && hero.form >= 4), lift = clamp(-moveY, 0.35, 1);
      if (hero.grounded) { hero.aura = Math.min(hero.maxAura, hero.aura + (game.curseWorldTimer > 0 ? 22 : 46) * dt); if (flyHeld && canForceFly) { hero.vy = gravLock ? -420 : -560 * Math.max(0.75, lift); hero.grounded = false; hero.isFlying = true; } }
      else if (flyHeld && hero.aura > 0 && canForceFly) { hero.isFlying = true; hero.aura = Math.max(0, hero.aura - (gravLock ? 26 : 20) * dt); hero.vy = lerp(hero.vy, (gravLock ? -190 : -285) * Math.max(0.65, lift), clamp(dt * 11, 0, 1)); }
      else { hero.isFlying = false; hero.aura = Math.min(hero.maxAura, hero.aura + 10 * dt); hero.vy = downHeld ? Math.max(hero.vy, 640 * Math.max(0.75, moveY)) : hero.vy + (gravLock ? 1480 : 1260) * dt; }
    }
    if (!frozen) {
      const maxHeroX = boss.id === 'vaelkor' ? 1020 : 1225; hero.x = clamp(hero.x + hero.vx * dt, 45, maxHeroX); hero.y += hero.vy * dt;
      if (hero.y >= GROUND_Y) { hero.y = GROUND_Y; hero.vy = 0; hero.grounded = true; hero.isFlying = false; } else hero.grounded = false;
      if (hero.y < 95) { hero.y = 95; if (hero.vy < 0) hero.vy = 0; }
      if (hero.hammerPendingStrike && (hero.y >= GROUND_Y || hero.hammerDiveTimer <= 0)) executeHammerImpact();
      prevAttackHeld = attackHeld; attackHeld = isAtk();
      if (hero.activeSword === 3) {
        if (!hero.hammerPendingStrike && hero.hammerCharges > 0 && hero.hammerCooldown <= 0 && !(gravLock && hero.gravityStage === 0)) {
          if (attackHeld) { if (!hero.isCharging) { hero.isCharging = true; hero.chargeTime = 0; } hero.chargeTime += dt; ui.btnAtk.classList.add('charging'); hero.vy = Math.min(hero.vy, -145); if (hero.grounded) { hero.grounded = false; hero.y -= 4; } if (hero.chargeTime >= 0.38) { hero.isCharging = false; hero.chargeTime = 0; ui.btnAtk.classList.remove('charging'); startHammerDive(); } }
          else if (prevAttackHeld && hero.isCharging) { hero.isCharging = false; hero.chargeTime = 0; ui.btnAtk.classList.remove('charging'); addText(hero.x, hero.y - 84, 'HOLD!', '#f87171', 18); }
        } else { ui.btnAtk.classList.remove('charging'); hero.isCharging = false; hero.chargeTime = 0; if (attackHeld && !prevAttackHeld && !hero.hammerPendingStrike) addText(hero.x, hero.y - 84, hero.hammerCharges <= 0 ? '0 LEFT' : `CD ${Math.ceil(hero.hammerCooldown)}S`, '#94a3b8', 18); }
      } else if (hero.activeSword === 4) {
        if (hero.chronoCooldown <= 0) {
          if (attackHeld) { if (!hero.isCharging) { hero.isCharging = true; hero.chargeTime = 0; } hero.chargeTime += dt; ui.btnAtk.classList.add('charging'); if (hero.chargeTime >= 0.45) { hero.isCharging = false; hero.chargeTime = 0; ui.btnAtk.classList.remove('charging'); triggerChronoHeal(); } }
          else if (prevAttackHeld && hero.isCharging) { hero.isCharging = false; hero.chargeTime = 0; ui.btnAtk.classList.remove('charging'); performSlash(); }
        } else { ui.btnAtk.classList.remove('charging'); hero.isCharging = false; hero.chargeTime = 0; if (attackHeld && !prevAttackHeld) performSlash(); }
      } else { ui.btnAtk.classList.remove('charging'); hero.isCharging = false; hero.chargeTime = 0; if (attackHeld && (!prevAttackHeld || hero.activeSword === 2)) performSlash(); }
      hero.bookX = lerp(hero.bookX, hero.x - hero.facing * 38, clamp(dt * 10, 0, 1)); hero.bookY = lerp(hero.bookY, hero.y - 54 + Math.sin(game.time * 3.8) * 6, clamp(dt * 10, 0, 1));
      hero.scarf[0].x = hero.x - hero.facing * 6; hero.scarf[0].y = hero.y - 50;
      for (let i = 1; i < hero.scarf.length; i++) {
        const prev = hero.scarf[i - 1], cur = hero.scarf[i];
        cur.x -= hero.facing * 45 * dt; cur.y += Math.sin(game.time * 10 + i) * 18 * dt;
        const dx = cur.x - prev.x, dy = cur.y - prev.y, d = Math.hypot(dx, dy) || 1;
        if (d > 8.5) { cur.x = prev.x + (dx / d) * 8.5; cur.y = prev.y + (dy / d) * 8.5; }
      }
      for (let i = hero.afterimages.length - 1; i >= 0; i--) if ((hero.afterimages[i].alpha -= dt * 2.2) <= 0) hero.afterimages.splice(i, 1);
    }
    if (!bossPaused) { AI.update(dt, aiEnv); boss.phase2 = game.phase2; }
    for (let i = projectiles.length - 1; i >= 0; i--) {
      if (i >= projectiles.length) continue; const p = projectiles[i]; if (!p) { projectiles.splice(i, 1); continue; }
      if ((frozen || bossPaused) && p.kind !== 'forceWave') continue;
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (!p.parried) {
        if ((p.homingTime || 0) > 0) { p.homingTime -= dt; const a = Math.atan2((hero.y - 40) - p.y, hero.x - p.x), sp = Math.hypot(p.vx, p.vy); p.vx = lerp(p.vx, Math.cos(a) * sp, dt * 1.9); p.vy = lerp(p.vy, Math.sin(a) * sp, dt * 1.9); }
        if (dist(hero.x, hero.y - 38, p.x, p.y) < p.radius + 18) { damageHero(p.dmg || 16, p.vx > 0 ? 310 : -310); if (game.state !== 'playing') break; projectiles.splice(i, 1); continue; }
      } else {
        const ty = boss.id === 'vaelkor' ? boss.y - 45 : boss.y - 105;
        if (dist(p.x, p.y, boss.x, ty) < (boss.id === 'vaelkor' ? 120 : 88)) {
          projectiles.splice(i, 1); damageBoss(195, p.x, p.y, true, 1.8);
          if (game.state !== 'playing' || boss.state === 'dying' || boss.pattern === 'chronoSeal') break; continue;
        }
      }
      if (p.life <= 0 || p.x < -150 || p.x > ARENA_W + 150 || p.y < -150 || p.y > ARENA_H + 100) projectiles.splice(i, 1);
    }
    updateHazards(dt, bossPaused);
    for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt; if ((p.life -= dt) <= 0) particles.splice(i, 1); }
    for (let i = slashes.length - 1; i >= 0; i--) if ((slashes[i].life -= dt) <= 0) slashes.splice(i, 1);
    for (let i = floatTexts.length - 1; i >= 0; i--) { floatTexts[i].y += (floatTexts[i].vy || -78) * dt; if ((floatTexts[i].life -= dt) <= 0) floatTexts.splice(i, 1); }
    for (let i = floorCracks.length - 1; i >= 0; i--) if ((floorCracks[i].life -= dt) <= 0) floorCracks.splice(i, 1);
  }

  function updateHud() {
    if (game.state !== 'playing') return;
    ui.hpFill.style.width = `${clamp((hero.hp / hero.maxHp) * 100, 0, 100)}%`;
    ui.auraFill.style.width = `${clamp((hero.aura / hero.maxAura) * 100, 0, 100)}%`;
    const pct = clamp((boss.hp / boss.maxHp) * 100, 0, 100);
    ui.bossFill.style.width = `${pct}%`; ui.bossTrail.style.width = `${clamp((boss.displayHpTrail / boss.maxHp) * 100, 0, 100)}%`;
    ui.bossPct.textContent = `${Math.ceil(pct)}%`;
    let tag = game.phase2 ? 'PHASE II' : 'PHASE I';
    if (boss.id === 'vaelkor') tag = (boss.pattern === 'chronoSeal' || boss.pattern === 'chronoHeal') ? `CHRONO SEAL ${boss.chronoStage || 1}/3` : ((boss.chronoStage || 0) >= 3 ? 'FINAL FORM' : ((boss.chronoStage || 0) === 2 ? 'WRATH FORM' : ((boss.chronoStage || 0) === 1 ? 'SEAL I · P2' : tag)));
    else if (boss.id === 'kronath' && boss.pattern === 'kronathHeal') tag = 'REWINDING';
    else if (boss.id === 'dravos') tag = boss.powerLevel >= 2 ? '100% VESSEL' : (boss.powerLevel === 1 ? '80% HALF-WING' : '20% HUMAN');
    ui.bossTag.textContent = tag;
    if (hero.unlockedSwords[3]) {
      ui.pills[3].classList.toggle('cooldown', hero.hammerCooldown > 0 || hero.hammerCharges <= 0);
      ui.hammerBadge.textContent = hero.hammerCooldown > 0 ? `${Math.ceil(hero.hammerCooldown)}s` : `${hero.hammerCharges}x`;
    }
    if (hero.unlockedSwords[4]) {
      ui.pills[4].classList.toggle('cooldown', hero.chronoCooldown > 0);
      ui.cdBadge.textContent = hero.chronoCooldown > 0 ? `${Math.ceil(hero.chronoCooldown)}s` : '';
    }
    const ego = hero.egoSwordBonus || 0;
    const sub = hero.activeSword === 3 ? (hero.hammerCharges > 0 ? (hero.hammerCooldown > 0 ? `CD:${Math.ceil(hero.hammerCooldown)}S` : `HOLD:${hero.hammerCharges}X`) : 'EMPTY') : (hero.activeSword === 4 ? (hero.chronoCooldown > 0 ? 'SLASH' : 'HOLD HEAL') : (hero.activeSword === 2 ? (ego ? `RFT +${ego}` : 'RIFT') : (ego ? `BRK +${ego}` : 'BREAKER')));
    if (lastAtkSub !== sub) { lastAtkSub = sub; ui.atkSub.textContent = sub; }
    let pill = '';
    if (game.chronoSealTimer > 0) pill = `CHRONO SEAL · ${Math.ceil(game.chronoSealTimer)}S`;
    else if (game.timeFreezeTimer > 0) pill = 'TIME ZERO';
    else if (game.gravityTimer > 0 && hero.gravityStage === 0) pill = 'GRAVITY LOCK — HOLD ▲';
    else if (game.curseWorldTimer > 0) pill = 'DECAY DOMAIN';
    else if (ego > 0) pill = `EGO SURGE · SWORD +${ego}`;
    ui.statusPill.classList.toggle('visible', !!pill); if (pill) ui.statusPill.textContent = pill;
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#040107'; ctx.fillRect(0, 0, cssW, cssH);
    const sx = game.shake > 0.2 ? (Math.random() - 0.5) * game.shake * 1.4 : 0;
    const sy = game.shake > 0.2 ? (Math.random() - 0.5) * game.shake * 1.4 : 0;
    const z = game.camZoom || 1, isTitle = game.state === 'title';
    const theme = RBOSS.getTheme(isTitle ? 'vaelkor' : game.activeBossData.id);
    const cam = isTitle ? Math.sin(game.time * 0.32) * 18 : (hero.x - ARENA_W * 0.5) * 0.04;
    ctx.save();
    ctx.translate(originX + (ARENA_W * viewScale) * 0.5 + sx, originY + (ARENA_H * viewScale) * 0.5 + sy);
    ctx.scale(viewScale * z, viewScale * z); ctx.translate(-ARENA_W * 0.5, -ARENA_H * 0.5);
    RWORLD.drawSkyAndMoon(ctx, game, theme, cam, ARENA_W, GROUND_Y);
    RWORLD.drawParallaxRuins(ctx, game, theme, cam, GROUND_Y);
    RWORLD.drawArenaFloor(ctx, game, theme, floorCracks, GROUND_Y, ARENA_W, ARENA_H);
    RWORLD.drawAmbientEmbers(ctx, ambientEmbers);
    if (isTitle) {
      titleBoss.y = 392 + Math.sin(game.time * 1.7) * 12; titleBoss.handL.y = 405 + Math.cos(game.time * 2.1) * 14; titleBoss.handR.y = 396 + Math.sin(game.time * 1.9) * 14;
      RBOSS.drawBoss(ctx, titleBoss, game, hero, GROUND_Y);
    } else {
      RWORLD.drawBossHealAura(ctx, boss, game); RBOSS.drawBoss(ctx, boss, game, hero, GROUND_Y);
      RWORLD.drawHazards(ctx, hazards, GROUND_Y, game); RWORLD.drawAfterimages(ctx, hero);
      RWORLD.drawShadowTome(ctx, hero, game, SWORD_INFO); RWORLD.drawHero(ctx, hero, game, SWORD_INFO, GROUND_Y);
      RWORLD.drawHeroChronoHealFX(ctx, hero, game); RWORLD.drawChronoSphere(ctx, hero, game);
      RWORLD.drawProjectiles(ctx, projectiles, game); RWORLD.drawSlashes(ctx, slashes);
      RWORLD.drawParticles(ctx, particles); RWORLD.drawFloatTexts(ctx, floatTexts);
      if (game.gravityTimer > 0) RWORLD.drawGravityOverlay(ctx, hero, game, GROUND_Y, ARENA_W);
      RWORLD.drawStatusOverlays(ctx, game, ARENA_W, ARENA_H);
      if (game.speedLinesAlpha > 0.02) RWORLD.drawSpeedLines(ctx, game, game.speedLinesAlpha, ARENA_W, ARENA_H);
    }
    ctx.restore();
    if (game.flashAlpha > 0.01) { ctx.fillStyle = game.flashColor; ctx.globalAlpha = clamp(game.flashAlpha, 0, 0.85); ctx.fillRect(0, 0, cssW, cssH); ctx.globalAlpha = 1; }
    updateHud();
  }

  ui.muteBtn.addEventListener('click', () => updateMuteIcon(AUDIO.toggleMute())); ui.mapBtn.addEventListener('click', openGateMap);
  $('openMapBtn').addEventListener('click', () => { AUDIO.init(); openGateMap(); });
  $('quickStartBtn').addEventListener('click', () => { AUDIO.init(); startGate(Math.min(6, save.clearedGate + 1)); });
  $('mapBackBtn').addEventListener('click', () => { game.state = 'title'; hideAllScreens(); ui.title.classList.remove('hidden'); });
  $('blackoutRetryBtn').addEventListener('click', () => { AUDIO.init(); startGate(game.activeBossData.gate); });
  $('blackoutMapBtn').addEventListener('click', openGateMap); $('retryBtn').addEventListener('click', () => { AUDIO.init(); startGate(game.activeBossData.gate); });
  $('endMapBtn').addEventListener('click', openGateMap); ui.nextGateBtn.addEventListener('click', () => { AUDIO.init(); startGate(Math.min(6, game.activeBossData.gate + 1)); });
  let lastTs = performance.now();
  function loop(now) { const dt = (now - lastTs) / 1000; lastTs = now; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
})();
