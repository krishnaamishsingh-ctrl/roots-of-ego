/* Roots of Ego V3 — Phone-Tuned Dark Audio (No Robot TTS, No Word-Blips, Single MP3 Switch) */
window.ROE_AUDIO = (() => {
  'use strict';

  const missingClips = new Set();
  let ctx = null;
  let master = null;
  let droneGain = null;
  let droneOscA = null;
  let droneOscB = null;
  let droneFilter = null;
  let muted = false;
  let activeAudioEl = null;
  let timers = [];
  let speechToken = 0;

  const WORD_PACE = {
    vexar: 165,
    karnok: 255,
    morveth: 265,
    kronath: 235,
    dravos: 215,
    vaelkor: 315
  };

  function getSettings() {
    return (window.ROE_DATA && window.ROE_DATA.settings) || { useMp3VoiceFirst: false };
  }

  function schedule(fn, ms) {
    const id = setTimeout(() => {
      timers = timers.filter(t => t !== id);
      fn();
    }, ms);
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

  function init() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = muted ? 0 : 0.82;
          master.connect(ctx.destination);
        }
      }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    } catch (_) {}
  }

  function setMuted(flag) {
    muted = !!flag;
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.82, ctx.currentTime, 0.02);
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

  /* Warm dark drone tuned for mobile speakers (98 Hz + 146.8 Hz) */
  function startAmbient(level = 0.05) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    if (!droneGain) {
      droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.0001, t);
      droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 280;

      droneOscA = ctx.createOscillator();
      droneOscA.type = 'sawtooth';
      droneOscA.frequency.value = 98;
      droneOscB = ctx.createOscillator();
      droneOscB.type = 'triangle';
      droneOscB.frequency.value = 146.8;

      droneOscA.connect(droneFilter);
      droneOscB.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(master);
      droneOscA.start(t);
      droneOscB.start(t);
    }
    droneGain.gain.setTargetAtTime(level, t, 0.45);
  }

  function duckAmbient(holdMs = 1100, restoreLevel = 0.05) {
    if (!ctx || !droneGain) return;
    const t = ctx.currentTime;
    droneGain.gain.cancelScheduledValues(t);
    droneGain.gain.setTargetAtTime(0.0001, t, 0.04);
    if (restoreLevel > 0) {
      schedule(() => {
        if (ctx && droneGain && !muted) droneGain.gain.setTargetAtTime(restoreLevel, ctx.currentTime, 0.55);
      }, holdMs);
    }
  }

  function stopAmbient() {
    if (!ctx || !droneGain) return;
    droneGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
  }

  function noiseBurst(dur, fStart, fEnd, gainVal, q = 1.6, delay = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.3);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.max(60, fStart), t);
    bp.frequency.exponentialRampToValueAtTime(Math.max(60, fEnd), t + dur);
    bp.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(t);
  }

  function tone(type, f1, f2, dur, gainVal, delay = 0, filterFreq = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, f1), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, t);
    g.gain.linearRampToValueAtTime(gainVal, t + Math.min(0.035, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    if (filterFreq > 0) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = filterFreq;
      osc.connect(lp); lp.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }
  function chord(freqs, type, dur, gainVal, delay = 0, filterFreq = 380) {
    for (const f of freqs) tone(type, f, f * 0.97, dur, gainVal / freqs.length, delay, filterFreq);
  }

  function bodyPunch(f1, f2, dur, gainVal, delay = 0) {
    tone('triangle', f1, f2, dur, gainVal, delay, 320);
    tone('sine', f1 * 0.85, f2 * 0.85, dur, gainVal * 0.65, delay, 0);
  }

  /* 6 distinct boss signatures tuned for 110–420 Hz mobile speakers */
  function playBossAura(bossId) {
    if (!ctx || muted) return 420;
    if (bossId === 'vexar') {
      noiseBurst(0.26, 1500, 480, 0.22, 2.2, 0);
      tone('triangle', 320, 185, 0.22, 0.14, 0.05, 650);
      return 380;
    }
    if (bossId === 'karnok') {
      noiseBurst(0.24, 2100, 680, 0.24, 3.0, 0);
      noiseBurst(0.14, 1750, 920, 0.18, 3.4, 0.12);
      bodyPunch(165, 74, 0.58, 0.34, 0.04);
      chord([110, 146.8, 164.8], 'sawtooth', 0.68, 0.20, 0.06, 420);
      return 540;
    }
    if (bossId === 'morveth') {
      [220, 277.2, 311.1, 415.3].forEach((f, i) => tone('sine', f, f * 0.985, 1.35, 0.09 - i * 0.012, i * 0.02));
      noiseBurst(0.75, 820, 260, 0.10, 1.4, 0.05);
      return 620;
    }
    if (bossId === 'kronath') {
      tone('square', 1650, 900, 0.03, 0.12, 0, 2200);
      tone('square', 1400, 760, 0.03, 0.12, 0.26, 2000);
      tone('square', 1650, 900, 0.03, 0.13, 0.52, 2200);
      bodyPunch(260, 108, 0.52, 0.28, 0.56);
      return 740;
    }
    if (bossId === 'dravos') {
      bodyPunch(148, 70, 0.20, 0.34, 0);
      bodyPunch(134, 66, 0.20, 0.28, 0.22);
      chord([110, 130.8, 164.8], 'sawtooth', 0.92, 0.22, 0.40, 360);
      return 700;
    }
    /* Vaelkor — dead silence drop into dark dissonant horn */
    duckAmbient(1550, 0.06);
    bodyPunch(145, 68, 1.15, 0.38, 0.32);
    chord([110, 116.5, 164.8, 220], 'sawtooth', 1.35, 0.28, 0.32, 390);
    return 860;
  }

  function playCue(cueName) {
    const map = {
      laugh_wind: 'vexar', chain_anvil: 'karnok', distant_bell: 'morveth',
      clock_freeze: 'kronath', heartbeat_rise: 'dravos', silence_drop_boom: 'vaelkor'
    };
    return playBossAura(map[cueName] || cueName || 'vaelkor');
  }

  /* Slow silent word-by-word reveal — no goofy blips or robot TTS */
  function revealSlowText(boss, text, myToken, onSubtitle, onDone) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) { if (onDone) onDone(); return; }
    const base = WORD_PACE[boss.id] || 235;
    let i = 0;
    const step = () => {
      if (myToken !== speechToken) return;
      i++;
      if (onSubtitle) onSubtitle(boss, words.slice(0, i).join(' '));
      if (i >= words.length) {
        schedule(() => { if (myToken === speechToken && onDone) onDone(); }, 700);
        return;
      }
      const last = words[i - 1];
      let delay = base;
      if (/[.!?]$/.test(last)) delay += 320;
      else if (/,$/.test(last)) delay += 140;
      schedule(step, delay);
    };
    step();
  }

  /* Single switch from js/data.js: ROE_DATA.settings.useMp3VoiceFirst */
  function tryPlayMp3(url, myToken, onDone, onFail) {
    if (!getSettings().useMp3VoiceFirst || !url || missingClips.has(url)) { onFail(); return; }
    try {
      const audio = new Audio();
      let done = false;
      const fail = () => {
        if (done) return; done = true; missingClips.add(url);
        if (activeAudioEl === audio) activeAudioEl = null;
        if (myToken === speechToken) onFail();
      };
      audio.preload = 'auto';
      audio.onended = () => {
        if (done) return; done = true;
        if (activeAudioEl === audio) activeAudioEl = null;
        if (myToken === speechToken && onDone) onDone();
      };
      audio.onerror = fail;
      audio.src = url;
      activeAudioEl = audio;
      const p = audio.play();
      if (p && p.catch) p.catch(fail);
    } catch (_) { missingClips.add(url); onFail(); }
  }

  function speakBossLine(bossOrId, lineKey, opts = {}) {
    const boss = resolveBoss(bossOrId);
    if (!boss || !boss.lines || !boss.lines[lineKey]) return;
    const lineObj = boss.lines[lineKey];
    const clipUrl = lineObj.clip ? (boss.audioFolder || '') + lineObj.clip : '';
    if (opts.priority !== false) stopSpeech();
    const myToken = speechToken;
    const delay = opts.skipCue ? 0 : playBossAura(boss.id);
    schedule(() => {
      if (myToken !== speechToken) return;
      duckAmbient(2400, 0.045);
      tryPlayMp3(clipUrl, myToken, opts.onEnd, () => {
        revealSlowText(boss, lineObj.text, myToken, opts.onSubtitle, opts.onEnd);
      });
    }, delay);
  }

  /* Blackout defeat: dead silence -> aura horn -> cold paced line -> heavy boom */
  function playBlackoutVictory(bossOrId, callbacks = {}) {
    const boss = resolveBoss(bossOrId);
    if (!boss || !boss.lines || !boss.lines.blackoutWin) {
      if (callbacks.onComplete) callbacks.onComplete();
      return;
    }
    const lineObj = boss.lines.blackoutWin;
    const winUrl = lineObj.clip ? (boss.audioFolder || '') + lineObj.clip : '';
    stopSpeech(); duckAmbient(7500, 0.0);
    const myToken = speechToken;
    schedule(() => {
      if (myToken !== speechToken) return;
      const cueMs = playBossAura(boss.id);
      schedule(() => {
        if (myToken !== speechToken) return;
        startAmbient(0.035);
        const finish = () => {
          if (myToken !== speechToken) return;
          if (callbacks.onLaugh) callbacks.onLaugh();
          bodyPunch(130, 62, 1.05, 0.36);
          chord(boss.id === 'vaelkor' ? [110, 116.5, 164.8] : [110, 130.8, 164.8], 'sawtooth', 1.1, 0.20, 0, 320);
          schedule(() => { if (myToken === speechToken && callbacks.onComplete) callbacks.onComplete(); }, 1050);
        };
        tryPlayMp3(winUrl, myToken, finish, () => revealSlowText(boss, lineObj.text, myToken, callbacks.onLine, finish));
      }, cueMs);
    }, 800);
  }

  /* Combat & World SFX (audible mid-bass for phone speakers) */
  function playSlash(type = 1) {
    const d = type === 1 ? 0.18 : type === 2 ? 0.23 : 0.11;
    noiseBurst(d, type === 3 ? 1900 : 1100, type === 1 ? 260 : 480, 0.24, 1.8);
    tone(type === 3 ? 'sine' : 'triangle', type === 3 ? 820 : 380, 120, d, 0.11);
  }
  function playHit(heavy = false, parry = false) {
    tone(parry ? 'triangle' : 'sawtooth', parry ? 760 : (heavy ? 210 : 270), parry ? 240 : 92, parry ? 0.22 : 0.13, parry ? 0.28 : (heavy ? 0.25 : 0.16), 0, parry ? 1800 : 720);
  }
  function playSlam() { bodyPunch(155, 68, 0.45, 0.38); noiseBurst(0.24, 340, 110, 0.22, 1.2); }
  function playDash() { noiseBurst(0.14, 960, 240, 0.16, 1.5); }
  function playBookChime() { [330, 440, 554.4].forEach((f, i) => tone('triangle', f, f * 1.01, 0.24, 0.11, i * 0.055)); }
  function playChargeTick(lvl) { tone('sine', 280 + lvl * 210, 460 + lvl * 240, 0.10, 0.11); }
  function playGravityLock() { duckAmbient(900, 0.07); bodyPunch(142, 62, 0.95, 0.40); chord([110, 146.8], 'sawtooth', 0.85, 0.22, 0, 340); }
  function playStrugglePulse(p = 0) { bodyPunch(115 + p * 95, 72 + p * 52, 0.10, 0.16); }
  function playHeroAwaken() { duckAmbient(450, 0.08); bodyPunch(160, 74, 0.9, 0.38); chord([164.8, 220, 329.6, 440], 'sawtooth', 0.85, 0.22, 0.06, 560); }
  function playTimeFreeze() { duckAmbient(1800, 0.035); tone('square', 1650, 620, 0.06, 0.16, 0, 2100); bodyPunch(260, 92, 0.65, 0.34, 0.06); }
  function playTimeRewind() { tone('triangle', 220, 780, 0.52, 0.22); chord([196, 293.7, 392], 'sine', 0.6, 0.16, 0.08, 900); }
  function playBurst() { noiseBurst(0.30, 1300, 220, 0.26, 1.4); bodyPunch(195, 82, 0.36, 0.34); }
  function playBossStep() { bodyPunch(125, 68, 0.16, 0.22); }
  function playChainHook() { noiseBurst(0.22, 2300, 880, 0.22, 3.2, 0); tone('triangle', 320, 140, 0.20, 0.12, 0.05); }
  function playCurseHex() { chord([185, 220, 261.6], 'sine', 0.72, 0.18, 0, 600); noiseBurst(0.35, 720, 260, 0.12, 1.5, 0.02); }
  function playThrowBlade() { noiseBurst(0.10, 2200, 850, 0.16, 2.5, 0); tone('triangle', 680, 320, 0.08, 0.08); }

  return {
    init, toggleMute, setMuted, isMuted, stopSpeech,
    startAmbient, duckAmbient, stopAmbient,
    playCue, playBossAura, speakBossLine, playBlackoutVictory,
    playSlash, playHit, playSlam, playDash, playBookChime,
    playChargeTick, playGravityLock, playStrugglePulse, playHeroAwaken,
    playTimeFreeze, playTimeRewind, playBurst, playBossStep,
    playChainHook, playCurseHex, playThrowBlade
  };
})();
