/* Roots of Ego V4 — Sharp Solid Boss Silhouettes, Iconic Weapons & PNG Sprite Slots */
window.ROE_RENDER_BOSS = (() => {
  'use strict';

  /* Flip to true once real transparent anime PNGs are uploaded in assets/ */
  const ENABLE_PNG_SPRITES = false;
  const spriteCache = {};

  const THEMES = {
    vexar: {
      skyTop: '#0b1020', skyMid: '#18243a', skyBot: '#101524',
      moon: '#7dd3fc', rim: '#38bdf8', accent: '#f43f5e',
      floorTop: '#242938', floorBot: '#0b0e17', line: '#3b445c', fog: 'rgba(125,211,252,0.08)'
    },
    karnok: {
      skyTop: '#160908', skyMid: '#33120c', skyBot: '#1c0906',
      moon: '#fb923c', rim: '#f97316', accent: '#fde047',
      floorTop: '#2f1d18', floorBot: '#120806', line: '#6e3422', fog: 'rgba(249,115,22,0.10)'
    },
    morveth: {
      skyTop: '#071210', skyMid: '#112a24', skyBot: '#091418',
      moon: '#a3e635', rim: '#84cc16', accent: '#c084fc',
      floorTop: '#1b2621', floorBot: '#090e0c', line: '#3f5a38', fog: 'rgba(132,204,22,0.09)'
    },
    kronath: {
      skyTop: '#0a0f1f', skyMid: '#1a2540', skyBot: '#0f1628',
      moon: '#e2e8f0', rim: '#93c5fd', accent: '#fbbf24',
      floorTop: '#222a3d', floorBot: '#0c101a', line: '#52607d', fog: 'rgba(147,197,253,0.08)'
    },
    dravos: {
      skyTop: '#120b1f', skyMid: '#281438', skyBot: '#130b1c',
      moon: '#d8b4fe', rim: '#c026d3', accent: '#fb7185',
      floorTop: '#251b30', floorBot: '#0d0812', line: '#543a6b', fog: 'rgba(192,38,211,0.09)'
    },
    vaelkor: {
      skyTop: '#08030a', skyMid: '#260818', skyBot: '#0d040c',
      moon: '#f43f5e', rim: '#ff2e5b', accent: '#e879f9',
      floorTop: '#21101d', floorBot: '#080307', line: '#592038', fog: 'rgba(244,63,94,0.11)'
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
    ctx.fillStyle = `rgba(0,0,0,${0.52 * k})`;
    ctx.beginPath();
    ctx.ellipse(x, groundY + 4, rx * k, ry * k, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCurvedWing(ctx, ox, oy, scale, flip, fillDark, fillEdge, rimCol, flap) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(flip * scale, scale);
    const g = ctx.createLinearGradient(0, -145, 225, 85);
    g.addColorStop(0, fillDark);
    g.addColorStop(1, fillEdge);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(62, -122 + flap * 0.5, 186, -158 + flap);
    ctx.quadraticCurveTo(162, -78, 234, -48 + flap * 0.6);
    ctx.quadraticCurveTo(170, -8, 198, 38);
    ctx.quadraticCurveTo(122, 24, 138, 82);
    ctx.quadraticCurveTo(70, 44, 0, 46);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rimCol; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(62, -122 + flap * 0.5, 186, -158 + flap);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(58, -72 + flap * 0.3); ctx.quadraticCurveTo(124, -34, 198, 38);
    ctx.moveTo(44, -34); ctx.quadraticCurveTo(98, 12, 138, 82);
    ctx.moveTo(74, -104 + flap * 0.4); ctx.quadraticCurveTo(138, -70, 234, -48 + flap * 0.6);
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
    ctx.quadraticCurveTo(58, -128 + Math.sin(t * 9) * 15, 108, -86 + Math.cos(t * 7) * 17);
    ctx.quadraticCurveTo(56, -92, 8, -96 + c);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1; ctx.stroke();

    poly(ctx, [[-12, -52 + c], [-30 + run * 22, -2], [-9 + run * 22, -2], [2, -48 + c]], '#151b2b', '#090c14', 1);
    poly(ctx, [[8, -50 + c], [22 - run * 22, -2], [42 - run * 22, -2], [20, -48 + c]], '#1f2840', '#090c14', 1);

    const bg = ctx.createLinearGradient(-28, -120, 34, -40);
    bg.addColorStop(0, flash ? '#bae6fd' : '#253352'); bg.addColorStop(1, '#0e1320');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-25, -108 + c); ctx.quadraticCurveTo(6, -114 + c, 26, -104 + c);
    ctx.quadraticCurveTo(42, -70 + c, 36, -38 + c); ctx.quadraticCurveTo(4, -34 + c, -28, -46 + c);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.2; ctx.stroke();
    poly(ctx, [[-25, -62 + c], [29, -58 + c], [27, -49 + c], [-26, -54 + c]], '#be123c', null);
    // Bandolier of 3 throwing knives across chest
    for (let i = 0; i < 3; i++) {
      poly(ctx, [[-18 + i * 11, -86 + c + i * 5], [-10 + i * 11, -72 + c + i * 5], [-14 + i * 11, -70 + c + i * 5]], '#cbd5e1', '#38bdf8', 0.8);
    }

    ctx.fillStyle = '#141c30';
    ctx.beginPath();
    ctx.moveTo(-21, -106 + c); ctx.quadraticCurveTo(-24, -144 + c, 12, -148 + c);
    ctx.quadraticCurveTo(42, -138 + c, 52, -116 + c); ctx.quadraticCurveTo(30, -102 + c, -21, -106 + c);
    ctx.closePath(); ctx.fill();
    poly(ctx, [[-10, -140 + c], [-30, -174 + c], [-1, -144 + c]], '#1e293b', '#7dd3fc', 1.1);
    poly(ctx, [[8, -142 + c], [2, -176 + c], [19, -144 + c]], '#1e293b', '#7dd3fc', 1.1);

    ctx.fillStyle = flash ? '#fff' : '#e2e8f0';
    ctx.beginPath(); ctx.ellipse(-10, -122 + c, 14, 18, -0.08, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-23, -126 + c], [-11, -121 + c], [-19, -115 + c]], '#090d16', '#38bdf8', 0.9);
    ctx.fillStyle = '#2dd4bf'; ctx.beginPath(); ctx.arc(-16, -121 + c, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#090d16'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-21, -111 + c); ctx.quadraticCurveTo(-11, -102 + c, -1, -112 + c); ctx.stroke();

    // Off-hand reverse-grip shadow blade
    ctx.save(); ctx.translate(22, -78 + c); ctx.rotate(2.35);
    poly(ctx, [[0, -4], [-46, -2], [-30, 8], [0, 5]], '#94a3b8', '#f43f5e', 1.1);
    ctx.restore();
    // Front hand main serrated rogue dagger
    const wa = boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35;
    ctx.save(); ctx.translate(-22, -82 + c); ctx.rotate(wa);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, -10, 4, 20);
    poly(ctx, [[0, -6], [-62, -2], [-44, 6], [-34, 2], [-22, 8], [0, 6]], '#e2e8f0', '#38bdf8', 1.2);
    ctx.restore();
    ctx.restore();
  }
  /* 2. KARNOK — Towering molten executioner knight w/ great axe & spiked chain hook */
  function drawKarnok(ctx, boss, t, p2) {
    const flash = boss.hitFlash > 0;
    const step = Math.abs(boss.vx || 0) > 15 ? Math.sin(t * 7.5) : 0;
    const bob = Math.abs(step) * 5;
    ctx.save();

    poly(ctx, [[-36, -84 - bob], [-54 + step * 16, 0], [-14 + step * 16, 0], [-6, -78 - bob]], '#261e20', '#57433f', 1.5);
    poly(ctx, [[10, -84 - bob], [14 - step * 16, 0], [56 - step * 16, 0], [42, -78 - bob]], '#1c1517', '#4a3531', 1.5);
    ctx.fillStyle = p2 ? '#59160a' : '#3b110d';
    ctx.beginPath();
    ctx.moveTo(20, -198 - bob); ctx.quadraticCurveTo(92, -168 - bob, 108, -16);
    ctx.quadraticCurveTo(60, -38, 12, -86); ctx.closePath(); ctx.fill();

    const tg = ctx.createLinearGradient(-58, -214, 58, -70);
    tg.addColorStop(0, flash ? '#fed7aa' : (p2 ? '#613426' : '#4a3936'));
    tg.addColorStop(0.55, '#2b2020'); tg.addColorStop(1, '#160e0e');
    poly(ctx, [[-58, -188 - bob], [58, -188 - bob], [44, -76 - bob], [-44, -76 - bob]], tg, '#7c5548', 2);

    poly(ctx, [[-28, -164 - bob], [24, -164 - bob], [18, -108 - bob], [-22, -108 - bob]], '#450a0a', p2 ? '#fde047' : '#f97316', 1.8);
    for (let x = -13; x <= 11; x += 12) {
      ctx.fillStyle = p2 ? '#fef08a' : '#fb923c';
      ctx.fillRect(x, -158 - bob, 5, 44);
    }

    // Spiked heavy pauldrons with magma vent slits
    poly(ctx, [[-86, -194 - bob], [-22, -214 - bob], [-20, -152 - bob], [-82, -142 - bob]], '#3d2c29', '#fb923c', 1.6);
    poly(ctx, [[22, -214 - bob], [90, -190 - bob], [82, -140 - bob], [20, -150 - bob]], '#2d1f1d', '#9a3412', 1.4);
    poly(ctx, [[-70, -206 - bob], [-84, -238 - bob], [-52, -204 - bob]], '#261816', '#fb923c', 1);
    poly(ctx, [[54, -206 - bob], [82, -242 - bob], [72, -198 - bob]], '#261816', '#ea580c', 1);

    poly(ctx, [[-34, -196 - bob], [-28, -242 - bob], [0, -258 - bob], [32, -238 - bob], [36, -196 - bob]], '#2f2221', '#7c5548', 1.6);
    poly(ctx, [[-28, -220 - bob], [10, -220 - bob], [6, -211 - bob], [-24, -211 - bob]], '#110606', null);
    ctx.fillStyle = p2 ? '#fffbeb' : '#fde047'; ctx.fillRect(-22, -218 - bob, 22, 4);
    poly(ctx, [[-26, -236 - bob], [-72, -272 - bob], [-36, -218 - bob]], '#451a03', '#fb923c', 1.2);
    poly(ctx, [[22, -238 - bob], [64, -278 - bob], [32, -220 - bob]], '#30140a', '#ea580c', 1.2);

    // Hanging spiked iron chain hook from front gauntlet
    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 3.8;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(-58 + i * 2, -124 + i * 16 - bob, 9, 6, 0.3, 0, Math.PI * 2); ctx.stroke();
    }
    poly(ctx, [[-56, -48 - bob], [-42, -22 - bob], [-54, -30 - bob], [-68, -22 - bob]], '#52525b', '#fb923c', 1.3);

    // Massive double-bearded molten executioner axe
    ctx.save();
    ctx.translate(-34, -148 - bob);
    ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.65);
    ctx.fillStyle = '#573d31'; ctx.fillRect(-7, -172, 13, 250);
    ctx.fillStyle = '#27272a'; ctx.fillRect(-10, -182, 19, 14);
    const ag = ctx.createLinearGradient(-96, -158, 48, -76);
    ag.addColorStop(0, p2 ? '#fef08a' : '#fb923c'); ag.addColorStop(0.32, '#9ca3af'); ag.addColorStop(1, '#374151');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.moveTo(-4, -162); ctx.quadraticCurveTo(-98, -182, -88, -88);
    ctx.quadraticCurveTo(-40, -104, -4, -96); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = p2 ? '#fde047' : '#f97316'; ctx.lineWidth = 1.6; ctx.stroke();
    // Rear beard spike
    poly(ctx, [[5, -152], [44, -138], [26, -110], [5, -108]], '#52525b', '#fb923c', 1.2);
    ctx.restore();
    ctx.restore();
  }

  /* 3. MORVETH — Tall hunched plague sorcerer w/ hooked bone scythe-lantern staff */
  function drawMorveth(ctx, boss, t, p2) {
    const flash = boss.hitFlash > 0, hover = Math.sin(t * 2.4) * 8;
    ctx.save();
    ctx.translate(0, hover);

    ctx.save();
    ctx.translate(8, -168); ctx.rotate(t * 0.65);
    ctx.strokeStyle = p2 ? 'rgba(192,132,252,0.58)' : 'rgba(163,230,53,0.45)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = i % 2 ? '#a855f7' : '#a3e635';
      ctx.beginPath(); ctx.arc(Math.cos(a) * 82, Math.sin(a) * 82, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    const rg = ctx.createLinearGradient(0, -214, 0, 0);
    rg.addColorStop(0, flash ? '#d9f99d' : '#1b2b27');
    rg.addColorStop(0.6, '#0f161b'); rg.addColorStop(1, '#080a0d');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-30, -184); ctx.quadraticCurveTo(38, -198, 50, -120);
    ctx.lineTo(68, -12 + Math.sin(t * 3) * 6); ctx.lineTo(28, -32);
    ctx.lineTo(4, -6 + Math.cos(t * 3.4) * 6); ctx.lineTo(-22, -28);
    ctx.lineTo(-60, -12 + Math.sin(t * 2.8) * 6); ctx.lineTo(-36, -125);
    ctx.closePath(); ctx.fill();
    poly(ctx, [[-18, -172], [4, -172], [-4, -34], [-26, -44]], '#4c1d95', '#a855f7', 1.2);

    ctx.fillStyle = '#131d1c';
    ctx.beginPath();
    ctx.moveTo(-30, -206); ctx.quadraticCurveTo(-8, -252, 24, -238);
    ctx.quadraticCurveTo(54, -212, 26, -162); ctx.quadraticCurveTo(-8, -160, -30, -206);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#d6d3d1';
    ctx.beginPath();
    ctx.moveTo(-22, -200); ctx.quadraticCurveTo(-52, -190, -64, -176);
    ctx.quadraticCurveTo(-30, -178, -14, -176); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a3e635'; ctx.beginPath(); ctx.arc(-14, -199, 4.4, 0, Math.PI * 2); ctx.fill();

    // Hooked plague scythe-staff w/ glowing spore skull lantern
    ctx.save();
    ctx.translate(-42, -122); ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.18);
    ctx.strokeStyle = '#3f3126'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 108); ctx.quadraticCurveTo(-10, 8, 6, -98); ctx.stroke();
    // Jagged green-bone scythe blade arching from top of staff
    poly(ctx, [[4, -92], [-72, -108], [-92, -62], [-56, -86], [2, -74]], '#1a2e23', '#a3e635', 1.8);
    const lg = ctx.createRadialGradient(-2, -62, 3, -2, -62, 26);
    lg.addColorStop(0, '#ecfccb'); lg.addColorStop(0.5, p2 ? '#a855f7' : '#84cc16'); lg.addColorStop(1, 'rgba(132,204,22,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(-2, -62, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e7e5e4'; ctx.beginPath(); ctx.arc(-2, -62, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  /* 4. KRONATH — Tall time duelist w/ Roman clock halo & iconic Chrono Rapier */
  function drawKronath(ctx, boss, t) {
    const flash = boss.hitFlash > 0, freeze = boss._timeFrozen ? 0 : t;
    ctx.save();

    ctx.save();
    ctx.translate(4, -150);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(147,197,253,0.55)'; ctx.lineWidth = 1.6;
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

    poly(ctx, [[-12, -74], [-22, 0], [-6, 0], [0, -70]], '#0f172a', '#334155', 1);
    poly(ctx, [[4, -74], [8, 0], [24, 0], [18, -70]], '#162038', '#334155', 1);
    const cg = ctx.createLinearGradient(-28, -172, 34, -36);
    cg.addColorStop(0, flash ? '#dbeafe' : '#1e2c4f'); cg.addColorStop(1, '#0c1324');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-24, -162); ctx.lineTo(28, -162);
    ctx.quadraticCurveTo(52, -92, 48, -28); ctx.quadraticCurveTo(18, -58, 0, -56);
    ctx.quadraticCurveTo(-18, -40, -28, -32); ctx.quadraticCurveTo(-22, -104, -24, -162);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5; ctx.stroke();
    poly(ctx, [[-20, -160], [-22, -184], [22, -182], [18, -158]], '#0f172a', '#fbbf24', 1.4);

    ctx.fillStyle = flash ? '#fff' : '#f1f5f9';
    ctx.beginPath(); ctx.ellipse(-2, -196, 16, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(4, -214); ctx.lineTo(-2, -198); ctx.lineTo(6, -188); ctx.stroke();
    ctx.fillStyle = '#67e8f9'; ctx.beginPath(); ctx.ellipse(-10, -198, 5.2, 2.5, 0.2, 0, Math.PI * 2); ctx.fill();

    // Main iconic Chrono Clock-Hand Rapier (stolen by hero after Gate 4!)
    const wa = boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35;
    ctx.save(); ctx.translate(-22, -124); ctx.rotate(wa);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
    poly(ctx, [[0, -5], [-128, 0], [0, 5]], '#e0f2fe', '#fbbf24', 1.4);
    ctx.fillStyle = '#67e8f9'; ctx.fillRect(-94, -1.5, 86, 3);
    ctx.restore();
    // Ice-blue second-hand dagger
    ctx.save(); ctx.translate(16, -118); ctx.rotate(0.55 - wa * 0.4);
    poly(ctx, [[0, -3.5], [-92, 0], [0, 3.5]], '#cbd5e1', '#67e8f9', 1.2);
    ctx.restore();
    ctx.restore();
  }
  /* 5. DRAVOS — Grounded human w/ evolving Gravity Cane (20%) -> Scepter (80%) -> Greatsword (100%) */
  function drawDravos(ctx, boss, t) {
    const lv = boss.powerLevel || 0, flash = boss.hitFlash > 0;
    const walk = lv < 2 && Math.abs(boss.vx || 0) > 15 ? Math.sin(t * 9) : 0;
    const bob = lv >= 2 ? Math.sin(t * 2.8) * 10 : Math.abs(walk) * 3;
    ctx.save(); ctx.translate(0, bob);

    if (lv === 1) {
      drawCurvedWing(ctx, 18, -148, 0.76, 1, '#2d0c3f', '#0d0414', '#d946ef', Math.sin(t * 3.5) * 9);
    } else if (lv >= 2) {
      const f = Math.sin(t * 4.2) * 12;
      drawCurvedWing(ctx, -18, -150, 0.96, -1, '#3b0b4f', '#09020f', '#ff2e5b', f);
      drawCurvedWing(ctx, 18, -150, 0.96, 1, '#3b0b4f', '#09020f', '#ff2e5b', f);
    }

    poly(ctx, [[-12, -88], [-22 + walk * 16, 0], [-6 + walk * 16, 0], [-2, -84]], '#18141f', '#09070d', 1);
    poly(ctx, [[4, -88], [8 - walk * 16, 0], [26 - walk * 16, 0], [18, -84]], '#221c2c', '#09070d', 1);

    const coat = lv >= 2 ? '#1a0624' : (lv === 1 ? '#1e102b' : '#251e2e');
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

    // Off-hand dark gravity orb when at 80% / 100%
    if (lv >= 1) {
      const og = ctx.createRadialGradient(38, -138, 2, 38, -138, 22 + lv * 5);
      og.addColorStop(0, '#09020f'); og.addColorStop(0.65, lv >= 2 ? '#ff2e5b' : '#c026d3'); og.addColorStop(1, 'rgba(192,38,211,0)');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(38, -138, 22 + lv * 5, 0, Math.PI * 2); ctx.fill();
    }

    // Front arm & evolving weapon: Cane-Blade (20%) -> Scepter (80%) -> Abyssal Halberd (100%)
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
    ctx.fillStyle = lv >= 1 ? '#e879f9' : '#be123c'; ctx.fillRect(-13, -187, 7, 3);
    ctx.strokeStyle = lv >= 2 ? '#fda4af' : '#4a2518'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-12, -175); ctx.quadraticCurveTo(-5, -172, 2, -176); ctx.stroke();
    ctx.restore();
  }

  /* 6. VAELKOR — Colossal King w/ Eclipse Greatsword, Crown Halo & Singularity/Chrono Orb */
  function drawVaelkorWeapon(ctx, hx, hy, ang, p2, chrono, t) {
    const rim = chrono ? '#67e8f9' : (p2 ? '#ff2e5b' : '#f43f5e');
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    ctx.fillStyle = '#18071a'; ctx.fillRect(-38, -7, 48, 14);
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(-42, 0, 10, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[4, -36], [20, -16], [20, 16], [4, 36], [0, 14], [0, -14]], '#21061c', rim, 1.8);
    poly(ctx, [[14, -22], [218, -14], [268, 0], [218, 14], [14, 22]], '#120416', rim, 2.2);
    ctx.fillStyle = chrono ? '#a5f3fc' : (p2 ? '#ffe4e6' : '#ff2e5b');
    ctx.globalAlpha = 0.72 + Math.sin(t * 10) * 0.2;
    ctx.fillRect(26, -3, 198, 6);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawVaelkorArm(ctx, sx, sy, hx, hy, flash, t, isRight, boss, p2, chrono) {
    const mx = (sx + hx) * 0.5, my = (sy + hy) * 0.5 + 38 + Math.sin(t * 2) * 8;
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = '#120618'; ctx.lineWidth = 40;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
    ctx.strokeStyle = '#3b0b28'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
    ctx.restore();

    if (isRight) {
      const wpnAng = boss.weaponAngle !== undefined ? boss.weaponAngle : (-2.38 + Math.sin(t * 1.4) * 0.08);
      drawVaelkorWeapon(ctx, hx, hy, wpnAng, p2, chrono, t);
    }

    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(hy - my, hx - mx));
    ctx.fillStyle = flash ? '#ffe4e6' : '#260b24';
    ctx.beginPath(); ctx.ellipse(8, 0, 32, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = chrono ? '#67e8f9' : '#ff2e5b'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(8, 0, 26, -1.1, 1.1); ctx.stroke();
    for (let i = -2; i <= 2; i++) poly(ctx, [[22, i * 10 - 3], [60, i * 13 + 3], [26, i * 10 + 4]], '#100412', chrono ? '#67e8f9' : '#f43f5e', 1.2);
    ctx.restore();

    if (!isRight) {
      const ox = hx - 22, oy = hy - 34;
      const og = ctx.createRadialGradient(ox, oy, 4, ox, oy, 38);
      og.addColorStop(0, '#050208'); og.addColorStop(0.5, chrono ? '#0284c7' : '#581c87'); og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ox, oy, 38, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(ox, oy); ctx.rotate(t * (chrono ? 1.8 : 2.6));
      ctx.strokeStyle = chrono ? '#fde047' : '#ff2e5b'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 1.45); ctx.stroke();
      ctx.restore();
    }
  }

  function drawVaelkor(ctx, boss, t, p2, chrono) {
    const bx = boss.x, by = boss.y, flash = boss.hitFlash > 0;
    const flap = Math.sin(t * 2.2) * 14, scale = p2 ? 1.07 : 1.0;

    // Floating shattered crown halo behind Vaelkor's horns
    ctx.save(); ctx.translate(bx, by - 210);
    ctx.strokeStyle = chrono ? '#67e8f9' : (p2 ? '#ff2e5b' : '#be123c'); ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, 96, -2.5, -0.64); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = -2.35 + i * 0.39;
      ctx.fillStyle = chrono ? '#fde047' : '#ff2e5b';
      poly(ctx, [[Math.cos(a) * 90, Math.sin(a) * 90], [Math.cos(a) * 124, Math.sin(a) * 124], [Math.cos(a + 0.1) * 92, Math.sin(a + 0.1) * 92]], ctx.fillStyle, null);
    }
    ctx.restore();

    drawCurvedWing(ctx, bx - 44, by - 115, 1.28 * scale, -1, '#1d051a', '#070209', chrono ? '#67e8f9' : (p2 ? '#ff2e5b' : '#be123c'), flap);
    drawCurvedWing(ctx, bx + 44, by - 115, 1.28 * scale, 1, '#1d051a', '#070209', chrono ? '#67e8f9' : (p2 ? '#ff2e5b' : '#be123c'), flap);

    const sg = ctx.createLinearGradient(bx, by - 30, bx, by + 165);
    sg.addColorStop(0, '#160516'); sg.addColorStop(1, 'rgba(8,2,10,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(bx - 64, by - 10); ctx.lineTo(bx + 64, by - 10);
    ctx.quadraticCurveTo(bx + 100, by + 84, bx + 120, by + 162); ctx.lineTo(bx - 120, by + 162); ctx.quadraticCurveTo(bx - 100, by + 84, bx - 64, by - 10); ctx.closePath(); ctx.fill();

    const tg = ctx.createLinearGradient(bx - 118, by - 165, bx + 118, by + 30);
    tg.addColorStop(0, flash ? '#ffe4e6' : '#330d2b'); tg.addColorStop(0.45, '#19061a'); tg.addColorStop(1, '#09020b');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.moveTo(bx - 120, by - 134); ctx.quadraticCurveTo(bx, by - 170, bx + 120, by - 134);
    ctx.quadraticCurveTo(bx + 98, by - 46, bx + 70, by + 16); ctx.quadraticCurveTo(bx, by + 58, bx - 70, by + 16); ctx.quadraticCurveTo(bx - 98, by - 46, bx - 120, by - 134);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = chrono ? '#67e8f9' : (p2 ? '#ff2e5b' : '#881337'); ctx.lineWidth = 2.2; ctx.stroke();

    poly(ctx, [[bx - 142, by - 146], [bx - 62, by - 174], [bx - 52, by - 96], [bx - 126, by - 88]], '#260920', chrono ? '#67e8f9' : '#ff2e5b', 1.6);
    poly(ctx, [[bx + 62, by - 174], [bx + 142, by - 146], [bx + 126, by - 88], [bx + 52, by - 96]], '#260920', chrono ? '#67e8f9' : '#ff2e5b', 1.6);

    const cg = ctx.createRadialGradient(bx, by - 76, 4, bx, by - 76, p2 ? 52 : 44);
    cg.addColorStop(0, '#fff1f2'); cg.addColorStop(0.35, chrono ? '#67e8f9' : '#ff2e5b'); cg.addColorStop(1, 'rgba(255,46,91,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(bx, by - 76, p2 ? 52 : 44, 0, Math.PI * 2); ctx.fill();

    const jaw = (boss.jawOpen || 0) * 18;
    ctx.fillStyle = flash ? '#ffe4e6' : '#18051a';
    ctx.beginPath(); ctx.ellipse(bx, by - 186, 42, 46 + jaw * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    if (jaw > 2) { ctx.fillStyle = '#4c0519'; ctx.beginPath(); ctx.ellipse(bx, by - 156 + jaw * 0.25, 18, 6 + jaw * 0.4, 0, 0, Math.PI * 2); ctx.fill(); }
    poly(ctx, [[bx - 30, by - 216], [bx - 102, by - 304], [bx - 54, by - 238], [bx - 16, by - 210]], '#1f071f', chrono ? '#67e8f9' : '#ff2e5b', 1.6);
    poly(ctx, [[bx + 30, by - 216], [bx + 102, by - 304], [bx + 54, by - 238], [bx + 16, by - 210]], '#1f071f', chrono ? '#67e8f9' : '#ff2e5b', 1.6);
    poly(ctx, [[bx - 28, by - 190], [bx - 8, by - 182], [bx - 22, by - 176]], chrono ? '#67e8f9' : '#ff2e5b', null);
    poly(ctx, [[bx + 28, by - 190], [bx + 8, by - 182], [bx + 22, by - 176]], chrono ? '#67e8f9' : '#ff2e5b', null);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx - 18, by - 184, 3, 0, Math.PI * 2); ctx.arc(bx + 18, by - 184, 3, 0, Math.PI * 2); ctx.fill();
    if (boss.speakRingTimer > 0) {
      const rp = (t * 2.4) % 1; ctx.strokeStyle = chrono ? '#67e8f9' : '#ff2e5b'; ctx.globalAlpha = 1 - rp; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(bx, by - 166, 26 + rp * 120, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }

    drawVaelkorArm(ctx, bx - 98, by - 110, (boss.handL || { x: bx - 175 }).x, (boss.handL || { y: by - 45 }).y, flash, t, false, boss, p2, chrono);
    drawVaelkorArm(ctx, bx + 98, by - 110, (boss.handR || { x: bx + 175 }).x, (boss.handR || { y: by - 45 }).y, flash, t, true, boss, p2, chrono);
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
