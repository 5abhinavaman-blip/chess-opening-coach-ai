/* ═══════════════════════════════════════════════════════════════
   CHESS OPENING COACH AI — Frontend Script
   ═══════════════════════════════════════════════════════════════ */

const API_BASE = 'http://localhost:8000/api';

// ── State ──────────────────────────────────────────────────────
let selectedStyle = 'balanced';
let currentMoves  = '';
let currentResult = null;
let compareSet    = [];   // up to 2 opening names
let history       = [];

// ── DOM refs ───────────────────────────────────────────────────
const movesInput    = document.getElementById('movesInput');
const movesCounter  = document.getElementById('movesCounter');
const inputError    = document.getElementById('inputError');
const analyzeBtn    = document.getElementById('analyzeBtn');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingText   = document.getElementById('loadingText');
const resultsArea   = document.getElementById('resultsArea');
const positionDesc  = document.getElementById('positionDesc');
const openingsGrid  = document.getElementById('openingsGrid');
const compareBar    = document.getElementById('compareBar');
const compareNames  = document.getElementById('compareNames');
const runCompareBtn = document.getElementById('runCompareBtn');
const clearCompareBtn = document.getElementById('clearCompareBtn');
const compareResult = document.getElementById('compareResult');
const historyList   = document.getElementById('historyList');
const historyEmpty  = document.getElementById('historyEmpty');
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebar       = document.querySelector('.sidebar');
const clearHistory  = document.getElementById('clearHistory');
const extraSections = document.getElementById('extraSections');

// ── Loading messages ───────────────────────────────────────────
const loadingMessages = [
  'Consulting the grandmasters…',
  'Analyzing pawn structures…',
  'Searching opening theory…',
  'Evaluating tactical motifs…',
  'Calculating positional factors…',
  'Reviewing classical games…',
];

// ─────────────────────────────────────────────────────────────
// STYLE SELECTOR
// ─────────────────────────────────────────────────────────────
document.querySelectorAll('.style-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedStyle = btn.dataset.style;
  });
});

// ─────────────────────────────────────────────────────────────
// QUICK MOVE BUTTONS
// ─────────────────────────────────────────────────────────────
document.querySelectorAll('.quick-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    movesInput.value = btn.dataset.moves;
    updateCounter();
    clearError();
  });
});

// ─────────────────────────────────────────────────────────────
// INPUT COUNTER & VALIDATION
// ─────────────────────────────────────────────────────────────
movesInput.addEventListener('input', () => {
  updateCounter();
  clearError();
});

function updateCounter() {
  const len = movesInput.value.trim().length;
  movesCounter.textContent = len;
  movesCounter.style.color = len > 450 ? 'var(--red-accent)' : 'var(--ivory-dim)';
}

function setError(msg) {
  inputError.textContent = msg;
  movesInput.style.borderColor = 'var(--red-accent)';
}

function clearError() {
  inputError.textContent = '';
  movesInput.style.borderColor = '';
}

// ─────────────────────────────────────────────────────────────
// SIDEBAR TOGGLE
// ─────────────────────────────────────────────────────────────
sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
document.addEventListener('click', e => {
  if (!sidebar.contains(e.target) && e.target !== sidebarToggle) {
    sidebar.classList.remove('open');
  }
});

clearHistory.addEventListener('click', () => {
  history = [];
  renderHistory();
});

// ─────────────────────────────────────────────────────────────
// MODAL HELPERS
// ─────────────────────────────────────────────────────────────
function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow = '';
}
document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.modal));
});
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// ─────────────────────────────────────────────────────────────
// ANALYZE
// ─────────────────────────────────────────────────────────────
analyzeBtn.addEventListener('click', runAnalysis);
movesInput.addEventListener('keydown', e => { if (e.key === 'Enter') runAnalysis(); });

