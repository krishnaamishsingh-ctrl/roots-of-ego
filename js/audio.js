/* Roots of Ego — Audio Engine (MP3-First Slots, Clear English Voice, Silence Drop & Cues) */
window.ROE_AUDIO = (() => {
  'use strict';

  const missingClips = new Set();
  let ctx = null;
  let master = null;
  let droneGain = null;
  let droneOscA = null;
  let droneOscB = null;
  let muted = false;
  let bestVoice = null;
  let currentUtterance = null;
  let activeAudioEl = null;
  let timers = [];
  let speechToken = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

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

  function getSettings() {
    return (window.ROE_DATA && window.ROE_DATA.settings) || {
      language: 'en-US',
      useMp3VoiceFirst: true,
      fallbackTtsRate: 0.92,
      fallbackTtsPitch: 0.78,
      blackoutSilenceMs: 550
    };
  }

  function resolveBoss(bossOrId) {
    if (!bossOrId) return null;
    if (typeof bossOrId === 'object') return bossOrId;
    const list = (window.ROE_DATA && window.ROE_DATA.bosses) || [];
    return list.find(b => b.id === bossOrId) || null;
  }

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const list = window.speechSynthesis.getVoices() || [];
      if (!list.length) return;
      const en = list.filter(v => (v.lang || '').toLowerCase().startsWith('en'));
      const pool = en.length ? en : list;
      const score = (v) => {
        const n = (v.name || '').toLowerCase();
        let s = 0;
        if (/daniel|david|mark|george|alex|arthur|oliver|ryan|guy|thomas|james|uk english male|male/.test(n)) s += 10;
        if (/google us english|google uk english male|microsoft david|microsoft mark/.test(n)) s += 6;
        if (/female|samantha|victoria|karen|zira|susan|hazel|moira|tessa|fiona/.test(n)) s -= 10;
        if (v.localService) s += 2;
        return s;
      };
      pool.sort((a, b) => score(b) - score(a));
      bestVoice = pool[0] || null;
    };
    pick();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = pick;
    }
  }

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.78;
        master.connect(ctx.destination);
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    loadVoices();
  }

  function setMuted(flag) {
    muted = !!flag;
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : 0.78, ctx.currentTime, 0.02);
    }
    if (muted) stopSpeech();
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function isMuted() {
    return muted;
  }

  function stopSpeech() {
    speechToken++;
    clearScheduled();
    if (activeAudioEl) {
      try { activeAudioEl.pause(); activeAudioEl.src = ''; } catch (_) {}
      activeAudioEl = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    currentUtterance = null;
  }

  /* Subtle background tension drone so silence drops feel heavy */
  function startAmbient(level = 0.06) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    if (!droneGain) {
      droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.0001, t);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 140;

      droneOscA = ctx.createOscillator();
      droneOscA.type = 'sawtooth';
      droneOscA.frequency.value = 44;

      droneOscB = ctx.createOscillator();
      droneOscB.type = 'triangle';
      droneOscB.frequency.value = 65.4;

      droneOscA.connect(lp);
      droneOscB.connect(lp);
      lp.connect(droneGain);
      droneGain.connect(master);
      droneOscA.start(t);
      droneOscB.start(t);
    }
    droneGain.gain.setTargetAtTime(level, t, 0.35);
  }

  function duckAmbient(holdMs = 1000, restoreLevel = 0.06) {
    if (!ctx || !droneGain) return;
    const t = ctx.currentTime;
    droneGain.gain.cancelScheduledValues(t);
    droneGain.gain.setTargetAtTime(0.0001, t, 0.04);
    if (restoreLevel > 0) {
      schedule(() => {
        if (ctx && droneGain && !muted) {
          droneGain.gain.setTargetAtTime(restoreLevel, ctx.currentTime, 0.45);
        }
      }, holdMs);
    }
  }

  function stopAmbient() {
    if (!ctx || !droneGain) return;
    droneGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
  }

  /* Distinct short tone helpers */
  function noiseBurst(dur, freqStart, freqEnd, gainVal, q = 1.6, startDelay = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + startDelay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freqStart, t);
    bp.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
    bp.Q.value = q;

    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(t);
  }

  function tone(type, f1, f2, dur, gainVal, startDelay = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + startDelay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(g); g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  /* 6 Boss-Specific Pre-Speech Sound Cues */
  function playCue(cueName) {
    if (!ctx || muted) return 0;
    if (cueName === 'laugh_wind') {
      noiseBurst(0.38, 1600, 380, 0.22, 2.0, 0);
      tone('triangle', 260, 175, 0.14, 0.12, 0.08);
      tone('triangle', 235, 160, 0.14, 0.1, 0.24);
      return 380;
    }
    if (cueName === 'chain_anvil') {
      noiseBurst(0.18, 2800, 900, 0.26, 3.2, 0);
      tone('square', 190, 92, 0.34, 0.16, 0.05);
      tone('sine', 74, 34, 0.45, 0.34, 0.05);
      return 420;
    }
    if (cueName === 'distant_bell') {
      tone('sine', 164, 158, 0.95, 0.24, 0);
      tone('triangle', 311, 298, 0.72, 0.09, 0);
      return 480;
    }
    if (cueName === 'clock_freeze') {
      tone('square', 1400, 900, 0.035, 0.14, 0);
      tone('square', 1200, 800, 0.035, 0.14, 0.15);
      tone('sine', 520, 48, 0.34, 0.26, 0.28);
      return 520;
    }
    if (cueName === 'heartbeat_rise') {
      tone('sine', 68, 34, 0.18, 0.42, 0);
      tone('sine', 58, 30, 0.16, 0.3, 0.18);
      tone('sine', 82, 36, 0.22, 0.46, 0.42);
      return 560;
    }
    if (cueName === 'silence_drop_boom') {
      duckAmbient(1200, 0.07);
      tone('sine', 96, 26, 0.85, 0.56, 0.24);
      noiseBurst(0.55, 220, 55, 0.2, 1.4, 0.24);
      return 620;
    }
    return 0;
  }

  /* Subtle dark laugh cadence when laugh.mp3 is not yet uploaded */
  function playSynthLaugh(boss) {
    if (!ctx || muted) return;
    const base = (boss && boss.id === 'vexar') ? 210 : (boss && boss.id === 'vaelkor') ? 82 : 128;
    const steps = (boss && boss.id === 'vexar') ? 4 : 3;
    for (let i = 0; i < steps; i++) {
      const delay = i * 0.24;
      tone('sawtooth', base - i * 8, base * 0.62, 0.16, 0.14, delay);
      noiseBurst(0.14, 480, 190, 0.12, 2.2, delay);
    }
  }

  function tryPlayMp3(url, myToken, onDone, onFail) {
    const settings = getSettings();
    if (!settings.useMp3VoiceFirst || !url || missingClips.has(url)) {
      onFail();
      return;
    }
    try {
      const audio = new Audio();
      let settled = false;
      const failOnce = () => {
        if (settled) return;
        settled = true;
        missingClips.add(url);
        if (activeAudioEl === audio) activeAudioEl = null;
        if (myToken === speechToken) onFail();
      };
      audio.preload = 'auto';
      audio.volume = 1.0;
      audio.onended = () => {
        if (settled) return;
        settled = true;
        if (activeAudioEl === audio) activeAudioEl = null;
        if (myToken === speechToken && onDone) onDone();
      };
      audio.onerror = failOnce;
      audio.src = url;
      activeAudioEl = audio;
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(failOnce);
    } catch (_) {
      missingClips.add(url);
      onFail();
    }
  }

  function speakTts(text, boss, myToken, onDone) {
    if (muted || !text || !('speechSynthesis' in window)) {
      if (onDone) onDone();
      return;
    }
    const settings = getSettings();
    const vp = (boss && boss.voiceProfile) || {};
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = settings.language || 'en-US';
      if (bestVoice) u.voice = bestVoice;
      /* Keep pitch >= 0.62 so Android Chrome voices stay clear and menacing */
      u.pitch = clamp(vp.pitch || settings.fallbackTtsPitch || 0.78, 0.62, 1.12);
      u.rate = clamp(vp.rate || settings.fallbackTtsRate || 0.90, 0.78, 1.12);
      u.volume = 1.0;
      u.onend = () => {
        if (currentUtterance === u) currentUtterance = null;
        if (myToken === speechToken && onDone) onDone();
      };
      u.onerror = () => {
        if (currentUtterance === u) currentUtterance = null;
        if (myToken === speechToken && onDone) onDone();
      };
      currentUtterance = u;
      window.speechSynthesis.speak(u);
    } catch (_) {
      if (onDone) onDone();
    }
  }

  function speakBossLine(bossOrId, lineKey, opts = {}) {
    const boss = resolveBoss(bossOrId);
    if (!boss || !boss.lines || !boss.lines[lineKey]) return;
    const lineObj = boss.lines[lineKey];
    const clipUrl = lineObj.clip ? (boss.audioFolder || '') + lineObj.clip : '';

    if (opts.priority !== false) stopSpeech();
    const myToken = speechToken;
    const cueDelay = opts.skipCue ? 0 : playCue(opts.cue || (boss.voiceProfile && boss.voiceProfile.cue));
    if (opts.onSubtitle) opts.onSubtitle(boss, lineObj.text);

    schedule(() => {
      if (myToken !== speechToken) return;
      duckAmbient(2400, 0.05);
      if (muted) {
        if (opts.onEnd) opts.onEnd();
        return;
      }
      tryPlayMp3(
        clipUrl,
        myToken,
        opts.onEnd,
        () => speakTts(lineObj.text, boss, myToken, opts.onEnd)
      );
    }, cueDelay);
  }

  /* Brutal Black-Screen Victory: silence drop -> line -> eerie laugh */
  function playBlackoutVictory(bossOrId, callbacks = {}) {
    const boss = resolveBoss(bossOrId);
    if (!boss || !boss.lines || !boss.lines.blackoutWin) {
      if (callbacks.onComplete) callbacks.onComplete();
      return;
    }
    const lineObj = boss.lines.blackoutWin;
    const winUrl = lineObj.clip ? (boss.audioFolder || '') + lineObj.clip : '';
    const laughUrl = lineObj.laugh ? (boss.audioFolder || '') + lineObj.laugh : '';
    const silenceMs = getSettings().blackoutSilenceMs || 550;

    stopSpeech();
    duckAmbient(6000, 0.0);
    const myToken = speechToken;

    schedule(() => {
      if (myToken !== speechToken) return;
      startAmbient(0.045);
      if (callbacks.onLine) callbacks.onLine(boss, lineObj.text);

      const afterLine = () => {
        if (myToken !== speechToken) return;
        schedule(() => {
          if (myToken !== speechToken) return;
          if (callbacks.onLaugh) callbacks.onLaugh();
          tryPlayMp3(
            laughUrl,
            myToken,
            () => schedule(() => { if (myToken === speechToken && callbacks.onComplete) callbacks.onComplete(); }, 450),
            () => {
              playSynthLaugh(boss);
              schedule(() => { if (myToken === speechToken && callbacks.onComplete) callbacks.onComplete(); }, 1050);
            }
          );
        }, 280);
      };

      if (muted) {
        schedule(() => { if (myToken === speechToken && callbacks.onComplete) callbacks.onComplete(); }, 1200);
        return;
      }
      tryPlayMp3(winUrl, myToken, afterLine, () => speakTts(lineObj.text, boss, myToken, afterLine));
    }, silenceMs);
  }

  /* Combat SFX */
  function playSlash(type = 1) {
    const d = type === 1 ? 0.19 : type === 2 ? 0.25 : 0.12;
    noiseBurst(d, type === 3 ? 2100 : 1250, type === 1 ? 260 : 520, 0.28, 1.8);
    tone(type === 3 ? 'sine' : 'triangle', type === 3 ? 920 : 410, 105, d, 0.12);
  }

  function playHit(heavy = false, parry = false) {
    tone(parry ? 'square' : 'sawtooth', parry ? 860 : (heavy ? 185 : 260), parry ? 230 : 40, parry ? 0.24 : 0.14, parry ? 0.32 : (heavy ? 0.28 : 0.18));
  }

  function playSlam() { tone('sine', 112, 24, 0.42, 0.5); noiseBurst(0.22, 320, 70, 0.24, 1.2); }
  function playDash() { tone('sine', 520, 150, 0.12, 0.15); }
  function playBookChime() { [440, 554.37, 659.25, 880].forEach((f, i) => tone('triangle', f, f * 1.01, 0.3, 0.14, i * 0.045)); }
  function playChargeTick(lvl) { tone('sine', 280 + lvl * 250, 480 + lvl * 310, 0.11, 0.12); }
  function playGravityLock() { duckAmbient(700, 0.08); tone('sawtooth', 120, 32, 0.72, 0.32); tone('sine', 78, 22, 0.9, 0.48); }
  function playStrugglePulse(progress = 0) { tone('triangle', 95 + progress * 140, 130 + progress * 170, 0.1, 0.14); }
  function playHeroAwaken() {
    duckAmbient(400, 0.09);
    tone('sine', 130, 32, 0.9, 0.55);
    [220, 330, 440, 659].forEach((f, i) => tone('sawtooth', f, f * 1.02, 0.65, 0.08, 0.05 + i * 0.02));
  }

  return {
    init, toggleMute, setMuted, isMuted, stopSpeech,
    startAmbient, duckAmbient, stopAmbient,
    playCue, speakBossLine, playBlackoutVictory,
    playSlash, playHit, playSlam, playDash, playBookChime,
    playChargeTick, playGravityLock, playStrugglePulse, playHeroAwaken
  };
})();
