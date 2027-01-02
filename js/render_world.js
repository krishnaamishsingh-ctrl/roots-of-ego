/* Roots of Ego V6 — God-Rays, Textured Moons, Reflections, V6 Brutal VFX & Sharp Hero */
window.ROE_RENDER_WORLD = (() => {
  'use strict';

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function poly(ctx, pts, fill, stroke, lw = 1.4) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function glowLine(ctx, x1, y1, x2, y2, col, lw = 3, alpha = 0.8) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(0.9, lw * 0.34);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  function drawBoltPath(ctx, x1, y1, x2, y2, segs, amp, col, lw, seed = 0) {
    const pts = [{ x: x1, y: y1 }];
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const off = Math.sin(seed * 13.7 + i * 7.3) * amp + Math.cos(seed * 5.1 + i * 11.9) * (amp * 0.45);
      pts.push({ x: x1 + dx * f + nx * off, y: y1 + dy * f + ny * off });
    }
    pts.push({ x: x2, y: y2 });
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = col; ctx.lineWidth = lw * 2.1; ctx.globalAlpha = 0.45; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.globalAlpha = 0.92; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.2, lw * 0.38); ctx.globalAlpha = 1; ctx.stroke();
    ctx.restore();
  }

  function drawSkyAndMoon(ctx, game, theme, cam, W, groundY) {
    const t = game.time || 0;
    const sg = ctx.createLinearGradient(0, -120, 0, groundY + 40);
    sg.addColorStop(0, theme.skyTop);
    sg.addColorStop(0.55, theme.skyMid);
    sg.addColorStop(1, theme.skyBot);
    ctx.fillStyle = sg;
    ctx.fillRect(-200, -200, W + 400, groundY + 260);

    // Subtle drifting stars
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 197 + 43) % (W + 140)) - 70 - cam * 0.25;
      const sy = ((i * 89 + 19) % Math.max(160, groundY - 220)) + 16;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2.1));
      ctx.globalAlpha = tw * 0.55;
      ctx.fillRect(sx, sy, (i % 3 === 0 ? 2.4 : 1.5), (i % 3 === 0 ? 2.4 : 1.5));
    }
    ctx.globalAlpha = 1;

    // Moon with atmospheric corona & surface craters (fixes flat orange moon)
    const mx = W * 0.72 - cam * 0.6, my = 148, mr = 86;
    const corona = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 3.1);
    corona.addColorStop(0, theme.moon + '66');
    corona.addColorStop(0.45, theme.rim + '22');
    corona.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = corona;
    ctx.beginPath(); ctx.arc(mx, my, mr * 3.1, 0, Math.PI * 2); ctx.fill();

    const mg = ctx.createRadialGradient(mx - 22, my - 24, 12, mx, my, mr);
    mg.addColorStop(0, '#fff7ed');
    mg.addColorStop(0.45, theme.moon);
    mg.addColorStop(1, theme.skyMid);
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();

    // Subtle lunar craters
    ctx.save();
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    [[-26, -18, 18], [22, 16, 22], [-10, 34, 13], [32, -28, 11], [-36, 12, 9]].forEach(c => {
      ctx.beginPath(); ctx.arc(mx + c[0], my + c[1], c[2], 0, Math.PI * 2); ctx.fill();
    });
    if (theme.moon === '#7dd3fc' || theme.moon === '#e879f9' || theme.moon === '#ff2e5b') {
      ctx.fillStyle = theme.skyTop;
      ctx.globalAlpha = theme.moon === '#ff2e5b' ? 0.36 : 0.72;
      ctx.beginPath(); ctx.arc(mx - 28, my - 10, mr * 0.88, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Diagonal Moon God-Rays
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const rx = mx - 180 - i * 165 + Math.sin(t * 0.35 + i) * 28;
      const rg = ctx.createLinearGradient(rx + 210, 0, rx - 90, groundY);
      rg.addColorStop(0, theme.rim + '1e');
      rg.addColorStop(0.6, theme.fog);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      poly(ctx, [[rx + 150, -40], [rx + 275, -40], [rx + 20, groundY + 10], [rx - 140, groundY + 10]], rg, null);
    }
    ctx.restore();

    // Sky Cracks during Phase 2 / Dravos 100% / Vaelkor
    if (game.skyCracks && game.skyCracks.length) {
      game.skyCracks.forEach((pts, idx) => {
        if (!pts || pts.length < 2) return;
        ctx.save();
        ctx.strokeStyle = idx % 2 ? '#ff2e5b' : '#c084fc';
        ctx.lineWidth = 4.5; ctx.globalAlpha = 0.55 + Math.sin(t * 7 + idx) * 0.25;
        ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
        ctx.strokeStyle = '#fff1f2'; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.85; ctx.stroke();
        ctx.restore();
      });
    }
  }
  function drawParallaxRuins(ctx, game, theme, cam, groundY) {
    const t = game.time || 0;
    const isKronath = theme.accent === '#fbbf24';
    const isKarnok = theme.rim === '#ff6b1a';
    const isVexar = theme.rim === '#38bdf8';
    const isMorveth = theme.rim === '#84cc16';

    // Distant jagged citadel mountains
    ctx.fillStyle = 'rgba(6, 2, 12, 0.55)';
    ctx.beginPath(); ctx.moveTo(-200, groundY);
    for (let x = -200; x <= 1480; x += 110) {
      const h = 155 + Math.sin(x * 0.013) * 62 + Math.cos(x * 0.029) * 32;
      ctx.lineTo(x - cam * 0.8, groundY - h);
    }
    ctx.lineTo(1500, groundY); ctx.closePath(); ctx.fill();

    // Theme-specific mid-ground landmarks
    if (isKronath) {
      [[240, 290, 92, 0.35], [1040, 250, 118, -0.25], [640, 340, 68, 0.55]].forEach(g => {
        ctx.save(); ctx.translate(g[0] - cam * 1.4, g[1]); ctx.rotate(t * g[3]);
        ctx.strokeStyle = 'rgba(251,191,36,0.22)'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(0, 0, g[2], 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          ctx.fillStyle = 'rgba(103,232,249,0.18)';
          ctx.fillRect(Math.cos(a) * (g[2] - 8) - 5, Math.sin(a) * (g[2] - 8) - 5, 10, 10);
        }
        ctx.restore();
      });
    }

    const pillars = [120, 340, 560, 820, 1060, 1220];
    pillars.forEach((px, i) => {
      const x = px - cam * 1.6;
      const h = 185 + (i % 3) * 78;
      ctx.fillStyle = isKarnok ? '#1a0a07' : isMorveth ? '#0c1814' : '#0b0612';
      poly(ctx, [[x - 24, groundY], [x - 18, groundY - h], [x + 18, groundY - h], [x + 24, groundY]], ctx.fillStyle, theme.line, 1);
      if (isKarnok && i % 2 === 0) {
        glowLine(ctx, x, groundY - h + 20, x, groundY - 24, '#ff6b1a', 3, 0.48 + Math.sin(t * 5 + i) * 0.2);
      } else if (isVexar && i % 2 === 1) {
        const fy = groundY - h + 18;
        const fg = ctx.createRadialGradient(x, fy, 2, x, fy, 26);
        fg.addColorStop(0, '#fff7ed'); fg.addColorStop(0.4, '#38bdf8'); fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x, fy, 26, 0, Math.PI * 2); ctx.fill();
      } else if (isMorveth) {
        const ly = groundY - h + 26;
        ctx.strokeStyle = '#3f6212'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, groundY - h); ctx.lineTo(x, ly); ctx.stroke();
        ctx.fillStyle = i % 2 ? '#a3e635' : '#c084fc';
        ctx.beginPath(); ctx.arc(x, ly + 8, 6 + Math.sin(t * 3 + i) * 1.5, 0, Math.PI * 2); ctx.fill();
      } else if (theme.rim === '#ff2e5b' || theme.rim === '#c026d3') {
        const sway = Math.sin(t * 2.2 + i) * 8;
        poly(ctx, [[x - 14, groundY - h + 10], [x + 14, groundY - h + 10], [x + 10 + sway, groundY - h + 98], [x + sway, groundY - h + 122], [x - 12 + sway, groundY - h + 96]], '#2d0826', theme.rim, 1);
      }
    });

    // Horizon mist band
    const mg = ctx.createLinearGradient(0, groundY - 120, 0, groundY);
    mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(1, theme.fog);
    ctx.fillStyle = mg; ctx.fillRect(-200, groundY - 120, W + 400, 120);
  }

  function drawArenaFloor(ctx, game, theme, floorCracks, groundY, W, H) {
    const fg = ctx.createLinearGradient(0, groundY, 0, H + 120);
    fg.addColorStop(0, theme.floorTop);
    fg.addColorStop(0.28, theme.floorBot);
    fg.addColorStop(1, '#020004');
    ctx.fillStyle = fg;
    ctx.fillRect(-200, groundY, W + 400, H - groundY + 240);

    // Horizon rim reflection glow
    glowLine(ctx, -200, groundY, W + 200, groundY, theme.rim, 3, 0.55);

    // Stone slab perspective lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1.2;
    for (let x = -160; x <= W + 220; x += 92) {
      ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x + (x - W * 0.5) * 0.25, groundY + 95); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-200, groundY + 28); ctx.lineTo(W + 200, groundY + 28); ctx.stroke();

    // Glowing floor fissures from heavy slams / gravity
    if (floorCracks && floorCracks.length) {
      floorCracks.forEach(c => {
        const hw = (c.width || 140) * 0.5;
        const a = clamp((c.life || 1) / 2.2, 0, 1);
        ctx.save(); ctx.globalAlpha = a;
        ctx.strokeStyle = '#050107'; ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(c.x - hw, groundY + 8); ctx.lineTo(c.x - hw * 0.35, groundY + 18);
        ctx.lineTo(c.x, groundY + 4); ctx.lineTo(c.x + hw * 0.4, groundY + 22); ctx.lineTo(c.x + hw, groundY + 7);
        ctx.stroke();
        glowLine(ctx, c.x - hw * 0.72, groundY + 12, c.x + hw * 0.72, groundY + 14, theme.rim, 2.5, a * 0.75);
        ctx.restore();
      });
    }
  }

  function drawAmbientEmbers(ctx, embers) {
    if (!embers || !embers.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      ctx.globalAlpha = e.alpha !== undefined ? e.alpha : (e.a || 0.45);
      ctx.fillStyle = e.color || e.col || '#ff4d79';
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r || e.size || 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawBossHealAura(ctx, boss, game) {
    const active = (game.bossHealFxTimer || 0) > 0 || boss.pattern === 'chronoHeal' || boss.pattern === 'kronathHeal';
    if (!active) return;
    const t = game.time || 0;
    const isS3 = boss.id === 'vaelkor' && (boss.chronoStage || 0) >= 3;
    const col = isS3 ? '#ff2e5b' : '#67e8f9';
    const cy = boss.id === 'vaelkor' ? boss.y - 80 : boss.y - 125;
    const r = boss.id === 'vaelkor' ? 148 : 108;
    ctx.save();
    ctx.translate(boss.x, cy);
    ctx.rotate(-t * 1.4);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = col; ctx.lineWidth = 3.2; ctx.globalAlpha = 0.78;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, r - 18, 0, Math.PI * 1.6); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 12), Math.sin(a) * (r - 12));
      ctx.lineTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12)); ctx.stroke();
    }
    ctx.restore();
  }
  function drawV6Hazard(ctx, h, groundY, t) {
    if (h.kind === 'skySpear') {
      const pTele = h.maxTele ? clamp(1 - h.telegraph / h.maxTele, 0, 1) : 1;
      // Dark crimson portal circle in the sky
      ctx.save(); ctx.translate(h.sx, h.sy);
      const pg = ctx.createRadialGradient(0, 0, 4, 0, 0, 44);
      pg.addColorStop(0, '#050108'); pg.addColorStop(0.55, '#ff2e5b'); pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(0, 0, 48 * (0.4 + pTele * 0.6), 18, h.angle * 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      if (!h.launched) {
        ctx.save(); ctx.strokeStyle = `rgba(255,46,91,${0.32 + pTele * 0.5})`; ctx.setLineDash([12, 8]); ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(h.sx, h.sy); ctx.lineTo(h.tx, h.ty); ctx.stroke(); ctx.restore();
      } else {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle);
        glowLine(ctx, -120, 0, 10, 0, '#ff2e5b', 8, 0.72);
        poly(ctx, [[-82, -7], [4, -10], [42, 0], [4, 10], [-82, 7]], '#140316', '#fde047', 1.8);
        glowLine(ctx, -56, 0, 32, 0, '#fff1f2', 3, 0.9);
        ctx.restore();
      }
    } else if (h.kind === 'soulChain') {
      if (!h.firing) {
        const pulse = 0.4 + 0.4 * Math.sin(t * 28);
        ctx.save(); ctx.strokeStyle = `rgba(255,46,91,${pulse})`; ctx.setLineDash([14, 10]); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(h.x1, h.y1); ctx.lineTo(h.x2, h.y2); ctx.stroke(); ctx.restore();
      } else {
        const dx = h.x2 - h.x1, dy = h.y2 - h.y1, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
        ctx.save(); ctx.translate(h.x1, h.y1); ctx.rotate(ang);
        glowLine(ctx, 0, 0, len, 0, '#ff2e5b', (h.width || 20) * 0.95, 0.75);
        for (let lx = 0; lx < len; lx += 34) {
          ctx.fillStyle = lx % 68 === 0 ? '#18051a' : '#4c0519';
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(lx, 0, 16, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }
    } else if (h.kind === 'eclipseSlash') {
      const len = h.len || 185, a = clamp(h.life / (h.maxLife || 1.9), 0, 1);
      const drawArc = (rot) => {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(rot); ctx.globalAlpha = a;
        ctx.fillStyle = '#120312';
        ctx.beginPath(); ctx.moveTo(-22, -len * 0.65); ctx.quadraticCurveTo(68, 0, -22, len * 0.65);
        ctx.quadraticCurveTo(22, 0, -22, -len * 0.65); ctx.closePath(); ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(-18, -len * 0.62); ctx.quadraticCurveTo(62, 0, -18, len * 0.62); ctx.stroke();
        ctx.strokeStyle = '#fff1f2'; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
      };
      drawArc(h.angle);
      if (h.cross) drawArc(h.angle + 0.68);
    } else if (h.kind === 'abyssRoot') {
      if (!h.erupting) {
        const p = h.maxTele ? clamp(1 - h.telegraph / h.maxTele, 0, 1) : 1;
        ctx.save();
        const g = ctx.createRadialGradient(h.x, groundY, 4, h.x, groundY, 48 + p * 36);
        g.addColorStop(0, '#ff2e5b'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(h.x, groundY, 52 + p * 26, 14, 0, 0, Math.PI * 2); ctx.fill();
        glowLine(ctx, h.x - 36, groundY, h.x + 36, groundY, '#fde047', 3, 0.4 + p * 0.6);
        ctx.restore();
      } else {
        const rh = h.height || h.maxH || 360, hw = (h.width || 54) * 0.5;
        ctx.save(); ctx.translate(h.x, groundY); ctx.rotate(h.tilt || 0);
        poly(ctx, [[-hw, 10], [-hw * 0.48, -rh * 0.62], [0, -rh], [hw * 0.52, -rh * 0.58], [hw, 10]], '#120312', '#ff2e5b', 2.4);
        // Side thorns & blood-red core vein
        poly(ctx, [[-hw * 0.6, -rh * 0.35], [-hw * 1.45, -rh * 0.48], [-hw * 0.45, -rh * 0.52]], '#180416', '#f43f5e', 1.4);
        poly(ctx, [[hw * 0.58, -rh * 0.45], [hw * 1.5, -rh * 0.6], [hw * 0.44, -rh * 0.66]], '#180416', '#f43f5e', 1.4);
        glowLine(ctx, 0, 4, 0, -rh + 12, '#ff2e5b', 4, 0.85);
        ctx.restore();
      }
    } else if (h.kind === 'realityCrack') {
      const len = h.len || 310, hw = len * 0.5;
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle || 0);
      if (!h.triggered) {
        const jit = Math.sin(t * 58) * 3;
        glowLine(ctx, -hw, jit, hw, -jit, '#c084fc', 5, 0.85);
        ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-hw, 0); ctx.lineTo(-hw * 0.3, -10 + jit); ctx.lineTo(hw * 0.25, 11 - jit); ctx.lineTo(hw, 0); ctx.stroke();
      } else {
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(0, 0, 8, 0, 0, hw * 0.9);
        g.addColorStop(0, '#fff'); g.addColorStop(0.28, '#ff2e5b'); g.addColorStop(1, 'rgba(192,132,252,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, hw * 1.05, 58, 0, 0, Math.PI * 2); ctx.fill();
        glowLine(ctx, -hw * 1.15, 0, hw * 1.15, 0, '#fff1f2', 16, 0.95);
        for (let i = -2; i <= 2; i++) glowLine(ctx, i * 48, 0, i * 54 + 14, (i % 2 ? 48 : -48), '#c084fc', 4, 0.78);
      }
      ctx.restore();
    } else if (h.kind === 'supernova') {
      ctx.save(); ctx.translate(h.x, h.y);
      if (!h.exploded) {
        const prog = h.maxCharge ? clamp(1 - h.charge / h.maxCharge, 0, 1) : 0.5;
        const rr = 34 + prog * 48;
        const g = ctx.createRadialGradient(0, 0, rr * 0.4, 0, 0, rr * 2.4);
        g.addColorStop(0, '#000'); g.addColorStop(0.38, '#ff2e5b'); g.addColorStop(0.7, '#fde04766'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rr * 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.rotate(t * (4 + prog * 6));
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(0, 0, rr * 1.65, rr * 0.42, 0.35, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, rr * 1.35, rr * 0.36, -0.5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#020004'; ctx.beginPath(); ctx.arc(0, 0, rr * 0.55, 0, Math.PI * 2); ctx.fill();
        // Shrinking danger ring
        ctx.strokeStyle = 'rgba(255,46,91,0.5)'; ctx.setLineDash([12, 8]); ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, (h.maxR || 365) * (1 - prog * 0.12), 0, Math.PI * 2); ctx.stroke();
      } else {
        const ep = clamp(1 - h.life / 0.72, 0, 1);
        const rad = 60 + (h.maxR || 365) * Math.min(1, ep * 1.25);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = clamp(1 - ep * 0.9, 0, 1);
        const g = ctx.createRadialGradient(0, 0, 12, 0, 0, rad);
        g.addColorStop(0, '#fff'); g.addColorStop(0.32, '#fde047'); g.addColorStop(0.68, '#ff2e5b'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff1f2'; ctx.lineWidth = 10 * (1 - ep * 0.6);
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.92, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawHazards(ctx, hazards, groundY, game) {
    if (!hazards || !hazards.length) return;
    const t = game.time || 0;
    for (let i = 0; i < hazards.length; i++) {
      const h = hazards[i];
      if (!h) continue;
      if (h.kind === 'skySpear' || h.kind === 'soulChain' || h.kind === 'eclipseSlash' || h.kind === 'abyssRoot' || h.kind === 'realityCrack' || h.kind === 'supernova') {
        drawV6Hazard(ctx, h, groundY, t); continue;
      }
      if (h.kind === 'thunderBolt') {
        if ((h.delay || 0) > 0) {
          glowLine(ctx, h.x - 16, groundY, h.x + 16, groundY, '#fde047', 2, 0.55); continue;
        }
        const sx = h.startX !== undefined ? h.startX : h.x + (h.tilt || 0) * 260;
        const a = clamp((h.life || 0.4) / (h.maxLife || 0.52), 0, 1);
        ctx.save(); ctx.globalAlpha = a;
        const col = h.fullAwaken ? '#ff2e5b' : '#fde047';
        drawBoltPath(ctx, sx, -40, h.x, h.targetY || (groundY - 22), 11, h.fullAwaken ? 34 : 22, col, h.fullAwaken ? 10 : 7, t * 20 + i);
        if (h.fullAwaken) drawBoltPath(ctx, sx + 22, -40, h.x, h.targetY || (groundY - 22), 9, 26, '#fde047', 5, t * 28 + i + 3);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = col; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(h.x, h.targetY || groundY - 4, 24 + (1 - a) * 115, 10 + (1 - a) * 26, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else if (h.kind === 'sweepTelegraph') {
        const p = h.maxTimer ? clamp(1 - h.timer / h.maxTimer, 0, 1) : 0.5;
        ctx.save(); ctx.strokeStyle = `rgba(255,46,91,${0.3 + p * 0.6})`; ctx.setLineDash([12, 8]); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(h.x1, h.y1); ctx.lineTo(h.x2, h.y2); ctx.stroke(); ctx.restore();
      } else if (h.kind === 'slamColumn') {
        const p = h.maxTimer ? clamp(1 - h.timer / h.maxTimer, 0, 1) : 0.5;
        ctx.save();
        ctx.fillStyle = `rgba(255,46,91,${0.08 + p * 0.2})`; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, groundY);
        glowLine(ctx, h.x - h.width * 0.5, groundY, h.x + h.width * 0.5, groundY, '#fde047', 4, 0.5 + p * 0.5);
        ctx.restore();
      } else if (h.kind === 'shockwave') {
        const col = h.color || '#ff2e5b', w = h.w || 46, ht = h.h || 66;
        ctx.save();
        poly(ctx, [[h.x - w * 0.5, groundY + 4], [h.x, groundY - ht], [h.x + w * 0.5, groundY + 4]], '#160416', col, 2.2);
        glowLine(ctx, h.x, groundY, h.x, groundY - ht + 6, col, 4, 0.85);
        ctx.restore();
      } else if (h.kind === 'debrisColumn') {
        if (!h.falling) {
          ctx.fillStyle = 'rgba(192,132,252,0.16)'; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, groundY);
          glowLine(ctx, h.x - h.width * 0.5, groundY, h.x + h.width * 0.5, groundY, '#c084fc', 3, 0.8);
        } else {
          poly(ctx, [[h.x - 24, h.y - 36], [h.x + 22, h.y - 26], [h.x + 28, h.y + 30], [h.x - 22, h.y + 34]], '#1b1126', '#c084fc', 2);
        }
      } else if (h.kind === 'boulder') {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(t * 2.5);
        poly(ctx, [[-26, -12], [-8, -28], [22, -18], [28, 12], [6, 26], [-24, 18]], '#1e102b', '#e879f9', 2);
        ctx.restore();
      } else if (h.kind === 'chainHook') {
        ctx.save(); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 4; ctx.setLineDash([12, 6]);
        ctx.beginPath(); ctx.moveTo(h.sx, h.sy); ctx.lineTo(h.hx, h.hy); ctx.stroke(); ctx.setLineDash([]);
        poly(ctx, [[h.hx - 16, h.hy - 12], [h.hx + 18, h.hy], [h.hx - 16, h.hy + 12]], '#3f3f46', '#fde047', 1.8);
        ctx.restore();
      } else if (h.kind === 'cursePool') {
        const g = ctx.createRadialGradient(h.x, groundY, 6, h.x, groundY, h.radius);
        g.addColorStop(0, '#a3e635aa'); g.addColorStop(0.65, '#4c1d9588'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(h.x, groundY + 2, h.radius, 18, 0, 0, Math.PI * 2); ctx.fill();
      } else if (h.kind === 'timeCut') {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle || 0);
        glowLine(ctx, -95, 0, 95, 0, h.ready ? '#fde047' : '#67e8f9', h.ready ? 9 : 3, h.ready ? 1 : 0.65);
        ctx.restore();
      } else if (h.kind === 'auraBurst') {
        const a = clamp(h.life / (h.maxLife || 0.36), 0, 1);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
        ctx.strokeStyle = h.color || '#ff2e5b'; ctx.lineWidth = 10 * a;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      } else if (h.kind === 'vortex') {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(t * 4);
        const vg = ctx.createRadialGradient(0, 0, 10, 0, 0, h.r * 0.65);
        vg.addColorStop(0, '#020004'); vg.addColorStop(0.55, '#9333ea66'); vg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(0, 0, h.r * 0.65, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, h.r * 0.42, 0, Math.PI * 1.4); ctx.stroke(); ctx.restore();
      } else if (h.kind === 'meteor') {
        ctx.save(); ctx.translate(h.x, h.y);
        glowLine(ctx, 18, -68, 0, 0, '#ff2e5b', 18, 0.55);
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4c0519'; ctx.beginPath(); ctx.arc(-4, 4, 15, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (h.kind === 'annihilationBeam') {
        if (!h.firing) {
          ctx.fillStyle = 'rgba(255,46,91,0.18)'; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, groundY);
          glowLine(ctx, h.x, 0, h.x, groundY, '#ff2e5b', 4, 0.72);
        } else {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(255,46,91,0.62)'; ctx.fillRect(h.x - h.width * 0.5, -40, h.width, groundY + 60);
          ctx.fillStyle = '#fff1f2'; ctx.fillRect(h.x - h.width * 0.22, -40, h.width * 0.44, groundY + 60);
          ctx.restore();
        }
      }
    }
  }

  function drawHeroWings(ctx, lvl, t, hover) {
    const full = lvl >= 2;
    const flap = Math.sin(t * (hover ? 18 : 8)) * (full ? 10 : 6);
    const span = full ? 108 : 66;
    const rim = full ? '#fde047' : '#ff2e5b';
    [-1, 1].forEach(dir => {
      ctx.save(); ctx.scale(dir, 1);
      ctx.fillStyle = full ? '#140314' : '#1b0518';
      ctx.beginPath();
      ctx.moveTo(4, -52);
      ctx.quadraticCurveTo(span * 0.45, -108 + flap, span, -96 + flap);
      ctx.lineTo(span * 0.82, -62 + flap * 0.6);
      ctx.quadraticCurveTo(span * 0.96, -42, span * 0.72, -26);
      ctx.lineTo(span * 0.42, -38);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rim; ctx.lineWidth = full ? 2.8 : 2.1; ctx.stroke();
      glowLine(ctx, 18, -58, span * 0.92, -88 + flap, full ? '#fde047' : '#ff2e5b', full ? 2.6 : 1.7, full ? 0.9 : 0.72);
      if (full) drawBoltPath(ctx, 14, -56, span * 0.98, -90 + flap, 5, 11, '#fde047', 2.4, t * 24 + dir);
      ctx.restore();
    });
  }

  function drawHeroWeapon(ctx, hero, t, swCol) {
    const id = hero.activeSword || 1;
    const ego = hero.egoSwordBonus || 0;
    const chg = hero.isCharging ? clamp(hero.chargeTime || 0, 0, 1.5) : 0;
    ctx.save();
    ctx.translate(10, -44);
    const atkAng = hero.attackTimer > 0 ? 1.15 : (hero.hammerHoverTimer > 0 ? -1.45 : (chg > 0 ? -0.95 - chg * 0.4 : -0.32));
    ctx.rotate(atkAng);
    if (id === 3) {
      // Oversized brutal Thunder Hammer with glowing runes & crackling sparks
      const sc = hero.hammerAwakenLevel >= 2 ? 1.32 : 1.16;
      ctx.scale(sc, sc);
      ctx.fillStyle = '#27272a'; ctx.fillRect(-4, -58, 8, 72);
      poly(ctx, [[-24, -84], [24, -84], [28, -52], [-28, -52]], '#18051a', hero.hammerAwakenLevel >= 2 ? '#fde047' : '#ff2e5b', 2.2);
      glowLine(ctx, -18, -68, 18, -68, '#fde047', 3.5, 0.85);
      glowLine(ctx, 0, -79, 0, -57, '#ff2e5b', 2.8, 0.85);
      if (chg > 0.1 || hero.hammerHoverTimer > 0 || Math.random() < 0.35) {
        drawBoltPath(ctx, -26, -68, 28, -68, 5, 9, '#fde047', 2.2, t * 30);
      }
    } else if (id === 4) {
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, -10, 9, 0, Math.PI * 2); ctx.stroke();
      poly(ctx, [[-3, -14], [0, -76], [3, -14]], '#e0f2fe', '#67e8f9', 1.4);
      glowLine(ctx, 0, -16, 0, -72, '#67e8f9', 2.8, 0.88);
    } else {
      const len = id === 2 ? 72 : 76;
      const edge = ego > 0 ? '#fde047' : swCol;
      poly(ctx, [[-4, -6], [-1, -len], [5, -len + 12], [5, -6]], '#0c0416', edge, 1.8);
      glowLine(ctx, 1, -10, 1, -len + 4, ego >= 20 ? '#ff2e5b' : edge, ego > 0 ? 3.8 : 2.6, 0.9);
    }
    ctx.restore();
  }
  function drawAfterimages(ctx, hero) {
    if (!hero.afterimages || !hero.afterimages.length) return;
    ctx.save();
    for (let i = 0; i < hero.afterimages.length; i++) {
      const a = hero.afterimages[i];
      ctx.globalAlpha = clamp((a.alpha !== undefined ? a.alpha : 0.35), 0, 0.6);
      ctx.fillStyle = a.color || '#ff2e5b';
      ctx.beginPath(); ctx.ellipse(a.x, a.y - 42, 16, 36, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawShadowTome(ctx, hero, game, SWORD_INFO) {
    const t = game.time || 0;
    const sw = (SWORD_INFO && SWORD_INFO[hero.activeSword]) || { color: '#ff2e5b' };
    const tx = hero.x - hero.facing * 36, ty = hero.y - 68 + Math.sin(t * 4) * 7;
    ctx.save(); ctx.translate(tx, ty);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    g.addColorStop(0, sw.color || '#ff2e5b'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-10, -7], [0, -5], [10, -7], [10, 7], [0, 9], [-10, 7]], '#160416', '#fde047', 1.2);
    ctx.restore();
  }

  function drawHero(ctx, hero, game, SWORD_INFO, groundY) {
    const t = game.time || 0;
    const sw = (SWORD_INFO && SWORD_INFO[hero.activeSword]) || { color: '#ff2e5b' };
    const swCol = sw.color || '#ff2e5b';
    const awLv = hero.form >= 4 ? 2 : (hero.hammerAwakenLevel || 0);
    const showWings = awLv >= 1 || hero.hammerHoverTimer > 0 || hero.hammerSmashFxTimer > 0;
    const wingLv = (hero.hammerAwakenLevel >= 2 || hero.form >= 4) ? 2 : (showWings ? Math.max(1, awLv) : 0);

    // Shadow on arena floor
    const k = clamp(1 - Math.max(0, groundY - hero.y) / 300, 0.3, 1);
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.55 * k})`;
    ctx.beginPath(); ctx.ellipse(hero.x, groundY + 4, 28 * k, 8 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    ctx.save();
    ctx.translate(hero.x, hero.y);
    ctx.scale(hero.facing >= 0 ? 1 : -1, 1);
    if (hero.hitFlash > 0 && Math.floor(t * 30) % 2 === 0) ctx.globalAlpha = 0.65;

    if (wingLv >= 1) drawHeroWings(ctx, wingLv, t, (hero.hammerHoverTimer || 0) > 0);

    // Charge / Apex Aura Pillar
    if (hero.isCharging || (hero.hammerHoverTimer || 0) > 0 || (hero.egoSwordBonus || 0) > 0) {
      const intense = hero.isCharging || (hero.hammerHoverTimer || 0) > 0;
      const g = ctx.createRadialGradient(0, -44, 6, 0, -44, intense ? 66 : 42);
      g.addColorStop(0, (hero.activeSword === 3 ? '#fde047' : '#ff2e5b') + (intense ? '88' : '38'));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -44, intense ? 66 : 42, 0, Math.PI * 2); ctx.fill();
    }

    // Flowing dark coat, legs & armored body
    const lean = clamp((hero.vx || 0) / 520, -0.22, 0.22);
    ctx.rotate(lean);
    const wave = Math.sin(t * 14) * 7;
    poly(ctx, [[-10, -58], [10, -58], [16, -24], [-28 - wave, -10]], '#0b0614', '#ff2e5b', 1.4);
    poly(ctx, [[-8, -28], [-16, 0], [-5, 0], [-2, -26]], '#111827', '#334155', 1);
    poly(ctx, [[4, -28], [6, 0], [17, 0], [12, -26]], '#1f2937', '#334155', 1);
    poly(ctx, [[-11, -60], [12, -60], [10, -28], [-10, -28]], '#0f172a', swCol, 1.5);

    drawHeroWeapon(ctx, hero, t, swCol);

    // Head, spiky hair & LONG BRIGHT SOLO-LEVELING RED EYE GLOW TRAIL
    ctx.fillStyle = '#fde6d2'; ctx.beginPath(); ctx.arc(2, -70, 10, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-11, -72], [-14, -84], [-2, -88], [8, -86], [14, -76], [8, -68], [0, -73]], '#09090b', '#334155', 1);
    const boostEye = (hero.hammerHoverTimer || 0) > 0 || (hero.hammerSmashFxTimer || 0) > 0 || wingLv >= 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const trailLen = boostEye ? 58 : 34;
    ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = boostEye ? 5.2 : 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(6, -70); ctx.quadraticCurveTo(-trailLen * 0.45, -74 + Math.sin(t * 22) * 3, -trailLen, -68 + Math.cos(t * 18) * 5); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6, -70, boostEye ? 3.2 : 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawHeroChronoHealFX(ctx, hero, game) {
    if (!hero.isChronoHealing && !(hero.chronoHealTimer > 0)) return;
    const t = game.time || 0;
    ctx.save(); ctx.translate(hero.x, hero.y - 44); ctx.rotate(t * 2.5);
    ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawChronoSphere(ctx, hero, game) {
    if (!((game.chronoSealTimer || 0) > 0)) return;
    const t = game.time || 0, rem = Math.ceil(game.chronoSealTimer);
    const col = game.chronoSealTimer > 5 ? '#ff2e5b' : '#67e8f9';
    ctx.save(); ctx.translate(hero.x, hero.y - 46);
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, 82);
    g.addColorStop(0, 'rgba(103,232,249,0.08)'); g.addColorStop(0.75, col + '33'); g.addColorStop(1, col + '88');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.save(); ctx.rotate(-t * 1.1); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 64, 0, Math.PI * 1.6); ctx.stroke(); ctx.restore();
    ctx.font = 'bold 18px system-ui, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText(`${rem}s`, 0, -88);
    ctx.restore();
  }

  function drawProjectiles(ctx, projectiles, game) {
    if (!projectiles || !projectiles.length) return;
    const t = game.time || 0;
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i]; if (!p) continue;
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.kind === 'dagger' || p.kind === 'clockDart') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        poly(ctx, [[-18, -4], [18, 0], [-18, 4]], p.kind === 'clockDart' ? '#e0f2fe' : '#cbd5e1', p.kind === 'clockDart' ? '#fde047' : '#38bdf8', 1.4);
      } else {
        const col = p.parried ? '#67e8f9' : (p.color || '#d946ef');
        const r = p.radius || 28;
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 1.45);
        g.addColorStop(0, '#fff'); g.addColorStop(0.4, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(t * 5); ctx.strokeStyle = p.parried ? '#fde047' : '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, Math.PI * 1.3); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawSlashes(ctx, slashes) {
    if (!slashes || !slashes.length) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < slashes.length; i++) {
      const s = slashes[i]; if (!s) continue;
      const a = clamp(s.life / (s.maxLife || 0.16), 0, 1);
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle || 0); ctx.scale(s.facing || 1, 1); ctx.globalAlpha = a;
      ctx.strokeStyle = s.color || '#ff2e5b'; ctx.lineWidth = (s.type === 99 ? 8 : 14) * a; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, s.radius || 68, -0.95, 0.95); ctx.stroke();
      ctx.strokeStyle = s.core || '#fff'; ctx.lineWidth = Math.max(2, 5 * a); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawParticles(ctx, particles) {
    if (!particles || !particles.length) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]; if (!p) continue;
      ctx.globalAlpha = clamp((p.life || 0) / (p.maxLife || 0.4), 0, 1);
      ctx.fillStyle = p.color || '#ff2e5b';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size || p.r || 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawFloatTexts(ctx, list) {
    if (!list || !list.length) return;
    ctx.save(); ctx.textAlign = 'center';
    for (let i = 0; i < list.length; i++) {
      const f = list[i]; if (!f) continue;
      ctx.globalAlpha = clamp((f.life || 0) / (f.maxLife || 0.7), 0, 1);
      ctx.font = `900 ${f.size || 20}px system-ui, sans-serif`;
      ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color || '#fff'; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  function drawGravityOverlay(ctx, hero, game, groundY, W) {
    ctx.save(); ctx.strokeStyle = 'rgba(192,132,252,0.28)'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const lx = ((i * 109 + game.time * 40) % W), ly = ((game.time * 520 + i * 90) % groundY);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 42); ctx.stroke();
    }
    if ((hero.gravityStage || 0) === 0) {
      const p = clamp(hero.gravityProgress || 0, 0, 1);
      ctx.fillStyle = 'rgba(15,23,42,0.8)'; ctx.fillRect(hero.x - 36, hero.y - 108, 72, 8);
      ctx.fillStyle = '#fde047'; ctx.fillRect(hero.x - 36, hero.y - 108, 72 * p, 8);
    }
    ctx.restore();
  }

  function drawStatusOverlays(ctx, game, W, H) {
    if ((game.timeFreezeTimer || 0) > 0) { ctx.fillStyle = 'rgba(14,165,233,0.12)'; ctx.fillRect(-100, -100, W + 200, H + 200); }
    if ((game.curseWorldTimer || 0) > 0) { ctx.fillStyle = 'rgba(101,163,13,0.09)'; ctx.fillRect(-100, -100, W + 200, H + 200); }
    if ((game.impactFrameTimer || 0) > 0) { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-100, -100, W + 200, H + 200); }
  }

  function drawSpeedLines(ctx, game, alpha, W, H) {
    ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${clamp(alpha * 0.4, 0, 0.5)})`; ctx.lineWidth = 2;
    const cx = W * 0.5, cy = H * 0.5;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + (game.time || 0) * 0.8;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 320, cy + Math.sin(a) * 200); ctx.lineTo(cx + Math.cos(a) * 760, cy + Math.sin(a) * 460); ctx.stroke();
    }
    ctx.restore();
  }

  return {
    drawSkyAndMoon, drawParallaxRuins, drawArenaFloor, drawAmbientEmbers,
    drawBossHealAura, drawHazards, drawAfterimages, drawShadowTome, drawHero,
    drawHeroChronoHealFX, drawChronoSphere, drawProjectiles, drawSlashes,
    drawParticles, drawFloatTexts, drawGravityOverlay, drawStatusOverlays, drawSpeedLines
  };
})();
