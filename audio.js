/* =========================================================
   Birthday Audio Engine (HTML5 <audio> Piano + Light SFX)
   - Music plays via real pre-rendered WAV in <audio id="bgm-audio">
     for 100% reliability on iOS Safari, Android Chrome & WhatsApp.
   - Lightweight Web Audio SFX with zero ConvolverNode overhead.
   ========================================================= */

(function () {
  "use strict";

  const BGM_SRC = "assets/audio/happy-birthday-piano.wav?v=4";
  let bgm = null;
  let sfxCtx = null;
  let sfxGain = null;
  let isPlaying = false;
  let muted = false;

  function setPlaybackAudioSession() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== "playback") {
        navigator.audioSession.type = "playback";
      }
    } catch (_) {
      // Ignore on browsers without audioSession API
    }
  }

  function getBgm() {
    if (!bgm) {
      bgm = document.getElementById("bgm-audio");
      if (!bgm) {
        bgm = new Audio(BGM_SRC);
        bgm.preload = "auto";
      }
      bgm.loop = true;
      bgm.playsInline = true;
      bgm.volume = muted ? 0 : 0.94;
    }
    return bgm;
  }

  function ensureSfxContext() {
    if (!sfxCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      sfxCtx = new AudioCtx();
      sfxGain = sfxCtx.createGain();
      sfxGain.gain.value = 0.5;
      sfxGain.connect(sfxCtx.destination);
    }
    if (sfxCtx.state === "suspended" || sfxCtx.state === "interrupted") {
      sfxCtx.resume().catch(() => {});
    }
    return sfxCtx;
  }

  function tryPlayBgm() {
    const el = getBgm();
    if (!el || muted) return Promise.resolve(false);
    setPlaybackAudioSession();
    el.muted = false;
    el.volume = 0.94;
    const p = el.play();
    if (p && typeof p.then === "function") {
      return p.then(() => true).catch(() => false);
    }
    return Promise.resolve(!el.paused);
  }

  function unlock() {
    setPlaybackAudioSession();
    ensureSfxContext();
    if (isPlaying && !muted) {
      return tryPlayBgm();
    }
    return Promise.resolve(true);
  }

  function startMusic() {
    isPlaying = true;
    setPlaybackAudioSession();
    ensureSfxContext();
    if (!muted) {
      tryPlayBgm();
    }
  }

  function stopMusic() {
    isPlaying = false;
    const el = getBgm();
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
  }

  function toggleMute() {
    muted = !muted;
    const el = getBgm();
    if (muted) {
      if (el) el.pause();
    } else if (isPlaying) {
      tryPlayBgm();
    }
    return muted;
  }

  function isRunning() {
    const el = getBgm();
    return Boolean(el && !el.paused && !el.ended);
  }

  // ---------- Lightweight Playful SFX ----------
  function playTone(freq, startOffset, dur, type, vol) {
    if (muted) return;
    const ctx = ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol || 0.45, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playPop() {
    if (muted) return;
    const ctx = ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.11);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.65, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  function playJump() {
    if (muted) return;
    const ctx = ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.24);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.45, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  function playBlow() {
    if (muted) return;
    const ctx = ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.24);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.22);
    filter.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.45, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    noise.connect(filter);
    filter.connect(g);
    g.connect(sfxGain);
    noise.start(now);
    noise.stop(now + 0.24);
  }

  function playFanfare() {
    playTone(349.23, 0.0, 0.24, "triangle", 0.36);
    playTone(440.0, 0.1, 0.24, "triangle", 0.36);
    playTone(523.25, 0.2, 0.42, "triangle", 0.42);
  }

  function playClick() {
    playTone(523.25, 0.0, 0.11, "sine", 0.3);
  }

  window.BirthdayAudio = {
    unlock: unlock,
    start: startMusic,
    stop: stopMusic,
    toggleMute: toggleMute,
    isMuted: () => muted,
    isRunning: isRunning,
    playPop: playPop,
    playJump: playJump,
    playBlow: playBlow,
    playFanfare: playFanfare,
    playClick: playClick,
  };
})();
