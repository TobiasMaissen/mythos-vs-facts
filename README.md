# Musk: Mythos & Fakten (`mythos-vs-facts`)

Eine ruhige, klar strukturierte Fakten-Übersicht zu **16 verbreiteten Alltagsbehauptungen** rund um Elon Musk — direkt eingeordnet, ohne Lernkarten, Quiz oder Textwände (**Stand Dezember 2026**, gestützt auf **120 direkt verlinkte Medien- und Primärquellen**).

## Prinzip: Aussage · Fakten · Medienquellen

Jeder Eintrag folgt demselben klaren Redaktionsaufbau und ist sofort lesbar (umschaltbar zwischen **Fakten** und kompakter **Liste**):

1. **Alltags-Aussage** — die verbreitete Laien-/Stammtisch-Headline im Klartext, samt klarer Einstufung (*Faktenwidrig*, *Stark verzerrt*, *Kontext fehlt* oder *Berechtigte Debatte*).
2. **Die Fakten** — 1–2 Sätze Kurzfazit plus 4 konkrete Zahlen-Fakten mit direktem Klick-Link zum jeweiligen Beleg.
3. **Wo Kritik berechtigt bleibt** — knappe, ehrliche Einordnung realer Kritikpunkte.
4. **Quellen & Medien** — die wichtigsten renommierten Medien, Behörden und Studien unmittelbar sichtbar und klickbar, plus aufklappbare Detail-Bibliografie mit Belegtext.

## Die 16 geprüften Alltagsbehauptungen

| # | Kategorie | Alltags-Aussage | Einstufung |
|---|---|---|---|
| 01 | Raumfahrt & Umwelt | «Er müllt den Weltraum mit Starlink voll.» | Stark verzerrt |
| 02 | Raumfahrt & Umwelt | «Seine Raketenstarts machen das Klima kaputt.» | Stark verzerrt |
| 03 | Raumfahrt & Umwelt | «Er ist nur dank Staats-Subventionen reich geworden.» | Kontext fehlt |
| 04 | Raumfahrt & Umwelt | «Raumfahrt ist nur ein teures Milliardärs-Hobby.» | Kontext fehlt |
| 05 | Auto & DE | «Teslas fangen ständig Feuer – rollende Brandbomben!» | Stark verzerrt |
| 06 | Auto & DE | «Musk vernichtet Jobs und schadet dem Standort Deutschland.» | Kontext fehlt |
| 07 | Auto & DE | «Die Gigafactory saugt Brandenburg das Grundwasser weg.» | Stark verzerrt |
| 08 | Auto & DE | «E-Auto-Batterien sind schlimmer fürs Klima und voller Kinder-Kobalt.» | Faktenwidrig |
| 09 | Politik & X | «Er hat Starlink für die Ukraine abgestellt und hilft Russland.» | Stark verzerrt |
| 10 | Politik & X | «Mit DOGE hat er bei Trump wahllos den Staat zerschlagen.» | Berechtigte Debatte |
| 11 | Politik & X | «Er hat Twitter/X komplett ruiniert und an die Wand gefahren.» | Stark verzerrt |
| 12 | Politik & X | «Er klagt gegen OpenAI nur aus Neid und will KI ausbremsen.» | Kontext fehlt |
| 13 | Geld & Tech | «Niemand darf eine Billion Dollar auf dem Konto horten.» | Stark verzerrt |
| 14 | Geld & Tech | «Ein Einzelner darf nicht so viel Macht über kritische Technik haben.» | Berechtigte Debatte |
| 15 | Geld & Tech | «Er ist gar kein Ingenieur – er kauft nur fremde Ideen ein.» | Faktenwidrig |
| 16 | Geld & Tech | «Seine Versprechen kommen immer zu spät – alles nur heisse Luft.» | Kontext fehlt |

## Projektstruktur

```text
mythos-vs-facts/
├── index.html                        # Fertige, eigenständige Web-App (Dark/Light-Toggle, GitHub-Pages-ready)
├── data/
│   ├── facts.json                    # Redaktionelle Fakten-Daten (16 Aussagen, 120 direkt verlinkte Quellen)
│   ├── fact_check_report.md          # Unabhängiger Faktenprüfungs- und Korrekturbericht
│   └── dossiers/
│       ├── dossier_space.json        # Roh-Dossier Raumfahrt & Umwelt (#01–#04)
│       ├── dossier_industry.json     # Roh-Dossier Auto, Arbeit & DE (#05–#08)
│       ├── dossier_geopolitics.json  # Roh-Dossier Geopolitik & Plattformen (#09–#12)
│       └── dossier_wealth.json       # Roh-Dossier Geld, Macht & Tech (#13–#16)
└── src/
    ├── build.py                      # Erzeugt index.html reproduzierbar aus data/facts.json, src/styles.css & src/app.js
    ├── styles.css                    # Standalone-CSS inkl. Dark-/Light-Theme-Tokens
    └── app.js                        # Redaktions-Feed, Filter, Volltextsuche, Fakten-/Listen-Ansicht & Theme-Toggle
```

## Lokal öffnen & neu bauen

- **Direkt im Browser öffnen:** `index.html` doppelklicken oder lokal servieren:
  ```bash
  python3 -m http.server 8080
  ```
- **Nach Änderungen an Texten/Daten neu bauen:**
  ```bash
  python3 src/build.py
  ```
- **GitHub Pages:** In den Repository-Einstellungen unter *Settings → Pages* den Branch `main` und den Ordner `/ (root)` wählen (`index.html` läuft ohne Build-Step direkt aus dem Root).