async function runAnalysis() {
  const moves = movesInput.value.trim();
  clearError();

  if (!moves) {
    setError('Please enter at least one move (e.g. e4 or e4 e5 Nf3)');
    movesInput.focus();
    return;
  }

  currentMoves = moves;
  setLoading(true);
  compareSet = [];
  updateCompareBar();
  extraSections.innerHTML = '';
  compareResult.innerHTML = '';

  try {
    const data = await api('/analyze', {
      method: 'POST',
      body: JSON.stringify({ moves, style: selectedStyle })
    });

    currentResult = data.data;
    renderResults(currentResult);
    addToHistory({ moves, style: selectedStyle, summary: currentResult.position_description });

  } catch (err) {
    setError(err.message || 'Analysis failed. Please check your API key and try again.');
    resultsArea.style.display = 'none';
  } finally {
    setLoading(false);
  }
}

// ─────────────────────────────────────────────────────────────
// API HELPER
// ─────────────────────────────────────────────────────────────
async function api(path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.detail || `Request failed (${res.status})`);
  return json;
}

// ─────────────────────────────────────────────────────────────
// LOADING STATE
// ─────────────────────────────────────────────────────────────
let loadingInterval;
function setLoading(on) {
  analyzeBtn.disabled = on;
  if (on) {
    loadingOverlay.classList.add('active');
    resultsArea.style.display = 'none';
    let i = 0;
    loadingText.textContent = loadingMessages[0];
    loadingInterval = setInterval(() => {
      i = (i + 1) % loadingMessages.length;
      loadingText.textContent = loadingMessages[i];
    }, 1800);
  } else {
    loadingOverlay.classList.remove('active');
    clearInterval(loadingInterval);
  }
}

