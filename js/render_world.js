/* Roots of Ego — Arena, Muscular Hero (4 Forms + Gravity Struggle) & VFX Renderer */
window.ROE_RENDER_WORLD = (() => {
  'use strict';

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function poly(ctx, pts, fill, stroke, lw = 2) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function drawSkyAndMoon(ctx, game, theme, camShift, ARENA_W, GROUND_Y) {
    const sky = ctx.createLinearGradient(0, -140, 0, GROUND_Y);
    if (game.phase2) {
      sky.addColorStop(0, '#0d0209'); sky.addColorStop(0.5, '#2a0616'); sky.addColorStop(1, '#0f030d');
    } else {
      sky.addColorStop(0, theme.skyTop); sky.addColorStop(0.5, theme.skyMid); sky.addColorStop(1, theme.skyBot);
    }
    ctx.fillStyle = sky;
    ctx.fillRect(-260, -180, ARENA_W + 520, GROUND_Y + 280);

    const mx = 660 - camShift * 0.55, my = 192;
    const halo = ctx.createRadialGradient(mx, my, 68, mx, my, 275);
    halo.addColorStop(0, game.phase2 ? 'rgba(255,30,75,0.52)' : 'rgba(225,29,72,0.3)');
    halo.addColorStop(0.52, 'rgba(88,28,135,0.16)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(mx, my, 275, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = game.phase2 ? '#ff2e5b' : theme.moon;
    ctx.beginPath(); ctx.arc(mx, my, 96, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#07030b';
    ctx.beginPath(); ctx.arc(mx - 12, my + 8, 86, 0, Math.PI * 2); ctx.fill();

    if (game.skyCracks && game.skyCracks.length) {
      ctx.save();
      for (const pts of game.skyCracks) {
        ctx.strokeStyle = 'rgba(255,46,91,0.35)'; ctx.lineWidth = 7;
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
        ctx.strokeStyle = '#ffe4e6'; ctx.lineWidth = 2;
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawParallaxRuins(ctx, game, theme, camShift, GROUND_Y) {
    // Abyssal dark roots draping behind the arena
    ctx.save();
    ctx.strokeStyle = '#14091b'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    [-40, 260, 970, 1240].forEach((rx, idx) => {
      const x = rx - camShift * 0.7;
      ctx.beginPath(); ctx.moveTo(x, -80);
      ctx.bezierCurveTo(x + (idx % 2 ? 40 : -40), 140, x + (idx % 2 ? -35 : 35), 290, x + (idx % 2 ? 20 : -20), GROUND_Y);
      ctx.stroke();
      ctx.strokeStyle = theme.rim; ctx.globalAlpha = 0.14; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.globalAlpha = 1; ctx.strokeStyle = '#14091b'; ctx.lineWidth = 14;
    });
    ctx.restore();

    const spires = [
      { x: 35, w: 92, h: 315 }, { x: 185, w: 72, h: 245 }, { x: 345, w: 108, h: 360 },
      { x: 525, w: 78, h: 255 }, { x: 1020, w: 122, h: 392 }, { x: 1190, w: 92, h: 300 }
    ];
    for (const s of spires) {
      const x = s.x - camShift * 1.1;
      poly(ctx, [[x, GROUND_Y], [x + s.w * 0.25, GROUND_Y - s.h], [x + s.w * 0.65, GROUND_Y - s.h * 0.88], [x + s.w, GROUND_Y]], theme.spire, null);
      ctx.strokeStyle = theme.rim; ctx.globalAlpha = 0.22; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + s.w * 0.25, GROUND_Y - s.h); ctx.lineTo(x + s.w * 0.65, GROUND_Y - s.h * 0.88); ctx.stroke();
      ctx.globalAlpha = 1;
    }

    const rocks = [{ x: 165, y: 245, w: 54, h: 78, sp: 1.1 }, { x: 430, y: 155, w: 42, h: 62, sp: 1.4 }, { x: 1118, y: 215, w: 58, h: 86, sp: 0.9 }];
    for (const r of rocks) {
      const rx = r.x - camShift * 2.0, ry = r.y + Math.sin(game.time * r.sp + r.x) * 10;
      poly(ctx, [[rx, ry - r.h * 0.5], [rx + r.w * 0.55, ry], [rx + r.w * 0.15, ry + r.h * 0.5], [rx - r.w * 0.45, ry + r.h * 0.1]], theme.rock, theme.accent, 1.4);
    }
  }

  function drawArenaFloor(ctx, game, theme, floorCracks, GROUND_Y, ARENA_W, ARENA_H) {
    const fg = ctx.createLinearGradient(0, GROUND_Y - 12, 0, ARENA_H + 160);
    fg.addColorStop(0, theme.floorTop); fg.addColorStop(0.14, '#110816'); fg.addColorStop(1, '#040106');
    ctx.fillStyle = fg; ctx.fillRect(-260, GROUND_Y, ARENA_W + 520, ARENA_H - GROUND_Y + 220);

    const rg = ctx.createLinearGradient(0, 0, ARENA_W, 0);
    rg.addColorStop(0, theme.accent); rg.addColorStop(0.5, theme.rim); rg.addColorStop(1, theme.moon);
    ctx.fillStyle = rg; ctx.fillRect(-260, GROUND_Y - 3, ARENA_W + 520, 4);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1.5;
    for (let x = -100; x <= ARENA_W + 160; x += 110) {
      ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x + (x - 640) * 0.35, GROUND_Y + 135); ctx.stroke();
    }

    for (const c of floorCracks) {
      ctx.save(); ctx.globalAlpha = clamp(c.life / 2, 0, 1);
      ctx.strokeStyle = '#ff2e5b'; ctx.lineWidth = 5; ctx.globalAlpha *= 0.35;
      ctx.beginPath(); ctx.moveTo(c.x - c.width * 0.5, GROUND_Y + 2); ctx.lineTo(c.x - 18, GROUND_Y + 15); ctx.lineTo(c.x + 8, GROUND_Y + 5); ctx.lineTo(c.x + c.width * 0.5, GROUND_Y + 19); ctx.stroke();
      ctx.globalAlpha = clamp(c.life / 2, 0, 1); ctx.strokeStyle = '#ffe4e6'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
  }

  function drawAmbientEmbers(ctx, embers) {
    for (const e of embers) {
      ctx.fillStyle = e.hue === 'crimson' ? `rgba(255,65,105,${e.alpha})` : `rgba(192,132,252,${e.alpha})`;
      ctx.fillRect(e.x - e.size, e.y - e.size, e.size * 2, e.size * 2);
    }
  }

  function drawAfterimages(ctx, hero) {
    for (const a of hero.afterimages) {
      ctx.save(); ctx.globalAlpha = a.alpha * 0.58; ctx.translate(a.x, a.y); ctx.scale(a.facing, 1);
      poly(ctx, [[-17, -64], [16, -64], [22, -6], [-24, -6]], a.color || '#11061c', '#ff2e5b', 1);
      ctx.restore();
    }
  }

  function drawShadowTome(ctx, hero, game, swordInfo) {
    const col = (swordInfo[hero.activeSword] && swordInfo[hero.activeSword].color) || '#ff2e5b';
    const flip = hero.bookFlipTimer > 0 ? Math.sin(hero.bookFlipTimer * 24) : 0;
    ctx.save();
    ctx.translate(hero.bookX, hero.bookY);
    ctx.rotate(Math.sin(game.time * 2.4) * 0.08);
    ctx.globalAlpha = 0.25; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(0, 0, 31, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    poly(ctx, [[-22, -14], [0, -11], [22, -14], [20, 14], [0, 15], [-20, 14]], '#12061b', col, 1.8);
    poly(ctx, [[-18, -10], [-1, -8], [-1, 11], [-17, 10]], '#e2e8f0', null);
    poly(ctx, [[18, -10], [1, -8], [1, 11], [17, 10]], '#e2e8f0', null);
    if (hero.bookFlipTimer > 0) poly(ctx, [[0, -10], [flip * 16, -15], [flip * 14, 10], [0, 12]], '#fda4af', null);
    ctx.strokeStyle = col; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-14, -3); ctx.lineTo(-5, -3); ctx.moveTo(-13, 3); ctx.lineTo(-6, 3);
    ctx.moveTo(5, -3); ctx.lineTo(14, -3); ctx.moveTo(6, 3); ctx.lineTo(13, 3); ctx.stroke();
    ctx.restore();
  }

  function drawShadowAura(ctx, form, t, flare) {
    if (form < 2 && flare < 0.15) return;
    ctx.save();
    const intensity = form >= 4 ? 1.35 : form === 3 ? 1.05 : 0.7;
    const h = (76 + form * 14) * (1 + flare * 0.25);
    const w = 26 + form * 6;
    // Outer pitch-black shadow flames
    for (let i = 0; i < 6 + form * 2; i++) {
      const ang = (i / (6 + form * 2)) * Math.PI * 2 + t * 2.2;
      const sway = Math.sin(t * 14 + i * 2.1) * 9;
      const px = Math.cos(ang) * (w * 0.68);
      const base = -18 + Math.sin(ang) * 14;
      const tipY = base - h * (0.48 + ((i * 37) % 10) * 0.045) * (0.85 + Math.sin(t * 18 + i) * 0.15);
      poly(ctx, [[px - 10, base], [px + sway, tipY], [px + 10, base]], '#050208', form >= 4 ? '#ff2e5b' : '#9333ea', form >= 4 ? 1.8 : 1.2);
    }
    // Inner brutal white/crimson lightning crackles on Form 3 & 4
    if (form >= 3 || flare > 0.35) {
      ctx.strokeStyle = form >= 4 ? '#ffe4e6' : '#c084fc';
      ctx.lineWidth = 1.6 * intensity;
      for (let k = 0; k < (form >= 4 ? 3 : 2); k++) {
        const lx = Math.sin(t * 26 + k * 4.1) * (w * 0.85);
        const ly = -24 - ((t * 140 + k * 33) % 58);
        ctx.beginPath();
        ctx.moveTo(lx, ly + 22);
        ctx.lineTo(lx + (k % 2 ? 12 : -12), ly + 10);
        ctx.lineTo(lx + (k % 2 ? -8 : 8), ly - 6);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHeroWings(ctx, hero, form, t, gravityLocked) {
    const showBlackWings = form >= 4 && (hero.isFlying || hero.gravityStage >= 1 || hero.auraFlare > 0.25);
    const showAuraWing = hero.isFlying && !gravityLocked && form < 4;
    if (!showBlackWings && !showAuraWing) return;

    ctx.save();
    const flap = Math.sin(t * (showBlackWings ? 12 : 18)) * 9;
    if (showBlackWings) {
      [-1, 1].forEach(side => {
        ctx.save();
        ctx.translate(side < 0 ? -10 : -2, -50);
        ctx.scale(side < 0 ? 1 : -0.78, 1);
        const wg = ctx.createLinearGradient(-95, -90, 0, 12);
        wg.addColorStop(0, '#040107'); wg.addColorStop(0.7, '#190518'); wg.addColorStop(1, '#3b071c');
        poly(ctx, [[0, 4], [-34, -36 + flap * 0.5], [-92, -62 + flap], [-68, -22], [-104, -18 + flap * 0.6], [-58, 8], [-74, 24], [-18, 14]], wg, '#ff2e5b', 1.8);
        ctx.strokeStyle = '#ffe4e6'; ctx.lineWidth = 1; ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(-82, -54 + flap); ctx.stroke();
        ctx.restore();
      });
    } else {
      const wg = ctx.createLinearGradient(-58, -78, 0, -20);
      wg.addColorStop(0, '#38bdf8'); wg.addColorStop(0.55, '#9333ea'); wg.addColorStop(1, 'rgba(255,46,91,0.15)');
      poly(ctx, [[-8, -46], [-58, -80 + flap], [-36, -46], [-66, -54 + flap * 0.6], [-24, -26]], wg, '#bae6fd', 1.2);
    }
    ctx.restore();
  }

  function drawHeroSword(ctx, hero, swordInfo, struggleRot) {
    const sw = hero.activeSword;
    let rot = -0.52;
    if (struggleRot !== null) rot = struggleRot;
    else if (hero.swingTimer > 0) {
      const p = 1 - hero.swingTimer / hero.swingDur;
      rot = hero.swingComboFlip > 0 ? lerp(-1.85, 1.45, p) : lerp(1.45, -1.85, p);
    } else if (hero.isCharging) rot = -2.2;

    const rim = (swordInfo[sw] && swordInfo[sw].color) || '#ff2e5b';
    ctx.save();
    ctx.translate(struggleRot !== null ? 16 : 9, struggleRot !== null ? -26 : -44);
    ctx.rotate(rot);
    if (sw === 1) {
      poly(ctx, [[0, -5], [68, -12], [82, 0], [66, 10], [0, 6]], '#0c0712', rim, 2.2);
      ctx.strokeStyle = '#ffe4e6'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(66, 0); ctx.stroke();
    } else if (sw === 2) {
      const col = hero.chargeTime >= 0.72 ? '#fbbf24' : rim;
      poly(ctx, [[0, -3], [78, -6], [90, 0], [76, 5], [0, 3]], '#14081d', col, 2.2);
    } else {
      poly(ctx, [[0, -2], [56, -7], [68, 0], [52, 4]], '#130821', '#c084fc', 2);
      poly(ctx, [[-12, 5], [-46, 15], [-56, 8], [-40, 2]], '#130821', '#e879f9', 2);
    }
    ctx.restore();
  }

  function drawHero(ctx, hero, game, swordInfo) {
    const form = hero.form || 1;
    const t = game.time;
    const gravityLocked = game.gravityTimer > 0;
    const pinned = gravityLocked && hero.gravityStage === 0;
    const prog = clamp(hero.gravityProgress || 0, 0, 1);

    ctx.save();
    if (hero.invuln > 0 && Math.floor(t * 24) % 2 === 0) ctx.globalAlpha = 0.5;

    // Flowing scarf in world coords
    if (hero.scarf && hero.scarf.length > 1) {
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = form >= 4 ? '#08020c' : '#ff2e5b'; ctx.lineWidth = form >= 3 ? 8 : 6;
      ctx.beginPath(); hero.scarf.forEach((n, i) => i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y)); ctx.stroke();
      ctx.strokeStyle = form >= 4 ? '#ff2e5b' : '#ffe4e6'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }

    const jitterX = pinned && hero.struggling ? Math.sin(t * 62) * (1.8 + prog * 1.4) : 0;
    const scaleBoost = 1 + (form - 1) * 0.055; // compact wider build, never skinny/tall
    ctx.translate(hero.x + jitterX, hero.y);
    ctx.scale(hero.facing * (scaleBoost + (form >= 2 ? 0.06 : 0)), scaleBoost);

    drawShadowAura(ctx, form, t, hero.auraFlare || 0);
    drawHeroWings(ctx, hero, form, t, gravityLocked);

    const muscleW = form === 1 ? 0 : form === 2 ? 4 : form === 3 ? 7 : 9;
    const coatCol = form >= 4 ? '#07030b' : form >= 3 ? '#0e0717' : '#150c20';
    const rimCol = form >= 4 ? '#ff2e5b' : form >= 3 ? '#c084fc' : '#ff2e5b';

    if (pinned) {
      // Brutal Gravity Push-Up Pose: knees/hands planted, rising inch-by-inch
      const chestY = lerp(-24, -49, prog);
      const headY = lerp(-31, -61, prog);
      const lean = lerp(18, 4, prog);
      // Legs bent pressing floor
      poly(ctx, [[-26, 0], [-18, -16], [-4, -18], [-12, 0]], '#0b0610', rimCol, 1.4);
      // Muscular torso pushing upward
      poly(ctx, [[-16 - muscleW * 0.5, chestY + 14], [lean + 12 + muscleW * 0.5, chestY], [lean + 8, chestY + 22], [-18, -14]], coatCol, rimCol, 1.8);
      // Both thick arms braced straight down into cracked earth
      poly(ctx, [[lean + 4, chestY + 2], [lean + 15, chestY + 2], [18, 0], [8, 0]], '#1b1126', rimCol, 1.6);
      poly(ctx, [[-10, chestY + 5], [0, chestY + 5], [-4, 0], [-14, 0]], '#130b1c', rimCol, 1.5);
      // Head lifting to glare up
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(lean + 10, headY, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = form >= 3 ? '#ffffff' : '#ff2e5b'; ctx.fillRect(lean + 13, headY - 2, 6, 2.8);
      poly(ctx, [[lean, headY], [lean - 8, headY - 12], [lean + 4, headY - 14], [lean + 8, headY - 21], [lean + 16, headY - 12], [lean + 24, headY - 11], [lean + 15, headY - 2]], '#07040b', rimCol, 1.1);
      drawHeroSword(ctx, hero, swordInfo, 0.72 - prog * 0.85);
    } else {
      ctx.rotate(clamp(hero.vx * 0.00032, -0.16, 0.16) * hero.facing);
      const runSwing = hero.grounded && Math.abs(hero.vx) > 25 ? Math.sin(t * 16) * 9 : 0;
      // Stance legs
      poly(ctx, [[-8 - muscleW * 0.2, -26], [-13 + runSwing, 0], [-2 + runSwing, 0], [3, -24]], '#0a0610', null);
      poly(ctx, [[4, -26], [11 - runSwing, 0], [21 - runSwing, 0], [13 + muscleW * 0.2, -24]], '#0d0814', null);
      // Heavy compact torso + coat flare
      poly(ctx, [[-13 - muscleW * 0.6, -55], [13 + muscleW * 0.6, -55], [16 + muscleW * 0.3, -20], [-22 - Math.abs(hero.vx) * 0.015, -13]], coatCol, rimCol, 1.8);
      // Muscular forearm & shadow gauntlet (Form 2+)
      if (form >= 2) {
        poly(ctx, [[8 + muscleW * 0.3, -50], [20 + muscleW * 0.5, -44], [18 + muscleW * 0.4, -34], [6, -38]], form >= 3 ? '#09030f' : '#cbd5e1', rimCol, 1.5);
      }
      // High collar
      poly(ctx, [[-15 - muscleW * 0.4, -55], [-18 - muscleW * 0.3, -68], [14 + muscleW * 0.3, -66], [12, -52]], '#1c1029', rimCol, 1.2);
      // Head, glowing eyes & dark horns on Form 3/4
      ctx.fillStyle = form >= 4 ? '#f1f5f9' : '#e2e8f0'; ctx.beginPath(); ctx.arc(1, -64, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = form >= 4 ? '#ff2e5b' : '#ff2e5b'; ctx.fillRect(4, -66, 6, 2.8);
      if (form >= 3) {
        poly(ctx, [[-2, -70], [-14, -84 - (form >= 4 ? 8 : 0)], [4, -74]], '#08020c', rimCol, 1.4);
      }
      poly(ctx, [[-10, -64], [-17, -75], [-6, -74], [-8, -85], [3, -76], [12, -84], [10, -71], [19, -70], [7, -64]], '#07040b', rimCol, 1.1);
      drawHeroSword(ctx, hero, swordInfo, null);
    }

    if (hero.isCharging && hero.chargeTime > 0.06) {
      const p = clamp(hero.chargeTime / 0.72, 0, 1);
      const col = p >= 1 ? '#fbbf24' : '#ff2e5b';
      ctx.strokeStyle = col; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, -40, 56 - p * 22, 0, Math.PI * 2 * p); ctx.stroke();
    }
    ctx.restore();

    // Overhead Gravity Resistance bar while pinned
    if (pinned) {
      ctx.save();
      const bx = hero.x - 46, by = hero.y - 96;
      ctx.fillStyle = 'rgba(10,4,16,0.92)'; ctx.fillRect(bx, by, 92, 10);
      ctx.fillStyle = prog >= 0.99 ? '#fbbf24' : '#ff2e5b';
      ctx.fillRect(bx + 2, by + 2, 88 * prog, 6);
      ctx.strokeStyle = '#ffe4e6'; ctx.lineWidth = 1.2; ctx.strokeRect(bx, by, 92, 10);
      ctx.font = '900 10px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#fde68a'; ctx.fillText(hero.struggling ? 'RISING...' : 'HOLD FLY!', hero.x, by - 5);
      ctx.restore();
    }
  }

  function drawHazards(ctx, hazards, GROUND_Y) {
    for (const h of hazards) {
      ctx.save();
      if (h.kind === 'sweepTelegraph') {
        const p = 1 - h.timer / h.maxTimer;
        ctx.strokeStyle = `rgba(255,46,91,${0.3 + p * 0.65})`; ctx.lineWidth = 40 * (1 - p * 0.35);
        ctx.beginPath(); ctx.moveTo(h.x1, h.y1); ctx.lineTo(h.x2, h.y2); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([14, 10]); ctx.stroke();
      } else if (h.kind === 'slamColumn') {
        const p = 1 - h.timer / h.maxTimer;
        ctx.fillStyle = `rgba(225,29,72,${0.12 + p * 0.24})`; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, GROUND_Y);
        ctx.strokeStyle = '#ff4d79'; ctx.lineWidth = 2.4; ctx.strokeRect(h.x - h.width * 0.5, 0, h.width, GROUND_Y);
      } else if (h.kind === 'shockwave') {
        poly(ctx, [[h.x - 24, GROUND_Y], [h.x + (h.vx > 0 ? 12 : -12), GROUND_Y - h.h], [h.x + 24, GROUND_Y]], h.color || '#ff2e5b', '#ffe4e6', 1.6);
      } else if (h.kind === 'debrisColumn') {
        if (!h.falling) {
          ctx.fillStyle = 'rgba(147,51,234,0.16)'; ctx.fillRect(h.x - h.width * 0.5, 0, h.width, GROUND_Y);
          ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.strokeRect(h.x - h.width * 0.5, 0, h.width, GROUND_Y);
        } else {
          poly(ctx, [[h.x - 26, h.y - 68], [h.x + 26, h.y - 68], [h.x + 16, h.y + 24], [h.x, h.y + 42], [h.x - 18, h.y + 20]], '#160924', '#c084fc', 2.4);
        }
      } else if (h.kind === 'cursePool') {
        ctx.fillStyle = 'rgba(132,204,22,0.22)';
        ctx.beginPath(); ctx.ellipse(h.x, GROUND_Y - 2, h.radius, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 2.4; ctx.stroke();
      } else if (h.kind === 'timeCut') {
        ctx.strokeStyle = h.ready ? '#fde047' : '#7dd3fc'; ctx.lineWidth = h.ready ? 6 : 2;
        ctx.beginPath(); ctx.moveTo(h.x - 95, h.y - 40); ctx.lineTo(h.x + 95, h.y + 40); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawProjectiles(ctx, projectiles, game) {
    for (const p of projectiles) {
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.kind === 'forceWave') {
        ctx.scale(p.facing, 1);
        const h = p.height * 0.5, col = p.overcharged ? '#fbbf24' : '#ff2e5b';
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(-18, -h); ctx.quadraticCurveTo(44, 0, -18, h); ctx.quadraticCurveTo(10, 0, -18, -h); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(-8, -h * 0.78); ctx.quadraticCurveTo(34, 0, -8, h * 0.78); ctx.quadraticCurveTo(12, 0, -8, -h * 0.78); ctx.fill();
      } else {
        const col = p.parried ? '#f0abfc' : (p.color || '#9333ea');
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, p.radius * 1.35);
        g.addColorStop(0, '#050208'); g.addColorStop(0.55, '#1e0933'); g.addColorStop(0.82, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.radius * 1.35, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(game.time * (p.parried ? 12 : 4.2));
        ctx.strokeStyle = p.parried ? '#fff' : '#e9d5ff'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, p.radius * 0.9, 0, Math.PI * 1.4); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawSlashes(ctx, slashes) {
    for (const s of slashes) {
      const t = s.life / s.maxLife;
      ctx.save(); ctx.globalAlpha = t; ctx.translate(s.x, s.y);
      if (s.type === 99) {
                ctx.rotate(s.angle); ctx.strokeStyle = s.color; ctx.lineWidth = 5 * t;
        ctx.beginPath(); ctx.moveTo(-s.radius, 0); ctx.lineTo(s.radius, 0); ctx.stroke();
        ctx.strokeStyle = s.core; ctx.lineWidth = 2 * t; ctx.stroke();
      } else {
        ctx.scale(s.facing, s.flip);
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(0, 0, s.radius, -1.35, 1.35, false); ctx.arc(-s.radius * 0.24, 0, s.radius * 0.86, 1.25, -1.25, true); ctx.closePath(); ctx.fill();
        ctx.fillStyle = s.core;
        ctx.beginPath(); ctx.arc(0, 0, s.radius * 0.95, -1.1, 1.1, false); ctx.arc(-s.radius * 0.16, 0, s.radius * 0.88, 1.0, -1.0, true); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawFloatTexts(ctx, floatTexts) {
    ctx.save(); ctx.textAlign = 'center';
    for (const ft of floatTexts) {
      ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.font = `900 ${ft.size}px "Segoe UI", system-ui, sans-serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = '#07020c';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  function drawGravityOverlay(ctx, hero, game, GROUND_Y, ARENA_W) {
    ctx.save();
    ctx.strokeStyle = 'rgba(168,85,247,0.42)'; ctx.lineWidth = 3;
    for (let i = 0; i < 18; i++) {
      const gx = ((i * 83 + game.time * 90) % (ARENA_W + 80)) - 40;
      const gy = ((i * 197 + game.time * 1450) % (GROUND_Y + 120)) - 120;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + 125); ctx.stroke();
    }
    ctx.strokeStyle = hero.gravityStage >= 1 ? '#fde047' : '#c084fc'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(hero.x, GROUND_Y + 2, hero.gravityStage >= 1 ? 52 : 40, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawStatusOverlays(ctx, game, ARENA_W, ARENA_H) {
    ctx.save();
    if (game.curseWorldTimer > 0) {
      ctx.fillStyle = 'rgba(101,163,13,0.09)'; ctx.fillRect(-200, -200, ARENA_W + 400, ARENA_H + 400);
    }
    if (game.timeFreezeTimer > 0) {
      ctx.fillStyle = 'rgba(148,163,184,0.22)'; ctx.fillRect(-200, -200, ARENA_W + 400, ARENA_H + 400);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4; ctx.strokeRect(20, 20, ARENA_W - 40, ARENA_H - 40);
    }
    if (game.impactFrameTimer > 0) {
      ctx.fillStyle = Math.floor(game.impactFrameTimer * 60) % 2 ? '#050208' : '#ffe4e6';
      ctx.globalAlpha = 0.55; ctx.fillRect(-200, -200, ARENA_W + 400, ARENA_H + 400);
    }
    ctx.restore();
  }

  function drawSpeedLines(ctx, game, alpha, ARENA_W, ARENA_H) {
    ctx.save(); ctx.globalAlpha = alpha * 0.5; ctx.strokeStyle = '#ffe4e6'; ctx.lineWidth = 2;
    const cx = ARENA_W * 0.5, cy = ARENA_H * 0.45;
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + game.time * 6;
      const r1 = 430 + (i % 3) * 60, r2 = 820;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2); ctx.stroke();
    }
    ctx.restore();
  }

  return {
    drawSkyAndMoon, drawParallaxRuins, drawArenaFloor, drawAmbientEmbers,
    drawAfterimages, drawShadowTome, drawHero, drawHazards, drawProjectiles,
    drawSlashes, drawParticles, drawFloatTexts, drawGravityOverlay,
    drawStatusOverlays, drawSpeedLines
  };
})();
