/* Roots of Ego V7 — Dark Anime World, Roman Chrono Sphere, Original Weapons, Gravity Pose & Brutal VFX */
window.ROE_RENDER_WORLD = (() => {
  'use strict';

  const ROMANS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function poly(ctx, pts, fill, stroke, lw = 1.4) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function glowLine(ctx, x1, y1, x2, y2, col, lw = 3, alpha = 0.85) {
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

  function drawBolt(ctx, x1, y1, x2, y2, segs, amp, col, lw, seed = 0, branch = false) {
    const pts = [{ x: x1, y: y1 }];
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const off = Math.sin(seed * 12.9 + i * 7.1) * amp + Math.cos(seed * 4.7 + i * 11.3) * (amp * 0.45);
      pts.push({ x: x1 + dx * f + nx * off, y: y1 + dy * f + ny * off });
    }
    pts.push({ x: x2, y: y2 });
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = col; ctx.lineWidth = lw * 2.4; ctx.globalAlpha = 0.34; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.globalAlpha = 0.94; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.2, lw * 0.38); ctx.globalAlpha = 1; ctx.stroke();
    if (branch && pts.length > 5) {
      for (let i = 2; i < pts.length - 2; i += 2) {
        const p = pts[i], side = i % 4 === 0 ? 1 : -1;
        const bx = p.x + side * (42 + Math.abs(Math.sin(seed + i)) * 56), by = p.y + 46 + (i % 3) * 24;
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.8, lw * 0.38); ctx.globalAlpha = 0.72;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo((p.x + bx) * 0.5 - side * 14, (p.y + by) * 0.5); ctx.lineTo(bx, by); ctx.stroke();
      }
    }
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

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 197 + 43) % (W + 140)) - 70 - cam * 0.25;
      const sy = ((i * 89 + 19) % Math.max(160, groundY - 220)) + 16;
      ctx.globalAlpha = (0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2.1))) * 0.52;
      const sz = i % 3 === 0 ? 2.4 : 1.5;
      ctx.fillRect(sx, sy, sz, sz);
    }
    ctx.globalAlpha = 1;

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

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const rx = mx - 180 - i * 165 + Math.sin(t * 0.35 + i) * 26;
      const rg = ctx.createLinearGradient(rx + 210, 0, rx - 90, groundY);
      rg.addColorStop(0, theme.rim + '1e'); rg.addColorStop(0.6, theme.fog); rg.addColorStop(1, 'rgba(0,0,0,0)');
      poly(ctx, [[rx + 150, -40], [rx + 275, -40], [rx + 20, groundY + 10], [rx - 140, groundY + 10]], rg, null);
    }
    ctx.restore();

    if (game.skyCracks && game.skyCracks.length) {
      game.skyCracks.forEach((pts, idx) => {
        if (!pts || pts.length < 2) return;
        ctx.save();
        ctx.strokeStyle = idx % 2 ? '#ff2e5b' : '#c084fc';
        ctx.lineWidth = 4.6; ctx.globalAlpha = 0.58 + Math.sin(t * 7 + idx) * 0.22;
        ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
        ctx.strokeStyle = '#fff1f2'; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.88; ctx.stroke();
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

    ctx.fillStyle = 'rgba(6, 2, 12, 0.56)';
    ctx.beginPath(); ctx.moveTo(-200, groundY);
    for (let x = -200; x <= 1480; x += 110) {
      const h = 155 + Math.sin(x * 0.013) * 62 + Math.cos(x * 0.029) * 32;
      ctx.lineTo(x - cam * 0.8, groundY - h);
    }
    ctx.lineTo(1500, groundY); ctx.closePath(); ctx.fill();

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

    [120, 340, 560, 820, 1060, 1220].forEach((px, i) => {
      const x = px - cam * 1.6, h = 185 + (i % 3) * 78;
      const fill = isKarnok ? '#1a0a07' : isMorveth ? '#0c1814' : '#0b0612';
      poly(ctx, [[x - 24, groundY], [x - 18, groundY - h], [x + 18, groundY - h], [x + 24, groundY]], fill, theme.line, 1);
      if (isKarnok && i % 2 === 0) {
        glowLine(ctx, x, groundY - h + 20, x, groundY - 24, '#ff6b1a', 3, 0.48 + Math.sin(t * 5 + i) * 0.2);
      } else if (isVexar && i % 2 === 1) {
        const fy = groundY - h + 18, fg = ctx.createRadialGradient(x, fy, 2, x, fy, 26);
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

    const mg = ctx.createLinearGradient(0, groundY - 120, 0, groundY);
    mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(1, theme.fog);
    ctx.fillStyle = mg; ctx.fillRect(-200, groundY - 120, 1700, 120);
  }

  function drawArenaFloor(ctx, game, theme, floorCracks, groundY, W, H) {
    const fg = ctx.createLinearGradient(0, groundY, 0, H + 120);
    fg.addColorStop(0, theme.floorTop); fg.addColorStop(0.28, theme.floorBot); fg.addColorStop(1, '#020004');
    ctx.fillStyle = fg; ctx.fillRect(-200, groundY, W + 400, H - groundY + 240);
    glowLine(ctx, -200, groundY, W + 200, groundY, theme.rim, 3, 0.55);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1.2;
    for (let x = -160; x <= W + 220; x += 92) {
      ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x + (x - W * 0.5) * 0.25, groundY + 95); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-200, groundY + 28); ctx.lineTo(W + 200, groundY + 28); ctx.stroke();

    if (floorCracks && floorCracks.length) {
      floorCracks.forEach(c => {
        const hw = (c.width || 140) * 0.5, a = clamp((c.life || 1) / 2.2, 0, 1);
        ctx.save(); ctx.globalAlpha = a;
        ctx.strokeStyle = '#050107'; ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(c.x - hw, groundY + 8); ctx.lineTo(c.x - hw * 0.35, groundY + 18);
        ctx.lineTo(c.x, groundY + 4); ctx.lineTo(c.x + hw * 0.4, groundY + 22); ctx.lineTo(c.x + hw, groundY + 7);
        ctx.stroke();
        glowLine(ctx, c.x - hw * 0.72, groundY + 12, c.x + hw * 0.72, groundY + 14, c.color || theme.rim, 2.8, a * 0.78);
        ctx.restore();
      });
    }
  }

  function drawAmbientEmbers(ctx, embers) {
    if (!embers || !embers.length) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      ctx.globalAlpha = e.alpha !== undefined ? e.alpha : (e.a || 0.45);
      ctx.fillStyle = e.color || (e.hue === 'violet' ? '#c084fc' : '#ff4d79');
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r || e.size || 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawBossHealAura(ctx, boss, game) {
    const active = (game.bossHealFxTimer || 0) > 0 || boss.pattern === 'chronoHeal' || boss.pattern === 'kronathHeal';
    if (!active) return;
    const t = game.time || 0, isS3 = boss.id === 'vaelkor' && (boss.chronoStage || 0) >= 3;
    const col = isS3 ? '#ff2e5b' : '#67e8f9';
    const cy = boss.id === 'vaelkor' ? boss.y - 80 : boss.y - 125;
    const r = boss.id === 'vaelkor' ? 156 : 112;
    ctx.save(); ctx.translate(boss.x, cy); ctx.rotate(-t * 1.15);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, r - 24, 0, Math.PI * 2); ctx.stroke();
    ctx.font = 'bold 12px Georgia, serif'; ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 - Math.PI * 0.5;
      ctx.save(); ctx.rotate(a + Math.PI * 0.5); ctx.fillText(ROMANS[i], 0, -(r - 12)); ctx.restore();
    }
    ctx.restore();
  }

  function drawChronoSphere(ctx, hero, game) {
    if (!((game.chronoSealTimer || 0) > 0)) return;
    const t = game.time || 0, rem = game.chronoSealTimer;
    const sealMax = game.chronoSealMax || (rem > 5 ? 7 : rem > 3 ? 5 : 3);
    const prog = clamp(rem / sealMax, 0, 1);
    const isS3 = sealMax >= 7;
    const col = isS3 ? '#ff4d79' : '#67e8f9';
    const gold = '#fde047';
    const cx = hero.x, cy = hero.y - 48, R = 104;

    ctx.save(); ctx.translate(cx, cy);
    // Frosted glass prison dome
    const g = ctx.createRadialGradient(-18, -24, 14, 0, 0, R);
    g.addColorStop(0, 'rgba(224,242,254,0.06)');
    g.addColorStop(0.68, isS3 ? 'rgba(255,46,91,0.16)' : 'rgba(56,189,248,0.18)');
    g.addColorStop(1, col + '88');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();

    // Double golden/cyan bezel + 12 Roman numerals dial
    ctx.strokeStyle = col; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, R - 22, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.rotate(-t * 0.28);
    ctx.font = 'bold 13px Georgia, serif'; ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.save(); ctx.rotate(a);
      ctx.fillText(ROMANS[i], 0, -(R - 11));
      ctx.strokeStyle = i % 3 === 0 ? gold : col; ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.1;
      ctx.beginPath(); ctx.moveTo(0, -(R - 22)); ctx.lineTo(0, -(R - 28)); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Ornate rotating clock hands frozen inside the seal
    ctx.save(); ctx.rotate(-t * 0.35);
    ctx.strokeStyle = gold; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -(R - 36)); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.rotate(t * 2.1);
    ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -(R - 24)); ctx.stroke();
    ctx.restore();

    // Orbiting crystalline glass lock shards
    for (let i = 0; i < 4; i++) {
      const a = t * 1.4 + i * Math.PI * 0.5;
      ctx.save(); ctx.translate(Math.cos(a) * (R + 10), Math.sin(a) * (R + 10)); ctx.rotate(a + Math.PI * 0.5);
      poly(ctx, [[0, -9], [5, 0], [0, 9], [-5, 0]], col, '#fff', 1); ctx.restore();
    }

    // Outer shrinking countdown ring
    ctx.strokeStyle = gold; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, R + 6, -Math.PI * 0.5, -Math.PI * 0.5 + prog * Math.PI * 2); ctx.stroke();
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.textAlign = 'center';
    ctx.strokeText(`${Math.ceil(rem)}s`, 0, -(R + 18));
    ctx.fillStyle = '#fef08a'; ctx.fillText(`${Math.ceil(rem)}s`, 0, -(R + 18));
    ctx.restore();
  }
  function drawV6Hazard(ctx, h, groundY, t) {
    if (h.kind === 'skySpear') {
      const pTele = h.maxTele ? clamp(1 - h.telegraph / h.maxTele, 0, 1) : 1;
      // Ornate layered crimson portal gate
      ctx.save(); ctx.translate(h.sx, h.sy);
      const pr = 46 * (0.45 + pTele * 0.55);
      const pg = ctx.createRadialGradient(0, 0, 4, 0, 0, pr * 1.25);
      pg.addColorStop(0, '#040008'); pg.addColorStop(0.52, '#be123c'); pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.25, 22, h.angle * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 0, pr, 16, h.angle * 0.12, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 0, pr * 0.65, 10, h.angle * 0.12, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (!h.launched) {
        ctx.save();
        ctx.strokeStyle = `rgba(255,46,91,${0.25 + pTele * 0.55})`; ctx.setLineDash([14, 9]); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(h.sx, h.sy); ctx.lineTo(h.tx, h.ty); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = `rgba(255,46,91,${0.22 + pTele * 0.4})`;
        ctx.beginPath(); ctx.ellipse(h.tx, h.ty, 36, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        // Massive ornate barbed demonic halberd-spear
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle);
        glowLine(ctx, -145, 0, 18, 0, '#ff2e5b', 11, 0.58);
        ctx.fillStyle = '#18051a'; ctx.fillRect(-108, -4.5, 114, 9);
        poly(ctx, [[-116, 0], [-100, -11], [-90, 0], [-100, 11]], '#2a0826', '#fde047', 1.4);
        poly(ctx, [[0, -14], [18, -22], [12, -8], [52, 0], [12, 8], [18, 22], [0, 14], [-8, 0]], '#120312', '#fde047', 2);
        glowLine(ctx, -84, 0, 42, 0, '#fff1f2', 3.4, 0.92);
        ctx.restore();
      }
    } else if (h.kind === 'soulChain') {
      if (!h.firing) {
        const pulse = 0.35 + 0.45 * Math.abs(Math.sin(t * 24));
        ctx.save(); ctx.strokeStyle = `rgba(255,46,91,${pulse})`; ctx.setLineDash([14, 10]); ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(h.x1, h.y1); ctx.lineTo(h.x2, h.y2); ctx.stroke(); ctx.restore();
      } else {
        const dx = h.x2 - h.x1, dy = h.y2 - h.y1, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
        ctx.save(); ctx.translate(h.x1, h.y1); ctx.rotate(ang);
        glowLine(ctx, 0, 0, len, 0, '#ff2e5b', 22, 0.32);
        for (let lx = 0; lx < len; lx += 38) {
          const alt = (Math.floor(lx / 38) % 2) === 0;
          ctx.fillStyle = alt ? '#18181b' : '#3f071f';
          ctx.strokeStyle = alt ? '#fde047' : '#ff2e5b'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.ellipse(lx, 0, 21, alt ? 10 : 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (alt) {
            poly(ctx, [[lx - 4, -10], [lx, -20], [lx + 4, -10]], '#18181b', '#ff2e5b', 1);
            poly(ctx, [[lx - 4, 10], [lx, 20], [lx + 4, 10]], '#18181b', '#ff2e5b', 1);
          }
        }
        ctx.restore();
      }
    } else if (h.kind === 'eclipseSlash') {
      const len = h.len || 195, a = clamp(h.life / (h.maxLife || 1.9), 0, 1);
      const drawArc = (rot) => {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(rot); ctx.globalAlpha = a;
        ctx.fillStyle = '#070109';
        ctx.beginPath(); ctx.moveTo(-36, -len * 0.72); ctx.quadraticCurveTo(86, 0, -36, len * 0.72);
        ctx.quadraticCurveTo(18, 0, -36, -len * 0.72); ctx.closePath(); ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-30, -len * 0.68); ctx.quadraticCurveTo(78, 0, -30, len * 0.68); ctx.stroke();
        ctx.strokeStyle = '#fff1f2'; ctx.lineWidth = 4; ctx.stroke();
        ctx.restore();
      };
      drawArc(h.angle);
      if (h.cross) drawArc(h.angle + 0.65);
    } else if (h.kind === 'abyssRoot') {
      if (!h.erupting) {
        const p = h.maxTele ? clamp(1 - h.telegraph / h.maxTele, 0, 1) : 1;
        ctx.save();
        const g = ctx.createRadialGradient(h.x, groundY, 4, h.x, groundY, 54 + p * 44);
        g.addColorStop(0, '#ff2e5b'); g.addColorStop(0.55, '#4c0519aa'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(h.x, groundY, 58 + p * 32, 16, 0, 0, Math.PI * 2); ctx.fill();
        glowLine(ctx, h.x - 42, groundY, h.x + 42, groundY, '#fde047', 3.5, 0.45 + p * 0.55);
        ctx.restore();
      } else {
        const rh = h.height || h.maxH || 360, hw = (h.width || 56) * 0.5;
        ctx.save(); ctx.translate(h.x, groundY); ctx.rotate(h.tilt || 0);
        // Twisting dark-bark demonic trunk + curving side root claws + glowing sap veins
        ctx.fillStyle = '#12030e'; ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-hw, 12);
        ctx.quadraticCurveTo(-hw * 1.15, -rh * 0.32, -hw * 0.35, -rh * 0.68);
        ctx.quadraticCurveTo(hw * 0.15, -rh * 0.9, 0, -rh);
        ctx.quadraticCurveTo(hw * 0.95, -rh * 0.62, hw * 0.55, -rh * 0.28);
        ctx.quadraticCurveTo(hw * 1.1, -rh * 0.12, hw, 12);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        poly(ctx, [[-hw * 0.72, -rh * 0.26], [-hw * 1.85, -rh * 0.44], [-hw * 1.15, -rh * 0.5], [-hw * 0.45, -rh * 0.44]], '#160312', '#f43f5e', 1.6);
        poly(ctx, [[hw * 0.62, -rh * 0.4], [hw * 1.78, -rh * 0.62], [hw * 1.05, -rh * 0.66], [hw * 0.4, -rh * 0.58]], '#160312', '#f43f5e', 1.6);
        glowLine(ctx, -4, 4, 8, -rh * 0.55, '#ff2e5b', 4, 0.85);
        glowLine(ctx, 8, -rh * 0.55, 0, -rh + 14, '#fde047', 2.8, 0.85);
        ctx.restore();
      }
    } else if (h.kind === 'realityCrack') {
      // REAL dimensional space tear — pitch-black void opening with inverted glass shards!
      const len = h.len || 330, hw = len * 0.5;
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle || 0);
      if (!h.triggered) {
        const jit = Math.sin(t * 62) * 3.5;
        const p = h.maxTele ? clamp(1 - h.telegraph / h.maxTele, 0, 1) : 0.7;
        const openH = 6 + p * 18;
        // Pitch-black tear opening inside space
        poly(ctx, [[-hw, 0], [-hw * 0.45, -openH + jit], [hw * 0.15, -(openH * 1.2) - jit], [hw, 0], [hw * 0.3, openH - jit], [-hw * 0.35, openH * 0.9 + jit]], '#000', '#e879f9', 2.8);
        glowLine(ctx, -hw * 1.05, 0, hw * 1.05, 0, '#c084fc', 3.5, 0.9);
        // Radiating shattered glass fracture lines
        for (let k = -2; k <= 2; k++) {
          const sx = k * (hw * 0.35);
          ctx.strokeStyle = 'rgba(240,171,252,0.75)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + k * 14, (k % 2 ? 1 : -1) * (34 + p * 26)); ctx.stroke();
        }
      } else {
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(0, 0, 6, 0, 0, hw);
        g.addColorStop(0, '#fff'); g.addColorStop(0.24, '#f0abfc'); g.addColorStop(0.58, '#ff2e5b'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, hw * 1.15, 76, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        poly(ctx, [[-hw * 1.05, 0], [-hw * 0.3, -24], [hw * 0.25, -20], [hw * 1.05, 0], [hw * 0.2, 26], [-hw * 0.35, 22]], '#020004', '#fff', 2.8);
        // Flying glass shards bursting from the tear
        const ep = clamp(1 - (h.life || 0.3) / 0.65, 0, 1);
        for (let s = 0; s < 8; s++) {
          const sx = ((s - 3.5) / 4) * hw, sy = (s % 2 === 0 ? -1 : 1) * (18 + ep * 75);
          poly(ctx, [[sx - 10, sy], [sx + 8, sy - 14], [sx + 14, sy + 6]], 'rgba(240,171,252,0.85)', '#fff', 1);
        }
      }
      ctx.restore();
    } else if (h.kind === 'supernova') {
      ctx.save(); ctx.translate(h.x, h.y);
      if (!h.exploded) {
        const prog = h.maxCharge ? clamp(1 - h.charge / h.maxCharge, 0, 1) : 0.5;
        const rr = 38 + prog * 52;
        const g = ctx.createRadialGradient(0, 0, rr * 0.35, 0, 0, rr * 2.6);
        g.addColorStop(0, '#000'); g.addColorStop(0.35, '#ff2e5b'); g.addColorStop(0.7, '#fde04788'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rr * 2.6, 0, Math.PI * 2); ctx.fill();
        // Back half of tilted Interstellar accretion disk
        ctx.save(); ctx.rotate(-0.28);
        ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.ellipse(0, 0, rr * 2.0, rr * 0.45, 0, Math.PI, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, rr * 0.58, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 2.6; ctx.stroke();
        // Front half glowing across black hole horizon
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.ellipse(0, 0, rr * 2.0, rr * 0.45, 0, 0, Math.PI); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,46,91,0.55)'; ctx.setLineDash([12, 8]); ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, (h.maxR || 365) * (1 - prog * 0.1), 0, Math.PI * 2); ctx.stroke();
      } else {
        const ep = clamp(1 - h.life / 0.72, 0, 1), rad = 65 + (h.maxR || 365) * Math.min(1, ep * 1.25);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(1 - ep * 0.88, 0, 1);
        const g = ctx.createRadialGradient(0, 0, 12, 0, 0, rad);
        g.addColorStop(0, '#fff'); g.addColorStop(0.28, '#fde047'); g.addColorStop(0.62, '#ff2e5b'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff1f2'; ctx.lineWidth = 12 * (1 - ep * 0.55);
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.92, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawHazards(ctx, hazards, groundY, game) {
    if (!hazards || !hazards.length) return;
    const t = game.time || 0;
    for (let i = 0; i < hazards.length; i++) {
      const h = hazards[i]; if (!h) continue;
      if (h.kind === 'skySpear' || h.kind === 'soulChain' || h.kind === 'eclipseSlash' || h.kind === 'abyssRoot' || h.kind === 'realityCrack' || h.kind === 'supernova') {
        drawV6Hazard(ctx, h, groundY, t); continue;
      }
      if (h.kind === 'thunderBolt') {
        if ((h.delay || 0) > 0) {
          glowLine(ctx, h.x - 20, groundY, h.x + 20, groundY, '#fde047', 2.4, 0.65); continue;
        }
        // Colossal STRAIGHT-DOWN sky judgment lightning pillar (NOT weak angled lines!)
        const a = clamp((h.life || 0.4) / (h.maxLife || 0.6), 0, 1);
        const col = h.fullAwaken ? '#ff2e5b' : '#fde047';
        const hitY = h.targetY !== undefined ? h.targetY : (h.y !== undefined ? h.y : groundY - 12);
        const topX = h.x + Math.sin(h.seed || i) * 20;
        ctx.save(); ctx.globalAlpha = a;
        // Dark thundercloud flare at top of screen
        const cg = ctx.createRadialGradient(topX, 0, 10, topX, 0, h.fullAwaken ? 200 : 120);
        cg.addColorStop(0, '#fff'); cg.addColorStop(0.35, col + 'bb'); cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(topX, 0, h.fullAwaken ? 200 : 120, 0, Math.PI * 2); ctx.fill();
        // Thick straight-down lightning column to ground/boss
        drawBolt(ctx, topX, -50, h.x, hitY, 12, h.fullAwaken ? 28 : 18, col, h.fullAwaken ? 18 : 12, t * 24 + (h.seed || i), true);
        if (h.fullAwaken) drawBolt(ctx, topX + 12, -50, h.x, groundY - 4, 10, 22, '#fde047', 9, t * 32 + i + 5, false);
        // Blazing impact core & double expanding floor blast rings
        const ig = ctx.createRadialGradient(h.x, hitY, 6, h.x, hitY, h.fullAwaken ? 120 : 78);
        ig.addColorStop(0, '#fff'); ig.addColorStop(0.4, col); ig.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(h.x, hitY, h.fullAwaken ? 120 : 78, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4.5 * a;
        ctx.beginPath(); ctx.ellipse(h.x, groundY - 4, 34 + (1 - a) * 165, 11 + (1 - a) * 32, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else if (h.kind === 'sweepTelegraph') {
        const p = h.maxTimer ? clamp(1 - h.timer / h.maxTimer, 0, 1) : 0.5;
        ctx.save(); ctx.strokeStyle = `rgba(255,46,91,${0.32 + p * 0.6})`; ctx.setLineDash([12, 8]); ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(h.x1, h.y1); ctx.lineTo(h.x2, h.y2); ctx.stroke(); ctx.restore();
      } else if (h.kind === 'slamColumn') {
        const p = h.maxTimer ? clamp(1 - h.timer / h.maxTimer, 0, 1) : 0.5;
        ctx.save();
        ctx.fillStyle = `rgba(255,46,91,${0.08 + p * 0.22})`; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, groundY);
        glowLine(ctx, h.x - h.width * 0.5, groundY, h.x + h.width * 0.5, groundY, '#fde047', 4, 0.5 + p * 0.5);
        ctx.restore();
      } else if (h.kind === 'shockwave') {
        const col = h.color || '#ff2e5b', w = h.w || 46, ht = h.h || 72;
        poly(ctx, [[h.x - w * 0.55, groundY + 4], [h.x - w * 0.12, groundY - ht * 0.72], [h.x, groundY - ht], [h.x + w * 0.55, groundY + 4]], '#18051a', col, 2.4);
        glowLine(ctx, h.x, groundY, h.x, groundY - ht + 6, col, 4.5, 0.88);
      } else if (h.kind === 'debrisColumn') {
        if (!h.falling) {
          ctx.fillStyle = 'rgba(192,132,252,0.18)'; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, groundY);
          glowLine(ctx, h.x - h.width * 0.5, groundY, h.x + h.width * 0.5, groundY, '#c084fc', 3.5, 0.85);
        } else {
          poly(ctx, [[h.x - 26, h.y - 38], [h.x + 22, h.y - 28], [h.x + 30, h.y + 32], [h.x - 24, h.y + 36]], '#1e102e', '#c084fc', 2.4);
          glowLine(ctx, h.x - 10, h.y - 18, h.x + 12, h.y + 18, '#e879f9', 2.2, 0.7);
        }
      } else if (h.kind === 'boulder') {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(t * 2.5);
        poly(ctx, [[-28, -12], [-8, -30], [24, -18], [30, 12], [6, 28], [-26, 18]], '#1e102b', '#e879f9', 2.2);
        glowLine(ctx, -12, -10, 14, 10, '#d946ef', 2.5, 0.72);
        ctx.restore();
      } else if (h.kind === 'chainHook') {
        ctx.save(); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 5; ctx.setLineDash([12, 7]);
        ctx.beginPath(); ctx.moveTo(h.sx, h.sy); ctx.lineTo(h.hx, h.hy); ctx.stroke(); ctx.setLineDash([]);
        poly(ctx, [[h.hx - 18, h.hy - 14], [h.hx + 22, h.hy], [h.hx - 18, h.hy + 14], [h.hx - 8, h.hy]], '#3f3f46', '#fde047', 2);
        ctx.restore();
      } else if (h.kind === 'cursePool') {
        const g = ctx.createRadialGradient(h.x, groundY, 6, h.x, groundY, h.radius);
        g.addColorStop(0, '#a3e635cc'); g.addColorStop(0.58, '#4c1d95aa'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(h.x, groundY + 2, h.radius, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(h.x, groundY + 2, h.radius * (0.4 + ((t * 0.6) % 0.6)), 10, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (h.kind === 'timeCut') {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle || 0);
        glowLine(ctx, -108, 0, 108, 0, h.ready ? '#fde047' : '#67e8f9', h.ready ? 11 : 3.5, h.ready ? 1 : 0.72);
        ctx.restore();
      } else if (h.kind === 'auraBurst') {
        const a = clamp(h.life / (h.maxLife || 0.36), 0, 1);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
        ctx.strokeStyle = h.color || '#ff2e5b'; ctx.lineWidth = 12 * a;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      } else if (h.kind === 'vortex') {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(t * 4.5);
        const vg = ctx.createRadialGradient(0, 0, 10, 0, 0, h.r * 0.72);
        vg.addColorStop(0, '#000'); vg.addColorStop(0.5, '#7e22ce88'); vg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(0, 0, h.r * 0.72, 0, Math.PI * 2); ctx.fill();
        for (let a = 0; a < 3; a++) {
          ctx.rotate((Math.PI * 2) / 3); ctx.strokeStyle = a % 2 ? '#e879f9' : '#ff2e5b'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(16, 0, h.r * 0.36, 0, Math.PI * 1.15); ctx.stroke();
        }
        ctx.restore();
      } else if (h.kind === 'meteor') {
        ctx.save(); ctx.translate(h.x, h.y);
        glowLine(ctx, 22, -82, 0, 0, '#ff2e5b', 24, 0.52);
        glowLine(ctx, 12, -52, 0, 0, '#fde047', 12, 0.78);
        poly(ctx, [[-24, -10], [-10, -24], [16, -20], [26, 4], [12, 22], [-18, 18]], '#26080f', '#fb923c', 2.4);
        ctx.restore();
      } else if (h.kind === 'annihilationBeam') {
        if (!h.firing) {
          ctx.fillStyle = 'rgba(255,46,91,0.18)'; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, groundY);
          glowLine(ctx, h.x, 0, h.x, groundY, '#ff2e5b', 4, 0.75);
        } else {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(255,46,91,0.68)'; ctx.fillRect(h.x - h.width * 0.5, -40, h.width, groundY + 60);
          ctx.fillStyle = '#fff1f2'; ctx.fillRect(h.x - h.width * 0.24, -40, h.width * 0.48, groundY + 60);
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(h.x, groundY - 4, h.width * 0.85, 22, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      }
    }
  }
  function drawHeroWings(ctx, lvl, t, activeBoost) {
    const full = lvl >= 2;
    const flap = Math.sin(t * (activeBoost ? 14 : 6.5)) * (full ? 12 : 8);
    const span = full ? 148 : 94;
    const rim = full ? '#fde047' : '#ff2e5b';
    [-1, 1].forEach(dir => {
      ctx.save(); ctx.scale(dir, 1);
      // Huge jagged feathered shadow-demon wing (clearly visible on Gate 4-5 & huge on Gate 6!)
      const wg = ctx.createLinearGradient(8, -62, span, -118);
      wg.addColorStop(0, full ? '#140314' : '#1b0518');
      wg.addColorStop(0.68, full ? '#300720' : '#26071c');
      wg.addColorStop(1, '#050107');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(4, -54);
      ctx.quadraticCurveTo(span * 0.42, -138 + flap * 0.7, span, -124 + flap);
      ctx.lineTo(span * 0.82, -88 + flap * 0.75);
      ctx.quadraticCurveTo(span * 1.06, -66 + flap * 0.5, span * 0.88, -42 + flap * 0.3);
      ctx.lineTo(span * 0.70, -52);
      ctx.lineTo(span * 0.64, -18);
      ctx.lineTo(span * 0.44, -36);
      ctx.lineTo(span * 0.30, -14);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rim; ctx.lineWidth = full ? 3 : 2.2; ctx.stroke();
      // Upper wing bone spur + glowing inner veins
      poly(ctx, [[span * 0.42, -106 + flap * 0.5], [span * 0.52, -136 + flap * 0.6], [span * 0.50, -98 + flap * 0.5]], '#0d020d', rim, 1.3);
      glowLine(ctx, 18, -60, span * 0.92, -112 + flap * 0.85, rim, full ? 2.6 : 1.8, 0.82);
      glowLine(ctx, 22, -52, span * 0.80, -48 + flap * 0.3, '#ff2e5b', full ? 2 : 1.4, 0.68);
      if (full && (activeBoost || Math.random() < 0.55)) {
        drawBolt(ctx, 16, -58, span * 0.96, -116 + flap, 5, 11, '#fde047', 2.4, t * 24 + dir, false);
      }
      ctx.restore();
    });
  }

  function drawHeroWeapon(ctx, hero, t, swCol) {
    const id = hero.activeSword || 1, ego = hero.egoSwordBonus || 0;
    const chg = hero.isCharging ? clamp(hero.chargeTime || 0, 0, 1.5) : 0;
    let ang = -0.34;
    if ((hero.swingTimer || 0) > 0 && (hero.swingDur || 0) > 0) {
      const p = 1 - hero.swingTimer / hero.swingDur;
      ang = (hero.swingComboFlip || 1) > 0 ? (-1.9 + p * 3.4) : (1.5 - p * 3.4);
    } else if ((hero.attackTimer || 0) > 0) {
      ang = 1.15;
    } else if ((hero.hammerHoverTimer || 0) > 0 || hero.hammerPendingStrike) {
      ang = hero.hammerPendingStrike && (hero.hammerHoverTimer || 0) <= 0 ? 1.55 : -1.55;
    } else if (chg > 0) {
      ang = -0.95 - chg * 0.45;
    }

    ctx.save(); ctx.translate(10, -46); ctx.rotate(ang);
    if (id === 1) {
      // LONG HEAVY ANTI-MAGIC BREAKER GREATSWORD (Asta style!)
      const edge = ego >= 20 ? '#fde047' : '#ff2e5b';
      ctx.fillStyle = '#27272a'; ctx.fillRect(-3.5, 4, 7, 24);
      ctx.fillStyle = '#09090b'; ctx.fillRect(-13, -4, 26, 8);
      poly(ctx, [[-9, -4], [-11, -92], [0, -118], [13, -90], [10, -4]], '#0c0412', edge, 2);
      // Heavy notched spine & glowing anti-magic center fuller
      poly(ctx, [[10, -46], [17, -56], [11, -68]], '#0c0412', edge, 1.2);
      glowLine(ctx, 1, -10, 1, -108, ego > 0 ? '#fde047' : '#ff2e5b', ego > 0 ? 4.4 : 3.2, 0.92);
    } else if (id === 2) {
      // DUAL RIFT TWIN BLADES (main + reverse-grip second blade)
      poly(ctx, [[-4, -4], [-2, -88], [7, -72], [5, -4]], '#120520', '#c084fc', 1.8);
      glowLine(ctx, 1, -8, 1, -80, '#f0abfc', 2.8, 0.9);
      ctx.save(); ctx.rotate(2.3);
      poly(ctx, [[-3.5, -4], [-1, -72], [6, -58], [4, -4]], '#120520', '#ff2e5b', 1.6);
      glowLine(ctx, 1, -8, 1, -64, '#ff2e5b', 2.4, 0.85);
      ctx.restore();
    } else if (id === 3) {
      // DETAILED RUNE-ENGRAVED THUNDER HAMMER (beveled steel + gold/crimson runes)
      const full = (hero.hammerAwakenLevel || 0) >= 2;
      const sc = full ? 1.26 : 1.1;
      ctx.scale(sc, sc);
      ctx.fillStyle = '#3f2e24'; ctx.fillRect(-3.8, -62, 7.6, 84);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(-5.5, 18, 11, 7);
      for (let w = -10; w <= 10; w += 8) { ctx.fillStyle = '#78350f'; ctx.fillRect(-4.5, w, 9, 3); }
      // Beveled metallic hammer head
      const hg = ctx.createLinearGradient(-28, -90, 28, -50);
      hg.addColorStop(0, '#475569'); hg.addColorStop(0.5, '#1e293b'); hg.addColorStop(1, '#09090b');
      poly(ctx, [[-24, -88], [24, -88], [30, -78], [30, -60], [24, -50], [-24, -50], [-30, -60], [-30, -78]], hg, full ? '#fde047' : '#ef4444', 2.2);
      poly(ctx, [[-20, -82], [20, -82], [20, -56], [-20, -56]], 'rgba(15,23,42,0.75)', '#94a3b8', 1);
      glowLine(ctx, -14, -69, 14, -69, full ? '#fde047' : '#67e8f9', 3.4, 0.9);
      glowLine(ctx, 0, -79, 0, -59, '#ff2e5b', 2.6, 0.9);
      if (chg > 0.1 || (hero.hammerHoverTimer || 0) > 0 || (hero.hammerSmashFxTimer || 0) > 0 || Math.random() < 0.35) {
        drawBolt(ctx, -30, -69, 30, -69, 5, 10, '#fde047', 2.4, t * 30, false);
      }
    } else {
      // ORNATE CHRONO RAPIER (stolen clock-face basket guard + long crystal needle!)
      ctx.fillStyle = '#1e293b'; ctx.fillRect(-2.5, 4, 5, 18);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -6, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -15); ctx.moveTo(0, -6); ctx.lineTo(7, -4); ctx.stroke();
      poly(ctx, [[-4.5, -16], [0, -110], [4.5, -16]], '#e0f2fe', '#fbbf24', 1.4);
      glowLine(ctx, 0, -18, 0, -104, '#67e8f9', 3.2, 0.92);
    }
    ctx.restore();
  }
  function drawHero(ctx, hero, game, SWORD_INFO, groundY) {
    const t = game.time || 0, sw = (SWORD_INFO && SWORD_INFO[hero.activeSword]) || { color: '#ff2e5b' };
    const swCol = sw.color || '#ff2e5b';
    const baseForm = hero.form || 1, awLv = baseForm >= 4 ? 2 : (hero.hammerAwakenLevel || 0);
    const showWings = awLv >= 1 || (hero.hammerHoverTimer || 0) > 0 || (hero.hammerSmashFxTimer || 0) > 0 || hero.isFlying;
    const wingLv = (baseForm >= 4 || (hero.hammerAwakenLevel || 0) >= 2) ? 2 : (showWings ? 1 : 0);

    // Real dynamic flowing scarf rendered in world space behind hero
    if (hero.scarf && hero.scarf.length > 1) {
      ctx.save(); ctx.strokeStyle = '#be123c'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 1; i < hero.scarf.length; i++) {
        ctx.lineWidth = Math.max(2, 10 - i * 1.15);
        ctx.beginPath(); ctx.moveTo(hero.scarf[i - 1].x, hero.scarf[i - 1].y); ctx.lineTo(hero.scarf[i].x, hero.scarf[i].y); ctx.stroke();
      }
      ctx.restore();
    }

    const k = clamp(1 - Math.max(0, groundY - hero.y) / 300, 0.3, 1);
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.58 * k})`;
    ctx.beginPath(); ctx.ellipse(hero.x, groundY + 4, 30 * k, 9 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    const gravKneel = (game.gravityTimer || 0) > 0 && (hero.gravityStage || 0) === 0;
    const gp = gravKneel ? clamp(hero.gravityProgress || 0, 0, 1) : 1;
    const jit = gravKneel && hero.struggling ? Math.sin(t * 68) * (2.6 + gp * 1.8) : 0;

    ctx.save();
    ctx.translate(hero.x + jit, hero.y);
    ctx.scale(hero.facing >= 0 ? 1 : -1, 1);
    if ((hero.hitFlash || 0) > 0 && Math.floor(t * 30) % 2 === 0) ctx.globalAlpha = 0.65;
    if (wingLv >= 1) drawHeroWings(ctx, wingLv, t, (hero.hammerHoverTimer || 0) > 0 || (hero.hammerSmashFxTimer || 0) > 0);

    // Aura flare pillar when charging / Awakening / straining against Gravity
    if (hero.isCharging || (hero.hammerHoverTimer || 0) > 0 || (hero.egoSwordBonus || 0) > 0 || (gravKneel && hero.struggling)) {
      const intense = hero.isCharging || (hero.hammerHoverTimer || 0) > 0 || (gravKneel && hero.struggling);
      const col = gravKneel ? '#c084fc' : (hero.activeSword === 3 ? '#fde047' : '#ff2e5b');
      const g = ctx.createRadialGradient(0, -44, 6, 0, -44, intense ? 74 : 44);
      g.addColorStop(0, col + (intense ? '88' : '38')); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -44, intense ? 74 : 44, 0, Math.PI * 2); ctx.fill();
    }

    const bulk = baseForm >= 4 ? 5 : baseForm >= 2 ? 3 : 0;
    if (gravKneel) {
      // KNEELING & MUSCULAR HANDS-BRACE PUSH-UP POSE UNDER CRUSHING GRAVITY!
      const rise = gp * 26, hunch = (1 - gp) * 0.48;
      // Back & front bent knees slammed onto stone
      poly(ctx, [[-14, -22 - rise * 0.35], [-26, 0], [-10, 0], [-2, -18 - rise * 0.3]], '#111827', '#c084fc', 1.2);
      poly(ctx, [[4, -24 - rise * 0.35], [14, -10], [8, 0], [-2, -16]], '#1f2937', '#c084fc', 1.2);
      ctx.save(); ctx.translate(0, -24 - rise * 0.45); ctx.rotate(hunch);
      // Broader muscular straining torso
      poly(ctx, [[-13 - bulk, -32], [14 + bulk, -32], [11, 2], [-10, 2]], '#0f172a', gp > 0.55 ? '#fde047' : '#ff2e5b', 1.8);
      if (gp > 0.25) glowLine(ctx, -6, -24, 8, -8, '#ff2e5b', 2.4, gp);
      // Straining braced arms pushing UP off ground/knees as gp rises!
      const armEndY = gp < 0.55 ? (22 + rise * 0.4) : -12;
      ctx.strokeStyle = '#fde6d2'; ctx.lineWidth = 7 + bulk * 0.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, -26); ctx.lineTo(24, -8); ctx.lineTo(gp < 0.55 ? 28 : 34, armEndY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -26); ctx.lineTo(-22, -6); ctx.lineTo(gp < 0.55 ? -18 : -28, armEndY); ctx.stroke();
      // Head clenched down -> lifting up fiercely with blazing eyes
      ctx.fillStyle = '#fde6d2'; ctx.beginPath(); ctx.arc(6, -42, 10.5, 0, Math.PI * 2); ctx.fill();
      poly(ctx, [[-8, -44], [-10, -56], [2, -60], [12, -58], [18, -48], [12, -40]], '#09090b', '#c084fc', 1);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(10, -42); ctx.lineTo(-32, -44); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(10, -42, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.restore();
    } else {
      ctx.rotate(clamp((hero.vx || 0) / 540, -0.2, 0.2));
      const wave = Math.sin(t * 14) * 8;
      poly(ctx, [[-11, -58], [11, -58], [18, -22], [-30 - wave, -8]], '#0b0614', '#ff2e5b', 1.4);
      poly(ctx, [[-9, -28], [-17, 0], [-5, 0], [-2, -26]], '#111827', '#334155', 1);
      poly(ctx, [[4, -28], [6, 0], [18, 0], [13, -26]], '#1f2937', '#334155', 1);
      poly(ctx, [[-12 - bulk, -62], [13 + bulk, -62], [10, -28], [-10, -28]], '#0f172a', swCol, 1.6);
      drawHeroWeapon(ctx, hero, t, swCol);
      ctx.fillStyle = '#fde6d2'; ctx.beginPath(); ctx.arc(2, -72, 10.5, 0, Math.PI * 2); ctx.fill();
      poly(ctx, [[-11, -74], [-14, -86], [-2, -90], [8, -88], [14, -78], [8, -70], [0, -75]], '#09090b', '#334155', 1);
      const boostEye = (hero.hammerHoverTimer || 0) > 0 || (hero.hammerSmashFxTimer || 0) > 0 || wingLv >= 1;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const trailLen = boostEye ? 62 : 36;
      ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = boostEye ? 5.2 : 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(6, -72); ctx.quadraticCurveTo(-trailLen * 0.45, -76 + Math.sin(t * 22) * 3, -trailLen, -70 + Math.cos(t * 18) * 5); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6, -72, boostEye ? 3.2 : 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSlashes(ctx, slashes) {
    if (!slashes || !slashes.length) return;
    for (let i = 0; i < slashes.length; i++) {
      const s = slashes[i]; if (!s) continue;
      const a = clamp(s.life / (s.maxLife || 0.2), 0, 1), r = s.radius || 110;
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle || 0); ctx.scale(s.facing || 1, s.flip || 1);
      if (s.type === 3) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
        ctx.strokeStyle = s.color || '#ff2e5b'; ctx.lineWidth = 10 * a;
        ctx.beginPath(); ctx.ellipse(0, 0, r * (1.25 - a * 0.35), 26 + (1 - a) * 18, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3.5 * a; ctx.stroke();
      } else if (s.type === 4) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
        poly(ctx, [[-r * 0.2, -4], [r * 0.9, 0], [-r * 0.2, 4]], s.color || '#67e8f9', '#fef08a', 1.4);
        ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.5 * a;
        ctx.beginPath(); ctx.arc(r * 0.55, 0, 26 * (1.3 - a * 0.4), 0, Math.PI * 2); ctx.stroke();
      } else {
        // Brutal thick tapered anime crescent slash (NOT thin wire lines!)
        const drawBlade = (col, innerCol, mul) => {
          ctx.globalAlpha = a;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(-r * 0.1, 0, r * mul, -1.08, 1.08);
          ctx.arc(-r * 0.28, 0, r * 0.78 * mul, 0.96, -0.96, true);
          ctx.closePath(); ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = innerCol; ctx.lineWidth = Math.max(2, (s.type === 1 ? 8 : 5) * a); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.98 * mul, -1.02, 1.02); ctx.stroke();
        };
        drawBlade(s.type === 1 ? '#12030e' : (s.color || '#c084fc'), s.core || '#fff', 1);
        if (s.type === 2) { ctx.rotate(-0.62); drawBlade('#3b0764', '#f0abfc', 0.85); }
      }
      ctx.restore();
    }
  }

  function drawGravityOverlay(ctx, hero, game, groundY, W) {
    const t = game.time || 0;
    ctx.save();
    ctx.fillStyle = 'rgba(42, 8, 68, 0.22)'; ctx.fillRect(-100, -100, W + 200, groundY + 200);
    // Heavy downward falling pressure sheets & streaks
    ctx.strokeStyle = 'rgba(192,132,252,0.42)'; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const lx = ((i * 97 + t * 20) % W), ly = ((t * 680 + i * 85) % groundY);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 62); ctx.stroke();
    }
    // 3D crushing elliptical purple rings pressing down onto hero!
    if ((hero.gravityStage || 0) === 0) {
      const gp = clamp(hero.gravityProgress || 0, 0, 1);
      for (let r = 0; r < 3; r++) {
        const yOff = ((t * 140 + r * 42) % 126);
        ctx.strokeStyle = r % 2 === 0 ? '#c084fc' : '#ff2e5b';
        ctx.lineWidth = 3.2; ctx.globalAlpha = 0.72 - yOff / 180;
        ctx.beginPath(); ctx.ellipse(hero.x, hero.y - 115 + yOff, 68 - yOff * 0.14, 15, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(10,4,18,0.88)'; ctx.fillRect(hero.x - 42, hero.y - 118, 84, 10);
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 1.5; ctx.strokeRect(hero.x - 42, hero.y - 118, 84, 10);
      ctx.fillStyle = gp > 0.65 ? '#fde047' : '#ff2e5b'; ctx.fillRect(hero.x - 40, hero.y - 116, 80 * gp, 6);
    }
    ctx.restore();
  }

  function drawAfterimages(ctx, hero) {
    if (!hero.afterimages || !hero.afterimages.length) return;
    ctx.save();
    hero.afterimages.forEach(a => {
      ctx.globalAlpha = clamp(a.alpha || 0.35, 0, 0.55); ctx.fillStyle = a.color || '#ff2e5b';
      ctx.beginPath(); ctx.ellipse(a.x, a.y - 44, 18, 38, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }
  function drawShadowTome(ctx, hero, game, SWORD_INFO) {
    const sw = (SWORD_INFO && SWORD_INFO[hero.activeSword]) || { color: '#ff2e5b' };
    const tx = hero.x - hero.facing * 38, ty = hero.y - 68 + Math.sin((game.time || 0) * 4) * 7;
    ctx.save(); ctx.translate(tx, ty);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    g.addColorStop(0, sw.color || '#ff2e5b'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-11, -8], [0, -5], [11, -8], [11, 8], [0, 10], [-11, 8]], '#160416', '#fde047', 1.3);
    ctx.restore();
  }
  function drawHeroChronoHealFX(ctx, hero, game) {
    if (!hero.isChronoHealing && !(hero.chronoHealTimer > 0)) return;
    ctx.save(); ctx.translate(hero.x, hero.y - 46); ctx.rotate((game.time || 0) * 2.5);
    ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  function drawProjectiles(ctx, projectiles, game) {
    if (!projectiles || !projectiles.length) return;
    const t = game.time || 0;
    projectiles.forEach(p => {
      if (!p) return; ctx.save(); ctx.translate(p.x, p.y);
      if (p.kind === 'dagger' || p.kind === 'clockDart') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        poly(ctx, [[-22, -5], [22, 0], [-22, 5]], p.kind === 'clockDart' ? '#e0f2fe' : '#cbd5e1', p.kind === 'clockDart' ? '#fde047' : '#38bdf8', 1.6);
      } else {
        const col = p.parried ? '#67e8f9' : (p.color || '#d946ef'), r = p.radius || 30;
        const g = ctx.createRadialGradient(0, 0, 5, 0, 0, r * 1.55);
        g.addColorStop(0, '#050108'); g.addColorStop(0.45, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(t * 5.2); ctx.strokeStyle = p.parried ? '#fde047' : '#fff'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, Math.PI * 1.35); ctx.stroke();
        ctx.rotate(-t * 8.4); ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 1.2); ctx.stroke();
      }
      ctx.restore();
    });
  }
  function drawParticles(ctx, particles) {
    if (!particles || !particles.length) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    particles.forEach(p => { if (!p) return; ctx.globalAlpha = clamp((p.life || 0) / (p.maxLife || 0.4), 0, 1); ctx.fillStyle = p.color || '#ff2e5b'; ctx.beginPath(); ctx.arc(p.x, p.y, p.size || p.r || 3, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }
  function drawFloatTexts(ctx, list) {
    if (!list || !list.length) return;
    ctx.save(); ctx.textAlign = 'center';
    list.forEach(f => { if (!f) return; ctx.globalAlpha = clamp((f.life || 0) / (f.maxLife || 0.7), 0, 1); ctx.font = `900 ${f.size || 20}px system-ui, sans-serif`; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color || '#fff'; ctx.fillText(f.text, f.x, f.y); });
    ctx.restore();
  }
  function drawStatusOverlays(ctx, game, W, H) {
    if ((game.timeFreezeTimer || 0) > 0) { ctx.fillStyle = 'rgba(14,165,233,0.12)'; ctx.fillRect(-100, -100, W + 200, H + 200); }
    if ((game.curseWorldTimer || 0) > 0) { ctx.fillStyle = 'rgba(101,163,13,0.09)'; ctx.fillRect(-100, -100, W + 200, H + 200); }
    if ((game.impactFrameTimer || 0) > 0) { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-100, -100, W + 200, H + 200); }
  }
  function drawSpeedLines(ctx, game, alpha, W, H) {
    ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${clamp(alpha * 0.42, 0, 0.5)})`; ctx.lineWidth = 2;
    const cx = W * 0.5, cy = H * 0.5;
    for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2 + (game.time || 0) * 0.8; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 320, cy + Math.sin(a) * 200); ctx.lineTo(cx + Math.cos(a) * 760, cy + Math.sin(a) * 460); ctx.stroke(); }
    ctx.restore();
  }

  return {
    drawSkyAndMoon, drawParallaxRuins, drawArenaFloor, drawAmbientEmbers,
    drawBossHealAura, drawHazards, drawAfterimages, drawShadowTome, drawHero,
    drawHeroChronoHealFX, drawChronoSphere, drawProjectiles, drawSlashes,
    drawParticles, drawFloatTexts, drawGravityOverlay, drawStatusOverlays, drawSpeedLines
  };
})();
