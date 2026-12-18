#!/usr/bin/env python3
"""Standalone build script for index.html (GitHub Pages & local browser ready).

Reads data/experiences_v2.json verbatim so 100 % of verified numbers and all
122 primary sources remain intact, and bundles src/v2_styles.css,
src/v2_stages_a.js, src/v2_stages_b.js, and src/v2_app.js into a single
self-contained index.html with Dark/Light mode support.
"""

from __future__ import annotations

import html
import json
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT_DIR / "data" / "experiences_v2.json"
SRC_DIR = ROOT_DIR / "src"
CSS_FILE = SRC_DIR / "v2_styles.css"
STAGES_A_FILE = SRC_DIR / "v2_stages_a.js"
STAGES_B_FILE = SRC_DIR / "v2_stages_b.js"
APP_FILE = SRC_DIR / "v2_app.js"
OUT_FILE = ROOT_DIR / "index.html"


def build() -> None:
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    cards = data.get("cards", [])
    meta = data.get("meta", {})
    assert len(cards) == 16, f"Expected 16 cards, got {len(cards)}"
    total_sources = sum(len(c.get("sources", [])) for c in cards)
    assert total_sources == 122, f"Expected 122 sources, got {total_sources}"

    css_text = CSS_FILE.read_text(encoding="utf-8")
    stages_a_js = STAGES_A_FILE.read_text(encoding="utf-8")
    stages_b_js = STAGES_B_FILE.read_text(encoding="utf-8")
    app_js = APP_FILE.read_text(encoding="utf-8")

    # Safely escape </script> sequences inside JSON payload
    payload_json = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace(
        "</", "<\\/"
    )

    title = html.escape(meta.get("title", "Musk: Mythos vs. Realität"))
    subtitle = html.escape(
        meta.get(
            "subtitle",
            "16 Behauptungen. Tippe eine Karte an — rate, probier es selbst aus, versteh es in 30 Sekunden.",
        )
    )
    as_of = html.escape(meta.get("asOf", "Dezember 2026"))
    ring_circ = f"{2 * 3.141592653589793 * 18:.1f}"

    html_doc = f"""<!DOCTYPE html>
<html lang="de-CH" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="16 verbreitete Narrative rund um Elon Musk — nüchtern geprüft anhand von 122 Primärquellen als interaktives 4-Schritt-Erlebnis (Stand {as_of})." />
  <title>{title}</title>
  <script>
    (function () {{
      try {{
        var saved = localStorage.getItem('mythos_vs_facts_theme');
        var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
        var mode = saved || (prefersLight ? 'light' : 'dark');
        document.documentElement.classList.remove('dark', 'light');
        document.documentElement.classList.add(mode);
      }} catch (_) {{}}
    }})();
  </script>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
{css_text}
  </style>
</head>
<body class="bg-[var(--background)] text-[var(--foreground)] antialiased p-0 m-0">
  <!-- Startseite: Visuelle Galerie -->
  <div id="v2-gallery" class="min-h-screen flex flex-col">
    <header class="v2-hero-band">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-4 space-y-4">
        <div class="flex items-start justify-between gap-3 sm:gap-4">
          <div class="min-w-0 space-y-1">
            <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-[var(--foreground)]">{title}</h1>
            <p class="text-sm text-[var(--muted-foreground)] max-w-2xl leading-snug">{subtitle}</p>
          </div>

          <div class="shrink-0 flex items-center gap-2">
            <!-- Dark / Light Theme-Umschalter -->
            <button type="button" id="v2-theme-toggle" class="v2-btn-ghost px-2.5 py-2.5 rounded-2xl" aria-label="Farbschema wechseln" title="Hell / Dunkel wechseln">
              <svg id="v2-theme-icon-sun" viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4"></circle>
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
              </svg>
              <svg id="v2-theme-icon-moon" viewBox="0 0 24 24" class="w-4 h-4" style="display: none;" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
              </svg>
            </button>

            <!-- Kompakter Fortschritts-Ring -->
            <div class="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-[var(--card)] border border-[var(--card-border)]">
              <svg viewBox="0 0 44 44" class="w-10 h-10 shrink-0 -rotate-90" aria-hidden="true">
                <circle cx="22" cy="22" r="18" fill="none" stroke="var(--border)" stroke-width="4"></circle>
                <circle id="v2-progress-ring" cx="22" cy="22" r="18" fill="none" stroke="var(--primary)" stroke-width="4" stroke-linecap="round" stroke-dasharray="{ring_circ}" stroke-dashoffset="{ring_circ}" style="transition: stroke-dashoffset 400ms ease;"></circle>
              </svg>
              <div class="leading-tight">
                <div id="v2-progress-count" class="text-sm font-extrabold tabular-nums text-[var(--foreground)]">0 / 16</div>
                <div class="text-xs text-[var(--muted-foreground)]">entdeckt</div>
                <div id="v2-quiz-score" class="hidden text-xs font-bold text-[var(--foreground)] tabular-nums"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Einzeilige Filter-Pills + aufklappbare Such-Lupe -->
        <div class="flex items-center gap-2">
          <div id="v2-filter-pills" class="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto pill-scroll py-0.5" role="tablist" aria-label="Themenfilter"></div>
          <button type="button" id="v2-search-toggle" class="v2-btn-ghost shrink-0 px-3 py-2 rounded-full" aria-label="Mythen durchsuchen" aria-expanded="false" aria-controls="v2-search-wrap">
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7"></circle>
              <path d="m20 20-3.5-3.5"></path>
            </svg>
          </button>
        </div>

        <!-- Aufklappbare Suche (standardmaessig verborgen) -->
        <div id="v2-search-wrap" class="hidden pt-1">
          <div class="relative max-w-md">
            <input id="v2-search-input" type="search" placeholder="Mythos, Zahl oder Thema suchen…" class="w-full pl-4 pr-10 py-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)] text-sm text-[var(--foreground)] placeholder:text-[var(--placeholder)]" />
            <button type="button" id="v2-search-clear" class="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-bold text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer bg-transparent border-0" aria-label="Suche schliessen">✕</button>
          </div>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
      <div id="v2-card-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"></div>
    </main>

    <footer class="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
      <span>Stand {as_of} · 16 interaktive Fakten-Erlebnisse · {total_sources} geprüfte Primärquellen</span>
      <span id="v2-reset-wrap" class="hidden">
        <button type="button" id="v2-reset-progress" class="underline hover:text-[var(--foreground)] bg-transparent border-0 p-0 text-xs text-[var(--muted-foreground)] cursor-pointer">Fortschritt zurücksetzen</button>
      </span>
    </footer>
  </div>

  <!-- Vollbild-4-Schritt-Story-Buehne -->
  <div id="v2-stage-shell" class="v2-stage-shell hidden" hidden style="display: none;" role="dialog" aria-modal="true" aria-label="Faktencheck-Erlebnis">
    <!-- Top Stepper Bar -->
    <div class="shrink-0 border-b border-[var(--border)] bg-[var(--background)]">
      <div class="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        <button type="button" id="v2-stage-back" class="v2-btn-ghost text-xs sm:text-sm px-2.5 sm:px-3.5 py-1.5 shrink-0">← <span class="hidden sm:inline">Übersicht</span></button>
        <nav id="v2-stepper" class="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pill-scroll min-w-0" aria-label="Erlebnis-Schritte"></nav>
        <div class="flex items-center gap-2 shrink-0">
          <span id="v2-stage-num" class="hidden sm:inline text-xs font-bold tabular-nums text-[var(--muted-foreground)]">#01 / 16</span>
          <button type="button" id="v2-stage-close" class="v2-btn-ghost px-2.5 py-1.5 text-sm leading-none" aria-label="Schliessen">✕</button>
        </div>
      </div>
    </div>

    <!-- Scrollable Centered Stage Canvas -->
    <div id="v2-stage-scroll" class="flex-1 overflow-y-auto">
      <div id="v2-stage-canvas" class="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5 min-h-full flex flex-col"></div>
    </div>

    <!-- Bottom Step Navigation -->
    <div class="shrink-0 border-t border-[var(--border)] bg-[var(--background)]">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <button type="button" id="v2-prev-step" class="v2-btn-ghost text-sm">← Zurück</button>
        <span class="hidden md:inline text-xs text-[var(--muted-foreground)]">Tasten: ← → Schritt · Esc Übersicht</span>
        <button type="button" id="v2-next-step" class="v2-btn-primary text-sm">Live erleben →</button>
      </div>
    </div>
  </div>

  <script>
window.__EXPERIENCES_V2__ = {payload_json};
  </script>
  <script>
{stages_a_js}
  </script>
  <script>
{stages_b_js}
  </script>
  <script>
{app_js}
  </script>
</body>
</html>
"""

    OUT_FILE.write_text(html_doc, encoding="utf-8")
    validate(html_doc)
    print(
        f"Built {OUT_FILE} successfully ({len(html_doc):,} bytes, 16 cards, {total_sources} sources)."
    )


def validate(html_doc: str) -> None:
    errors: list[str] = []

    if "ß" in html_doc:
        errors.append(f"Found {html_doc.count('ß')} occurrences of 'ß'!")

    if "--vscode-" in html_doc or "--app-" in html_doc:
        errors.append("Found forbidden '--vscode-' or '--app-' token!")

    if errors:
        for e in errors:
            print("VALIDATION ERROR:", e, file=sys.stderr)
        sys.exit(1)
    print("Standalone build checks PASSED (0x ß, 16 cards, 122 sources, Dark/Light ready).")


if __name__ == "__main__":
    build()
