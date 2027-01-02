/* Roots of Ego V6 Brutal — Grit Compressor, 6 Boss Tracks, Chrono Seals (3/5/7s) & V6 SFX */
window.ROE_AUDIO = (() => {
  'use strict';

  const missingClips = new Set();
  let ctx = null, master = null, comp = null, grit = null, gritGain = null;
  let droneGain = null, droneOscA = null, droneOscB = null, droneFilter = null;
  let muted = false, activeAudioEl = null, timers = [], speechToken = 0;
  let lastSwordType = 1, musicTimer = null, musicStep = 0, currentBossId = 'vaelkor', musicPaused = false;

  const WORD_PACE = { vexar: 165, karnok: 255, morveth: 265, kronath: 230, dravos: 215, vaelkor: 315 };
  const TRACKS = {
    vexar:   { ms: 215, notes: [220, 0, 261.6, 220, 196, 0, 246.9, 196], bass: 110, wave: 'sawtooth', flt: 760, kick: 4 },
    karnok:  { ms: 305, notes: [130.8, 0, 130.8, 155.6, 116.5, 0, 98, 116.5], bass: 98, wave: 'sawtooth', flt: 440, kick: 2, anvil: 4 },
    morveth: { ms: 330, notes: [196, 207.7, 0, 174.6, 164.8, 0, 207.7, 155.6], bass: 110, wave: 'triangle', flt: 580, kick: 4 },
    kronath: { ms: 250, notes: [293.7, 329.6, 0, 293.7, 261.6, 220, 0, 329.6], bass: 146.8, wave: 'triangle', flt: 980, kick: 4, tick: 2 },
    dravos:  { ms: 230, notes: [164.8, 164.8, 0, 196, 174.6, 146.8, 0, 196], bass: 110, wave: 'sawtooth', flt: 560, kick: 2, doubleKick: true },
    vaelkor: { ms: 260, notes: [110, 0, 116.5, 146.8, 103.8, 0, 98, 116.5], bass: 98, wave: 'sawtooth', flt: 520, kick: 2, doubleKick: true }
  };

  function getSettings() {
    return (window.ROE_DATA && window.ROE_DATA.settings) || { useMp3VoiceFirst: false };
  }
  function detectBossId(bossId) {
    if (bossId && TRACKS[bossId]) return bossId;
    const lbl = document.getElementById('bossNameLabel');
    const txt = lbl ? lbl.textContent.trim().toLowerCase() : '';
    return TRACKS[txt] ? txt : currentBossId;
  }
  function schedule(fn, ms) {
    const id = setTimeout(() => { timers = timers.filter(t => t !== id); fn(); }, ms);
    timers.push(id);
    return id;
  }
  function clearScheduled() {
    for (const id of timers) clearTimeout(id);
    timers = [];
  }
  function resolveBoss(bossOrId) {
    if (!bossOrId) return null;
    if (typeof bossOrId === 'object') return bossOrId;
    const list = (window.ROE_DATA && window.ROE_DATA.bosses) || [];
    return list.find(b => b.id === bossOrId) || { id: String(bossOrId), name: String(bossOrId).toUpperCase(), title: '' };
  }
  function makeCurve(amt) {
    const n = 256, c = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      c[i] = ((1 + amt) * x) / (1 + amt * Math.abs(x));
    }
    return c;
  }
  function getDst(heavy) { return (heavy && grit) ? grit : (comp || master); }

  function init() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = muted ? 0 : 0.88;
          master.connect(ctx.destination);
          try {
            comp = ctx.createDynamicsCompressor();
            comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 8;
            comp.attack.value = 0.004; comp.release.value = 0.16;
            comp.connect(master);
            grit = ctx.createWaveShaper();
            grit.curve = makeCurve(3.6);
            grit.oversample = 'none';
            gritGain = ctx.createGain();
            gritGain.gain.value = 0.70;
            grit.connect(gritGain);
            gritGain.connect(comp);
          } catch (_) { comp = null; grit = null; }
        }
      }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    } catch (_) {}
  }

  function setMuted(flag) {
    muted = !!flag;
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.88, ctx.currentTime, 0.02);
    if (muted) stopSpeech();
    return muted;
  }
  function toggleMute() { return setMuted(!muted); }
  function isMuted() { return muted; }

  function stopSpeech() {
    speechToken++;
    clearScheduled();
    if (activeAudioEl) {
      try { activeAudioEl.pause(); activeAudioEl.src = ''; } catch (_) {}
      activeAudioEl = null;
    }
  }

  function noiseBurst(dur, fStart, fEnd, gainVal, q = 1.6, delay = 0, heavy = false) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.25);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.max(60, fStart), t);
    bp.frequency.exponentialRampToValueAtTime(Math.max(60, fEnd), t + dur);
    bp.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(getDst(heavy));
    src.start(t);
  }

  function tone(type, f1, f2, dur, gainVal, delay = 0, filterFreq = 0, heavy = false) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + delay, osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, f1), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, t);
    g.gain.linearRampToValueAtTime(gainVal, t + Math.min(0.028, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    if (filterFreq > 0) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = filterFreq;
      osc.connect(lp); lp.connect(g);
    } else osc.connect(g);
    g.connect(getDst(heavy));
    osc.start(t); osc.stop(t + dur + 0.04);
  }

  function chord(freqs, type, dur, gainVal, delay = 0, filterFreq = 460, heavy = false) {
    for (const f of freqs) tone(type, f, f * 0.97, dur, gainVal / freqs.length, delay, filterFreq, heavy);
  }
  function bodyPunch(f1, f2, dur, gainVal, delay = 0, heavy = true) {
    tone('triangle', f1, f2, dur, gainVal, delay, 420, heavy);
    tone('sine', f1 * 0.85, f2 * 0.85, dur, gainVal * 0.72, delay, 0, false);
  }

  function stopMusicLoop() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
  function startMusicLoop(bossId) {
    stopMusicLoop();
    currentBossId = detectBossId(bossId);
    const tr = TRACKS[currentBossId] || TRACKS.vaelkor;
    musicStep = 0;
    musicTimer = setInterval(() => {
      if (!ctx || muted || musicPaused || ctx.state !== 'running') return;
      const n = tr.notes[musicStep % tr.notes.length];
      if (n > 0) tone(tr.wave, n, n * 0.985, tr.ms * 0.00095, 0.072, 0, tr.flt, true);
      if (musicStep % tr.kick === 0) bodyPunch(currentBossId === 'vaelkor' ? 140 : 158, 68, 0.16, 0.18, 0, true);
      if (tr.doubleKick && musicStep % 8 === 5) bodyPunch(128, 64, 0.12, 0.13, 0, true);
      if (tr.anvil && musicStep % tr.anvil === 2) noiseBurst(0.11, 2400, 1100, 0.08, 3.6, 0, false);
      if (tr.tick && musicStep % tr.tick === 1) tone('square', 1680, 920, 0.025, 0.042, 0, 2300, false);
      if (musicStep % 8 === 0) chord([tr.bass, tr.bass * 1.498, tr.bass * 2], 'sawtooth', tr.ms * 0.0042, 0.075, 0, 380, true);
      musicStep++;
    }, tr.ms);
  }

  function startAmbient(level = 0.052, bossId) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    if (!droneGain) {
      droneGain = ctx.createGain(); droneGain.gain.setValueAtTime(0.0001, t);
      droneFilter = ctx.createBiquadFilter(); droneFilter.type = 'lowpass'; droneFilter.frequency.value = 310;
      droneOscA = ctx.createOscillator(); droneOscA.type = 'sawtooth'; droneOscA.frequency.value = 98;
      droneOscB = ctx.createOscillator(); droneOscB.type = 'triangle'; droneOscB.frequency.value = 146.8;
      droneOscA.connect(droneFilter); droneOscB.connect(droneFilter);
      droneFilter.connect(droneGain); droneGain.connect(getDst(false));
      droneOscA.start(t); droneOscB.start(t);
    }
    droneGain.gain.setTargetAtTime(level, t, 0.45);
    musicPaused = false; startMusicLoop(bossId);
  }

  function duckAmbient(holdMs = 1100, restoreLevel = 0.052) {
    if (!ctx || !droneGain) return;
    musicPaused = true;
    const t = ctx.currentTime; droneGain.gain.cancelScheduledValues(t);
    droneGain.gain.setTargetAtTime(0.0001, t, 0.035);
    if (restoreLevel > 0) schedule(() => {
      musicPaused = false;
      if (ctx && droneGain && !muted) droneGain.gain.setTargetAtTime(restoreLevel, ctx.currentTime, 0.45);
    }, holdMs);
  }
  function stopAmbient() {
    musicPaused = true; stopMusicLoop();
    if (ctx && droneGain) droneGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.16);
  }
  function setMusicPaused(flag) { musicPaused = !!flag; }
  /* Brutal crack/shatter, incantations, variable Chrono Sphere (3s/5s/7s) & dialogue voice */
  function playCrack(delay = 0, power = 1) {
    noiseBurst(0.08, 3600, 1200, 0.28 * power, 2.8, delay, true);
    noiseBurst(0.18, 2100, 380, 0.26 * power, 1.8, delay + 0.035, true);
    tone('sawtooth', 580, 118, 0.12, 0.16 * power, delay, 1600, true);
    bodyPunch(175, 68, 0.28, 0.30 * power, delay + 0.025, true);
  }

  function playIncantation(bossId) {
    duckAmbient(950, 0.052);
    const id = detectBossId(bossId);
    if (id === 'kronath' || id === 'vaelkor') {
      tone('square', 1760, 820, 0.045, 0.16, 0, 2500, false);
      chord([110, 116.5, 220], 'sawtooth', 0.65, 0.28, 0.06, 480, true);
      bodyPunch(152, 66, 0.58, 0.38, 0.06, true);
    } else if (id === 'morveth') {
      chord([174.6, 207.7, 261.6], 'sine', 0.72, 0.22, 0, 720, false);
      noiseBurst(0.35, 960, 260, 0.16, 1.7, 0.04, false);
    } else {
      bodyPunch(175, 76, 0.44, 0.34, 0, true);
      chord([130.8, 196], 'sawtooth', 0.48, 0.22, 0.04, 520, true);
    }
  }

  function playMagicCast(kind = 'gravity') {
    if (kind === 'time') return playTimeFreeze();
    if (kind === 'curse') return playCurseHex();
    if (kind === 'forge') return playSlam();
    playGravityLock();
  }

  function playChronoSphere(holdSec = 3.0) {
    const dur = Math.max(1.8, Number(holdSec) || 3.0);
    duckAmbient(Math.round((dur + 0.6) * 1000), 0.056);
    tone('square', 1920, 620, 0.06, 0.20, 0, 2600, false);
    chord([523.2, 622.2, 932.3], 'triangle', 0.95, 0.22, 0.04, 2400, false);
    playCrack(0.06, 1.0);
    bodyPunch(148, 58, 1.35, 0.44, 0.10, true);
    chord([98, 103.8, 146.8], 'sawtooth', Math.min(dur, 4.2), 0.28, 0.12, 420, true);
    for (let d = 0.55; d < dur - 0.25; d += 0.6) {
      tone('square', 1620, 920, 0.032, 0.13, d, 2200, false);
    }
  }

  function playChronoHeal() {
    duckAmbient(1550, 0.052);
    tone('square', 1800, 860, 0.045, 0.16, 0, 2400, false);
    [220, 329.6, 440, 587.3].forEach((f, i) => tone('triangle', f, f * 1.03, 0.32, 0.14, 0.08 + i * 0.09, 2000, false));
    noiseBurst(0.28, 1200, 3200, 0.14, 1.6, 0.06, false);
    bodyPunch(180, 92, 0.28, 0.24, 0.04, false);
  }

  function playBossAura(bossId) {
    if (!ctx || muted) return 420;
    if (bossId === 'vexar') {
      noiseBurst(0.26, 1500, 480, 0.24, 2.1, 0, true);
      tone('sawtooth', 320, 170, 0.24, 0.16, 0.04, 720, true);
      return 380;
    }
    if (bossId === 'karnok') {
      noiseBurst(0.24, 2200, 660, 0.28, 2.9, 0, true);
      noiseBurst(0.14, 1750, 920, 0.22, 3.3, 0.12, false);
      bodyPunch(170, 72, 0.62, 0.40, 0.04, true);
      chord([98, 146.8, 164.8], 'sawtooth', 0.72, 0.24, 0.06, 460, true);
      return 540;
    }
    if (bossId === 'morveth') {
      [220, 277.2, 311.1, 415.3].forEach((f, i) => tone('sine', f, f * 0.985, 1.35, 0.10 - i * 0.012, i * 0.02));
      noiseBurst(0.75, 840, 240, 0.14, 1.4, 0.05);
      return 620;
    }
    if (bossId === 'kronath') {
      [0, 0.24, 0.48].forEach((d, i) => tone('square', 1680 - i * 110, 860, 0.032, 0.14, d, 2300));
      bodyPunch(245, 96, 0.56, 0.34, 0.54, true);
      return 740;
    }
    if (bossId === 'dravos') {
      bodyPunch(152, 68, 0.22, 0.40, 0, true);
      bodyPunch(138, 64, 0.22, 0.34, 0.22, true);
      chord([110, 130.8, 164.8], 'sawtooth', 0.95, 0.26, 0.40, 420, true);
      return 700;
    }
    duckAmbient(1550, 0.056);
    bodyPunch(150, 64, 1.2, 0.44, 0.30, true);
    chord([98, 103.8, 146.8, 220], 'sawtooth', 1.4, 0.32, 0.30, 440, true);
    return 860;
  }

  function playCue(cueName) {
    const map = { laugh_wind: 'vexar', chain_anvil: 'karnok', distant_bell: 'morveth', clock_freeze: 'kronath', heartbeat_rise: 'dravos', silence_drop_boom: 'vaelkor' };
    return playBossAura(map[cueName] || cueName || 'vaelkor');
  }

  function revealSlowText(boss, text, myToken, onSubtitle, onDone) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) { if (onDone) onDone(); return; }
    const base = WORD_PACE[boss.id] || 235;
    let i = 0;
    const step = () => {
      if (myToken !== speechToken) return;
      i++;
      if (onSubtitle) onSubtitle(boss, words.slice(0, i).join(' '));
      if (i >= words.length) { schedule(() => { if (myToken === speechToken && onDone) onDone(); }, 700); return; }
      const last = words[i - 1];
      schedule(step, base + (/[.!?]$/.test(last) ? 320 : /,$/.test(last) ? 140 : 0));
    };
    step();
  }

  function tryPlayMp3(url, myToken, onDone, onFail) {
    if (!getSettings().useMp3VoiceFirst || !url || missingClips.has(url)) { onFail(); return; }
    try {
      const audio = new Audio(); let done = false;
      const fail = () => { if (done) return; done = true; missingClips.add(url); if (activeAudioEl === audio) activeAudioEl = null; if (myToken === speechToken) onFail(); };
      audio.preload = 'auto';
      audio.onended = () => { if (done) return; done = true; if (activeAudioEl === audio) activeAudioEl = null; if (myToken === speechToken && onDone) onDone(); };
      audio.onerror = fail; audio.src = url; activeAudioEl = audio;
      const p = audio.play(); if (p && p.catch) p.catch(fail);
    } catch (_) { missingClips.add(url); onFail(); }
  }

  function speakBossLine(bossOrId, lineKey, opts = {}) {
    const boss = resolveBoss(bossOrId);
    if (!boss || !boss.lines || !boss.lines[lineKey]) return;
    const lineObj = boss.lines[lineKey], clipUrl = lineObj.clip ? (boss.audioFolder || '') + lineObj.clip : '';
    if (opts.priority !== false) stopSpeech();
    const myToken = speechToken, delay = opts.skipCue ? 0 : playBossAura(boss.id);
    schedule(() => {
      if (myToken !== speechToken) return;
      duckAmbient(2400, 0.048);
      tryPlayMp3(clipUrl, myToken, opts.onEnd, () => revealSlowText(boss, lineObj.text, myToken, opts.onSubtitle, opts.onEnd));
    }, delay);
  }

  function playBlackoutVictory(bossOrId, callbacks = {}) {
    const boss = resolveBoss(bossOrId);
    if (!boss || !boss.lines || !boss.lines.blackoutWin) { if (callbacks.onComplete) callbacks.onComplete(); return; }
    const lineObj = boss.lines.blackoutWin, winUrl = lineObj.clip ? (boss.audioFolder || '') + lineObj.clip : '';
    stopSpeech(); duckAmbient(7500, 0.0);
    const myToken = speechToken;
    schedule(() => {
      if (myToken !== speechToken) return;
      const cueMs = playBossAura(boss.id);
      schedule(() => {
        if (myToken !== speechToken) return;
        const finish = () => {
          if (myToken !== speechToken) return;
          if (callbacks.onLaugh) callbacks.onLaugh();
          bodyPunch(134, 60, 1.15, 0.42, 0, true); playCrack(0.05, 0.9);
          chord(boss.id === 'vaelkor' ? [98, 103.8, 146.8] : [110, 130.8, 164.8], 'sawtooth', 1.2, 0.26, 0, 360, true);
          schedule(() => { if (myToken === speechToken && callbacks.onComplete) callbacks.onComplete(); }, 1050);
        };
        tryPlayMp3(winUrl, myToken, finish, () => revealSlowText(boss, lineObj.text, myToken, callbacks.onLine, finish));
      }, cueMs);
    }, 800);
  }
  /* 4 Sword sounds, Base Combat SFX & V6 Brutal Thunder / Vaelkor Boss Finisher SFX */
  function playSlash(type = 1) {
    lastSwordType = type;
    if (type === 1) {
      noiseBurst(0.24, 660, 165, 0.30, 1.2, 0, true); tone('sawtooth', 240, 92, 0.22, 0.18, 0, 580, true);
      tone('triangle', 620, 380, 0.12, 0.09, 0.03, 1400, false);
    } else if (type === 2) {
      noiseBurst(0.28, 1280, 290, 0.28, 1.1, 0, true); bodyPunch(235, 86, 0.24, 0.28, 0, true);
      tone('sawtooth', 420, 165, 0.22, 0.14, 0.02, 920, true);
    } else if (type === 3) {
      noiseBurst(0.09, 2600, 920, 0.24, 2.5, 0, false); tone('sine', 1320, 540, 0.08, 0.10, 0, 0, false);
      noiseBurst(0.09, 3000, 1100, 0.22, 2.7, 0.055, false); tone('sine', 1580, 660, 0.08, 0.09, 0.055, 0, false);
    } else {
      noiseBurst(0.10, 3100, 1400, 0.18, 3.0, 0, false); tone('square', 1760, 980, 0.035, 0.09, 0, 2400, false);
      tone('triangle', 920, 460, 0.14, 0.14, 0.015, 1900, false);
    }
  }

  function playHit(heavy = false, parry = false, swordType = lastSwordType) {
    if (parry) {
      noiseBurst(0.12, 3400, 1400, 0.26, 3.0, 0, false);
      chord([659.3, 987.8, 1318.5], 'triangle', 0.36, 0.28, 0, 2500, false);
      bodyPunch(310, 112, 0.18, 0.26, 0, true);
      return;
    }
    if (swordType === 1) {
      bodyPunch(heavy ? 190 : 225, 72, heavy ? 0.24 : 0.16, heavy ? 0.38 : 0.28, 0, true);
      noiseBurst(0.12, 1500, 300, 0.24, 1.7, 0, true); tone('square', 440, 165, 0.07, 0.10, 0, 980, true);
    } else if (swordType === 2) {
      bodyPunch(165, 58, 0.30, 0.42, 0, true); noiseBurst(0.20, 760, 150, 0.26, 1.2, 0, true);
      chord([130.8, 196], 'sawtooth', 0.24, 0.16, 0, 520, true);
    } else if (swordType === 3) {
      noiseBurst(0.09, 3200, 1100, 0.24, 2.5, 0, true); tone('sawtooth', 1020, 290, 0.10, 0.14, 0, 2300, true);
    } else {
      tone('square', 1620, 820, 0.04, 0.12, 0, 2400, false); chord([587.3, 880], 'triangle', 0.18, 0.16, 0.01, 2100, false);
      bodyPunch(235, 96, 0.14, 0.22, 0, true);
    }
  }

  function playHeroDamage() { bodyPunch(144, 54, 0.28, 0.40, 0, true); noiseBurst(0.16, 980, 200, 0.26, 1.3, 0, true); }
  function playSlam() { bodyPunch(162, 62, 0.50, 0.44, 0, true); noiseBurst(0.26, 360, 100, 0.28, 1.2, 0, true); playCrack(0.02, 1.05); }
  function playDash() { noiseBurst(0.16, 1200, 260, 0.20, 1.4, 0, false); tone('triangle', 500, 180, 0.12, 0.09); }
  function playBookChime() { [330, 440, 554.4].forEach((f, i) => tone('triangle', f, f * 1.01, 0.24, 0.12, i * 0.055)); }
  function playChargeTick(lvl) { tone('sine', 300 + lvl * 220, 480 + lvl * 250, 0.11, 0.14); chord([220 + lvl * 110, 330 + lvl * 110], 'triangle', 0.15, 0.08, 0, 1300); }
  function playGravityLock() { duckAmbient(1200, 0.06); bodyPunch(146, 56, 1.15, 0.46, 0, true); chord([98, 146.8], 'sawtooth', 1.0, 0.28, 0, 380, true); playCrack(0.06, 1.1); }
  function playStrugglePulse(p = 0) { bodyPunch(118 + p * 98, 70 + p * 52, 0.12, 0.20, 0, true); if (p > 0.55) noiseBurst(0.07, 2400, 900, 0.12, 2.2); }
  function playHeroAwaken() { duckAmbient(450, 0.07); playCrack(0, 1.2); bodyPunch(165, 70, 0.95, 0.44, 0, true); chord([164.8, 220, 329.6, 440], 'sawtooth', 0.9, 0.28, 0.06, 680, true); }
  function playTimeFreeze() { duckAmbient(2600, 0.052); tone('square', 1720, 620, 0.06, 0.18, 0, 2200); bodyPunch(260, 88, 0.68, 0.38, 0.06, true); playCrack(0.02, 0.72); }
  function playTimeRewind() { tone('triangle', 220, 820, 0.55, 0.24); chord([196, 293.7, 392], 'sine', 0.62, 0.20, 0.08, 980); }
  function playBurst() { noiseBurst(0.34, 1450, 200, 0.30, 1.4, 0, true); bodyPunch(198, 78, 0.40, 0.40, 0, true); playCrack(0.03, 0.85); }
  function playBossStep() { bodyPunch(128, 66, 0.18, 0.24, 0, true); }
  function playChainHook() { noiseBurst(0.24, 2450, 860, 0.26, 3.1, 0, true); tone('triangle', 360, 140, 0.22, 0.16, 0.05); }
  function playCurseHex() { chord([185, 220, 261.6], 'sine', 0.82, 0.22, 0, 640); noiseBurst(0.40, 760, 240, 0.16, 1.5, 0.02); }
  function playThrowBlade() { noiseBurst(0.11, 2350, 880, 0.20, 2.5); tone('triangle', 740, 320, 0.09, 0.10); }
  function playForceWave() { noiseBurst(0.34, 1650, 260, 0.30, 1.1, 0, true); bodyPunch(184, 70, 0.38, 0.38, 0, true); chord([220, 329.6], 'sawtooth', 0.30, 0.16, 0, 920, true); }
  function playMeteorCrash() { tone('triangle', 720, 130, 0.28, 0.14, 0, 1300); bodyPunch(170, 60, 0.46, 0.44, 0.18, true); playCrack(0.18, 1.0); }
  function playBeamRoar() { noiseBurst(0.65, 1150, 320, 0.32, 1.2, 0, true); chord([98, 146.8, 220], 'sawtooth', 0.68, 0.26, 0, 820, true); }
  function playVortexHum() { tone('sine', 165, 105, 0.70, 0.20); noiseBurst(0.58, 420, 150, 0.16, 2.0, 0, true); }
  function playClockTick() { tone('square', 1760, 960, 0.03, 0.13, 0, 2400); }

  /* V6 Brutal Boss Powers & Heavy Thunder Hammer Audio */
  function playDemonRoar(power = 1) {
    const p = Math.min(1.5, Math.max(0.7, power));
    duckAmbient(1200, 0.06);
    tone('sawtooth', 168, 72, 0.95, 0.24 * p, 0, 620, true);
    tone('sawtooth', 214, 96, 0.85, 0.18 * p, 0.04, 880, true);
    noiseBurst(0.9, 680, 175, 0.30 * p, 2.2, 0.02, true);
    bodyPunch(138, 52, 1.05, 0.42 * p, 0, true);
  }

  function playThunderSlam(fullAwaken = false) {
    const p = fullAwaken ? 1.32 : 1.0;
    noiseBurst(0.06, 4800, 1900, 0.34 * p, 3.2, 0, true);
    noiseBurst(0.28, 2200, 220, 0.32 * p, 1.3, 0.025, true);
    noiseBurst(0.72, 420, 75, 0.30 * p, 0.9, 0.08, true);
    tone('sawtooth', fullAwaken ? 980 : 720, 96, 0.16, 0.20 * p, 0, 1800, true);
    bodyPunch(fullAwaken ? 190 : 168, 52, fullAwaken ? 0.82 : 0.56, 0.46 * p, 0.02, true);
    if (fullAwaken) {
      chord([110, 164.8, 220], 'sawtooth', 0.65, 0.26, 0.04, 720, true);
      playCrack(0.09, 1.15);
    }
  }

  function playThunderStorm(bolts = 3) {
    const n = Math.min(5, Math.max(1, bolts));
    for (let i = 0; i < n; i++) {
      const d = i * 0.11;
      noiseBurst(0.07, 4400, 1500, 0.24, 2.8, d, true);
      tone('sawtooth', 820 - i * 80, 130, 0.12, 0.14, d, 1650, true);
      bodyPunch(162, 58, 0.32, 0.30, d + 0.02, true);
    }
  }

  function playSkySpear() {
    noiseBurst(0.18, 2800, 620, 0.22, 2.4, 0, false);
    tone('triangle', 980, 180, 0.18, 0.16, 0, 1800, true);
    bodyPunch(172, 64, 0.26, 0.34, 0.14, true);
    playCrack(0.14, 0.72);
  }

  function playSoulChains() {
    [0, 0.12, 0.24].forEach(d => noiseBurst(0.10, 3200, 1200, 0.22, 3.8, d, false));
    tone('square', 1120, 420, 0.08, 0.12, 0.18, 2200, true);
    playCrack(0.38, 1.05);
    bodyPunch(160, 62, 0.38, 0.38, 0.38, true);
  }

  function playEclipseSlash() {
    noiseBurst(0.36, 1500, 210, 0.32, 1.3, 0, true);
    tone('sawtooth', 360, 74, 0.42, 0.24, 0, 780, true);
    chord([123.5, 185, 246.9], 'sawtooth', 0.36, 0.18, 0.03, 620, true);
    bodyPunch(182, 60, 0.36, 0.38, 0.02, true);
  }

  function playRootEruption() {
    playCrack(0, 1.15);
    noiseBurst(0.55, 520, 110, 0.34, 1.4, 0.04, true);
    tone('sawtooth', 140, 56, 0.62, 0.24, 0.02, 420, true);
    bodyPunch(148, 48, 0.68, 0.44, 0.02, true);
  }

  function playRealitySever() {
    [0, 0.09, 0.18].forEach(d => {
      noiseBurst(0.08, 3900, 1300, 0.24, 3.4, d, false);
      tone('triangle', 1960, 640, 0.09, 0.14, d, 2600, false);
    });
    bodyPunch(185, 58, 0.56, 0.44, 0.48, true);
    playCrack(0.48, 1.25);
  }

  function playSupernova() {
    duckAmbient(1450, 0.056);
    tone('sine', 420, 68, 0.48, 0.26, 0, 900, true);
    noiseBurst(0.42, 260, 1650, 0.20, 1.9, 0, false);
    bodyPunch(205, 44, 1.15, 0.48, 0.56, true);
    noiseBurst(0.75, 2400, 160, 0.36, 1.1, 0.56, true);
    playCrack(0.56, 1.3);
    chord([98, 146.8, 196, 293.7], 'sawtooth', 0.9, 0.26, 0.58, 680, true);
  }

  function playEgoSurge(stage = 1) {
    const base = 293.7 + (stage - 1) * 55;
    [base, base * 1.25, base * 1.5, base * 2].forEach((f, i) => {
      tone('triangle', f, f * 1.02, 0.34, 0.18, i * 0.06, 2400, false);
    });
    noiseBurst(0.24, 1400, 3400, 0.14, 1.8, 0.04, false);
    bodyPunch(165, 92, 0.28, 0.28, 0.02, true);
  }

  return {
    init, toggleMute, setMuted, isMuted, stopSpeech, startAmbient, duckAmbient, stopAmbient, setMusicPaused,
    playCue, playBossAura, speakBossLine, playBlackoutVictory, playCrack, playIncantation, playMagicCast,
    playChronoSphere, playChronoHeal, playSlash, playHit, playHeroDamage, playSlam, playDash, playBookChime,
    playChargeTick, playGravityLock, playStrugglePulse, playHeroAwaken, playTimeFreeze, playTimeRewind,
    playBurst, playBossStep, playChainHook, playCurseHex, playThrowBlade, playForceWave,
    playMeteorCrash, playBeamRoar, playVortexHum, playClockTick,
    playDemonRoar, playThunderSlam, playThunderStorm, playSkySpear, playSoulChains,
    playEclipseSlash, playRootEruption, playRealitySever, playSupernova, playEgoSurge
  };
})();
