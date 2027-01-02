/* Roots of Ego V6 — Sharp Layered Devils, Bone Wings, Additive Glow & 3-Form Vaelkor */
window.ROE_RENDER_BOSS = (() => {
  'use strict';

  const ENABLE_PNG_SPRITES = false;
  const spriteCache = {};

  const THEMES = {
    vexar: {
      skyTop: '#070c1a', skyMid: '#132038', skyBot: '#090e1a',
      moon: '#7dd3fc', rim: '#38bdf8', accent: '#ff2e5b',
      floorTop: '#1e2638', floorBot: '#070a12', line: '#475569', fog: 'rgba(56,189,248,0.10)'
    },
    karnok: {
      skyTop: '#120505', skyMid: '#360e08', skyBot: '#180604',
      moon: '#fb923c', rim: '#ff6b1a', accent: '#fde047',
      floorTop: '#301a14', floorBot: '#0d0504', line: '#7c321a', fog: 'rgba(255,107,26,0.13)'
    },
    morveth: {
      skyTop: '#040e0d', skyMid: '#0e2822', skyBot: '#061114',
      moon: '#a3e635', rim: '#84cc16', accent: '#c084fc',
      floorTop: '#16241f', floorBot: '#060a09', line: '#3f6212', fog: 'rgba(132,204,22,0.12)'
    },
    kronath: {
      skyTop: '#060a18', skyMid: '#162240', skyBot: '#0a1020',
      moon: '#e0f2fe', rim: '#67e8f9', accent: '#fbbf24',
      floorTop: '#1e273c', floorBot: '#080c16', line: '#4b5b7a', fog: 'rgba(103,232,249,0.10)'
    },
    dravos: {
      skyTop: '#0e0619', skyMid: '#2a0f3e', skyBot: '#0f0718',
      moon: '#e879f9', rim: '#c026d3', accent: '#ff2e5b',
      floorTop: '#241432', floorBot: '#09050f', line: '#6b21a8', fog: 'rgba(192,38,211,0.12)'
    },
    vaelkor: {
      skyTop: '#050107', skyMid: '#260414', skyBot: '#090208',
      moon: '#ff2e5b', rim: '#ff2e5b', accent: '#f0abfc',
      floorTop: '#210c19', floorBot: '#050105', line: '#6b1432', fog: 'rgba(255,46,91,0.14)'
    }
  };

  function getTheme(id) { return THEMES[id] || THEMES.vaelkor; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function getSprite(key) {
    if (!ENABLE_PNG_SPRITES) return null;
    if (!spriteCache[key]) {
      const img = new Image();
      img._ok = false;
      img.onload = () => { img._ok = true; };
      img.src = `assets/${key}.png`;
      spriteCache[key] = img;
    }
    return spriteCache[key]._ok ? spriteCache[key] : null;
  }

  function poly(ctx, pts, fill, stroke, lw = 1.4) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function glowLine(ctx, x1, y1, x2, y2, col, lw = 3, alpha = 0.65) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = Math.max(0.8, lw * 0.34);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  function glowEye(ctx, x, y, rx, ry, col, trailX = 0, trailY = 0, core = '#fff') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, rx * 3.4);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, rx * 3.4, 0, Math.PI * 2); ctx.fill();
    if (trailX || trailY) {
      ctx.strokeStyle = col; ctx.lineWidth = ry * 1.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + trailX * 0.55, y + trailY * 0.3 - 3, x + trailX, y + trailY); ctx.stroke();
    }
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawGroundShadow(ctx, x, y, groundY, rx, ry) {
    const k = clamp(1 - Math.max(0, groundY - y) / 360, 0.35, 1);
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${0.62 * k})`;
    ctx.beginPath(); ctx.ellipse(x, groundY + 4, rx * k, ry * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBoneWing(ctx, ox, oy, scale, flip, fillDark, fillEdge, rimCol, veinCol, flap, sharp = false) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(flip * scale, scale);
    const g = ctx.createLinearGradient(0, -165, 240, 95);
    g.addColorStop(0, fillDark); g.addColorStop(0.65, fillEdge); g.addColorStop(1, '#050107');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(56, -130 + flap * 0.45, 198, -172 + flap);
    ctx.lineTo(176, -124 + flap * 0.8);
    ctx.quadraticCurveTo(212, -96 + flap * 0.65, 250, -56 + flap * 0.55);
    ctx.quadraticCurveTo(182, -24, 214, 34);
    ctx.quadraticCurveTo(148, 12, 162, 78);
    ctx.quadraticCurveTo(96, 38, 108, 92);
    ctx.quadraticCurveTo(52, 46, 0, 56);
    ctx.closePath(); ctx.fill();
    // Bone upper ridge & talon spur
    ctx.strokeStyle = rimCol; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(56, -130 + flap * 0.45, 198, -172 + flap); ctx.stroke();
    poly(ctx, [[104, -108 + flap * 0.4], [122, -148 + flap * 0.6], [118, -102 + flap * 0.4]], '#1b071c', rimCol, 1.3);
    // Glowing inner membrane veins
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = veinCol; ctx.lineWidth = sharp ? 2.0 : 1.3; ctx.globalAlpha = sharp ? 0.82 : 0.48;
    ctx.beginPath();
    ctx.moveTo(68, -86 + flap * 0.35); ctx.quadraticCurveTo(146, -68 + flap * 0.4, 250, -56 + flap * 0.55);
    ctx.moveTo(54, -58 + flap * 0.25); ctx.quadraticCurveTo(126, -18, 214, 34);
    ctx.moveTo(40, -26); ctx.quadraticCurveTo(100, 22, 162, 78);
    ctx.moveTo(28, 4); ctx.quadraticCurveTo(68, 42, 108, 92);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  /* 1. VEXAR — Agile horned shadow trickster w/ fang mask, glowing scarf & twin serrated daggers */
  function drawVexar(ctx, boss, t) {
    const flash = boss.hitFlash > 0, stun = boss.state === 'stunned';
    const run = Math.abs(boss.vx || 0) > 35 ? Math.sin(t * 17) : 0;
    const c = stun ? 18 : Math.sin(t * 5.2) * 2.5;
    ctx.save();
    if (stun) { ctx.rotate(-0.24); ctx.translate(-10, 12); }

    // Flowing phantom scarf + aura tail
    const wave = Math.sin(t * 10) * 16;
    ctx.fillStyle = '#082f49';
    ctx.beginPath();
    ctx.moveTo(6, -112 + c); ctx.quadraticCurveTo(60, -138 + wave, 118, -88 - wave * 0.6);
    ctx.lineTo(96, -74 - wave * 0.4); ctx.quadraticCurveTo(52, -96, 8, -94 + c); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.4; ctx.stroke();
    poly(ctx, [[12, -104 + c], [76, -66 + wave * 0.5], [108, -28], [44, -64]], '#0c182c', '#ff2e5b', 0.9);

    // Agile armored legs
    poly(ctx, [[-13, -54 + c], [-33 + run * 24, -2], [-9 + run * 24, -2], [3, -48 + c]], '#101828', '#38bdf8', 0.9);
    poly(ctx, [[8, -52 + c], [22 - run * 24, -2], [45 - run * 24, -2], [22, -48 + c]], '#1b263d', '#0f172a', 1);

    // Torso w/ crimson sash & glowing dagger bandolier
    const bg = ctx.createLinearGradient(-30, -124, 38, -36);
    bg.addColorStop(0, flash ? '#bae6fd' : '#243454'); bg.addColorStop(1, '#090d18');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-26, -110 + c); ctx.quadraticCurveTo(8, -116 + c, 28, -104 + c);
    ctx.quadraticCurveTo(46, -68 + c, 38, -34 + c); ctx.quadraticCurveTo(2, -32 + c, -30, -46 + c);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.4; ctx.stroke();
    poly(ctx, [[-27, -64 + c], [32, -59 + c], [29, -48 + c], [-28, -54 + c]], '#e11d48', '#fda4af', 0.8);
    for (let i = 0; i < 3; i++) {
      poly(ctx, [[-20 + i * 11, -88 + c + i * 5], [-9 + i * 11, -72 + c + i * 5], [-14 + i * 11, -69 + c + i * 5]], '#e2e8f0', '#38bdf8', 0.9);
    }

    // Hood + sharp sweeping demon horns
    ctx.fillStyle = '#0e172a';
    ctx.beginPath();
    ctx.moveTo(-23, -106 + c); ctx.quadraticCurveTo(-26, -148 + c, 14, -152 + c);
    ctx.quadraticCurveTo(48, -142 + c, 58, -114 + c); ctx.quadraticCurveTo(32, -100 + c, -23, -106 + c);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.2; ctx.stroke();
    poly(ctx, [[-10, -142 + c], [-40, -184 + c], [-18, -158 + c], [0, -144 + c]], '#1e293b', '#7dd3fc', 1.2);
    poly(ctx, [[10, -144 + c], [0, -188 + c], [18, -158 + c], [24, -142 + c]], '#1e293b', '#ff2e5b', 1.2);

    // Cracked demon mask + glowing fang grin + eye smoke trail
    ctx.fillStyle = flash ? '#fff' : '#f1f5f9';
    ctx.beginPath(); ctx.ellipse(-10, -123 + c, 15, 19, -0.08, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-25, -128 + c], [-8, -122 + c], [-18, -114 + c]], '#05080f', '#38bdf8', 1);
    glowEye(ctx, -16, -121 + c, 3.6, 1.8, '#2dd4bf', 22, -6);
    ctx.strokeStyle = '#05080f'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-22, -111 + c); ctx.quadraticCurveTo(-11, -100 + c, 0, -113 + c); ctx.stroke();
    ctx.fillStyle = '#fff';
    poly(ctx, [[-18, -109 + c], [-16, -103 + c], [-14, -109 + c]], '#fff', null);
    poly(ctx, [[-8, -110 + c], [-6, -104 + c], [-4, -109 + c]], '#fff', null);

    // Off-hand reverse-grip shadow blade + main serrated glowing dagger
    ctx.save(); ctx.translate(22, -78 + c); ctx.rotate(2.35);
    poly(ctx, [[0, -4.5], [-52, -2], [-32, 9], [0, 5.5]], '#1e293b', '#ff2e5b', 1.3);
    glowLine(ctx, -6, 0, -44, -1, '#ff2e5b', 2.2, 0.7);
    ctx.restore();
    const wa = boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35;
    ctx.save(); ctx.translate(-22, -82 + c); ctx.rotate(wa);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, -11, 5, 22);
    poly(ctx, [[0, -6.5], [-68, -2], [-48, 7], [-36, 2], [-22, 9], [0, 6.5]], '#0f172a', '#38bdf8', 1.5);
    glowLine(ctx, -4, 0, -60, -1, '#7dd3fc', 2.6, 0.75);
    ctx.restore();
    ctx.restore();
  }

  /* 2. KARNOK — Towering molten executioner w/ furnace chest, chains & magma great axe */
  function drawKarnok(ctx, boss, t, p2) {
    const flash = boss.hitFlash > 0;
    const step = Math.abs(boss.vx || 0) > 15 ? Math.sin(t * 7.5) : 0;
    const bob = Math.abs(step) * 5, pulse = 0.72 + Math.sin(t * 8) * 0.28;
    ctx.save();

    poly(ctx, [[-38, -86 - bob], [-58 + step * 16, 0], [-14 + step * 16, 0], [-6, -78 - bob]], '#1c1518', '#7c4328', 1.5);
    poly(ctx, [[10, -86 - bob], [14 - step * 16, 0], [58 - step * 16, 0], [44, -78 - bob]], '#150f12', '#572f22', 1.5);
    ctx.fillStyle = p2 ? '#5c1108' : '#300c09';
    ctx.beginPath();
    ctx.moveTo(18, -204 - bob); ctx.quadraticCurveTo(98, -172 - bob, 118, -10);
    ctx.lineTo(78, -32); ctx.lineTo(54, -8); ctx.quadraticCurveTo(32, -46, 12, -86); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = p2 ? '#fde047' : '#f97316'; ctx.lineWidth = 1.4; ctx.stroke();

    const tg = ctx.createLinearGradient(-64, -218, 64, -70);
    tg.addColorStop(0, flash ? '#fed7aa' : (p2 ? '#57261a' : '#3c2a27'));
    tg.addColorStop(0.55, '#1f1515'); tg.addColorStop(1, '#0e0808');
    poly(ctx, [[-62, -192 - bob], [62, -192 - bob], [48, -76 - bob], [-48, -76 - bob]], tg, p2 ? '#fde047' : '#9a3412', 2.2);

    // Blazing furnace ribcage core + chest magma veins
    poly(ctx, [[-30, -168 - bob], [26, -168 - bob], [20, -104 - bob], [-24, -104 - bob]], '#2b0606', p2 ? '#fde047' : '#f97316', 2);
    for (let x = -15; x <= 11; x += 13) {
      glowLine(ctx, x, -160 - bob, x, -110 - bob, p2 ? '#fef08a' : '#fb923c', 5.5, pulse);
    }
    glowLine(ctx, -46, -148 - bob, -26, -128 - bob, '#ff6b1a', 2.5, pulse * 0.8);
    glowLine(ctx, 26, -138 - bob, 48, -118 - bob, '#ff6b1a', 2.5, pulse * 0.8);

    // Massive spiked pauldrons w/ molten vents & jagged horns
    poly(ctx, [[-94, -198 - bob], [-22, -218 - bob], [-20, -150 - bob], [-88, -140 - bob]], '#2e201d', '#fb923c', 1.8);
    poly(ctx, [[22, -218 - bob], [96, -194 - bob], [88, -138 - bob], [20, -150 - bob]], '#221716', '#ea580c', 1.6);
    poly(ctx, [[-72, -206 - bob], [-94, -252 - bob], [-52, -202 - bob]], '#1c100e', '#fde047', 1.3);
    poly(ctx, [[56, -206 - bob], [92, -254 - bob], [76, -196 - bob]], '#1c100e', '#fb923c', 1.3);

    // Horned skull executioner helm + blazing visor eyes
    poly(ctx, [[-36, -198 - bob], [-30, -248 - bob], [0, -266 - bob], [34, -244 - bob], [38, -198 - bob]], '#261a19', '#9a3412', 1.8);
    poly(ctx, [[-30, -222 - bob], [14, -222 - bob], [10, -208 - bob], [-26, -208 - bob]], '#080202', null);
    glowEye(ctx, -15, -215 - bob, 5, 2.2, p2 ? '#fef08a' : '#ff6b1a', 24, -8);
    glowEye(ctx, 2, -215 - bob, 3.8, 1.8, '#fb923c', 16, -6);
    poly(ctx, [[-28, -240 - bob], [-82, -284 - bob], [-54, -246 - bob], [-38, -218 - bob]], '#2d1206', '#fb923c', 1.4);
    poly(ctx, [[24, -240 - bob], [74, -288 - bob], [48, -246 - bob], [34, -220 - bob]], '#200c06', '#ea580c', 1.4);

    // Spiked burning iron chain hook
    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 3.8;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(-62 + i * 2, -124 + i * 17 - bob, 10, 6, 0.3, 0, Math.PI * 2); ctx.stroke();
    }
    poly(ctx, [[-60, -44 - bob], [-42, -16 - bob], [-56, -26 - bob], [-72, -16 - bob]], '#3f3f46', '#fde047', 1.4);

    // Colossal glowing double-bearded molten executioner axe
    ctx.save(); ctx.translate(-34, -148 - bob); ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.65);
    ctx.fillStyle = '#432e26'; ctx.fillRect(-8, -184, 15, 268);
    ctx.fillStyle = '#18181b'; ctx.fillRect(-12, -196, 23, 15);
    const ag = ctx.createLinearGradient(-108, -168, 52, -78);
    ag.addColorStop(0, p2 ? '#fef08a' : '#ff6b1a'); ag.addColorStop(0.28, '#475569'); ag.addColorStop(1, '#18181b');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.moveTo(-4, -172); ctx.quadraticCurveTo(-110, -196, -98, -86);
    ctx.quadraticCurveTo(-44, -106, -4, -96); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = p2 ? '#fef08a' : '#fb923c'; ctx.lineWidth = 2; ctx.stroke();
    glowLine(ctx, -84, -166, -88, -98, p2 ? '#fef08a' : '#ff6b1a', 4, pulse);
    poly(ctx, [[6, -158], [52, -142], [30, -108], [6, -108]], '#27272a', '#fb923c', 1.4);
    ctx.restore();
    ctx.restore();
  }

  /* 3. MORVETH — Eldritch plague arch-sorcerer w/ rune halo, bone ribs & glowing scythe */
  function drawMorveth(ctx, boss, t, p2) {
    const flash = boss.hitFlash > 0, hover = Math.sin(t * 2.4) * 9;
    ctx.save(); ctx.translate(0, hover);
    ctx.save(); ctx.translate(8, -172); ctx.rotate(t * 0.7);
    ctx.strokeStyle = p2 ? '#c084fc' : '#a3e635'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(163,230,53,0.45)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      glowEye(ctx, Math.cos(a) * 88, Math.sin(a) * 88, 4.2, 4.2, i % 2 ? '#c084fc' : '#a3e635');
    }
    ctx.restore();
    const rg = ctx.createLinearGradient(0, -218, 0, 0);
    rg.addColorStop(0, flash ? '#ecfccb' : '#182b25'); rg.addColorStop(0.55, '#0b1416'); rg.addColorStop(1, '#040708');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-32, -186); ctx.quadraticCurveTo(40, -204, 54, -122);
    ctx.lineTo(74, -6 + Math.sin(t * 3) * 8); ctx.lineTo(30, -34); ctx.lineTo(4, -2 + Math.cos(t * 3.4) * 8);
    ctx.lineTo(-24, -30); ctx.lineTo(-68, -8 + Math.sin(t * 2.8) * 8); ctx.lineTo(-38, -126);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = p2 ? '#a855f7' : '#84cc16'; ctx.lineWidth = 1.3; ctx.stroke();
    poly(ctx, [[-20, -172], [6, -172], [-4, -32], [-28, -44]], '#3b0764', '#c084fc', 1.3);
    // Glowing chest soul-core ribs
    for (let i = 0; i < 3; i++) glowLine(ctx, -18, -148 + i * 16, 4, -144 + i * 16, '#a3e635', 2.4, 0.72);
    // Cursed hood, skull beak & eerie green-violet eye trails
    ctx.fillStyle = '#0f1b19';
    ctx.beginPath(); ctx.moveTo(-32, -210); ctx.quadraticCurveTo(-8, -258, 28, -242); ctx.quadraticCurveTo(58, -214, 28, -162); ctx.quadraticCurveTo(-10, -160, -32, -210); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 1.5; ctx.stroke();
    poly(ctx, [[-18, -228], [-44, -264], [-6, -236]], '#1a2e23', '#a3e635', 1.2);
    poly(ctx, [[12, -234], [32, -272], [22, -230]], '#1a2e23', '#c084fc', 1.2);
    poly(ctx, [[-24, -202], [-68, -174], [-34, -178], [-12, -176]], '#d6d3d1', '#3f6212', 1.1);
    glowEye(ctx, -14, -198, 4.6, 2.2, '#a3e635', 28, -8);
    // Massive hooked bone scythe + skull soul lantern
    ctx.save(); ctx.translate(-44, -124); ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.18);
    ctx.strokeStyle = '#3f3126'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 114); ctx.quadraticCurveTo(-12, 8, 6, -104); ctx.stroke();
    poly(ctx, [[4, -96], [-80, -118], [-104, -64], [-62, -90], [2, -76]], '#0c1f16', '#a3e635', 2);
    glowLine(ctx, -74, -110, -96, -68, '#bef264', 3.4, 0.85);
    const lg = ctx.createRadialGradient(-2, -60, 2, -2, -60, 32);
    lg.addColorStop(0, '#ecfccb'); lg.addColorStop(0.45, p2 ? '#c084fc' : '#84cc16'); lg.addColorStop(1, 'rgba(132,204,22,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(-2, -60, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5f5f4'; ctx.beginPath(); ctx.arc(-2, -60, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); ctx.restore();
  }
  /* 4. KRONATH — Shattered Hour time duelist w/ double Roman halo, gears & Chrono Rapier */
  function drawKronath(ctx, boss, t) {
    const flash = boss.hitFlash > 0, freeze = boss._timeFrozen ? 0 : t;
    ctx.save();
    // Double ornate Roman clock halo + floating clock shards
    ctx.save(); ctx.translate(4, -152);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 102, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = i % 3 === 0 ? 3.8 : 1.6;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 76, Math.sin(a) * 76); ctx.lineTo(Math.cos(a) * 100, Math.sin(a) * 100); ctx.stroke();
    }
    ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('XII', 0, -64); ctx.fillText('III', 64, 0); ctx.fillText('VI', 0, 64); ctx.fillText('IX', -64, 0);
    ctx.save(); ctx.rotate(freeze * 0.48); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -70); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.rotate(freeze * 2.4); ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(58, 0); ctx.stroke(); ctx.restore();
    // Floating rotating gear silhouette on shoulder
    ctx.save(); ctx.translate(58, -56); ctx.rotate(-freeze * 1.1);
    ctx.strokeStyle = 'rgba(251,191,36,0.55)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20); ctx.lineTo(Math.cos(a) * 32, Math.sin(a) * 32); ctx.stroke(); }
    ctx.restore();
    ctx.restore();

    poly(ctx, [[-12, -74], [-22, 0], [-6, 0], [0, -70]], '#0b1222', '#334155', 1);
    poly(ctx, [[4, -74], [8, 0], [26, 0], [18, -70]], '#121c34', '#334155', 1);
    const cg = ctx.createLinearGradient(-30, -176, 36, -30);
    cg.addColorStop(0, flash ? '#e0f2fe' : '#1b2c52'); cg.addColorStop(1, '#080e1d');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-26, -162); ctx.lineTo(30, -162);
    ctx.quadraticCurveTo(58, -92, 54, -22); ctx.quadraticCurveTo(20, -56, 0, -56);
    ctx.quadraticCurveTo(-20, -40, -30, -28); ctx.quadraticCurveTo(-22, -104, -26, -162);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.6; ctx.stroke();
    poly(ctx, [[-22, -160], [-24, -188], [24, -184], [20, -158]], '#080e1c', '#fbbf24', 1.5);
    glowLine(ctx, 2, -156, 0, -76, '#67e8f9', 2.2, 0.72);

    // Cracked porcelain mask + glowing eye streak
    ctx.fillStyle = flash ? '#fff' : '#f1f5f9';
    ctx.beginPath(); ctx.ellipse(-2, -198, 16, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(6, -218); ctx.lineTo(-2, -198); ctx.lineTo(8, -184); ctx.stroke();
    glowEye(ctx, -10, -198, 5, 2.2, '#67e8f9', 24, -6);
    poly(ctx, [[-12, -218], [4, -242], [12, -216]], '#1e293b', '#fbbf24', 1.2);

    // Main iconic Chrono Clock-Hand Rapier + ice-blue second-hand dagger
    const wa = boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35;
    ctx.save(); ctx.translate(-22, -124); ctx.rotate(wa);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
    poly(ctx, [[0, -5.5], [-136, 0], [0, 5.5]], '#0f172a', '#fbbf24', 1.5);
    glowLine(ctx, -6, 0, -126, 0, '#67e8f9', 3.2, 0.88);
    ctx.restore();
    ctx.save(); ctx.translate(16, -118); ctx.rotate(0.55 - wa * 0.4);
    poly(ctx, [[0, -4], [-96, 0], [0, 4]], '#1e293b', '#67e8f9', 1.3);
    glowLine(ctx, -6, 0, -86, 0, '#fde047', 2, 0.72);
    ctx.restore();
    ctx.restore();
  }

  /* 5. DRAVOS — Evolving vessel: 20% human -> 80% half-wing scepter -> 100% full devil halberd */
  function drawDravos(ctx, boss, t) {
    const lv = boss.powerLevel || 0, flash = boss.hitFlash > 0;
    const walk = lv < 2 && Math.abs(boss.vx || 0) > 15 ? Math.sin(t * 9) : 0;
    const bob = lv >= 2 ? Math.sin(t * 2.8) * 10 : Math.abs(walk) * 3;
    ctx.save(); ctx.translate(0, bob);

    if (lv === 1) {
      drawBoneWing(ctx, 18, -148, 0.82, 1, '#2d0c42', '#0b0312', '#e879f9', '#d946ef', Math.sin(t * 3.5) * 9, true);
    } else if (lv >= 2) {
      const f = Math.sin(t * 4.2) * 13;
      drawBoneWing(ctx, -18, -152, 1.04, -1, '#3b094e', '#08010d', '#ff2e5b', '#e879f9', f, true);
      drawBoneWing(ctx, 18, -152, 1.04, 1, '#3b094e', '#08010d', '#ff2e5b', '#e879f9', f, true);
      ctx.save(); ctx.translate(0, -196);
      ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 48, -2.5, -0.64); ctx.stroke();
      ctx.restore();
    }

    poly(ctx, [[-12, -88], [-22 + walk * 16, 0], [-6 + walk * 16, 0], [-2, -84]], '#14101c', '#07050c', 1);
    poly(ctx, [[4, -88], [8 - walk * 16, 0], [26 - walk * 16, 0], [18, -84]], '#1e182a', '#07050c', 1);
    const coat = lv >= 2 ? '#16041f' : (lv === 1 ? '#1c0c2a' : '#221a2d');
    const trim = lv >= 2 ? '#ff2e5b' : (lv === 1 ? '#e879f9' : '#a855f7');
    ctx.fillStyle = flash ? '#f5d0fe' : coat;
    ctx.beginPath();
    ctx.moveTo(-25, -162); ctx.lineTo(27, -162);
    ctx.quadraticCurveTo(48 + lv * 10, -86, 44 + lv * 10, -18);
    ctx.lineTo(8, -56); ctx.lineTo(-30 - lv * 7, -18);
    ctx.quadraticCurveTo(-32, -92, -25, -162);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = trim; ctx.lineWidth = 1.7; ctx.stroke();

    if (lv < 2) {
      poly(ctx, [[-10, -162], [10, -162], [2, -112]], '#e5e7eb', '#52525b', 0.9);
      poly(ctx, [[-4, -154], [2, -154], [4, -116], [-6, -116]], '#9f1239', null);
    } else {
      glowLine(ctx, 0, -160, -8, -124, '#ff2e5b', 3.4, 0.9);
      glowLine(ctx, -8, -124, 6, -94, '#ff2e5b', 3, 0.85);
      glowLine(ctx, -18, -138, 18, -128, '#e879f9', 2.4, 0.72);
    }

    if (lv >= 1) {
      const og = ctx.createRadialGradient(40, -138, 2, 40, -138, 26 + lv * 6);
      og.addColorStop(0, '#050108'); og.addColorStop(0.6, lv >= 2 ? '#ff2e5b' : '#d946ef'); og.addColorStop(1, 'rgba(192,38,211,0)');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(40, -138, 26 + lv * 6, 0, Math.PI * 2); ctx.fill();
    }

    poly(ctx, [[-24, -156], [-52, -118], [-44, -108], [-16, -142]], coat, trim, 1.2);
    ctx.fillStyle = lv >= 2 ? '#1b0724' : '#e6bda0';
    ctx.beginPath(); ctx.arc(-50, -112, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(-50, -112); ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : (lv === 0 ? -0.18 : -0.45));
    if (lv === 0) {
      ctx.fillStyle = '#181024'; ctx.fillRect(-3.5, -54, 7, 136);
      ctx.fillStyle = '#a855f7'; ctx.fillRect(-5, -60, 10, 10);
      poly(ctx, [[-3, -54], [0, -82], [3, -54]], '#e2e8f0', '#e879f9', 1.2);
    } else if (lv === 1) {
      ctx.fillStyle = '#241030'; ctx.fillRect(-4, -98, 8, 198);
      poly(ctx, [[0, -98], [-32, -130], [-8, -162], [0, -128]], '#16041f', '#e879f9', 1.8);
      poly(ctx, [[0, -98], [32, -126], [8, -152], [0, -126]], '#16041f', '#c026d3', 1.6);
      glowEye(ctx, 0, -118, 6.5, 6.5, '#e879f9');
    } else {
      ctx.fillStyle = '#120418'; ctx.fillRect(-5, -108, 10, 222);
      poly(ctx, [[-14, -104], [-26, -162], [0, -222], [22, -162], [12, -104]], '#180520', '#ff2e5b', 2);
      glowLine(ctx, 0, -106, 0, -206, '#ff2e5b', 4, 0.9);
      poly(ctx, [[-22, -102], [22, -102], [0, -80]], '#3b0764', '#ff2e5b', 1.5);
    }
    ctx.restore();

    ctx.fillStyle = lv >= 2 ? '#230b2e' : '#ecc5a7';
    ctx.beginPath(); ctx.ellipse(-2, -184, 14, 18, 0, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-16, -188], [-24, -208], [-4, -218], [16, -214], [24, -192], [12, -172], [8, -190], [-4, -196]], '#0c0614', trim, 1);
    if (lv >= 1) poly(ctx, [[-8, -202], [-34, -252], [2, -208]], '#16041f', trim, 1.4);
    if (lv >= 2) poly(ctx, [[10, -202], [38, -256], [4, -208]], '#16041f', trim, 1.4);
    glowEye(ctx, -10, -186, lv >= 1 ? 4.4 : 3.2, 1.8, lv >= 1 ? '#e879f9' : '#ff2e5b', lv >= 1 ? 26 : 12, -6);
    ctx.strokeStyle = lv >= 2 ? '#fda4af' : '#4a2518'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-13, -175); ctx.quadraticCurveTo(-5, -170, 3, -176); ctx.stroke();
    ctx.restore();
  }
  /* 6. VAELKOR — Supreme Sovereign w/ 3 Evolving Demonic Forms (Base / Wrath / Abyssal Final) */
  function drawVaelkorWeapon(ctx, hx, hy, ang, p2, chrono, t, sealLv) {
    const rim = chrono ? '#67e8f9' : (sealLv >= 3 ? '#fde047' : (p2 || sealLv >= 2 ? '#ff2e5b' : '#f43f5e'));
    const core = chrono ? '#a5f3fc' : (sealLv >= 3 ? '#fff1f2' : '#ff2e5b');
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    ctx.fillStyle = '#140414'; ctx.fillRect(-44, -8, 56, 16);
    glowEye(ctx, -48, 0, 10, 10, rim);
    poly(ctx, [[4, -44], [24, -18], [24, 18], [4, 44], [-4, 16], [-4, -16]], '#1a0418', rim, 2.2);
    poly(ctx, [[16, -26], [234, -16], [292, 0], [234, 16], [16, 26]], '#0c0210', rim, 2.4);
    glowLine(ctx, 28, 0, 268, 0, core, sealLv >= 2 ? 7 : 5, 0.78 + Math.sin(t * 14) * 0.2);
    for (let i = 0; i < 4; i++) {
      const rx = 56 + i * 48;
      poly(ctx, [[rx, -18], [rx + 10, -28], [rx + 18, -17]], '#1a0418', rim, 1.3);
      poly(ctx, [[rx, 18], [rx + 10, 28], [rx + 18, 17]], '#1a0418', rim, 1.3);
    }
    ctx.restore();
  }

  function drawVaelkorArm(ctx, sx, sy, hx, hy, flash, t, isRight, boss, p2, chrono, sealLv) {
    const mx = (sx + hx) * 0.5, my = (sy + hy) * 0.5 + 38 + Math.sin(t * 2) * 8;
    const rim = chrono ? '#67e8f9' : (sealLv >= 2 ? '#ff2e5b' : '#f43f5e');
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = '#0e0312'; ctx.lineWidth = 44;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
    ctx.strokeStyle = '#330824'; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rim; ctx.lineWidth = 3.2; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my - 6, hx, hy); ctx.stroke();
    ctx.restore();
    if (isRight) {
      const wpnAng = boss.weaponAngle !== undefined ? boss.weaponAngle : (-2.38 + Math.sin(t * 1.4) * 0.08);
      drawVaelkorWeapon(ctx, hx, hy, wpnAng, p2, chrono, t, sealLv);
    }
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(hy - my, hx - mx));
    ctx.fillStyle = flash ? '#ffe4e6' : '#20071f';
    ctx.beginPath(); ctx.ellipse(8, 0, 36, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(8, 0, 28, -1.1, 1.1); ctx.stroke();
    for (let i = -2; i <= 2; i++) poly(ctx, [[22, i * 10 - 3], [68, i * 14 + 3], [26, i * 10 + 4]], '#0c020f', rim, 1.4);
    ctx.restore();
    if (!isRight) {
      const ox = hx - 22, oy = hy - 36, r = sealLv >= 2 ? 46 : 40;
      const og = ctx.createRadialGradient(ox, oy, 5, ox, oy, r);
      og.addColorStop(0, '#020004'); og.addColorStop(0.45, chrono ? '#0284c7' : '#881337'); og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(ox, oy); ctx.rotate(t * (chrono ? 1.8 : 3.2));
      ctx.strokeStyle = chrono ? '#fde047' : (sealLv >= 2 ? '#fda4af' : '#ff2e5b'); ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 1.45); ctx.stroke();
      ctx.rotate(-t * 5.2); ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 1.2); ctx.stroke();
      ctx.restore();
    }
  }

  function drawVaelkor(ctx, boss, t, p2, chrono) {
    const bx = boss.x, by = boss.y, flash = boss.hitFlash > 0;
    const sealLv = boss.chronoStage || (boss.chronoSealUsed ? 1 : 0);
    const rim = chrono ? '#67e8f9' : (sealLv >= 3 ? '#fde047' : '#ff2e5b');
    const vein = chrono ? '#a5f3fc' : (sealLv >= 2 ? '#ff6b35' : '#ff2e5b');
    const flap = Math.sin(t * (sealLv >= 2 ? 3.2 : 2.3)) * (sealLv >= 2 ? 18 : 14);
    const scale = sealLv >= 3 ? 1.12 : (p2 || sealLv >= 2 ? 1.07 : 1.0);

    // Massive shattered Blood-Eclipse Halo + floating obsidian shards
    ctx.save(); ctx.translate(bx, by - 214);
    ctx.strokeStyle = rim; ctx.lineWidth = sealLv >= 2 ? 4.5 : 3.6;
    ctx.beginPath(); ctx.arc(0, 0, sealLv >= 3 ? 132 : 106, -2.55, -0.59); ctx.stroke();
    if (sealLv >= 2) {
      ctx.strokeStyle = chrono ? '#fde047' : '#ff2e5b'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, sealLv >= 3 ? 152 : 122, 0.25, Math.PI - 0.25); ctx.stroke();
    }
    const shardCnt = sealLv >= 3 ? 9 : (sealLv >= 2 ? 7 : 5);
    for (let i = 0; i < shardCnt; i++) {
      const a = -2.45 + (i / (shardCnt - 1)) * 1.9 + Math.sin(t * 2 + i) * 0.04;
      const r0 = sealLv >= 3 ? 124 : 96, r1 = r0 + 34 + (i % 2) * 14;
      poly(ctx, [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(a + 0.09) * r0, Math.sin(a + 0.09) * r0]], '#160416', rim, 1.4);
    }
    ctx.restore();

    // Stage 2 & 3 thorny Abyssal Roots erupting behind Vaelkor
    if (sealLv >= 2) {
      for (let i = -2; i <= 2; i++) {
        if (i === 0) continue;
        const rx = bx + i * 74, sway = Math.sin(t * 3 + i) * 16;
        poly(ctx, [[rx - 14, by + 28], [rx + i * 42 + sway, by - 255 - Math.abs(i) * 28], [rx + 18, by + 18]], '#120312', sealLv >= 3 ? '#ff2e5b' : '#9f1239', 2);
        glowLine(ctx, rx, by - 10, rx + i * 38 + sway * 0.9, by - 220, vein, 2.4, 0.78);
      }
    }

    // Colossal 2-wing or 4-wing Sovereign
    drawBoneWing(ctx, bx - 44, by - 115, 1.32 * scale, -1, '#180316', '#060108', rim, vein, flap, sealLv >= 1 || p2);
    drawBoneWing(ctx, bx + 44, by - 115, 1.32 * scale, 1, '#180316', '#060108', rim, vein, flap, sealLv >= 1 || p2);
    if (sealLv >= 2) {
      drawBoneWing(ctx, bx - 36, by - 154, 0.94 * scale, -1, '#26041d', '#08010a', '#fde047', '#ff2e5b', -flap * 0.8 + 18, true);
      drawBoneWing(ctx, bx + 36, by - 154, 0.94 * scale, 1, '#26041d', '#08010a', '#fde047', '#ff2e5b', -flap * 0.8 + 18, true);
    }

    // Writhing shadow cape + jagged armor torso + pulsing ribcage singularity core
    const sg = ctx.createLinearGradient(bx, by - 30, bx, by + 178);
    sg.addColorStop(0, '#140314'); sg.addColorStop(1, 'rgba(6,1,8,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(bx - 70, by - 10); ctx.lineTo(bx + 70, by - 10);
    ctx.quadraticCurveTo(bx + 114, by + 90, bx + 132, by + 174); ctx.lineTo(bx - 132, by + 174); ctx.quadraticCurveTo(bx - 114, by + 90, bx - 70, by - 10); ctx.closePath(); ctx.fill();
    const tg = ctx.createLinearGradient(bx - 126, by - 172, bx + 126, by + 30);
    tg.addColorStop(0, flash ? '#ffe4e6' : '#2d0826'); tg.addColorStop(0.5, '#130414'); tg.addColorStop(1, '#060108');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.moveTo(bx - 128, by - 136); ctx.quadraticCurveTo(bx, by - 178, bx + 128, by - 136);
    ctx.quadraticCurveTo(bx + 104, by - 46, bx + 74, by + 18); ctx.quadraticCurveTo(bx, by + 62, bx - 74, by + 18); ctx.quadraticCurveTo(bx - 104, by - 46, bx - 128, by - 136);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = rim; ctx.lineWidth = 2.6; ctx.stroke();
    poly(ctx, [[bx - 154, by - 150], [bx - 64, by - 182], [bx - 52, by - 96], [bx - 136, by - 88]], '#21061c', rim, 2);
    poly(ctx, [[bx + 64, by - 182], [bx + 154, by - 150], [bx + 136, by - 88], [bx + 52, by - 96]], '#21061c', rim, 2);
    // Glowing chest veins & ribcage furnace core
    for (let s = -1; s <= 1; s += 2) {
      glowLine(ctx, bx + s * 30, by - 94, bx + s * 98, by - 124, vein, sealLv >= 2 ? 3.8 : 2.6, 0.85);
      glowLine(ctx, bx + s * 28, by - 62, bx + s * 64, by - 16, vein, 2.6, 0.72);
    }
    const cg = ctx.createRadialGradient(bx, by - 76, 5, bx, by - 76, sealLv >= 3 ? 64 : 50);
    cg.addColorStop(0, '#fff1f2'); cg.addColorStop(0.32, chrono ? '#67e8f9' : '#ff2e5b'); cg.addColorStop(1, 'rgba(255,46,91,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(bx, by - 76, sealLv >= 3 ? 64 : 50, 0, Math.PI * 2); ctx.fill();

    // Terrifying skull-helm head, roaring fang jaw, 4 sweeping horns & multi-eyes
    const jaw = (boss.jawOpen || 0) * 20;
    ctx.fillStyle = flash ? '#ffe4e6' : '#140316';
    ctx.beginPath(); ctx.ellipse(bx, by - 188, 44, 48 + jaw * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 1.6; ctx.stroke();
    if (jaw > 2) {
      ctx.fillStyle = '#450a0a'; ctx.beginPath(); ctx.ellipse(bx, by - 156 + jaw * 0.25, 22, 8 + jaw * 0.44, 0, 0, Math.PI * 2); ctx.fill();
      for (let f = -2; f <= 2; f++) poly(ctx, [[bx + f * 7 - 2, by - 162], [bx + f * 7, by - 152 + jaw * 0.2], [bx + f * 7 + 2, by - 162]], '#fff', null);
    }
    // 4 jagged curved Sovereign horns
    poly(ctx, [[bx - 30, by - 216], [bx - 118, by - 322], [bx - 64, by - 246], [bx - 16, by - 210]], '#1a041a', rim, 1.9);
    poly(ctx, [[bx + 30, by - 216], [bx + 118, by - 322], [bx + 64, by - 246], [bx + 16, by - 210]], '#1a041a', rim, 1.9);
    poly(ctx, [[bx - 18, by - 224], [bx - 64, by - 278], [bx - 28, by - 234]], '#260620', '#fde047', 1.3);
    poly(ctx, [[bx + 18, by - 224], [bx + 64, by - 278], [bx + 28, by - 234]], '#260620', '#fde047', 1.3);
    // Razor-sharp glowing eye flares + Stage 2 extra pair + Stage 3 blazing 3rd eye
    glowEye(ctx, bx - 18, by - 186, 8, 3.2, chrono ? '#67e8f9' : '#ff2e5b', -26, -10);
    glowEye(ctx, bx + 18, by - 186, 8, 3.2, chrono ? '#67e8f9' : '#ff2e5b', 26, -10);
    if (sealLv >= 2) {
      glowEye(ctx, bx - 22, by - 202, 4.5, 2, '#fde047', -16, -8);
      glowEye(ctx, bx + 22, by - 202, 4.5, 2, '#fde047', 16, -8);
    }
    if (sealLv >= 3) glowEye(ctx, bx, by - 212, 6.5, 4, '#ff2e5b', 0, -28);
    if (boss.speakRingTimer > 0) {
      const rp = (t * 2.4) % 1; ctx.strokeStyle = rim; ctx.globalAlpha = 1 - rp; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(bx, by - 166, 28 + rp * 135, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    drawVaelkorArm(ctx, bx - 102, by - 110, (boss.handL || { x: bx - 175 }).x, (boss.handL || { y: by - 45 }).y, flash, t, false, boss, p2, chrono, sealLv);
    drawVaelkorArm(ctx, bx + 102, by - 110, (boss.handR || { x: bx + 175 }).x, (boss.handR || { y: by - 45 }).y, flash, t, true, boss, p2, chrono, sealLv);
  }

  function drawBoss(ctx, boss, game, hero, groundY = 590) {
    const t = game.time || 0, p2 = !!game.phase2;
    const chrono = (game.chronoSealTimer || 0) > 0 || boss.pattern === 'chronoSeal' || boss.pattern === 'chronoHeal';
    boss._timeFrozen = (game.timeFreezeTimer || 0) > 0;
    drawGroundShadow(ctx, boss.x, boss.id === 'vaelkor' ? groundY - 80 : boss.y, groundY, boss.id === 'vaelkor' ? 162 : boss.id === 'karnok' ? 76 : 48, 14);
    const spriteKey = boss.id === 'dravos' ? `dravos_${boss.powerLevel >= 2 ? 100 : boss.powerLevel === 1 ? 80 : 20}` : boss.id;
    const img = getSprite(spriteKey);
    ctx.save();
    if (boss.alpha !== undefined) ctx.globalAlpha = boss.alpha;
    if (img) {
      ctx.translate(boss.x, boss.y); ctx.scale(boss.facing === 1 ? -1 : 1, 1);
      const h = boss.id === 'vaelkor' ? 420 : boss.id === 'karnok' ? 270 : 225;
      ctx.drawImage(img, -(h * 0.45), -h, h * 0.9, h); ctx.restore(); return;
    }
    if (boss.id === 'vaelkor') { drawVaelkor(ctx, boss, t, p2, chrono); ctx.restore(); return; }
    ctx.translate(boss.x, boss.y); ctx.scale(boss.facing === 1 ? -1 : 1, 1);
    if (boss.id === 'vexar') drawVexar(ctx, boss, t);
    else if (boss.id === 'karnok') drawKarnok(ctx, boss, t, p2);
    else if (boss.id === 'morveth') drawMorveth(ctx, boss, t, p2);
    else if (boss.id === 'kronath') drawKronath(ctx, boss, t);
    else if (boss.id === 'dravos') drawDravos(ctx, boss, t);
    ctx.restore();
  }

  return { THEMES, getTheme, drawBoss };
})();
