// IMCG HSSC-I Class 11 — Clean Pakistani Urdu Speech Engine + Focus Tune, Claps & SFX
(function () {
  let ctx = null;
  let noiseBuffer = null;
  let musicEnabled = true;
  let sfxEnabled = true;
  let musicTimer = null;
  let noteIndex = 0;

  let isSpeaking = false;
  let stopToken = 0;
  let fallbackAudio = null;
  let cachedVoices = [];
  let toastEl = null;

  const MELODY = [
    349.23, 0, 440.00, 523.25, 0, 440.00, 392.00, 0,
    349.23, 0, 523.25, 587.33, 523.25, 0, 440.00, 0,
    392.00, 0, 440.00, 523.25, 0, 440.00, 349.23, 0,
    293.66, 349.23, 392.00, 0, 349.23, 0, 0, 0
  ];
  const BASS = [174.61, 174.61, 220.00, 196.00, 146.83, 146.83, 196.00, 174.61];

  function loadVoices() {
    try {
      if ('speechSynthesis' in window) {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length) cachedVoices = list;
      }
    } catch (e) {}
    return cachedVoices;
  }
  if ('speechSynthesis' in window) {
    loadVoices();
    try { window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
  }

  function pickUrduVoice() {
    const voices = loadVoices();
    const urVoices = voices.filter(v => /^ur([-_]|$)/i.test(v.lang || '') || /urdu/i.test(v.name || ''));
    if (!urVoices.length) return null;
    return (
      urVoices.find(v => /ur[-_]pk/i.test(v.lang) && /uzma|asad|natural|neural|online/i.test(v.name)) ||
      urVoices.find(v => /ur[-_]pk/i.test(v.lang)) ||
      urVoices.find(v => /google/i.test(v.name)) ||
      urVoices[0]
    );
  }

  function pickEnglishVoice() {
    const voices = loadVoices();
    const enVoices = voices.filter(v => /^en([-_]|$)/i.test(v.lang || ''));
    if (!enVoices.length) return null;
    return (
      enVoices.find(v => /en[-_](us|gb)/i.test(v.lang) && /natural|neural|google|aria|guy|libby/i.test(v.name)) ||
      enVoices.find(v => /en[-_]us/i.test(v.lang)) ||
      enVoices[0]
    );
  }

  // Strip emojis & normalize symbols/honorifics so Urdu TTS pronounces every word cleanly
  function cleanForUrduSpeech(input) {
    let t = String(input || '');
    // Remove emojis & pictographs
    try { t = t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ' '); } catch (e) {}
    // Expand Islamic honorific ligatures into full spoken Urdu
    t = t
      .replace(/ﷺ/g, ' صلی اللہ علیہ وآلہ وسلم ')
      .replace(/ؓ/g, ' رضی اللہ عنہ ')
      .replace(/ؒ/g, ' رحمۃ اللہ علیہ ')
      .replace(/ؑ/g, ' علیہ السلام ')
      .replace(/آپ\s*ﷺ/g, ' آپ صلی اللہ علیہ وآلہ وسلم ');
    // Fix common Urdu ligatures that TTS voices stumble on
    t = t
      .replace(/زکوٰۃ/g, 'زکات')
      .replace(/صلوٰۃ/g, 'صلات')
      .replace(/حجۃ/g, 'حجت')
      .replace(/مؤلفۃ/g, 'مؤلفہ')
      .replace(/مؤکدہ/g, 'موکدہ')
      .replace(/ۃ/g, 'ت')
      .replace(/2\.5%/g, ' ڈھائی فیصد ')
      .replace(/%/g, ' فیصد ');
    // Replace common acronyms/English words inside Urdu notes
    t = t
      .replace(/\bWHO\b/g, 'ڈبلیو ایچ او')
      .replace(/\bRICE\b/g, 'رائس اصول')
      .replace(/\bSDG\s*6\b/gi, 'ایس ڈی جی چھ')
      .replace(/\bCO₂\b/g, 'کاربن ڈائی آکسائیڈ');
    // Remove redundant English glosses inside brackets e.g. (Curriculum) when reading Urdu
    t = t.replace(/\(\s*[A-Za-z][A-Za-z0-9\s,&'’\/\-]*\)/g, ' ');
    // Clean punctuation & separators into smooth pauses
    t = t
      .replace(/[|→↔➜•·]/g, ' ، ')
      .replace(/[\/]/g, ' یا ')
      .replace(/[\[\]"“”]/g, ' ')
      .replace(/\s*:\s*/g, ' ، ')
      .replace(/\s+/g, ' ')
      .trim();
    return t;
  }

  function cleanForEnglishSpeech(input) {
    let t = String(input || '');
    try { t = t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ' '); } catch (e) {}
    return t.replace(/[|→↔➜•·]/g, ', ').replace(/\s+/g, ' ').trim();
  }

  function showToast(msg, showStop, autoHideMs) {
    try {
      if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.style.cssText = [
          'position:fixed', 'left:50%', 'bottom:18px', 'transform:translateX(-50%)',
          'z-index:99999', 'display:none', 'align-items:center', 'gap:10px',
          'background:rgba(20,10,48,0.96)', 'color:#fde68a', 'border:1.5px solid #22d3ee',
          'border-radius:999px', 'padding:8px 14px', 'font-size:0.78rem', 'font-weight:800',
          'box-shadow:0 6px 24px rgba(0,0,0,0.55)', 'max-width:92vw', 'text-align:center'
        ].join(';');
        document.body.appendChild(toastEl);
      }
      toastEl.innerHTML = '';
      const span = document.createElement('span');
      span.textContent = msg;
      toastEl.appendChild(span);
      if (showStop) {
        const btn = document.createElement('button');
        btn.textContent = '⏹ Stop';
        btn.style.cssText = 'border:1px solid #fb7185;background:rgba(251,113,133,0.22);color:#fff;border-radius:999px;padding:3px 9px;font-size:0.74rem;font-weight:800;cursor:pointer;';
        btn.onclick = () => window.GameAudio.stopSpeak();
        toastEl.appendChild(btn);
      }
      toastEl.style.display = 'flex';
      if (toastEl._timer) clearTimeout(toastEl._timer);
      if (autoHideMs) {
        toastEl._timer = setTimeout(() => { if (toastEl) toastEl.style.display = 'none'; }, autoHideMs);
      }
    } catch (e) {}
  }

  function hideToast() {
    if (toastEl && toastEl._timer) clearTimeout(toastEl._timer);
    if (toastEl) toastEl.style.display = 'none';
  }

  function splitChunks(text, maxLen) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const limit = maxLen || 150;
    const rawParts = clean.split(/([۔؟!\.\?،\n]+)/);
    const sentences = [];
    for (let i = 0; i < rawParts.length; i += 2) {
      const part = ((rawParts[i] || '') + (rawParts[i + 1] || '')).trim();
      if (part) sentences.push(part);
    }
    const chunks = [];
    let cur = '';
    for (const s of sentences) {
      if ((cur + ' ' + s).trim().length <= limit) {
        cur = (cur + ' ' + s).trim();
      } else {
        if (cur) chunks.push(cur);
        if (s.length <= limit) { cur = s; }
        else {
          cur = '';
          for (const w of s.split(' ')) {
            if ((cur + ' ' + w).trim().length <= limit) cur = (cur + ' ' + w).trim();
            else { if (cur) chunks.push(cur); cur = w; }
          }
        }
      }
    }
    if (cur) chunks.push(cur);
    return chunks;
  }

  function playFallbackOnline(chunks, lang, myToken, idx) {
    if (myToken !== stopToken || idx >= chunks.length) {
      isSpeaking = false;
      hideToast();
      return;
    }
    const url = 'https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=' +
      encodeURIComponent(lang) + '&q=' + encodeURIComponent(chunks[idx]);
    try {
      fallbackAudio = new Audio();
      fallbackAudio.referrerPolicy = 'no-referrer';
      fallbackAudio.src = url;
      fallbackAudio.playbackRate = lang === 'ur' ? 0.92 : 0.96;
      fallbackAudio.onended = () => {
        if (myToken === stopToken) playFallbackOnline(chunks, lang, myToken, idx + 1);
      };
      fallbackAudio.onerror = () => {
        isSpeaking = false;
        showToast('⚠️ Urdu audio blocked/offline', false, 3500);
      };
      showToast(lang === 'ur' ? '🔊 Urdu (Online TTS)' : '🔊 English (Online TTS)', true, 0);
      fallbackAudio.play().catch(() => {
        isSpeaking = false;
        showToast('⚠️ Audio play nahi ho saka', false, 3200);
      });
    } catch (e) {
      isSpeaking = false;
      hideToast();
    }
  }

  function speakNativeChunks(chunks, voice, lang, myToken, idx) {
    if (myToken !== stopToken || idx >= chunks.length) {
      isSpeaking = false;
      hideToast();
      return;
    }
    try {
      const u = new SpeechSynthesisUtterance(chunks[idx]);
      if (voice) u.voice = voice;
      u.lang = (voice && voice.lang) ? voice.lang : lang;
      u.rate = lang.startsWith('ur') ? 0.88 : 0.94;
      u.pitch = 1.0;
      u.onend = () => {
        if (myToken === stopToken) speakNativeChunks(chunks, voice, lang, myToken, idx + 1);
      };
      u.onerror = () => {
        if (myToken === stopToken && lang.startsWith('ur')) {
          playFallbackOnline(chunks, 'ur', myToken, idx);
        } else {
          isSpeaking = false;
          hideToast();
        }
      };
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (lang.startsWith('ur')) playFallbackOnline(chunks, 'ur', myToken, idx);
      else { isSpeaking = false; hideToast(); }
    }
  }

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
    } catch (e) { return null; }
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
      const duck = isSpeaking ? 0.2 : 1.0;
      const note = MELODY[noteIndex % MELODY.length];
      if (note > 0) playTone(note, 0.44, 0.022 * duck, 'sine', 0);
      if (noteIndex % 4 === 0) {
        const bassNote = BASS[Math.floor(noteIndex / 4) % BASS.length];
        playTone(bassNote, 0.82, 0.014 * duck, 'triangle', 0);
      }
      noteIndex++;
    }, 390);
  }

  function stopMusicLoop() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  window.GameAudio = {
    unlock() { ensureContext(); loadVoices(); if (musicEnabled) startMusicLoop(); },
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
    hasRealUrduVoice() { return !!pickUrduVoice(); },
    speak(text) {
      this.stopSpeak();
      const raw = String(text || '').trim();
      if (!raw) return;
      const isUrduText = /[\u0600-\u06FF]/.test(raw);
      const cleaned = isUrduText ? cleanForUrduSpeech(raw) : cleanForEnglishSpeech(raw);
      const chunks = splitChunks(cleaned, 150);
      if (!chunks.length) return;

      const myToken = stopToken;
      isSpeaking = true;

      if (isUrduText) {
        const urVoice = pickUrduVoice();
        if (urVoice) {
          showToast(`🔊 ${urVoice.name.slice(0, 26)}`, true, 0);
          speakNativeChunks(chunks, urVoice, 'ur-PK', myToken, 0);
        } else {
          playFallbackOnline(chunks, 'ur', myToken, 0);
        }
      } else {
        const enVoice = pickEnglishVoice();
        if ('speechSynthesis' in window) {
          showToast(`🔊 ${enVoice ? enVoice.name.slice(0, 24) : 'English'}`, true, 0);
          speakNativeChunks(chunks, enVoice, 'en-US', myToken, 0);
        } else {
          playFallbackOnline(chunks, 'en', myToken, 0);
        }
      }
    },
    stopSpeak() {
      stopToken++;
      isSpeaking = false;
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
      try {
        if (fallbackAudio) { fallbackAudio.pause(); fallbackAudio.src = ''; fallbackAudio = null; }
      } catch (e) {}
      hideToast();
    }
  };
})();
