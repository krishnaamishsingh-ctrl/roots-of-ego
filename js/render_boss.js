/* Roots of Ego V3 — Distinct Solid-Shaded Boss Renderer (6 Silhouettes + PNG Slots) */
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
    ctx.fillStyle = `rgba(0,0,0,${0.5 * k})`;
    ctx.beginPath();
    ctx.ellipse(x, groundY + 4, rx * k, ry * k, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* Organic curved membrane wing */
  function drawCurvedWing(ctx, ox, oy, scale, flip, fillDark, fillEdge, rimCol, flap) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(flip * scale, scale);
    const g = ctx.createLinearGradient(0, -135, 215, 85);
    g.addColorStop(0, fillDark);
    g.addColorStop(1, fillEdge);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(60, -112 + flap * 0.5, 178, -148 + flap);
    ctx.quadraticCurveTo(156, -74, 224, -46 + flap * 0.6);
    ctx.quadraticCurveTo(166, -6, 190, 36);
    ctx.quadraticCurveTo(118, 22, 132, 76);
    ctx.quadraticCurveTo(68, 42, 0, 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rimCol; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(60, -112 + flap * 0.5, 178, -148 + flap); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(56, -68 + flap * 0.3); ctx.quadraticCurveTo(118, -32, 190, 36);
    ctx.moveTo(42, -32); ctx.quadraticCurveTo(96, 12, 132, 76);
    ctx.stroke();
    ctx.restore();
  }

  /* 1. VEXAR — Agile grounded hooded trickster rogue (faces LEFT locally) */
  function drawVexar(ctx, boss, t) {
    const flash = boss.hitFlash > 0, stun = boss.state === 'stunned';
    const run = Math.abs(boss.vx || 0) > 35 ? Math.sin(t * 16) : 0;
    const c = stun ? 16 : Math.sin(t * 5) * 2.5;
    ctx.save();
    if (stun) { ctx.rotate(-0.22); ctx.translate(-10, 12); }

    ctx.fillStyle = '#0e7490';
    ctx.beginPath();
    ctx.moveTo(6, -108 + c);
    ctx.quadraticCurveTo(56, -120 + Math.sin(t * 9) * 14, 98, -84 + Math.cos(t * 7) * 16);
    ctx.quadraticCurveTo(52, -92, 8, -96 + c);
    ctx.closePath(); ctx.fill();

    poly(ctx, [[-12, -52 + c], [-28 + run * 22, -2], [-8 + run * 22, -2], [2, -48 + c]], '#161c2c', '#090c14', 1);
    poly(ctx, [[8, -50 + c], [22 - run * 22, -2], [40 - run * 22, -2], [20, -48 + c]], '#202a40', '#090c14', 1);

    const bg = ctx.createLinearGradient(-28, -120, 32, -42);
    bg.addColorStop(0, flash ? '#bae6fd' : '#263452'); bg.addColorStop(1, '#101522');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-24, -106 + c); ctx.quadraticCurveTo(6, -112 + c, 24, -104 + c);
    ctx.quadraticCurveTo(40, -72 + c, 34, -40 + c); ctx.quadraticCurveTo(4, -36 + c, -28, -46 + c);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.2; ctx.stroke();
    poly(ctx, [[-24, -62 + c], [28, -58 + c], [26, -50 + c], [-26, -54 + c]], '#be123c', null);

    ctx.fillStyle = '#141c30';
    ctx.beginPath();
    ctx.moveTo(-20, -106 + c); ctx.quadraticCurveTo(-24, -142 + c, 12, -145 + c);
    ctx.quadraticCurveTo(38, -138 + c, 46, -118 + c); ctx.quadraticCurveTo(28, -102 + c, -20, -106 + c);
    ctx.closePath(); ctx.fill();
    poly(ctx, [[-10, -138 + c], [-24, -165 + c], [-2, -142 + c]], '#1e293b', '#7dd3fc', 1);
    poly(ctx, [[8, -140 + c], [2, -168 + c], [18, -142 + c]], '#1e293b', '#7dd3fc', 1);

    ctx.fillStyle = flash ? '#fff' : '#e2e8f0';
    ctx.beginPath(); ctx.ellipse(-10, -120 + c, 14, 17, -0.08, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-22, -124 + c], [-12, -120 + c], [-19, -115 + c]], '#090d16', '#38bdf8', 0.9);
    ctx.fillStyle = '#2dd4bf'; ctx.beginPath(); ctx.arc(-16, -120 + c, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#090d16'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-20, -110 + c); ctx.quadraticCurveTo(-12, -103 + c, -2, -110 + c); ctx.stroke();

    const wa = boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35;
    ctx.save(); ctx.translate(-22, -82 + c); ctx.rotate(wa);
    poly(ctx, [[0, -5], [-46, -2], [-28, 7], [0, 6]], '#cbd5e1', '#38bdf8', 1.1);
    ctx.restore();
    ctx.restore();
  }
  /* 2. KARNOK — Towering armored iron executioner w/ furnace, chain & great axe */
  function drawKarnok(ctx, boss, t, p2) {
    const flash = boss.hitFlash > 0;
    const step = Math.abs(boss.vx || 0) > 15 ? Math.sin(t * 7.5) : 0;
    const bob = Math.abs(step) * 5;
    ctx.save();

    poly(ctx, [[-34, -82 - bob], [-52 + step * 16, 0], [-14 + step * 16, 0], [-6, -78 - bob]], '#261e20', '#57433f', 1.5);
    poly(ctx, [[10, -82 - bob], [14 - step * 16, 0], [54 - step * 16, 0], [42, -78 - bob]], '#1c1517', '#4a3531', 1.5);
    ctx.fillStyle = p2 ? '#59160a' : '#3b110d';
    ctx.beginPath();
    ctx.moveTo(20, -196 - bob); ctx.quadraticCurveTo(86, -168 - bob, 100, -18);
    ctx.quadraticCurveTo(58, -38, 12, -84); ctx.closePath(); ctx.fill();

    const tg = ctx.createLinearGradient(-56, -210, 56, -70);
    tg.addColorStop(0, flash ? '#fed7aa' : (p2 ? '#613426' : '#4a3936'));
    tg.addColorStop(0.55, '#2b2020'); tg.addColorStop(1, '#181010');
    poly(ctx, [[-56, -186 - bob], [56, -186 - bob], [42, -76 - bob], [-42, -76 - bob]], tg, '#7c5548', 2);

    poly(ctx, [[-26, -162 - bob], [22, -162 - bob], [16, -110 - bob], [-20, -110 - bob]], '#450a0a', p2 ? '#fde047' : '#f97316', 1.8);
    for (let x = -12; x <= 10; x += 11) {
      ctx.fillStyle = p2 ? '#fef08a' : '#fb923c';
      ctx.fillRect(x, -156 - bob, 5, 40);
    }

    poly(ctx, [[-82, -192 - bob], [-22, -210 - bob], [-20, -152 - bob], [-78, -142 - bob]], '#3d2c29', '#fb923c', 1.6);
    poly(ctx, [[22, -210 - bob], [86, -188 - bob], [78, -140 - bob], [20, -150 - bob]], '#2d1f1d', '#9a3412', 1.4);

    poly(ctx, [[-32, -196 - bob], [-28, -238 - bob], [0, -252 - bob], [30, -236 - bob], [34, -196 - bob]], '#2f2221', '#7c5548', 1.6);
    poly(ctx, [[-26, -218 - bob], [8, -218 - bob], [6, -210 - bob], [-24, -210 - bob]], '#110606', null);
    ctx.fillStyle = p2 ? '#fffbeb' : '#fde047'; ctx.fillRect(-20, -216 - bob, 20, 4);
    poly(ctx, [[-26, -234 - bob], [-66, -264 - bob], [-36, -218 - bob]], '#451a03', '#fb923c', 1.2);
    poly(ctx, [[22, -236 - bob], [58, -270 - bob], [32, -220 - bob]], '#30140a', '#ea580c', 1.2);

    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(-54 + i * 2, -110 + i * 16 - bob, 9, 6, 0.3, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.save();
    ctx.translate(-34, -146 - bob);
    ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.65);
    ctx.fillStyle = '#573d31'; ctx.fillRect(-8, -145, 11, 210);
    const ag = ctx.createLinearGradient(-72, -135, 8, -75);
    ag.addColorStop(0, p2 ? '#fef08a' : '#fb923c'); ag.addColorStop(0.35, '#9ca3af'); ag.addColorStop(1, '#374151');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.moveTo(-4, -138); ctx.quadraticCurveTo(-86, -158, -76, -86);
    ctx.quadraticCurveTo(-36, -98, -4, -92); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  /* 3. MORVETH — Tall hunched plague sorcerer hovering w/ curse staff & wisps */
  function drawMorveth(ctx, boss, t) {
    const flash = boss.hitFlash > 0, hover = Math.sin(t * 2.4) * 8;
    ctx.save();
    ctx.translate(0, hover);

    ctx.save();
    ctx.translate(8, -165); ctx.rotate(t * 0.65);
    ctx.strokeStyle = 'rgba(163,230,53,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = i % 2 ? '#a855f7' : '#a3e635';
      ctx.beginPath(); ctx.arc(Math.cos(a) * 74, Math.sin(a) * 74, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    const rg = ctx.createLinearGradient(0, -210, 0, 0);
    rg.addColorStop(0, flash ? '#d9f99d' : '#1b2b27');
    rg.addColorStop(0.6, '#0f161b'); rg.addColorStop(1, '#080a0d');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-30, -182); ctx.quadraticCurveTo(38, -196, 48, -120);
    ctx.lineTo(64, -14 + Math.sin(t * 3) * 6); ctx.lineTo(28, -32);
    ctx.lineTo(4, -6 + Math.cos(t * 3.4) * 6); ctx.lineTo(-22, -28);
    ctx.lineTo(-56, -12 + Math.sin(t * 2.8) * 6); ctx.lineTo(-36, -125);
    ctx.closePath(); ctx.fill();
    poly(ctx, [[-18, -172], [4, -172], [-4, -36], [-24, -44]], '#4c1d95', '#a855f7', 1.2);

    ctx.fillStyle = '#131d1c';
    ctx.beginPath();
    ctx.moveTo(-30, -204); ctx.quadraticCurveTo(-8, -248, 22, -234);
    ctx.quadraticCurveTo(50, -210, 26, -162); ctx.quadraticCurveTo(-8, -160, -30, -204);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#d6d3d1';
    ctx.beginPath();
    ctx.moveTo(-22, -198); ctx.quadraticCurveTo(-48, -190, -56, -178);
    ctx.quadraticCurveTo(-30, -178, -14, -176); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a3e635'; ctx.beginPath(); ctx.arc(-14, -198, 4, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.translate(-42, -120); ctx.rotate(boss.weaponAngle !== undefined ? boss.weaponAngle : -0.18);
    ctx.strokeStyle = '#3f3126'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 95); ctx.quadraticCurveTo(-8, 10, 4, -84); ctx.stroke();
    const lg = ctx.createRadialGradient(4, -92, 3, 4, -92, 26);
    lg.addColorStop(0, '#ecfccb'); lg.addColorStop(0.5, '#84cc16'); lg.addColorStop(1, 'rgba(132,204,22,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(4, -92, 26, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  /* 4. KRONATH — Aristocratic tall time duelist w/ grand clock halo & twin rapiers */
  function drawKronath(ctx, boss, t) {
    const flash = boss.hitFlash > 0, freeze = boss._timeFrozen ? 0 : t;
    ctx.save();

    ctx.save();
    ctx.translate(4, -148);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(147,197,253,0.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 76, Math.sin(a) * 76); ctx.lineTo(Math.cos(a) * 90, Math.sin(a) * 90); ctx.stroke();
    }
    ctx.save(); ctx.rotate(freeze * 0.45); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -68); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.rotate(freeze * 2.2); ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(54, 0); ctx.stroke(); ctx.restore();
    ctx.restore();

    poly(ctx, [[-12, -74], [-22, 0], [-6, 0], [0, -70]], '#0f172a', '#334155', 1);
    poly(ctx, [[4, -74], [8, 0], [24, 0], [18, -70]], '#162038', '#334155', 1);
    const cg = ctx.createLinearGradient(-28, -172, 34, -36);
    cg.addColorStop(0, flash ? '#dbeafe' : '#1e2c4f'); cg.addColorStop(1, '#0c1324');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-24, -162); ctx.lineTo(28, -162);
    ctx.quadraticCurveTo(50, -92, 46, -30); ctx.quadraticCurveTo(18, -58, 0, -56);
    ctx.quadraticCurveTo(-18, -40, -28, -32); ctx.quadraticCurveTo(-22, -104, -24, -162);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.4; ctx.stroke();
    poly(ctx, [[-20, -160], [-22, -184], [22, -182], [18, -158]], '#0f172a', '#fbbf24', 1.3);

    ctx.fillStyle = flash ? '#fff' : '#f1f5f9';
    ctx.beginPath(); ctx.ellipse(-2, -196, 16, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(4, -214); ctx.lineTo(-2, -198); ctx.lineTo(6, -188); ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.ellipse(-10, -198, 5, 2.4, 0.2, 0, Math.PI * 2); ctx.fill();

    const wa = boss.weaponAngle !== undefined ? boss.weaponAngle : -0.35;
    ctx.save(); ctx.translate(-22, -124); ctx.rotate(wa);
    poly(ctx, [[0, -4], [-112, 0], [0, 4]], '#e0f2fe', '#fbbf24', 1.2);
    ctx.fillStyle = '#d97706'; ctx.fillRect(-4, -13, 6, 26); ctx.restore();
    ctx.save(); ctx.translate(16, -118); ctx.rotate(0.55 - wa * 0.4);
    poly(ctx, [[0, -3], [-86, 0], [0, 3]], '#cbd5e1', '#93c5fd', 1.1); ctx.restore();
    ctx.restore();
  }
  /* 5. DRAVOS — Grounded human host (20% man -> 80% half-wing -> 100% possessed) */
  function drawDravos(ctx, boss, t) {
    const lv = boss.powerLevel || 0, flash = boss.hitFlash > 0;
    const walk = lv < 2 && Math.abs(boss.vx || 0) > 15 ? Math.sin(t * 9) : 0;
    const bob = lv >= 2 ? Math.sin(t * 2.8) * 10 : Math.abs(walk) * 3;
    ctx.save();
    ctx.translate(0, bob);

    if (lv === 1) {
      drawCurvedWing(ctx, 18, -148, 0.72, 1, '#2d0c3f', '#0d0414', '#d946ef', Math.sin(t * 3.5) * 9);
    } else if (lv >= 2) {
      const f = Math.sin(t * 4.2) * 12;
      drawCurvedWing(ctx, -18, -150, 0.94, -1, '#3b0b4f', '#09020f', '#ff2e5b', f);
      drawCurvedWing(ctx, 18, -150, 0.94, 1, '#3b0b4f', '#09020f', '#ff2e5b', f);
    }

    poly(ctx, [[-12, -88], [-22 + walk * 16, 0], [-6 + walk * 16, 0], [-2, -84]], '#18141f', '#09070d', 1);
    poly(ctx, [[4, -88], [8 - walk * 16, 0], [26 - walk * 16, 0], [18, -84]], '#221c2c', '#09070d', 1);

    const coat = lv >= 2 ? '#1a0624' : (lv === 1 ? '#1e102b' : '#251e2e');
    const trim = lv >= 2 ? '#ff2e5b' : (lv === 1 ? '#d946ef' : '#a855f7');
    ctx.fillStyle = flash ? '#f5d0fe' : coat;
    ctx.beginPath();
    ctx.moveTo(-24, -162); ctx.lineTo(26, -162);
    ctx.quadraticCurveTo(44 + lv * 9, -86, 40 + lv * 10, -22);
    ctx.lineTo(8, -56); ctx.lineTo(-28 - lv * 6, -22);
    ctx.quadraticCurveTo(-30, -92, -24, -162);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = trim; ctx.lineWidth = 1.4; ctx.stroke();

    if (lv < 2) {
      poly(ctx, [[-10, -162], [10, -162], [2, -112]], '#e5e7eb', '#52525b', 0.9);
      poly(ctx, [[-4, -154], [2, -154], [4, -116], [-6, -116]], '#881337', null);
    } else {
      ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(0, -158); ctx.lineTo(-8, -124); ctx.lineTo(6, -98); ctx.stroke();
    }

    poly(ctx, [[-24, -156], [-52, -118], [-44, -108], [-16, -142]], coat, trim, 1.1);
    ctx.fillStyle = lv >= 2 ? '#1b0724' : '#e6bda0';
    ctx.beginPath(); ctx.arc(-50, -112, 8.5, 0, Math.PI * 2); ctx.fill();
    if (lv >= 1 || boss.state === 'telegraph') {
      const og = ctx.createRadialGradient(-56, -114, 2, -56, -114, 18 + lv * 5);
      og.addColorStop(0, '#09020f'); og.addColorStop(0.65, '#c026d3'); og.addColorStop(1, 'rgba(192,38,211,0)');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(-56, -114, 18 + lv * 5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = lv >= 2 ? '#291233' : '#ecc5a7';
    ctx.beginPath(); ctx.ellipse(-2, -184, 14, 18, 0, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-16, -188], [-22, -206], [-4, -216], [16, -212], [22, -192], [12, -172], [8, -190], [-4, -196]], '#110a1a', trim, 0.9);
    if (lv >= 1) poly(ctx, [[-8, -202], [-28, -238], [2, -208]], '#1f0826', trim, 1.2);
    if (lv >= 2) poly(ctx, [[10, -202], [32, -242], [4, -208]], '#1f0826', trim, 1.2);
    ctx.fillStyle = lv >= 1 ? '#e879f9' : '#be123c'; ctx.fillRect(-13, -187, 7, 3);
    ctx.strokeStyle = lv >= 2 ? '#fda4af' : '#4a2518'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-12, -175); ctx.quadraticCurveTo(-5, -172, 2, -176); ctx.stroke();
    ctx.restore();
  }

  /* 6. VAELKOR — THE ONLY colossal sky devil king (sculpted solid armor & organic arms) */
  function drawVaelkorArm(ctx, sx, sy, hx, hy, flash, t) {
    const mx = (sx + hx) * 0.5, my = (sy + hy) * 0.5 + 38 + Math.sin(t * 2) * 8;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#120618'; ctx.lineWidth = 38;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
    ctx.strokeStyle = '#3b0b28'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(hy - my, hx - mx));
    ctx.fillStyle = flash ? '#ffe4e6' : '#260b24';
    ctx.beginPath(); ctx.ellipse(8, 0, 32, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(8, 0, 26, -1.1, 1.1); ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      poly(ctx, [[22, i * 10 - 3], [58, i * 13 + 3], [26, i * 10 + 4]], '#100412', '#f43f5e', 1.2);
    }
    ctx.restore();
  }

  function drawVaelkor(ctx, boss, t, p2) {
    const bx = boss.x, by = boss.y, flash = boss.hitFlash > 0;
    const flap = Math.sin(t * 2.2) * 14, scale = p2 ? 1.07 : 1.0;

    drawCurvedWing(ctx, bx - 44, by - 115, 1.25 * scale, -1, '#1d051a', '#070209', p2 ? '#ff2e5b' : '#be123c', flap);
    drawCurvedWing(ctx, bx + 44, by - 115, 1.25 * scale, 1, '#1d051a', '#070209', p2 ? '#ff2e5b' : '#be123c', flap);

    const sg = ctx.createLinearGradient(bx, by - 30, bx, by + 165);
    sg.addColorStop(0, '#160516'); sg.addColorStop(1, 'rgba(8,2,10,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(bx - 64, by - 10); ctx.lineTo(bx + 64, by - 10);
    ctx.quadraticCurveTo(bx + 98, by + 84, bx + 118, by + 162);
    ctx.lineTo(bx - 118, by + 162); ctx.quadraticCurveTo(bx - 98, by + 84, bx - 64, by - 10);
    ctx.closePath(); ctx.fill();

    const tg = ctx.createLinearGradient(bx - 118, by - 165, bx + 118, by + 30);
    tg.addColorStop(0, flash ? '#ffe4e6' : '#330d2b');
    tg.addColorStop(0.45, '#19061a'); tg.addColorStop(1, '#09020b');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(bx - 118, by - 134); ctx.quadraticCurveTo(bx, by - 168, bx + 118, by - 134);
    ctx.quadraticCurveTo(bx + 96, by - 46, bx + 68, by + 16);
    ctx.quadraticCurveTo(bx, by + 56, bx - 68, by + 16);
    ctx.quadraticCurveTo(bx - 96, by - 46, bx - 118, by - 134);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = p2 ? '#ff2e5b' : '#881337'; ctx.lineWidth = 2; ctx.stroke();

    poly(ctx, [[bx - 138, by - 146], [bx - 62, by - 172], [bx - 52, by - 96], [bx - 122, by - 88]], '#260920', '#ff2e5b', 1.6);
    poly(ctx, [[bx + 62, by - 172], [bx + 138, by - 146], [bx + 122, by - 88], [bx + 52, by - 96]], '#260920', '#ff2e5b', 1.6);

    const cg = ctx.createRadialGradient(bx, by - 76, 4, bx, by - 76, p2 ? 50 : 42);
    cg.addColorStop(0, '#fff1f2'); cg.addColorStop(0.35, '#ff2e5b'); cg.addColorStop(1, 'rgba(255,46,91,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(bx, by - 76, p2 ? 50 : 42, 0, Math.PI * 2); ctx.fill();

    const jaw = (boss.jawOpen || 0) * 18;
    ctx.fillStyle = flash ? '#ffe4e6' : '#18051a';
    ctx.beginPath(); ctx.ellipse(bx, by - 186, 42, 46 + jaw * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    if (jaw > 2) {
      ctx.fillStyle = '#4c0519'; ctx.beginPath(); ctx.ellipse(bx, by - 156 + jaw * 0.25, 18, 6 + jaw * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    }
    poly(ctx, [[bx - 30, by - 216], [bx - 96, by - 294], [bx - 54, by - 238], [bx - 16, by - 210]], '#1f071f', '#ff2e5b', 1.5);
    poly(ctx, [[bx + 30, by - 216], [bx + 96, by - 294], [bx + 54, by - 238], [bx + 16, by - 210]], '#1f071f', '#ff2e5b', 1.5);
    poly(ctx, [[bx - 28, by - 190], [bx - 8, by - 182], [bx - 22, by - 176]], '#ff2e5b', null);
    poly(ctx, [[bx + 28, by - 190], [bx + 8, by - 182], [bx + 22, by - 176]], '#ff2e5b', null);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(bx - 18, by - 184, 3, 0, Math.PI * 2); ctx.arc(bx + 18, by - 184, 3, 0, Math.PI * 2); ctx.fill();
    if (boss.speakRingTimer > 0) {
      const rp = (t * 2.4) % 1;
      ctx.strokeStyle = '#ff2e5b'; ctx.globalAlpha = 1 - rp; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(bx, by - 166, 26 + rp * 115, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }

    drawVaelkorArm(ctx, bx - 98, by - 110, (boss.handL || { x: bx - 175 }).x, (boss.handL || { y: by - 45 }).y, flash, t);
    drawVaelkorArm(ctx, bx + 98, by - 110, (boss.handR || { x: bx + 175 }).x, (boss.handR || { y: by - 45 }).y, flash, t);
  }

  function drawBoss(ctx, boss, game, hero, groundY = 590) {
    const t = game.time || 0, p2 = !!game.phase2;
    boss._timeFrozen = (game.timeFreezeTimer || 0) > 0;
    drawGroundShadow(ctx, boss.x, boss.id === 'vaelkor' ? groundY - 80 : boss.y, groundY, boss.id === 'vaelkor' ? 140 : boss.id === 'karnok' ? 68 : 44, 13);

    const spriteKey = boss.id === 'dravos' ? `dravos_${boss.powerLevel >= 2 ? 100 : boss.powerLevel === 1 ? 80 : 20}` : boss.id;
    const img = getSprite(spriteKey);
    ctx.save();
    if (boss.alpha !== undefined) ctx.globalAlpha = boss.alpha;
    if (img) {
      ctx.translate(boss.x, boss.y); ctx.scale(boss.facing === 1 ? -1 : 1, 1);
      const h = boss.id === 'vaelkor' ? 420 : boss.id === 'karnok' ? 270 : 225;
      ctx.drawImage(img, -(h * 0.45), -h, h * 0.9, h);
      ctx.restore(); return;
    }
    if (boss.id === 'vaelkor') { drawVaelkor(ctx, boss, t, p2); ctx.restore(); return; }
    ctx.translate(boss.x, boss.y); ctx.scale(boss.facing === 1 ? -1 : 1, 1);
    if (boss.id === 'vexar') drawVexar(ctx, boss, t);
    else if (boss.id === 'karnok') drawKarnok(ctx, boss, t, p2);
    else if (boss.id === 'morveth') drawMorveth(ctx, boss, t);
    else if (boss.id === 'kronath') drawKronath(ctx, boss, t);
    else if (boss.id === 'dravos') drawDravos(ctx, boss, t);
    ctx.restore();
  }

  return { THEMES, getTheme, drawBoss };
})();
