/* Roots of Ego V3 — Core Engine, Time Zero Freeze, Strict Gravity & All 13 Hazards */
(() => {
  'use strict';

  const DATA = window.ROE_DATA;
  const AUDIO = window.ROE_AUDIO;
  const RBOSS = window.ROE_RENDER_BOSS;
  const RWORLD = window.ROE_RENDER_WORLD;
  const AI = window.ROE_BOSS_AI;
  if (!DATA || !AUDIO || !RBOSS || !RWORLD || !AI) {
    console.error('Roots of Ego: Missing script module.');
    return;
  }

  const ARENA_W = 1280, ARENA_H = 720, GROUND_Y = 590, SAVE_KEY = 'roe_progress_v1';
  const $ = (id) => document.getElementById(id);
  const canvas = $('gameCanvas');
  const ctx = canvas.getContext('2d');

  const ui = {
    hudTop: $('hudTop'), controls: $('controlsOverlay'),
    title: $('titleScreen'), gateMap: $('gateMapScreen'),
    blackout: $('blackoutScreen'), end: $('endScreen'),
    hpFill: $('playerHpFill'), auraFill: $('playerAuraFill'),
    bossName: $('bossNameLabel'), bossTag: $('bossPhaseTag'),
    bossPct: $('bossHpPct'), bossFill: $('bossHpFill'), bossTrail: $('bossHpTrail'),
    pills: [null, $('pillSword1'), $('pillSword2'), $('pillSword3')],
    evBanner: $('eventBanner'), evTitle: $('eventBannerTitle'), evSub: $('eventBannerSub'),
    subBanner: $('subtitleBanner'), subSpk: $('subtitleSpeaker'), subTxt: $('subtitleText'),
    statusPill: $('statusPill'), muteBtn: $('muteBtn'), mapBtn: $('mapBtn'),
    btnLeft: $('btnLeft'), btnRight: $('btnRight'), btnFly: $('btnFly'),
    btnDown: $('btnDown'), btnSword: $('btnSword'), btnDash: $('btnDash'), btnAtk: $('btnAttack'),
    gatesGrid: $('gatesGrid'), mapLore: $('mapLoreText'), heroProg: $('heroProgressBar'),
    boSpk: $('blackoutSpeaker'), boLine: $('blackoutLine'),
    boLaugh: $('blackoutLaugh'), boActs: $('blackoutActions'),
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
    state: 'title', time: 0, battleTime: 0, hitStop: 0, shake: 0,
    flashAlpha: 0, flashColor: '#ff2e5b', speedLinesAlpha: 0, phase2: false,
    gravityTimer: 0, gravityStrict: false, curseWorldTimer: 0, timeFreezeTimer: 0, impactFrameTimer: 0,
    eventBannerTimer: 0, subtitleTimer: 0, combo: 0, comboTimer: 0, maxCombo: 0, parries: 0, totalDamage: 0,
    skyCracks: [], activeBossData: DATA.bosses[0]
  };

  const hero = {
    x: 240, y: GROUND_Y, vx: 0, vy: 0, facing: 1,
    hp: 120, maxHp: 120, aura: 100, maxAura: 100, form: 1, auraFlare: 0,
    grounded: true, isFlying: false, invuln: 0,
    dashTimer: 0, dashCooldown: 0, dashDirX: 1, dashDirY: 0,
    gravityStage: 0, gravityProgress: 0, struggling: false,
    activeSword: 1, unlockedSwords: { 1: true, 2: true, 3: false },
    attackCooldown: 0, swingTimer: 0, swingDur: 0.24, swingId: 0, swingComboFlip: 1,
    chargeTime: 0, isCharging: false, chargeBeepStage: 0,
    bookX: 205, bookY: GROUND_Y - 52, bookFlipTimer: 0,
    scarf: Array.from({ length: 7 }, () => ({ x: 240, y: GROUND_Y - 46 })), afterimages: []
  };

  const boss = {
    id: 'vexar', gate: 1, x: 920, y: GROUND_Y, baseX: 870, baseY: 350,
    vx: 0, vy: 0, facing: -1, alpha: 1, weaponAngle: -0.35, phase2: false,
    hp: 3400, maxHp: 3400, displayHpTrail: 3400, hitFlash: 0,
    jawOpen: 0, jawOpenTarget: 0, speakRingTimer: 0, armorBreakTimer: 0,
    rewindUsed: false, powerLevel: 0, burstHits: 0, burstDmg: 0, burstCooldown: 0, burstDecay: 1.2,
    state: 'idle', pattern: null, patternData: null, patternTimer: 0,
    cooldown: 1.3, specialCooldown: 3.8, orbCooldown: 5.0, moveTargetX: undefined, moveTimer: 1.6, stepTick: 0,
    lastSwingHitIds: new Set(),
    handL: { x: 685, y: 375, targetX: 685, targetY: 375 }, handR: { x: 1055, y: 370, targetX: 1055, targetY: 370 }
  };

  const particles = [], slashes = [], projectiles = [], hazards = [], floatTexts = [], floorCracks = [];
  const ambientEmbers = Array.from({ length: 42 }, () => ({
    x: Math.random() * ARENA_W, y: Math.random() * ARENA_H,
    vx: -16 - Math.random() * 22, vy: -24 - Math.random() * 40,
    size: 1.2 + Math.random() * 2.4, alpha: 0.24 + Math.random() * 0.58,
    hue: Math.random() < 0.72 ? 'crimson' : 'violet'
  }));

  let viewScale = 1, originX = 0, originY = 0, cssW = window.innerWidth, cssH = window.innerHeight, dpr = 1;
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
      const topSafe = 148, availH = Math.max(240, cssH - 215 - topSafe);
      originY = topSafe + Math.max(0, (availH - ARENA_H * viewScale) * 0.35);
    } else {
      viewScale = Math.min(cssW / 1240, cssH / 710);
      originX = (cssW - ARENA_W * viewScale) * 0.5; originY = (cssH - ARENA_H * viewScale) * 0.5 + 10;
    }
    syncHudDisplay();
  }
  window.addEventListener('resize', resizeCanvas); resizeCanvas();

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);

  const keys = Object.create(null);
  const touch = { left: false, right: false, fly: false, down: false, attack: false };
  let attackHeld = false, prevAttackHeld = false;
  const isLeft = () => keys['KeyA'] || keys['ArrowLeft'] || touch.left;
  const isRight = () => keys['KeyD'] || keys['ArrowRight'] || touch.right;
  const isFly = () => keys['KeyW'] || keys['ArrowUp'] || keys['Space'] || touch.fly;
  const isDown = () => keys['KeyS'] || keys['ArrowDown'] || touch.down;
  const isAtk = () => keys['KeyJ'] || keys['KeyZ'] || keys['Enter'] || touch.attack;

  window.addEventListener('blur', () => {
    Object.keys(keys).forEach(k => { keys[k] = false; }); Object.keys(touch).forEach(k => { touch[k] = false; });
    [ui.btnLeft, ui.btnRight, ui.btnFly, ui.btnDown, ui.btnAtk].forEach(el => el && el.classList.remove('active'));
  });
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return; keys[e.code] = true; if (game.state !== 'playing') return;
    if (['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyX'].includes(e.code)) triggerDash();
    else if (['KeyQ', 'KeyE', 'KeyC'].includes(e.code)) cycleSword();
    else if (e.code === 'Digit1') selectSword(1); else if (e.code === 'Digit2') selectSword(2); else if (e.code === 'Digit3') selectSword(3);
    else if (e.code === 'KeyM') updateMuteIcon(AUDIO.toggleMute());
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  function bindHold(el, prop) {
    if (!el) return; const ptrs = new Set();
    const sync = () => { const on = ptrs.size > 0; touch[prop] = on; el.classList.toggle('active', on); };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {} ptrs.add(e.pointerId); sync(); });
    const end = (e) => { ptrs.delete(e.pointerId); sync(); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end); el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindHold(ui.btnLeft, 'left'); bindHold(ui.btnRight, 'right'); bindHold(ui.btnFly, 'fly'); bindHold(ui.btnDown, 'down'); bindHold(ui.btnAtk, 'attack');
  ui.btnDash.addEventListener('pointerdown', (e) => { e.preventDefault(); ui.btnDash.classList.add('active'); if (game.state === 'playing') triggerDash(); });
  ['pointerup', 'pointercancel'].forEach(ev => ui.btnDash.addEventListener(ev, () => ui.btnDash.classList.remove('active')));
  ui.btnSword.addEventListener('pointerdown', (e) => { e.preventDefault(); ui.btnSword.classList.add('active'); if (game.state === 'playing') cycleSword(); });
  ['pointerup', 'pointercancel'].forEach(ev => ui.btnSword.addEventListener(ev, () => ui.btnSword.classList.remove('active')));

  const updateMuteIcon = (m) => { ui.muteBtn.textContent = m ? '🔇' : '🔊'; };
  const showBanner = (t, s, d = 2.4) => { ui.evTitle.textContent = t; ui.evSub.textContent = s; ui.evBanner.classList.add('visible'); game.eventBannerTimer = d; };
  const showSubtitle = (b, txt, d = 4.2) => { ui.subSpk.textContent = `${b.name} — ${b.title}`; ui.subTxt.textContent = `"${txt}"`; ui.subBanner.classList.add('visible'); game.subtitleTimer = d; boss.speakRingTimer = Math.min(2.3, d * 0.65); boss.jawOpenTarget = 0.85; };
  const bossSay = (k, d = 4.0) => AUDIO.speakBossLine(game.activeBossData, k, { onSubtitle: (b, txt) => showSubtitle(b, txt, d) });
  const addText = (x, y, text, color = '#fff', size = 22) => floatTexts.push({ x: x + (Math.random() - 0.5) * 22, y: y + (Math.random() - 0.5) * 14, vy: -78, text, color, size, life: 0.85, maxLife: 0.85 });
  function spawnParts(x, y, n, color, speed = 260, size = 4, life = 0.5, grav = 200) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (0.25 + Math.random() * 0.85) * speed;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, size: size * (0.6 + Math.random() * 0.8), life: life * (0.6 + Math.random() * 0.6), maxLife: life, grav });
    }
  }
  const updateSwordHUD = () => { for (let i = 1; i <= 3; i++) if (ui.pills[i]) { ui.pills[i].classList.toggle('unlocked', !!hero.unlockedSwords[i]); ui.pills[i].classList.toggle('active', hero.activeSword === i); } };
  function selectSword(n) {
    if (!hero.unlockedSwords[n] || hero.activeSword === n) return;
    hero.activeSword = n; hero.isCharging = false; hero.chargeTime = 0; hero.bookFlipTimer = 0.65;
    ui.btnSword.classList.remove('glow-unlock'); AUDIO.playBookChime(); spawnParts(hero.bookX, hero.bookY, 14, SWORD_INFO[n].color, 210, 4, 0.4, -40); updateSwordHUD();
  }
  function cycleSword() { const list = [1, 2, 3].filter(id => hero.unlockedSwords[id]); if (list.length > 1) selectSword(list[(list.indexOf(hero.activeSword) + 1) % list.length]); }
  const getBaseForm = (g) => (g >= 5 ? 3 : g >= 3 ? 2 : 1);
  const getAdapt = (id) => { const r = Math.min(4, Number(save.retries[id]) || 0); return { retries: r, hp: r * 10, aura: r * 6, dmgMult: 1 + r * 0.03, gravRate: 0.34 + r * 0.03 }; };
  function hideAllScreens() {
    [ui.title, ui.gateMap, ui.blackout, ui.end].forEach(el => el.classList.add('hidden'));
    ui.subBanner.classList.remove('visible'); ui.evBanner.classList.remove('visible'); ui.statusPill.classList.remove('visible');
  }
  function openGateMap() {
    AUDIO.stopSpeech(); AUDIO.stopAmbient(); game.state = 'map'; hideAllScreens(); syncHudDisplay();
    ui.mapLore.textContent = DATA.world.summary;
    const allDone = save.clearedGate >= 6, nextGate = Math.min(6, save.clearedGate + 1);
    const formObj = DATA.heroForms[getBaseForm(nextGate) - 1];
    ui.heroProg.innerHTML = `<span>CLEARED: ${save.clearedGate}/6 GATES</span><span>FORM: ${formObj.name.toUpperCase()}</span><span>${allDone ? 'ALL CLEARED' : `NEXT: GATE ${nextGate}`}</span>`;
    ui.gatesGrid.innerHTML = '';
    DATA.bosses.forEach(b => {
      const unlocked = b.gate <= save.clearedGate + 1, cleared = b.gate <= save.clearedGate;
      const card = document.createElement('div');
      card.className = `gate-card ${cleared ? 'cleared' : (unlocked ? 'current' : 'locked')} ${b.gate === 6 ? 'final-boss' : ''}`;
      const rCount = Number(save.retries[b.id]) || 0;
      card.innerHTML = `<div class="gate-top"><span class="gate-num">GATE ${b.gate}${b.gate === 6 ? ' · FINAL' : ''}</span><span class="gate-state">${cleared ? 'CLEARED' : (unlocked ? 'READY' : 'SEALED')}</span></div>
        <div class="gate-name">${b.name}</div><div class="gate-title">${b.title} (${b.category})</div>
        <div class="gate-meta">${b.magicType} · HP ${b.maxHp}${rCount ? ` · Retries: ${rCount}` : ''}</div>
        <div class="gate-phases">${b.powerPhases.join(' → ')}</div>
        <button class="gate-btn" ${unlocked ? '' : 'disabled'}>${cleared ? 'REMATCH' : (unlocked ? 'ENTER GATE' : 'LOCKED')}</button>`;
      if (unlocked) card.querySelector('.gate-btn').addEventListener('click', () => { AUDIO.init(); startGate(b.gate); });
      ui.gatesGrid.appendChild(card);
    });
    ui.gateMap.classList.remove('hidden');
  }

  function startGate(gateNum) {
    const bData = DATA.bosses.find(b => b.gate === gateNum) || DATA.bosses[0];
    const adapt = getAdapt(bData.id), riftGate = (SWORD_INFO[3] && SWORD_INFO[3].unlockGate) || 3;
    game.activeBossData = bData; game.state = 'playing'; game.battleTime = 0;
    game.hitStop = 0; game.shake = 10; game.flashAlpha = 0; game.speedLinesAlpha = 0;
    game.phase2 = false; game.gravityTimer = 0; game.gravityStrict = false;
    game.curseWorldTimer = 0; game.timeFreezeTimer = 0; game.impactFrameTimer = 0;
    game.eventBannerTimer = 0; game.subtitleTimer = 0; game.combo = 0; game.comboTimer = 0;
    game.maxCombo = 0; game.parries = 0; game.totalDamage = 0; game.skyCracks = [];

    hero.x = 240; hero.y = GROUND_Y; hero.vx = 0; hero.vy = 0; hero.facing = 1;
    hero.maxHp = 120 + adapt.hp; hero.hp = hero.maxHp; hero.maxAura = 100 + adapt.aura; hero.aura = hero.maxAura;
    hero.form = getBaseForm(bData.gate); hero.auraFlare = 0; hero.grounded = true; hero.isFlying = false; hero.invuln = 0;
    hero.dashTimer = 0; hero.dashCooldown = 0; hero.gravityStage = 0; hero.gravityProgress = 0; hero.struggling = false;
    hero.unlockedSwords = { 1: true, 2: true, 3: bData.gate >= riftGate };
    hero.activeSword = 1; hero.attackCooldown = 0; hero.swingTimer = 0; hero.chargeTime = 0; hero.isCharging = false;
    hero.bookX = 205; hero.bookY = GROUND_Y - 52; hero.bookFlipTimer = 0.5; hero.afterimages = [];
    hero.scarf.forEach((n, i) => { n.x = hero.x - i * 8; n.y = hero.y - 46; });

    boss.id = bData.id; boss.gate = bData.gate; boss.maxHp = bData.maxHp; boss.hp = bData.maxHp; boss.displayHpTrail = bData.maxHp;
    boss.vx = 0; boss.vy = 0; boss.facing = -1; boss.alpha = 1; boss.weaponAngle = undefined; boss.phase2 = false;
    if (bData.id === 'vaelkor') { boss.baseX = 870; boss.baseY = 350; boss.x = 870; boss.y = 350; }
    else if (bData.id === 'morveth') { boss.x = 940; boss.y = GROUND_Y - 46; }
    else { boss.x = 920; boss.y = GROUND_Y; }
    boss.hitFlash = 0; boss.jawOpen = 0; boss.jawOpenTarget = 0; boss.speakRingTimer = 0;
    boss.armorBreakTimer = 0; boss.rewindUsed = false; boss.powerLevel = 0;
    boss.burstHits = 0; boss.burstDmg = 0; boss.burstCooldown = 0; boss.burstDecay = 1.2;
    boss.state = 'idle'; boss.pattern = null; boss.patternData = null; boss.patternTimer = 0;
    boss.cooldown = 1.3; boss.specialCooldown = bData.id === 'kronath' ? 3.5 : (bData.gate >= 5 ? 6.8 : 7.5);
    boss.orbCooldown = 4.6; boss.moveTargetX = undefined; boss.moveTimer = 1.6; boss.stepTick = 0;
    boss.lastSwingHitIds.clear();
    boss.handL = { x: 685, y: 375, targetX: 685, targetY: 375 }; boss.handR = { x: 1055, y: 370, targetX: 1055, targetY: 370 };

    [particles, slashes, projectiles, hazards, floatTexts, floorCracks].forEach(arr => { arr.length = 0; });
    ui.bossName.textContent = bData.name; ui.btnSword.classList.toggle('glow-unlock', !!hero.unlockedSwords[3]);
    ui.btnAtk.classList.remove('charging'); hideAllScreens(); syncHudDisplay(); updateSwordHUD();
    AUDIO.startAmbient(0.05); bossSay(adapt.retries > 0 ? 'retry' : 'entry', 4.5);
  }

  function getBossHitTargets() {
    if (boss.id === 'vaelkor') return [
      { x: boss.x, y: boss.y - 165, r: 68, mult: 1.25, crit: true },
      { x: boss.x, y: boss.y - 50, r: 96, mult: 1.0, crit: false },
      { x: boss.handL.x, y: boss.handL.y, r: 54, mult: 0.9, crit: false },
      { x: boss.handR.x, y: boss.handR.y, r: 54, mult: 0.9, crit: false }
    ];
    if (boss.id === 'karnok') return [{ x: boss.x, y: boss.y - 210, r: 52, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 120, r: 76, mult: 1.0, crit: false }];
    if (boss.id === 'vexar') return [{ x: boss.x, y: boss.y - 122, r: 38, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 68, r: 48, mult: 1.0, crit: false }];
    if (boss.id === 'morveth') return [{ x: boss.x, y: boss.y - 188, r: 44, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 108, r: 58, mult: 1.0, crit: false }];
    if (boss.id === 'kronath') return [{ x: boss.x, y: boss.y - 188, r: 42, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 105, r: 54, mult: 1.0, crit: false }];
    return [{ x: boss.x, y: boss.y - 178, r: 40, mult: 1.2, crit: true }, { x: boss.x, y: boss.y - 100, r: 52, mult: 1.0, crit: false }];
  }

  function triggerDash() {
    if (hero.dashCooldown > 0 || hero.dashTimer > 0) return;
    if (game.timeFreezeTimer > 0 && game.activeBossData.id === 'kronath') return;
    if (game.gravityTimer > 0 && hero.gravityStage === 0) return;
    let dx = (isRight() ? 1 : 0) - (isLeft() ? 1 : 0);
    let dy = (isDown() ? 1 : 0) - (isFly() && game.gravityTimer <= 0 ? 1 : 0);
    if (!dx && !dy) dx = hero.facing;
    const len = Math.hypot(dx, dy) || 1;
    hero.dashDirX = dx / len; hero.dashDirY = game.gravityTimer > 0 ? Math.max(0, dy / len) : dy / len;
    if (dx) hero.facing = dx > 0 ? 1 : -1;
    hero.dashTimer = 0.22; hero.dashCooldown = 0.56; hero.invuln = Math.max(hero.invuln, 0.28);
    game.speedLinesAlpha = Math.max(game.speedLinesAlpha, 0.45); AUDIO.playDash();
    spawnParts(hero.x, hero.y - 38, 12, '#c084fc', 240, 3.5, 0.32, 0);
  }

  function performSlash(charge = 0) {
    if (hero.attackCooldown > 0 || (game.gravityTimer > 0 && hero.gravityStage === 0)) return;
    if (game.timeFreezeTimer > 0 && game.activeBossData.id === 'kronath') return;
    const sw = hero.activeSword; hero.swingId++; hero.swingComboFlip *= -1;
    const mult = getAdapt(boss.id).dmgMult * (hero.form >= 4 ? 1.18 : 1.0);
    if (sw === 1) {
      hero.attackCooldown = 0.31; hero.swingDur = 0.24; hero.swingTimer = 0.24; AUDIO.playSlash(1);
      slashes.push({ x: hero.x + hero.facing * 26, y: hero.y - 44, facing: hero.facing, radius: 142, type: 1, flip: hero.swingComboFlip, life: 0.22, maxLife: 0.22, color: '#ff2e5b', core: '#fff1f2' });
      checkMeleeHits(150, 64 * mult, 1.0, true, false, true);
    } else if (sw === 2) {
      if (charge >= 0.38) {
        const oc = charge >= 0.78;
        hero.attackCooldown = 0.38; hero.swingDur = 0.24; hero.swingTimer = 0.24; AUDIO.playSlash(2); AUDIO.playHit(true, false);
        game.shake = Math.max(game.shake, oc ? 12 : 7); game.speedLinesAlpha = Math.max(game.speedLinesAlpha, 0.5);
        projectiles.push({ kind: 'forceWave', x: hero.x + hero.facing * 45, y: hero.y - 44, vx: hero.facing * (oc ? 1020 : 860), vy: 0, facing: hero.facing, height: oc ? 175 : 132, damage: Math.round((oc ? 165 : 108) * mult), hitSet: new Set(), life: 1.4, overcharged: oc });
        slashes.push({ x: hero.x + hero.facing * 24, y: hero.y - 44, facing: hero.facing, radius: 124, type: 2, flip: hero.swingComboFlip, life: 0.22, maxLife: 0.22, color: oc ? '#fbbf24' : '#f43f5e', core: '#fff' });
        checkMeleeHits(124, 48 * mult, 0.85, true, false, false);
      } else {
        hero.attackCooldown = 0.24; hero.swingDur = 0.19; hero.swingTimer = 0.19; AUDIO.playSlash(2);
        slashes.push({ x: hero.x + hero.facing * 24, y: hero.y - 44, facing: hero.facing, radius: 118, type: 2, flip: hero.swingComboFlip, life: 0.19, maxLife: 0.19, color: '#f43f5e', core: '#ffe4e6' });
        checkMeleeHits(120, 46 * mult, 0.75, false, false, false);
      }
    } else {
      hero.attackCooldown = 0.18; hero.swingDur = 0.15; hero.swingTimer = 0.15; AUDIO.playSlash(3);
      const toX = boss.x - hero.x;
      if (Math.abs(toX) < 340 && Math.abs(toX) > 45) { hero.facing = toX > 0 ? 1 : -1; hero.vx += hero.facing * 180; }
      hero.afterimages.push({ x: hero.x, y: hero.y, facing: hero.facing, alpha: 0.55, color: '#c084fc' });
      slashes.push({ x: hero.x + hero.facing * 24, y: hero.y - 44, facing: hero.facing, radius: 110, type: 3, flip: hero.swingComboFlip, life: 0.15, maxLife: 0.15, color: '#c084fc', core: '#f5d0fe' });
      checkMeleeHits(116, 34 * mult, 0.65, true, true, false);
    }
  }

  function parryOrb(p) {
    const ty = boss.id === 'vaelkor' ? boss.y - 60 : boss.y - 105;
    const ang = Math.atan2(ty - p.y, boss.x - p.x);
    p.parried = true; p.vx = Math.cos(ang) * 920; p.vy = Math.sin(ang) * 920; p.life = 1.6;
    game.parries++; game.hitStop = 0.07; game.shake = 15; game.flashAlpha = 0.34; game.flashColor = '#e879f9';
    AUDIO.playHit(true, true); addText(p.x, p.y - 24, 'PARRIED!', '#f0abfc', 25); spawnParts(p.x, p.y, 20, '#e879f9', 400, 5, 0.42, 0);
  }
  function checkMeleeHits(range, damage, shake, canParry, spawnRift, breaker) {
    const cx = hero.x + hero.facing * (range * 0.42), cy = hero.y - 46;
    if (canParry) projectiles.forEach(p => { if ((p.kind === 'gravityOrb' || p.kind === 'darkOrb' || p.kind === 'plagueWisp') && !p.parried && dist(cx, cy, p.x, p.y) < range * 0.72 + p.radius) parryOrb(p); });
    if (boss.alpha !== undefined && boss.alpha < 0.5) return;
    for (const t of getBossHitTargets()) {
      if (dist(cx, cy, t.x, t.y) <= range * 0.62 + t.r && !boss.lastSwingHitIds.has(hero.swingId)) {
        boss.lastSwingHitIds.add(hero.swingId);
        let dm = damage * t.mult;
        if (breaker && boss.id === 'karnok' && !game.phase2) { boss.armorBreakTimer = 3.5; dm *= 1.25; }
        if (boss.armorBreakTimer > 0) dm *= 1.18;
        if (boss.state === 'stunned') dm *= 1.3;
        damageBoss(Math.round(dm), t.x, t.y, t.crit, shake);
        if (spawnRift) hazards.push({ kind: 'riftCut', x: t.x + (Math.random() - 0.5) * 36, y: t.y + (Math.random() - 0.5) * 36, angle: (Math.random() - 0.5) * 1.6, timer: 0.14, damage: 16 });
        break;
      }
    }
  }

  function damageBoss(dmg, hx, hy, crit, shake) {
    if (boss.state === 'dying' || game.state !== 'playing') return;
    boss.hp = Math.max(0, boss.hp - dmg); boss.hitFlash = 0.12;
    game.totalDamage += dmg; game.combo++; game.comboTimer = 2.6;
    if (game.combo > game.maxCombo) game.maxCombo = game.combo;
    game.hitStop = Math.max(game.hitStop, crit ? 0.056 : 0.04); game.shake = Math.max(game.shake, 7 * shake);
    AUDIO.playHit(crit || shake >= 1.0, false);
    addText(hx, hy - 20, crit ? `${dmg}!` : `${dmg}`, crit ? '#fde047' : '#fff', crit ? 27 : 21);
    spawnParts(hx, hy, crit ? 14 : 9, crit ? '#fbbf24' : '#ff2e5b', 310, 4, 0.38, 150);
    AI.checkThresholds(aiEnv);
    if (boss.hp <= 0) triggerVictory(); else AI.onBossHit(aiEnv, dmg);
  }

  function damageHero(amount, knockX = -300) {
    if (hero.invuln > 0 || game.state !== 'playing' || boss.state === 'dying') return;
    hero.hp = Math.max(0, hero.hp - amount); hero.invuln = 0.68;
    hero.vx = knockX; hero.vy = Math.min(hero.vy, -165);
    hero.isCharging = false; hero.chargeTime = 0; ui.btnAtk.classList.remove('charging');
    game.shake = Math.max(game.shake, 13); game.flashAlpha = 0.32; game.flashColor = '#be123c';
    AUDIO.playHit(true, false); addText(hero.x, hero.y - 72, `-${amount}`, '#fb7185', 24);
    spawnParts(hero.x, hero.y - 40, 14, '#fb7185', 280, 4, 0.42, 180);
    if (hero.hp <= 0) triggerDefeat();
  }

  function triggerVictory() {
    boss.state = 'dying'; hazards.length = 0; projectiles.length = 0; game.gravityTimer = 0; game.gravityStrict = false;
    game.timeFreezeTimer = 0; game.hitStop = 0.12; game.shake = 24; game.flashAlpha = 0.8; game.flashColor = '#fff';
    spawnParts(boss.x, boss.y - (boss.id === 'vaelkor' ? 20 : 100), 65, '#ff2e5b', 540, 6, 1.1, 70);
    save.clearedGate = Math.max(save.clearedGate, game.activeBossData.gate); persistSave();
    bossSay('defeated', 4.6); setTimeout(() => { if (game.state === 'playing') showEndScreen(); }, 2500);
  }

  function triggerDefeat() {
    game.state = 'blackout'; save.retries[boss.id] = (Number(save.retries[boss.id]) || 0) + 1; persistSave();
    hideAllScreens(); syncHudDisplay();
    [ui.boSpk, ui.boLine, ui.boLaugh, ui.boActs].forEach(el => el.classList.remove('visible'));
    ui.boSpk.textContent = `${game.activeBossData.name} — ${game.activeBossData.title}`; ui.boLine.textContent = ''; ui.blackout.classList.remove('hidden');
    AUDIO.playBlackoutVictory(game.activeBossData, {
      onLine: (_b, txt) => { ui.boLine.textContent = `"${txt}"`; ui.boSpk.classList.add('visible'); ui.boLine.classList.add('visible'); },
      onLaugh: () => ui.boLaugh.classList.add('visible'),
      onComplete: () => ui.boActs.classList.add('visible')
    });
  }

  function showEndScreen() {
    game.state = 'victory'; hideAllScreens(); syncHudDisplay();
    const mins = Math.floor(game.battleTime / 60), secs = String(Math.floor(game.battleTime % 60)).padStart(2, '0');
    $('statTime').textContent = `${mins}:${secs}`; $('statCombo').textContent = game.maxCombo;
    $('statParry').textContent = game.parries; $('statDmg').textContent = game.totalDamage;
    const isFinal = game.activeBossData.gate >= 6;
    $('endKicker').textContent = isFinal ? 'THE PASSAGE IS BROKEN' : `GATE ${game.activeBossData.gate} SHATTERED`;
    $('endTitle').textContent = isFinal ? 'SUPREME VICTORY' : 'VICTORY';
    $('endSub').textContent = isFinal ? 'VAELKOR FALLS — 100% POTENTIAL MASTERED' : `${game.activeBossData.name} DEFEATED`;
    ui.egoNote.textContent = isFinal ? 'All 6 Devils conquered!' : `Gate ${game.activeBossData.gate + 1} unlocked!`;
    ui.nextGateBtn.classList.toggle('hidden', isFinal); ui.end.classList.remove('hidden');
  }

  const aiEnv = { game, hero, boss, AUDIO, GROUND_Y, floorCracks, hazards, projectiles, clamp, lerp, dist, spawnParts, showBanner, bossSay, addText, damageHero };

  function update(rawDt) {
    const dt = Math.min(rawDt, 0.04); game.time += dt;
    const frozen = game.state === 'playing' && game.timeFreezeTimer > 0 && game.activeBossData.id === 'kronath';
    if (!frozen) for (const e of ambientEmbers) { e.x += e.vx * dt; e.y += e.vy * dt; if (e.y < -10) { e.y = ARENA_H + 10; e.x = Math.random() * ARENA_W; } if (e.x < -10) e.x = ARENA_W + 10; }
    if (game.state !== 'playing') return;
    if (game.subtitleTimer > 0 && (game.subtitleTimer -= dt) <= 0) ui.subBanner.classList.remove('visible');
    if (game.eventBannerTimer > 0 && (game.eventBannerTimer -= dt) <= 0) ui.evBanner.classList.remove('visible');
    if (game.shake > 0) game.shake = Math.max(0, game.shake - 42 * dt);
    if (game.flashAlpha > 0) game.flashAlpha = Math.max(0, game.flashAlpha - 1.9 * dt);
    if (game.speedLinesAlpha > 0) game.speedLinesAlpha = Math.max(0, game.speedLinesAlpha - 1.8 * dt);
    if (game.impactFrameTimer > 0) game.impactFrameTimer = Math.max(0, game.impactFrameTimer - dt);
    if (hero.auraFlare > 0) hero.auraFlare = Math.max(0, hero.auraFlare - dt * 0.6);
    if (game.hitStop > 0) { game.hitStop -= dt; return; }

    game.battleTime += dt;
    if (game.gravityTimer > 0) game.gravityTimer = (game.gravityStrict && hero.gravityStage === 0) ? Math.max(0.25, game.gravityTimer - dt) : Math.max(0, game.gravityTimer - dt);
    if (game.curseWorldTimer > 0) game.curseWorldTimer = Math.max(0, game.curseWorldTimer - dt);
    if (game.timeFreezeTimer > 0) game.timeFreezeTimer = Math.max(0, game.timeFreezeTimer - dt);
    if (game.comboTimer > 0 && (game.comboTimer -= dt) <= 0) game.combo = 0;
    ['invuln', 'dashCooldown', 'attackCooldown', 'swingTimer', 'bookFlipTimer'].forEach(k => { if (hero[k] > 0) hero[k] -= dt; });

    const moveDir = (isRight() ? 1 : 0) - (isLeft() ? 1 : 0), flyHeld = isFly(), downHeld = isDown();
    const gravLock = game.gravityTimer > 0, curseSlow = game.curseWorldTimer > 0 ? 0.76 : 1;
    ui.btnFly.classList.toggle('struggle', gravLock && hero.gravityStage === 0 && !frozen);

    if (frozen) {
      hero.vx = 0; hero.vy = 0; hero.isCharging = false; hero.chargeTime = 0; ui.btnAtk.classList.remove('charging');
    } else if (gravLock && hero.gravityStage === 0) {
      hero.isFlying = false; hero.vx = lerp(hero.vx, 0, clamp(dt * 14, 0, 1)); hero.vy += 2600 * dt;
      hero.struggling = flyHeld && hero.grounded;
      if (hero.struggling) {
        hero.gravityProgress = clamp(hero.gravityProgress + getAdapt(boss.id).gravRate * dt, 0, 1);
        if (Math.random() < 0.3) { AUDIO.playStrugglePulse(hero.gravityProgress); spawnParts(hero.x, GROUND_Y - 6, 3, '#ff2e5b', 180, 3.5, 0.25, 160); }
        if (hero.gravityProgress >= 1) {
          hero.gravityStage = 1; hero.struggling = false; game.gravityStrict = false; game.gravityTimer = Math.min(game.gravityTimer, 2.2);
          hero.auraFlare = 1.0; game.shake = 18; AUDIO.playHeroAwaken(); floorCracks.push({ x: hero.x, width: 170, life: 6 });
          if (boss.id === 'vaelkor' && game.phase2 && hero.form < 4) { hero.form = 4; hero.aura = hero.maxAura; game.impactFrameTimer = 0.28; showBanner('100% POTENTIAL AWAKENED', 'BLACK SHADOW WINGS UNLEASHED!', 3.2); bossSay('heroAwaken', 4.0); }
          else showBanner('GRAVITY BROKEN!', 'STAND & STRIKE THROUGH THE PRESSURE!', 2.0);
        }
      } else hero.gravityProgress = Math.max(0, hero.gravityProgress - 0.28 * dt);
    } else if (hero.dashTimer > 0) {
      hero.dashTimer -= dt; hero.vx = hero.dashDirX * 920; hero.vy = hero.dashDirY * 820;
      if (Math.random() < 0.7) hero.afterimages.push({ x: hero.x, y: hero.y, facing: hero.facing, alpha: 0.45, color: '#ff2e5b' });
    } else {
      const spd = (gravLock ? 330 : (hero.grounded ? 430 : 470)) * curseSlow;
      hero.vx = lerp(hero.vx, moveDir * spd, clamp(dt * 15, 0, 1)); if (moveDir && !hero.isCharging) hero.facing = moveDir;
      const canForceFly = !gravLock || (hero.gravityStage >= 1 && hero.form >= 4);
      if (hero.grounded) { hero.aura = Math.min(hero.maxAura, hero.aura + (game.curseWorldTimer > 0 ? 20 : 44) * dt); if (flyHeld && canForceFly) { hero.vy = gravLock ? -420 : -590; hero.grounded = false; hero.isFlying = true; } }
      else if (flyHeld && hero.aura > 0 && canForceFly) { hero.isFlying = true; hero.aura = Math.max(0, hero.aura - (gravLock ? 28 : 22) * dt); hero.vy = lerp(hero.vy, downHeld ? 420 : (gravLock ? -175 : -255), clamp(dt * 11, 0, 1)); }
      else { hero.isFlying = false; hero.aura = Math.min(hero.maxAura, hero.aura + 9 * dt); hero.vy = downHeld ? Math.max(hero.vy, 620) : hero.vy + (gravLock ? 1500 : 1280) * dt; }
    }
    if (!frozen) {
      const maxHeroX = boss.id === 'vaelkor' ? 1020 : 1225;
      hero.x = clamp(hero.x + hero.vx * dt, 45, maxHeroX); hero.y += hero.vy * dt;
      if (hero.y >= GROUND_Y) { hero.y = GROUND_Y; hero.vy = 0; hero.grounded = true; hero.isFlying = false; } else hero.grounded = false;
      if (hero.y < 95) { hero.y = 95; if (hero.vy < 0) hero.vy = 0; }
      prevAttackHeld = attackHeld; attackHeld = isAtk();
      if (hero.activeSword === 2) {
        if (attackHeld) {
          if (!hero.isCharging && hero.attackCooldown <= 0) { hero.isCharging = true; hero.chargeTime = 0; hero.chargeBeepStage = 0; }
          if (hero.isCharging) {
            hero.chargeTime += dt; ui.btnAtk.classList.add('charging');
            if (hero.chargeTime >= 0.38 && hero.chargeBeepStage < 1) { hero.chargeBeepStage = 1; AUDIO.playChargeTick(1); }
            if (hero.chargeTime >= 0.78 && hero.chargeBeepStage < 2) { hero.chargeBeepStage = 2; AUDIO.playChargeTick(2); }
          }
        } else if (prevAttackHeld && hero.isCharging) { const c = hero.chargeTime; hero.isCharging = false; hero.chargeTime = 0; ui.btnAtk.classList.remove('charging'); performSlash(c); }
      } else { ui.btnAtk.classList.remove('charging'); hero.isCharging = false; hero.chargeTime = 0; if (attackHeld && (!prevAttackHeld || hero.activeSword === 3)) performSlash(0); }

      hero.bookX = lerp(hero.bookX, hero.x - hero.facing * 38, clamp(dt * 10, 0, 1));
      hero.bookY = lerp(hero.bookY, hero.y - 54 + Math.sin(game.time * 3.8) * 6, clamp(dt * 10, 0, 1));
      hero.scarf[0].x = hero.x - hero.facing * 6; hero.scarf[0].y = hero.y - 50;
      for (let i = 1; i < hero.scarf.length; i++) {
        const prev = hero.scarf[i - 1], cur = hero.scarf[i];
        cur.x -= hero.facing * 45 * dt; cur.y += Math.sin(game.time * 10 + i) * 18 * dt;
        const dx = cur.x - prev.x, dy = cur.y - prev.y, d = Math.hypot(dx, dy) || 1;
        if (d > 8.5) { cur.x = prev.x + (dx / d) * 8.5; cur.y = prev.y + (dy / d) * 8.5; }
      }
      for (let i = hero.afterimages.length - 1; i >= 0; i--) if ((hero.afterimages[i].alpha -= dt * 2.2) <= 0) hero.afterimages.splice(i, 1);
    }

    AI.update(dt, aiEnv);
    boss.phase2 = game.phase2;

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i]; if (frozen && p.kind !== 'forceWave') continue;
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'forceWave') {
        projectiles.forEach(o => { if ((o.kind === 'gravityOrb' || o.kind === 'darkOrb' || o.kind === 'plagueWisp') && !o.parried && Math.abs(p.x - o.x) < 55 && Math.abs(p.y - o.y) < p.height * 0.55 + o.radius) parryOrb(o); });
        if (!p.hitSet.has('boss') && (!boss.alpha || boss.alpha >= 0.5)) {
          for (const t of getBossHitTargets()) {
            if (Math.abs(p.x - t.x) < 58 + t.r && Math.abs(p.y - t.y) < p.height * 0.55 + t.r) { p.hitSet.add('boss'); damageBoss(p.damage, t.x, t.y, p.overcharged, 1.3); break; }
          }
        }
      } else if (!p.parried) {
        if ((p.homingTime || 0) > 0) { p.homingTime -= dt; const a = Math.atan2((hero.y - 40) - p.y, hero.x - p.x), sp = Math.hypot(p.vx, p.vy); p.vx = lerp(p.vx, Math.cos(a) * sp, dt * 1.9); p.vy = lerp(p.vy, Math.sin(a) * sp, dt * 1.9); }
        if (dist(hero.x, hero.y - 38, p.x, p.y) < p.radius + 18) { damageHero(p.dmg || 18, p.vx > 0 ? 310 : -310); projectiles.splice(i, 1); continue; }
      } else {
        const ty = boss.id === 'vaelkor' ? boss.y - 45 : boss.y - 105;
        if (dist(p.x, p.y, boss.x, ty) < (boss.id === 'vaelkor' ? 120 : 88)) { damageBoss(150, p.x, p.y, true, 1.7); projectiles.splice(i, 1); continue; }
      }
      if (p.life <= 0 || p.x < -150 || p.x > ARENA_W + 150 || p.y < -150 || p.y > ARENA_H + 100) projectiles.splice(i, 1);
    }

    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      if (h.kind === 'sweepTelegraph' || h.kind === 'slamColumn') { if ((h.timer -= dt) <= 0) hazards.splice(i, 1); }
      else if (h.kind === 'shockwave') {
        h.x += h.vx * dt; h.life -= dt;
        if (!h.hit && Math.abs(hero.x - h.x) < (h.w || 46) * 0.68 && hero.y > GROUND_Y - (h.h || 66)) { h.hit = true; damageHero(17, h.vx > 0 ? 300 : -300); }
        if (h.life <= 0 || h.x < -80 || h.x > ARENA_W + 80) hazards.splice(i, 1);
      } else if (h.kind === 'debrisColumn') {
        if (!h.falling) { if ((h.telegraph -= dt) <= 0) { h.falling = true; h.vy = 1180; } }
        else { h.y += h.vy * dt; if (!h.hit && Math.abs(hero.x - h.x) < h.width * 0.55 && Math.abs((hero.y - 36) - h.y) < 58) { h.hit = true; damageHero(18, hero.x < h.x ? -260 : 260); if (game.gravityTimer > 0 && hero.gravityStage === 0) { hero.gravityProgress = Math.max(0, hero.gravityProgress - 0.25); addText(hero.x, hero.y - 96, 'CRUSHED!', '#c084fc', 20); } } if (h.y >= GROUND_Y - 10) { AUDIO.playSlam(); spawnParts(h.x, GROUND_Y - 6, 14, '#9333ea', 280, 4, 0.4, 340); hazards.splice(i, 1); } }
      } else if (h.kind === 'boulder') {
        h.life -= dt;
        if ((h.hover -= dt) > 0) { h.y += Math.sin(game.time * 14) * 0.35; }
        else { if (!h.launched) { h.launched = true; const a = Math.atan2((hero.y - 40) - h.y, hero.x - h.x); h.vx = Math.cos(a) * 760; h.vy = Math.sin(a) * 760; AUDIO.playDash(); } h.x += h.vx * dt; h.y += h.vy * dt; if (!h.hit && dist(hero.x, hero.y - 38, h.x, h.y) < h.radius + 20) { h.hit = true; damageHero(18, h.vx > 0 ? 320 : -320); hazards.splice(i, 1); continue; } if (h.y >= GROUND_Y - 10) { AUDIO.playSlam(); spawnParts(h.x, GROUND_Y - 6, 12, '#c084fc', 260, 4, 0.38, 300); hazards.splice(i, 1); continue; } }
        if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'chainHook') {
        h.sx = boss.x; h.sy = boss.y - 126;
        if (!h.returning) { h.hx += h.vx * dt; h.hy += h.vy * dt; h.timer -= dt; if (!h.hit && dist(hero.x, hero.y - 40, h.hx, h.hy) < 44) { h.hit = true; h.returning = true; damageHero(16, 0); addText(hero.x, hero.y - 84, 'HOOKED!', '#fb923c', 22); } if (h.timer <= 0 || h.hx < 0 || h.hx > ARENA_W || h.hy > GROUND_Y) h.returning = true; }
        else { const a = Math.atan2(h.sy - h.hy, h.sx - h.hx); h.hx += Math.cos(a) * 1150 * dt; h.hy += Math.sin(a) * 1150 * dt; if (h.hit) hero.x = lerp(hero.x, h.hx, clamp(dt * 12, 0, 1)); if (dist(h.hx, h.hy, h.sx, h.sy) < 38) hazards.splice(i, 1); }
      } else if (h.kind === 'cursePool') {
        h.life -= dt; h.tick -= dt;
        if (h.tick <= 0 && hero.grounded && Math.abs(hero.x - h.x) < h.radius) { h.tick = 0.72; damageHero(9, 0); hero.aura = Math.max(0, hero.aura - 12); boss.hp = Math.min(boss.maxHp, boss.hp + 45); }
        if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'timeCut') {
        h.life -= dt; if ((h.timer -= dt) <= 0 && !h.ready) { h.ready = true; AUDIO.playSlash(3); if (!h.hit && dist(hero.x, hero.y - 44, h.x, h.y) < 95) { h.hit = true; damageHero(18, -220); } }
        if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'auraBurst') {
        h.life -= dt; h.r = lerp(32, h.maxR, 1 - clamp(h.life / h.maxLife, 0, 1)); if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'vortex') {
        h.life -= dt; h.tick = (h.tick || 0.55) - dt; const d = dist(hero.x, hero.y - 40, h.x, h.y);
        if (d < h.r + 120 && hero.dashTimer <= 0 && !frozen) hero.x = clamp(hero.x + Math.sign(h.x - hero.x) * h.pull * dt, 45, 1020);
        if (d < 56 && h.tick <= 0) { h.tick = 0.55; damageHero(10, 0); } if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'meteor') {
        h.life -= dt; h.x += h.vx * dt; h.y += h.vy * dt;
        if (!h.hit && dist(hero.x, hero.y - 38, h.x, h.y) < 48) { h.hit = true; damageHero(20, -280); hazards.splice(i, 1); continue; }
        if (h.y >= GROUND_Y - 10) { AUDIO.playSlam(); spawnParts(h.x, GROUND_Y - 6, 16, '#ff2e5b', 320, 4.5, 0.45, 320); hazards.splice(i, 1); continue; }
        if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'annihilationBeam') {
        h.life -= dt; if (!h.firing && (h.telegraph -= dt) <= 0) { h.firing = true; game.shake = Math.max(game.shake, 16); AUDIO.playBurst(); }
        if (h.firing) { h.tick -= dt; if (h.tick <= 0 && Math.abs(hero.x - h.x) < h.width * 0.52) { h.tick = 0.26; damageHero(16, hero.x < h.x ? -320 : 320); } }
        if (h.life <= 0) hazards.splice(i, 1);
      } else if (h.kind === 'riftCut') {
        if ((h.timer -= dt) <= 0) { damageBoss(h.damage, h.x, h.y, false, 0.4); slashes.push({ x: h.x, y: h.y, facing: 1, radius: 52, type: 99, angle: h.angle, life: 0.16, maxLife: 0.16, color: '#d8b4fe', core: '#fff' }); hazards.splice(i, 1); }
      }
    }

    for (let i = slashes.length - 1; i >= 0; i--) if ((slashes[i].life -= dt) <= 0) slashes.splice(i, 1);
    for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.life -= dt; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life <= 0) particles.splice(i, 1); }
    for (let i = floatTexts.length - 1; i >= 0; i--) { const ft = floatTexts[i]; ft.life -= dt; ft.y += ft.vy * dt; ft.vy *= 0.92; if (ft.life <= 0) floatTexts.splice(i, 1); }
    for (let i = floorCracks.length - 1; i >= 0; i--) if ((floorCracks[i].life -= dt) <= 0) floorCracks.splice(i, 1);

    ui.hpFill.style.width = `${(hero.hp / hero.maxHp) * 100}%`; ui.auraFill.style.width = `${(hero.aura / hero.maxAura) * 100}%`;
    const bp = (boss.hp / boss.maxHp) * 100;
    ui.bossFill.style.width = `${bp}%`; ui.bossTrail.style.width = `${(boss.displayHpTrail / boss.maxHp) * 100}%`; ui.bossPct.textContent = `${Math.ceil(bp)}%`;
    ui.bossTag.textContent = boss.id === 'dravos' ? (boss.powerLevel === 2 ? '100% DEVIL' : boss.powerLevel === 1 ? '80% POWER' : '20% POWER') : (boss.state === 'stunned' ? 'STUNNED' : game.phase2 ? 'PHASE II' : 'PHASE I');
    const st = frozen ? 'TIME ZERO' : game.gravityTimer > 0 ? (hero.gravityStage >= 1 ? 'GRAVITY DEFIED' : 'GRAVITY LOCK') : game.curseWorldTimer > 0 ? 'CURSED' : boss.armorBreakTimer > 0 ? 'ARMOR BROKEN' : hero.form >= 4 ? '100% APEX' : '';
    ui.statusPill.textContent = st; ui.statusPill.classList.toggle('visible', !!st);
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#050208'; ctx.fillRect(0, 0, cssW, cssH);
    const sx = game.shake > 0 ? (Math.random() - 0.5) * game.shake * 2.1 : 0, sy = game.shake > 0 ? (Math.random() - 0.5) * game.shake * 2.1 : 0;
    const theme = RBOSS.getTheme(game.state === 'title' ? 'vaelkor' : boss.id);
    ctx.save(); ctx.translate(originX + sx * viewScale, originY + sy * viewScale); ctx.scale(viewScale, viewScale);
    const cam = (hero.x - 400) * 0.04;
    RWORLD.drawSkyAndMoon(ctx, game, theme, cam, ARENA_W, GROUND_Y);
    RWORLD.drawParallaxRuins(ctx, game, theme, cam, GROUND_Y);
    RWORLD.drawArenaFloor(ctx, game, theme, floorCracks, GROUND_Y, ARENA_W, ARENA_H);
    RWORLD.drawAmbientEmbers(ctx, ambientEmbers);
    const drawBossObj = game.state === 'title' ? { ...boss, id: 'vaelkor', x: 870, y: 350, facing: -1, handL: { x: 685, y: 375 }, handR: { x: 1055, y: 370 }, alpha: 1 } : boss;
    RBOSS.drawBoss(ctx, drawBossObj, game, hero, GROUND_Y);
    RWORLD.drawHazards(ctx, hazards, GROUND_Y, game);
    RWORLD.drawAfterimages(ctx, hero); RWORLD.drawShadowTome(ctx, hero, game, SWORD_INFO); RWORLD.drawHero(ctx, hero, game, SWORD_INFO, GROUND_Y);
    RWORLD.drawProjectiles(ctx, projectiles, game); RWORLD.drawSlashes(ctx, slashes); RWORLD.drawParticles(ctx, particles); RWORLD.drawFloatTexts(ctx, floatTexts);
    if (game.gravityTimer > 0) RWORLD.drawGravityOverlay(ctx, hero, game, GROUND_Y, ARENA_W);
    RWORLD.drawStatusOverlays(ctx, game, ARENA_W, ARENA_H);
    if (game.speedLinesAlpha > 0.02) RWORLD.drawSpeedLines(ctx, game, game.speedLinesAlpha, ARENA_W, ARENA_H);
    if (game.flashAlpha > 0.01) { ctx.fillStyle = game.flashColor; ctx.globalAlpha = game.flashAlpha; ctx.fillRect(-200, -200, ARENA_W + 400, ARENA_H + 400); ctx.globalAlpha = 1; }
    ctx.restore();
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
