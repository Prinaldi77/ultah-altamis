/* =========================================================
   Warm Acoustic Piano Happy Birthday Engine + Playful SFX
   Expressive F-Major Waltz Arrangement with Stereo Room Reverb
   Built with Web Audio API (zero external audio dependencies)
   ========================================================= */

(function () {
  "use strict";

  const N = {
    F2: 87.31,
    G2: 98.0,
    A2: 110.0,
    Bb2: 116.54,
    C3: 130.81,
    D3: 146.83,
    Eb3: 155.56,
    E3: 164.81,
    F3: 174.61,
    G3: 196.0,
    A3: 220.0,
    Bb3: 233.08,
    B3: 246.94,
    C4: 261.63,
    D4: 293.66,
    Eb4: 311.13,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    Bb4: 466.16,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
  };

  // Gentle waltz tempo with organic rubato mapping (time in seconds)
  // Using a warm piecewise tempo feel so phrases breathe like real hands
  const BASE_BEAT = 0.54; // ~111 BPM cozy piano waltz

  function rubatoTime(beat) {
    let t = beat * BASE_BEAT;
    // Slight natural breath after Phrase 1 (beat 5.8) and Phrase 2 (beat 11.8)
    if (beat >= 5.5) t += 0.14;
    if (beat >= 11.5) t += 0.18;
    // Gentle swell & pull-back leading into the high C5 peak
    if (beat >= 12.8 && beat < 14.0) t += (beat - 12.8) * 0.08;
    if (beat >= 14.0) t += 0.096;
    // Expressive breath on the held D4 ("Altamis")
    if (beat >= 17.5) t += 0.22;
    // Warm ritardando on the final cadence (G4 -> F4)
    if (beat >= 21.0) t += (beat - 21.0) * 0.085;
    return t;
  }

  // Expressive Happy Birthday in F Major (warm mid-register C4–C5)
  // [beat, freq, durationBeats, velocity]
  const RIGHT_HAND = [
    // Phrase 1: "Happy Birthday to you" (C4 - C4 - D4 - C4 - F4 - E4)
    [0.0, N.C4, 0.72, 0.68],
    [0.72, N.C4, 0.28, 0.62],
    [1.0, N.D4, 0.96, 0.76],
    [2.0, N.C4, 0.96, 0.72],
    [3.0, N.F4, 0.98, 0.84],
    [3.0, N.A3, 0.96, 0.42], // warm harmony 6th
    [4.0, N.E4, 1.85, 0.76],
    [4.0, N.G3, 1.75, 0.36],

    // Phrase 2: "Happy Birthday to you" (C4 - C4 - D4 - C4 - G4 - F4)
    [6.0, N.C4, 0.72, 0.68],
    [6.72, N.C4, 0.28, 0.64],
    [7.0, N.D4, 0.96, 0.78],
    [8.0, N.C4, 0.96, 0.74],
    [9.0, N.G4, 0.98, 0.86],
    [9.0, N.Bb3, 0.95, 0.42],
    [10.0, N.F4, 1.85, 0.8],
    [10.0, N.A3, 1.75, 0.4],

    // Phrase 3: "Happy Birthday dear Altamis" (C4 - C4 - C5 - A4 - F4 - E4 - D4)
    [12.0, N.C4, 0.72, 0.72],
    [12.72, N.C4, 0.28, 0.68],
    [13.0, N.C5, 1.02, 0.94],
    [13.0, N.E4, 0.95, 0.4],
    [14.0, N.A4, 0.96, 0.84],
    [14.0, N.F4, 0.92, 0.38],
    [15.0, N.F4, 0.96, 0.78],
    [16.0, N.E4, 0.96, 0.75],
    [16.0, N.G4, 0.92, 0.34],
    [17.0, N.D4, 1.9, 0.78],
    [17.0, N.F3, 1.8, 0.38],

    // Phrase 4: "Happy Birthday to you" (Bb4 - Bb4 - A4 - F4 - G4 - F4)
    [19.0, N.Bb4, 0.72, 0.86],
    [19.72, N.Bb4, 0.28, 0.74],
    [20.0, N.A4, 0.96, 0.82],
    [20.0, N.C4, 0.92, 0.38],
    [21.0, N.F4, 0.98, 0.78],
    [21.0, N.A3, 0.94, 0.4],
    [22.0, N.G4, 1.05, 0.82],
    [22.0, N.Bb3, 0.98, 0.42],
    [23.0, N.F4, 3.0, 0.86],
    [23.0, N.A3, 2.9, 0.46],
    [23.0, N.C4, 2.9, 0.4],
  ];

  // Flowing left-hand waltz / broken-chord accompaniment
  // [beat, freq, durationBeats, velocity]
  const LEFT_HAND = [
    // Bar 1 (Fmaj7): beats 1-2-3
    [1.0, N.F2, 2.8, 0.48],
    [1.55, N.C3, 2.2, 0.34],
    [2.05, N.A3, 1.8, 0.36],
    [2.55, N.E4, 1.2, 0.24],

    // Bar 2 (C9/E)
    [4.0, N.E3, 2.6, 0.46],
    [4.55, N.Bb3, 2.0, 0.34],
    [5.05, N.C4, 1.4, 0.32],

    // Bar 3 (C7)
    [7.0, N.C3, 2.6, 0.46],
    [7.55, N.G3, 2.0, 0.34],
    [8.05, N.Bb3, 1.6, 0.34],
    [8.55, N.E4, 1.0, 0.24],

    // Bar 4 (Fadd9)
    [10.0, N.F2, 2.8, 0.5],
    [10.55, N.C3, 2.2, 0.35],
    [11.05, N.G3, 1.7, 0.34],
    [11.45, N.A3, 1.3, 0.3],

    // Bar 5 (F7 leading to Bbmaj7)
    [13.0, N.F2, 2.8, 0.52],
    [13.5, N.C3, 2.2, 0.36],
    [14.0, N.Eb3, 1.8, 0.34],
    [14.55, N.A3, 1.2, 0.32],

    // Bar 6 (Bbmaj7)
    [16.0, N.Bb2, 2.8, 0.5],
    [16.55, N.F3, 2.2, 0.36],
    [17.05, N.A3, 1.8, 0.36],
    [17.55, N.D4, 1.2, 0.28],

    // Bar 7 (F/C -> C7sus4 -> C7)
    [19.0, N.Bb2, 1.9, 0.44],
    [19.55, N.F3, 1.3, 0.32],
    [20.0, N.A3, 0.9, 0.3],

    [21.0, N.C3, 1.05, 0.46],
    [21.48, N.F3, 0.75, 0.32],

    [22.0, N.C3, 1.05, 0.46],
    [22.45, N.G3, 0.85, 0.34],
    [22.75, N.Bb3, 0.65, 0.3],

    // Final dreamy rolled Fadd9 arpeggio
    [23.0, N.F2, 3.6, 0.52],
    [23.16, N.C3, 3.4, 0.4],
    [23.32, N.G3, 3.2, 0.36],
    [23.48, N.A3, 3.0, 0.38],
    [23.66, N.C4, 2.8, 0.34],
    [23.86, N.F4, 2.6, 0.32],
  ];

  const SONG_END_BEAT = 27.2;

  let ctx = null;
  let masterGain = null;
  let musicDry = null;
  let musicWet = null;
  let sfxGain = null;
  let hammerBuffer = null;
  let loopTimer = null;
  let isPlaying = false;
  let muted = false;
  let unlockedOnce = false;

  // Allow Web Audio to play even with iPhone silent switch on (iOS 17+)
  function setPlaybackAudioSession() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== "playback") {
        navigator.audioSession.type = "playback";
      }
    } catch (_) {
      // Ignore on browsers without audioSession API
    }
  }

  // Generate a warm stereo room impulse response (1.1s for snappy mobile init)
  function createWarmRoomImpulse(audioCtx, durationSec = 1.1) {
    const rate = audioCtx.sampleRate;
    const len = Math.floor(rate * durationSec);
    const impulse = audioCtx.createBuffer(2, len, rate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 3.1) * (1 - Math.exp(-i / (rate * 0.012)));
        const white = Math.random() * 2 - 1;
        // One-pole lowpass so the room sounds wooden & cozy, not metallic
        lp += 0.22 * (white - lp);
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  // Tiny soft felt-hammer transient buffer
  function createHammerBuffer(audioCtx) {
    const len = Math.floor(audioCtx.sampleRate * 0.018);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    return buf;
  }

  function ensureContext() {
    setPlaybackAudioSession();

    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      // Master compressor tuned so piano is clear & audible on phone speakers
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 14;
      comp.ratio.value = 4;
      comp.attack.value = 0.008;
      comp.release.value = 0.18;
      comp.connect(ctx.destination);

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 1.0;
      masterGain.connect(comp);

      // Dry path (warm direct piano boosted for phone speakers)
      musicDry = ctx.createGain();
      musicDry.gain.value = 0.88;
      musicDry.connect(masterGain);

      // Wet path (stereo warm-room reverb)
      const reverb = ctx.createConvolver();
      reverb.buffer = createWarmRoomImpulse(ctx, 1.1);
      musicWet = ctx.createGain();
      musicWet.gain.value = 0.28;
      reverb.connect(musicWet);
      musicWet.connect(masterGain);

      // Music bus feeding both dry & reverb
      const busFilter = ctx.createBiquadFilter();
      busFilter.type = "lowpass";
      busFilter.frequency.value = 3400;
      busFilter.Q.value = 0.5;
      busFilter.connect(musicDry);
      busFilter.connect(reverb);

      ensureContext._musicBus = busFilter;
      hammerBuffer = createHammerBuffer(ctx);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.62;
      sfxGain.connect(masterGain);
    }

    return ctx;
  }

  // Synchronous unlock inside a user gesture (required by iOS Safari & mobile WebViews)
  function unlock() {
    const audioCtx = ensureContext();
    if (!audioCtx) return Promise.resolve(false);

    setPlaybackAudioSession();

    if (!unlockedOnce) {
      try {
        const silent = audioCtx.createBuffer(1, 1, 22050);
        const src = audioCtx.createBufferSource();
        src.buffer = silent;
        src.connect(audioCtx.destination);
        src.start(0);
        unlockedOnce = true;
      } catch (_) {
        // Ignore silent-buffer unlock errors
      }
    }

    const startIfReady = () => {
      if (isPlaying && !muted && !loopTimer && audioCtx.state === "running") {
        scheduleSongCycle();
      }
      return audioCtx.state === "running";
    };

    if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
      return audioCtx.resume().then(startIfReady).catch(() => false);
    }
    return Promise.resolve(startIfReady());
  }

  // Expressive acoustic-style piano voice
  function playPianoNote(freq, startTime, durationSec, velocity, destination) {
    if (!ctx || !freq) return;

    const dest = destination || ensureContext._musicBus;
    const isLow = freq < 200;
    const tail = Math.min(1.4, Math.max(0.75, durationSec * 0.72));
    const stopAt = startTime + durationSec + tail + 0.08;

    // Velocity-sensitive low-pass filter sweep
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    const openFreq = Math.min(freq * (3.2 + velocity * 3.8), 4600);
    const closeFreq = Math.max(freq * 1.45, 380);
    filter.frequency.setValueAtTime(openFreq, startTime);
    filter.frequency.exponentialRampToValueAtTime(closeFreq, startTime + durationSec + tail * 0.7);
    filter.Q.value = 0.45;

    // Main amplitude envelope with sustain-pedal-like release
    const env = ctx.createGain();
    const peak = Math.max(0.02, velocity * (isLow ? 0.62 : 0.74));
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 0.011);
    env.gain.exponentialRampToValueAtTime(peak * 0.48, startTime + 0.24);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + tail);

    // Dual slightly detuned fundamental sines (organic piano string chorus)
    const oscA = ctx.createOscillator();
    oscA.type = "sine";
    oscA.frequency.setValueAtTime(freq, startTime);
    oscA.detune.setValueAtTime(-1.4, startTime);

    const oscB = ctx.createOscillator();
    oscB.type = "sine";
    oscB.frequency.setValueAtTime(freq, startTime);
    oscB.detune.setValueAtTime(1.4, startTime);

    const fundGain = ctx.createGain();
    fundGain.gain.value = 0.78;

    // 2nd harmonic (triangle) — decays faster than fundamental
    const h2 = ctx.createOscillator();
    h2.type = "triangle";
    h2.frequency.setValueAtTime(freq * 2, startTime);
    const h2Gain = ctx.createGain();
    const h2Peak = 0.17 * velocity;
    h2Gain.gain.setValueAtTime(h2Peak, startTime);
    h2Gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec * 0.85 + 0.22);

    // 3rd harmonic (sine) — gentle wooden shimmer, short decay
    const h3 = ctx.createOscillator();
    h3.type = "sine";
    h3.frequency.setValueAtTime(freq * 3, startTime);
    const h3Gain = ctx.createGain();
    const h3Peak = 0.055 * velocity;
    h3Gain.gain.setValueAtTime(h3Peak, startTime);
    h3Gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(0.45, durationSec * 0.55));

    // Soft felt-hammer transient click
    if (hammerBuffer && destination !== sfxGain) {
      const hit = ctx.createBufferSource();
      hit.buffer = hammerBuffer;
      const hitFilter = ctx.createBiquadFilter();
      hitFilter.type = "lowpass";
      hitFilter.frequency.value = Math.min(1800, 650 + velocity * 1100);
      const hitGain = ctx.createGain();
      hitGain.gain.value = 0.032 * velocity;
      hit.connect(hitFilter);
      hitFilter.connect(hitGain);
      hitGain.connect(env);
      hit.start(startTime);
    }

    oscA.connect(fundGain);
    oscB.connect(fundGain);
    fundGain.connect(filter);
    h2.connect(h2Gain);
    h2Gain.connect(filter);
    h3.connect(h3Gain);
    h3Gain.connect(filter);
    filter.connect(env);
    env.connect(dest);

    oscA.start(startTime);
    oscB.start(startTime);
    h2.start(startTime);
    h3.start(startTime);
    oscA.stop(stopAt);
    oscB.stop(stopAt);
    h2.stop(stopAt);
    h3.stop(stopAt);
  }

  function scheduleSongCycle() {
    if (!isPlaying || muted || !ctx || ctx.state !== "running") return;

    const baseTime = ctx.currentTime + 0.08;
    const jitter = () => (Math.random() - 0.5) * 0.012; // ±6ms natural human feel

    RIGHT_HAND.forEach(([beat, freq, durBeats, vel]) => {
      const t = baseTime + rubatoTime(beat) + jitter();
      const dur = Math.max(0.14, rubatoTime(beat + durBeats) - rubatoTime(beat));
      playPianoNote(freq, Math.max(ctx.currentTime, t), dur, vel, ensureContext._musicBus);
    });

    LEFT_HAND.forEach(([beat, freq, durBeats, vel]) => {
      const t = baseTime + rubatoTime(beat) + jitter();
      const dur = Math.max(0.2, rubatoTime(beat + durBeats) - rubatoTime(beat));
      playPianoNote(freq, Math.max(ctx.currentTime, t), dur, vel, ensureContext._musicBus);
    });

    const cycleMs = (rubatoTime(SONG_END_BEAT) + 0.9) * 1000;
    loopTimer = window.setTimeout(() => {
      loopTimer = null;
      scheduleSongCycle();
    }, cycleMs);
  }

  function startMusic() {
    isPlaying = true;
    unlock();
  }

  function stopMusic() {
    isPlaying = false;
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
  }

  function toggleMute() {
    ensureContext();
    muted = !muted;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 1.0, ctx.currentTime, 0.03);
    }

    if (muted) {
      if (loopTimer) {
        clearTimeout(loopTimer);
        loopTimer = null;
      }
    } else if (isPlaying) {
      if (loopTimer) {
        clearTimeout(loopTimer);
        loopTimer = null;
      }
      unlock();
    }
    return muted;
  }

  // ---------- Playful Sound Effects ----------
  function playPop() {
    if (muted) return;
    ensureContext();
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
    ensureContext();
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
    ensureContext();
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
    if (muted) return;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [
      [0.0, N.F4, 0.28],
      [0.11, N.A4, 0.28],
      [0.22, N.C5, 0.52],
    ].forEach(([offset, freq, dur]) => {
      playPianoNote(freq, now + offset, dur, 0.72, sfxGain);
    });
  }

  function playClick() {
    if (muted) return;
    ensureContext();
    if (!ctx) return;
    playPianoNote(N.C5, ctx.currentTime, 0.14, 0.42, sfxGain);
  }

  window.BirthdayAudio = {
    unlock: unlock,
    start: startMusic,
    stop: stopMusic,
    toggleMute: toggleMute,
    isMuted: () => muted,
    isRunning: () => Boolean(ctx && ctx.state === "running"),
    playPop: playPop,
    playJump: playJump,
    playBlow: playBlow,
    playFanfare: playFanfare,
    playClick: playClick,
  };
})();
