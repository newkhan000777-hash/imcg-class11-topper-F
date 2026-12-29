// IMCG HSSC-I Class 11 — Main App Engine (3D Canvas, Search, 5-Yr Repeated Bank, Mock Exam & Vault)
(function () {
  const DATA = window.HSSC_DATA;
  const AudioFX = window.GameAudio;
  if (!DATA || !Array.isArray(DATA.subjects)) return;

  const STORE_KEY = 'imcg_hssc1_topper_v1';
  const $ = (id) => document.getElementById(id);

  function defaultState() {
    return {
      xp: 0, stars: 0, correct: 0, wrong: 0, playSec: 0, bestStreak: 0,
      mastered: {}, bestSubj: {}, mistakes: [],
      settings: { music: true, sfx: true }
    };
  }
  function loadState() {
    try {
      const r = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      return Object.assign(defaultState(), r || {}, {
        settings: Object.assign({ music: true, sfx: true }, (r && r.settings) || {}),
        mastered: (r && r.mastered) || {},
        bestSubj: (r && r.bestSubj) || {},
        mistakes: Array.isArray(r && r.mistakes) ? r.mistakes : []
      });
    } catch (e) { return defaultState(); }
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function fmtTime(sec) {
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }
  function getRank(xp) {
    if (xp >= 2200) return '👑 Board Distinction!';
    if (xp >= 1200) return '🥇 Merit Scholar';
    if (xp >= 600)  return '🥈 Topper Track';
    if (xp >= 200)  return '🥉 Smart Learner';
    return '✨ Rising Scholar';
  }

  let state = loadState();
  let liveStreak = 0;
  let activeSubj = null;
  let activeSubjTab = 'notes';
  let repFilter = 'all';
  let session = null;
  let examTimer = null;

  // 3D Royal Rose-Gold / Violet / Cyan Neon Background
  const canvas = $('bg3d');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let w = 0, h = 0, gOff = 0;
  const stars = [], sparks = [];

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function initStars() {
    stars.length = 0;
    for (let i = 0; i < 60; i++) {
      stars.push({
        x: (Math.random() - 0.5) * 1600,
        y: (Math.random() - 0.5) * 900,
        z: Math.random() * 900 + 80,
        c: ['#ff5da2', '#22d3ee', '#fcd34d', '#a78bfa'][i % 4]
      });
    }
  }
  function burst(color) {
    const colors = [color || '#fcd34d', '#ff5da2', '#22d3ee', '#34d399', '#ffffff'];
    for (let i = 0; i < 40; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 7;
      sparks.push({
        x: w * 0.5, y: h * 0.36,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2.4,
        r: 2.3 + Math.random() * 3.2, life: 54 + Math.random() * 28,
        c: colors[i % colors.length]
      });
    }
  }
  function animLoop() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const horizon = h * 0.62;
    const grad = ctx.createRadialGradient(w / 2, horizon, 10, w / 2, horizon, w * 0.65);
    grad.addColorStop(0, 'rgba(255,93,162,0.18)');
    grad.addColorStop(0.5, 'rgba(167,139,250,0.10)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (const s of stars) {
      s.z -= 1.8;
      if (s.z <= 20) { s.z = 920; s.x = (Math.random() - 0.5) * 1600; s.y = (Math.random() - 0.5) * 900; }
      const k = 280 / s.z, sx = w / 2 + s.x * k, sy = h * 0.42 + s.y * k;
      if (sx < 0 || sx > w || sy < 0 || sy > h) continue;
      ctx.globalAlpha = Math.min(0.92, 1.1 - s.z / 950);
      ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(sx, sy, Math.max(0.7, (1 - s.z / 950) * 2.5), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(167,139,250,0.18)';
    ctx.lineWidth = 1.1;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath(); ctx.moveTo(w / 2 + i * 28, horizon); ctx.lineTo(w / 2 + i * 150, h); ctx.stroke();
    }
    gOff = (gOff + 0.009) % 1;
    for (let j = 0; j < 10; j++) {
      const t = (j + gOff) / 10, y = horizon + Math.pow(t, 2.15) * (h - horizon);
      ctx.strokeStyle = `rgba(255,93,162,${0.06 + t * 0.24})`;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life--;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life / 58);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(animLoop);
  }
  resize(); initStars();
  window.addEventListener('resize', resize);
  requestAnimationFrame(animLoop);

  function stopExamTimer() { if (examTimer) { clearInterval(examTimer); examTimer = null; } }

  function updateHUD() {
    const t = fmtTime(state.playSec);
    $('statTime').textContent = t; $('sideTime').textContent = t;
    $('statCorrect').textContent = state.correct; $('sideCorrect').textContent = state.correct;
    $('statWrong').textContent = state.wrong; $('sideWrong').textContent = state.wrong;
    $('statStars').textContent = state.stars; $('sideStars').textContent = state.stars;
    $('statXp').textContent = state.xp; $('sideXp').textContent = state.xp;
    $('statStreak').textContent = liveStreak;
    $('rankPill').textContent = getRank(state.xp);
    $('vaultCountHome').textContent = state.mistakes.length;
  }

  function updateControls() {
    $('btnMusic').classList.toggle('active', state.settings.music);
    $('btnSfx').classList.toggle('active', state.settings.sfx);
    AudioFX.setMusic(state.settings.music);
    AudioFX.setSfx(state.settings.sfx);
  }

  function showScreen(id) {
    stopExamTimer();
    ['screenHome', 'screenSubject', 'screenRepeated', 'screenSearch', 'screenQuiz', 'screenResult', 'screenVault'].forEach(s => {
      $(s).classList.toggle('active', s === id);
    });
    $('btnHomeSide').hidden = (id === 'screenHome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function calcMasteryPct() {
    let total = 0, done = 0;
    DATA.subjects.forEach(s => {
      s.notes.forEach((n, i) => { total++; if (state.mastered[s.id + '_' + i]) done++; });
    });
    return total ? Math.round((done / total) * 100) : 0;
  }

  function renderHome() {
    const pct = calcMasteryPct();
    $('homeMasteryText').textContent = pct + '%';
    $('homeMasteryFill').style.width = pct + '%';

    const grid = $('subjectGrid');
    grid.innerHTML = '';
    DATA.subjects.forEach(s => {
      const done = s.notes.filter((n, i) => state.mastered[s.id + '_' + i]).length;
      const best = state.bestSubj[s.id] || 0;
      const card = document.createElement('button');
      card.className = 'subject-card';
      card.style.setProperty('--accent', s.color);
      card.innerHTML = `
        <div class="subj-icon">${s.icon}</div>
        <div class="subj-name">${esc(s.name)}</div>
        <div class="subj-desc ${s.isUrdu ? 'urdu' : ''}">${esc(s.desc)}</div>
        <div class="subj-meta">
          <span>📖 ${done}/${s.notes.length} Notes</span>
          <span>🎯 Best: ${best}%</span>
        </div>
      `;
      card.onclick = () => { AudioFX.unlock(); AudioFX.playTap(); openSubject(s.id, 'notes'); };
      grid.appendChild(card);
    });
    updateHUD();
    showScreen('screenHome');
  }

  function openSubject(id, tab) {
    activeSubj = DATA.subjects.find(s => s.id === id);
    if (!activeSubj) return;
    activeSubjTab = tab || 'notes';
    $('subjHeaderTitle').textContent = `${activeSubj.icon} ${activeSubj.name}`;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.stab === activeSubjTab));
    renderSubjectTab();
    showScreen('screenSubject');
  }

  function renderSubjectTab() {
    const box = $('subjContent');
    const s = activeSubj;
    box.innerHTML = '';
    if (activeSubjTab === 'notes') {
      s.notes.forEach((ch, idx) => {
        const k = s.id + '_' + idx;
        const done = !!state.mastered[k];
        const card = document.createElement('div');
        card.className = 'info-card' + (done ? ' done' : '');
        card.innerHTML = `
          <div class="info-head">
            <div class="info-title ${s.isUrdu ? 'urdu' : ''}">${esc(ch.title)}</div>
            <div style="display:flex;gap:6px;">
              <button class="mini-action" data-say="1">🔊</button>
              <button class="mini-action ${done ? 'ok' : ''}" data-done="1">${done ? '✅ Mastered' : '○ Mark'}</button>
            </div>
          </div>
          <ul class="info-list ${s.isUrdu ? 'urdu' : ''}">${ch.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        `;
        card.querySelector('[data-say="1"]').onclick = () => { AudioFX.unlock(); AudioFX.speak(ch.title + '. ' + ch.points.join(' ')); };
        card.querySelector('[data-done="1"]').onclick = () => {
          AudioFX.playTap();
          state.mastered[k] = !state.mastered[k];
          if (state.mastered[k]) state.xp += 25;
          save(); updateHUD(); renderSubjectTab();
        };
        box.appendChild(card);
      });
    } else if (activeSubjTab === 'repeated') {
      s.repeated.forEach((r, i) => {
        const card = document.createElement('div');
        card.className = 'info-card';
        card.style.borderColor = '#fcd34d';
        card.innerHTML = `
          <div class="info-head">
            <span class="rep-chip">${esc(r.freq)}</span>
            <span class="chip-tag">#${i + 1}</span>
          </div>
          <div class="${s.isUrdu ? 'urdu' : ''}" style="font-weight:800;font-size:1.04rem;color:#fff;">${esc(r.q)}</div>
          <div class="${s.isUrdu ? 'urdu' : ''}" style="color:#fde68a;font-size:0.92rem;">💡 ${esc(r.pts)}</div>
        `;
        box.appendChild(card);
      });
    } else {
      const card = document.createElement('div');
      card.className = 'info-card';
      card.style.textAlign = 'center';
      card.innerHTML = `
        <div style="font-size:2.4rem;">${s.icon}</div>
        <h3 style="color:#fcd34d;">${esc(s.name)} — Board MCQ Quiz</h3>
        <p style="color:#c8c2e8;font-size:0.9rem;">${s.quiz.length} Verified Board-Style MCQs (🔥 Repeated past-paper Qs marked!)</p>
        <div class="hero-actions">
          <button class="btn-primary glow-btn" id="btnStartSubjQ">▶ Start Full Quiz (${s.quiz.length} Qs)</button>
          <button class="btn-gold" id="btnStartSubjRep">🔥 Only Repeated Qs</button>
        </div>
      `;
      card.querySelector('#btnStartSubjQ').onclick = () => startQuiz(`${s.icon} ${s.name}`, s.quiz.map(q => Object.assign({ subj: s.name, subjId: s.id, isUrdu: s.isUrdu }, q)), false);
      card.querySelector('#btnStartSubjRep').onclick = () => {
        const only = s.quiz.filter(q => q.rep);
        startQuiz(`🔥 ${s.name} (Repeated)`, (only.length ? only : s.quiz).map(q => Object.assign({ subj: s.name, subjId: s.id, isUrdu: s.isUrdu }, q)), false);
      };
      box.appendChild(card);
    }
  }

  function renderRepeatedBank() {
    const fRow = $('repFilterRow');
    fRow.innerHTML = '';
    const chips = [{ id: 'all', label: '🔥 All 6 Subjects' }].concat(DATA.subjects.map(s => ({ id: s.id, label: `${s.icon} ${s.name.split(' ')[0]}` })));
    chips.forEach(c => {
      const btn = document.createElement('button');
      btn.className = 'filter-chip' + (repFilter === c.id ? ' active' : '');
      btn.textContent = c.label;
      btn.onclick = () => { AudioFX.playTap(); repFilter = c.id; renderRepeatedBank(); };
      fRow.appendChild(btn);
    });

    const list = $('repeatedList');
    list.innerHTML = '';
    DATA.subjects.filter(s => repFilter === 'all' || s.id === repFilter).forEach(s => {
      s.repeated.forEach(r => {
        const card = document.createElement('div');
        card.className = 'info-card';
        card.style.borderColor = s.color;
        card.innerHTML = `
          <div class="info-head">
            <span class="chip-tag">${s.icon} ${esc(s.name)}</span>
            <span class="rep-chip">${esc(r.freq)}</span>
          </div>
          <div class="${s.isUrdu ? 'urdu' : ''}" style="font-weight:800;font-size:1.05rem;">${esc(r.q)}</div>
          <div class="${s.isUrdu ? 'urdu' : ''}" style="color:#fde68a;font-size:0.9rem;">💡 ${esc(r.pts)}</div>
        `;
        list.appendChild(card);
      });
    });
    showScreen('screenRepeated');
  }

  function playRepeatedQuiz() {
    const pool = [];
    DATA.subjects.filter(s => repFilter === 'all' || s.id === repFilter).forEach(s => {
      s.quiz.filter(q => q.rep).forEach(q => pool.push(Object.assign({ subj: s.name, isUrdu: s.isUrdu }, q)));
    });
    startQuiz('🔥 5-Year Repeated MCQs', shuffle(pool).slice(0, 15), false);
  }

  function runSearch() {
    const q = $('globalSearchInput').value.trim().toLowerCase();
    const res = $('searchResults');
    res.innerHTML = '';
    if (!q) {
      res.innerHTML = '<div class="info-card" style="text-align:center;color:#c8c2e8;">English ya Urdu mein koi bhi topic likhein — saari 6 books aur repeated Qs mein se jawab milega!</div>';
      return;
    }
    const hits = [];
    DATA.subjects.forEach(s => {
      s.notes.forEach(n => n.points.forEach(p => {
        if ((s.name + ' ' + n.title + ' ' + p).toLowerCase().includes(q)) {
          hits.push({ tag: `${s.icon} ${s.name} • Note`, text: p, isUrdu: s.isUrdu });
        }
      }));
      s.repeated.forEach(r => {
        if ((r.q + ' ' + r.pts).toLowerCase().includes(q)) {
          hits.push({ tag: `${s.icon} ${s.name} • 🔥 Repeated`, text: `${r.q} — ${r.pts}`, isUrdu: s.isUrdu });
        }
      });
      s.quiz.forEach(qz => {
        if ((qz.q + ' ' + qz.exp + ' ' + qz.opts[qz.a]).toLowerCase().includes(q)) {
          hits.push({ tag: `${s.icon} ${s.name} • MCQ`, text: `${qz.q} → ✅ ${qz.opts[qz.a]}`, isUrdu: s.isUrdu });
        }
      });
    });
    if (!hits.length) {
      res.innerHTML = `<div class="info-card" style="text-align:center;color:#fcd34d;">"${esc(q)}" ke liye koi result nahi mila.</div>`;
      return;
    }
    hits.slice(0, 35).forEach(h => {
      const c = document.createElement('div');
      c.className = 'info-card';
      c.innerHTML = `<span class="chip-tag">${esc(h.tag)}</span><div class="${h.isUrdu ? 'urdu' : ''}">${esc(h.text)}</div>`;
      res.appendChild(c);
    });
  }

  function addMistake(q) {
    const found = state.mistakes.find(m => m.q === q.q);
    if (found) found.streak = 0;
    else {
      state.mistakes.unshift(Object.assign({}, q, { streak: 0 }));
      if (state.mistakes.length > 60) state.mistakes.pop();
    }
  }
  function hitMistake(qText) {
    const idx = state.mistakes.findIndex(m => m.q === qText);
    if (idx === -1) return;
    state.mistakes[idx].streak = (state.mistakes[idx].streak || 0) + 1;
    if (state.mistakes[idx].streak >= 2) state.mistakes.splice(idx, 1);
  }

  function startQuiz(label, questions, isMock) {
    AudioFX.unlock(); AudioFX.playTap();
    session = {
      label, items: questions, idx: 0, ok: 0, bad: 0, bestStreak: 0, curStreak: 0,
      xpGain: 0, isMock: !!isMock, secLeft: 900, subjId: (questions.length && questions[0].subjId && !isMock) ? questions[0].subjId : null
    };
    $('quizTag').textContent = label;
    $('quizTimer').hidden = !isMock;
    showScreen('screenQuiz');

    if (isMock) {
      examTimer = setInterval(() => {
        session.secLeft--;
        $('quizTimer').textContent = '⏱ ' + fmtTime(Math.max(0, session.secLeft));
        if (session.secLeft <= 0) finishQuiz();
      }, 1000);
    }
    renderQ();
  }

  function renderQ() {
    if (!session || session.idx >= session.items.length) { finishQuiz(); return; }
    const q = session.items[session.idx];
    $('quizCounter').textContent = `${session.idx + 1} / ${session.items.length}`;
    $('quizProgressFill').style.width = Math.round((session.idx / session.items.length) * 100) + '%';
    $('quizSubjBadge').textContent = q.subj || session.label;
    $('quizRepBadge').hidden = !q.rep;
    $('quizText').textContent = q.q;
    $('quizText').className = 'q-text' + (q.isUrdu ? ' urdu' : '');
    $('btnSpeakQ').onclick = () => { AudioFX.unlock(); AudioFX.speak(q.q); };
    $('quizFeedback').hidden = true;

    const box = $('quizOptions');
    box.innerHTML = '';
    let answered = false;
    q.opts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'opt-btn' + (q.isUrdu ? ' is-urdu' : '');
      btn.innerHTML = `<span class="opt-key">${['A','B','C','D'][i] || i+1}</span><span>${esc(opt)}</span>`;
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const right = (i === q.a);
        Array.from(box.children).forEach((b, bi) => {
          b.disabled = true;
          if (bi === q.a) b.classList.add(right ? 'correct' : 'reveal');
        });
        if (!right) btn.classList.add('wrong');
        if (right) {
          session.ok++; session.curStreak++; liveStreak++;
          if (session.curStreak > session.bestStreak) session.bestStreak = session.curStreak;
          if (liveStreak > state.bestStreak) state.bestStreak = liveStreak;
          state.correct++;
          const gain = 30 + Math.min(liveStreak, 5) * 5;
          session.xpGain += gain; state.xp += gain;
          AudioFX.playCorrect(); burst('#34d399');
          hitMistake(q.q);
        } else {
          session.bad++; session.curStreak = 0; liveStreak = 0;
          state.wrong++;
          AudioFX.playWrong();
          addMistake(q);
        }
        save(); updateHUD();

        const fb = $('quizFeedback');
        fb.hidden = false;
        fb.className = 'feedback-box ' + (right ? 'ok' : 'bad');
        fb.innerHTML = `
          <div style="font-weight:900;">${right ? '👏 Excellent! Bilkul Sahi!' : '💡 Seekh lo — Mistake Vault mein save ho gaya!'}</div>
          <div class="${q.isUrdu ? 'urdu' : ''}" style="color:#fcd34d;font-weight:800;">✅ ${esc(q.opts[q.a])}</div>
          <div class="${q.isUrdu ? 'urdu' : ''}">${esc(q.exp || '')}</div>
          <button class="btn-primary glow-btn" id="btnNextQ" style="margin-top:6px;">${session.idx + 1 >= session.items.length ? 'Result Dekhein 🏆' : 'Agla Sawal ➜'}</button>
        `;
        fb.querySelector('#btnNextQ').onclick = () => { AudioFX.playTap(); session.idx++; renderQ(); };
      };
      box.appendChild(btn);
    });
  }

  function finishQuiz() {
    stopExamTimer();
    const total = Math.max(1, session.ok + session.bad);
    const pct = Math.round((session.ok / total) * 100);
    const stars = pct >= 90 ? 3 : (pct >= 65 ? 2 : 1);
    const grade = pct >= 90 ? 'A+ (Distinction!) 🏆' : pct >= 80 ? 'A (Merit) 🌟' : pct >= 70 ? 'B+ (Good) 👍' : 'Keep Practicing 💪';
    state.stars += stars;
    if (session.subjId && !session.isMock) {
      state.bestSubj[session.subjId] = Math.max(state.bestSubj[session.subjId] || 0, pct);
    }
    if (session.isMock) { state.xp += 120; session.xpGain += 120; }
    save(); updateHUD();
    AudioFX.playFanfare(); burst('#fcd34d'); setTimeout(() => burst('#ff5da2'), 380);

    $('resRibbon').textContent = session.isMock ? 'MOCK EXAM COMPLETE!' : 'QUIZ COMPLETE!';
    $('resTitle').textContent = pct >= 80 ? 'Shabash Topper! 🎓' : 'Great Effort! Keep Rising! ✨';
    $('resGrade').textContent = grade;
    $('resStars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    $('resOk').textContent = session.ok;
    $('resBad').textContent = session.bad;
    $('resPct').textContent = pct + '%';
    $('resStreak').textContent = session.bestStreak;
    $('resXp').textContent = '+' + session.xpGain;
    $('resNote').textContent = `Rank: ${getRank(state.xp)} • Mistake Vault: ${state.mistakes.length} weak Qs`;
    showScreen('screenResult');
  }

  function renderVault() {
    const box = $('vaultContainer');
    box.innerHTML = '';
    if (!state.mistakes.length) {
      box.innerHTML = '<div class="info-card" style="text-align:center;border-color:#34d399;padding:24px;"><div style="font-size:2rem;">🌟</div><strong style="color:#34d399;">Koi weak question nahi hai — Shabash!</strong><div style="color:#c8c2e8;font-size:0.88rem;">Ghalat jawab automatically yahan save honge aur 2 dafa sahi karne par clear honge.</div></div>';
    } else {
      const top = document.createElement('div');
      top.className = 'info-card';
      top.style.borderColor = '#fb7185';
      top.innerHTML = `<div class="info-head"><strong>${state.mistakes.length} Weak Questions saved</strong><button class="btn-gold small" id="btnRetryVault">🔁 Practice All</button></div>`;
      top.querySelector('#btnRetryVault').onclick = () => startQuiz('🔁 Mistake Recovery', shuffle(state.mistakes), false);
      box.appendChild(top);
      state.mistakes.slice(0, 30).forEach(m => {
        const c = document.createElement('div');
        c.className = 'info-card';
        c.innerHTML = `
          <div class="info-head"><span class="chip-tag">${esc(m.subj || 'Revision')}</span><span style="font-size:0.74rem;color:#34d399;">Recovery: ${m.streak || 0}/2</span></div>
          <div class="${m.isUrdu ? 'urdu' : ''}" style="font-weight:800;">${esc(m.q)}</div>
          <div class="${m.isUrdu ? 'urdu' : ''}" style="color:#fcd34d;font-size:0.9rem;">✅ ${esc(m.opts[m.a])}</div>
        `;
        box.appendChild(c);
      });
    }
    showScreen('screenVault');
  }

  function startMockExam() {
    const pool = [];
    DATA.subjects.forEach(s => s.quiz.forEach(q => pool.push(Object.assign({ subj: s.name, isUrdu: s.isUrdu }, q))));
    startQuiz('⏱ Section-A Mock Exam', shuffle(pool).slice(0, 20), true);
  }

  // Bind UI Events
  $('btnMusic').onclick = () => { AudioFX.unlock(); state.settings.music = !state.settings.music; save(); updateControls(); AudioFX.playTap(); };
  $('btnSfx').onclick = () => { AudioFX.unlock(); state.settings.sfx = !state.settings.sfx; save(); updateControls(); if (state.settings.sfx) AudioFX.playTap(); };
  $('btnRepeatedSide').onclick = () => { AudioFX.unlock(); AudioFX.playTap(); renderRepeatedBank(); };
  $('btnRepeatedTop').onclick = () => { AudioFX.unlock(); AudioFX.playTap(); renderRepeatedBank(); };
  $('btnPlayRepQuiz').onclick = playRepeatedQuiz;
  $('btnMockExam').onclick = startMockExam;
  $('btnOpenSearch').onclick = () => { AudioFX.unlock(); AudioFX.playTap(); showScreen('screenSearch'); runSearch(); setTimeout(() => $('globalSearchInput').focus(), 60); };
  $('globalSearchInput').oninput = runSearch;
  $('btnVaultSide').onclick = () => { AudioFX.unlock(); AudioFX.playTap(); renderVault(); };
  $('btnOpenVault').onclick = () => { AudioFX.unlock(); AudioFX.playTap(); renderVault(); };
  $('btnHomeSide').onclick = () => { AudioFX.stopSpeak(); AudioFX.playTap(); renderHome(); };
  ['btnBackHome1', 'btnBackHome2', 'btnBackHome3', 'btnBackHome4', 'btnResHome'].forEach(id => {
    $(id).onclick = () => { AudioFX.stopSpeak(); AudioFX.playTap(); renderHome(); };
  });
  $('btnQuitQuiz').onclick = () => { AudioFX.stopSpeak(); AudioFX.playTap(); renderHome(); };
  $('btnResRetry').onclick = () => {
    if (session && session.isMock) startMockExam();
    else if (session) startQuiz(session.label, shuffle(session.items), false);
    else renderHome();
  };
  $('btnResVault').onclick = () => { AudioFX.playTap(); renderVault(); };
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
      AudioFX.playTap();
      activeSubjTab = btn.dataset.stab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderSubjectTab();
    };
  });

  setInterval(() => {
    if (document.hidden) return;
    state.playSec++;
    if (state.playSec % 5 === 0) save();
    updateHUD();
  }, 1000);

  document.addEventListener('pointerdown', () => AudioFX.unlock(), { once: true });
  updateControls();
  renderHome();
})();
