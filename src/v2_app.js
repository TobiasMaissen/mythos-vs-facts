/* v2_app.js — Galerie, Filter, Vollbild-4-Schritt-Story-Buehne & Navigation
 * 100 % datengetrieben aus window.__EXPERIENCES_V2__ (experiences_v2.json).
 * Keine Textwaende, keine Hartfarben, Schweizer Rechtschreibung (ss), Schriftgroesse >= 12px ueberall.
 */
(function () {
  'use strict';

  var DATA = window.__EXPERIENCES_V2__ || { meta: {}, cards: [] };
  var CARDS = DATA.cards || [];
  var META = DATA.meta || {};
  var STORAGE_KEY = 'musk_faktencheck_v2_progress';

  var stageCleanups = [];
  window.__V2_REGISTER_CLEANUP__ = function (fn) {
    if (typeof fn === 'function') stageCleanups.push(fn);
  };

  function runStageCleanups() {
    while (stageCleanups.length) {
      var fn = stageCleanups.pop();
      try { fn(); } catch (_) {}
    }
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadProgress() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { discovered: [], answers: {} };
      var parsed = JSON.parse(raw);
      return {
        discovered: Array.isArray(parsed.discovered) ? parsed.discovered : [],
        answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {}
      };
    } catch (_) {
      return { discovered: [], answers: {} };
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        discovered: Array.from(state.discovered),
        answers: state.answers
      }));
    } catch (_) {}
  }

  var initial = loadProgress();
  var state = {
    filter: 'all', // 'all' | 'corner' | 'space' | 'industry' | 'geopolitics' | 'wealth'
    searchOpen: false,
    searchQuery: '',
    activeCardId: null,
    step: 1, // 1..4
    visitedSteps: new Set([1]),
    discovered: new Set(initial.discovered),
    answers: initial.answers || {} // cardId -> selectedOptionIndex
  };

  /* Clean inline SVG icons for all 35 chip icon keywords */
  var ICONS = {
    alert: '<path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18.4A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.6L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
    bank: '<path d="M3 10h18M5 10v8m4-8v8m6-8v8m4-8v8M2 20h20M12 3 2 8h20L12 3Z"/>',
    battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M7 11v2m4-2v2"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
    brain: '<path d="M9.5 3a3.5 3.5 0 0 0-3.3 4.6A3.5 3.5 0 0 0 5 14a3.5 3.5 0 0 0 3.5 4H11V3H9.5Zm5 0H13v15h2.5a3.5 3.5 0 0 0 3.5-4 3.5 3.5 0 0 0-1.2-6.4A3.5 3.5 0 0 0 14.5 3Z"/>',
    car: '<path d="M5 17h14M6 17v2m12-2v2M4 12l2-5h12l2 5v5H4v-5Z"/>',
    chart: '<path d="M3 3v18h18M7 15l4-4 3 3 5-7"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>',
    degree: '<path d="M12 3 2 8l10 5 10-5-10-5Zm-6 8v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
    drop: '<path d="M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11Z"/>',
    factory: '<path d="M3 21V9l6 4V9l6 4V4h6v17H3Z"/>',
    fire: '<path d="M12 3c2.5 3.2 5 5.8 5 10a5 5 0 1 1-10 0c0-2.1.8-3.8 2-5.4 0 1.6.9 2.4 1.8 2.4C11.4 7.7 11.4 5.2 12 3Z"/>',
    flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
    flame: '<path d="M12 3c2.5 3.2 5 5.8 5 10a5 5 0 1 1-10 0c0-2.1.8-3.8 2-5.4 0 1.6.9 2.4 1.8 2.4C11.4 7.7 11.4 5.2 12 3Z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>',
    heart: '<path d="M12 20s-7-4.5-9-8.8A5.2 5.2 0 0 1 12 6.5a5.2 5.2 0 0 1 9 4.7C19 15.5 12 20 12 20Z"/>',
    leaf: '<path d="M5 20C5 11 11 5 20 4c-1 9-7 15-15 16Zm0 0 7-7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/>',
    money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    newspaper: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h6M7 16h10"/>',
    oil: '<path d="M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    receipt: '<path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21V3Zm4 5h6m-6 4h6m-6 4h4"/>',
    recycle: '<path d="M7 19H4.8a2 2 0 0 1-1.7-3l2-3.5m11.9 6.5H19.2a2 2 0 0 0 1.7-3l-2-3.5M14 5l-2-3-2 3m-1 14 2-2-2-2m7-2 1 3 3-1"/>',
    rocket: '<path d="M14 4c3 0 6 0 6 0s0 3 0 6c0 2.5-1.5 5-4 7l-4 3-1-4-4-1 3-4c2-2.5 4.5-4 7-4Z"/><circle cx="15" cy="9" r="1.5"/>',
    scale: '<path d="M12 4v16m-7-12h14M5 8l-2 6h4l-2-6Zm14 0-2 6h4l-2-6ZM8 20h8"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6l-8-3Z"/>',
    signal: '<path d="M4.9 19.1A10 10 0 0 1 4.9 4.9m14.2 0a10 10 0 0 1 0 14.2M7.8 16.2a6 6 0 0 1 0-8.4m8.4 0a6 6 0 0 1 0 8.4"/><circle cx="12" cy="12" r="1.5"/>',
    ticket: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Zm9-2v12"/>',
    tree: '<path d="M12 3 6 12h4l-3 6h10l-3-6h4L12 3Zm0 15v3"/>',
    'trending-down': '<path d="M21 17 13.5 9.5 9 14l-6-6m18 9h-6m6 0v-6"/>',
    trophy: '<path d="M8 21h8m-4-4v4M6 4h12v5a6 6 0 1 1-12 0V4ZM6 6H3v2a3 3 0 0 0 3 3m12-5h3v2a3 3 0 0 1-3 3"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 19a5 5 0 0 1 5-4"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-3-3 2.3-2.3Z"/>'
  };

  function iconSvg(key) {
    var path = ICONS[key] || ICONS.bolt;
    return '<svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }

  function sevClass(card) {
    var tag = (card.verdict && card.verdict.tag) || '';
    if (tag === 'Faktenwidrig') return 'sev-myth';
    if (tag === 'Stark verzerrt') return 'sev-distorted';
    if (tag === 'Kontext fehlt') return 'sev-context';
    if (tag === 'Berechtigte Debatte') return 'sev-debate';
    return 'sev-context';
  }

  /* Einmaliger Volltext-Suchindex pro Karte (inkl. visualData, Quiz, Quellen) */
  var SEARCH_INDEX = {};
  function collectStrings(obj, out) {
    if (obj == null) return;
    if (typeof obj === 'string' || typeof obj === 'number') {
      out.push(String(obj));
    } else if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i++) collectStrings(obj[i], out);
    } else if (typeof obj === 'object') {
      for (var k in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, k) && k !== 'url' && k !== 'icon') {
          collectStrings(obj[k], out);
        }
      }
    }
  }
  CARDS.forEach(function (c) {
    var bag = [];
    collectStrings(c, bag);
    SEARCH_INDEX[c.id] = bag.join(' ').toLowerCase();
  });

  function getFilteredCards() {
    var q = state.searchQuery.trim().toLowerCase();
    return CARDS.filter(function (c) {
      if (state.filter === 'corner' && !c.isAroundTheCorner) return false;
      if (state.filter !== 'all' && state.filter !== 'corner' && c.domain !== state.filter) return false;
      if (q) {
        var hay = SEARCH_INDEX[c.id] || '';
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function countCorrectAnswers() {
    var n = 0;
    CARDS.forEach(function (c) {
      if (state.answers[c.id] === c.quiz.correctIndex) n++;
    });
    return n;
  }

  function markDiscovered(cardId) {
    if (!state.discovered.has(cardId)) {
      state.discovered.add(cardId);
      saveProgress();
      updateHeaderProgress();
    }
  }

  function updateHeaderProgress() {
    var ring = document.getElementById('v2-progress-ring');
    var countEl = document.getElementById('v2-progress-count');
    var quizEl = document.getElementById('v2-quiz-score');
    var resetWrap = document.getElementById('v2-reset-wrap');
    var total = CARDS.length || 16;
    var done = state.discovered.size;
    var circ = 2 * Math.PI * 18;
    var offset = circ * (1 - done / total);
    if (ring) ring.setAttribute('stroke-dashoffset', offset.toFixed(1));
    if (countEl) countEl.textContent = done + ' / ' + total;
    var answeredCount = Object.keys(state.answers).length;
    if (quizEl) {
      if (answeredCount > 0) {
        quizEl.textContent = '✓ ' + countCorrectAnswers() + '/' + answeredCount + ' richtig';
        quizEl.classList.remove('hidden');
      } else {
        quizEl.classList.add('hidden');
      }
    }
    if (resetWrap) {
      resetWrap.classList.toggle('hidden', done === 0 && answeredCount === 0);
    }
  }

  /* =========================================================================
   * GALERIE RENDERN (Startseite — null Textwand!)
   * ========================================================================= */
  function renderFilters() {
    var bar = document.getElementById('v2-filter-pills');
    if (!bar) return;

    var pills = [
      { id: 'all', label: 'Alle (' + CARDS.length + ')', corner: false },
      { id: 'corner', label: '✦ Um die Ecke (' + (META.aroundTheCornerCount || 7) + ')', corner: true }
    ].concat((META.categories || []).map(function (cat) {
      return { id: cat.id, label: cat.label, corner: false };
    }));

    bar.innerHTML = pills.map(function (p) {
      var active = state.filter === p.id;
      return '<button type="button" data-filter="' + p.id + '" class="v2-pill ' +
        (p.corner ? 'is-corner ' : '') + (active ? 'is-active' : '') + '">' + esc(p.label) + '</button>';
    }).join('');

    bar.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filter = btn.getAttribute('data-filter');
        renderFilters();
        renderGrid();
      });
    });
  }

  function renderGrid() {
    var grid = document.getElementById('v2-card-grid');
    if (!grid) return;

    var list = getFilteredCards();
    if (!list.length) {
      grid.innerHTML =
        '<div class="col-span-full py-12 text-center space-y-3">' +
          '<div class="text-base font-bold text-[var(--foreground)]">Kein Mythos passt zu dieser Suche.</div>' +
          '<button type="button" id="v2-clear-empty" class="v2-btn-ghost">Filter zurücksetzen</button>' +
        '</div>';
      var clr = grid.querySelector('#v2-clear-empty');
      if (clr) clr.addEventListener('click', function () {
        state.filter = 'all';
        state.searchQuery = '';
        var inp = document.getElementById('v2-search-input');
        if (inp) inp.value = '';
        renderFilters();
        renderGrid();
      });
      return;
    }

    grid.innerHTML = list.map(function (card) {
      var isDone = state.discovered.has(card.id);
      return '<button type="button" data-card-id="' + esc(card.id) + '" class="v2-card ' + sevClass(card) + (isDone ? ' is-discovered' : '') + '">' +
        /* Top row: Verdict pill + optional corner star + discovered check */
        '<div class="flex items-center justify-between gap-2 w-full">' +
          '<div class="flex items-center gap-1.5 min-w-0 flex-wrap">' +
            '<span class="v2-verdict-pill"><span class="v2-verdict-dot"></span>' + esc(card.verdict.tag) + '</span>' +
            (card.isAroundTheCorner ? '<span class="v2-corner-star" title="Um die Ecke gedacht">✦</span>' : '') +
          '</div>' +
          (isDone
            ? '<span class="v2-done-badge" title="Entdeckt" aria-label="Entdeckt">✓</span>'
            : '<span class="text-xs font-bold text-[var(--muted-foreground)] tabular-nums shrink-0">#' + String(card.number).padStart(2, '0') + '</span>') +
        '</div>' +

        /* Middle: Big crisp Myth Quote — ZERO prose paragraphs! */
        '<div class="my-4 text-base sm:text-[17px] font-extrabold leading-snug tracking-tight text-[var(--foreground)]">' +
          esc(card.headlineClaim) +
        '</div>' +

        /* Bottom: Eye-catching Hero Stat + subtle Erleben CTA */
        '<div class="pt-3 border-t border-[var(--border)] w-full flex items-end justify-between gap-2">' +
          '<div class="min-w-0">' +
            '<div class="text-2xl font-extrabold tabular-nums tracking-tight leading-none text-[var(--foreground)]">' + esc(card.heroStat.value) + '</div>' +
            '<div class="text-xs text-[var(--muted-foreground)] mt-1 leading-snug">' + esc(card.heroStat.label) + '</div>' +
          '</div>' +
          '<span class="v2-card-cta shrink-0">Erleben →</span>' +
        '</div>' +
      '</button>';
    }).join('');

    grid.querySelectorAll('[data-card-id]').forEach(function (el) {
      el.addEventListener('click', function () {
        openCard(el.getAttribute('data-card-id'));
      });
    });
  }

  /* =========================================================================
   * VOLLBILD-4-SCHRITT-STORY-BUEHNE
   * ========================================================================= */
  function getActiveCard() {
    return CARDS.find(function (c) { return c.id === state.activeCardId; }) || null;
  }

  function getNextCard(currentCard) {
    var list = getFilteredCards();
    if (!list.length) list = CARDS;
    var idx = list.findIndex(function (c) { return c.id === currentCard.id; });
    if (idx === -1) return CARDS[(currentCard.number) % CARDS.length];
    return list[(idx + 1) % list.length];
  }

  function openCard(cardId) {
    runStageCleanups();
    state.activeCardId = cardId;
    state.step = 1;
    state.visitedSteps = new Set([1]);
    document.body.style.overflow = 'hidden';

    var shell = document.getElementById('v2-stage-shell');
    if (shell) {
      shell.hidden = false;
      shell.classList.remove('hidden');
      shell.style.display = 'flex';
    }
    renderStage();
  }

  function closeStage() {
    runStageCleanups();
    state.activeCardId = null;
    document.body.style.overflow = '';
    var shell = document.getElementById('v2-stage-shell');
    if (shell) {
      shell.classList.add('hidden');
      shell.hidden = true;
      shell.style.display = 'none';
    }
    renderGrid();
    updateHeaderProgress();
  }

  function goToStep(stepNum) {
    var clamped = Math.max(1, Math.min(4, stepNum));
    if (clamped === state.step) return;
    runStageCleanups();
    state.step = clamped;
    state.visitedSteps.add(clamped);
    if (clamped >= 2 && state.activeCardId) {
      markDiscovered(state.activeCardId);
    }
    renderStage();
    var body = document.getElementById('v2-stage-scroll');
    if (body) body.scrollTop = 0;
  }

  function renderStage() {
    var card = getActiveCard();
    if (!card) return;

    // Top bar card counter
    var numEl = document.getElementById('v2-stage-num');
    if (numEl) numEl.textContent = '#' + String(card.number).padStart(2, '0') + ' / ' + CARDS.length;

    // 4-step stepper
    var stepDefs = [
      { n: 1, label: 'Mythos' },
      { n: 2, label: 'Erleben' },
      { n: 3, label: 'Gegenfrage' },
      { n: 4, label: 'Fazit' }
    ];
    var stepperEl = document.getElementById('v2-stepper');
    if (stepperEl) {
      stepperEl.innerHTML = stepDefs.map(function (s) {
        var active = state.step === s.n;
        var visited = state.visitedSteps.has(s.n);
        return '<button type="button" data-step="' + s.n + '" class="v2-step-btn ' +
          (active ? 'is-active' : visited ? 'is-visited' : '') + '" aria-current="' + (active ? 'step' : 'false') + '">' +
          '<span class="v2-step-num">' + s.n + '</span>' +
          '<span class="' + (active ? 'inline' : 'hidden sm:inline') + '">' + esc(s.label) + '</span>' +
        '</button>';
      }).join('');

      stepperEl.querySelectorAll('[data-step]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          goToStep(Number(btn.getAttribute('data-step')));
        });
      });
    }

    // Bottom navigation bar
    var prevBtn = document.getElementById('v2-prev-step');
    var nextBtn = document.getElementById('v2-next-step');
    if (prevBtn) {
      prevBtn.disabled = state.step === 1;
      prevBtn.style.visibility = state.step === 1 ? 'hidden' : 'visible';
    }
    if (nextBtn) {
      var labels = {
        1: 'Live erleben →',
        2: 'Was wäre ohne ihn? →',
        3: 'Kurzes Fazit →',
        4: 'Nächster Mythos →'
      };
      nextBtn.textContent = labels[state.step];
    }

    // Main canvas render
    var canvas = document.getElementById('v2-stage-canvas');
    if (!canvas) return;

    if (state.step === 1) renderStep1(canvas, card);
    else if (state.step === 2) renderStep2(canvas, card);
    else if (state.step === 3) renderStep3(canvas, card);
    else renderStep4(canvas, card);
  }

  /* SCHRITT 1 — «WAS ALLE SAGEN» (Rate-Spiel!) */
  function renderStep1(canvas, card) {
    var chosen = state.answers[card.id];
    var answered = chosen !== undefined;
    var isRight = answered && chosen === card.quiz.correctIndex;
    var letters = ['A', 'B', 'C'];

    canvas.innerHTML =
      '<div class="v2-step-anim my-auto max-w-2xl mx-auto w-full space-y-6">' +
        '<div class="text-center space-y-3">' +
          '<div class="inline-flex items-center gap-2 flex-wrap justify-center">' +
            '<span class="text-xs font-bold px-3 py-1 rounded-full bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)]">#' + String(card.number).padStart(2, '0') + ' · ' + esc(card.categoryShort) + '</span>' +
            (card.isAroundTheCorner ? '<span class="v2-corner-star">✦ Um die Ecke</span>' : '') +
          '</div>' +
          '<div class="text-xs font-extrabold uppercase tracking-widest text-[var(--muted-foreground)]">Was alle sagen</div>' +
          '<h2 class="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-[var(--foreground)]">' + esc(card.headlineClaim) + '</h2>' +
        '</div>' +

        /* Interactive Quiz Card */
        '<div class="p-5 sm:p-6 rounded-2xl bg-[var(--card)] border border-[var(--card-border)] space-y-4">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full v2-box-info">🎯 Rate mal!</span>' +
            '<span class="text-xs text-[var(--muted-foreground)]">Tippe deine Schätzung an</span>' +
          '</div>' +
          '<div class="text-base sm:text-lg font-extrabold leading-snug text-[var(--foreground)]">' + esc(card.quiz.question) + '</div>' +

          '<div class="space-y-2.5">' +
            card.quiz.options.map(function (opt, idx) {
              var cls = '';
              var badge = letters[idx];
              if (answered) {
                if (idx === card.quiz.correctIndex) {
                  cls = 'is-correct';
                  badge = '✓';
                } else if (idx === chosen) {
                  cls = 'is-wrong';
                  badge = '✕';
                } else {
                  cls = 'is-dim';
                }
              }
              return '<button type="button" data-quiz-opt="' + idx + '" class="v2-quiz-opt ' + cls + '" ' + (answered ? 'disabled' : '') + '>' +
                '<span class="v2-quiz-key">' + badge + '</span>' +
                '<span class="leading-snug">' + esc(opt) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +

          (answered
            ? '<div class="p-4 rounded-xl v2-step-anim ' + (isRight ? 'v2-box-success' : 'v2-box-warning') + ' space-y-3">' +
                '<div class="flex items-center gap-2 text-sm font-extrabold text-[var(--foreground)]">' +
                  '<span>' + (isRight ? '🎉 Volltreffer!' : '💡 Überraschend, oder?') + '</span>' +
                '</div>' +
                '<p class="text-sm sm:text-base font-medium leading-snug text-[var(--foreground)]">' + esc(card.quiz.revealPunchline) + '</p>' +
                '<div>' +
                  '<button type="button" id="v2-quiz-go-live" class="v2-btn-primary text-sm">Live erleben →</button>' +
                '</div>' +
              '</div>'
            : '') +
        '</div>' +
      '</div>';

    canvas.querySelectorAll('[data-quiz-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-quiz-opt'));
        state.answers[card.id] = idx;
        markDiscovered(card.id);
        saveProgress();
        renderStep1(canvas, card);
      });
    });

    var goLive = canvas.querySelector('#v2-quiz-go-live');
    if (goLive) goLive.addEventListener('click', function () { goToStep(2); });
  }

  /* SCHRITT 2 — «ERLEBEN & ENTDECKEN» (80 % visuell & interaktiv!) */
  function renderStep2(canvas, card) {
    canvas.innerHTML =
      '<div class="v2-step-anim my-auto max-w-4xl mx-auto w-full space-y-3.5">' +
        '<div class="text-center space-y-1">' +
          '<h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--foreground)]">' + esc(card.stage.title) + '</h2>' +
          '<p class="text-xs sm:text-sm text-[var(--muted-foreground)]">' + esc(card.stage.prompt) + '</p>' +
        '</div>' +

        '<div id="v2-interactive-mount" class="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--card-border)]"></div>' +

        '<div class="px-4 py-3 rounded-xl v2-box-info text-center text-sm font-bold text-[var(--foreground)]">' +
          '💡 ' + esc(card.stage.takeaway) +
        '</div>' +
      '</div>';

    var mount = canvas.querySelector('#v2-interactive-mount');
    var renderer = window.__V2_STAGES__ && window.__V2_STAGES__[card.stage.visualType];
    if (mount && typeof renderer === 'function') {
      renderer(mount, card);
    } else if (mount) {
      mount.innerHTML = '<div class="text-sm text-[var(--muted-foreground)]">Interaktive Bühne wird geladen…</div>';
    }
  }

  /* SCHRITT 3 — «WAS WAERE OHNE IHN?» (Luftig, max. 2 Saetze + 3 Kacheln) */
  function renderStep3(canvas, card) {
    var cf = card.counterfactual;

    canvas.innerHTML =
      '<div class="v2-step-anim my-auto max-w-3xl mx-auto w-full space-y-6">' +
        '<div class="text-center space-y-3">' +
          '<span class="inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full v2-box-info">🤔 Was wäre ohne ihn?</span>' +
          '<h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-[var(--foreground)] max-w-2xl mx-auto">' + esc(cf.question) + '</h2>' +
          '<p class="text-base sm:text-lg text-[var(--muted-foreground)] max-w-xl mx-auto leading-relaxed">' + esc(cf.answer) + '</p>' +
        '</div>' +

        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">' +
          (cf.chips || []).map(function (ch) {
            return '<div class="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--card-border)] flex flex-col justify-between gap-2.5">' +
              '<div class="flex items-center gap-2.5">' +
                '<div class="w-9 h-9 rounded-xl v2-box-info flex items-center justify-center shrink-0">' + iconSvg(ch.icon) + '</div>' +
                '<div class="text-lg font-extrabold tabular-nums leading-tight text-[var(--foreground)]">' + esc(ch.stat) + '</div>' +
              '</div>' +
              '<div class="text-sm text-[var(--muted-foreground)] leading-snug">' + esc(ch.text) + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  /* SCHRITT 4 — «KURZ & EHRLICH» (2 Karten + eingeklappte Quellen + Naechster Mythos) */
  function renderStep4(canvas, card) {
    var v = card.verdict;
    var sources = card.sources || [];
    var nextCard = getNextCard(card);

    canvas.innerHTML =
      '<div class="v2-step-anim my-auto max-w-3xl mx-auto w-full space-y-5">' +
        '<div class="text-center space-y-2 ' + sevClass(card) + '">' +
          '<div><span class="v2-verdict-pill text-sm px-3.5 py-1.5"><span class="v2-verdict-dot"></span>' + esc(v.tag) + '</span></div>' +
          '<h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--foreground)]">Kurz &amp; ehrlich</h2>' +
          '<div class="text-xs sm:text-sm text-[var(--muted-foreground)]">' + esc(card.headlineClaim) + '</div>' +
        '</div>' +

        /* 2 Balanced Short Cards */
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
          '<div class="p-5 rounded-2xl v2-box-success space-y-2">' +
            '<div class="text-xs font-extrabold uppercase tracking-wide text-[var(--foreground)]">✓ Darum stimmt das Narrativ so nicht</div>' +
            '<p class="text-sm sm:text-base leading-relaxed text-[var(--foreground)]">' + esc(v.whyNot) + '</p>' +
          '</div>' +
          '<div class="p-5 rounded-2xl v2-box-warning space-y-2">' +
            '<div class="text-xs font-extrabold uppercase tracking-wide text-[var(--foreground)]">⚖️ Was man fair kritisieren darf</div>' +
            '<p class="text-sm sm:text-base leading-relaxed text-[var(--foreground)]">' + esc(v.fairPoint) + '</p>' +
          '</div>' +
        '</div>' +

        /* Collapsed by Default Primary Sources */
        '<details class="v2-sources">' +
          '<summary>' +
            '<span>📚 Alle ' + sources.length + ' geprüften Primärquellen anzeigen</span>' +
            '<svg class="v2-sources-chevron w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
          '</summary>' +
          '<div class="px-4 pb-4 pt-1 border-t border-[var(--border)] divide-y divide-[var(--border)]">' +
            sources.map(function (s, i) {
              return '<div class="py-2.5 flex flex-col gap-0.5">' +
                '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" class="text-sm font-bold text-[var(--link)] hover:underline break-words">' +
                  (i + 1) + '. ' + esc(s.name) + ' ↗' +
                '</a>' +
                '<div class="text-xs text-[var(--muted-foreground)] leading-snug">' + esc(s.detail) + '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</details>' +

        /* Seamless Next Card Teaser */
        '<div class="pt-1 flex justify-center">' +
          '<button type="button" id="v2-inline-next-card" class="v2-btn-primary w-full sm:w-auto px-6 py-3">' +
            'Nächster Mythos: #' + String(nextCard.number).padStart(2, '0') + ' ' + esc(nextCard.categoryShort) + ' →' +
          '</button>' +
        '</div>' +
      '</div>';

    var nextInline = canvas.querySelector('#v2-inline-next-card');
    if (nextInline) {
      nextInline.addEventListener('click', function () {
        openCard(nextCard.id);
      });
    }
  }

  /* =========================================================================
   * EVENT-BINDINGS (Search, Navigation, Keyboard, Swipe)
   * ========================================================================= */
  function init() {
    renderFilters();
    renderGrid();
    updateHeaderProgress();

    // Dark / Light Theme Toggle (fuer Standalone / GitHub Pages)
    var themeBtn = document.getElementById('v2-theme-toggle');
    var sunIcon = document.getElementById('v2-theme-icon-sun');
    var moonIcon = document.getElementById('v2-theme-icon-moon');
    function syncThemeUI() {
      var isLight = document.documentElement.classList.contains('light');
      if (sunIcon) {
        sunIcon.style.display = isLight ? 'none' : 'block';
      }
      if (moonIcon) {
        moonIcon.style.display = isLight ? 'block' : 'none';
      }
      if (themeBtn) {
        themeBtn.setAttribute('aria-label', isLight ? 'In den Dunkelmodus wechseln' : 'In den Hellmodus wechseln');
        themeBtn.setAttribute('title', isLight ? 'Dunkelmodus aktivieren' : 'Hellmodus aktivieren');
      }
    }
    if (themeBtn) {
      syncThemeUI();
      themeBtn.addEventListener('click', function () {
        var next = document.documentElement.classList.contains('light') ? 'dark' : 'light';
        document.documentElement.classList.remove('dark', 'light');
        document.documentElement.classList.add(next);
        try { window.localStorage.setItem('mythos_vs_facts_theme', next); } catch (_) {}
        syncThemeUI();
        try { window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } })); } catch (_) {}
      });
    }

    // Collapsible Search Toggle
    var searchToggle = document.getElementById('v2-search-toggle');
    var searchWrap = document.getElementById('v2-search-wrap');
    var searchInput = document.getElementById('v2-search-input');
    var searchClear = document.getElementById('v2-search-clear');

    if (searchToggle && searchWrap && searchInput) {
      searchToggle.addEventListener('click', function () {
        state.searchOpen = !state.searchOpen;
        searchWrap.classList.toggle('hidden', !state.searchOpen);
        searchToggle.setAttribute('aria-expanded', String(state.searchOpen));
        if (state.searchOpen) {
          searchInput.focus();
        } else if (state.searchQuery) {
          state.searchQuery = '';
          searchInput.value = '';
          renderGrid();
        }
      });
      searchInput.addEventListener('input', function (e) {
        state.searchQuery = e.target.value;
        renderGrid();
      });
    }
    if (searchClear && searchInput) {
      searchClear.addEventListener('click', function () {
        state.searchQuery = '';
        searchInput.value = '';
        state.searchOpen = false;
        if (searchWrap) searchWrap.classList.add('hidden');
        if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false');
        renderGrid();
      });
    }

    // Reset progress button
    var resetBtn = document.getElementById('v2-reset-progress');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.discovered.clear();
        state.answers = {};
        saveProgress();
        renderGrid();
        updateHeaderProgress();
      });
    }

    // Stage controls
    var backBtn = document.getElementById('v2-stage-back');
    var closeBtn = document.getElementById('v2-stage-close');
    var prevBtn = document.getElementById('v2-prev-step');
    var nextBtn = document.getElementById('v2-next-step');

    if (backBtn) backBtn.addEventListener('click', closeStage);
    if (closeBtn) closeBtn.addEventListener('click', closeStage);
    if (prevBtn) prevBtn.addEventListener('click', function () { goToStep(state.step - 1); });
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (state.step < 4) {
          goToStep(state.step + 1);
        } else {
          var cur = getActiveCard();
          if (cur) openCard(getNextCard(cur).id);
        }
      });
    }

    // Keyboard shortcuts inside story stage (respecting range/text inputs!)
    document.addEventListener('keydown', function (e) {
      if (!state.activeCardId) {
        if (e.key === 'Escape' && state.searchOpen) {
          state.searchOpen = false;
          state.searchQuery = '';
          if (searchInput) searchInput.value = '';
          if (searchWrap) searchWrap.classList.add('hidden');
          renderGrid();
        }
        return;
      }

      var tag = e.target && e.target.tagName;
      var isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        e.preventDefault();
        closeStage();
        return;
      }
      if (isInput) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (state.step < 4) goToStep(state.step + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (state.step > 1) goToStep(state.step - 1);
      } else if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        goToStep(Number(e.key));
      }
    });

    // Touch swipe navigation on story stage (ignoring sliders!)
    var touchStartX = null;
    var touchStartY = null;
    var stageScroll = document.getElementById('v2-stage-scroll');
    if (stageScroll) {
      stageScroll.addEventListener('touchstart', function (e) {
        if (e.target && e.target.tagName === 'INPUT') return;
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      }, { passive: true });

      stageScroll.addEventListener('touchend', function (e) {
        if (touchStartX === null || !state.activeCardId) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        touchStartX = null;
        touchStartY = null;
        if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          if (dx < 0 && state.step < 4) goToStep(state.step + 1);
          else if (dx > 0 && state.step > 1) goToStep(state.step - 1);
        }
      }, { passive: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
