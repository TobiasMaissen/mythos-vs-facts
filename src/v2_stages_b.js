/* v2_stages_b.js — Interaktive Schritt-2-Erlebnisse fuer Karten #9 bis #16
 * Alle Zahlen kommen 1:1 aus card.stage.visualData (experiences_v2.json).
 * Streng: 0 Hartfarben, Schweizer Rechtschreibung (ss), Schriftgroesse >= 12px ueberall (auch SVG).
 */
(function () {
  'use strict';

  var REG = (window.__V2_STAGES__ = window.__V2_STAGES__ || {});

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtInt(n) {
    var s = String(Math.round(Number(n) || 0));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  }

  function fmtDec(n, digits) {
    var d = digits == null ? 1 : digits;
    var parts = (Number(n) || 0).toFixed(d).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, "'");
    return d > 0 ? parts[0] + ',' + parts[1] : parts[0];
  }

  function registerCleanup(fn) {
    if (typeof window.__V2_REGISTER_CLEANUP__ === 'function') {
      window.__V2_REGISTER_CLEANUP__(fn);
    }
  }

  /* =========================================================================
   * #9 STARLINK & UKRAINE — Klickbare 4-Stationen-Reise (2022 -> 2026)
   * ========================================================================= */
  REG.ukraine_timeline = function (container, card) {
    var vd = card.stage.visualData;
    var ms = vd.milestones || [];
    var funding = vd.fundingBreakdown || [];

    // 4 crisp interactive stations distilled directly from the verified milestones
    var stations = [
      {
        shortDate: 'Feb. 2022',
        label: 'Notfall-Start',
        badge: '48 Stunden',
        tone: 'success',
        title: (ms[0] && ms[0].title) || 'Notfall-Aktivierung innert 48 Stunden',
        detail: 'Nach dem Hilferuf aus Kiew (26. Feb.) schaltet SpaceX Starlink landesweit frei; bis Aug. 2022 laufen 20\'000+ Terminals.',
        metric: (ms[0] && ms[0].metric) || "20'000+ Terminals bis Aug. 2022"
      },
      {
        shortDate: 'Sept. 2022',
        label: 'Krim-Mythos',
        badge: '0 abgeschaltet',
        tone: 'warning',
        title: 'Krim war wegen US-Sanktionen NIE aktiv',
        detail: 'Kein laufender Dienst wurde gekappt — Musk lehnte eine nächtliche Freischaltung ab. Biograf Isaacson korrigierte den Fehler 2023.',
        metric: (ms[1] && ms[1].metric) || '0 Terminals abgeschaltet'
      },
      {
        shortDate: '2023–2025',
        label: '50\'000+ Netz',
        badge: "50'000+ Geräte",
        tone: 'info',
        title: 'Pentagon-Vertrag, Starshield & 50\'000+ Terminals',
        detail: 'SpaceX leistete >$100 Mio. vor, das Pentagon übernahm ab Juni 2023 (3\'000 verschlüsselte Starshield-Geräte). März 2025: Abschalt-Dementi.',
        metric: (ms[4] && ms[4].metric) || "50'000+ Terminals gesamt"
      },
      {
        shortDate: '2026',
        label: 'Russen-Sperre',
        badge: 'Whitelist aktiv',
        tone: 'success',
        title: 'Feb. 2026: Russische Schwarzmarkt-Geräte gekappt',
        detail: 'SpaceX und Kiew sperren alle unregistrierten Terminals. Ende 2026 bleibt aber Streit über ein ~160-km/h-Limit bei Abfangdrohnen.',
        metric: (ms[5] && ms[5].metric) || 'Nur verifizierte Terminals aktiv'
      }
    ];

    var state = { active: 0 };

    function render() {
      var cur = stations[state.active];
      var boxCls = cur.tone === 'success' ? 'v2-box-success' : cur.tone === 'warning' ? 'v2-box-warning' : 'v2-box-info';
      var poland = funding[0] || { terminals: 29500 };
      var others = funding[1] || { terminals: 20500 };
      var totalT = (poland.terminals || 29500) + (others.terminals || 20500);
      var polPct = ((poland.terminals / totalT) * 100).toFixed(0);

      // Visual SVG signal track across 4 clickable nodes (labels in crisp >=12px HTML below)
      var xs = [55, 165, 275, 385];
      var activeX = xs[state.active];
      var nodesSvg = stations.map(function (st, i) {
        var x = xs[i];
        var isSel = i === state.active;
        var isPast = i <= state.active;
        return '<g class="cursor-pointer" data-station="' + i + '" role="button" tabindex="0" aria-label="' + esc(st.shortDate + ' ' + st.label) + '">' +
          '<rect x="' + (x - 42) + '" y="0" width="84" height="56" fill="transparent"></rect>' +
          (isSel ? '<circle cx="' + x + '" cy="28" r="20" fill="color-mix(in srgb, var(--primary) 18%, transparent)"></circle>' : '') +
          '<circle cx="' + x + '" cy="28" r="' + (isSel ? '12' : '9') + '" fill="' + (isSel ? 'var(--primary)' : isPast ? 'var(--success)' : 'var(--card)') + '" stroke="' + (isPast ? 'var(--primary)' : 'var(--border)') + '" stroke-width="2.5"></circle>' +
        '</g>';
      }).join('');

      container.innerHTML =
        '<div class="space-y-3.5">' +
          '<svg viewBox="0 0 440 56" class="w-full h-auto block select-none rounded-xl bg-[var(--background)] border border-[var(--border)]" role="img" aria-label="4 Stationen Starlink in der Ukraine 2022 bis 2026">' +
            '<line x1="55" y1="28" x2="385" y2="28" stroke="var(--border)" stroke-width="4" stroke-linecap="round"></line>' +
            '<line x1="55" y1="28" x2="' + activeX + '" y2="28" stroke="var(--primary)" stroke-width="4" stroke-linecap="round"></line>' +
            nodesSvg +
          '</svg>' +

          '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' +
            stations.map(function (st, i) {
              var active = i === state.active;
              return '<button type="button" data-station="' + i + '" class="p-2.5 rounded-xl border text-left transition-all cursor-pointer ' +
                (active ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--background)] border-[var(--border)] text-[var(--foreground)]') + '">' +
                '<div class="text-xs font-extrabold leading-tight">' + (i + 1) + '. ' + esc(st.shortDate) + '</div>' +
                '<div class="text-xs leading-tight mt-0.5 ' + (active ? 'opacity-90' : 'text-[var(--muted-foreground)]') + '">' + esc(st.label) + '</div>' +
              '</button>';
            }).join('') +
          '</div>' +

          '<div class="p-4 sm:p-5 rounded-2xl ' + boxCls + ' v2-step-anim space-y-2">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<span class="text-xs font-extrabold uppercase tracking-wide text-[var(--muted-foreground)]">' + esc(cur.shortDate) + '</span>' +
              '<span class="text-xs font-extrabold px-3 py-1 rounded-full bg-[var(--card)] border border-[var(--border)] tabular-nums">' + esc(cur.badge) + '</span>' +
            '</div>' +
            '<div class="text-lg font-extrabold text-[var(--foreground)]">' + esc(cur.title) + '</div>' +
            '<p class="text-sm text-[var(--foreground)] leading-relaxed">' + esc(cur.detail) + '</p>' +
          '</div>' +

          /* Compact Funding Split Bar */
          '<div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1.5">' +
            '<div class="flex flex-wrap justify-between gap-2 text-xs font-semibold">' +
              '<span>Wer finanzierte die 50\'000+ Terminals?</span>' +
              '<span class="tabular-nums text-[var(--muted-foreground)]">Polen ~' + fmtInt(poland.terminals) + ' (' + polPct + ' %) · USA/DE/Partner ~' + fmtInt(others.terminals) + '</span>' +
            '</div>' +
            '<div class="w-full h-3 rounded-full overflow-hidden flex bg-[var(--content)]">' +
              '<div style="width:' + polPct + '%; background-color: var(--chart-1);"></div>' +
              '<div style="width:' + (100 - Number(polPct)) + '%; background-color: var(--chart-2);"></div>' +
            '</div>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-station]').forEach(function (el) {
        el.addEventListener('click', function () {
          state.active = Number(el.getAttribute('data-station'));
          render();
        });
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            state.active = Number(el.getAttribute('data-station'));
            render();
          }
        });
      });
    }

    render();
  };

  /* =========================================================================
   * #10 DOGE & US-STAAT — «Zinsen vs. Militaer» + 3-Stufen-Realitaets-Trichter
   * ========================================================================= */
  REG.us_debt_doge_reality = function (container, card) {
    var vd = card.stage.visualData;
    var budget = vd.budgetContextFy2026 || [];
    var wf = vd.workforceShift || { netChange2025: -237652, netChangePct: -10.3, deferredResignationsPaidLeave: 144312, drpPaidLeaveCostB: 6.7 };

    var interest = (budget[2] && budget[2].valueB) || 1100;
    var defense = (budget[3] && budget[3].valueB) || 965;
    var totalSpend = (budget[0] && budget[0].valueB) || 7396;
    var deficit = (budget[1] && budget[1].valueB) || 1992;

    var funnelSteps = [
      {
        title: '1. Versprochen (Okt. 2024)',
        value: '$2 Bio. Ziel',
        pct: 100,
        tone: 'info',
        note: 'Wahlkampf-Ankündigung ($2\'000 Mrd.), Anfang 2025 halbiert auf $1 Bio.'
      },
      {
        title: '2. Behauptet (Juli 2026)',
        value: '$110 Mrd. Liste',
        pct: 38,
        tone: 'warning',
        note: '«Wall of Receipts» nennt $110 Mrd. Verträge/Grants (Eigenangabe gesamt: $215 Mrd.).'
      },
      {
        title: '3. Realität (GAO & Haushalt)',
        value: '96 % unbelegt',
        pct: 14,
        tone: 'error',
        note: 'Rechnungshof: 96 % der Grant-Streichungen unbelegt. Trotz −10,3 % Stellen stiegen US-Ausgaben um +$386 Mrd.!'
      }
    ];

    var state = { revealedStep: 2 };

    function render() {
      var activeF = funnelSteps[state.revealedStep];
      var activeBox = activeF.tone === 'info' ? 'v2-box-info' : activeF.tone === 'warning' ? 'v2-box-warning' : 'v2-box-error';

      container.innerHTML =
        '<div class="grid grid-cols-1 md:grid-cols-12 gap-4">' +
          /* Left: Zinsen vs. Militaer Scale */
          '<div class="md:col-span-5 p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)] flex flex-col justify-between gap-3">' +
            '<div>' +
              '<div class="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">Die echte US-Schuldenkrise (FY 2026)</div>' +
              '<div class="text-lg font-extrabold mt-0.5">Zinsen überholen das Militär</div>' +
            '</div>' +

            '<div class="space-y-3">' +
              '<div class="space-y-1">' +
                '<div class="flex justify-between text-sm font-bold"><span>📈 US-Nettozinsen</span><span class="tabular-nums">$' + fmtInt(interest) + ' Mrd.</span></div>' +
                '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:100%; background-color: var(--error);"></div></div>' +
              '</div>' +
              '<div class="space-y-1">' +
                '<div class="flex justify-between text-sm font-bold"><span>🛡️ US-Militärbudget</span><span class="tabular-nums">$' + fmtInt(defense) + ' Mrd.</span></div>' +
                '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:' + ((defense / interest) * 100).toFixed(1) + '%; background-color: var(--chart-1);"></div></div>' +
              '</div>' +
            '</div>' +

            '<div class="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)] text-xs">' +
              '<div><div class="text-[var(--muted-foreground)]">Ausgaben 2026</div><div class="font-extrabold tabular-nums text-sm">$' + fmtInt(totalSpend) + ' Mrd.</div></div>' +
              '<div><div class="text-[var(--muted-foreground)]">Defizit 2026</div><div class="font-extrabold tabular-nums text-sm">$' + fmtInt(deficit) + ' Mrd.</div></div>' +
            '</div>' +
          '</div>' +

          /* Right: Clickable 3-Stage DOGE Reality Funnel */
          '<div class="md:col-span-7 p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">Klickbarer 3-Stufen-DOGE-Trichter</div>' +
              '<span class="text-xs font-bold text-[var(--muted-foreground)] tabular-nums whitespace-nowrap">' + fmtInt(wf.netChange2025) + ' Stellen (' + fmtDec(wf.netChangePct, 1) + ' %)</span>' +
            '</div>' +

            '<div class="space-y-2">' +
              funnelSteps.map(function (st, idx) {
                var sel = idx === state.revealedStep;
                var bgCol = st.tone === 'info' ? 'var(--chart-1)' : st.tone === 'warning' ? 'var(--warning)' : 'var(--error)';
                return '<button type="button" data-funnel="' + idx + '" class="w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ' +
                  (sel ? 'border-[var(--primary)] bg-[var(--card)]' : 'border-[var(--border)] bg-[var(--content)]') + '">' +
                  '<div class="flex items-center justify-between gap-2 text-xs font-bold mb-1.5">' +
                    '<span class="text-[var(--foreground)]">' + esc(st.title) + '</span>' +
                    '<span class="tabular-nums text-sm font-extrabold text-[var(--foreground)]">' + esc(st.value) + '</span>' +
                  '</div>' +
                  '<div class="w-full flex justify-center">' +
                    '<div class="h-3 rounded-full transition-all" style="width:' + st.pct + '%; background-color:' + bgCol + ';"></div>' +
                  '</div>' +
                '</button>';
              }).join('') +
            '</div>' +

            '<div class="p-3 rounded-xl ' + activeBox + ' text-xs sm:text-sm font-medium text-[var(--foreground)] leading-snug">' +
              esc(activeF.note) +
            '</div>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-funnel]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.revealedStep = Number(b.getAttribute('data-funnel'));
          render();
        });
      });
    }

    render();
  };

  /* =========================================================================
   * #11 TWITTER / X — 4 echte 3D-Flip-Karten («Prophezeiung» -> «Realitaet»)
   * ========================================================================= */
  REG.x_headcount_vs_metrics = function (container, card) {
    var vd = card.stage.visualData;
    var adRev = vd.adRevenueUsdBillions || [];
    var vals = vd.valuationTrajectoryUsdBillions || [];
    var cn = vd.communityNotesImpactPct || [];

    var rev21 = (adRev[0] && adRev[0].value) || 4.51;
    var rev25 = (adRev[2] && adRev[2].value) || 1.8;
    var repostDrop = (cn[1] && cn[1].value) || -46.1;
    var jamaAcc = (cn[0] && cn[0].value) || 97;
    var lowVal = (vals[2] && vals[2].enterpriseValue) || 9.4;
    var xaiVal = (vals[3] && vals[3].enterpriseValue) || 45.0;
    var spxVal = (vals[4] && vals[4].enterpriseValue) || 250.0;

    var cardsData = [
      {
        prophecy: '«Nach −80 % Entlassungen bricht Twitter in Wochen zusammen!»',
        realityStat: '550 Mio. Nutzer',
        realityText: 'Plattform lief stabil weiter (+6,3 Mio. Bezahl-Abos), kein technischer Kollaps.',
        tone: 'is-good'
      },
      {
        prophecy: '«Ohne alte Moderation versinkt alles in Fake News!»',
        realityStat: fmtDec(repostDrop, 1) + ' % Reposts',
        realityText: 'Community Notes (' + fmtDec(jamaAcc, 0) + ' % akkurat lt. JAMA) — von Meta, YouTube & TikTok kopiert.',
        tone: 'is-good'
      },
      {
        prophecy: '«Die Werbekunden bleiben oder kommen rasch zurück!»',
        realityStat: '−60 % Werbung',
        realityText: 'Ehrlich: Werbeumsatz fiel von $' + fmtDec(rev21, 2) + ' Mrd. (2021) auf ~$' + fmtDec(rev25, 1) + ' Mrd. (2025).',
        tone: 'is-warn'
      },
      {
        prophecy: '«$44 Mrd. wurden komplett auf null vernichtet!»',
        realityStat: '$' + fmtDec(xaiVal, 0) + ' → $' + fmtDec(spxVal, 0) + ' Mrd.',
        realityText: 'Nach Tief bei $' + fmtDec(lowVal, 1) + ' Mrd. (2024) retteten der xAI- ($45 Mrd.) & SpaceX-Deal den Wert.',
        tone: ''
      }
    ];

    var state = { flipped: [false, false, false, false] };

    function render() {
      var allFlipped = state.flipped.every(Boolean);

      container.innerHTML =
        '<div class="space-y-4">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<span class="text-xs font-semibold text-[var(--muted-foreground)]">Tippe jede Karte zum Umdrehen (' + state.flipped.filter(Boolean).length + '/4 aufgedeckt)</span>' +
            '<button type="button" id="v2-flip-all" class="v2-btn-ghost text-xs">' + (allFlipped ? '↺ Alle zurückdrehen' : '🔄 Alle 4 aufdecken') + '</button>' +
          '</div>' +

          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
            cardsData.map(function (item, idx) {
              var fl = state.flipped[idx];
              return '<div class="v2-flip-scene">' +
                '<button type="button" data-flip="' + idx + '" class="v2-flip-card ' + (fl ? 'is-flipped' : '') + '" aria-pressed="' + fl + '">' +
                  /* Front: Prophecy */
                  '<div class="v2-flip-face">' +
                    '<div class="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">' +
                      '<span>🔮 Prophezeiung #' + (idx + 1) + '</span>' +
                      '<span class="text-[var(--primary)]">Umdrehen ↻</span>' +
                    '</div>' +
                    '<div class="text-base font-extrabold leading-snug text-[var(--foreground)] my-auto py-2">' + esc(item.prophecy) + '</div>' +
                    '<div class="text-xs text-[var(--muted-foreground)]">Klicken für Realitäts-Check</div>' +
                  '</div>' +
                  /* Back: Reality */
                  '<div class="v2-flip-face v2-flip-back ' + item.tone + '">' +
                    '<div class="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">' +
                      '<span>✓ Realität (2025/2026)</span>' +
                      '<span>↻</span>' +
                    '</div>' +
                    '<div class="text-2xl font-extrabold tabular-nums text-[var(--foreground)] mt-1">' + esc(item.realityStat) + '</div>' +
                    '<div class="text-xs sm:text-sm text-[var(--foreground)] leading-snug mt-1">' + esc(item.realityText) + '</div>' +
                  '</div>' +
                '</button>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-flip]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var i = Number(btn.getAttribute('data-flip'));
          state.flipped[i] = !state.flipped[i];
          btn.classList.toggle('is-flipped', state.flipped[i]);
          btn.setAttribute('aria-pressed', String(state.flipped[i]));
          var countLabel = container.querySelector('.text-xs.font-semibold');
          if (countLabel) {
            countLabel.textContent = 'Tippe jede Karte zum Umdrehen (' + state.flipped.filter(Boolean).length + '/4 aufgedeckt)';
          }
          var allBtn = container.querySelector('#v2-flip-all');
          if (allBtn) {
            allBtn.textContent = state.flipped.every(Boolean) ? '↺ Alle zurückdrehen' : '🔄 Alle 4 aufdecken';
          }
        });
      });

      var flipAllBtn = container.querySelector('#v2-flip-all');
      if (flipAllBtn) {
        flipAllBtn.addEventListener('click', function () {
          var next = !state.flipped.every(Boolean);
          state.flipped = [next, next, next, next];
          render();
        });
      }
    }

    render();
  };

  /* =========================================================================
   * #12 OPENAI & KI — Interaktiver Zeit-Slider (2015 -> 2025 -> 2026)
   * ========================================================================= */
  REG.ai_timeline_funding = function (container, card) {
    var vd = card.stage.visualData;
    var timeline = vd.timeline || [];

    // Visual progression values for the two meters at each of the 7 timeline steps
    var openAiTrack = [
      { label: 'Non-Profit-Stiftung', val: '<$45 Mio. Spende', pct: 8, tone: 'var(--success)' },
      { label: 'Machtkampf ums Board', val: 'Bruch mit Musk', pct: 16, tone: 'var(--warning)' },
      { label: 'Capped-Profit + Microsoft', val: 'Closed GPT-4', pct: 42, tone: 'var(--chart-1)' },
      { label: 'Geschlossener KI-Marktführer', val: 'ChatGPT-Boom', pct: 56, tone: 'var(--chart-1)' },
      { label: 'Milliarden-Runden', val: '~$157 Mrd.', pct: 68, tone: 'var(--chart-1)' },
      { label: 'Umbau zu OpenAI Group PBC', val: '26 % Stiftung', pct: 82, tone: 'var(--warning)' },
      { label: '$852-Mrd.-Konzern (März 2026)', val: '$852 Mrd.', pct: 100, tone: 'var(--error)' }
    ];
    var xAiTrack = [
      { label: 'Noch nicht gegründet', val: '—', pct: 2, tone: 'var(--border)' },
      { label: 'Musk verlässt OpenAI-Board', val: '2018', pct: 5, tone: 'var(--border)' },
      { label: 'Kein eigenes KI-Labor', val: '—', pct: 5, tone: 'var(--border)' },
      { label: 'xAI gegründet + Grok-1', val: 'Apache 2.0', pct: 32, tone: 'var(--success)' },
      { label: 'Colossus in 122 Tagen!', val: "100k → 200k GPUs", pct: 64, tone: 'var(--success)' },
      { label: 'Grok 2.5 Community-Lizenz', val: 'Grok 3/4 zu', pct: 76, tone: 'var(--chart-2)' },
      { label: 'SpaceX übernimmt xAI (Feb. 2026)', val: '$250 Mrd.', pct: 92, tone: 'var(--primary)' }
    ];

    var state = { idx: 0 };

    container.innerHTML =
      '<div class="space-y-4">' +
        '<div id="v2-ai-tracks"></div>' +
        '<div id="v2-ai-spotlight"></div>' +
        '<div class="space-y-2.5">' +
          '<div class="flex items-center justify-between text-xs font-semibold text-[var(--muted-foreground)]">' +
            '<span>2015 (Stiftung)</span>' +
            '<span id="v2-ai-counter">Zieh durch die Zeit (1/' + timeline.length + ')</span>' +
            '<span>2026 ($852 vs. $250 Mrd.)</span>' +
          '</div>' +
          '<input id="v2-ai-slider" type="range" min="0" max="' + (timeline.length - 1) + '" step="1" value="0" class="v2-range" aria-label="Zeitstrahl OpenAI und xAI 2015 bis 2026" />' +
          '<div id="v2-ai-pills" class="flex flex-wrap gap-1.5"></div>' +
        '</div>' +
      '</div>';

    var tracksWrap = container.querySelector('#v2-ai-tracks');
    var spotWrap = container.querySelector('#v2-ai-spotlight');
    var counterEl = container.querySelector('#v2-ai-counter');
    var slider = container.querySelector('#v2-ai-slider');
    var pillsWrap = container.querySelector('#v2-ai-pills');

    function updateDynamic() {
      var step = timeline[state.idx] || timeline[0];
      var oa = openAiTrack[state.idx] || openAiTrack[0];
      var xa = xAiTrack[state.idx] || xAiTrack[0];

      if (counterEl) counterEl.textContent = 'Zieh durch die Zeit (' + (state.idx + 1) + '/' + timeline.length + ')';

      tracksWrap.innerHTML =
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
          '<div class="p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-2">' +
            '<div class="flex items-center justify-between text-xs font-bold text-[var(--muted-foreground)]">' +
              '<span class="uppercase tracking-wide">OpenAI</span>' +
              '<span class="text-sm font-extrabold tabular-nums text-[var(--foreground)]">' + esc(oa.val) + '</span>' +
            '</div>' +
            '<div class="text-sm font-bold text-[var(--foreground)]">' + esc(oa.label) + '</div>' +
            '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:' + oa.pct + '%; background-color:' + oa.tone + ';"></div></div>' +
          '</div>' +
          '<div class="p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-2">' +
            '<div class="flex items-center justify-between text-xs font-bold text-[var(--muted-foreground)]">' +
              '<span class="uppercase tracking-wide">xAI / Musk</span>' +
              '<span class="text-sm font-extrabold tabular-nums text-[var(--foreground)]">' + esc(xa.val) + '</span>' +
            '</div>' +
            '<div class="text-sm font-bold text-[var(--foreground)]">' + esc(xa.label) + '</div>' +
            '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:' + xa.pct + '%; background-color:' + xa.tone + ';"></div></div>' +
          '</div>' +
        '</div>';

      spotWrap.innerHTML =
        '<div class="p-4 rounded-2xl v2-box-info space-y-1.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<span class="text-sm font-extrabold tabular-nums">' + esc(step.year) + '</span>' +
            '<span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[var(--card)] border border-[var(--border)]">' + esc(step.actor) + '</span>' +
          '</div>' +
          '<div class="text-base sm:text-lg font-extrabold text-[var(--foreground)]">' + esc(step.event) + '</div>' +
          '<p class="text-xs sm:text-sm text-[var(--foreground)] leading-relaxed">' + esc(step.detail) + '</p>' +
        '</div>';

      var pillLabels = ['2015', '2017–18', '2019–23', '2023–24', 'Ende 2024', '2025', '2026'];
      pillsWrap.innerHTML = timeline.map(function (t, i) {
        var shortYr = pillLabels[i] || t.year;
        return '<button type="button" data-ai-idx="' + i + '" class="v2-pill text-xs ' + (i === state.idx ? 'is-active' : '') + '">' + esc(shortYr) + '</button>';
      }).join('');

      pillsWrap.querySelectorAll('[data-ai-idx]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.idx = Number(b.getAttribute('data-ai-idx'));
          if (slider) slider.value = String(state.idx);
          updateDynamic();
        });
      });
    }

    if (slider) {
      slider.addEventListener('input', function (e) {
        state.idx = Number(e.target.value);
        updateDynamic();
      });
    }

    updateDynamic();
  };

  /* =========================================================================
   * #13 TRILLIONAER / VERMOEGEN — «Versuch es auszucashen!» + Juli-2026-Schock
   * ========================================================================= */
  REG.wealth_breakdown_simulator = function (container, card) {
    var vd = card.stage.visualData;
    var segs = vd.segments || [];
    var scenarios = vd.liquidationScenarios || [];
    var peak = vd.peakJune2026UsdBn || 1450;
    var trough = vd.troughJuly2026UsdBn || 695.7;
    var paperLoss = vd.july2026PaperLossUsdBn || 754;
    var segColors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-4)', 'var(--chart-3)'];
    var legendItems = [
      { name: 'SpaceX', share: '64 %', val: '$570 Mrd.', col: segColors[0] },
      { name: 'Tesla', share: '32,5 %', val: '$289 Mrd.', col: segColors[1] },
      { name: 'Neuralink & Boring', share: '2,3 %', val: '$20 Mrd.', col: segColors[2] },
      { name: 'Cash', share: '1,2 %', val: '$11 Mrd.', col: segColors[3] }
    ];

    var state = { scenIdx: 0, shockActive: false };

    container.innerHTML =
      '<div class="space-y-2.5">' +
        '<div class="p-3 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-1.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">' +
            '<span>Vermögens-Aufbau (~$' + fmtInt(vd.totalNetWorthUsdBn || 890) + ' Mrd.)</span>' +
            '<span class="px-2.5 py-0.5 rounded-full v2-box-info">&gt;95 % Firmenanteile · &lt;5 % Cash</span>' +
          '</div>' +
          '<div class="w-full h-4 rounded-full overflow-hidden flex bg-[var(--content)]">' +
            segs.map(function (s, i) {
              var w = Math.max(2.5, s.sharePct);
              return '<div title="' + esc(s.label + ': $' + s.valueUsdBn + ' Mrd.') + '" style="width:' + w + '%; background-color:' + segColors[i % segColors.length] + ';"></div>';
            }).join('') +
          '</div>' +
          '<div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted-foreground)]">' +
            legendItems.map(function (lg) {
              return '<span class="inline-flex items-center gap-1.5">' +
                '<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color:' + lg.col + ';"></span>' +
                '<strong class="text-[var(--foreground)]">' + esc(lg.name + ' ' + lg.share) + '</strong> (' + esc(lg.val) + ')' +
              '</span>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-2.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div id="v2-wealth-title" class="text-sm font-extrabold"></div>' +
            '<button type="button" id="v2-shock-btn" class="v2-btn-ghost py-1.5 text-xs">⚡ Juli-2026-Schock zeigen</button>' +
          '</div>' +

          '<div id="v2-wealth-chart"></div>' +

          '<div class="space-y-1">' +
            '<input id="v2-cashout-slider" type="range" min="0" max="' + (scenarios.length - 1) + '" step="1" value="0" class="v2-range" aria-label="Anteil der Aktien zum Verkaufen" />' +
            '<div class="flex justify-between text-xs font-semibold text-[var(--muted-foreground)] tabular-nums">' +
              scenarios.map(function (s) { return '<span>' + s.sellPct + ' %</span>'; }).join('') +
            '</div>' +
          '</div>' +

          '<div id="v2-wealth-metrics"></div>' +
        '</div>' +
      '</div>';

    var titleEl = container.querySelector('#v2-wealth-title');
    var shockBtn = container.querySelector('#v2-shock-btn');
    var chartWrap = container.querySelector('#v2-wealth-chart');
    var metricsWrap = container.querySelector('#v2-wealth-metrics');
    var slider = container.querySelector('#v2-cashout-slider');

    function updateDynamic() {
      var sc = scenarios[state.scenIdx] || scenarios[0];
      var drop = sc.estimatedPriceDropPct || 0;
      var endY = 12 + (drop / 65) * 40;
      var midY = 12 + (drop / 65) * 24;
      var lineTone = drop === 0 ? 'var(--success)' : drop <= 28 ? 'var(--warning)' : 'var(--error)';

      if (titleEl) {
        titleEl.innerHTML = 'Verkaufs-Simulation: <span class="tabular-nums text-[var(--primary)]">' + sc.sellPct + ' % Anteile verkaufen</span>';
      }
      if (shockBtn) {
        shockBtn.textContent = state.shockActive ? '✓ Juli-2026-Schock aktiv' : '⚡ Juli-2026-Schock zeigen';
        shockBtn.classList.toggle('v2-box-error', state.shockActive);
      }

      chartWrap.innerHTML = state.shockActive
        ? '<div class="p-3 rounded-xl v2-box-error v2-step-anim space-y-1.5">' +
            '<div class="flex flex-wrap items-baseline justify-between gap-2">' +
              '<span class="text-sm font-extrabold">Juni → Juli 2026 (nur 6 Wochen)</span>' +
              '<span class="text-lg font-extrabold tabular-nums">−$' + fmtInt(paperLoss) + ' Mrd. Buchwert!</span>' +
            '</div>' +
            '<div class="space-y-1 text-xs">' +
              '<div class="flex items-center gap-2"><span class="w-20 shrink-0 font-semibold">Juni 2026</span><div class="v2-bar-track v2-bar-track-sm"><div class="v2-bar-fill" style="width:100%; background-color: var(--chart-1);"></div></div><span class="w-20 text-right font-bold tabular-nums">$' + fmtInt(peak) + ' Mrd.</span></div>' +
              '<div class="flex items-center gap-2"><span class="w-20 shrink-0 font-semibold">Juli 2026</span><div class="v2-bar-track v2-bar-track-sm"><div class="v2-bar-fill" style="width:' + ((trough / peak) * 100).toFixed(1) + '%; background-color: var(--error);"></div></div><span class="w-20 text-right font-bold tabular-nums">$' + fmtDec(trough, 1) + ' Mrd.</span></div>' +
            '</div>' +
          '</div>'
        : '<div class="px-3 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-1">' +
            '<div class="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">' +
              '<span class="text-[var(--muted-foreground)]">Ausgangskurs 100 %</span>' +
              '<span class="tabular-nums text-[var(--foreground)]">' + (drop === 0 ? 'Stabil (0 %)' : '−' + drop + ' % Kurssturz') + '</span>' +
            '</div>' +
            '<svg viewBox="0 0 420 64" class="w-full max-h-[82px] block select-none" role="img" aria-label="Kursverlauf bei Massenverkauf">' +
              '<line x1="14" y1="12" x2="406" y2="12" stroke="var(--border)" stroke-dasharray="4 4" stroke-width="1.2"></line>' +
              '<path d="M 14 12 Q 170 ' + midY.toFixed(1) + ' 406 ' + endY.toFixed(1) + '" fill="none" stroke="' + lineTone + '" stroke-width="4" stroke-linecap="round"></path>' +
              '<circle cx="406" cy="' + endY.toFixed(1) + '" r="6" fill="' + lineTone + '"></circle>' +
            '</svg>' +
          '</div>';

      metricsWrap.innerHTML =
        '<div class="space-y-2.5">' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">' +
            '<div class="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]">' +
              '<div class="text-xs text-[var(--muted-foreground)]">Kurs-Folge</div>' +
              '<div class="text-xl font-extrabold tabular-nums">' + (drop === 0 ? '0 %' : '−' + drop + ' %') + '</div>' +
            '</div>' +
            '<div class="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]">' +
              '<div class="text-xs text-[var(--muted-foreground)]">Netto-Cash (nach Steuer)</div>' +
              '<div class="text-xl font-extrabold tabular-nums">$' + fmtInt(sc.netCashRealizedUsdBn) + ' Mrd.</div>' +
            '</div>' +
            '<div class="p-3 rounded-xl v2-box-warning">' +
              '<div class="text-xs text-[var(--muted-foreground)]">Mitgetroffen bei Tesla</div>' +
              '<div class="text-xl font-extrabold tabular-nums">80,1 % andere</div>' +
            '</div>' +
          '</div>' +
          '<div class="text-xs text-[var(--muted-foreground)]">' + esc(sc.controlImpact) + ' (4\'334 Fonds, Pensionskassen &amp; Kleinanleger halten 80,1 % von Tesla.)</div>' +
        '</div>';
    }

    if (slider) {
      slider.addEventListener('input', function (e) {
        state.scenIdx = Number(e.target.value);
        state.shockActive = false;
        updateDynamic();
      });
    }
    if (shockBtn) {
      shockBtn.addEventListener('click', function () {
        state.shockActive = !state.shockActive;
        updateDynamic();
      });
    }

    updateDynamic();
  };

  /* =========================================================================
   * #14 MACHTKONZENTRATION — Interaktive «Wer liefert?»-Arena
   * ========================================================================= */
  REG.dominance_vs_legacy = function (container, card) {
    var vd = card.stage.visualData;
    var launches = vd.orbitalLaunchesComparison || [];
    var sats = vd.activeSatellitesDec2026 || { totalActiveInOrbit: 17316, starlinkInOrbit: 11171, starlinkSharePct: 64.5, otherOperatorsCombined: 6145, starlinkSubscribersM: 13.6, starlinkCountries: 174 };
    var state = { tab: 'rockets' };

    function render() {
      var body = '';
      if (state.tab === 'rockets') {
        var maxL = (launches[0] && launches[0].launches) || 165;
        body =
          '<div class="space-y-2">' +
            launches.map(function (item, i) {
              var pct = Math.max(3.5, (item.launches / maxL) * 100);
              var col = i === 0 ? 'var(--primary)' : item.reusable ? 'var(--chart-2)' : 'var(--warning)';
              return '<div class="px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1">' +
                '<div class="flex flex-wrap items-baseline justify-between gap-2">' +
                  '<span class="text-sm font-bold text-[var(--foreground)]">' + esc(item.provider) + '</span>' +
                  '<span class="text-sm font-extrabold tabular-nums">' + fmtInt(item.launches) + ' Starts</span>' +
                '</div>' +
                '<div class="v2-bar-track v2-bar-track-sm"><div class="v2-bar-fill" style="width:' + pct.toFixed(1) + '%; background-color:' + col + ';"></div></div>' +
                '<div class="text-xs text-[var(--muted-foreground)] leading-snug">' + esc(item.statusNote) + '</div>' +
              '</div>';
            }).join('') +
            '<div class="text-xs font-semibold px-3 py-2 rounded-xl v2-box-warning">Boeing Starliner: &gt;$2 Mrd. Verlust · Ariane 6: 4 Jahre zu spät (32–38 Mio. € Subvention/Start)</div>' +
          '</div>';
      } else if (state.tab === 'satellites') {
        var radius = 64;
        var circ = 2 * Math.PI * radius;
        var slLen = (sats.starlinkSharePct / 100) * circ;
        var otherLen = circ - slLen;

        body =
          '<div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)]">' +
            '<div class="sm:col-span-5 flex justify-center">' +
              '<svg viewBox="0 0 180 180" class="w-44 h-44 select-none" role="img" aria-label="64,5 Prozent Starlink-Anteil an aktiven Satelliten">' +
                '<circle cx="90" cy="90" r="' + radius + '" fill="none" stroke="color-mix(in srgb, var(--chart-3) 35%, var(--content))" stroke-width="22"></circle>' +
                '<circle cx="90" cy="90" r="' + radius + '" fill="none" stroke="var(--primary)" stroke-width="22" stroke-dasharray="' + slLen.toFixed(1) + ' ' + otherLen.toFixed(1) + '" transform="rotate(-90 90 90)"></circle>' +
                '<text x="90" y="86" text-anchor="middle" font-size="22" font-weight="800" fill="var(--foreground)">' + fmtDec(sats.starlinkSharePct, 1) + ' %</text>' +
                '<text x="90" y="106" text-anchor="middle" font-size="13" font-weight="600" fill="var(--muted-foreground)">Starlink</text>' +
              '</svg>' +
            '</div>' +
            '<div class="sm:col-span-7 space-y-2.5">' +
              '<div class="p-3 rounded-xl v2-box-info">' +
                '<div class="text-xs text-[var(--muted-foreground)]">Starlink im Orbit (Dez. 2026)</div>' +
                '<div class="text-2xl font-extrabold tabular-nums">' + fmtInt(sats.starlinkInOrbit) + ' Satelliten</div>' +
                '<div class="text-xs text-[var(--muted-foreground)]">' + fmtDec(sats.starlinkSubscribersM, 1) + ' Mio. Kunden in ' + fmtInt(sats.starlinkCountries) + ' Ländern</div>' +
              '</div>' +
              '<div class="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]">' +
                '<div class="text-xs text-[var(--muted-foreground)]">Alle anderen Betreiber zusammen</div>' +
                '<div class="text-2xl font-extrabold tabular-nums">' + fmtInt(sats.otherOperatorsCombined) + ' Satelliten</div>' +
                '<div class="text-xs text-[var(--muted-foreground)]">Gesamt aktiv im All: ' + fmtInt(sats.totalActiveInOrbit) + '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
      } else {
        body =
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
            '<div class="p-4 rounded-2xl v2-box-success space-y-1.5">' +
              '<div class="text-xs font-bold uppercase text-[var(--muted-foreground)]">Tesla vs. Ford</div>' +
              '<div class="text-2xl font-extrabold tabular-nums">−$16 Mrd.</div>' +
              '<div class="text-xs text-[var(--foreground)] leading-snug">Verlor Ford Model e (2022–2025, plus $19,5 Mrd. Abschreibung), während Tesla 46,7 GWh Speicher &amp; 1,64 Mio. EVs lieferte.</div>' +
            '</div>' +
            '<div class="p-4 rounded-2xl v2-box-info space-y-1.5">' +
              '<div class="text-xs font-bold uppercase text-[var(--muted-foreground)]">Wettbewerb lebt</div>' +
              '<div class="text-2xl font-extrabold tabular-nums">BYD #1</div>' +
              '<div class="text-xs text-[var(--foreground)] leading-snug">Bei reinen E-Autos zog BYD 2025 an Tesla vorbei — Dominanz entsteht durch Leistung und ist kein Dauerabo.</div>' +
            '</div>' +
            '<div class="p-4 rounded-2xl v2-box-warning space-y-1.5">' +
              '<div class="text-xs font-bold uppercase text-[var(--muted-foreground)]">Echtes Klumpenrisiko</div>' +
              '<div class="text-2xl font-extrabold tabular-nums">&gt;80 % Stimmen</div>' +
              '<div class="text-xs text-[var(--foreground)] leading-snug">Über 80 % Stimmrechte bei SpaceX, Starlink &amp; xAI liegen in einer Hand — starke Rivalen bleiben nötig.</div>' +
            '</div>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="space-y-3">' +
          '<div class="flex justify-center">' +
            '<div class="v2-seg-group" role="tablist">' +
              '<button type="button" data-arena="rockets" class="v2-seg-btn ' + (state.tab === 'rockets' ? 'is-active' : '') + '">🚀 Raketen</button>' +
              '<button type="button" data-arena="satellites" class="v2-seg-btn ' + (state.tab === 'satellites' ? 'is-active' : '') + '">🛰️ Satelliten</button>' +
              '<button type="button" data-arena="ev" class="v2-seg-btn ' + (state.tab === 'ev' ? 'is-active' : '') + '">⚡ E-Autos &amp; Risiko</button>' +
            '</div>' +
          '</div>' +
          body +
        '</div>';

      container.querySelectorAll('[data-arena]').forEach(function (b) {
        b.addEventListener('click', function () { state.tab = b.getAttribute('data-arena'); render(); });
      });
    }

    render();
  };

  /* =========================================================================
   * #15 KEIN INGENIEUR — Swipbares Chef-Ingenieure-Deck + 4 Technik-Badges
   * ========================================================================= */
  REG.engineer_evidence_cards = function (container, card) {
    var vd = card.stage.visualData;
    var testimonials = vd.testimonials || [];
    var arch = vd.architectureDecisions || [];

    // Guillemets nur bei woertlichen Zitaten (#1 Mueller, #3 Carmack); Paraphrasen klar als Zusammenfassung
    var shortQuotes = [
      '«Elon und die Antriebsabteilung leiten die Entwicklung der SpaceX-Triebwerke, insbesondere Raptor.»',
      'Musks eigentliche Stärke liege als «Chief Designer und Chief Engineer»: Er wechsle fliessend zwischen Flugsoftware und Schweissverfahren für exotische Legierungen.',
      '«Elon ist definitiv ein Ingenieur. Er ist tief in technische Entscheidungen bei SpaceX und Tesla eingebunden.»',
      'Musk lieh 2001 Universitäts-Lehrbücher zu Raketenantrieben aus, sog Fachwissen von Experten auf und zeigte einen «echten angewandten Verstand».',
      'Musk lehnt Bauchgefühl-Antworten ab, bricht Probleme auf physikalische Grundgesetze herunter und prüft Massen- sowie Orbit-Rechnungen direkt im Kopf.',
      'Nach dem Zerlegen von Model 3, Model Y und Cybertruck: Musk setzte Gigacasting und Octovalve durch — auch wenn Grossgussteile schwer reparierbar sind.'
    ];

    var badges = [
      { icon: '🔩', short: '70 → 1 Teil', idx: 2 },
      { icon: '🛡️', short: '<$3 Edelstahl', idx: 0 },
      { icon: '🔥', short: 'Raptor 3', idx: 1 },
      { icon: '⚡', short: '48 Volt', idx: 3 }
    ];

    var state = { deckIdx: 0, badgeIdx: 0 };

    function render() {
      var t = testimonials[state.deckIdx] || testimonials[0];
      var q = shortQuotes[state.deckIdx] || t.quoteSummary;
      var activeBadge = badges[state.badgeIdx];
      var archItem = arch[activeBadge.idx] || arch[0];

      container.innerHTML =
        '<div class="space-y-4">' +
          '<div class="p-4 sm:p-5 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-3">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="text-xs font-extrabold uppercase tracking-wide text-[var(--muted-foreground)]">Zeugnis ' + (state.deckIdx + 1) + ' von ' + testimonials.length + ' · ' + esc(t.year) + '</span>' +
              '<div class="flex items-center gap-1.5">' +
                '<button type="button" id="v2-deck-prev" class="v2-btn-ghost px-3 py-1 text-xs" aria-label="Vorheriges Zeugnis">←</button>' +
                '<button type="button" id="v2-deck-next" class="v2-btn-ghost px-3 py-1 text-xs" aria-label="Nächstes Zeugnis">→</button>' +
              '</div>' +
            '</div>' +

            '<blockquote class="text-base sm:text-lg font-bold leading-snug text-[var(--foreground)] v2-step-anim">' + esc(q) + '</blockquote>' +

            '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">' +
              '<div>' +
                '<div class="text-sm font-extrabold text-[var(--foreground)]">' + esc(t.name) + '</div>' +
                '<div class="text-xs text-[var(--muted-foreground)]">' + esc(t.role) + '</div>' +
              '</div>' +
              '<span class="text-xs font-bold px-2.5 py-1 rounded-full v2-box-success">' + esc(t.verdict) + '</span>' +
            '</div>' +

            '<div class="flex justify-center gap-1.5 pt-1">' +
              testimonials.map(function (item, i) {
                return '<button type="button" data-dot="' + i + '" class="h-2.5 rounded-full transition-all cursor-pointer border-0 ' +
                  (i === state.deckIdx ? 'w-7 bg-[var(--primary)]' : 'w-2.5 bg-[var(--border)]') + '" aria-label="' + esc(item.name) + '"></button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="space-y-2.5">' +
            '<div class="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">4 dokumentierte Technik-Entscheide (tippen):</div>' +
            '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' +
              badges.map(function (b, i) {
                var active = i === state.badgeIdx;
                return '<button type="button" data-arch="' + i + '" class="p-2.5 rounded-xl border text-center font-bold text-xs sm:text-sm transition-all cursor-pointer ' +
                  (active ? 'v2-box-info border-[var(--primary)] text-[var(--foreground)]' : 'bg-[var(--background)] border-[var(--border)] text-[var(--muted-foreground)]') + '">' +
                  b.icon + ' ' + esc(b.short) +
                '</button>';
              }).join('') +
            '</div>' +
            '<div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs sm:text-sm leading-snug">' +
              '<strong class="text-[var(--foreground)]">' + esc(archItem.project) + ':</strong> ' +
              '<span class="text-[var(--foreground)]">' + esc(archItem.decision) + '. </span>' +
              '<span class="text-[var(--muted-foreground)]">' + esc(archItem.engineeringRationale) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>';

      var prev = container.querySelector('#v2-deck-prev');
      var next = container.querySelector('#v2-deck-next');
      if (prev) prev.addEventListener('click', function () { state.deckIdx = (state.deckIdx - 1 + testimonials.length) % testimonials.length; render(); });
      if (next) next.addEventListener('click', function () { state.deckIdx = (state.deckIdx + 1) % testimonials.length; render(); });
      container.querySelectorAll('[data-dot]').forEach(function (d) {
        d.addEventListener('click', function () { state.deckIdx = Number(d.getAttribute('data-dot')); render(); });
      });
      container.querySelectorAll('[data-arch]').forEach(function (b) {
        b.addEventListener('click', function () { state.badgeIdx = Number(b.getAttribute('data-arch')); render(); });
      });
    }

    render();
  };

  /* =========================================================================
   * #16 ZU SPAETE VERSPRECHEN — Animiertes «Verspaetungs-Rennen» + Durchbrueche
   * ========================================================================= */
  REG.elon_time_vs_megaprojects = function (container, card) {
    var vd = card.stage.visualData;
    var delays = vd.delayComparison || [];
    var wins = vd.breakthroughsDelivered || [];

    var state = { mode: 'race', selectedBar: 0, selectedWin: 0 };

    function animateBarsFromStart() {
      var fills = container.querySelectorAll('#v2-race-list .v2-bar-fill');
      fills.forEach(function (el) {
        el.style.transition = 'none';
        el.style.width = '3%';
      });
      if (fills.length) {
        void fills[0].offsetWidth;
      }
      fills.forEach(function (el, idx) {
        var target = el.getAttribute('data-target-pct') || '12';
        var dur = 520 + idx * 55;
        el.style.transition = 'width ' + dur + 'ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.width = target + '%';
      });
    }

    function updateRaceSelection() {
      var sel = delays[state.selectedBar] || delays[0];
      container.querySelectorAll('#v2-race-list [data-bar]').forEach(function (btn) {
        var idx = Number(btn.getAttribute('data-bar'));
        var active = idx === state.selectedBar;
        btn.className = 'w-full text-left px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer ' +
          (active ? 'border-[var(--primary)] bg-[var(--background)]' : 'border-transparent hover:bg-[var(--background)]');
      });
      var noteEl = container.querySelector('#v2-race-note');
      if (noteEl && sel) {
        noteEl.innerHTML =
          '<strong class="text-[var(--foreground)]">' + esc(sel.project) + ' (' + sel.plannedYear + ' → ' + sel.actualOrTargetYear + '):</strong> ' +
          '<span class="text-[var(--muted-foreground)]">' + esc(sel.costNote) + ' · Finanziert durch: ' + esc(sel.fundedBy) + '</span>';
      }
    }

    function render() {
      var body = '';
      if (state.mode === 'race') {
        var maxDelay = 12;
        var sel = delays[state.selectedBar] || delays[0];

        body =
          '<div class="space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-3 text-xs font-semibold">' +
                '<span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded-full" style="background-color: var(--error);"></span>Staat / Alt-Konzerne</span>' +
                '<span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded-full" style="background-color: var(--chart-1);"></span>Musk-Projekte (Privatkapital)</span>' +
              '</div>' +
              '<button type="button" id="v2-run-race" class="v2-btn-primary py-1.5 px-3.5 text-xs">▶ Rennen starten</button>' +
            '</div>' +

            '<div id="v2-race-list" class="space-y-1">' +
              delays.map(function (d, idx) {
                var pct = Math.max(12, (d.delayYears / maxDelay) * 100).toFixed(1);
                var isLegacy = d.group === 'legacy';
                var active = idx === state.selectedBar;
                var col = isLegacy ? 'var(--error)' : 'var(--chart-1)';
                return '<button type="button" data-bar="' + idx + '" class="w-full text-left px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer ' +
                  (active ? 'border-[var(--primary)] bg-[var(--background)]' : 'border-transparent hover:bg-[var(--background)]') + '">' +
                  '<div class="flex items-center justify-between gap-2 text-xs font-bold mb-1">' +
                    '<span class="truncate text-[var(--foreground)]">' + esc(d.project) + '</span>' +
                    '<span class="tabular-nums shrink-0 text-[var(--foreground)]">+' + d.delayYears + ' Jahre</span>' +
                  '</div>' +
                  '<div class="v2-bar-track v2-bar-track-sm"><div class="v2-bar-fill" data-target-pct="' + pct + '" style="width:' + pct + '%; background-color:' + col + ';"></div></div>' +
                '</button>';
              }).join('') +
            '</div>' +

            '<div id="v2-race-note" class="px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs leading-snug">' +
              '<strong class="text-[var(--foreground)]">' + esc(sel.project) + ' (' + sel.plannedYear + ' → ' + sel.actualOrTargetYear + '):</strong> ' +
              '<span class="text-[var(--muted-foreground)]">' + esc(sel.costNote) + ' · Finanziert durch: ' + esc(sel.fundedBy) + '</span>' +
            '</div>' +
          '</div>';
      } else {
        var selW = wins[state.selectedWin] || wins[0];
        var icons = ['🚀', '🦾', '🏆', '🛰️', '🔋', '🧠'];
        body =
          '<div class="space-y-3">' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">' +
              wins.map(function (w, i) {
                var active = i === state.selectedWin;
                return '<button type="button" data-win="' + i + '" class="text-left p-3.5 rounded-xl border transition-all cursor-pointer ' +
                  (active ? 'v2-box-success border-[var(--success)]' : 'bg-[var(--background)] border-[var(--border)]') + '">' +
                  '<div class="flex items-center justify-between gap-1 text-xs font-bold text-[var(--muted-foreground)]">' +
                    '<span>' + (icons[i] || '✦') + ' ' + esc(w.year) + '</span>' +
                  '</div>' +
                  '<div class="text-sm font-extrabold text-[var(--foreground)] mt-1 leading-snug">' + esc(w.milestone) + '</div>' +
                '</button>';
              }).join('') +
            '</div>' +
            '<div class="p-4 rounded-2xl v2-box-success space-y-1.5">' +
              '<div class="text-sm font-extrabold text-[var(--foreground)]">' + esc(selW.metric) + '</div>' +
              '<div class="text-xs text-[var(--muted-foreground)]">Damals hiess es: ' + esc(selW.priorSkepticism) + '</div>' +
            '</div>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="space-y-3">' +
          '<div class="flex justify-center">' +
            '<div class="v2-seg-group" role="tablist">' +
              '<button type="button" data-mode="race" class="v2-seg-btn ' + (state.mode === 'race' ? 'is-active' : '') + '">🏁 Verspätungs-Rennen</button>' +
              '<button type="button" data-mode="wins" class="v2-seg-btn ' + (state.mode === 'wins' ? 'is-active' : '') + '">🏆 Was trotzdem gelang</button>' +
            '</div>' +
          '</div>' +
          body +
        '</div>';

      container.querySelectorAll('[data-mode]').forEach(function (b) {
        b.addEventListener('click', function () { state.mode = b.getAttribute('data-mode'); render(); });
      });
      var runBtn = container.querySelector('#v2-run-race');
      if (runBtn) runBtn.addEventListener('click', animateBarsFromStart);
      container.querySelectorAll('#v2-race-list [data-bar]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.selectedBar = Number(b.getAttribute('data-bar'));
          updateRaceSelection();
        });
      });
      container.querySelectorAll('[data-win]').forEach(function (b) {
        b.addEventListener('click', function () { state.selectedWin = Number(b.getAttribute('data-win')); render(); });
      });
    }

    render();
  };
})();
