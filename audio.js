// IMCG HSSC-I Class 11 — Calm Focus Tune, Real Clapping, SFX & Voice
(function () {
  let ctx = null;
  let noiseBuffer = null;
  let musicEnabled = true;
  let sfxEnabled = true;
  let musicTimer = null;
  let noteIndex = 0;

  // Soft, calm F-major melody for relaxed Class 11 study focus
  const MELODY = [
    349.23, 0, 440.00, 523.25, 0, 440.00, 392.00, 0,
    349.23, 0, 523.25, 587.33, 523.25, 0, 440.00, 0,
    392.00, 0, 440.00, 523.25, 0, 440.00, 349.23, 0,
    293.66, 349.23, 392.00, 0, 349.23, 0, 0, 0
  ];

  const BASS = [174.61, 174.61, 220.00, 196.00, 146.83, 146.83, 196.00, 174.61];

  function ensureContext() {
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (!noiseBuffer && ctx) {
        const len = Math.floor(ctx.sampleRate * 0.2);
        noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, duration, volume, type, delay) {
    const c = ensureContext();
    if (!c || !freq) return;
    try {
      const t0 = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(volume || 0.08, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (duration || 0.28));
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + (duration || 0.28) + 0.03);
    } catch (e) {}
  }

  function singleClap(delay, volume) {
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    try {
      const t0 = c.currentTime + (delay || 0);
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1180 + Math.random() * 700, t0);
      filter.Q.setValueAtTime(1.6 + Math.random() * 0.8, t0);
      const gain = c.createGain();
      const vol = volume || (0.1 + Math.random() * 0.06);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09 + Math.random() * 0.04);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(t0);
      src.stop(t0 + 0.14);
    } catch (e) {}
  }

  function playClaps(count, spreadSec, volScale) {
    if (!sfxEnabled) return;
    ensureContext();
    const total = count || 10;
    const spread = spreadSec || 1.0;
    const scale = volScale || 1;
    for (let i = 0; i < total; i++) {
      const base = (i / total) * spread;
      const jitter = (Math.random() - 0.5) * 0.08;
      singleClap(Math.max(0, base + jitter), (0.09 + Math.random() * 0.05) * scale);
    }
  }

  function startMusicLoop() {
    if (musicTimer || !musicEnabled) return;
    musicTimer = setInterval(() => {
      if (!musicEnabled || !ctx || ctx.state !== 'running') return;
      const note = MELODY[noteIndex % MELODY.length];
      if (note > 0) playTone(note, 0.44, 0.022, 'sine', 0);
      if (noteIndex % 4 === 0) {
        const bassNote = BASS[Math.floor(noteIndex / 4) % BASS.length];
        playTone(bassNote, 0.82, 0.014, 'triangle', 0);
      }
      noteIndex++;
    }, 390);
  }

  function stopMusicLoop() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  window.GameAudio = {
    unlock() {
      ensureContext();
      if (musicEnabled) startMusicLoop();
    },
    setMusic(on) {
      musicEnabled = !!on;
      if (musicEnabled) { ensureContext(); startMusicLoop(); }
      else stopMusicLoop();
    },
    setSfx(on) { sfxEnabled = !!on; },
    playTap() { if (sfxEnabled) playTone(660, 0.06, 0.04, 'sine', 0); },
    playCorrect() {
      if (!sfxEnabled) return;
      ensureContext();
      playTone(523.25, 0.14, 0.08, 'triangle', 0.00);
      playTone(659.25, 0.15, 0.08, 'triangle', 0.09);
      playTone(783.99, 0.22, 0.09, 'triangle', 0.18);
      playTone(1046.5, 0.30, 0.07, 'sine', 0.27);
      playClaps(10, 0.9, 0.85);
    },
    playWrong() {
      if (!sfxEnabled) return;
      ensureContext();
      playTone(260, 0.16, 0.055, 'sine', 0.00);
      playTone(210, 0.24, 0.055, 'triangle', 0.14);
    },
    playFanfare() {
      if (!sfxEnabled) return;
      ensureContext();
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.12, 0.24, 0.36, 0.52, 0.64];
      const durs = [0.16, 0.16, 0.16, 0.22, 0.14, 0.55];
      for (let i = 0; i < notes.length; i++) playTone(notes[i], durs[i], 0.1, 'triangle', times[i]);
      playClaps(24, 1.85, 1.0);
    },
    speak(text) {
      try {
        if (!('speechSynthesis' in window) || !text) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = /[\u0600-\u06FF]/.test(text) ? 'ur-PK' : 'en-US';
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    },
    stopSpeak() {
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
    }
  };
})();
