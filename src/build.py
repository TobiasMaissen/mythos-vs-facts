#!/usr/bin/env python3
"""Standalone build script for index.html (GitHub Pages & local browser ready).

Reads data/facts.json, src/styles.css, and src/app.js and bundles them into a
single self-contained index.html with Dark/Light mode support.
"""

from __future__ import annotations

import html
import json
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT_DIR / "data" / "facts.json"
SRC_DIR = ROOT_DIR / "src"
CSS_FILE = SRC_DIR / "styles.css"
APP_FILE = SRC_DIR / "app.js"
OUT_FILE = ROOT_DIR / "index.html"


def build() -> None:
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    items = data.get("items", [])
    meta = data.get("meta", {})
    assert len(items) == 16, f"Expected 16 items, got {len(items)}"
    total_sources = sum(len(it.get("sources", [])) for it in items)
    assert total_sources > 0, "Expected verified sources"

    # Keep meta counters synchronized with actual data
    meta["totalItems"] = len(items)
    meta["totalSources"] = total_sources

    css_text = CSS_FILE.read_text(encoding="utf-8")
    app_js = APP_FILE.read_text(encoding="utf-8")

    # Safely escape </script> sequences inside JSON payload
    payload_json = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace(
        "</", "<\\/"
    )

    title = html.escape(meta.get("title", "Musk: Mythos & Fakten"))
    subtitle = html.escape(
        meta.get(
            "subtitle",
            "Die häufigsten Alltags-Aussagen im Direktcheck — nüchtern, auf den Punkt gebracht und unmittelbar mit renommierten Medien, Behörden und Studien belegt.",
        )
    )
    as_of = html.escape(meta.get("asOf", "Dezember 2026"))

    html_doc = f"""<!DOCTYPE html>
<html lang="de-CH" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="{len(items)} verbreitete Alltagsbehauptungen rund um Elon Musk — direkt eingeordnet anhand von {total_sources} geprüften Quellen und renommierten Medien (Stand {as_of})." />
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
<body class="bg-[var(--background)] text-[var(--foreground)] antialiased">

  <!-- Ruhiger redaktioneller Kopfbereich -->
  <header class="border-b border-[var(--border)] bg-[var(--background)]">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 pt-7 pb-6">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium tracking-wide uppercase text-[var(--muted-foreground)] mb-2.5">
        <div class="flex items-center gap-3">
          <a href="./kosmos/" class="inline-flex items-center gap-1 text-[var(--link)] hover:underline normal-case tracking-normal font-semibold">← Kosmos</a>
          <span aria-hidden="true">·</span>
          <span>Faktencheck · Stand {as_of}</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="tabular-nums">{len(items)} Alltagsbehauptungen · {total_sources} geprüfte Quellen</span>
          <button
            id="themeToggle"
            type="button"
            aria-label="Farbschema wechseln"
            title="Hell / Dunkel wechseln"
            class="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
          >
            <svg id="themeIconSun" viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4"></circle>
              <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
            </svg>
            <svg id="themeIconMoon" viewBox="0 0 24 24" class="w-3.5 h-3.5" style="display: none;" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
            </svg>
          </button>
        </div>
      </div>

      <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] leading-tight">
        {title}
      </h1>

      <p class="mt-2 text-sm sm:text-[15px] text-[var(--muted-foreground)] max-w-2xl leading-relaxed">
        {subtitle}
      </p>

      <!-- Kompakte, klickbare Einstufungs-Legende -->
      <div id="verdictBar" class="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Nach Einstufung filtern"></div>
    </div>
  </header>

  <!-- Schlanke Sticky-Filterleiste -->
  <nav class="sticky top-0 z-20 sticky-bar border-b border-[var(--border)]" aria-label="Themenfilter und Suche">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 py-2.5">
      <div class="flex items-center justify-between gap-2 min-w-0">
        <!-- Themen-Pills (horizontal scrollbar auf Mobile) -->
        <div id="categoryBar" class="flex items-center gap-1.5 overflow-x-auto pill-scroll min-w-0 py-0.5"></div>

        <!-- Rechte Steuerung: Suche & Ansicht -->
        <div class="flex items-center gap-1.5 shrink-0">
          <!-- Mobile Such-Toggle -->
          <button
            id="mobileSearchBtn"
            type="button"
            aria-label="Suche öffnen"
            aria-expanded="false"
            class="sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7"></circle>
              <path d="m20 20-3.5-3.5"></path>
            </svg>
          </button>

          <!-- Desktop Suchfeld -->
          <div class="hidden sm:flex items-center relative">
            <svg viewBox="0 0 24 24" class="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-2.5 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7"></circle>
              <path d="m20 20-3.5-3.5"></path>
            </svg>
            <input
              id="searchInput"
              type="search"
              placeholder="Suchen (z. B. Wasser, Jobs)…"
              aria-label="Aussagen und Fakten durchsuchen"
              class="w-48 md:w-56 pl-8 pr-3 py-1.5 text-xs rounded-lg bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--placeholder)]"
            />
          </div>

          <!-- Ansichts-Umschalter: Fakten vs. Liste -->
          <div class="inline-flex rounded-lg border border-[var(--border)] bg-[var(--card)] p-0.5 text-xs font-medium" role="group" aria-label="Darstellung wählen">
            <button id="modeFull" type="button" class="px-2.5 py-1 rounded-md transition-colors">Fakten</button>
            <button id="modeCompact" type="button" class="px-2.5 py-1 rounded-md transition-colors">Liste</button>
          </div>
        </div>
      </div>

      <!-- Mobile Suchzeile (nur sichtbar wenn aufgeklappt) -->
      <div id="mobileSearchWrap" class="hidden sm:hidden mt-2">
        <input
          id="mobileSearchInput"
          type="search"
          placeholder="Nach Stichwort suchen (z. B. Starlink, Kobalt, DOGE)…"
          aria-label="Aussagen und Fakten durchsuchen"
          class="w-full px-3 py-2 text-xs rounded-lg bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--placeholder)]"
        />
      </div>
    </div>
  </nav>

  <!-- Hauptinhalt: Klarer einspaltiger Redaktions-Stream -->
  <main class="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
    <div id="activeFilterNotice" class="hidden mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)] px-1">
      <span id="resultCountText"></span>
      <button id="resetFiltersBtn" type="button" class="text-[var(--link)] hover:underline font-medium">
        Filter zurücksetzen
      </button>
    </div>

    <div id="feed" class="space-y-5"></div>

    <div id="emptyState" class="hidden rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-8 text-center">
      <p class="text-sm font-semibold text-[var(--foreground)]">Keine passende Aussage gefunden.</p>
      <p class="mt-1 text-xs text-[var(--muted-foreground)]">Versuche ein anderes Stichwort oder setze den Filter zurück.</p>
      <button id="emptyResetBtn" type="button" class="mt-4 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--primary)] text-[var(--primary-foreground)]">
        Alle {len(items)} Aussagen anzeigen
      </button>
    </div>
  </main>

  <!-- Ruhiger redaktioneller Abschluss -->
  <footer class="border-t border-[var(--border)] mt-10">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 py-6 text-xs text-[var(--muted-foreground)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <p>
        Datenbasis: {len(items)} unabhängig gegengeprüfte Themen-Dossiers (Stand {as_of}) · Schweizer Rechtschreibung · Alle Links öffnen direkt bei den Originalquellen.
      </p>
      <span class="shrink-0 tabular-nums">{total_sources} Quellen verlinkt</span>
    </div>
  </footer>

  <script>
window.__MYTHOS_FACTS__ = {payload_json};
  </script>
  <script>
{app_js}
  </script>
</body>
</html>
"""

    OUT_FILE.write_text(html_doc, encoding="utf-8")
    validate(html_doc, items)
    print(
        f"Built {OUT_FILE} successfully ({len(html_doc):,} bytes, {len(items)} items, {total_sources} sources)."
    )


def validate(html_doc: str, items: list[dict]) -> None:
    errors: list[str] = []

    if "ß" in html_doc:
        errors.append(f"Found {html_doc.count('ß')} occurrences of 'ß'!")

    if "--vscode-" in html_doc or "--app-" in html_doc:
        errors.append("Found forbidden '--vscode-' or '--app-' token!")

    if "gstatic.com/antigravity" in html_doc:
        errors.append("Found Antigravity-only Tailwind URL in standalone index.html!")

    for item in items:
        for f in item.get("facts", []):
            if not str(f.get("sourceUrl", "")).startswith("https://"):
                errors.append(f"Invalid fact sourceUrl in {item.get('id')}: {f.get('sourceUrl')}")
        for s in item.get("sources", []):
            if not str(s.get("url", "")).startswith("https://"):
                errors.append(f"Invalid source url in {item.get('id')}: {s.get('url')}")

    if errors:
        for e in errors:
            print("VALIDATION ERROR:", e, file=sys.stderr)
        sys.exit(1)
    print("Standalone build checks PASSED (0x ß, 16 items, all https URLs, Dark/Light ready).")


if __name__ == "__main__":
    build()
