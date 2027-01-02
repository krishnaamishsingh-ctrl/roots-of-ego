/* Roots of Ego V8 — V4/V5 Sharp Boss Silhouettes, Shadowed Sovereign Vaelkor & Tapered Eye Wisps */
window.ROE_RENDER_BOSS = (() => {
  'use strict';

  /* Flip to true once real transparent anime PNGs are uploaded in assets/ */
  const ENABLE_PNG_SPRITES = false;
  const spriteCache = {};

  const THEMES = {
    vexar: {
      skyTop: '#080e1c', skyMid: '#15233b', skyBot: '#0c1220',
      moon: '#7dd3fc', rim: '#38bdf8', accent: '#f43f5e',
      floorTop: '#212838', floorBot: '#090c14', line: '#3b465e', fog: 'rgba(125,211,252,0.09)'
    },
    karnok: {
      skyTop: '#140706', skyMid: '#33100a', skyBot: '#1a0805',
      moon: '#fb923c', rim: '#ff6b1a', accent: '#fde047',
      floorTop: '#2e1b16', floorBot: '#100705', line: '#70321e', fog: 'rgba(255,107,26,0.11)'
    },
    morveth: {
      skyTop: '#05100e', skyMid: '#0f2822', skyBot: '#081216',
      moon: '#a3e635', rim: '#84cc16', accent: '#c084fc',
      floorTop: '#192520', floorBot: '#070c0a', line: '#3f5a38', fog: 'rgba(132,204,22,0.10)'
    },
    kronath: {
      skyTop: '#080d1d', skyMid: '#182440', skyBot: '#0c1324',
      moon: '#e2e8f0', rim: '#93c5fd', accent: '#fbbf24',
      floorTop: '#20283c', floorBot: '#0a0e18', line: '#52607d', fog: 'rgba(147,197,253,0.09)'
    },
    dravos: {
      skyTop: '#10081c', skyMid: '#28113a', skyBot: '#11091a',
      moon: '#e879f9', rim: '#c026d3', accent: '#fb7185',
      floorTop: '#23172f', floorBot: '#0b0610', line: '#5c3178', fog: 'rgba(192,38,211,0.10)'
    },
    vaelkor: {
      skyTop: '#060208', skyMid: '#240615', skyBot: '#0b030a',
      moon: '#ff2e5b', rim: '#ff2e5b', accent: '#e879f9',
      floorTop: '#200e1b', floorBot: '#070206', line: '#5d1d36', fog: 'rgba(255,46,91,0.12)'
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

  function drawGroundShadow(ctx, x, y, groundY, rx, ry) {
    const k = clamp(1 - Math.max(0, groundY - y) / 340, 0.35, 1);
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${0.56 * k})`;
    ctx.beginPath();
    ctx.ellipse(x, groundY + 4, rx * k, ry * k, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* Smooth tapered flame-mist wisp (zero stiff straight sticks!) */
  function drawSlitEye(ctx, x, y, rx, ry, col, tilt = 0, wispDx = 0, wispDy = 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, rx * 2.9);
    g.addColorStop(0, col);
    g.addColorStop(0.45, 'rgba(0,0,0,0.0)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, rx * 2.9, 0, Math.PI * 2); ctx.fill();

    if (wispDx || wispDy) {
      const len = Math.hypot(wispDx, wispDy) || 1;
      const nx = -wispDy / len, ny = wispDx / len;
      const half = Math.max(1.2, ry * 0.85);
      const wg = ctx.createLinearGradient(x, y, x + wispDx, y + wispDy);
      wg.addColorStop(0, col);
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.52;
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(x + nx * half, y + ny * half);
      ctx.quadraticCurveTo(x + wispDx * 0.5 + nx * (half * 0.4), y + wispDy * 0.5 - 2.2, x + wispDx, y + wispDy);
      ctx.quadraticCurveTo(x + wispDx * 0.5 - nx * (half * 0.35), y + wispDy * 0.5 + 1.2, x - nx * half, y - ny * half);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.translate(x, y); ctx.rotate(tilt);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(-rx, 0); ctx.lineTo(0, -ry); ctx.lineTo(rx, 0); ctx.lineTo(0, ry); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.5, ry * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCurvedWing(ctx, ox, oy, scale, flip, fillDark, fillEdge, rimCol, flap, veinAlpha = 0.22) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(flip * scale, scale);
    const g = ctx.createLinearGradient(0, -148, 228, 86);
    g.addColorStop(0, fillDark); g.addColorStop(0.7, fillEdge); g.addColorStop(1, '#050108');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(62, -124 + flap * 0.5, 190, -162 + flap);
    ctx.quadraticCurveTo(164, -78, 238, -48 + flap * 0.6);
    ctx.quadraticCurveTo(172, -10, 202, 40);
    ctx.quadraticCurveTo(124, 24, 142, 84);
    ctx.quadraticCurveTo(72, 44, 0, 48);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rimCol; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(62, -124 + flap * 0.5, 190, -162 + flap); ctx.stroke();
    poly(ctx, [[104, -102 + flap * 0.42], [116, -126 + flap * 0.5], [114, -96 + flap * 0.4]], fillDark, rimCol, 1);
    ctx.strokeStyle = rimCol; ctx.globalAlpha = veinAlpha; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(58, -72 + flap * 0.3); ctx.quadraticCurveTo(124, -34, 202, 40);
    ctx.moveTo(44, -34); ctx.quadraticCurveTo(98, 12, 142, 84);
    ctx.moveTo(74, -104 + flap * 0.4); ctx.quadraticCurveTo(138, -70, 238, -48 + flap * 0.6);
    ctx.stroke();
    ctx.restore();
  }
  /* 1. VEXAR — Agile horned trickster w/ twin serrated daggers & throwing knives */
  function drawVexar(ctx, boss, t) {
    const flash = boss.hitFlash > 0, stun = boss.state === 'stunned';
    const run = Math.abs(boss.vx || 0) > 35 ? Math.sin(t * 16) : 0;
    const c = stun ? 18 : Math.sin(t * 5) * 2.5;
    ctx.save();
    if (stun) { ctx.rotate(-0.24); ctx.translate(-10, 12); }

    ctx.fillStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.moveTo(6, -110 + c);
    ctx.quadraticCurveTo(58, -128 + Math.sin(t * 9) * 15, 110, -86 + Math.cos(t * 7) * 17);
    ctx.quadraticCurveTo(56, -92, 8, -96 + c);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.2; ctx.stroke();

    poly(ctx, [[-12, -52 + c], [-30 + run * 22, -2], [-9 + run * 22, -2], [2, -48 + c]], '#151b2b', '#090c14', 1);
    poly(ctx, [[8, -50 + c], [22 - run * 22, -2], [42 - run * 22, -2], [20, -48 + c]], '#1f2840', '#090c14', 1);

    const bg = ctx.createLinearGradient(-28, -120, 34, -40);
    bg.addColorStop(0, flash ? '#bae6fd' : '#253352'); bg.addColorStop(1, '#0d121e');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-25, -108 + c); ctx.quadraticCurveTo(6, -114 + c, 26, -104 + c);
    ctx.quadraticCurveTo(42, -70 + c, 36, -38 + c); ctx.quadraticCurveTo(4, -34 + c, -28, -46 + c);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.3; ctx.stroke();
    poly(ctx, [[-25, -62 + c], [29, -58 + c], [27, -49 + c], [-26, -54 + c]], '#be123c', null);
    for (let i = 0; i < 3; i++) {
      poly(ctx, [[-18 + i * 11, -86 + c + i * 5], [-10 + i * 11, -72 + c + i * 5], [-14 + i * 11, -70 + c + i * 5]], '#cbd5e1', '#38bdf8', 0.8);
    }

    ctx.fillStyle = '#11182b';
    ctx.beginPath();
    ctx.moveTo(-21, -106 + c); ctx.quadraticCurveTo(-24, -144 + c, 12, -148 + c);
    ctx.quadraticCurveTo(42, -138 + c, 52, -116 + c); ctx.quadraticCurveTo(30, -102 + c, -21, -106 + c);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.1; ctx.stroke();
    poly(ctx, [[-10, -140 + c], [-32, -176 + c], [-1, -144 + c]], '#172133', '#7dd3fc', 1.2);
    poly(ctx, [[8, -142 + c], [2, -178 + c], [19, -144 + c]], '#172133', '#7dd3fc', 1.2);

    ctx.fillStyle = flash ? '#fff' : '#d8e0ec';
    ctx.beginPath(); ctx.ellipse(-10, -122 + c, 14, 18, -0.08, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-23, -127 + c], [-10, -121 + c], [-19, -114 + c]], '#070b12', '#38bdf8', 1);
    drawSlitEye(ctx, -16, -121 + c, 4.5, 1.9, '#2dd4bf', 0.16, 15, -4);
    ctx.strokeStyle = '#070b12'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-21, -111 + c); ctx.quadraticCurveTo(-11, -102 + c, -1, -112 + c); ctx.stroke();

    ctx.save(); ctx.translate(22, -78 + c); ctx.rotate(2.35);
    poly(ctx, [[0, -4], [-48, -2], [-31, 8], [0, 5]], '#94a3b8', '#f43f5e', 1.2);
    ctx.restore();
    const wa = boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35;
    ctx.save(); ctx.translate(-22, -82 + c); ctx.rotate(wa);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, -10, 4, 20);
    poly(ctx, [[0, -6], [-64, -2], [-46, 6], [-34, 2], [-22, 8], [0, 6]], '#e2e8f0', '#38bdf8', 1.3);
    ctx.restore(); ctx.restore();
  }

  /* 2. KARNOK — Towering molten executioner knight w/ great axe & spiked chain hook */
  function drawKarnok(ctx, boss, t, p2) {
    const flash = boss.hitFlash > 0;
    const step = Math.abs(boss.vx || 0) > 15 ? Math.sin(t * 7.5) : 0;
    const bob = Math.abs(step) * 5;
    ctx.save();

    poly(ctx, [[-36, -84 - bob], [-54 + step * 16, 0], [-14 + step * 16, 0], [-6, -78 - bob]], '#231b1d', '#5c4540', 1.5);
    poly(ctx, [[10, -84 - bob], [14 - step * 16, 0], [56 - step * 16, 0], [42, -78 - bob]], '#191315', '#4c3631', 1.5);
    ctx.fillStyle = p2 ? '#59160a' : '#350f0b';
    ctx.beginPath();
    ctx.moveTo(20, -198 - bob); ctx.quadraticCurveTo(92, -168 - bob, 108, -16);
    ctx.quadraticCurveTo(60, -38, 12, -86); ctx.closePath(); ctx.fill();

    const tg = ctx.createLinearGradient(-58, -214, 58, -70);
    tg.addColorStop(0, flash ? '#fed7aa' : (p2 ? '#5e2e20' : '#463532'));
    tg.addColorStop(0.55, '#271d1d'); tg.addColorStop(1, '#120b0b');
    poly(ctx, [[-58, -188 - bob], [58, -188 - bob], [44, -76 - bob], [-44, -76 - bob]], tg, '#7c5548', 2);

    poly(ctx, [[-28, -164 - bob], [24, -164 - bob], [18, -108 - bob], [-22, -108 - bob]], '#3f0808', p2 ? '#fde047' : '#f97316', 1.8);
    for (let x = -13; x <= 11; x += 12) {
      ctx.fillStyle = p2 ? '#fef08a' : '#fb923c';
      ctx.fillRect(x, -158 - bob, 5, 44);
    }

    poly(ctx, [[-86, -194 - bob], [-22, -214 - bob], [-20, -152 - bob], [-82, -142 - bob]], '#3a2926', '#fb923c', 1.6);
    poly(ctx, [[22, -214 - bob], [90, -190 - bob], [82, -140 - bob], [20, -150 - bob]], '#2a1d1b', '#9a3412', 1.4);
    poly(ctx, [[-70, -206 - bob], [-84, -238 - bob], [-52, -204 - bob]], '#221513', '#fb923c', 1);
    poly(ctx, [[54, -206 - bob], [82, -242 - bob], [72, -198 - bob]], '#221513', '#ea580c', 1);

    poly(ctx, [[-34, -196 - bob], [-28, -242 - bob], [0, -258 - bob], [32, -238 - bob], [36, -196 - bob]], '#2b1e1e', '#7c5548', 1.6);
    poly(ctx, [[-28, -220 - bob], [10, -220 - bob], [6, -210 - bob], [-24, -210 - bob]], '#0d0404', null);
    drawSlitEye(ctx, -12, -215 - bob, 8.5, 2.2, p2 ? '#fef08a' : '#ff6b1a', 0.04, 13, -2);
    poly(ctx, [[-26, -236 - bob], [-72, -274 - bob], [-36, -218 - bob]], '#3d1603', '#fb923c', 1.3);
    poly(ctx, [[22, -238 - bob], [64, -278 - bob], [32, -220 - bob]], '#291108', '#ea580c', 1.3);

    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 3.8;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(-58 + i * 2, -124 + i * 16 - bob, 9, 6, 0.3, 0, Math.PI * 2); ctx.stroke();
    }
    poly(ctx, [[-56, -48 - bob], [-42, -22 - bob], [-54, -30 - bob], [-68, -22 - bob]], '#52525b', '#fb923c', 1.3);

    ctx.save(); ctx.translate(-34, -148 - bob); ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.65);
    ctx.fillStyle = '#52382c'; ctx.fillRect(-7, -174, 13, 252);
    ctx.fillStyle = '#27272a'; ctx.fillRect(-10, -184, 19, 14);
    const ag = ctx.createLinearGradient(-96, -158, 48, -76);
    ag.addColorStop(0, p2 ? '#fef08a' : '#fb923c'); ag.addColorStop(0.32, '#8b95a3'); ag.addColorStop(1, '#2f3640');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.moveTo(-4, -162); ctx.quadraticCurveTo(-98, -182, -88, -88);
    ctx.quadraticCurveTo(-40, -104, -4, -96); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = p2 ? '#fde047' : '#f97316'; ctx.lineWidth = 1.7; ctx.stroke();
    poly(ctx, [[5, -152], [44, -138], [26, -110], [5, -108]], '#46464f', '#fb923c', 1.2);
    ctx.restore(); ctx.restore();
  }

  /* 3. MORVETH — Tall hunched plague sorcerer w/ hooked bone scythe-lantern staff */
  function drawMorveth(ctx, boss, t, p2) {
    const flash = boss.hitFlash > 0, hover = Math.sin(t * 2.4) * 8;
    ctx.save(); ctx.translate(0, hover);

    ctx.save(); ctx.translate(8, -168); ctx.rotate(t * 0.65);
    ctx.strokeStyle = p2 ? 'rgba(192,132,252,0.6)' : 'rgba(163,230,53,0.48)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = i % 2 ? '#a855f7' : '#a3e635';
      ctx.beginPath(); ctx.arc(Math.cos(a) * 82, Math.sin(a) * 82, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    const rg = ctx.createLinearGradient(0, -214, 0, 0);
    rg.addColorStop(0, flash ? '#d9f99d' : '#182824'); rg.addColorStop(0.6, '#0d1419'); rg.addColorStop(1, '#06080a');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-30, -184); ctx.quadraticCurveTo(38, -198, 50, -120);
    ctx.lineTo(68, -12 + Math.sin(t * 3) * 6); ctx.lineTo(28, -32);
    ctx.lineTo(4, -6 + Math.cos(t * 3.4) * 6); ctx.lineTo(-22, -28);
    ctx.lineTo(-60, -12 + Math.sin(t * 2.8) * 6); ctx.lineTo(-36, -125);
    ctx.closePath(); ctx.fill();
    poly(ctx, [[-18, -172], [4, -172], [-4, -34], [-26, -44]], '#4c1d95', '#a855f7', 1.2);

    ctx.fillStyle = '#111b1a';
    ctx.beginPath();
    ctx.moveTo(-30, -206); ctx.quadraticCurveTo(-8, -252, 24, -238);
    ctx.quadraticCurveTo(54, -212, 26, -162); ctx.quadraticCurveTo(-8, -160, -30, -206);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = '#d6d3d1';
    ctx.beginPath();
    ctx.moveTo(-22, -200); ctx.quadraticCurveTo(-52, -190, -64, -176);
    ctx.quadraticCurveTo(-30, -178, -14, -176); ctx.closePath(); ctx.fill();
    drawSlitEye(ctx, -14, -199, 5.2, 2.2, '#a3e635', -0.1, 16, -4);

    ctx.save(); ctx.translate(-42, -122); ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.18);
    ctx.strokeStyle = '#3f3126'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 108); ctx.quadraticCurveTo(-10, 8, 6, -98); ctx.stroke();
    poly(ctx, [[4, -92], [-72, -108], [-92, -62], [-56, -86], [2, -74]], '#16271e', '#a3e635', 1.9);
    const lg = ctx.createRadialGradient(-2, -62, 3, -2, -62, 28);
    lg.addColorStop(0, '#ecfccb'); lg.addColorStop(0.5, p2 ? '#a855f7' : '#84cc16'); lg.addColorStop(1, 'rgba(132,204,22,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(-2, -62, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e7e5e4'; ctx.beginPath(); ctx.arc(-2, -62, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); ctx.restore();
  }
  /* 4. KRONATH — Tall time duelist w/ Roman clock halo & iconic Chrono Rapier */
  function drawKronath(ctx, boss, t) {
    const flash = boss.hitFlash > 0, freeze = boss._timeFrozen ? 0 : t;
    ctx.save();

    ctx.save(); ctx.translate(4, -150);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(147,197,253,0.58)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 76, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = i % 3 === 0 ? 3.5 : 1.5;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 74, Math.sin(a) * 74); ctx.lineTo(Math.cos(a) * 94, Math.sin(a) * 94); ctx.stroke();
    }
    ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('XII', 0, -64); ctx.fillText('III', 64, 0); ctx.fillText('VI', 0, 64); ctx.fillText('IX', -64, 0);
    ctx.save(); ctx.rotate(freeze * 0.45); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -68); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.rotate(freeze * 2.2); ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(56, 0); ctx.stroke(); ctx.restore();
    ctx.restore();

    poly(ctx, [[-12, -74], [-22, 0], [-6, 0], [0, -70]], '#0e1526', '#334155', 1);
    poly(ctx, [[4, -74], [8, 0], [24, 0], [18, -70]], '#141e35', '#334155', 1);
    const cg = ctx.createLinearGradient(-28, -172, 34, -36);
    cg.addColorStop(0, flash ? '#dbeafe' : '#1c2a4b'); cg.addColorStop(1, '#091020');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-24, -162); ctx.lineTo(28, -162);
    ctx.quadraticCurveTo(52, -92, 48, -28); ctx.quadraticCurveTo(18, -58, 0, -56);
    ctx.quadraticCurveTo(-18, -40, -28, -32); ctx.quadraticCurveTo(-22, -104, -24, -162);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5; ctx.stroke();
    poly(ctx, [[-20, -160], [-22, -184], [22, -182], [18, -158]], '#0d1424', '#fbbf24', 1.4);

    ctx.fillStyle = flash ? '#fff' : '#edf2f7';
    ctx.beginPath(); ctx.ellipse(-2, -196, 16, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(4, -214); ctx.lineTo(-2, -198); ctx.lineTo(6, -188); ctx.stroke();
    drawSlitEye(ctx, -10, -198, 5.4, 2.1, '#67e8f9', 0.14, 15, -3);

    const wa = boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35;
    ctx.save(); ctx.translate(-22, -124); ctx.rotate(wa);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
    poly(ctx, [[0, -5], [-128, 0], [0, 5]], '#e0f2fe', '#fbbf24', 1.4);
    ctx.fillStyle = '#67e8f9'; ctx.fillRect(-94, -1.5, 86, 3);
    ctx.restore();
    ctx.save(); ctx.translate(16, -118); ctx.rotate(0.55 - wa * 0.4);
    poly(ctx, [[0, -3.5], [-92, 0], [0, 3.5]], '#cbd5e1', '#67e8f9', 1.2);
    ctx.restore(); ctx.restore();
  }

  /* 5. DRAVOS — Grounded human w/ evolving Cane (20%) -> Scepter (80%) -> Abyssal Halberd (100%) */
  function drawDravos(ctx, boss, t) {
    const lv = boss.powerLevel || 0, flash = boss.hitFlash > 0;
    const walk = lv < 2 && Math.abs(boss.vx || 0) > 15 ? Math.sin(t * 9) : 0;
    const bob = lv >= 2 ? Math.sin(t * 2.8) * 10 : Math.abs(walk) * 3;
    ctx.save(); ctx.translate(0, bob);

    if (lv === 1) {
      drawCurvedWing(ctx, 18, -148, 0.78, 1, '#2b0b3d', '#0c0312', '#d946ef', Math.sin(t * 3.5) * 9, 0.25);
    } else if (lv >= 2) {
      const f = Math.sin(t * 4.2) * 12;
      drawCurvedWing(ctx, -18, -150, 0.98, -1, '#390a4d', '#08020e', '#ff2e5b', f, 0.28);
      drawCurvedWing(ctx, 18, -150, 0.98, 1, '#390a4d', '#08020e', '#ff2e5b', f, 0.28);
    }

    poly(ctx, [[-12, -88], [-22 + walk * 16, 0], [-6 + walk * 16, 0], [-2, -84]], '#16121c', '#09070d', 1);
    poly(ctx, [[4, -88], [8 - walk * 16, 0], [26 - walk * 16, 0], [18, -84]], '#201a2a', '#09070d', 1);

    const coat = lv >= 2 ? '#180522' : (lv === 1 ? '#1e102b' : '#231c2c');
    const trim = lv >= 2 ? '#ff2e5b' : (lv === 1 ? '#d946ef' : '#a855f7');
    ctx.fillStyle = flash ? '#f5d0fe' : coat;
    ctx.beginPath();
    ctx.moveTo(-24, -162); ctx.lineTo(26, -162);
    ctx.quadraticCurveTo(46 + lv * 9, -86, 42 + lv * 10, -22);
    ctx.lineTo(8, -56); ctx.lineTo(-28 - lv * 6, -22);
    ctx.quadraticCurveTo(-30, -92, -24, -162);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = trim; ctx.lineWidth = 1.5; ctx.stroke();

    if (lv < 2) {
      poly(ctx, [[-10, -162], [10, -162], [2, -112]], '#e5e7eb', '#52525b', 0.9);
      poly(ctx, [[-4, -154], [2, -154], [4, -116], [-6, -116]], '#881337', null);
    } else {
      ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(0, -158); ctx.lineTo(-8, -124); ctx.lineTo(6, -98); ctx.stroke();
    }

    if (lv >= 1) {
      const og = ctx.createRadialGradient(38, -138, 2, 38, -138, 22 + lv * 5);
      og.addColorStop(0, '#09020f'); og.addColorStop(0.65, lv >= 2 ? '#ff2e5b' : '#c026d3'); og.addColorStop(1, 'rgba(192,38,211,0)');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(38, -138, 22 + lv * 5, 0, Math.PI * 2); ctx.fill();
    }

    poly(ctx, [[-24, -156], [-52, -118], [-44, -108], [-16, -142]], coat, trim, 1.1);
    ctx.fillStyle = lv >= 2 ? '#1b0724' : '#e6bda0';
    ctx.beginPath(); ctx.arc(-50, -112, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(-50, -112); ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : (lv === 0 ? -0.18 : -0.45));
    if (lv === 0) {
      ctx.fillStyle = '#181024'; ctx.fillRect(-3.5, -52, 7, 134);
      ctx.fillStyle = '#a855f7'; ctx.fillRect(-5, -58, 10, 10);
      poly(ctx, [[-3, -52], [0, -78], [3, -52]], '#cbd5e1', '#d946ef', 1);
    } else if (lv === 1) {
      ctx.fillStyle = '#271333'; ctx.fillRect(-4, -95, 8, 195);
      poly(ctx, [[0, -96], [-28, -128], [-6, -158], [0, -126]], '#1a0624', '#d946ef', 1.6);
      poly(ctx, [[0, -96], [28, -124], [6, -148], [0, -124]], '#1a0624', '#c026d3', 1.4);
      ctx.fillStyle = '#e879f9'; ctx.beginPath(); ctx.arc(0, -116, 7, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#14051a'; ctx.fillRect(-4.5, -105, 9, 215);
      poly(ctx, [[-12, -102], [-22, -155], [0, -212], [18, -155], [10, -102]], '#1d0724', '#ff2e5b', 1.8);
      ctx.fillStyle = '#f43f5e'; ctx.fillRect(-2, -196, 4, 86);
      poly(ctx, [[-18, -100], [18, -100], [0, -82]], '#3b0764', '#ff2e5b', 1.4);
    }
    ctx.restore();

    ctx.fillStyle = lv >= 2 ? '#291233' : '#ecc5a7';
    ctx.beginPath(); ctx.ellipse(-2, -184, 14, 18, 0, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-16, -188], [-22, -206], [-4, -216], [16, -212], [22, -192], [12, -172], [8, -190], [-4, -196]], '#110a1a', trim, 0.9);
    if (lv >= 1) poly(ctx, [[-8, -202], [-28, -242], [2, -208]], '#1f0826', trim, 1.3);
    if (lv >= 2) poly(ctx, [[10, -202], [32, -246], [4, -208]], '#1f0826', trim, 1.3);
    drawSlitEye(ctx, -10, -186, lv >= 1 ? 4.4 : 3.2, 1.6, lv >= 1 ? '#e879f9' : '#be123c', 0.1, lv >= 1 ? 14 : 6, -2);
    ctx.strokeStyle = lv >= 2 ? '#fda4af' : '#4a2518'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-12, -175); ctx.quadraticCurveTo(-5, -172, 2, -176); ctx.stroke();
    ctx.restore();
  }
  /* 6. VAELKOR — Shadowed Menacing Sovereign (No Neon Jaw Outline, No Stiff Eye Sticks!) */
  function drawVaelkorWeapon(ctx, hx, hy, ang, p2, chrono, t, sealLv) {
    const rim = chrono ? '#67e8f9' : (p2 || sealLv >= 2 ? '#ff2e5b' : '#f43f5e');
    const core = chrono ? '#a5f3fc' : '#ff2e5b';
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    ctx.fillStyle = '#140516'; ctx.fillRect(-40, -7, 50, 14);
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(-44, 0, 9.5, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[4, -38], [22, -16], [22, 16], [4, 38], [-2, 14], [-2, -14]], '#1c0519', rim, 1.9);
    poly(ctx, [[14, -22], [224, -13], [274, 0], [224, 13], [14, 22]], '#0e0312', rim, 2.2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = core; ctx.globalAlpha = 0.72 + Math.sin(t * 10) * 0.2;
    ctx.fillRect(28, -3, 206, 6);
    ctx.fillStyle = '#fff1f2'; ctx.fillRect(36, -1.2, 192, 2.4);
    ctx.restore(); ctx.restore();
  }

  function drawVaelkorArm(ctx, sx, sy, hx, hy, flash, t, isRight, boss, p2, chrono, sealLv) {
    const mx = (sx + hx) * 0.5, my = (sy + hy) * 0.5 + 38 + Math.sin(t * 2) * 8;
    const rim = chrono ? '#67e8f9' : '#ff2e5b';
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = '#100414'; ctx.lineWidth = 42;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
    ctx.strokeStyle = '#330824'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
    ctx.strokeStyle = rim; ctx.globalAlpha = 0.34; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my - 8, hx, hy); ctx.stroke();
    ctx.restore();
    if (isRight) {
      drawVaelkorWeapon(ctx, hx, hy, boss.weaponAngle !== undefined ? boss.weaponAngle : (-2.38 + Math.sin(t * 1.4) * 0.08), p2, chrono, t, sealLv);
    }
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(hy - my, hx - mx));
    ctx.fillStyle = flash ? '#ffe4e6' : '#210720';
    ctx.beginPath(); ctx.ellipse(8, 0, 32, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(8, 0, 26, -1.1, 1.1); ctx.stroke();
    for (let i = -2; i <= 2; i++) poly(ctx, [[22, i * 10 - 3], [62, i * 13 + 3], [26, i * 10 + 4]], '#0e0310', rim, 1.2);
    ctx.restore();
    if (!isRight) {
      const ox = hx - 22, oy = hy - 34;
      const og = ctx.createRadialGradient(ox, oy, 4, ox, oy, 40);
      og.addColorStop(0, '#040107'); og.addColorStop(0.5, chrono ? '#0284c7' : '#581c87'); og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ox, oy, 40, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(ox, oy); ctx.rotate(t * (chrono ? 1.8 : 2.6));
      ctx.strokeStyle = chrono ? '#fde047' : '#ff2e5b'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 1.45); ctx.stroke();
      ctx.restore();
    }
  }

  function drawVaelkor(ctx, boss, t, p2, chrono) {
    const bx = boss.x, by = boss.y, flash = boss.hitFlash > 0;
    const sealLv = boss.chronoStage || (boss.chronoSealUsed ? 1 : 0);
    const rim = chrono ? '#67e8f9' : (p2 || sealLv >= 2 ? '#ff2e5b' : '#be123c');
    const flap = Math.sin(t * 2.2) * 14;
    const scale = sealLv >= 3 ? 1.09 : (p2 || sealLv >= 2 ? 1.05 : 1.0);
    const hl = boss.handL || { x: bx - 175, y: by - 45 }, hr = boss.handR || { x: bx + 175, y: by - 45 };

    // Feathered Dark Blood-Eclipse aura behind crown & horns
    const eg = ctx.createRadialGradient(bx, by - 208, 34, bx, by - 208, sealLv >= 3 ? 148 : 122);
    eg.addColorStop(0, 'rgba(4,0,8,0.92)');
    eg.addColorStop(0.68, chrono ? 'rgba(56,189,248,0.22)' : 'rgba(190,18,60,0.26)');
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(bx, by - 208, sealLv >= 3 ? 148 : 122, 0, Math.PI * 2); ctx.fill();

    // Sweeping dark Sovereign wings (+ Stage 3 lower abyssal wing fins)
    drawCurvedWing(ctx, bx - 44, by - 115, 1.28 * scale, -1, '#180316', '#060108', rim, flap, sealLv >= 2 ? 0.32 : 0.2);
    drawCurvedWing(ctx, bx + 44, by - 115, 1.28 * scale, 1, '#180316', '#060108', rim, flap, sealLv >= 2 ? 0.32 : 0.2);
    if (sealLv >= 3) {
      drawCurvedWing(ctx, bx - 36, by - 68, 0.88 * scale, -1, '#120210', '#040006', '#be123c', -flap * 0.7, 0.26);
      drawCurvedWing(ctx, bx + 36, by - 68, 0.88 * scale, 1, '#120210', '#040006', '#be123c', -flap * 0.7, 0.26);
    }

    const sg = ctx.createLinearGradient(bx, by - 30, bx, by + 168);
    sg.addColorStop(0, '#140414'); sg.addColorStop(1, 'rgba(6,1,8,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(bx - 64, by - 10); ctx.lineTo(bx + 64, by - 10);
    ctx.quadraticCurveTo(bx + 102, by + 84, bx + 122, by + 166); ctx.lineTo(bx - 122, by + 166);
    ctx.quadraticCurveTo(bx - 102, by + 84, bx - 64, by - 10); ctx.closePath(); ctx.fill();

    // Broad armored chest & pauldrons
    const tg = ctx.createLinearGradient(bx - 120, by - 165, bx + 120, by + 30);
    tg.addColorStop(0, flash ? '#ffe4e6' : '#300a28'); tg.addColorStop(0.46, '#160518'); tg.addColorStop(1, '#070109');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.moveTo(bx - 120, by - 134); ctx.quadraticCurveTo(bx, by - 172, bx + 120, by - 134);
    ctx.quadraticCurveTo(bx + 98, by - 46, bx + 70, by + 16); ctx.quadraticCurveTo(bx, by + 58, bx - 70, by + 16);
    ctx.quadraticCurveTo(bx - 98, by - 46, bx - 120, by - 134);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = rim; ctx.lineWidth = 2.0; ctx.stroke();
    poly(ctx, [[bx - 144, by - 148], [bx - 62, by - 176], [bx - 52, by - 96], [bx - 128, by - 88]], '#21071c', rim, 1.6);
    poly(ctx, [[bx + 62, by - 176], [bx + 144, by - 148], [bx + 128, by - 88], [bx + 52, by - 96]], '#21071c', rim, 1.6);

    const cg = ctx.createRadialGradient(bx, by - 76, 4, bx, by - 76, sealLv >= 2 ? 54 : 44);
    cg.addColorStop(0, '#fff1f2'); cg.addColorStop(0.35, chrono ? '#67e8f9' : '#ff2e5b'); cg.addColorStop(1, 'rgba(255,46,91,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(bx, by - 76, sealLv >= 2 ? 54 : 44, 0, Math.PI * 2); ctx.fill();
    if (sealLv >= 2) {
      ctx.strokeStyle = chrono ? '#67e8f9' : '#ff2e5b'; ctx.globalAlpha = 0.68; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.moveTo(bx - 28, by - 92); ctx.lineTo(bx - 76, by - 116); ctx.moveTo(bx + 28, by - 92); ctx.lineTo(bx + 76, by - 116); ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Raised obsidian collar seamlessly cradling the shadowed Sovereign face
    poly(ctx, [[bx - 66, by - 152], [bx - 52, by - 204], [bx - 22, by - 166], [bx + 22, by - 166], [bx + 52, by - 204], [bx + 66, by - 152]], '#0b020c', '#2e0824', 1.4);

    // Shadow-draped demon skull-helm (gradient fade, NO neon outline around jaw!)
    const jaw = clamp(boss.jawOpen || 0, 0, 1) * 14;
    const hg = ctx.createLinearGradient(bx, by - 236, bx, by - 140);
    hg.addColorStop(0, flash ? '#ffe4e6' : '#1f0620'); hg.addColorStop(0.55, '#09020a'); hg.addColorStop(1, '#020004');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(bx, by - 234);
    ctx.quadraticCurveTo(bx + 42, by - 218, bx + 38, by - 172);
    ctx.quadraticCurveTo(bx + 24, by - 142 + jaw * 0.35, bx, by - 134 + jaw * 0.55);
    ctx.quadraticCurveTo(bx - 24, by - 142 + jaw * 0.35, bx - 38, by - 172);
    ctx.quadraticCurveTo(bx - 42, by - 218, bx, by - 234);
    ctx.closePath(); ctx.fill();

    // Dark obsidian horns rooted organically at temples w/ faint outer rim
    poly(ctx, [[bx - 24, by - 218], [bx - 114, by - 322], [bx - 76, by - 252], [bx - 50, by - 232], [bx - 10, by - 210]], '#110312', '#4c1030', 1.4);
    poly(ctx, [[bx + 24, by - 218], [bx + 114, by - 322], [bx + 76, by - 252], [bx + 50, by - 232], [bx + 10, by - 210]], '#110312', '#4c1030', 1.4);
    ctx.strokeStyle = rim; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(bx - 24, by - 218); ctx.quadraticCurveTo(bx - 78, by - 270, bx - 114, by - 322);
    ctx.moveTo(bx + 24, by - 218); ctx.quadraticCurveTo(bx + 78, by - 270, bx + 114, by - 322); ctx.stroke();
    ctx.globalAlpha = 1;

    // Subtle crest shadow brow plate + deep recessed pitch-black eye sockets
    poly(ctx, [[bx - 36, by - 204], [bx, by - 186], [bx + 36, by - 204], [bx + 28, by - 182], [bx, by - 174], [bx - 28, by - 182]], '#030005', null);
    if (jaw > 2.8) {
      poly(ctx, [[bx - 15, by - 156], [bx, by - 152 + jaw * 0.6], [bx + 15, by - 156], [bx, by - 160]], '#290312', null);
      poly(ctx, [[bx - 8, by - 158], [bx - 6, by - 150], [bx - 4, by - 158]], '#e2e8f0', null);
      poly(ctx, [[bx + 4, by - 158], [bx + 6, by - 150], [bx + 8, by - 158]], '#e2e8f0', null);
    }
    const eyeCol = chrono ? '#67e8f9' : '#ff2e5b';
    drawSlitEye(ctx, bx - 16, by - 186, 10.5, 2.5, eyeCol, 0.28, -9, -6);
    drawSlitEye(ctx, bx + 16, by - 186, 10.5, 2.5, eyeCol, -0.28, 9, -6);

    if (boss.speakRingTimer > 0) {
      const rp = (t * 2.4) % 1; ctx.strokeStyle = rim; ctx.globalAlpha = (1 - rp) * 0.85; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(bx, by - 166, 26 + rp * 120, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    drawVaelkorArm(ctx, bx - 98, by - 110, hl.x, hl.y, flash, t, false, boss, p2, chrono, sealLv);
    drawVaelkorArm(ctx, bx + 98, by - 110, hr.x, hr.y, flash, t, true, boss, p2, chrono, sealLv);
  }

  function drawBoss(ctx, boss, game, hero, groundY = 590) {
    const t = game.time || 0, p2 = !!game.phase2;
    const chrono = (game.chronoSealTimer || 0) > 0 || boss.pattern === 'chronoSeal' || boss.pattern === 'chronoHeal';
    boss._timeFrozen = (game.timeFreezeTimer || 0) > 0;
    drawGroundShadow(ctx, boss.x, boss.id === 'vaelkor' ? groundY - 80 : boss.y, groundY, boss.id === 'vaelkor' ? 148 : boss.id === 'karnok' ? 72 : 46, 13);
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