// ─────────────────────────────────────────────────────────────
// RENDER RESULTS
// ─────────────────────────────────────────────────────────────
function renderResults(result) {
  // Position description
  positionDesc.textContent = result.position_description || '';

  // Cards
  openingsGrid.innerHTML = '';
  (result.openings || []).forEach((op, i) => {
    openingsGrid.appendChild(buildOpeningCard(op, i));
  });

  resultsArea.style.display = 'block';
  resultsArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─────────────────────────────────────────────────────────────
// BUILD OPENING CARD
// ─────────────────────────────────────────────────────────────
function buildOpeningCard(op, index) {
  const card = document.createElement('div');
  card.className = 'opening-card';
  card.dataset.name = op.name;

  // Difficulty pips
  const diff = parseInt(op.difficulty) || 5;
  const pips = Array.from({ length: 10 }, (_, i) =>
    `<div class="diff-pip ${i < diff ? 'filled' : ''}"></div>`
  ).join('');

  // Famous players HTML
  const famousHtml = (op.famous_players || []).map(p =>
    `<div class="famous-player">
      <span class="player-name">♟ ${esc(p.name)}</span>
      <span class="player-note">${esc(p.note)}</span>
    </div>`
  ).join('') || '<span class="text-dim">No data available</span>';

  // Traps HTML
  const trapsHtml = (op.traps || []).map(t =>
    `<div class="trap-item">
      <div class="trap-name">⚠ ${esc(t.name)}</div>
      <div class="trap-desc">${esc(t.description)}</div>
    </div>`
  ).join('') || '<span class="text-dim">No traps listed</span>';

  card.innerHTML = `
    <div class="card-header">
      <div class="card-eco">${esc(op.eco_code || 'ECO —')}</div>
      <div class="card-title">${esc(op.name)}</div>
      <div class="diff-meter">
        <span class="diff-label">Difficulty</span>
        <div class="diff-pips">${pips}</div>
        <span class="diff-num">${diff}/10</span>
      </div>
      <div class="card-meta">
        <span class="badge badge-type">${esc(op.opening_type || 'Open')}</span>
        <span class="badge badge-rating">⭐ ${esc(op.rating_range || 'All')}</span>
      </div>
    </div>

    <div class="card-body">
      <div class="why-fits">${esc(op.why_it_fits || '')}</div>

      <div class="accordion">
        ${buildAccordion('♟ Strategic Ideas', op.strategic_ideas)}
        ${buildAccordion('⚔ Typical Plans', op.typical_plans)}
        ${buildAccordion('✚ Strengths', op.strengths)}
        ${buildAccordion('✗ Weaknesses', op.weaknesses)}
        ${buildAccordion('⚠ Common Mistakes', op.common_mistakes)}
        ${buildAccordion('♞ Middle-game Themes', op.middlegame_themes)}
        ${buildAccordion('♛ Endgame Tendencies', op.endgame_tendencies)}
        <div class="accordion-item">
          <button class="accordion-btn">
            <span>★ Famous Players</span>
            <span class="acc-icon">▾</span>
          </button>
          <div class="accordion-content">
            <div class="accordion-content-inner">${famousHtml}</div>
          </div>
        </div>
        <div class="accordion-item">
          <button class="accordion-btn">
            <span>⚠ Common Traps</span>
            <span class="acc-icon">▾</span>
          </button>
          <div class="accordion-content">
            <div class="accordion-content-inner">${trapsHtml}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card-actions">
      <button class="btn-sm btn-gold eli5-btn" data-name="${esc(op.name)}">🧒 ELI5</button>
      <button class="btn-sm btn-gold flashcard-btn" data-name="${esc(op.name)}">📚 Flashcards</button>
      <button class="btn-sm btn-gold training-btn" data-name="${esc(op.name)}">📅 Training Plan</button>
      <button class="btn-sm btn-compare compare-toggle-btn" data-name="${esc(op.name)}">⚔ Compare</button>
    </div>
  `;

  // Accordion logic
  card.querySelectorAll('.accordion-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const content = btn.nextElementSibling;
      const isOpen = content.classList.contains('open');
      // Close all in this card
      card.querySelectorAll('.accordion-content').forEach(c => c.classList.remove('open'));
      card.querySelectorAll('.accordion-btn').forEach(b => b.classList.remove('open'));
      if (!isOpen) {
        content.classList.add('open');
        btn.classList.add('open');
      }
    });
  });

  // ELI5 button
  card.querySelector('.eli5-btn').addEventListener('click', () => fetchELI5(op.name));

  // Flashcard button
  card.querySelector('.flashcard-btn').addEventListener('click', () => fetchFlashcards(op.name));

  // Training Plan button
  card.querySelector('.training-btn').addEventListener('click', () => fetchTrainingPlan(op.name));

  // Compare toggle
  card.querySelector('.compare-toggle-btn').addEventListener('click', (e) => {
    const name = op.name;
    const btn = e.currentTarget;
    if (compareSet.includes(name)) {
      compareSet = compareSet.filter(n => n !== name);
      btn.classList.remove('selected');
    } else if (compareSet.length < 2) {
      compareSet.push(name);
      btn.classList.add('selected');
    } else {
      // Replace second
      const prev = compareSet[1];
      compareSet[1] = name;
      // Deselect old
      document.querySelectorAll('.compare-toggle-btn').forEach(b => {
        if (b.dataset.name === prev) b.classList.remove('selected');
      });
      btn.classList.add('selected');
    }
    updateCompareBar();
  });

  return card;
}

