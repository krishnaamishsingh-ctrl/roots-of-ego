/* Roots of Ego — High-Contrast Dark Anime Boss Renderer (All 6 Devils) */
window.ROE_RENDER_BOSS = (() => {
  'use strict';

  const THEMES = {
    vexar:   { skyTop: '#070612', skyMid: '#181028', skyBot: '#0f0718', moon: '#14b8a6', rim: '#ff2e5b', accent: '#2dd4bf', floorTop: '#1d1428', spire: '#0d0916', rock: '#18102a' },
    karnok:  { skyTop: '#0b0404', skyMid: '#240b09', skyBot: '#120605', moon: '#ea580c', rim: '#f97316', accent: '#fbbf24', floorTop: '#24110f', spire: '#120807', rock: '#200c09' },
    morveth: { skyTop: '#040908', skyMid: '#0e1d1c', skyBot: '#090714', moon: '#84cc16', rim: '#a855f7', accent: '#a3e635', floorTop: '#121821', spire: '#080e10', rock: '#151226' },
    kronath: { skyTop: '#050814', skyMid: '#0f172a', skyBot: '#090b18', moon: '#38bdf8', rim: '#fbbf24', accent: '#7dd3fc', floorTop: '#141a2b', spire: '#0a0f1d', rock: '#131d33' },
    dravos:  { skyTop: '#09040e', skyMid: '#220822', skyBot: '#110514', moon: '#c026d3', rim: '#ff2e5b', accent: '#d946ef', floorTop: '#211028', spire: '#100718', rock: '#1a0b24' },
    vaelkor: { skyTop: '#050208', skyMid: '#1d0514', skyBot: '#0a020b', moon: '#be123c', rim: '#ff2e5b', accent: '#e879f9', floorTop: '#1b0b1d', spire: '#0b040e', rock: '#170718' }
  };

  function getTheme(id) { return THEMES[id] || THEMES.vaelkor; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function poly(ctx, pts, fill, stroke, lw = 2) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function glowStroke(ctx, drawPath, outerCol, coreCol, outerW, coreW) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = outerCol;
    ctx.lineWidth = outerW;
    ctx.globalAlpha = 0.28;
    ctx.beginPath(); drawPath(); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = coreCol;
    ctx.lineWidth = coreW;
    ctx.beginPath(); drawPath(); ctx.stroke();
    ctx.restore();
  }

  function drawWingPair(ctx, bx, by, spread, scale, rimCol, darkCol, t, doubleLayer) {
    [-1, 1].forEach(side => {
      ctx.save();
      ctx.translate(bx + side * 38 * scale, by - 52 * scale);
      ctx.scale(side * spread * scale, scale);
      const flap = Math.sin(t * 2.1 + (side < 0 ? 0 : 0.4)) * 9;

      if (doubleLayer) {
        const backPts = [[0, 10], [95, -200 + flap], [270, -245 + flap], [220, -105], [295, -35], [205, 35], [235, 130], [75, 82]];
        poly(ctx, backPts, '#0a030f', 'rgba(225,29,72,0.55)', 2);
        glowStroke(ctx, () => {
          ctx.moveTo(0, 10); ctx.lineTo(95, -200 + flap); ctx.lineTo(270, -245 + flap);
          ctx.moveTo(95, -200 + flap); ctx.lineTo(220, -105);
          ctx.moveTo(95, -200 + flap); ctx.lineTo(295, -35);
        }, rimCol, rimCol, 7, 2);
      }

      const g = ctx.createLinearGradient(0, -150, 230, 120);
      g.addColorStop(0, darkCol);
      g.addColorStop(0.55, '#07030a');
      g.addColorStop(1, '#260719');
      const mainPts = [[0, 0], [118, -152 + flap * 0.6], [235, -172 + flap], [182, -58], [218, 2], [148, 42], [166, 108], [58, 60]];
      poly(ctx, mainPts, g, rimCol, 2.2);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(118, -152 + flap * 0.6); ctx.lineTo(148, 42);
      ctx.moveTo(118, -152 + flap * 0.6); ctx.lineTo(58, 60);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawArmTendril(ctx, sx, sy, hx, hy, bossId, rimCol, t) {
    const mx = (sx + hx) * 0.5;
    const my = (sy + hy) * 0.5 + 34;
    if (bossId === 'karnok') {
      const steps = 7;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * hx;
        const y = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * hy;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(hy - sy, hx - sx) + (i % 2 ? 0.25 : -0.25));
        ctx.strokeStyle = i % 2 ? '#fbbf24' : '#f97316';
        ctx.lineWidth = 4;
        rr(ctx, -11, -6, 22, 12, 5);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }
    glowStroke(ctx, () => {
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(mx + Math.sin(t * 5) * 6, my, hx, hy);
    }, rimCol, '#14081e', 28, 18);
    ctx.save();
    ctx.strokeStyle = rimCol;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, hx, hy);
    ctx.stroke();
    ctx.restore();
  }

  function drawDemonHand(ctx, hand, side, boss, theme, t) {
    const flash = boss.hitFlash > 0;
    const scale = hand.scale * (boss.id === 'vaelkor' ? 1.18 : 1.0);
    ctx.save();
    ctx.translate(hand.x, hand.y);
    ctx.rotate(hand.rot);
    ctx.scale(side * scale, scale);

    if (hand.pose === 'open_rune' || hand.glow > 0.35) {
      const col = hand.pose === 'open_rune' ? theme.accent : theme.rim;
      ctx.save();
      ctx.rotate(boss.id === 'kronath' ? t * 0.6 : t * 2.6);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 62, Math.sin(a) * 62);
        ctx.lineTo(Math.cos(a + 2.09) * 62, Math.sin(a + 2.09) * 62);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Armored forearm cuff
    poly(ctx, [[-28, -58], [28, -58], [34, -18], [-34, -18]], flash ? '#ffe4e6' : '#14081e', theme.rim, 2.2);
    poly(ctx, [[-18, -50], [18, -50], [22, -24], [-22, -24]], '#0a0410', 'rgba(255,255,255,0.22)', 1.2);

    // Sculpted palm plate
    const pg = ctx.createLinearGradient(-34, -20, 34, 34);
    pg.addColorStop(0, flash ? '#fff1f2' : '#261134');
    pg.addColorStop(1, '#09030f');
    rr(ctx, -35, -22, 70, 56, 13);
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = theme.rim; ctx.lineWidth = 2.2; ctx.stroke();

    // Knuckle ridge line
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-26, 22); ctx.lineTo(26, 22); ctx.stroke();
    ctx.globalAlpha = 1;

    if (hand.pose === 'fist') {
      for (let i = -24; i <= 24; i += 16) {
        rr(ctx, i - 7, 18, 14, 26, 5);
        ctx.fillStyle = '#13071c'; ctx.fill();
        ctx.strokeStyle = theme.rim; ctx.lineWidth = 1.8; ctx.stroke();
      }
      poly(ctx, [[-34, 4], [-10, 12], [-10, 30], [-36, 24]], '#180a22', theme.rim, 1.8);
    } else if (hand.pose === 'point') {
      poly(ctx, [[-26, 18], [-92, 34], [-26, 42]], '#150820', theme.rim, 2);
      for (let i = 0; i < 3; i++) {
        rr(ctx, -8 + i * 14, 22, 12, 18, 4);
        ctx.fillStyle = '#100618'; ctx.fill(); ctx.strokeStyle = theme.rim; ctx.stroke();
      }
    } else {
      const spread = hand.pose === 'open_rune' ? 0.30 : 0.14;
      for (let f = 0; f < 4; f++) {
        ctx.save();
        ctx.translate(-22 + f * 15, 29);
        ctx.rotate((f - 1.5) * spread);
        poly(ctx, [[-6.5, 0], [-5, 34], [0, 58], [5.5, 34], [6.5, 0]], '#12061c', theme.rim, 1.6);
        poly(ctx, [[-2, 12], [0, 52], [2, 12]], theme.accent, null);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(-34, 10); ctx.rotate(0.68);
      poly(ctx, [[-5, 0], [-3, 28], [0, 44], [4, 26], [5, 0]], '#12061c', theme.rim, 1.5);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawHorns(ctx, rimCol, accentCol, style) {
    [-1, 1].forEach(side => {
      ctx.save();
      ctx.scale(side, 1);
      const hg = ctx.createLinearGradient(18, -20, 105, -150);
      hg.addColorStop(0, '#0f0618');
      hg.addColorStop(0.65, '#2b0920');
      hg.addColorStop(1, rimCol);
      if (style === 'vaelkor') {
        poly(ctx, [[22, -26], [72, -62], [116, -158], [76, -104], [48, -68], [16, -38]], hg, accentCol, 1.6);
        poly(ctx, [[34, -18], [86, -42], [108, -76], [72, -48], [32, -32]], hg, rimCol, 1.2);
      } else if (style === 'kronath') {
        poly(ctx, [[16, -38], [32, -138], [42, -92], [68, -124], [44, -46]], hg, accentCol, 1.5);
      } else if (style === 'karnok') {
        poly(ctx, [[30, -24], [78, -42], [86, -102], [58, -56], [26, -42]], hg, accentCol, 1.6);
      } else {
        poly(ctx, [[20, -26], [68, -68], [78, -126], [48, -72], [16, -38]], hg, rimCol, 1.4);
      }
      ctx.restore();
    });
  }

  function drawHeadFace(ctx, boss, hero, bx, by, theme, opts) {
    const flash = boss.hitFlash > 0;
    const jawDrop = boss.jawOpen * 22;
    const stunTilt = boss.state === 'stunned' ? 0.22 : 0;

    ctx.save();
    ctx.translate(opts.ox || -6, opts.oy || -122);
    ctx.rotate(stunTilt);

    if (opts.horns) drawHorns(ctx, theme.rim, theme.accent, opts.horns);

    if (opts.crown) {
      for (let i = -2; i <= 2; i++) {
        const h = 30 + (2 - Math.abs(i)) * 12;
        poly(ctx, [[i * 22 - 6, -68], [i * 22, -68 - h], [i * 22 + 6, -68]], '#160720', theme.rim, 1.5);
      }
    }

    // Main angular skull/helmet silhouette
    poly(ctx, [[-44, -22], [-36, -58], [0, -68], [36, -58], [44, -22], [32, 14], [0, 22], [-32, 14]],
      flash ? '#ffe4e6' : (opts.maskCol || '#160920'), theme.rim, 2.2);

    // Inner brow shading
    poly(ctx, [[-34, -36], [0, -18], [34, -36], [28, -50], [0, -40], [-28, -50]], '#09030e', null);

    // Open throat glow
    if (jawDrop > 2 && !opts.closedMask) {
      ctx.fillStyle = '#3b0415';
      ctx.beginPath(); ctx.ellipse(0, 14 + jawDrop * 0.4, 22, 7 + jawDrop * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = theme.rim;
      ctx.beginPath(); ctx.ellipse(0, 14 + jawDrop * 0.4, 12, 3.5 + jawDrop * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Hinged lower jaw
    if (!opts.closedMask) {
      poly(ctx, [[-29, 8 + jawDrop * 0.3], [-21, 34 + jawDrop], [0, 40 + jawDrop], [21, 34 + jawDrop], [29, 8 + jawDrop * 0.3], [14, 16 + jawDrop * 0.7], [-14, 16 + jawDrop * 0.7]],
        flash ? '#ffe4e6' : '#110619', theme.rim, 1.6);
      ctx.fillStyle = '#f8fafc';
      [-16, -8, 8, 16].forEach(fx => {
        ctx.beginPath(); ctx.moveTo(fx - 3, 12); ctx.lineTo(fx, 21); ctx.lineTo(fx + 3, 12); ctx.fill();
      });
    } else if (opts.visor) {
      poly(ctx, [[-30, -24], [30, -24], [24, -10], [-24, -10]], '#08040d', theme.accent, 1.5);
    }

    // Sharp glowing anime eyes tracking hero
    const lx = clamp((hero.x - bx) * 0.014, -5, 3);
    const ly = clamp((hero.y - by) * 0.012, -3, 4);
    const eyeCol = opts.eyeCol || theme.rim;
    poly(ctx, [[-30, -26], [-7, -14], [-26, -9]], eyeCol, null);
    poly(ctx, [[30, -26], [7, -14], [26, -9]], eyeCol, null);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-19 + lx, -16 + ly, 2.7, 0, Math.PI * 2);
    ctx.arc(19 + lx, -16 + ly, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Speaking shock rings
    if (boss.speakRingTimer > 0) {
      const rp = (game.time * 3.0) % 1;
      ctx.strokeStyle = theme.rim;
      ctx.globalAlpha = 1 - rp;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 14, 24 + rp * 112, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  let game = { time: 0 };

  function drawCoreTorso(ctx, flash, theme, wTop, wBot, hBot) {
    const bg = ctx.createLinearGradient(-wTop, -100, wTop, hBot);
    bg.addColorStop(0, flash ? '#fff1f2' : '#291338');
    bg.addColorStop(0.45, flash ? '#fda4af' : '#110718');
    bg.addColorStop(1, '#050207');
    poly(ctx, [[-wTop, -72], [-wTop * 1.12, -18], [-wBot * 1.25, 48], [-wBot, hBot * 0.78], [0, hBot], [wBot, hBot * 0.78], [wBot * 1.25, 48], [wTop * 1.12, -18], [wTop, -72], [48, -94], [-48, -94]], bg, theme.rim, 2.6);

    // Layered armor / pectoral ridges
    ctx.strokeStyle = theme.rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-wTop * 0.8, -42); ctx.quadraticCurveTo(-28, -8, -6, -26);
    ctx.moveTo(wTop * 0.8, -42); ctx.quadraticCurveTo(28, -8, 6, -26);
    ctx.moveTo(-wBot * 0.9, 26); ctx.lineTo(-18, 42);
    ctx.moveTo(wBot * 0.9, 26); ctx.lineTo(18, 42);
    ctx.stroke();

    // Shoulder pauldrons
    [-1, 1].forEach(s => {
      ctx.save(); ctx.scale(s, 1);
      poly(ctx, [[56, -92], [122, -76], [134, -30], [82, -16], [52, -52]], '#170a22', theme.rim, 2.2);
      ctx.restore();
    });
  }

  function drawBossSpecialProps(ctx, boss, theme, t) {
    if (boss.id === 'morveth') {
      // Rotating Curse-Warding hex ring
      ctx.save();
      ctx.translate(boss.x - 6, boss.y - 122);
      ctx.rotate(t * 0.9);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.fillStyle = theme.rim;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 96, Math.sin(a) * 96, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (boss.id === 'kronath') {
      // Giant floating broken clock halo (freezes during Time Stop!)
      const rot = game.timeFreezeTimer > 0 ? 0 : t * 0.45;
      ctx.save();
      ctx.translate(boss.x - 4, boss.y - 52);
      ctx.strokeStyle = theme.rim;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, 185, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 162, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 162, Math.sin(a) * 162);
        ctx.lineTo(Math.cos(a) * 185, Math.sin(a) * 185);
        ctx.stroke();
      }
      ctx.save(); ctx.rotate(rot); ctx.strokeStyle = theme.accent; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -140); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(rot * 4); ctx.strokeStyle = theme.rim; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(105, 0); ctx.stroke(); ctx.restore();
      ctx.restore();
    } else if (boss.id === 'vaelkor' && game.phase2) {
      // True Gravity Domain eclipse halo
      ctx.save();
      ctx.translate(boss.x, boss.y - 36);
      ctx.rotate(-t * 0.7);
      ctx.strokeStyle = '#ff2e5b';
      ctx.lineWidth = 3;
      ctx.setLineDash([28, 16]);
      ctx.beginPath(); ctx.arc(0, 0, 235, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function drawBoss(ctx, boss, gameState, hero) {
    game = gameState;
    const t = game.time;
    const theme = getTheme(boss.id);
    const bx = boss.x, by = boss.y;
    const flash = boss.hitFlash > 0;
    const p2 = !!game.phase2;
    const powerLv = boss.powerLevel || 0; // Dravos: 0=20%, 1=80%, 2=100%

    ctx.save();

    // Heavy boss aura backdrop
    const auraR = (boss.id === 'vaelkor' ? 285 : 230) + Math.sin(t * 4) * 14;
    const aura = ctx.createRadialGradient(bx, by - 36, 28, bx, by - 36, auraR);
    aura.addColorStop(0, p2 ? 'rgba(225,29,72,0.44)' : 'rgba(126,34,206,0.28)');
    aura.addColorStop(0.55, 'rgba(20,6,30,0.16)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(bx, by - 36, auraR, 0, Math.PI * 2); ctx.fill();

    drawBossSpecialProps(ctx, boss, theme, t);

    // Wings by boss type / possession level
    const spread = 1 + Math.sin(t * 2.2) * 0.04;
    if (boss.id === 'vaelkor') {
      drawWingPair(ctx, bx, by, spread * (p2 ? 1.09 : 1.0), 1.08, theme.rim, '#1b0724', t, true);
    } else if (boss.id === 'dravos') {
      if (powerLv >= 1) drawWingPair(ctx, bx, by, spread, powerLv >= 2 ? 1.0 : 0.78, theme.rim, '#180721', t, powerLv >= 2);
    } else if (boss.id === 'vexar' || boss.id === 'morveth') {
      drawWingPair(ctx, bx, by, spread, 0.88, theme.rim, '#12081c', t, false);
    }

    drawArmTendril(ctx, bx - 90, by - 44, boss.handL.x, boss.handL.y, boss.id, theme.rim, t);
    drawArmTendril(ctx, bx + 90, by - 44, boss.handR.x, boss.handR.y, boss.id, theme.rim, t);

    // Body torso
    ctx.save();
    ctx.translate(bx, by);
    if (boss.id === 'karnok') {
      drawCoreTorso(ctx, flash, theme, 128, 72, 200);
      // Furnace chest core
      rr(ctx, -34, -22, 68, 52, 8);
      ctx.fillStyle = '#450a0a'; ctx.fill(); ctx.strokeStyle = theme.accent; ctx.lineWidth = 2.5; ctx.stroke();
      for (let gx = -22; gx <= 22; gx += 14) {
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(gx - 3, -16, 6, 40);
      }
    } else if (boss.id === 'morveth') {
      const cloak = [[-96, -86], [96, -86], [116, 95], [62, 195], [0, 170], [-64, 205], [-112, 92]];
      poly(ctx, cloak, flash ? '#f5d0fe' : '#0f0a1b', theme.rim, 2.2);
      poly(ctx, [[-44, -68], [44, -68], [26, 92], [-26, 92]], '#07040e', theme.accent, 1.5);
    } else if (boss.id === 'dravos' && powerLv === 0) {
      // 20% Arrogant human high-collar coat
      poly(ctx, [[-82, -76], [82, -76], [98, 130], [32, 185], [0, 165], [-32, 185], [-98, 130]], '#160921', theme.rim, 2);
      poly(ctx, [[-34, -76], [0, 26], [34, -76]], '#0c0514', theme.accent, 1.8);
    } else {
      const big = boss.id === 'vaelkor' || (boss.id === 'dravos' && powerLv >= 2);
      drawCoreTorso(ctx, flash, theme, big ? 124 : 108, big ? 64 : 54, big ? 212 : 188);
      // Chest core + orbiting ring
      const cg = ctx.createRadialGradient(0, 8, 4, 0, 8, 44);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.35, theme.rim);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 8, 44, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 8, 52, 14, Math.sin(t * 2) * 0.25, 0, Math.PI * 2); ctx.stroke();
    }

    // Head & face per boss
    const headCfg = {
      vexar:   { horns: 'vexar', eyeCol: '#2dd4bf', maskCol: '#160c24' },
      karnok:  { horns: 'karnok', closedMask: true, visor: true, eyeCol: '#fbbf24', maskCol: '#1f110f' },
      morveth: { horns: 'morveth', closedMask: true, eyeCol: '#a3e635', maskCol: '#11181c' },
      kronath: { horns: 'kronath', closedMask: true, eyeCol: '#7dd3fc', maskCol: '#12182b' },
      dravos:  { horns: powerLv >= 1 ? 'vaelkor' : null, crown: powerLv >= 2, eyeCol: powerLv >= 1 ? '#e879f9' : '#ff2e5b', maskCol: powerLv === 0 ? '#1e1028' : '#14061f' },
      vaelkor: { horns: 'vaelkor', crown: true, eyeCol: '#ff2e5b', maskCol: '#130519' }
    }[boss.id] || { horns: 'vaelkor', crown: true };

    drawHeadFace(ctx, boss, hero, bx, by, theme, headCfg);
    ctx.restore();

    // Articulated hands
    drawDemonHand(ctx, boss.handL, -1, boss, theme, t);
    drawDemonHand(ctx, boss.handR, 1, boss, theme, t);

    ctx.restore();
  }

  return { THEMES, getTheme, drawBoss, drawArmTendril, drawDemonHand };
})();
