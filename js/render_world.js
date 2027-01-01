/* Roots of Ego V5 — 6 Biome Arenas, Chrono Sphere, Thunder Hammer & Full-Awaken Lightning VFX */
window.ROE_RENDER_WORLD = (() => {
  'use strict';

  const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const getBossId = (game) => (game.state === 'title' ? 'vaelkor' : ((game.activeBossData && game.activeBossData.id) || 'vaelkor'));
  const isTimeLocked = (game) => (game.timeFreezeTimer || 0) > 0 || (game.chronoSealTimer || 0) > 0;

  function poly(ctx, pts, fill, stroke, lw = 1.4) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function strokeBoltPath(ctx, x1, y1, x2, y2, seed, segs, spread) {
    ctx.beginPath(); ctx.moveTo(x1, y1);
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 1; i < segs; i++) {
      const u = i / segs, h = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
      const off = ((h - Math.floor(h)) * 2 - 1) * spread;
      ctx.lineTo(x1 + dx * u + nx * off, y1 + dy * u + ny * off);
    }
    ctx.lineTo(x2, y2); ctx.stroke();
  }

  function drawSkyAndMoon(ctx, game, theme, camShift, ARENA_W, GROUND_Y) {
    const id = getBossId(game), t = game.time || 0, sealed = (game.chronoSealTimer || 0) > 0;
    const sky = ctx.createLinearGradient(0, -160, 0, GROUND_Y);
    if (sealed) { sky.addColorStop(0, '#040a14'); sky.addColorStop(0.55, '#0b1e33'); sky.addColorStop(1, '#060f1c'); }
    else if (game.phase2 && id === 'vaelkor') { sky.addColorStop(0, '#0d0209'); sky.addColorStop(0.55, '#33081a'); sky.addColorStop(1, '#12030e'); }
    else { sky.addColorStop(0, theme.skyTop); sky.addColorStop(0.58, theme.skyMid); sky.addColorStop(1, theme.skyBot); }
    ctx.fillStyle = sky; ctx.fillRect(-260, -180, ARENA_W + 520, GROUND_Y + 260);
    const cloudT = isTimeLocked(game) ? (game._frozenCloudT || t) : (game._frozenCloudT = t);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 390 + cloudT * (7 + i * 2) - camShift * 0.4) % (ARENA_W + 460)) - 220;
      ctx.beginPath(); ctx.ellipse(cx, 75 + i * 48, 240, 34 + i * 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (id === 'dravos' && !sealed && Math.sin(t * 2.1) > 0.965 && Math.sin(t * 17) > 0.2) {
      ctx.fillStyle = 'rgba(232,121,249,0.14)'; ctx.fillRect(-260, -180, ARENA_W + 520, GROUND_Y + 180);
      ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(920, -40); ctx.lineTo(880, 120); ctx.lineTo(930, 165); ctx.lineTo(860, 360); ctx.stroke();
    }
    const mx = (id === 'kronath' ? 640 : 680) - camShift * 0.5, my = id === 'vaelkor' ? 198 : 178, r = id === 'vaelkor' ? 108 : 84;
    const halo = ctx.createRadialGradient(mx, my, r * 0.6, mx, my, r * 2.7);
    halo.addColorStop(0, sealed ? 'rgba(103,232,249,0.42)' : (game.phase2 && id === 'vaelkor' ? 'rgba(255,46,91,0.52)' : theme.fog || 'rgba(180,180,255,0.18)'));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, r * 2.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sealed ? '#67e8f9' : (game.phase2 && id === 'vaelkor' ? '#ff2e5b' : theme.moon);
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
    if (id === 'vaelkor' || id === 'dravos') { ctx.fillStyle = sealed ? '#040a14' : '#09030b'; ctx.beginPath(); ctx.arc(mx - 10, my + 6, r * 0.88, 0, Math.PI * 2); ctx.fill(); }
    else if (id === 'vexar') { ctx.fillStyle = theme.skyTop; ctx.beginPath(); ctx.arc(mx + 22, my - 10, r * 0.84, 0, Math.PI * 2); ctx.fill(); }
    if (game.skyCracks && game.skyCracks.length) {
      ctx.save();
      for (const pts of game.skyCracks) {
        ctx.strokeStyle = sealed ? 'rgba(103,232,249,0.45)' : 'rgba(255,46,91,0.38)'; ctx.lineWidth = 7;
        ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
        ctx.strokeStyle = sealed ? '#e0f2fe' : '#ffe4e6'; ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawGear(ctx, cx, cy, r, teeth, rot, col) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = col;
    for (let i = 0; i < teeth; i++) { ctx.save(); ctx.rotate((i * Math.PI * 2) / teeth); ctx.fillRect(-10, -r - 18, 20, 22); ctx.restore(); }
    ctx.lineWidth = 8;
    for (let s = 0; s < 4; s++) { ctx.save(); ctx.rotate((s * Math.PI) / 4); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }

  function drawParallaxRuins(ctx, game, theme, camShift, GROUND_Y) {
    const id = getBossId(game), t = game.time || 0, freeze = isTimeLocked(game) || (game.chronoHealFxTimer || 0) > 0;
    ctx.save();
    if (id === 'vexar') {
      [110, 420, 860, 1140].forEach((px, idx) => {
        const x = px - camShift * 0.9, h = idx % 2 ? 265 : 330;
        ctx.fillStyle = '#151b2b'; ctx.fillRect(x - 24, GROUND_Y - h, 48, h);
        ctx.fillStyle = '#1f283e'; ctx.fillRect(x - 32, GROUND_Y - h, 64, 18);
        ctx.fillStyle = '#1f2433'; ctx.fillRect(x - 8, GROUND_Y - 76, 16, 76);
        poly(ctx, [[x - 20, GROUND_Y - 76], [x + 20, GROUND_Y - 76], [x + 12, GROUND_Y - 62], [x - 12, GROUND_Y - 62]], '#374151', null);
        const fl = 22 + Math.sin(t * 14 + idx) * 6;
        poly(ctx, [[x - 11, GROUND_Y - 76], [x + Math.sin(t * 9 + idx) * 4, GROUND_Y - 76 - fl], [x + 11, GROUND_Y - 76]], '#38bdf8', null);
        poly(ctx, [[x - 5, GROUND_Y - 76], [x, GROUND_Y - 76 - fl * 0.55], [x + 5, GROUND_Y - 76]], '#e0f2fe', null);
      });
    } else if (id === 'karnok') {
      [250, 990].forEach(lx => {
        const x = lx - camShift * 0.65, lg = ctx.createLinearGradient(x, 0, x, GROUND_Y);
        lg.addColorStop(0, '#9a3412'); lg.addColorStop(0.6, '#ea580c'); lg.addColorStop(1, '#fbbf24');
        ctx.fillStyle = lg; ctx.fillRect(x - 26, -60, 52, GROUND_Y + 60);
        ctx.fillStyle = 'rgba(254,240,138,0.35)'; ctx.fillRect(x - 8 + Math.sin(t * 8 + lx) * 4, -60, 12, GROUND_Y + 60);
      });
      [140, 480, 760, 1120].forEach((cx, i) => {
        const x = cx - camShift * 1.1; ctx.strokeStyle = '#332422'; ctx.lineWidth = 5;
        for (let y = -20; y < 340 + (i % 2) * 140; y += 26) { ctx.beginPath(); ctx.ellipse(x, y, 10, 15, 0, 0, Math.PI * 2); ctx.stroke(); }
      });
      [60, 560, 1080].forEach(px => { const x = px - camShift * 0.95; ctx.fillStyle = '#1b0f0e'; ctx.fillRect(x - 42, 110, 84, GROUND_Y - 110); });
    } else if (id === 'morveth') {
      [120, 490, 920, 1170].forEach((tx, i) => {
        const x = tx - camShift * 0.9;
        ctx.strokeStyle = '#111917'; ctx.lineWidth = 24; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.quadraticCurveTo(x + (i % 2 ? -35 : 35), 340, x + (i % 2 ? 25 : -25), 95); ctx.stroke();
        ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + (i % 2 ? -10 : 10), 270); ctx.lineTo(x + (i % 2 ? 95 : -95), 215); ctx.stroke();
        const lx = x + (i % 2 ? 85 : -85), ly = 242 + Math.sin(t * 2 + i) * 6;
        ctx.fillStyle = 'rgba(163,230,53,0.22)'; ctx.beginPath(); ctx.arc(lx, ly, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d9f99d'; ctx.beginPath(); ctx.arc(lx, ly, 8, 0, Math.PI * 2); ctx.fill();
      });
    } else if (id === 'kronath') {
      const rot = freeze ? 0.42 : t * 0.22;
      drawGear(ctx, 210 - camShift * 0.55, 250, 132, 12, rot, '#1b2740');
      drawGear(ctx, 1020 - camShift * 0.55, 310, 158, 14, -rot * 0.85, '#1d2945');
      drawGear(ctx, 640 - camShift * 0.4, 210, 195, 16, rot * 0.5, '#162038');
      [85, 390, 890, 1185].forEach(px => { const x = px - camShift * 0.95; ctx.fillStyle = '#141c2e'; ctx.fillRect(x - 22, 0, 44, GROUND_Y); });
    } else if (id === 'dravos') {
      ctx.fillStyle = '#1e1529'; ctx.fillRect(-200, GROUND_Y - 68, 1680, 12);
      for (let rx = -120; rx <= 1400; rx += 54) ctx.fillRect(rx - camShift * 0.95, GROUND_Y - 56, 12, 56);
      [150, 500, 840, 1140].forEach((px, i) => {
        const x = px - camShift * 0.95; ctx.fillStyle = '#171024'; ctx.fillRect(x - 28, -20, 56, GROUND_Y + 20);
        const wave = Math.sin(t * 4.5 + i) * 16;
        poly(ctx, [[x - 18, 90], [x + 18, 90], [x + 18 + wave, 275], [x + wave * 0.8, 245], [x - 18 + wave, 275]], '#4a154b', '#c026d3', 1);
      });
    } else {
      ctx.strokeStyle = '#140615'; ctx.lineWidth = 22; ctx.lineCap = 'round';
      [-20, 290, 960, 1230].forEach((rx, idx) => {
        const x = rx - camShift * 0.7;
        ctx.beginPath(); ctx.moveTo(x, -60); ctx.bezierCurveTo(x + (idx % 2 ? 55 : -55), 140, x + (idx % 2 ? -45 : 45), 320, x + (idx % 2 ? 30 : -30), GROUND_Y); ctx.stroke();
      });
      [{ x: 165, y: 245, w: 48, h: 92 }, { x: 430, y: 145, w: 38, h: 74 }, { x: 1125, y: 215, w: 54, h: 98 }].forEach((m, i) => {
        const rx = m.x - camShift * 1.4, ry = m.y + (freeze ? 0 : Math.sin(t * 1.3 + i) * 10);
        poly(ctx, [[rx, ry - m.h * 0.55], [rx + m.w * 0.5, ry], [rx + m.w * 0.12, ry + m.h * 0.5], [rx - m.w * 0.48, ry + m.h * 0.1]], '#1a0a1e', (game.chronoSealTimer || 0) > 0 ? '#67e8f9' : '#9f1239', 1.3);
      });
    }
    const mist = ctx.createLinearGradient(0, GROUND_Y - 110, 0, GROUND_Y);
    mist.addColorStop(0, 'rgba(0,0,0,0)'); mist.addColorStop(1, theme.fog || 'rgba(0,0,0,0.35)');
    ctx.fillStyle = mist; ctx.fillRect(-260, GROUND_Y - 110, 1800, 110); ctx.restore();
  }

  function drawArenaFloor(ctx, game, theme, floorCracks, GROUND_Y, ARENA_W, ARENA_H) {
    const id = getBossId(game), fg = ctx.createLinearGradient(0, GROUND_Y - 4, 0, ARENA_H + 160);
    fg.addColorStop(0, theme.floorTop); fg.addColorStop(0.28, theme.floorBot || '#0a070d'); fg.addColorStop(1, '#040206');
    ctx.fillStyle = fg; ctx.fillRect(-260, GROUND_Y, ARENA_W + 520, ARENA_H - GROUND_Y + 220);
    ctx.fillStyle = (game.chronoSealTimer || 0) > 0 ? '#38bdf8' : (theme.line || '#3b2b40');
    ctx.fillRect(-260, GROUND_Y - 3, ARENA_W + 520, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(-260, GROUND_Y - 3, ARENA_W + 520, 1.5);
    if (id === 'kronath') {
      for (let i = -2; i < 16; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.16)';
        const x1 = i * 96, x2 = x1 + 96;
        poly(ctx, [[x1, GROUND_Y + 2], [x2, GROUND_Y + 2], [x2 + (x2 - 640) * 0.45, GROUND_Y + 135], [x1 + (x1 - 640) * 0.45, GROUND_Y + 135]], ctx.fillStyle, null);
      }
    } else if (id === 'karnok' || id === 'vaelkor') {
      ctx.strokeStyle = id === 'karnok' ? 'rgba(251,146,60,0.34)' : ((game.chronoSealTimer || 0) > 0 ? 'rgba(103,232,249,0.36)' : 'rgba(244,63,94,0.28)');
      ctx.lineWidth = 2.5;
      for (let x = -40; x <= ARENA_W + 60; x += 145) { ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 2); ctx.lineTo(x + 24, GROUND_Y + 28); ctx.lineTo(x - 10, GROUND_Y + 62); ctx.stroke(); }
    } else if (id === 'morveth') {
      ctx.fillStyle = 'rgba(132,204,22,0.10)';
      for (let x = 20; x <= ARENA_W; x += 190) { ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 16, 48, 8, 0, 0, Math.PI * 2); ctx.fill(); }
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1.5;
      for (let x = -100; x <= ARENA_W + 160; x += 110) { ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 2); ctx.lineTo(x + (x - 640) * 0.35, GROUND_Y + 135); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-200, GROUND_Y + 34); ctx.lineTo(ARENA_W + 200, GROUND_Y + 34); ctx.stroke();
    }
    for (const c of floorCracks) {
      ctx.save(); ctx.globalAlpha = clamp(c.life / 2, 0, 1);
      ctx.strokeStyle = '#070408'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(c.x - c.width * 0.5, GROUND_Y + 3); ctx.lineTo(c.x - 18, GROUND_Y + 18); ctx.lineTo(c.x + 12, GROUND_Y + 7); ctx.lineTo(c.x + c.width * 0.5, GROUND_Y + 22); ctx.stroke();
      ctx.strokeStyle = c.color || theme.accent || '#fb7185'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
    }
  }

  function drawAmbientEmbers(ctx, embers) {
    for (const e of embers) { ctx.fillStyle = e.hue === 'crimson' ? `rgba(255,85,115,${e.alpha})` : `rgba(200,155,255,${e.alpha})`; ctx.fillRect(e.x - e.size, e.y - e.size, e.size * 2, e.size * 2); }
  }
  function drawAfterimages(ctx, hero) {
    for (const a of hero.afterimages) { ctx.save(); ctx.globalAlpha = a.alpha * 0.42; ctx.translate(a.x, a.y); ctx.scale(a.facing, 1); poly(ctx, [[-16, -68], [16, -68], [22, -6], [-22, -6]], a.color || '#1f1233', null); ctx.restore(); }
  }
  function drawShadowTome(ctx, hero, game, swordInfo) {
    const col = (swordInfo[hero.activeSword] && swordInfo[hero.activeSword].color) || '#ff2e5b';
    const flip = hero.bookFlipTimer > 0 ? Math.sin(hero.bookFlipTimer * 24) : 0;
    ctx.save(); ctx.translate(hero.bookX, hero.bookY); ctx.rotate(Math.sin(game.time * 2.4) * 0.08);
    ctx.fillStyle = col; ctx.globalAlpha = 0.24; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    poly(ctx, [[-21, -13], [0, -10], [21, -13], [19, 13], [0, 14], [-19, 13]], '#181024', col, 1.3);
    poly(ctx, [[-17, -9], [-1, -7], [-1, 10], [-16, 9]], '#e2e8f0', null);
    poly(ctx, [[17, -9], [1, -7], [1, 10], [16, 9]], '#e2e8f0', null);
    if (hero.bookFlipTimer > 0) poly(ctx, [[0, -9], [flip * 15, -14], [flip * 13, 9], [0, 11]], '#fda4af', null);
    ctx.restore();
  }
  function drawShadowAura(ctx, form, t, flare, hammerLv = 0) {
    if (form < 2 && flare < 0.15 && hammerLv <= 0) return;
    ctx.save();
    const boost = hammerLv >= 2 ? 1.48 : (hammerLv === 1 ? 1.15 : 1);
    const h = (66 + form * 14) * (1 + flare * 0.22) * boost;
    const w = (24 + form * 5) * (hammerLv >= 2 ? 1.38 : 1);
    const count = 5 + form * 2 + (hammerLv >= 2 ? 6 : hammerLv === 1 ? 2 : 0);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + t * (hammerLv >= 2 ? 3.4 : 2.0);
      const sway = Math.sin(t * 14 + i * 2.1) * (hammerLv >= 2 ? 13 : 8);
      const px = Math.cos(ang) * (w * 0.65), base = -16 + Math.sin(ang) * 12;
      const tipY = base - h * (0.45 + ((i * 37) % 10) * 0.04) * (0.85 + Math.sin(t * 18 + i) * 0.15);
      ctx.fillStyle = hammerLv >= 2 ? (i % 2 ? 'rgba(8,2,8,0.92)' : 'rgba(225,29,72,0.62)') : (hammerLv === 1 ? (i % 2 ? 'rgba(16,4,14,0.72)' : 'rgba(239,68,68,0.34)') : (i % 2 ? 'rgba(10,4,16,0.85)' : (form >= 4 ? 'rgba(190,18,60,0.42)' : 'rgba(109,40,217,0.36)')));
      ctx.beginPath(); ctx.moveTo(px - 10, base); ctx.quadraticCurveTo(px + sway * 0.6, (base + tipY) * 0.5, px + sway, tipY); ctx.quadraticCurveTo(px + 8, (base + tipY) * 0.55, px + 10, base); ctx.closePath(); ctx.fill();
    }
    if (form >= 3 || flare > 0.35 || hammerLv >= 1) {
      ctx.strokeStyle = hammerLv >= 2 ? '#fde047' : (hammerLv === 1 ? '#f87171' : (form >= 4 ? '#ffe4e6' : '#c084fc'));
      ctx.lineWidth = hammerLv >= 2 ? 2.4 : 1.6;
      const arcs = hammerLv >= 2 ? 6 : (form >= 4 ? 3 : 2);
      for (let k = 0; k < arcs; k++) {
        const lx = Math.sin(t * 26 + k * 4.1) * (w * 0.92), ly = -24 - ((t * 140 + k * 29) % (hammerLv >= 2 ? 84 : 52));
        ctx.beginPath(); ctx.moveTo(lx, ly + 20); ctx.lineTo(lx + (k % 2 ? 13 : -13), ly + 8); ctx.lineTo(lx + (k % 2 ? -8 : 8), ly - 9); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHeroWings(ctx, hero, form, t, gravityLocked, hammerLv = 0, hammerActive = false) {
    const hammerFull = hammerActive && hammerLv >= 2, hammerHalf = hammerActive && hammerLv === 1;
    const blackWings = hammerFull || (form >= 4 && (hero.isFlying || hero.gravityStage >= 1 || hero.auraFlare > 0.25));
    const auraWing = !blackWings && !hammerHalf && hero.isFlying && !gravityLocked && form < 4;
    if (!blackWings && !hammerHalf && !auraWing) return;
    ctx.save();
    if (hammerFull || blackWings) {
      const flap = Math.sin(t * (hammerFull ? 16 : 11)) * (hammerFull ? 14 : 9), sc = hammerFull ? 1.3 : 1.0;
      [-1, 1].forEach(side => {
        ctx.save(); ctx.translate(side < 0 ? -10 : 0, -54); ctx.scale((side < 0 ? 1 : -0.85) * sc, sc);
        const wg = ctx.createLinearGradient(-98, -75, 0, 12);
        wg.addColorStop(0, hammerFull ? '#040108' : '#07020c'); wg.addColorStop(0.6, hammerFull ? '#3b041c' : '#21061c'); wg.addColorStop(1, hammerFull ? '#9f1239' : '#580a2a');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-34, -46 + flap * 0.5, -98, -68 + flap);
        ctx.quadraticCurveTo(-76, -24, -112, -12 + flap * 0.5); ctx.quadraticCurveTo(-66, 8, -82, 30);
        ctx.quadraticCurveTo(-34, 16, 0, 18); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = hammerFull ? 2.5 : 1.6; ctx.stroke();
        if (hammerFull) {
          ctx.strokeStyle = 'rgba(253,224,71,0.88)'; ctx.lineWidth = 1.6;
          strokeBoltPath(ctx, -16, -12, -94, -60 + flap, Math.floor(t * 26) + side * 7, 5, 9);
          strokeBoltPath(ctx, -22, 4, -84, 18, Math.floor(t * 22) + side * 13, 4, 7);
        }
        ctx.restore();
      });
    } else if (hammerHalf) {
      const flap = Math.sin(t * 14) * 7; ctx.globalAlpha = 0.68;
      [-1, 1].forEach(side => {
        ctx.save(); ctx.translate(side < 0 ? -8 : 2, -52); ctx.scale((side < 0 ? 1 : -0.68) * 0.58, 0.58);
        const wg = ctx.createLinearGradient(-90, -68, 0, 10);
        wg.addColorStop(0, '#0a0410'); wg.addColorStop(0.65, '#3b071e'); wg.addColorStop(1, 'rgba(239,68,68,0.28)');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-32, -40 + flap * 0.5, -86, -54 + flap);
        ctx.quadraticCurveTo(-64, -18, -90, -4 + flap * 0.4); ctx.quadraticCurveTo(-48, 12, -56, 22);
        ctx.quadraticCurveTo(-28, 14, 0, 15); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#f87171'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
      });
    } else {
      const flap = Math.sin(t * 18) * 9, wg = ctx.createLinearGradient(-56, -78, 0, -24);
      wg.addColorStop(0, '#38bdf8'); wg.addColorStop(0.6, '#7c3aed'); wg.addColorStop(1, 'rgba(124,58,237,0.12)');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.moveTo(-8, -50); ctx.quadraticCurveTo(-40, -76 + flap, -62, -74 + flap);
      ctx.quadraticCurveTo(-44, -44, -68, -42 + flap * 0.6); ctx.quadraticCurveTo(-34, -26, -10, -32); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawHeroSword(ctx, hero, swordInfo, struggleRot, t) {
    const sw = hero.activeSword; let rot = -0.5;
    if (struggleRot !== null) rot = struggleRot;
    else if (sw === 3 && (hero.hammerDiveTimer || 0) > 0) rot = 1.2;
    else if (sw === 3 && (hero.hammerSmashFxTimer || 0) > 0.35) rot = 1.28;
    else if (hero.swingTimer > 0) { const p = 1 - hero.swingTimer / hero.swingDur; rot = hero.swingComboFlip > 0 ? lerp(-1.85, 1.45, p) : lerp(1.45, -1.85, p); }
    else if (hero.isCharging) rot = sw === 3 ? -2.38 : -2.18;
    const rim = (swordInfo[sw] && swordInfo[sw].color) || '#ff2e5b';
    ctx.save(); ctx.translate(struggleRot !== null ? 16 : 9, struggleRot !== null ? -28 : -46); ctx.rotate(rot);
    if (sw === 4) {
      const ready = (hero.chronoCooldown || 0) <= 0;
      ctx.strokeStyle = ready ? '#fbbf24' : '#64748b'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(2, 0, 12, 0, Math.PI * 2); ctx.stroke();
      poly(ctx, [[-12, 0], [4, -4], [4, 4]], '#fbbf24', null);
      poly(ctx, [[8, -3.8], [98, 0], [8, 3.8]], '#e0f2fe', ready ? '#67e8f9' : '#94a3b8', 1.6);
      if (ready) { ctx.fillStyle = '#67e8f9'; ctx.fillRect(14, -1.2, 68, 2.4); }
    } else if (sw === 3) {
      const ready = (hero.hammerCharges === undefined || hero.hammerCharges > 0) && (hero.hammerCooldown || 0) <= 0;
      const full = (hero.hammerAwakenLevel || 0) >= 2;
      ctx.fillStyle = '#3f3028'; ctx.fillRect(-14, -4, 62, 8);
      ctx.fillStyle = ready ? '#b91c1c' : '#52525b'; ctx.fillRect(-18, -5.5, 10, 11);
      poly(ctx, [[44, -22], [72, -24], [82, -16], [82, 16], [72, 24], [44, 22], [38, 14], [38, -14]], ready ? (full ? '#1c0510' : '#1f1622') : '#27272a', ready ? (full ? '#fde047' : '#ef4444') : '#64748b', ready ? 2.5 : 1.5);
      if (ready) {
        ctx.fillStyle = full ? '#ff2e5b' : '#f87171'; ctx.fillRect(50, -14, 18, 28);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(56, -10, 6, 20);
        if (hero.isCharging || (hero.hammerDiveTimer || 0) > 0 || (hero.hammerSmashFxTimer || 0) > 0) {
          ctx.strokeStyle = full ? '#fef08a' : '#fca5a5'; ctx.lineWidth = full ? 2.4 : 1.6;
          strokeBoltPath(ctx, 60, -25, 60, 25, Math.floor((t || 0) * 34), 4, full ? 18 : 10);
        }
      }
    } else if (sw === 2) {
      poly(ctx, [[4, -3], [58, -8], [72, -1], [54, 5]], '#21152e', '#c084fc', 1.5);
      poly(ctx, [[-12, 6], [-48, 15], [-58, 8], [-40, 2]], '#21152e', '#e879f9', 1.5);
    } else {
      ctx.fillStyle = '#3f3028'; ctx.fillRect(-10, -3, 12, 6); ctx.fillStyle = '#52525b'; ctx.fillRect(0, -10, 5, 20);
      poly(ctx, [[4, -6], [68, -11], [86, 0], [66, 9], [4, 7]], '#1c1824', rim, 1.8);
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(10, -2, 54, 3);
    }
    ctx.restore();
  }

  function drawHero(ctx, hero, game, swordInfo, groundY = 590) {
    const form = hero.form || 1, t = game.time || 0, frozen = isTimeLocked(game);
    const gravityLocked = (game.gravityTimer || 0) > 0, pinned = gravityLocked && hero.gravityStage === 0;
    const prog = clamp(hero.gravityProgress || 0, 0, 1);
    const hFx = hero.hammerSmashFxTimer || 0, hDive = hero.hammerDiveTimer || 0;
    const hCharge = (hero.activeSword === 3 && hero.isCharging) ? clamp(hero.chargeTime / 0.38, 0, 1) : 0;
    const hammerActive = (hFx > 0 || hDive > 0 || hCharge > 0.12);
    const hLv = hero.hammerAwakenLevel || ((game.activeBossData && game.activeBossData.gate >= 6) ? 2 : 1);
    const sk = clamp(1 - Math.max(0, groundY - hero.y) / 280, 0.35, 1);
    ctx.fillStyle = `rgba(0,0,0,${0.48 * sk})`; ctx.beginPath(); ctx.ellipse(hero.x, groundY + 3, 28 * sk, 7 * sk, 0, 0, Math.PI * 2); ctx.fill();
    if (hDive > 0) {
      ctx.save(); const grad = ctx.createLinearGradient(hero.x, hero.y - 210, hero.x, hero.y);
      grad.addColorStop(0, 'rgba(255,46,91,0)'); grad.addColorStop(1, hLv >= 2 ? 'rgba(255,46,91,0.65)' : 'rgba(239,68,68,0.36)');
      ctx.fillStyle = grad; ctx.fillRect(hero.x - (hLv >= 2 ? 30 : 18), hero.y - 210, hLv >= 2 ? 60 : 36, 210); ctx.restore();
    }
    ctx.save();
    if (!frozen && hero.invuln > 0 && hDive <= 0 && hFx <= 0 && Math.floor(t * 24) % 2 === 0) ctx.globalAlpha = 0.55;
    if (hero.scarf && hero.scarf.length > 1) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = frozen ? '#0e7490' : (form >= 4 || (hammerActive && hLv >= 2) ? '#0f0414' : '#be123c'); ctx.lineWidth = (form >= 3 || hammerActive) ? 8 : 6;
      ctx.beginPath(); hero.scarf.forEach((n, i) => (i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y))); ctx.stroke();
      ctx.strokeStyle = frozen ? '#67e8f9' : '#ff2e5b'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
    }
    const jitter = !frozen && pinned && hero.struggling ? Math.sin(t * 62) * (1.8 + prog * 1.4) : 0, scaleBoost = 1 + (form - 1) * 0.05;
    ctx.translate(hero.x + jitter, hero.y); ctx.scale(hero.facing * (scaleBoost + (form >= 2 ? 0.05 : 0)), scaleBoost);
    drawShadowAura(ctx, form, frozen ? 0.4 : t, hero.auraFlare || 0, hammerActive ? hLv : 0);
    drawHeroWings(ctx, hero, form, frozen ? 0.4 : t, gravityLocked, hLv, hammerActive);
    const mw = form === 1 ? 0 : form === 2 ? 4 : form === 3 ? 6 : 8;
    const coat = form >= 4 ? '#110a1a' : form >= 3 ? '#171024' : '#201a2e';
    const trim = frozen ? '#67e8f9' : (form >= 4 || (hammerActive && hLv >= 2) ? '#ff2e5b' : form >= 3 ? '#c084fc' : '#f43f5e');
    const skin = form >= 4 ? '#d6c5bc' : '#ecc5a7';
    if (pinned) {
      const cy = lerp(-24, -52, prog), hy = lerp(-32, -66, prog), ln = lerp(18, 4, prog);
      poly(ctx, [[-28, 0], [-18, -16], [-4, -18], [-12, 0]], '#16141f', null);
      poly(ctx, [[-17 - mw * 0.4, cy + 14], [ln + 13 + mw * 0.4, cy], [ln + 9, cy + 22], [-18, -14]], coat, trim, 1.3);
      poly(ctx, [[ln + 4, cy + 3], [ln + 16, cy + 3], [19, 0], [8, 0]], form >= 3 ? '#1c1026' : skin, trim, 1);
      poly(ctx, [[-9, cy + 6], [1, cy + 6], [-3, 0], [-13, 0]], form >= 3 ? '#130b1c' : skin, null);
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(ln + 10, hy, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = trim; ctx.fillRect(ln + 13, hy - 2, 6, 2.5);
      poly(ctx, [[ln, hy], [ln - 9, hy - 12], [ln + 5, hy - 14], [ln + 9, hy - 21], [ln + 17, hy - 12], [ln + 25, hy - 11], [ln + 15, hy - 2]], '#120d17', null);
      drawHeroSword(ctx, hero, swordInfo, 0.72 - prog * 0.85, t);
    } else {
      ctx.rotate(hDive > 0 ? 0.16 : clamp(hero.vx * 0.00032, -0.15, 0.15) * hero.facing);
      const rs = !frozen && hero.grounded && Math.abs(hero.vx) > 25 ? Math.sin(t * 16) * 9 : 0;
      poly(ctx, [[-8 - mw * 0.2, -28], [-13 + rs, 0], [-1 + rs, 0], [3, -26]], '#14131d', null);
      poly(ctx, [[4, -28], [12 - rs, 0], [22 - rs, 0], [14 + mw * 0.2, -26]], '#1d1c29', null);
      ctx.fillStyle = coat; ctx.beginPath(); ctx.moveTo(-14 - mw * 0.5, -58); ctx.lineTo(14 + mw * 0.5, -58);
      ctx.lineTo(17 + mw * 0.3, -22); ctx.lineTo(-28 - Math.abs(hero.vx) * 0.015, -14); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = trim; ctx.lineWidth = 1.1; ctx.stroke();
      poly(ctx, [[-13, -34], [15, -34], [14, -29], [-14, -29]], '#451a03', null);
      poly(ctx, [[6 + mw * 0.3, -52], [20 + mw * 0.5, -45], [17 + mw * 0.4, -34], [5, -38]], form >= 3 ? '#1c0b24' : skin, trim, 1);
      poly(ctx, [[-15 - mw * 0.3, -57], [-17, -69], [14, -67], [12, -55]], '#1d1329', trim, 1);
      ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(2, -67, 9, 10.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = frozen ? '#67e8f9' : (form >= 4 || hammerActive ? '#ff1e42' : '#dc2626'); ctx.fillRect(5, -69, 5.5, 2.6);
      if (hammerActive) {
        const pulse = 0.78 + Math.sin(t * 28) * 0.22;
        if (hLv >= 2) {
          const trLen = 52 + Math.sin(t * 34) * 12;
          ctx.fillStyle = `rgba(255,30,66,${0.36 * pulse})`; ctx.beginPath(); ctx.arc(8, -67.7, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255,20,60,${0.9 * pulse})`; ctx.beginPath(); ctx.moveTo(11, -68.8); ctx.lineTo(15, -67.7); ctx.lineTo(6, -66.4);
          ctx.quadraticCurveTo(-12, -70.5, -trLen, -80 + Math.sin(t * 22) * 3.5); ctx.quadraticCurveTo(-16, -73.5, 4, -69.5); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffe4e6'; ctx.beginPath(); ctx.moveTo(10, -68.2); ctx.lineTo(-trLen * 0.58, -74.8); ctx.lineTo(5, -67.2); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(0, -67.7); ctx.lineTo(18, -67.7); ctx.moveTo(8.5, -74); ctx.lineTo(8.5, -61.5); ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(239,68,68,${0.3 * pulse})`; ctx.beginPath(); ctx.arc(8, -67.7, 6.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255,50,70,${0.72 * pulse})`; ctx.beginPath(); ctx.moveTo(10, -68.5); ctx.lineTo(4, -67); ctx.lineTo(-18, -72.8); ctx.lineTo(5, -69.2); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff1f2'; ctx.fillRect(6, -68.3, 4.5, 1.4);
        }
      }
      if (form >= 3) poly(ctx, [[-2, -73], [-15, -88 - (form >= 4 ? 7 : 0)], [4, -77]], '#14081e', trim, 1.1);
      poly(ctx, [[-10, -66], [-19, -76], [-6, -77], [-9, -87], [3, -78], [13, -85], [10, -72], [19, -71], [6, -66]], '#110d17', null);
      drawHeroSword(ctx, hero, swordInfo, null, t);
    }
    if (hero.isCharging && hero.chargeTime > 0.06) {
      const p = clamp(hero.chargeTime / (hero.activeSword === 3 ? 0.38 : 0.45), 0, 1);
      ctx.strokeStyle = hero.activeSword === 4 ? '#67e8f9' : (hero.activeSword === 3 ? (hLv >= 2 ? '#fde047' : '#ef4444') : (p >= 1 ? '#fbbf24' : '#ff2e5b'));
      ctx.lineWidth = hero.activeSword === 3 && hLv >= 2 ? 4.6 : 3.5; ctx.beginPath(); ctx.arc(0, -44, 54 - p * 20, 0, Math.PI * 2 * p); ctx.stroke();
    }
    ctx.restore();
    if (pinned && !frozen) {
      ctx.save(); const bx = hero.x - 48, by = hero.y - 102;
      ctx.fillStyle = 'rgba(10,4,16,0.92)'; ctx.fillRect(bx, by, 96, 11); ctx.fillStyle = prog >= 0.99 ? '#fbbf24' : '#ff2e5b'; ctx.fillRect(bx + 2, by + 2, 92 * prog, 7);
      ctx.strokeStyle = '#ffe4e6'; ctx.lineWidth = 1.2; ctx.strokeRect(bx, by, 96, 11);
      ctx.font = '900 10px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.fillText(hero.struggling ? 'RISING...' : 'HOLD ▲ / UP!', hero.x, by - 5); ctx.restore();
    }
  }
  function drawHazards(ctx, hazards, GROUND_Y, game) {
    const t = (game && game.time) || 0;
    for (const h of hazards) {
      if ((h.delay || 0) > 0) continue;
      ctx.save();
      if (h.kind === 'thunderBolt') {
        const lr = clamp(h.life / h.maxLife, 0, 1), full = !!h.fullAwaken;
        const flickSeed = (h.seed || 1) + Math.floor(t * 30) * 1.7, gy = h.groundY || GROUND_Y;
        ctx.globalAlpha = lr * (full ? 0.62 : 0.34);
        const pg = ctx.createLinearGradient(h.x - (full ? 110 : 58), 0, h.x + (full ? 110 : 58), 0);
        pg.addColorStop(0, 'rgba(239,68,68,0)'); pg.addColorStop(0.5, full ? '#ff2e5b' : '#f87171'); pg.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = pg; ctx.fillRect(h.x - (full ? 110 : 58), -180, full ? 220 : 116, gy + 190);
        ctx.globalAlpha = clamp(lr * 1.4, 0, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = full ? 'rgba(255,46,91,0.78)' : 'rgba(239,68,68,0.58)'; ctx.lineWidth = (full ? 40 : 22) * lr + 5;
        strokeBoltPath(ctx, h.x, -180, h.x, gy - 6, flickSeed, 10, full ? 42 : 24);
        ctx.strokeStyle = full ? '#ff2e5b' : '#ef4444'; ctx.lineWidth = (full ? 18 : 10) * lr + 2;
        strokeBoltPath(ctx, h.x, -180, h.x, gy - 6, flickSeed, 10, full ? 42 : 24);
        ctx.strokeStyle = full ? '#fef08a' : '#fff'; ctx.lineWidth = (full ? 7.5 : 3.8) * lr + 1;
        strokeBoltPath(ctx, h.x, -180, h.x, gy - 6, flickSeed, 10, full ? 42 : 24);
        for (let b = 0; b < (full ? 4 : 1); b++) {
          const sy = 20 + b * 105, dir = (b % 2 === 0 ? -1 : 1);
          ctx.strokeStyle = full ? (b % 2 ? '#fde047' : '#fda4af') : '#fecaca'; ctx.lineWidth = (full ? 4 : 2.2) * lr;
          strokeBoltPath(ctx, h.x, sy, h.x + dir * (full ? 140 : 75), sy + 150, flickSeed + b * 11, 5, 25);
        }
        if (full) {
          for (let sp = 0; sp < 6; sp++) {
            const ang = (sp / 6) * Math.PI * 2 + t * 18 + (h.seed || 0), sr = 28 + (1 - lr) * 115 + (sp % 2) * 28;
            const sx = h.x + Math.cos(ang) * sr, sy = h.y + Math.sin(ang) * sr * 0.72;
            ctx.fillStyle = sp % 2 ? '#fef08a' : '#ff2e5b'; ctx.fillRect(sx - 3.5, sy - 3.5, 7, 7);
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
            strokeBoltPath(ctx, h.x, h.y, sx, sy, flickSeed + sp * 5, 3, 12);
          }
        }
        if (h.fromX !== undefined) {
          ctx.strokeStyle = full ? 'rgba(255,46,91,0.72)' : 'rgba(248,113,113,0.55)'; ctx.lineWidth = (full ? 16 : 9) * lr;
          strokeBoltPath(ctx, h.fromX, gy - 8, h.x, h.y, flickSeed + 3.1, 8, 24);
          ctx.strokeStyle = full ? '#fef08a' : '#fff'; ctx.lineWidth = (full ? 4.8 : 2.5) * lr;
          strokeBoltPath(ctx, h.fromX, gy - 8, h.x, h.y, flickSeed + 3.1, 8, 24);
          ctx.strokeStyle = full ? '#fde047' : '#ef4444'; ctx.lineWidth = 4.5 * lr;
          ctx.beginPath(); ctx.ellipse(h.fromX, gy + 2, 26 + (1 - lr) * (full ? 165 : 90), 10 + (1 - lr) * 20, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.strokeStyle = full ? '#fde047' : '#fca5a5'; ctx.lineWidth = (full ? 6.5 : 4.5) * lr;
        ctx.beginPath(); ctx.arc(h.x, h.y, 28 + (1 - lr) * (full ? 185 : 105), 0, Math.PI * 2); ctx.stroke();
        if (full) { ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 4 * lr; ctx.beginPath(); ctx.arc(h.x, h.y, 16 + (1 - lr) * 120, 0, Math.PI * 2); ctx.stroke(); }
      } else if (h.kind === 'sweepTelegraph') {
        const p = 1 - h.timer / h.maxTimer; ctx.strokeStyle = `rgba(255,46,91,${0.28 + p * 0.6})`; ctx.lineWidth = 36 * (1 - p * 0.35);
        ctx.beginPath(); ctx.moveTo(h.x1, h.y1); ctx.lineTo(h.x2, h.y2); ctx.stroke();
      } else if (h.kind === 'slamColumn') {
        const p = 1 - h.timer / h.maxTimer; ctx.fillStyle = `rgba(225,29,72,${0.12 + p * 0.22})`; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, GROUND_Y);
        ctx.strokeStyle = '#ff4d79'; ctx.lineWidth = 2; ctx.strokeRect(h.x - h.width * 0.5, 0, h.width, GROUND_Y);
      } else if (h.kind === 'shockwave') {
        const col = h.color || '#f97316', dir = h.vx >= 0 ? 1 : -1;
        poly(ctx, [[h.x - 28, GROUND_Y], [h.x + dir * 10, GROUND_Y - h.h], [h.x + 26, GROUND_Y]], '#170d16', col, 1.5);
        poly(ctx, [[h.x - 6, GROUND_Y], [h.x + dir * 10, GROUND_Y - h.h], [h.x + 12, GROUND_Y]], '#2d1a26', null);
        poly(ctx, [[h.x - 36, GROUND_Y], [h.x - 16, GROUND_Y - h.h * 0.55], [h.x - 2, GROUND_Y]], '#120a11', col, 1.1);
        poly(ctx, [[h.x + 6, GROUND_Y], [h.x + 24, GROUND_Y - h.h * 0.48], [h.x + 38, GROUND_Y]], '#120a11', col, 1.1);
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(h.x, GROUND_Y - 6); ctx.lineTo(h.x + dir * 6, GROUND_Y - h.h * 0.72); ctx.stroke();
      } else if (h.kind === 'debrisColumn' || h.kind === 'boulder') {
        if (h.kind === 'debrisColumn' && !h.falling) { ctx.fillStyle = 'rgba(147,51,234,0.16)'; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, GROUND_Y); ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.strokeRect(h.x - h.width * 0.5, 0, h.width, GROUND_Y); }
        else { const r = h.radius || 28; poly(ctx, [[h.x - r, h.y - r * 0.6], [h.x - r * 0.2, h.y - r * 1.1], [h.x + r, h.y - r * 0.4], [h.x + r * 0.7, h.y + r * 0.85], [h.x - r * 0.6, h.y + r * 0.9]], '#23162b', '#c084fc', 1.8); }
      } else if (h.kind === 'chainHook') {
        const dx = h.hx - h.sx, dy = h.hy - h.sy, steps = Math.max(4, Math.floor(Math.hypot(dx, dy) / 28)); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 3.5;
        for (let i = 0; i <= steps; i++) { const u = i / steps; ctx.beginPath(); ctx.ellipse(h.sx + dx * u, h.sy + dy * u, 9, 5, Math.atan2(dy, dx), 0, Math.PI * 2); ctx.stroke(); }
        ctx.save(); ctx.translate(h.hx, h.hy); ctx.rotate(Math.atan2(dy, dx)); poly(ctx, [[-6, -14], [24, 0], [-6, 14], [2, 0]], '#fb923c', '#fef08a', 1.4); ctx.restore();
      } else if (h.kind === 'cursePool') {
        ctx.fillStyle = 'rgba(132,204,22,0.22)'; ctx.beginPath(); ctx.ellipse(h.x, GROUND_Y - 2, h.radius, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 2.2; ctx.stroke();
        for (let b = 0; b < 3; b++) { ctx.fillStyle = '#d9f99d'; ctx.beginPath(); ctx.arc(h.x + Math.sin(t * 2 + b * 2.1) * h.radius * 0.55, GROUND_Y - 8 - ((t * 24 + b * 11) % 24), 3, 0, Math.PI * 2); ctx.fill(); }
      } else if (h.kind === 'timeCut') {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle || -0.45); ctx.strokeStyle = h.ready ? '#fde047' : '#93c5fd'; ctx.lineWidth = h.ready ? 9 : 2.5;
        ctx.beginPath(); ctx.moveTo(-125, 0); ctx.lineTo(125, 0); ctx.stroke(); if (h.ready) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore();
      } else if (h.kind === 'auraBurst') { ctx.strokeStyle = h.color || '#ff2e5b'; ctx.globalAlpha = clamp(h.life / h.maxLife, 0, 1); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke();
      } else if (h.kind === 'vortex') {
        const g = ctx.createRadialGradient(h.x, h.y, 10, h.x, h.y, h.r); g.addColorStop(0, '#000'); g.addColorStop(0.55, 'rgba(88,28,135,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(h.x, h.y, h.r * (0.4 + ((t * 2) % 0.6)), 0, Math.PI * 2); ctx.stroke();
      } else if (h.kind === 'meteor') { ctx.fillStyle = '#240814'; ctx.beginPath(); ctx.arc(h.x, h.y, 26, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 3; ctx.stroke();
      } else if (h.kind === 'annihilationBeam') { ctx.fillStyle = h.firing ? 'rgba(255,46,91,0.75)' : 'rgba(255,46,91,0.18)'; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, GROUND_Y); if (h.firing) { ctx.fillStyle = '#fff1f2'; ctx.fillRect(h.x - h.width * 0.22, 0, h.width * 0.44, GROUND_Y); } }
      ctx.restore();
    }
  }

  function drawProjectiles(ctx, projectiles, game) {
    const t = game.time || 0;
    for (const p of projectiles) {
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.kind === 'forceWave') { ctx.scale(p.facing, 1); const h = p.height * 0.5; ctx.fillStyle = p.overcharged ? '#fbbf24' : '#ff2e5b'; ctx.beginPath(); ctx.moveTo(-18, -h); ctx.quadraticCurveTo(44, 0, -18, h); ctx.quadraticCurveTo(10, 0, -18, -h); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-8, -h * 0.78); ctx.quadraticCurveTo(34, 0, -8, h * 0.78); ctx.quadraticCurveTo(12, 0, -8, -h * 0.78); ctx.fill(); }
      else if (p.kind === 'dagger') { ctx.rotate(t * 22); poly(ctx, [[-18, -4], [20, 0], [-18, 4], [-10, 0]], '#e2e8f0', '#38bdf8', 1.2); }
      else if (p.kind === 'clockDart') { ctx.rotate(Math.atan2(p.vy, p.vx)); poly(ctx, [[-16, -4], [24, 0], [-16, 4]], '#fde68a', '#67e8f9', 1.2); }
      else if (p.kind === 'plagueWisp') { const g = ctx.createRadialGradient(0, 0, 3, 0, 0, p.radius * 1.3); g.addColorStop(0, '#ecfccb'); g.addColorStop(0.55, '#84cc16'); g.addColorStop(1, 'rgba(132,204,22,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.radius * 1.3, 0, Math.PI * 2); ctx.fill(); }
      else { const col = p.parried ? '#f0abfc' : (p.color || '#9333ea'), g = ctx.createRadialGradient(0, 0, 4, 0, 0, p.radius * 1.35); g.addColorStop(0, '#07020c'); g.addColorStop(0.6, '#230b36'); g.addColorStop(0.84, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.radius * 1.35, 0, Math.PI * 2); ctx.fill(); ctx.rotate(t * (p.parried ? 12 : 4)); ctx.strokeStyle = p.parried ? '#fff' : '#e9d5ff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, p.radius * 0.88, 0, Math.PI * 1.3); ctx.stroke(); }
      ctx.restore();
    }
  }

  function drawSlashes(ctx, slashes) {
    for (const s of slashes) {
      const t = s.life / s.maxLife; ctx.save(); ctx.globalAlpha = t; ctx.translate(s.x, s.y);
      if (s.type === 99) { ctx.rotate(s.angle); ctx.strokeStyle = s.color; ctx.lineWidth = 5 * t; ctx.beginPath(); ctx.moveTo(-s.radius, 0); ctx.lineTo(s.radius, 0); ctx.stroke(); ctx.strokeStyle = s.core; ctx.lineWidth = 2 * t; ctx.stroke(); }
      else if (s.type === 3) { ctx.strokeStyle = s.color; ctx.lineWidth = 9 * t; ctx.beginPath(); ctx.ellipse(0, 0, s.radius * (1.28 - t * 0.45), 24 * (1.28 - t * 0.45), 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = s.core; ctx.lineWidth = 3.2 * t; ctx.stroke(); }
      else if (s.type === 4) { ctx.scale(s.facing, 1); poly(ctx, [[-12, -10 * t], [s.radius, 0], [-12, 10 * t], [14, 0]], s.color, s.core, 1.5); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 26 * (1.2 - t * 0.5), 0, Math.PI * 2); ctx.stroke(); }
      else { ctx.scale(s.facing, s.flip); ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(0, 0, s.radius, -1.35, 1.35, false); ctx.arc(-s.radius * 0.24, 0, s.radius * 0.86, 1.25, -1.25, true); ctx.closePath(); ctx.fill(); ctx.fillStyle = s.core; ctx.beginPath(); ctx.arc(0, 0, s.radius * 0.95, -1.1, 1.1, false); ctx.arc(-s.radius * 0.16, 0, s.radius * 0.88, 1.0, -1.0, true); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  }

  function drawChronoSphere(ctx, hero, game) {
    if ((game.chronoSealTimer || 0) <= 0) return;
    const t = game.time || 0, cx = hero.x, cy = hero.y - 44, r = 86, rx = r * 1.25, ry = r * 0.30; ctx.save();
    const aura = ctx.createRadialGradient(cx, cy, r * 0.65, cx, cy, r * 1.48); aura.addColorStop(0, 'rgba(103,232,249,0.28)'); aura.addColorStop(1, 'rgba(14,165,233,0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(cx, cy, r * 1.48, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(cx, cy + 4); ctx.rotate(-0.22); ctx.strokeStyle = 'rgba(14,116,144,0.45)'; ctx.lineWidth = 20; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = 'rgba(253,224,71,0.42)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    const sg = ctx.createRadialGradient(cx - 24, cy - 26, 8, cx, cy, r); sg.addColorStop(0, 'rgba(224,242,254,0.24)'); sg.addColorStop(0.62, 'rgba(56,189,248,0.16)'); sg.addColorStop(0.90, 'rgba(14,165,233,0.42)'); sg.addColorStop(1, 'rgba(224,242,254,0.92)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 - Math.PI * 0.5; ctx.strokeStyle = 'rgba(253,224,71,0.7)'; ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12)); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); ctx.fillStyle = 'rgba(224,242,254,0.78)'; ctx.fillText(ROMAN[i], cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22)); }
    ctx.strokeStyle = 'rgba(255,255,255,0.62)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r - 8, -2.55, -1.78); ctx.stroke();
    ctx.save(); ctx.translate(cx, cy + 4); ctx.rotate(-0.22); ctx.strokeStyle = 'rgba(8,51,68,0.72)'; ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry + 11, 0, 0, Math.PI); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, rx, Math.max(4, ry - 11), 0, 0, Math.PI); ctx.stroke(); ctx.font = 'bold 12px Georgia, serif';
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI * 2) / 12 + t * 0.95, sx = Math.cos(a) * rx, sy = Math.sin(a) * ry; if (Math.sin(a) < 0) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#a5f3fc'; ctx.fillText(ROMAN[i], sx, sy); continue; } ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.strokeStyle = '#082f49'; ctx.strokeText(ROMAN[i], sx, sy); ctx.fillStyle = '#fef08a'; ctx.fillText(ROMAN[i], sx, sy); }
    ctx.restore(); ctx.restore();
  }

  function drawHeroChronoHealFX(ctx, hero, game) {
    const k = game.chronoHealFxTimer || 0; if (k <= 0) return; const t = game.time || 0;
    ctx.save(); ctx.globalAlpha = clamp(k, 0, 1); ctx.translate(hero.x, hero.y - 44); ctx.rotate(-t * 2.6);
    ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 52, Math.sin(a) * 52); ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62); ctx.stroke(); }
    ctx.restore();
  }

  function drawBossHealAura(ctx, boss, game) {
    if (!((game.bossHealFxTimer || 0) > 0 || boss.pattern === 'chronoHeal')) return;
    const t = game.time || 0, by = boss.id === 'vaelkor' ? boss.y - 78 : boss.y - 118, r = boss.id === 'vaelkor' ? 168 : 108;
    ctx.save(); ctx.translate(boss.x, by); ctx.rotate(-t * 1.8); ctx.strokeStyle = 'rgba(103,232,249,0.72)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r - 18, 0, Math.PI * 2); ctx.stroke(); ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; ctx.fillText(ROMAN[i], Math.cos(a) * (r - 9), Math.sin(a) * (r - 9)); }
    ctx.restore();
  }

  function drawParticles(ctx, particles) { for (const p of particles) { ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1); ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size); } ctx.globalAlpha = 1; }
  function drawFloatTexts(ctx, floatTexts) { ctx.save(); ctx.textAlign = 'center'; for (const ft of floatTexts) { ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1); ctx.font = `900 ${ft.size}px "Segoe UI", system-ui, sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = '#07020c'; ctx.strokeText(ft.text, ft.x, ft.y); ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y); } ctx.restore(); }
  function drawGravityOverlay(ctx, hero, game, GROUND_Y, ARENA_W) { ctx.save(); ctx.strokeStyle = 'rgba(168,85,247,0.42)'; ctx.lineWidth = 3; for (let i = 0; i < 16; i++) { const gx = ((i * 88 + game.time * 90) % (ARENA_W + 80)) - 40, gy = ((i * 197 + game.time * 1450) % (GROUND_Y + 120)) - 120; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + 125); ctx.stroke(); } ctx.strokeStyle = hero.gravityStage >= 1 ? '#fde047' : '#c084fc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(hero.x, GROUND_Y + 2, hero.gravityStage >= 1 ? 52 : 40, 11, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  function drawStatusOverlays(ctx, game, ARENA_W, ARENA_H) {
    ctx.save();
    if (game.curseWorldTimer > 0) { ctx.fillStyle = 'rgba(101,163,13,0.11)'; ctx.fillRect(-200, -200, ARENA_W + 400, ARENA_H + 400); }
    if ((game.chronoSealTimer || 0) > 0) { ctx.fillStyle = 'rgba(14,116,144,0.20)'; ctx.fillRect(-200, -200, ARENA_W + 400, ARENA_H + 400); }
    else if ((game.chronoHealFxTimer || 0) > 0) { ctx.fillStyle = 'rgba(103,232,249,0.14)'; ctx.fillRect(-200, -200, ARENA_W + 400, ARENA_H + 400); }
    else if (game.timeFreezeTimer > 0) {
      ctx.fillStyle = 'rgba(148,163,184,0.28)'; ctx.fillRect(-200, -200, ARENA_W + 400, ARENA_H + 400);
      const cx = ARENA_W * 0.5, cy = ARENA_H * 0.44;
      ctx.strokeStyle = 'rgba(253,224,71,0.52)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 245, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(147,197,253,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 215, 0, Math.PI * 2); ctx.stroke();
      ctx.font = 'bold 22px Georgia, serif'; ctx.fillStyle = 'rgba(253,224,71,0.62)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 - Math.PI * 0.5; ctx.fillText(ROMAN[i], cx + Math.cos(a) * 188, cy + Math.sin(a) * 188); }
      ctx.strokeStyle = 'rgba(253,224,71,0.72)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 155); ctx.stroke();
      ctx.strokeStyle = 'rgba(147,197,253,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 120, cy + 40); ctx.stroke();
    }
    if (game.impactFrameTimer > 0) { ctx.fillStyle = Math.floor(game.impactFrameTimer * 60) % 2 ? '#050208' : '#ffe4e6'; ctx.globalAlpha = 0.52; ctx.fillRect(-200, -200, ARENA_W + 400, ARENA_H + 400); }
    ctx.restore();
  }
  function drawSpeedLines(ctx, game, alpha, ARENA_W, ARENA_H) { ctx.save(); ctx.globalAlpha = alpha * 0.48; ctx.strokeStyle = '#ffe4e6'; ctx.lineWidth = 2; const cx = ARENA_W * 0.5, cy = ARENA_H * 0.45; for (let i = 0; i < 22; i++) { const ang = (i / 22) * Math.PI * 2 + game.time * 6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * (430 + (i % 3) * 60), cy + Math.sin(ang) * (430 + (i % 3) * 60)); ctx.lineTo(cx + Math.cos(ang) * 820, cy + Math.sin(ang) * 820); ctx.stroke(); } ctx.restore(); }

  return {
    drawSkyAndMoon, drawParallaxRuins, drawArenaFloor, drawAmbientEmbers,
    drawAfterimages, drawShadowTome, drawHero, drawHazards, drawProjectiles,
    drawSlashes, drawChronoSphere, drawHeroChronoHealFX, drawBossHealAura,
    drawParticles, drawFloatTexts, drawGravityOverlay, drawStatusOverlays, drawSpeedLines
  };
})();