function buildAccordion(label, content) {
  if (!content) return '';
  return `
    <div class="accordion-item">
      <button class="accordion-btn">
        <span>${label}</span>
        <span class="acc-icon">▾</span>
      </button>
      <div class="accordion-content">
        <div class="accordion-content-inner">${esc(content)}</div>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────
// COMPARE
// ─────────────────────────────────────────────────────────────
function updateCompareBar() {
  if (compareSet.length === 0) {
    compareBar.style.display = 'none';
    return;
  }
  compareBar.style.display = 'flex';
  compareNames.textContent = compareSet.join(' vs ');
  runCompareBtn.disabled = compareSet.length < 2;
}

runCompareBtn.addEventListener('click', async () => {
  if (compareSet.length < 2) return;
  setLoadingSection(compareResult, 'Comparing openings…');

  try {
    const data = await api('/compare', {
      method: 'POST',
      body: JSON.stringify({ opening_a: compareSet[0], opening_b: compareSet[1], moves: currentMoves })
    });
    renderCompare(data.data, compareSet[0], compareSet[1]);
  } catch (err) {
    compareResult.innerHTML = `<p style="color:var(--red-accent)">${err.message}</p>`;
  }
});

clearCompareBtn.addEventListener('click', () => {
  compareSet = [];
  document.querySelectorAll('.compare-toggle-btn').forEach(b => b.classList.remove('selected'));
  updateCompareBar();
  compareResult.innerHTML = '';
});

function renderCompare(data, nameA, nameB) {
  const cmp = data.comparison || {};
  const categories = [
    ['aggression',        '🔥 Aggression'],
    ['complexity',        '🧩 Complexity'],
    ['theory_load',       '📚 Theory Load'],
    ['beginner_friendly', '🌱 Beginner Friendly'],
    ['tactical_potential','⚡ Tactical Potential'],
    ['positional_depth',  '🏰 Positional Depth'],
  ];

  const rows = categories.map(([key, label]) => {
    const item = cmp[key] || {};
    const a = item.a || 0, b = item.b || 0;
    return `
      <tr>
        <td>${label}</td>
        <td>
          <div class="score-bar">
            <div class="score-fill" style="width:${a * 8}px"></div>
            <span class="score-num">${a}/10</span>
          </div>
        </td>
        <td>
          <div class="score-bar">
            <div class="score-fill" style="width:${b * 8}px"></div>
            <span class="score-num">${b}/10</span>
          </div>
        </td>
        <td class="text-dim" style="font-size:0.82rem">${esc(item.note || '')}</td>
      </tr>`;
  }).join('');

  compareResult.innerHTML = `
    <div class="compare-table-wrap card-glass" style="padding:20px;margin-bottom:24px">
      <h3>⚔ ${esc(nameA)} vs ${esc(nameB)}</h3>
      <table class="compare-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>${esc(nameA)}</th>
            <th>${esc(nameB)}</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="compare-verdict">${esc(data.verdict || '')} ${esc(data.recommendation || '')}</div>
    </div>`;

  compareResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─────────────────────────────────────────────────────────────
// ELI5
// ─────────────────────────────────────────────────────────────
async function fetchELI5(openingName) {
  const el = document.getElementById('eli5Content');
  el.innerHTML = '<p style="color:var(--gold);text-align:center">Thinking like a 5-year-old… 🤔</p>';
  openModal('eli5Modal');

  try {
    const data = await api('/eli5', {
      method: 'POST',
      body: JSON.stringify({ opening_name: openingName, moves: currentMoves })
    });
    el.innerHTML = `
      <p style="color:var(--ivory-dim);font-size:0.9rem;margin-bottom:12px">
        <strong style="color:var(--gold)">${esc(openingName)}</strong> — explained simply:
      </p>
      <div class="eli5-bubble">${esc(data.data.explanation || 'Could not generate explanation.')}</div>`;
  } catch (err) {
    el.innerHTML = `<p style="color:var(--red-accent)">${err.message}</p>`;
  }
}

// ─────────────────────────────────────────────────────────────
// FLASHCARDS
// ─────────────────────────────────────────────────────────────
async function fetchFlashcards(openingName) {
  const area = document.getElementById('flashcardArea');
  area.innerHTML = '<p style="color:var(--gold);text-align:center">Generating flashcards… 📝</p>';
  openModal('flashcardModal');

  try {
    const data = await api('/flashcards', {
      method: 'POST',
      body: JSON.stringify({ opening_name: openingName, moves: currentMoves })
    });
    const cards = data.data.flashcards || [];
    if (!cards.length) { area.innerHTML = '<p>No flashcards generated.</p>'; return; }

    area.innerHTML = `<div class="flashcard-deck">${cards.map(fc => `
      <div class="flashcard">
        <div class="flashcard-q">${esc(fc.question)}</div>
        <div class="fc-category">${esc(fc.category || '')}</div>
        <div class="flashcard-a">${esc(fc.answer)}</div>
      </div>`).join('')}</div>
    <p style="font-size:0.8rem;color:var(--ivory-dim);text-align:center;margin-top:14px">
      Click a card to reveal the answer
    </p>`;

    area.querySelectorAll('.flashcard').forEach(fc => {
      fc.addEventListener('click', () => {
        fc.querySelector('.flashcard-a').classList.toggle('revealed');
      });
    });
  } catch (err) {
    area.innerHTML = `<p style="color:var(--red-accent)">${err.message}</p>`;
  }
}

// ─────────────────────────────────────────────────────────────
// TRAINING PLAN
// ─────────────────────────────────────────────────────────────
async function fetchTrainingPlan(openingName) {
  const area = document.getElementById('trainingPlanArea');
  area.innerHTML = '<p style="color:var(--gold);text-align:center">Building your training plan… ⚔</p>';
  openModal('trainingModal');

  try {
    const data = await api('/training-plan', {
      method: 'POST',
      body: JSON.stringify({ opening_name: openingName, style: selectedStyle })
    });
    const plan = data.data;
    const days = plan.days || [];

    area.innerHTML = `
      <h3 style="color:var(--ivory);font-size:1rem;margin-bottom:16px">${esc(plan.plan_title || openingName + ' Study Plan')}</h3>
      <div class="training-plan">
        ${days.map(d => `
          <div class="training-day" style="animation-delay:${d.day * 0.05}s">
            <div class="training-day-header">
              <span class="day-num">Day ${d.day}</span>
              <span class="day-title">${esc(d.title || d.focus || '')}</span>
              <span class="day-time">⏱ ${esc(d.time_estimate || '30 min')}</span>
            </div>
            <div class="training-day-body">
              <ul class="day-tasks">
                ${(d.tasks || []).map(t => `<li>${esc(t)}</li>`).join('')}
              </ul>
              ${d.tip ? `<div class="day-tip">${esc(d.tip)}</div>` : ''}
            </div>
          </div>`).join('')}
      </div>`;
  } catch (err) {
    area.innerHTML = `<p style="color:var(--red-accent)">${err.message}</p>`;
  }
}

// ─────────────────────────────────────────────────────────────
// HISTORY
// ─────────────────────────────────────────────────────────────
function addToHistory(item) {
  const id = Date.now().toString();
  history.unshift({ id, ...item, time: new Date().toLocaleTimeString() });
  if (history.length > 20) history.pop();
  renderHistory();
}

function renderHistory() {
  if (!history.length) {
    historyEmpty.style.display = 'block';
    historyList.innerHTML = '';
    return;
  }
  historyEmpty.style.display = 'none';
  historyList.innerHTML = history.map(h => `
    <li class="history-item" data-id="${h.id}">
      <div class="history-moves">${esc(h.moves)}</div>
      <div class="history-style">${styleEmoji(h.style)} ${h.style}</div>
      <div class="history-time">${h.time || ''}</div>
    </li>`).join('');

  historyList.querySelectorAll('.history-item').forEach(li => {
    li.addEventListener('click', () => {
      const item = history.find(h => h.id === li.dataset.id);
      if (item) {
        movesInput.value = item.moves;
        const styleBtn = document.querySelector(`.style-btn[data-style="${item.style}"]`);
        if (styleBtn) {
          document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('active'));
          styleBtn.classList.add('active');
          selectedStyle = item.style;
        }
        sidebar.classList.remove('open');
        runAnalysis();
      }
    });
  });
}

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function styleEmoji(style) {
  return { aggressive: '🔥', balanced: '⚖️', positional: '🏰' }[style] || '♟';
}

function setLoadingSection(el, msg) {
  el.innerHTML = `<p style="color:var(--gold);text-align:center;padding:20px">${msg}</p>`;
}

// ─────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────
movesInput.focus();
