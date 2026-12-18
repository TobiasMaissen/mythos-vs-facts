/* src/app.js — Redaktionelle Fakten-Übersicht (Filter, Suche, Kompakt-/Faktenansicht, Quellen, Dark/Light-Toggle)
 * 100 % datengetrieben aus window.__MYTHOS_FACTS__ (data/facts.json).
 */
(function () {
  'use strict';

  var DATA = window.__MYTHOS_FACTS__ || { meta: {}, categories: [], verdicts: [], items: [] };
  var CATEGORIES = DATA.categories || [];
  var VERDICTS = DATA.verdicts || [];
  var ITEMS = DATA.items || [];

  var VERDICT_MAP = {};
  VERDICTS.forEach(function (v) { VERDICT_MAP[v.id] = v; });

  var state = {
    category: 'all',
    verdict: null,
    query: '',
    mode: 'full', // 'full' | 'compact'
    expandedCompact: {},
    expandedSources: {}
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getDomain(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch (_) {
      return url;
    }
  }

  function buildSearchBlob(item) {
    var parts = [
      String(item.number),
      item.category,
      item.claim,
      item.summary,
      item.fairPoint,
      (VERDICT_MAP[item.verdictId] && VERDICT_MAP[item.verdictId].label) || ''
    ];
    (item.facts || []).forEach(function (f) {
      parts.push(f.stat, f.text, f.sourceLabel);
    });
    (item.sources || []).forEach(function (s) {
      parts.push(s.name, s.detail, getDomain(s.url));
    });
    return parts.join(' ').toLowerCase();
  }

  var SEARCH_INDEX = {};
  ITEMS.forEach(function (item) {
    SEARCH_INDEX[item.id] = buildSearchBlob(item);
  });

  function getFilteredItems() {
    var q = state.query.trim().toLowerCase();
    return ITEMS.filter(function (item) {
      if (state.category !== 'all' && item.domain !== state.category) return false;
      if (state.verdict && item.verdictId !== state.verdict) return false;
      if (q && SEARCH_INDEX[item.id].indexOf(q) === -1) return false;
      return true;
    });
  }

  function renderVerdictBar() {
    var el = document.getElementById('verdictBar');
    if (!el) return;
    var counts = {};
    ITEMS.forEach(function (it) {
      counts[it.verdictId] = (counts[it.verdictId] || 0) + 1;
    });

    el.innerHTML = VERDICTS.map(function (v) {
      var selected = state.verdict === v.id;
      var dimmed = state.verdict && !selected;
      return (
        '<button type="button" data-verdict="' + esc(v.id) + '" ' +
        'class="verdict-chip inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium cursor-pointer ' +
        esc(v.badgeClass) + (selected ? ' is-selected' : '') + (dimmed ? ' is-dimmed' : '') + '" ' +
        'aria-pressed="' + (selected ? 'true' : 'false') + '">' +
          '<span class="w-1.5 h-1.5 rounded-full ' + esc(v.dotClass) + '"></span>' +
          '<span>' + esc(v.label) + '</span>' +
          '<span class="tabular-nums opacity-75">(' + (counts[v.id] || 0) + ')</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderCategoryBar() {
    var el = document.getElementById('categoryBar');
    if (!el) return;
    el.innerHTML = CATEGORIES.map(function (cat) {
      var active = state.category === cat.id;
      var count = cat.id === 'all'
        ? ITEMS.length
        : ITEMS.filter(function (i) { return i.domain === cat.id; }).length;
      return (
        '<button type="button" data-cat="' + esc(cat.id) + '" ' +
        'class="filter-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer' +
        (active ? ' is-active' : '') + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
          '<span>' + esc(cat.label) + '</span>' +
          '<span class="tabular-nums opacity-75">' + count + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderModeButtons() {
    var btnFull = document.getElementById('modeFull');
    var btnCompact = document.getElementById('modeCompact');
    if (!btnFull || !btnCompact) return;

    if (state.mode === 'full') {
      btnFull.className = 'px-2.5 py-1 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold transition-colors cursor-pointer';
      btnCompact.className = 'px-2.5 py-1 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer';
    } else {
      btnFull.className = 'px-2.5 py-1 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer';
      btnCompact.className = 'px-2.5 py-1 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold transition-colors cursor-pointer';
    }
  }

  function externalIcon(cls) {
    return '<svg viewBox="0 0 24 24" class="' + (cls || 'w-3 h-3 shrink-0') + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';
  }

  function renderEntry(item) {
    var v = VERDICT_MAP[item.verdictId];
    var numStr = (item.number < 10 ? '0' : '') + item.number;
    var isBodyVisible = state.mode === 'full' || !!state.expandedCompact[item.id];
    var isAllSourcesOpen = !!state.expandedSources[item.id];
    var topSources = item.sources.slice(0, 4);

    var headerHtml =
      '<div class="p-4 sm:p-6 ' + (isBodyVisible ? 'pb-4 sm:pb-5' : '') + '">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">' +
          '<div class="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">' +
            '<span class="font-mono font-semibold tabular-nums">#' + numStr + '</span>' +
            '<span aria-hidden="true">·</span>' +
            '<span>' + esc(item.category) + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-2">' +
            (item.deepDiveUrl
              ? '<a href="' + esc(item.deepDiveUrl) + '" class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 transition-opacity whitespace-nowrap">' +
                  '<span>' + esc(item.deepDiveLabel || '3D-Ansicht') + ' →</span>' +
                '</a>'
              : '') +
            '<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold ' + esc(v.badgeClass) + '">' +
              '<span class="w-1.5 h-1.5 rounded-full ' + esc(v.dotClass) + '"></span>' +
              esc(v.label) +
            '</span>' +
            '<button type="button" data-copy="' + esc(item.id) + '" title="Faktencheck kopieren" ' +
              'class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer">' +
              '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
              '<span class="copy-label hidden sm:inline">Kopieren</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-1">Alltags-Aussage</div>' +
        '<h2 class="text-lg sm:text-[21px] font-bold tracking-tight text-[var(--foreground)] leading-snug">' +
          esc(item.claim) +
        '</h2>' +

        (!isBodyVisible
          ? '<p class="mt-2.5 text-sm text-[var(--muted-foreground)] leading-relaxed">' + esc(item.summary) + '</p>' +
            '<div class="mt-3 flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                topSources.slice(0, 3).map(function (s) {
                  return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" class="inline-source inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium">' +
                    '<span>' + esc(getDomain(s.url)) + '</span>' + externalIcon('w-3 h-3 shrink-0') + '</a>';
                }).join('') +
              '</div>' +
              '<button type="button" data-toggle-compact="' + esc(item.id) + '" class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--link)] hover:underline cursor-pointer">' +
                '<span>Fakten &amp; alle ' + item.sources.length + ' Quellen öffnen</span>' +
                '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
              '</button>' +
            '</div>'
          : (state.mode === 'compact'
              ? '<div class="mt-2">' +
                  '<button type="button" data-toggle-compact="' + esc(item.id) + '" class="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer">' +
                    '<span>Wieder einklappen</span>' +
                    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>' +
                  '</button>' +
                '</div>'
              : '')) +
      '</div>';

    if (!isBodyVisible) {
      return '<article id="item-' + esc(item.id) + '" class="entry-card rounded-xl overflow-hidden">' + headerHtml + '</article>';
    }

    var factsRowsHtml = item.facts.map(function (f) {
      return (
        '<div class="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-5">' +
          '<div class="sm:w-44 shrink-0 text-[15px] font-bold tabular-nums text-[var(--foreground)] leading-snug">' +
            esc(f.stat) +
          '</div>' +
          '<div class="min-w-0 flex-1 text-sm text-[var(--foreground)]/90 leading-relaxed">' +
            '<span>' + esc(f.text) + '</span> ' +
            '<a href="' + esc(f.sourceUrl) + '" target="_blank" rel="noopener noreferrer" ' +
              'class="inline-source inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium align-baseline whitespace-nowrap mt-1 sm:mt-0">' +
              '<span>' + esc(f.sourceLabel) + '</span>' +
              externalIcon('w-3 h-3 shrink-0') +
            '</a>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var factsBlockHtml =
      '<div class="px-4 sm:px-6 pb-5 pt-4 border-t border-[var(--border)]">' +
        '<div class="facts-rail pl-3.5 sm:pl-4">' +
          '<div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)] mb-1.5">Die Fakten</div>' +
          '<p class="text-[15px] text-[var(--foreground)] leading-relaxed font-medium">' +
            esc(item.summary) +
          '</p>' +
        '</div>' +

        '<div class="mt-4 divide-y divide-[var(--border)]">' +
          factsRowsHtml +
        '</div>' +

        '<div class="mt-4 critique-box rounded-lg px-3.5 py-2.5 text-xs sm:text-[13px] text-[var(--muted-foreground)] leading-relaxed">' +
          '<strong class="text-[var(--foreground)] font-semibold">Wo Kritik berechtigt bleibt:</strong> ' +
          esc(item.fairPoint) +
        '</div>' +
      '</div>';

    var topSourceChipsHtml = topSources.map(function (s) {
      return (
        '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" ' +
          'class="source-chip inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs min-w-0 max-w-full">' +
          '<span class="font-semibold truncate">' + esc(s.name) + '</span>' +
          '<span class="text-[var(--muted-foreground)] hidden sm:inline shrink-0">· ' + esc(getDomain(s.url)) + '</span>' +
          '<span class="text-[var(--link)] shrink-0">' + externalIcon('w-3.5 h-3.5') + '</span>' +
        '</a>'
      );
    }).join('');

    var fullSourcesHtml = isAllSourcesOpen
      ? '<ul class="mt-3 pt-3 border-t border-[var(--border)] space-y-2.5">' +
          item.sources.map(function (s) {
            return (
              '<li class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 text-xs">' +
                '<div class="min-w-0">' +
                  '<div class="flex flex-wrap items-center gap-1.5">' +
                    '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" class="font-semibold text-[var(--link)] hover:underline inline-flex items-center gap-1">' +
                      '<span>' + esc(s.name) + '</span>' + externalIcon('w-3 h-3 shrink-0') +
                    '</a>' +
                    '<span class="px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)]">' + esc(s.type) + '</span>' +
                  '</div>' +
                  '<p class="mt-0.5 text-[var(--muted-foreground)] leading-relaxed">' + esc(s.detail) + '</p>' +
                '</div>' +
                '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" class="text-[var(--muted-foreground)] hover:text-[var(--link)] font-mono shrink-0 sm:pl-4">' +
                  esc(getDomain(s.url)) +
                '</a>' +
              '</li>'
            );
          }).join('') +
        '</ul>'
      : '';

    var sourcesFooterHtml =
      '<div class="sources-footer px-4 sm:px-6 py-3.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">' +
          '<span class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">' +
            'Quellen &amp; Medien' +
          '</span>' +
          '<button type="button" data-toggle-sources="' + esc(item.id) + '" ' +
            'class="inline-flex items-center gap-1 text-xs font-medium text-[var(--link)] hover:underline cursor-pointer" ' +
            'aria-expanded="' + (isAllSourcesOpen ? 'true' : 'false') + '">' +
            '<span>' + (isAllSourcesOpen ? 'Quellen-Details einklappen' : 'Alle ' + item.sources.length + ' Quellen mit Beleg') + '</span>' +
            '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5 transition-transform ' + (isAllSourcesOpen ? 'rotate-180' : '') + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="flex flex-wrap gap-2">' + topSourceChipsHtml + '</div>' +
        fullSourcesHtml +
      '</div>';

    return (
      '<article id="item-' + esc(item.id) + '" class="entry-card rounded-xl overflow-hidden">' +
        headerHtml +
        factsBlockHtml +
        sourcesFooterHtml +
      '</article>'
    );
  }

  function renderFeed() {
    var list = getFilteredItems();
    var feedEl = document.getElementById('feed');
    var emptyEl = document.getElementById('emptyState');
    var noticeEl = document.getElementById('activeFilterNotice');
    var countText = document.getElementById('resultCountText');

    var hasFilter = state.category !== 'all' || !!state.verdict || state.query.trim().length > 0;
    if (hasFilter) {
      noticeEl.classList.remove('hidden');
      countText.textContent = list.length + ' von ' + ITEMS.length + ' Aussagen angezeigt';
    } else {
      noticeEl.classList.add('hidden');
    }

    if (!list.length) {
      feedEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    feedEl.innerHTML = list.map(renderEntry).join('');
  }

  function renderAll() {
    renderVerdictBar();
    renderCategoryBar();
    renderModeButtons();
    renderFeed();
  }

  function resetFilters() {
    state.category = 'all';
    state.verdict = null;
    state.query = '';
    var deskInput = document.getElementById('searchInput');
    var mobInput = document.getElementById('mobileSearchInput');
    if (deskInput) deskInput.value = '';
    if (mobInput) mobInput.value = '';
    renderAll();
  }

  function copyItemSummary(itemId, btn) {
    var item = ITEMS.filter(function (i) { return i.id === itemId; })[0];
    if (!item) return;
    var v = VERDICT_MAP[item.verdictId];
    var lines = [
      'Aussage: ' + item.claim,
      'Einstufung: ' + v.label,
      'Fakten: ' + item.summary,
      '',
      'Kernzahlen:'
    ];
    item.facts.forEach(function (f) {
      lines.push('• ' + f.stat + ': ' + f.text + ' (' + f.sourceLabel + ': ' + f.sourceUrl + ')');
    });
    lines.push('', 'Quelle: ' + item.sources[0].name + ' — ' + item.sources[0].url);
    var text = lines.join('\n');

    function markCopied() {
      var lbl = btn.querySelector('.copy-label');
      var orig = lbl ? lbl.textContent : '';
      if (lbl) lbl.textContent = 'Kopiert';
      btn.style.color = 'var(--success)';
      btn.style.borderColor = 'var(--success)';
      setTimeout(function () {
        if (lbl) lbl.textContent = orig;
        btn.style.color = '';
        btn.style.borderColor = '';
      }, 1600);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(function () {});
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); markCopied(); } catch (_) {}
      document.body.removeChild(ta);
    }
  }

  /* Dark / Light Theme-Umschalter */
  function syncThemeIcons() {
    var isLight = document.documentElement.classList.contains('light');
    var sun = document.getElementById('themeIconSun');
    var moon = document.getElementById('themeIconMoon');
    if (sun) sun.style.display = isLight ? 'none' : 'block';
    if (moon) moon.style.display = isLight ? 'block' : 'none';
  }

  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    syncThemeIcons();
    themeBtn.addEventListener('click', function () {
      var isLight = document.documentElement.classList.contains('light');
      var next = isLight ? 'dark' : 'light';
      document.documentElement.classList.remove('dark', 'light');
      document.documentElement.classList.add(next);
      try { localStorage.setItem('mythos_vs_facts_theme', next); } catch (_) {}
      syncThemeIcons();
    });
  }

  /* Event Delegation */
  document.getElementById('verdictBar').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-verdict]');
    if (!btn) return;
    var vId = btn.getAttribute('data-verdict');
    state.verdict = state.verdict === vId ? null : vId;
    renderAll();
  });

  document.getElementById('categoryBar').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.getAttribute('data-cat');
    renderAll();
  });

  document.getElementById('modeFull').addEventListener('click', function () {
    state.mode = 'full';
    renderModeButtons();
    renderFeed();
  });

  document.getElementById('modeCompact').addEventListener('click', function () {
    state.mode = 'compact';
    state.expandedCompact = {};
    renderModeButtons();
    renderFeed();
  });

  function onSearch(val) {
    state.query = val;
    var deskInput = document.getElementById('searchInput');
    var mobInput = document.getElementById('mobileSearchInput');
    if (deskInput && deskInput.value !== val) deskInput.value = val;
    if (mobInput && mobInput.value !== val) mobInput.value = val;
    renderFeed();
  }

  document.getElementById('searchInput').addEventListener('input', function (e) {
    onSearch(e.target.value);
  });
  document.getElementById('mobileSearchInput').addEventListener('input', function (e) {
    onSearch(e.target.value);
  });

  document.getElementById('mobileSearchBtn').addEventListener('click', function () {
    var wrap = document.getElementById('mobileSearchWrap');
    var isHidden = wrap.classList.toggle('hidden');
    this.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
    if (!isHidden) {
      document.getElementById('mobileSearchInput').focus();
    }
  });

  document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
  document.getElementById('emptyResetBtn').addEventListener('click', resetFilters);

  document.getElementById('feed').addEventListener('click', function (e) {
    var toggleSrc = e.target.closest('[data-toggle-sources]');
    if (toggleSrc) {
      var sId = toggleSrc.getAttribute('data-toggle-sources');
      state.expandedSources[sId] = !state.expandedSources[sId];
      renderFeed();
      return;
    }

    var toggleCmp = e.target.closest('[data-toggle-compact]');
    if (toggleCmp) {
      var cId = toggleCmp.getAttribute('data-toggle-compact');
      state.expandedCompact[cId] = !state.expandedCompact[cId];
      renderFeed();
      return;
    }

    var copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      copyItemSummary(copyBtn.getAttribute('data-copy'), copyBtn);
    }
  });

  renderAll();
})();
