# Musk: Mythos vs. Realität (`mythos-vs-facts`)

Eine interaktive, visuell aufgebaute Fakten-Erlebnis-App zu **16 verbreiteten Anti-Musk-Narrativen** — nüchtern, quellenbasiert und ohne Textwände (**Stand Dezember 2026**, gestützt auf **122 geprüfte Primärquellen**).

## Prinzip: Erleben · Entdecken · Verstehen

Statt langer Aufsätze führt jede der 16 Karten durch eine kompakte **4-Schritt-Erlebnis-Bühne**:

1. **Rate mal!** — Kurzer 1-Klick-Schätz-Check mit sofortiger Auflösung.
2. **Selbst erleben** — 16 massgeschneiderte, animierte Simulationen und Vergleiche zum Ausprobieren (u. a. kippende Deutschland-Job-Waage, 525-Wassertropfen-Schock, fahrendes E-Auto mit km-Slider, Orbit-Höhenregler, 570-Brände-Ticker & Schlagzeilen-Flip, 3D-Flip-Karten, Auscash-Simulator und Verspätungs-Rennen gegen BER & Stuttgart 21).
3. **Was wäre ohne ihn?** — Die Gegenfrage in max. 2 kurzen Sätzen plus 3 knappe Fakten-Chips.
4. **Kurz & ehrlich** — Transparente 2-Spalten-Bilanz (*«Darum stimmt das Narrativ so nicht»* vs. *«Was man fair kritisieren darf»*) inklusive standardmässig eingeklappter Primärquellen.

## Die 16 geprüften Narrative

| # | Kategorie | Narrativ | Kernzahl | «Um die Ecke» |
|---|---|---|---|---|
| 01 | Raumfahrt | «Er müllt den Weltraum mit Starlink voll.» | `< 5 Jahre` natürliches Verglühen | |
| 02 | Raumfahrt | «Seine Raketenstarts machen das Klima kaputt.» | `< 0,001 %` am globalen CO₂ | |
| 03 | Raumfahrt | «Er ist nur dank Staats-Subventionen reich geworden.» | `9 Jahre` zu früh Kredit zurückgezahlt | |
| 04 | Raumfahrt | «Raumfahrt ist nur ein teures Milliardärs-Hobby.» | `13,6 Mio.` Starlink-Anschlüsse in 174 Ländern | ✦ |
| 05 | Auto & DE | «Teslas fangen ständig Feuer — rollende Brandbomben!» | `8× seltener` als US-Schnitt | |
| 06 | Auto & DE | «Musk vernichtet Jobs und schadet dem Standort Deutschland.» | `+12'600 Jobs` in Grünheide vs. `>92'000` Abbau bei DE-Konzernen | ✦ |
| 07 | Auto & DE | «Giga Berlin saugt Brandenburg das Grundwasser weg.» | `525× mehr` Wasser durch Braunkohle LEAG nebenan | ✦ |
| 08 | Auto & DE | «E-Auto-Batterien sind schmutziger und voller Kinder-Kobalt.» | `> 55 %` neue Akkus komplett ohne Kobalt (LFP) | ✦ |
| 09 | Politik & X | «Er hat Starlink für die Ukraine abgestellt — er ist für Russland.» | `50'000+` Starlink-Terminals im Ukraine-Einsatz | |
| 10 | Politik & X | «Mit DOGE hat er den US-Staat grundlos zerschlagen.» | `1,1 Bio. $` US-Zinslast/Jahr (> Verteidigungsbudget) | |
| 11 | Politik & X | «Er hat Twitter/X komplett ruiniert und an die Wand gefahren.» | `−46 %` Fake-Reposts durch Community Notes | ✦ |
| 12 | Politik & X | «Er klagt gegen OpenAI nur aus Neid und bremst KI aus.» | `122 Tage` Bauzeit für 100'000-GPU-Cluster Colossus | ✦ |
| 13 | Geld & Tech | «Niemand darf eine Billion Dollar auf dem Konto horten.» | `> 95 %` gebundene Firmenanteile, kein Bargeld | |
| 14 | Geld & Tech | «So viel Macht darf eine einzelne Person nicht haben.» | `> 80 %` globale Orbit-Nutzlastmasse via SpaceX | |
| 15 | Geld & Tech | «Er ist gar kein Ingenieur — er kauft nur fremde Ideen ein.» | `6` Chef-Ingenieure bestätigen seine Technik-Rolle | |
| 16 | Geld & Tech | «Seine Versprechen kommen immer zu spät — nur heisse Luft.» | `+12 Jahre` Verspätung bei Stuttgart 21 (vs. Elon Time) | ✦ |

## Projektstruktur

```text
mythos-vs-facts/
├── index.html                        # Fertige, eigenständige Web-App (Dark/Light-Toggle, GitHub-Pages-ready)
├── data/
│   ├── experiences_v2.json           # Kompakte 4-Schritt-Erlebnisdaten (16 Karten, 122 Primärquellen)
│   ├── fact_check_report.md          # Unabhängiger Faktenprüfungs- und Korrekturbericht
│   └── dossiers/
│       ├── dossier_space.json        # Roh-Dossier Raumfahrt & Umwelt (#01–#04)
│       ├── dossier_industry.json     # Roh-Dossier Auto, Arbeit & DE (#05–#08)
│       ├── dossier_geopolitics.json  # Roh-Dossier Geopolitik & Plattformen (#09–#12)
│       └── dossier_wealth.json       # Roh-Dossier Geld, Macht & Tech (#13–#16)
└── src/
    ├── build.py                      # Erzeugt index.html reproduzierbar aus data/ und src/
    ├── generate_experiences_v2.py    # Destilliert & validiert data/experiences_v2.json aus data/dossiers/
    ├── v2_styles.css                 # Standalone-CSS inkl. Dark-/Light-Theme-Tokens
    ├── v2_app.js                     # Galerie, Filter, Volltextsuche, 4-Schritt-Stepper & Theme-Toggle
    ├── v2_stages_a.js                # Interaktive Bühnen #01–#08
    └── v2_stages_b.js                # Interaktive Bühnen #09–#16
```

## Lokal öffnen & neu bauen

- **Direkt im Browser öffnen:** `index.html` doppelklicken oder lokal servieren:
  ```bash
  python3 -m http.server 8080
  ```
- **Nach Änderungen an Texten/Daten neu bauen:**
  ```bash
  python3 src/generate_experiences_v2.py
  python3 src/build.py
  ```
- **GitHub Pages:** In den Repository-Einstellungen unter *Settings → Pages* den Branch `main` und den Ordner `/ (root)` wählen (`index.html` läuft ohne Build-Step direkt aus dem Root).
