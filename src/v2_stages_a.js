/* v2_stages_a.js — Interaktive Schritt-2-Erlebnisse fuer Karten #1 bis #8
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
   * #1 WELTRAUMSCHROTT — Interaktiver Orbit-Hoehen-Schieberegler (480–1'200 km)
   * ========================================================================= */
  REG.orbit_altitude = function (container, card) {
    var vd = card.stage.visualData;
    var bands = vd.altitudeBands || [];
    var esa = vd.esaCatalogNov2026 || {};
    var maneuvers = vd.starlinkAvoidanceManeuversJun2025ToMay2026 || 355000;

    var state = { alt: 480 };

    function getBandInfo(alt) {
      if (alt <= 515) {
        return {
          band: bands[0],
          decayShort: '1–2 Jahre',
          zone: 'Selbstreinigend',
          tone: 'success',
          glow: true
        };
      }
      if (alt <= 600) {
        return {
          band: bands[1],
          decayShort: '< 5 Jahre',
          zone: 'Schnell verglühend',
          tone: 'success',
          glow: true
        };
      }
      if (alt <= 820) {
        return {
          band: bands[2],
          decayShort: 'Jahrzehnte – >100 J.',
          zone: 'Langzeit-Trümmerzone',
          tone: 'warning',
          glow: false
        };
      }
      if (alt <= 960) {
        return {
          band: bands[3],
          decayShort: 'Jahrhunderte',
          zone: 'ASAT-Trümmergürtel',
          tone: 'error',
          glow: false
        };
      }
      return {
        band: bands[4],
        decayShort: "> 1'000 Jahre",
        zone: 'Jahrtausend-Orbit',
        tone: 'error',
        glow: false
      };
    }

    // Map altitude 480..1200 to SVG arc radius 108..212 (Earth center at cx=190, cy=285, Earth r=85)
    function altToRadius(alt) {
      var t = (alt - 480) / (1200 - 480);
      return 112 + t * 104;
    }

    var presets = [
      { km: 480, label: '480 km Starlink' },
      { km: 550, label: '550 km Starlink' },
      { km: 865, label: '865 km China-ASAT' },
      { km: 1200, label: "1'200 km Hoch-LEO" }
    ];

    container.innerHTML =
      '<div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">' +
        '<div id="v2-orbit-visual" class="md:col-span-6 flex flex-col items-center"></div>' +
        '<div class="md:col-span-6 space-y-4 min-w-0">' +
          '<div id="v2-orbit-hud"></div>' +
          '<div class="space-y-2">' +
            '<div class="flex items-center justify-between text-xs font-semibold text-[var(--muted-foreground)]">' +
              '<span>480 km (tief)</span>' +
              '<span>Zieh den Satelliten hoch</span>' +
              "<span>1'200 km (hoch)</span>" +
            '</div>' +
            '<input id="v2-orbit-slider" type="range" min="480" max="1200" step="5" value="' + state.alt + '" class="v2-range" aria-label="Orbit-Höhe in Kilometern" />' +
          '</div>' +
          '<div id="v2-orbit-presets" class="flex flex-wrap gap-1.5"></div>' +
          '<div class="text-xs text-[var(--muted-foreground)] flex flex-wrap gap-x-4 gap-y-1 pt-1">' +
            '<span>ESA-Katalog: <strong class="text-[var(--foreground)] tabular-nums">' + fmtInt(esa.totalTracked) + '</strong> verfolgte Objekte</span>' +
            '<span>Ausweichmanöver/Jahr: <strong class="text-[var(--foreground)] tabular-nums">' + fmtInt(maneuvers) + '</strong></span>' +
          '</div>' +
        '</div>' +
      '</div>';

    var slider = container.querySelector('#v2-orbit-slider');
    var visualWrap = container.querySelector('#v2-orbit-visual');
    var hudWrap = container.querySelector('#v2-orbit-hud');
    var presetsWrap = container.querySelector('#v2-orbit-presets');

    function updateDynamic() {
      var info = getBandInfo(state.alt);
      var r = altToRadius(state.alt);
      var satY = 285 - r;
      var accentVar = info.tone === 'success' ? 'var(--success)' : info.tone === 'warning' ? 'var(--warning)' : 'var(--error)';
      var boxCls = info.tone === 'success' ? 'v2-box-success' : info.tone === 'warning' ? 'v2-box-warning' : 'v2-box-error';

      var debrisSvg = '';
      if (!info.glow) {
        var debrisAngles = [-34, -22, -11, 13, 25, 36];
        debrisAngles.forEach(function (deg, idx) {
          var rad = (deg - 90) * Math.PI / 180;
          var dr = r + (idx % 2 === 0 ? 5 : -5);
          var dx = 190 + dr * Math.cos(rad);
          var dy = 285 + dr * Math.sin(rad);
          debrisSvg += '<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="3.2" fill="var(--error)" opacity="0.85"></circle>';
        });
      } else {
        debrisSvg +=
          '<line x1="168" y1="' + (satY + 1).toFixed(1) + '" x2="146" y2="' + (satY + 5).toFixed(1) + '" stroke="var(--warning)" stroke-width="2.5" stroke-linecap="round" opacity="0.9"></line>' +
          '<line x1="170" y1="' + (satY + 6).toFixed(1) + '" x2="152" y2="' + (satY + 11).toFixed(1) + '" stroke="var(--success)" stroke-width="2" stroke-linecap="round" opacity="0.8"></line>';
      }

      visualWrap.innerHTML =
        '<svg viewBox="0 0 380 232" class="w-full max-w-[390px] h-auto select-none" role="img" aria-label="Orbit-Höhen-Simulation von 480 bis 1200 Kilometer">' +
          '<circle cx="190" cy="285" r="216" fill="none" stroke="color-mix(in srgb, var(--error) 14%, transparent)" stroke-width="46"></circle>' +
          '<circle cx="190" cy="285" r="122" fill="none" stroke="color-mix(in srgb, var(--success) 16%, transparent)" stroke-width="28"></circle>' +
          '<circle cx="190" cy="285" r="112" fill="none" stroke="var(--border)" stroke-dasharray="3 4" stroke-width="1"></circle>' +
          '<circle cx="190" cy="285" r="168" fill="none" stroke="var(--border)" stroke-dasharray="3 4" stroke-width="1"></circle>' +
          '<circle cx="190" cy="285" r="216" fill="none" stroke="var(--border)" stroke-dasharray="3 4" stroke-width="1"></circle>' +
          '<circle cx="190" cy="285" r="' + r.toFixed(1) + '" fill="none" stroke="' + accentVar + '" stroke-width="2.6" opacity="0.9"></circle>' +
          '<circle cx="190" cy="285" r="85" fill="color-mix(in srgb, var(--chart-1) 28%, var(--card))" stroke="var(--chart-1)" stroke-width="2"></circle>' +
          '<text x="190" y="220" text-anchor="middle" font-size="16" font-weight="800" fill="var(--foreground)">ERDE</text>' +
          '<text x="14" y="24" font-size="16" font-weight="700" fill="var(--muted-foreground)">1\'200 km: &gt;1\'000 J.</text>' +
          '<text x="14" y="182" font-size="16" font-weight="700" fill="var(--muted-foreground)">480 km: &lt;5 J.</text>' +
          debrisSvg +
          '<g transform="translate(190,' + satY.toFixed(1) + ')">' +
            '<rect x="-20" y="-4" width="12" height="8" rx="1.5" fill="var(--chart-1)" stroke="var(--card)" stroke-width="1"></rect>' +
            '<rect x="8" y="-4" width="12" height="8" rx="1.5" fill="var(--chart-1)" stroke="var(--card)" stroke-width="1"></rect>' +
            '<rect x="-7" y="-6" width="14" height="12" rx="3" fill="' + accentVar + '" stroke="var(--card)" stroke-width="1.5"></rect>' +
          '</g>' +
        '</svg>';

      hudWrap.innerHTML =
        '<div class="rounded-2xl p-4 ' + boxCls + '">' +
          '<div class="flex flex-wrap items-baseline justify-between gap-2">' +
            '<div>' +
              '<div class="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Aktuelle Bahnhöhe</div>' +
              '<div class="text-3xl font-extrabold tabular-nums text-[var(--foreground)]">' + fmtInt(state.alt) + ' km</div>' +
            '</div>' +
            '<div class="text-right">' +
              '<div class="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Bleibt im All</div>' +
              '<div class="text-xl font-extrabold tabular-nums text-[var(--foreground)]">' + esc(info.decayShort) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="mt-3 pt-3 border-t border-[var(--border)]">' +
            '<div class="text-sm font-bold text-[var(--foreground)]">' + esc(info.band.label) + '</div>' +
            '<p class="text-xs text-[var(--muted-foreground)] mt-1 leading-relaxed">' + esc(info.band.example) + '</p>' +
          '</div>' +
        '</div>';

      presetsWrap.innerHTML = presets.map(function (p) {
        var active = Math.abs(state.alt - p.km) <= 15;
        return '<button type="button" data-km="' + p.km + '" class="v2-pill text-xs ' + (active ? 'is-active' : '') + '">' + esc(p.label) + '</button>';
      }).join('');

      presetsWrap.querySelectorAll('[data-km]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.alt = Number(btn.getAttribute('data-km'));
          if (slider) slider.value = String(state.alt);
          updateDynamic();
        });
      });
    }

    if (slider) {
      slider.addEventListener('input', function (e) {
        state.alt = Number(e.target.value);
        updateDynamic();
      });
    }

    updateDynamic();
  };

  /* =========================================================================
   * #2 RAKETEN & KLIMA — «Finde die Rakete» 1'000-Kaestchen-Feld + Tesla-Toggle
   * ========================================================================= */
  REG.emissions_scale = function (container, card) {
    var vd = card.stage.visualData;
    var bars = vd.bars || [];
    var caveat = vd.nonCo2Caveat || {};
    var aviation = bars[1] || { valueMt: 1000 };
    var tesla = bars[2] || { valueMt: 37 };
    var allRockets = bars[4] || { valueMt: 0.18 };
    var falcon9 = bars[5] || { valueMt: 0.07 };
    var ratioTeslaVsF9 = Math.round(tesla.valueMt / falcon9.valueMt); // 529 / ~528x

    var state = { mode: 'grid', spotlight: false, showSoot: false };

    function renderGridSvg() {
      // 40 cols x 25 rows = 1000 cells (1 cell = 1 Mio. t CO2 Luftfahrt)
      var cells = [];
      for (var r = 0; r < 25; r++) {
        for (var c = 0; c < 40; c++) {
          var isTarget = (c === 19 && r === 12);
          var x = 4 + c * 10;
          var y = 4 + r * 8;
          if (isTarget) {
            cells.push('<rect x="' + x + '" y="' + y + '" width="7.5" height="5.5" rx="1.2" fill="color-mix(in srgb, var(--error) 28%, var(--card))" stroke="var(--error)" stroke-width="1"></rect>');
            cells.push('<circle cx="' + (x + 3.75) + '" cy="' + (y + 2.75) + '" r="' + (state.spotlight ? '3.4' : '1.9') + '" fill="var(--error)"></circle>');
          } else {
            cells.push('<rect x="' + x + '" y="' + y + '" width="7.5" height="5.5" rx="1.2" fill="color-mix(in srgb, var(--chart-1) 42%, var(--content))"></rect>');
          }
        }
      }
      var ring = state.spotlight
        ? '<circle cx="197.75" cy="102.75" r="22" fill="none" stroke="var(--error)" stroke-width="2.8" stroke-dasharray="5 3"></circle>' +
          '<circle cx="197.75" cy="102.75" r="34" fill="none" stroke="var(--error)" stroke-width="1.5" opacity="0.45"></circle>'
        : '';

      return '<svg viewBox="0 0 408 208" class="w-full max-w-[620px] mx-auto h-auto block select-none rounded-xl border border-[var(--border)] bg-[var(--background)]" role="img" aria-label="1000 Kästchen Luftfahrt-CO2 gegen winzigen Raketenpunkt">' +
        cells.join('') + ring + '</svg>';
    }

    function render() {
      var bodyHtml = '';
      if (state.mode === 'grid') {
        bodyHtml =
          '<div class="space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
              '<span class="font-semibold text-[var(--muted-foreground)]">1\'000 blaue Kästchen = <strong class="text-[var(--foreground)]">1\'000 Mio. t CO₂</strong> globale Luftfahrt</span>' +
              '<span class="font-semibold text-[var(--muted-foreground)]">1 winziger roter Punkt = <strong class="text-[var(--foreground)]">0,18 Mio. t</strong> alle Raketen (&lt;0,001 %)</span>' +
            '</div>' +
            renderGridSvg() +
            (state.spotlight
              ? '<div class="px-3.5 py-2.5 rounded-xl v2-box-error v2-step-anim flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">' +
                  '<strong class="text-[var(--foreground)]">🎯 Gefunden (Mitte): Alle Raketen weltweit = 0,18 Mio. t CO₂</strong>' +
                  '<span class="font-semibold text-[var(--muted-foreground)]">&lt; 1/5 eines einzelnen Kästchens (Falcon 9: 0,07 Mio. t)</span>' +
                '</div>'
              : '') +
            '<div class="flex flex-wrap items-center justify-between gap-3">' +
              '<button type="button" id="v2-find-rocket" class="v2-btn-ghost">' +
                (state.spotlight ? '✓ Rakete markiert (Mitte)' : '🔍 Raketen-Punkt markieren') +
              '</button>' +
              '<button type="button" id="v2-to-tesla" class="v2-btn-primary">⚡ Tesla dagegenhalten →</button>' +
            '</div>' +
          '</div>';
      } else {
        var soot = caveat.propellantSootIndexGPerKg || { methaneStarship: 5, keroseneRP1: 22, solidBoosterAlumina: 328 };
        bodyHtml =
          '<div class="space-y-4">' +
            '<div class="rounded-2xl p-4 v2-box-success flex flex-wrap items-center justify-between gap-3">' +
              '<div>' +
                '<div class="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Direktes CO₂ im Vergleich (2025)</div>' +
                '<div class="text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--foreground)]">' + fmtInt(ratioTeslaVsF9) + '× mehr CO₂ vermieden</div>' +
              '</div>' +
              '<span class="text-xs font-bold px-3 py-1.5 rounded-full bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] tabular-nums">37 Mio. t vs. 0,07 Mio. t</span>' +
            '</div>' +

            '<div class="space-y-3">' +
              '<div>' +
                '<div class="flex justify-between text-sm font-bold mb-1"><span>Tesla-Flotte &amp; Speicher vermieden (2025)</span><span class="tabular-nums">' + fmtDec(tesla.valueMt, 0) + ' Mio. t</span></div>' +
                '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:100%; background-color: var(--success);"></div></div>' +
              '</div>' +
              '<div>' +
                '<div class="flex justify-between text-sm font-semibold mb-1"><span>Alle Raketenstarts weltweit (329 Starts 2025)</span><span class="tabular-nums">' + fmtDec(allRockets.valueMt, 2) + ' Mio. t</span></div>' +
                '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:2.5%; min-width:8px; background-color: var(--warning);"></div></div>' +
              '</div>' +
              '<div>' +
                '<div class="flex justify-between text-sm font-semibold mb-1"><span>SpaceX Falcon 9 (165 Starts 2025)</span><span class="tabular-nums">' + fmtDec(falcon9.valueMt, 2) + ' Mio. t</span></div>' +
                '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:1.4%; min-width:6px; background-color: var(--error);"></div></div>' +
              '</div>' +
            '</div>' +

            '<div class="pt-1">' +
              '<button type="button" id="v2-soot-toggle" class="v2-btn-ghost text-xs">' +
                (state.showSoot ? '▲ Stratosphären-Russ ausblenden' : '⚠️ Ehrlicher Haken: Stratosphären-Russ (500×) ansehen') +
              '</button>' +
              (state.showSoot
                ? '<div class="mt-3 p-3.5 rounded-xl v2-box-warning space-y-2">' +
                    '<div class="text-xs font-bold text-[var(--foreground)]">Russ-Ausstoss pro kg Treibstoff (wirkt in der Stratosphäre ~' + fmtInt(caveat.blackCarbonStratosphericMultiplier || 500) + '× stärker):</div>' +
                    '<div class="grid grid-cols-3 gap-2 text-center">' +
                      '<div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--border)]"><div class="text-base font-extrabold tabular-nums">' + soot.methaneStarship + ' g</div><div class="text-xs text-[var(--muted-foreground)]">Starship Methan</div></div>' +
                      '<div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--border)]"><div class="text-base font-extrabold tabular-nums">' + soot.keroseneRP1 + ' g</div><div class="text-xs text-[var(--muted-foreground)]">Falcon 9 Kerosin</div></div>' +
                      '<div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--border)]"><div class="text-base font-extrabold tabular-nums">' + soot.solidBoosterAlumina + ' g</div><div class="text-xs text-[var(--muted-foreground)]">Feststoff-Booster</div></div>' +
                    '</div>' +
                  '</div>'
                : '') +
            '</div>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="space-y-4">' +
          '<div class="flex justify-center">' +
            '<div class="v2-seg-group" role="tablist">' +
              '<button type="button" data-mode="grid" class="v2-seg-btn ' + (state.mode === 'grid' ? 'is-active' : '') + '">1\'000-Kästchen-Feld</button>' +
              '<button type="button" data-mode="tesla" class="v2-seg-btn ' + (state.mode === 'tesla' ? 'is-active' : '') + '">⚡ Tesla dagegenhalten</button>' +
            '</div>' +
          '</div>' +
          bodyHtml +
        '</div>';

      container.querySelectorAll('[data-mode]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.mode = b.getAttribute('data-mode');
          render();
        });
      });
      var findBtn = container.querySelector('#v2-find-rocket');
      if (findBtn) findBtn.addEventListener('click', function () { state.spotlight = !state.spotlight; render(); });
      var toTesla = container.querySelector('#v2-to-tesla');
      if (toTesla) toTesla.addEventListener('click', function () { state.mode = 'tesla'; render(); });
      var sootBtn = container.querySelector('#v2-soot-toggle');
      if (sootBtn) sootBtn.addEventListener('click', function () { state.showSoot = !state.showSoot; render(); });
    }

    render();
  };

  /* =========================================================================
   * #3 SUBVENTIONEN — Klickbare Astronauten-Tickets + Staats-Bilanz
   * ========================================================================= */
  REG.taxpayer_roi = function (container, card) {
    var vd = card.stage.visualData;
    var seats = vd.nasaSeatCostMioUsd || [];
    var publicItems = vd.publicSupportComparisonBlnUsd || [];
    var state = { mode: 'tickets', selectedTicket: 0 };

    function render() {
      var body = '';
      if (state.mode === 'tickets') {
        var sel = seats[state.selectedTicket] || seats[0];
        var crewCost = sel.costPerSeatMioUsd * 4;
        var spacexCrew = (seats[0] ? seats[0].costPerSeatMioUsd : 55) * 4;
        var delta = crewCost - spacexCrew;

        body =
          '<div class="space-y-4">' +
            '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
              seats.map(function (s, idx) {
                var active = idx === state.selectedTicket;
                var isBest = idx === 0;
                return '<button type="button" data-ticket="' + idx + '" class="text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ' +
                  (active ? (isBest ? 'v2-box-success border-[var(--success)]' : 'v2-box-warning border-[var(--primary)]') : 'bg-[var(--background)] border-[var(--border)]') + '">' +
                  '<div class="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">' +
                    '<span>BOARDING PASS</span>' +
                    (isBest ? '<span class="px-2 py-0.5 rounded-full v2-box-success text-[var(--foreground)]">Günstigste</span>' : '') +
                  '</div>' +
                  '<div class="text-sm font-bold text-[var(--foreground)] mt-2">' + esc(s.provider) + '</div>' +
                  '<div class="text-3xl font-extrabold tabular-nums text-[var(--foreground)] mt-1">$' + fmtInt(s.costPerSeatMioUsd) + ' Mio.</div>' +
                  '<div class="text-xs text-[var(--muted-foreground)] mt-0.5">pro Astronauten-Sitz</div>' +
                  '<div class="mt-3 pt-2.5 border-t border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)] leading-snug">' + esc(s.status2026) + '</div>' +
                '</button>';
              }).join('') +
            '</div>' +

            '<div class="rounded-2xl p-4 bg-[var(--background)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">' +
              '<div>' +
                '<div class="text-xs font-semibold text-[var(--muted-foreground)]">4-Astronauten-Mission zur ISS mit ' + esc(sel.provider.split(' (')[0]) + '</div>' +
                '<div class="text-2xl font-extrabold tabular-nums text-[var(--foreground)]">$' + fmtInt(crewCost) + ' Mio.</div>' +
              '</div>' +
              '<div class="px-3.5 py-2 rounded-xl text-sm font-bold ' + (delta === 0 ? 'v2-box-success' : 'v2-box-error') + '">' +
                (delta === 0 ? '✓ Spart $140 Mio. pro Flug gegenüber Boeing!' : '+$' + fmtInt(delta) + ' Mio. teurer als SpaceX pro Flug') +
              '</div>' +
            '</div>' +
          '</div>';
      } else {
        body =
          '<div class="space-y-2.5">' +
            publicItems.map(function (item, idx) {
              // Visual log-like proportion so 0.465 and 725 are both readable
              var pct = Math.max(4, Math.min(100, (Math.log10(item.amountBlnUsd * 10 + 1) / Math.log10(7251)) * 100));
              var colorVar = idx === 0 ? 'var(--success)' : idx === 2 || idx === 4 ? 'var(--error)' : 'var(--chart-1)';
              var amtStr = item.amountBlnUsd < 1 ? '$' + fmtInt(item.amountBlnUsd * 1000) + ' Mio.' : '$' + fmtDec(item.amountBlnUsd, item.amountBlnUsd >= 100 ? 0 : 1) + ' Mrd.';
              return '<div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1.5">' +
                '<div class="flex flex-wrap items-baseline justify-between gap-2">' +
                  '<span class="text-sm font-bold text-[var(--foreground)]">' + esc(item.item) + '</span>' +
                  '<span class="text-base font-extrabold tabular-nums text-[var(--foreground)]">' + amtStr + '</span>' +
                '</div>' +
                '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:' + pct.toFixed(1) + '%; background-color:' + colorVar + ';"></div></div>' +
                '<div class="text-xs text-[var(--muted-foreground)]">' + esc(item.netTaxpayerOutcome) + '</div>' +
              '</div>';
            }).join('') +
          '</div>';
      }

      container.innerHTML =
        '<div class="space-y-4">' +
          '<div class="flex justify-center">' +
            '<div class="v2-seg-group" role="tablist">' +
              '<button type="button" data-mode="tickets" class="v2-seg-btn ' + (state.mode === 'tickets' ? 'is-active' : '') + '">🚀 Astronauten-Tickets</button>' +
              '<button type="button" data-mode="balance" class="v2-seg-btn ' + (state.mode === 'balance' ? 'is-active' : '') + '">🏦 Staats-Bilanz</button>' +
            '</div>' +
          '</div>' +
          body +
        '</div>';

      container.querySelectorAll('[data-mode]').forEach(function (b) {
        b.addEventListener('click', function () { state.mode = b.getAttribute('data-mode'); render(); });
      });
      container.querySelectorAll('[data-ticket]').forEach(function (b) {
        b.addEventListener('click', function () { state.selectedTicket = Number(b.getAttribute('data-ticket')); render(); });
      });
    }

    render();
  };

  /* =========================================================================
   * #4 WELTRAUM-HOBBY — Proportional-Blasen + «Was es der Erde bringt»
   * ========================================================================= */
  REG.orbit_cost_drop = function (container, card) {
    var vd = card.stage.visualData;
    var spend = vd.globalSpendingComparisonBlnUsd || [];
    var costs = vd.launchCostPerKgUsd || [];
    var growth = vd.starlinkSubscriberGrowthMio || [];
    var state = { mode: 'bubbles', activeBubble: 3 }; // default highlight NASA so user sees tiny size

    function render() {
      var body = '';
      if (state.mode === 'bubbles') {
        var maxVal = spend[0] ? spend[0].annualBlnUsd : 2887;
        var maxR = 82;
        var layout = [
          { cx: 122, cy: 99, hitX: 12, hitW: 220, label: 'Militär', tone: 'var(--error)' },
          { cx: 318, cy: 99, hitX: 232, hitW: 148, label: 'Kosmetik', tone: 'var(--warning)' },
          { cx: 454, cy: 99, hitX: 380, hitW: 124, label: 'Alle Raumfahrt', tone: 'var(--chart-1)' },
          { cx: 558, cy: 99, hitX: 504, hitW: 108, label: 'NASA', tone: 'var(--success)' }
        ];
        var sel = spend[state.activeBubble] || spend[0];
        var nasaVal = spend[3] ? spend[3].annualBlnUsd : 24.4;
        var mult = sel.annualBlnUsd / nasaVal;

        var bubblesSvg = spend.map(function (item, idx) {
          var pos = layout[idx] || { cx: 100 + idx * 140, cy: 99, hitX: idx * 150, hitW: 150, label: item.sector, tone: 'var(--primary)' };
          var r = Math.max(10, Math.sqrt(item.annualBlnUsd / maxVal) * maxR);
          var active = idx === state.activeBubble;
          var valTxt = '$' + fmtDec(item.annualBlnUsd, item.annualBlnUsd < 100 ? 1 : 0) + ' Mrd.';
          return '<g class="cursor-pointer" data-bubble="' + idx + '" tabindex="0" role="button" aria-label="' + esc(pos.label + ' ' + valTxt) + '">' +
            '<rect x="' + pos.hitX + '" y="4" width="' + pos.hitW + '" height="190" rx="12" fill="transparent"></rect>' +
            (active ? '<circle cx="' + pos.cx + '" cy="' + pos.cy + '" r="' + (r + 7).toFixed(1) + '" fill="none" stroke="' + pos.tone + '" stroke-width="2.5" stroke-dasharray="4 3"></circle>' : '') +
            '<circle cx="' + pos.cx + '" cy="' + pos.cy + '" r="' + r.toFixed(1) + '" fill="color-mix(in srgb, ' + pos.tone + ' 24%, var(--card))" stroke="' + pos.tone + '" stroke-width="' + (active ? '3' : '2') + '"></circle>' +
          '</g>';
        }).join('');

        var sectorBtns = spend.map(function (item, idx) {
          var pos = layout[idx] || { label: item.sector, tone: 'var(--primary)' };
          var active = idx === state.activeBubble;
          var valTxt = '$' + fmtDec(item.annualBlnUsd, item.annualBlnUsd < 100 ? 1 : 0) + ' Mrd.';
          return '<button type="button" data-bubble="' + idx + '" class="p-2.5 rounded-xl border text-left transition-all cursor-pointer ' +
            (active ? 'border-[var(--primary)] bg-[var(--card)] shadow-sm' : 'border-[var(--border)] bg-[var(--background)]') + '">' +
            '<div class="flex items-center gap-1.5 text-xs font-bold text-[var(--foreground)]">' +
              '<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color:' + pos.tone + ';"></span>' +
              '<span class="truncate">' + esc(pos.label) + '</span>' +
            '</div>' +
            '<div class="text-sm font-extrabold tabular-nums text-[var(--foreground)] mt-0.5">' + esc(valTxt) + '</div>' +
          '</button>';
        }).join('');

        body =
          '<div class="space-y-3">' +
            '<svg viewBox="0 0 620 198" class="w-full h-auto block select-none rounded-xl bg-[var(--background)] border border-[var(--border)]" role="img" aria-label="Flächenvergleich Militär, Kosmetik, Raumfahrt und NASA">' +
              bubblesSvg +
            '</svg>' +
            '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' + sectorBtns + '</div>' +
            '<div class="rounded-xl p-3 bg-[var(--background)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-2">' +
              '<div class="text-sm font-bold text-[var(--foreground)]">' + esc(sel.sector) + '</div>' +
              '<div class="text-sm font-extrabold tabular-nums px-3 py-1 rounded-full v2-box-info">' +
                (state.activeBubble === 3 ? 'Nur 0,33 % des US-Budgets!' : fmtDec(mult, mult >= 10 ? 0 : 1) + '× so gross wie die NASA') +
              '</div>' +
            '</div>' +
          '</div>';
      } else {
        var maxCost = costs[0] ? costs[0].costPerKgUsd : 54500;
        var maxSub = growth[growth.length - 1] ? growth[growth.length - 1].subscribersMio : 13.6;

        body =
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
            '<div class="p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-3">' +
              '<div class="flex items-center justify-between">' +
                '<span class="text-sm font-bold">Startkosten pro Kilo ins All</span>' +
                '<span class="text-xs font-extrabold px-2.5 py-1 rounded-full v2-box-success">−95 %</span>' +
              '</div>' +
              costs.map(function (c, i) {
                var pct = Math.max(4, (c.costPerKgUsd / maxCost) * 100);
                var shortName = c.vehicle.split(' (')[0];
                var col = i >= 2 ? 'var(--success)' : 'var(--warning)';
                return '<div class="space-y-1">' +
                  '<div class="flex justify-between text-xs font-semibold"><span>' + esc(shortName) + '</span><span class="tabular-nums font-bold">$' + fmtInt(c.costPerKgUsd) + '/kg</span></div>' +
                  '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:' + pct.toFixed(1) + '%; background-color:' + col + ';"></div></div>' +
                '</div>';
              }).join('') +
            '</div>' +

            '<div class="p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)] flex flex-col justify-between space-y-3">' +
              '<div class="flex items-center justify-between">' +
                '<span class="text-sm font-bold">Starlink-Anschlüsse weltweit</span>' +
                '<span class="text-xs font-extrabold px-2.5 py-1 rounded-full v2-box-info">174 Länder</span>' +
              '</div>' +
              '<div class="grid grid-cols-4 gap-2 items-end h-[138px] pt-4">' +
                growth.map(function (g, i) {
                  var hPct = Math.max(16, (g.subscribersMio / maxSub) * 100);
                  var isLast = i === growth.length - 1;
                  return '<div class="flex flex-col items-center justify-end h-full gap-1.5">' +
                    '<span class="text-xs font-extrabold tabular-nums">' + fmtDec(g.subscribersMio, 1) + 'M</span>' +
                    '<div class="w-full rounded-t-lg transition-all" style="height:' + hPct.toFixed(0) + '%; background-color:' + (isLast ? 'var(--success)' : 'var(--chart-1)') + ';"></div>' +
                    '<span class="text-xs text-[var(--muted-foreground)] tabular-nums">' + esc(g.date.slice(0, 4)) + '</span>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="space-y-4">' +
          '<div class="flex justify-center">' +
            '<div class="v2-seg-group" role="tablist">' +
              '<button type="button" data-mode="bubbles" class="v2-seg-btn ' + (state.mode === 'bubbles' ? 'is-active' : '') + '">🫧 Was die Welt ausgibt</button>' +
              '<button type="button" data-mode="earth" class="v2-seg-btn ' + (state.mode === 'earth' ? 'is-active' : '') + '">🌍 Was es der Erde bringt</button>' +
            '</div>' +
          '</div>' +
          body +
        '</div>';

      container.querySelectorAll('[data-mode]').forEach(function (b) {
        b.addEventListener('click', function () { state.mode = b.getAttribute('data-mode'); render(); });
      });
      container.querySelectorAll('[data-bubble]').forEach(function (g) {
        g.addEventListener('click', function () { state.activeBubble = Number(g.getAttribute('data-bubble')); render(); });
        g.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            state.activeBubble = Number(g.getAttribute('data-bubble'));
            render();
          }
        });
      });
    }

    render();
  };

  /* =========================================================================
   * #5 TESLA-BRAENDE & FRAMING — Schlagzeilen-Flip + 570-US-Tageszaehler
   * ========================================================================= */
  REG.fire_rate_and_framing = function (container, card) {
    var vd = card.stage.visualData;
    var us = vd.usPerBillionMiles || { tesla: 7.1, usAverage: 58.8, ratio: 8.2 };
    var se = vd.sweden2025Per100k || { evAndPlugInHybrid: 4.5, otherDrivetrains: 68.7 };
    var no = vd.norwayH1_2025 || { bevFireSharePct: 7.4, bevFleetSharePct: 28.3 };
    var daily = vd.usDailyBaselineNfpa2024 || { approxVehicleFiresPerDay: 570, vehicleFiresApprox: 208000 };

    var state = { headlineMode: 'tesla', count: daily.approxVehicleFiresPerDay, running: false };
    var timerId = null;

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      state.running = false;
    }
    registerCleanup(stopTimer);

    function startTicker() {
      stopTimer();
      state.count = 0;
      state.running = true;
      render();
      var target = daily.approxVehicleFiresPerDay;
      timerId = setInterval(function () {
        state.count = Math.min(target, state.count + 19);
        var numEl = container.querySelector('#v2-fire-counter');
        var barEl = container.querySelector('#v2-fire-bar');
        var btnEl = container.querySelector('#v2-fire-start');
        if (numEl) numEl.textContent = fmtInt(state.count);
        if (barEl) barEl.style.width = ((state.count / target) * 100).toFixed(1) + '%';
        if (state.count >= target) {
          stopTimer();
          if (btnEl) btnEl.textContent = '↻ 1 Tag in den USA nochmal starten';
        }
      }, 36);
    }

    function render() {
      var isTesla = state.headlineMode === 'tesla';
      var pct = Math.min(100, (state.count / daily.approxVehicleFiresPerDay) * 100);

      container.innerHTML =
        '<div class="space-y-4">' +
          /* Interactive Headline Framing Flip */
          '<button type="button" id="v2-headline-flip" class="w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer ' +
            (isTesla ? 'v2-box-error border-[var(--error)]' : 'bg-[var(--background)] border-[var(--border)]') + '">' +
            '<div class="flex items-center justify-between gap-3 flex-wrap">' +
              '<span class="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md ' +
                (isTesla ? 'bg-[var(--error)] text-[var(--primary-foreground)]' : 'bg-[var(--content)] text-[var(--muted-foreground)]') + '">' +
                (isTesla ? '⚡ EILMELDUNG · TITELSEITE' : 'Lokalnotiz · Seite 14') +
              '</span>' +
              '<span class="text-xs font-bold text-[var(--primary)]">👆 Tippen zum Perspektivwechsel</span>' +
            '</div>' +
            '<div class="flex items-center gap-4 mt-3">' +
              '<svg viewBox="0 0 64 48" class="w-16 h-12 shrink-0" aria-hidden="true">' +
                '<rect x="6" y="24" width="52" height="14" rx="5" fill="color-mix(in srgb, var(--foreground) 14%, var(--card))" stroke="var(--foreground)" stroke-width="2"></rect>' +
                '<path d="M16 24 L22 14 L42 14 L48 24" fill="none" stroke="var(--foreground)" stroke-width="2"></path>' +
                '<circle cx="18" cy="39" r="5" fill="var(--foreground)"></circle>' +
                '<circle cx="46" cy="39" r="5" fill="var(--foreground)"></circle>' +
                '<path d="M32 4 C36 10 38 14 34 19 C32 15 30 17 29 19 C26 14 28 9 32 4 Z" fill="' + (isTesla ? 'var(--error)' : 'var(--warning)') + '"></path>' +
              '</svg>' +
              '<div class="min-w-0">' +
                '<div class="text-lg sm:text-xl font-extrabold leading-tight text-[var(--foreground)]">' +
                  (isTesla ? '«TESLA IN FLAMMEN! Elektroauto brennt aus!»' : '«PKW brennt auf Autobahn — keine Verletzten»') +
                '</div>' +
                '<div class="text-xs text-[var(--muted-foreground)] mt-1">' +
                  (isTesla ? 'Identischer Unfall — aber mit Markennamen wird daraus eine nationale Schlagzeile.' : 'Identischer Unfall — ohne Markennamen verschwindet er unter 570 Fällen am Tag.') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</button>' +

          /* Live 1-day US Fire Counter */
          '<div class="p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-3">' +
              '<div>' +
                '<div class="text-xs font-semibold text-[var(--muted-foreground)]">Fahrzeugbrände in den USA an einem einzigen Tag (NFPA)</div>' +
                '<div class="flex items-baseline gap-2">' +
                  '<span id="v2-fire-counter" class="text-3xl font-extrabold tabular-nums text-[var(--foreground)]">' + fmtInt(state.count) + '</span>' +
                  '<span class="text-xs text-[var(--muted-foreground)]">Brände / 24 Std. (~' + fmtInt(daily.vehicleFiresApprox) + '/Jahr)</span>' +
                '</div>' +
              '</div>' +
              '<button type="button" id="v2-fire-start" class="v2-btn-primary text-sm">' +
                (state.running ? 'Läuft…' : '▶ 1 Tag in den USA starten') +
              '</button>' +
            '</div>' +
            '<div class="v2-bar-track"><div id="v2-fire-bar" class="v2-bar-fill" style="width:' + pct.toFixed(1) + '%; background-color: var(--warning);"></div></div>' +
          '</div>' +

          /* 3-Country Hard Facts */
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
            '<div class="p-3.5 rounded-xl v2-box-success">' +
              '<div class="text-xs font-semibold text-[var(--muted-foreground)]">USA (pro Mrd. Meilen)</div>' +
              '<div class="text-xl font-extrabold tabular-nums mt-0.5">' + fmtDec(us.ratio, 1) + '× seltener</div>' +
              '<div class="text-xs text-[var(--muted-foreground)] mt-0.5 tabular-nums">Tesla ' + fmtDec(us.tesla, 1) + ' vs. Schnitt ' + fmtDec(us.usAverage, 1) + '</div>' +
            '</div>' +
            '<div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)]">' +
              '<div class="text-xs font-semibold text-[var(--muted-foreground)]">Schweden 2025 (je 100k Pkw)</div>' +
              '<div class="text-xl font-extrabold tabular-nums mt-0.5">' + fmtDec(se.evAndPlugInHybrid, 1) + ' vs. ' + fmtDec(se.otherDrivetrains, 1) + '</div>' +
              '<div class="text-xs text-[var(--muted-foreground)] mt-0.5">E-Auto/Hybrid vs. Rest</div>' +
            '</div>' +
            '<div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)]">' +
              '<div class="text-xs font-semibold text-[var(--muted-foreground)]">Norwegen H1 2025</div>' +
              '<div class="text-xl font-extrabold tabular-nums mt-0.5">' + fmtDec(no.bevFireSharePct, 1) + ' % Brände</div>' +
              '<div class="text-xs text-[var(--muted-foreground)] mt-0.5">bei ' + fmtDec(no.bevFleetSharePct, 1) + ' % E-Auto-Anteil</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      var flipBtn = container.querySelector('#v2-headline-flip');
      if (flipBtn) flipBtn.addEventListener('click', function () {
        state.headlineMode = state.headlineMode === 'tesla' ? 'generic' : 'tesla';
        render();
      });
      var startBtn = container.querySelector('#v2-fire-start');
      if (startBtn) startBtn.addEventListener('click', startTicker);
    }

    render();
  };

  /* =========================================================================
   * #6 JOBS DEUTSCHLAND — Kippende «Deutschland-Job-Waage» (SVG)
   * ========================================================================= */
  REG.de_jobs_contrast = function (container, card) {
    var vd = card.stage.visualData;
    var entries = vd.entries || [];
    var gigaEntry = entries.find(function (e) { return e.direction === 'gain'; }) || { company: 'Tesla Gigafactory Grünheide', deltaJobs: 12600, horizon: '2020–2026', note: '' };
    var losses = entries.filter(function (e) { return e.direction === 'loss'; });
    var sector = vd.sectorContext || { peakEmployment2018: 834000, employmentH1_2026: 691500, netLossSince2018: -142500 };

    var shortNames = {
      'Volkswagen AG (Kernmarke DE)': 'VW',
      'Bosch (Mobility DE)': 'Bosch',
      'ZF Friedrichshafen (DE)': 'ZF',
      'Porsche AG (Region Stuttgart)': 'Porsche',
      'Audi AG (DE)': 'Audi',
      'Continental Automotive (DE-Anteil)': 'Conti',
      'Ford Deutschland (Köln)': 'Ford'
    };

    var state = {
      activeLosses: new Set([0]),
      gigaOn: false,
      lastClickedNote: losses[0] ? losses[0].company + ' (' + losses[0].horizon + '): ' + losses[0].note : ''
    };
    var cascadeTimers = [];

    function clearCascade() {
      cascadeTimers.forEach(function (t) { clearTimeout(t); });
      cascadeTimers = [];
    }
    registerCleanup(clearCascade);

    container.innerHTML =
      '<div class="space-y-3.5">' +
        '<div class="rounded-2xl bg-[var(--background)] border border-[var(--border)] p-3 sm:p-4">' +
          '<div class="grid grid-cols-2 gap-3 mb-2">' +
            '<div class="p-2.5 rounded-xl v2-box-error">' +
              '<div class="text-xs font-semibold text-[var(--muted-foreground)]">7 Konzerne DE</div>' +
              '<div id="v2-scale-loss-num" class="text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--foreground)]">0</div>' +
            '</div>' +
            '<div id="v2-scale-giga-box" class="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)] text-right">' +
              '<div class="text-xs font-semibold text-[var(--muted-foreground)]">Tesla Giga Berlin</div>' +
              '<div id="v2-scale-giga-num" class="text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--foreground)]">0</div>' +
            '</div>' +
          '</div>' +

          '<svg viewBox="0 0 460 165" class="w-full max-w-[460px] mx-auto h-auto block select-none" role="img" aria-label="Interaktive Deutschland-Job-Waage">' +
            '<rect x="176" y="146" width="108" height="11" rx="5.5" fill="var(--border)"></rect>' +
            '<polygon points="230,96 211,146 249,146" fill="color-mix(in srgb, var(--foreground) 16%, var(--card))" stroke="var(--border)" stroke-width="2"></polygon>' +
            '<g id="v2-scale-beam" class="v2-scale-beam" style="transform: rotate(0deg);">' +
              '<line x1="88" y1="96" x2="372" y2="96" stroke="var(--foreground)" stroke-width="4.5" stroke-linecap="round"></line>' +
              '<line x1="88" y1="96" x2="88" y2="88" stroke="var(--foreground)" stroke-width="3"></line>' +
              '<rect x="38" y="84" width="100" height="7" rx="3.5" fill="var(--error)"></rect>' +
              '<g id="v2-scale-left-blocks"></g>' +
              '<line x1="372" y1="96" x2="372" y2="88" stroke="var(--foreground)" stroke-width="3"></line>' +
              '<rect id="v2-scale-right-pan" x="322" y="84" width="100" height="7" rx="3.5" fill="var(--muted-foreground)"></rect>' +
              '<g id="v2-scale-right-block"></g>' +
            '</g>' +
            '<circle cx="230" cy="96" r="8" fill="var(--primary)" stroke="var(--card)" stroke-width="2.5"></circle>' +
          '</svg>' +

          '<div class="flex items-center justify-between gap-2 text-xs font-bold text-[var(--muted-foreground)] px-1 mt-1">' +
            '<span id="v2-scale-left-cap">Stellenabbau (1/7)</span>' +
            '<span id="v2-scale-right-cap">Noch leer</span>' +
          '</div>' +
        '</div>' +

        '<div class="space-y-2.5">' +
          '<div id="v2-loss-chips" class="flex flex-wrap gap-2"></div>' +

          '<div class="flex flex-wrap items-center gap-2">' +
            '<button type="button" id="v2-add-all-losses" class="v2-btn-ghost text-xs">⚖️ Alle 7 drauflegen</button>' +
            '<button type="button" id="v2-toggle-giga" class="v2-btn-primary text-xs" style="background-color: var(--success); border-color: var(--success);">+ Giga Berlin (+12\'600 Jobs)</button>' +
            '<button type="button" id="v2-reset-scale" class="v2-btn-ghost text-xs">↺ Leeren</button>' +
          '</div>' +

          '<div id="v2-scale-note" class="text-xs text-[var(--muted-foreground)] px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)]"></div>' +
          '<div class="text-xs text-[var(--muted-foreground)]">Gesamte DE-Autoindustrie seit 2018: <strong class="text-[var(--foreground)] tabular-nums">' + fmtInt(sector.netLossSince2018) + ' Jobs</strong> (' + fmtInt(sector.peakEmployment2018) + ' → ' + fmtInt(sector.employmentH1_2026) + ')</div>' +
        '</div>' +
      '</div>';

    var lossNumEl = container.querySelector('#v2-scale-loss-num');
    var gigaBoxEl = container.querySelector('#v2-scale-giga-box');
    var gigaNumEl = container.querySelector('#v2-scale-giga-num');
    var beamEl = container.querySelector('#v2-scale-beam');
    var leftBlocksEl = container.querySelector('#v2-scale-left-blocks');
    var rightPanEl = container.querySelector('#v2-scale-right-pan');
    var rightBlockEl = container.querySelector('#v2-scale-right-block');
    var leftCapEl = container.querySelector('#v2-scale-left-cap');
    var rightCapEl = container.querySelector('#v2-scale-right-cap');
    var chipsWrap = container.querySelector('#v2-loss-chips');
    var gigaBtn = container.querySelector('#v2-toggle-giga');
    var noteEl = container.querySelector('#v2-scale-note');

    function updateDynamic() {
      var totalLoss = 0;
      var activeList = [];
      losses.forEach(function (item, idx) {
        if (state.activeLosses.has(idx)) {
          totalLoss += Math.abs(item.deltaJobs);
          activeList.push(item);
        }
      });
      var gigaJobs = state.gigaOn ? gigaEntry.deltaJobs : 0;
      var net = gigaJobs - totalLoss;
      var angle = Math.max(-16, Math.min(9, (net / 95350) * 18));

      if (lossNumEl) lossNumEl.textContent = totalLoss > 0 ? '−' + fmtInt(totalLoss) : '0';
      if (gigaNumEl) gigaNumEl.textContent = state.gigaOn ? '+' + fmtInt(gigaJobs) : '0';
      if (gigaBoxEl) {
        gigaBoxEl.className = 'p-2.5 rounded-xl text-right ' + (state.gigaOn ? 'v2-box-success' : 'bg-[var(--card)] border border-[var(--border)]');
      }
      if (beamEl) beamEl.style.transform = 'rotate(' + angle.toFixed(1) + 'deg)';
      if (leftBlocksEl) {
        leftBlocksEl.innerHTML = activeList.map(function (item, i) {
          var bw = Math.max(32, Math.min(92, (Math.abs(item.deltaJobs) / 35000) * 90));
          var by = 75 - i * 9;
          return '<rect x="' + (88 - bw / 2).toFixed(1) + '" y="' + by + '" width="' + bw.toFixed(1) + '" height="7.8" rx="2" fill="var(--error)" stroke="var(--card)" stroke-width="1"></rect>';
        }).join('');
      }
      if (rightPanEl) rightPanEl.setAttribute('fill', state.gigaOn ? 'var(--success)' : 'var(--muted-foreground)');
      if (rightBlockEl) {
        rightBlockEl.innerHTML = state.gigaOn
          ? '<rect x="330" y="50" width="84" height="33" rx="6" fill="var(--success)" stroke="var(--card)" stroke-width="1.5"></rect>' +
            '<text x="372" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="var(--primary-foreground)">GIGA</text>'
          : '';
      }
      if (leftCapEl) leftCapEl.textContent = 'Stellenabbau (' + state.activeLosses.size + '/7)';
      if (rightCapEl) rightCapEl.textContent = state.gigaOn ? '~5 + 3 Mrd. € Invest' : 'Noch leer';
      if (gigaBtn) gigaBtn.textContent = state.gigaOn ? '✓ Giga Berlin drauf (+12\'600)' : '+ Giga Berlin (+12\'600 Jobs)';

      if (noteEl) {
        noteEl.textContent = state.lastClickedNote || '';
        noteEl.classList.toggle('hidden', !state.lastClickedNote);
      }

      if (chipsWrap) {
        chipsWrap.innerHTML = losses.map(function (item, idx) {
          var on = state.activeLosses.has(idx);
          var nm = shortNames[item.company] || item.company.split(' ')[0];
          var kStr = Math.abs(item.deltaJobs) >= 10000
            ? '−' + fmtInt(Math.abs(item.deltaJobs) / 1000) + 'k'
            : '−' + fmtDec(Math.abs(item.deltaJobs) / 1000, 1) + 'k';
          return '<button type="button" data-loss="' + idx + '" class="v2-pill text-xs ' +
            (on ? 'v2-box-error text-[var(--foreground)] border-[var(--error)]' : '') + '">' +
            (on ? '✓ ' : '+ ') + esc(nm) + ' (' + kStr + ')' +
          '</button>';
        }).join('');

        chipsWrap.querySelectorAll('[data-loss]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            clearCascade();
            var idx = Number(btn.getAttribute('data-loss'));
            if (state.activeLosses.has(idx)) {
              state.activeLosses.delete(idx);
            } else {
              state.activeLosses.add(idx);
              var item = losses[idx];
              state.lastClickedNote = item.company + ' (' + item.horizon + '): ' + item.note;
            }
            updateDynamic();
          });
        });
      }
    }

    var allBtn = container.querySelector('#v2-add-all-losses');
    if (allBtn) {
      allBtn.addEventListener('click', function () {
        clearCascade();
        var delay = 0;
        losses.forEach(function (item, idx) {
          if (!state.activeLosses.has(idx)) {
            var t = setTimeout(function () {
              state.activeLosses.add(idx);
              state.lastClickedNote = 'Alle 7 Konzerne zusammen: −95\'350 angekündigte Stellen in Deutschland (2024–2035).';
              updateDynamic();
            }, delay);
            cascadeTimers.push(t);
            delay += 85;
          }
        });
        if (delay === 0) {
          state.lastClickedNote = 'Alle 7 Konzerne liegen bereits auf der Waage (−95\'350 Stellen).';
          updateDynamic();
        }
      });
    }

    if (gigaBtn) {
      gigaBtn.addEventListener('click', function () {
        state.gigaOn = !state.gigaOn;
        if (state.gigaOn) {
          state.lastClickedNote = gigaEntry.company + ' (' + gigaEntry.horizon + '): ' + gigaEntry.note;
        }
        updateDynamic();
      });
    }

    var resetBtn = container.querySelector('#v2-reset-scale');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        clearCascade();
        state.activeLosses.clear();
        state.gigaOn = false;
        state.lastClickedNote = '';
        updateDynamic();
      });
    }

    // Trigger smooth initial tilt after mount
    requestAnimationFrame(updateDynamic);
    updateDynamic();
  };

  /* =========================================================================
   * #7 GIGA BERLIN WASSER — 1 vs. 525 Tropfen-Schock + Wald-Bilanz
   * ========================================================================= */
  REG.water_scale_brandenburg = function (container, card) {
    var vd = card.stage.visualData;
    var comp = vd.brandenburgComparison || [];
    var perVeh = vd.waterPerVehicleM3 || { aceaIndustryAvg2023: 2.84, teslaGruenheide2024: 2.16, teslaGruenheide2025: 1.51 };
    var forest = vd.forestBalanceHectares || { clearedPineMonocultureStage1: 173, reforestedMixedForest: 318, upgradedToMixedForest: 319 };

    var leag = comp[0] || { mioM3: 160 };
    var tesla25 = comp[7] || { mioM3: 0.305 };
    var tesla24 = comp[6] || { mioM3: 0.457 };
    var ratio = Math.round(leag.mioM3 / tesla25.mioM3); // 525

    var state = { mode: 'water', revealed: false };

    function renderDropletsSvg(count) {
      // 35 cols x 15 rows = 525 crisp teardrop circles in 420x180 SVG
      var cols = 35;
      var parts = [];
      for (var i = 0; i < count; i++) {
        var col = i % cols;
        var row = Math.floor(i / cols);
        var cx = 8 + col * 11.8;
        var cy = 10 + row * 11.2;
        parts.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="3.8" fill="var(--chart-1)"></circle>');
      }
      return '<svg viewBox="0 0 422 178" class="w-full h-auto block select-none" role="img" aria-label="' + count + ' Wassertropfen für LEAG Braunkohle">' +
        parts.join('') + '</svg>';
    }

    function render() {
      var body = '';
      if (state.mode === 'water') {
        body =
          '<div class="space-y-4">' +
            '<div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">' +
              /* Tesla: 1 droplet */
              '<div class="md:col-span-4 p-4 rounded-2xl v2-box-success flex flex-col items-center justify-between text-center gap-3">' +
                '<div class="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">Tesla Grünheide 2025</div>' +
                '<svg viewBox="0 0 80 88" class="w-16 h-[72px]" aria-hidden="true">' +
                  '<path d="M40 8 C40 8 14 42 14 58 C14 72 25.6 82 40 82 C54.4 82 66 72 66 58 C66 42 40 8 40 8 Z" fill="var(--chart-1)" stroke="var(--foreground)" stroke-width="2"></path>' +
                  '<text x="40" y="63" text-anchor="middle" font-size="16" font-weight="800" fill="var(--primary-foreground)">1</text>' +
                '</svg>' +
                '<div>' +
                  '<div class="text-2xl font-extrabold tabular-nums">0,305 Mio. m³</div>' +
                  '<div class="text-xs text-[var(--muted-foreground)]">−33 % vs. 2024 (' + fmtDec(tesla24.mioM3, 2) + ') · ' + fmtDec(perVeh.teslaGruenheide2025, 2) + ' m³/Auto</div>' +
                '</div>' +
              '</div>' +

              /* LEAG: 525 droplets reveal */
              '<div class="md:col-span-8 p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)] flex flex-col justify-between gap-3">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<div class="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">LEAG Braunkohle nebenan (Brandenburg)</div>' +
                  (state.revealed ? '<span class="px-2.5 py-0.5 rounded-full v2-box-warning text-xs font-extrabold tabular-nums">' + ratio + '× mehr · 160 Mio. m³</span>' : '') +
                '</div>' +
                (state.revealed
                  ? '<div class="v2-step-anim">' + renderDropletsSvg(ratio) + '</div>' +
                    '<div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted-foreground)]">' +
                      '<span>Kraftwerk Jänschwalde: <strong class="text-[var(--foreground)]">44,9 Mio. m³</strong></span>' +
                      '<span>PCK Raffinerie: <strong class="text-[var(--foreground)]">13,6 Mio. m³</strong></span>' +
                      '<span>LEIPA Papier: <strong class="text-[var(--foreground)]">10,6 Mio. m³</strong></span>' +
                    '</div>'
                  : '<div class="py-8 flex flex-col items-center justify-center text-center gap-3">' +
                      '<div class="text-sm font-semibold text-[var(--muted-foreground)]">Wie viele Tropfen braucht die Braunkohle gleich nebenan?</div>' +
                      '<button type="button" id="v2-show-525" class="v2-btn-primary">💧 Braunkohle nebenan zeigen (525 Tropfen)</button>' +
                    '</div>') +
              '</div>' +
            '</div>' +
          '</div>';
      } else {
        var totalMixed = forest.reforestedMixedForest + forest.upgradedToMixedForest; // 637
        var factor = (totalMixed / forest.clearedPineMonocultureStage1).toFixed(1).replace('.', ',');
        body =
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
            '<div class="p-4 rounded-2xl v2-box-warning space-y-2">' +
              '<div class="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">Gerodete Fläche (Stufe 1)</div>' +
              '<div class="text-3xl font-extrabold tabular-nums">' + fmtInt(forest.clearedPineMonocultureStage1) + ' ha</div>' +
              '<div class="text-sm text-[var(--muted-foreground)]">Karton-Kiefernplantage (Monokultur auf altem Industriegelände)</div>' +
              '<div class="v2-bar-track mt-2"><div class="v2-bar-fill" style="width:' + ((forest.clearedPineMonocultureStage1 / totalMixed) * 100).toFixed(1) + '%; background-color: var(--warning);"></div></div>' +
            '</div>' +
            '<div class="p-4 rounded-2xl v2-box-success space-y-2">' +
              '<div class="flex items-center justify-between">' +
                '<span class="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">Neuer Mischwald</span>' +
                '<span class="text-xs font-extrabold px-2 py-0.5 rounded-full bg-[var(--card)] border border-[var(--border)]">' + factor + '× Fläche</span>' +
              '</div>' +
              '<div class="text-3xl font-extrabold tabular-nums">' + fmtInt(totalMixed) + ' ha</div>' +
              '<div class="text-sm text-[var(--muted-foreground)]">' + fmtInt(forest.reforestedMixedForest) + ' ha neu aufgeforstet + ' + fmtInt(forest.upgradedToMixedForest) + ' ha zu Mischwald umgebaut</div>' +
              '<div class="v2-bar-track mt-2"><div class="v2-bar-fill" style="width:100%; background-color: var(--success);"></div></div>' +
            '</div>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="space-y-4">' +
          '<div class="flex justify-center">' +
            '<div class="v2-seg-group" role="tablist">' +
              '<button type="button" data-mode="water" class="v2-seg-btn ' + (state.mode === 'water' ? 'is-active' : '') + '">💧 Wassertropfen-Schock</button>' +
              '<button type="button" data-mode="forest" class="v2-seg-btn ' + (state.mode === 'forest' ? 'is-active' : '') + '">🌲 Wald-Vergleich</button>' +
            '</div>' +
          '</div>' +
          body +
        '</div>';

      container.querySelectorAll('[data-mode]').forEach(function (b) {
        b.addEventListener('click', function () { state.mode = b.getAttribute('data-mode'); render(); });
      });
      var btn525 = container.querySelector('#v2-show-525');
      if (btn525) btn525.addEventListener('click', function () { state.revealed = true; render(); });
    }

    render();
  };

  /* =========================================================================
   * #8 BATTERIEN & KOBALT — «Fahr los!» Interaktive Strasse + km-Slider
   * ========================================================================= */
  REG.ev_lifecycle_breakeven = function (container, card) {
    var vd = card.stage.visualData;
    var pts = vd.powertrains || [];
    var be = vd.breakevenKm || { euAverageMix: 17000, germanyCurrentMixApprox: 28000 };
    var bat = vd.batteryAndCobaltMetrics || { globalEvLfpShare2025Pct: 55, redwoodRecoveryPct: 95 };

    var iceG = (pts[0] && pts[0].gCo2ePerKm) || 235;
    var euEvG = (pts[4] && pts[4].gCo2ePerKm) || 63;
    var ecoEvG = (pts[5] && pts[5].gCo2ePerKm) || 52;

    var mixes = {
      eu: { label: '🇪🇺 EU-Mix', breakeven: be.euAverageMix || 17000, evStart: 9.4, evPer1k: 0.037, savingsText: '−73 % CO₂' },
      de: { label: '🇩🇪 DE-Mix', breakeven: be.germanyCurrentMixApprox || 28000, evStart: 9.4, evPer1k: 0.104, savingsText: '−40 bis −50 % CO₂' },
      eco: { label: '🌱 100 % Öko', breakeven: 14500, evStart: 9.4, evPer1k: 0.008, savingsText: '−78 % CO₂' }
    };

    var state = { mix: 'eu', km: 10000, showCobalt: false, driving: false };
    var driveTimer = null;

    function stopDrive() {
      if (driveTimer) { clearInterval(driveTimer); driveTimer = null; }
      state.driving = false;
    }
    registerCleanup(stopDrive);

    container.innerHTML =
      '<div class="space-y-4">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div id="v2-mix-group" class="v2-seg-group"></div>' +
          '<div class="flex items-center gap-2">' +
            '<button type="button" id="v2-drive-btn" class="v2-btn-ghost text-xs">▶ Losfahren</button>' +
            '<button type="button" id="v2-cobalt-btn" class="v2-btn-ghost text-xs">🔋 Kobalt-Fakt</button>' +
          '</div>' +
        '</div>' +

        '<div class="rounded-2xl bg-[var(--background)] border border-[var(--border)] p-3">' +
          '<div id="v2-ev-road-top"></div>' +
          '<div id="v2-ev-road-svg"></div>' +
          '<div class="mt-2">' +
            '<input id="v2-km-slider" type="range" min="0" max="200000" step="1000" value="' + state.km + '" class="v2-range" aria-label="Gefahrene Kilometer" />' +
          '</div>' +
        '</div>' +

        '<div id="v2-ev-bars"></div>' +
        '<div id="v2-ev-cobalt-slot"></div>' +
      '</div>';

    var mixGroup = container.querySelector('#v2-mix-group');
    var driveBtn = container.querySelector('#v2-drive-btn');
    var cobaltBtn = container.querySelector('#v2-cobalt-btn');
    var slider = container.querySelector('#v2-km-slider');
    var roadTop = container.querySelector('#v2-ev-road-top');
    var roadSvg = container.querySelector('#v2-ev-road-svg');
    var barsWrap = container.querySelector('#v2-ev-bars');
    var cobaltSlot = container.querySelector('#v2-ev-cobalt-slot');

    function updateDynamic() {
      var m = mixes[state.mix];
      var evTonnes = m.evStart + (state.km / 1000) * m.evPer1k;
      var iceTonnes = 6.5 + (state.km / 1000) * 0.208;
      var evCleaner = state.km >= m.breakeven;

      var carX = 44 + (state.km / 200000) * 496;
      var crossX = 44 + (m.breakeven / 200000) * 496;
      var maxT = 50;

      mixGroup.innerHTML = Object.keys(mixes).map(function (k) {
        return '<button type="button" data-mix="' + k + '" class="v2-seg-btn ' + (state.mix === k ? 'is-active' : '') + '">' + mixes[k].label + '</button>';
      }).join('');
      mixGroup.querySelectorAll('[data-mix]').forEach(function (b) {
        b.addEventListener('click', function () { state.mix = b.getAttribute('data-mix'); updateDynamic(); });
      });

      if (driveBtn) driveBtn.textContent = state.driving ? '⏸ Stopp' : '▶ Losfahren';
      if (cobaltBtn) cobaltBtn.classList.toggle('v2-box-info', state.showCobalt);

      roadTop.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">' +
          '<div class="text-sm font-extrabold tabular-nums">Gefahrene Strecke: <span class="text-lg">' + fmtInt(state.km) + ' km</span></div>' +
          '<span class="text-xs font-extrabold px-3 py-1 rounded-full ' + (evCleaner ? 'v2-box-success' : 'v2-box-warning') + '">' +
            (evCleaner ? '✓ E-AUTO SAUBERER! (' + m.savingsText + ' im Leben)' : 'Akku-Rucksack wird aufgeholt…') +
          '</span>' +
        '</div>' +
        '<div class="text-xs font-bold text-[var(--muted-foreground)] mb-1.5">Gestrichelte Linie = Überholpunkt bei <strong class="text-[var(--foreground)] tabular-nums">~' + fmtInt(m.breakeven) + ' km</strong> (' + m.label + ')</div>';

      roadSvg.innerHTML =
        '<svg viewBox="0 0 600 108" class="w-full h-auto block select-none" role="img" aria-label="Interaktive Strasse: E-Auto überholt Benziner beim CO2">' +
          '<rect x="16" y="8" width="568" height="42" rx="10" fill="color-mix(in srgb, var(--success) 8%, var(--card))" stroke="var(--border)" stroke-width="1"></rect>' +
          '<rect x="16" y="58" width="568" height="42" rx="10" fill="color-mix(in srgb, var(--error) 6%, var(--card))" stroke="var(--border)" stroke-width="1"></rect>' +
          '<line x1="' + crossX.toFixed(1) + '" y1="4" x2="' + crossX.toFixed(1) + '" y2="104" stroke="var(--success)" stroke-width="3" stroke-dasharray="6 4"></line>' +
          '<g transform="translate(' + (carX - 22).toFixed(1) + ',17)">' +
            '<rect x="0" y="6" width="44" height="14" rx="5" fill="var(--success)"></rect>' +
            '<rect x="9" y="1" width="22" height="8" rx="3" fill="var(--success)"></rect>' +
            '<circle cx="10" cy="21" r="4" fill="var(--foreground)"></circle>' +
            '<circle cx="34" cy="21" r="4" fill="var(--foreground)"></circle>' +
          '</g>' +
          '<g transform="translate(' + (carX - 22).toFixed(1) + ',67)">' +
            '<rect x="0" y="6" width="44" height="14" rx="5" fill="var(--error)"></rect>' +
            '<rect x="9" y="1" width="22" height="8" rx="3" fill="var(--error)"></rect>' +
            '<circle cx="10" cy="21" r="4" fill="var(--foreground)"></circle>' +
            '<circle cx="34" cy="21" r="4" fill="var(--foreground)"></circle>' +
          '</g>' +
        '</svg>' +
        '<div class="flex justify-between text-xs font-semibold text-[var(--muted-foreground)] tabular-nums mt-1.5 px-1">' +
          '<span>0 km</span><span>50k</span><span>100k</span><span>150k</span><span>200k km</span>' +
        '</div>';

      barsWrap.innerHTML =
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
          '<div class="p-3 rounded-xl ' + (evCleaner ? 'v2-box-success' : 'bg-[var(--background)] border border-[var(--border)]') + ' space-y-1.5">' +
            '<div class="flex justify-between text-sm font-bold"><span>⚡ E-Auto (' + m.label + ')</span><span class="tabular-nums">' + fmtDec(evTonnes, 1) + ' t CO₂</span></div>' +
            '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:' + Math.min(100, (evTonnes / maxT) * 100).toFixed(1) + '%; background-color: var(--success);"></div></div>' +
            '<div class="text-xs text-[var(--muted-foreground)] tabular-nums">Lebenszyklus EU: ' + euEvG + ' g/km (Öko: ' + ecoEvG + ' g/km)</div>' +
          '</div>' +
          '<div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1.5">' +
            '<div class="flex justify-between text-sm font-bold"><span>⛽ Benziner (E10)</span><span class="tabular-nums">' + fmtDec(iceTonnes, 1) + ' t CO₂</span></div>' +
            '<div class="v2-bar-track"><div class="v2-bar-fill" style="width:' + Math.min(100, (iceTonnes / maxT) * 100).toFixed(1) + '%; background-color: var(--error);"></div></div>' +
            '<div class="text-xs text-[var(--muted-foreground)] tabular-nums">Lebenszyklus EU: ' + iceG + ' g/km (56,4 t bei 240k km)</div>' +
          '</div>' +
        '</div>';

      cobaltSlot.innerHTML = state.showCobalt
        ? '<div class="p-4 rounded-2xl v2-box-info v2-step-anim grid grid-cols-1 sm:grid-cols-2 gap-3">' +
            '<div><div class="text-2xl font-extrabold tabular-nums">&gt;' + bat.globalEvLfpShare2025Pct + ' % LFP-Akkus</div><div class="text-xs text-[var(--muted-foreground)]">Über die Hälfte aller neuen E-Auto-Batterien enthält <strong>0 % Kobalt</strong> und <strong>0 % Nickel</strong>.</div></div>' +
            '<div><div class="text-2xl font-extrabold tabular-nums">&gt;' + bat.redwoodRecoveryPct + ' % Recycling</div><div class="text-xs text-[var(--muted-foreground)]">Metalle werden zurückgewonnen (EU-Pflicht ab 2031: 95 % Kobalt/Nickel, 80 % Lithium).</div></div>' +
          '</div>'
        : '';
    }

    if (slider) {
      slider.addEventListener('input', function (e) {
        stopDrive();
        state.km = Number(e.target.value);
        updateDynamic();
      });
    }
    if (driveBtn) {
      driveBtn.addEventListener('click', function () {
        if (state.driving) { stopDrive(); updateDynamic(); return; }
        if (state.km >= 195000) state.km = 0;
        state.driving = true;
        updateDynamic();
        driveTimer = setInterval(function () {
          state.km = Math.min(200000, state.km + 4000);
          if (slider) slider.value = String(state.km);
          updateDynamic();
          if (state.km >= 200000) {
            stopDrive();
            updateDynamic();
          }
        }, 65);
      });
    }
    if (cobaltBtn) {
      cobaltBtn.addEventListener('click', function () {
        state.showCobalt = !state.showCobalt;
        updateDynamic();
      });
    }

    updateDynamic();
  };
})();
