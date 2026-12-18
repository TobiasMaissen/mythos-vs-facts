# Fact-Check & Redaktions-Audit — Elon-Musk-Faktencheck-Dossier (Stand: Dezember 2026)

**Status:** **FREIGEGEBEN** (alle 4 Dossiers / alle 16 Karten nach Revisionsrunde unabhängig verifiziert)  
**Prüfdatum:** 15. Dezember 2026  
**Umfang:** 4 Domain-Dossiers, 16 Karten (`#1`–`#16`), 122 geprüfte Quellen-URLs  

---

## 1. Gesamtbefund & Qualitätskriterien

| Kriterium | Ergebnis |
|---|---|
| JSON-Syntax & Pflichtschema (alle 16 Karten) | **Bestanden** (0 Fehler; alle Felder inkl. `visualSpec`, `counterfactual`, `legitimateCriticism` vollständig) |
| Schweizer Hochdeutsch (`0× ß`, `«»`-Guillemets, Apostroph-Tausender) | **Bestanden** (`0× ß`, `0× „/“` in allen 4 Dateien) |
| Urteils-Balance & Tonalität (NZZ-/Faktencheck-Niveau) | **Bestanden** (`2× Faktenwidrig`, `7× Stark verzerrt`, `5× Kontext fehlt`, `2× Berechtigte Debatte`; jede Karte benennt harte, berechtigte Kritik) |
| «Um die Ecke»-Karten (`isAroundTheCorner: true`) | **7 Karten** (`#4`, `#6`, `#7`, `#8`, `#11`, `#12`, `#16`) |
| Aktualität (Stand Dezember 2026) | **Bestanden** (inkl. SpaceX-IPO Juni 2026, Q3-2026-Zahlen, Starship-Catch 14.11.2026, Neuralink FDA LINK 25.11.2026, CBO FY2026 Nov. 2026, GAO Aug./Sept. 2026, Tesla EMAS Sept. 2026, Giga-Berlin-Ausbau Nov. 2026, Ford Köln Dez. 2026) |
| Cross-Dossier-Konsistenz | **Bestanden** (alle gemeinsamen Kennzahlen über Dossiers hinweg abgeglichen) |

---

## 2. Aufgedeckte Mängel & verifizierte Korrekturen (Audit-Protokoll)

Alle vier Dossiers wurden unabhängig gegen Primärquellen (SEC-Filings, GAO, CBO, ESA DISCOSweb, Jonathan McDowell, SIPRI, IEA, ICCT, Pew Research, ZDFheute/dpa, Fortune/Forbes) gegengeprüft. Folgende sachliche, mathematische und quellenkritische Mängel wurden identifiziert und von den jeweiligen Autoren vollständig behoben:

### Dossier 1 — `dossier_space.json` (Karten #1–#4, 31 Quellen)
1. **Karte #1 (`weltraumschrott`) — ESA- vs. McDowell-Katalogmathematik behoben:** Starlink-Anteil (`~64 %` nach CelesTrak/McDowell `~17'300` aktiven Satelliten) sauber vom konservativeren ESA-Katalog (`15'700` funktionierende Satelliten) abgegrenzt; fehlende `1'445` sonstige Trümmer/missionsbezogene Objekte (`PD/PM/RD/RM`) in `esaCatalogNov2026` ergänzt, sodass die Teilposten exakt auf `47'605` summieren.
2. **Karte #2 (`raketen-klima`) — Prozent-Konsistenz Luftfahrt behoben:** `~2,6 %` der fossilen CO2-Emissionen (`1'000 / 38'200 Mt`) bzw. `~2,5 %` inkl. Landnutzung konsistent zwischen Text, `keyMetrics` und Chart-Daten abgestimmt.
3. **Karte #4 (`weltraum-ego-hobby`) — Cross-Dossier-Abgleich mit SEC S-1 & CBO FY2026:** SpaceX-Nutzlastmasse 2025 von `2'330 t` auf geprüften S-1-Wert `2'213 Tonnen (>80 %)` (konsistent mit Karte #14) korrigiert; Starlink-Historie auf geprüfte SEC-S-1-Zahlen (`2,3 Mio.` Dez. 2023 → `4,4 Mio.` Dez. 2024 → `8,9 Mio.` Dez. 2025 → `13,6 Mio.` Sept. 2026, zzgl. `>22 Mio.` Starlink-Mobile) umgestellt; NASA-Budgetanteil FY 2026 (`24,4 Mrd. $ / 7,40 Bio. $`) von `0,35 %` auf `~0,33 %` korrigiert.

### Dossier 2 — `dossier_industry.json` (Karten #5–#8, 28 Quellen)
1. **Karte #5 (`tesla-braende-framing`) — KRITISCH: Unseriöse Reddit-Stichprobe entfernt & Norwegen-Summe korrigiert:** Die ursprünglich als «Systematische Medien-Stichprobe (57 % vs. 3,7 %)» ausgegebene Zahl stammte aus einem unbegutachteten Reddit-Post (`r/CarsAustralia`, nur `n = 7` Tesla-Artikel). Vollständig aus `keyMetrics` und `visualSpec.data` entfernt und durch primär belegte **NFPA-2024-Basisdaten** (`~208'000` US-Fahrzeugbrände/Jahr bzw. `~570/Tag`, 15 % aller 1,388 Mio. US-Brände) ersetzt. In `norwayH1_2025` `otherOrUnknownFires: 2` ergänzt (`359 + 12 + 30 + 2 = 403`).
2. **Karte #6 (`jobs-deutschland`) — Porsche & Ford präzisiert:** Porsche-Abbau exakt an die ZDFheute-Quelle (27.7.2026) auf `−8'900` in der Region Stuttgart (`~3'900 + 5'000`, zzgl. ~500 bei Töchtern) angeglichen; bei Ford (`−2'900`) explizit klargestellt, dass zur Vermeidung von Doppelzählungen mit dem am 1. Dez. 2026 angekündigten Produktionsende 2028 (`2'300` Jobs) nur das 2024er-Programm in die konservative Summe (`−95'350`) eingeht.
3. **Karte #8 (`batterien-kobalt`) — Primärquelle IEA 2026 ergänzt:** Fehlende Primärquelle **IEA Global EV Outlook 2026** (`>55 %` LFP-Anteil 2025) in `sources` aufgenommen und `germanyCurrentMixApprox: 28000` klar mit der Spanne `[25000, 40000]` km gekennzeichnet.

### Dossier 3 — `dossier_geopolitics.json` (Karten #9–#12, 29 Quellen)
1. **Karte #9 (`starlink-ukraine`) — Datumsfehler bei Polens 5'000 Terminals korrigiert:** Falsche Datierung «Dez. 2026 / Ende 2026» entfernt und korrekt auf die belegte **April-2025-Lieferung** (~29'500 / fast 30'000 Terminals insgesamt; >480 Mio. PLN / ~121 Mio. $ seit 2022, Stand Okt. 2026) korrigiert.
2. **Karte #10 (`doge-staat`) — Rechen-Inkonsistenz `workforceShift` & GAO-Berichtsnummer behoben:** Widersprüchliche Differenz (`−277'872` vs. `−251'000` vs. `−238'000 bis −259'000`) einheitlich auf **Pew Research / OPM (März 2026)** abgestimmt (`2'312'301` → `2'074'649` = `−237'652` / `−10,3 %`, `348'219` Abgänge, `116'912` Zugänge); für die `>6,7 Mrd. $` DRP-Freistellungskosten (~144'312 Beschäftigte) den korrekten Bericht **GAO-26-108477 (Sept. 2026)** samt Link ergänzt.
3. **Karte #11 (`x-twitter-kollaps`) — KRITISCH: Falsche Werbeumsatz-Richtung 2024→2025 korrigiert:** Behauptung einer «leichten Erholung» von `1,73` auf `1,84 Mrd. $` widerlegt und exakt an das geprüfte **SpaceX-SEC-S-1-Filing (Mai 2026)** angepasst: X' Werbeumsatz **sank** 2025 um rund `100 Mio. $` gegenüber Vorjahr auf `~1,8 Mrd. $` (nach `~1,9 Mrd. $` in 2024; −60 % gegenüber `4,51 Mrd. $` in 2021). Zudem MAU präzisiert (`~550 Mio.` X-MAU per März 2026, davon `~117 Mio.` Grok-Nutzer; `6,3 Mio.` zahlende Abos = `4,4 Mio.` X Premium/Premium+ und `1,9 Mio.` SuperGrok) und Counterfactual-Zeitraum von `2013–2021` (9 Jahre) auf `2012–2021` (8 von 10 Jahren defizitär) korrigiert.
4. **Karte #12 (`openai-ki-monopol`) — OpenAI Open-Weights & Grok 2.5 aktualisiert:** Veraltete Behauptung «Seit GPT-2 kaum noch Open-Weights» fair um OpenAIs Release **`gpt-oss-120b` & `gpt-oss-20b` (5. Aug. 2025, Apache 2.0)** samt Primärquelle ergänzt; xAIs Aug.-2025-Release durchgängig präzise als **`Grok 2.5`** benannt.

### Dossier 4 — `dossier_wealth.json` (Karten #13–#16, 34 Quellen)
1. **Karte #13 (`trillionaer-vermoegen`) — Juli-2026-Buchverlust primär belegt & Scheingenauigkeit geglättet:** Peak-to-Trough-Verlust (`1'450 Mrd. USD` am 16. Juni → `695,7 Mrd. USD` Ende Juli 2026 = `~750 Mrd. USD` Buchverlust) direkt über **Fortune / Forbes (29. Juli 2026)** belegt und verlinkt (`troughJuly2026UsdBn: 695.7` ergänzt); `keyMetrics[1]` ohne Scheingenauigkeit konsistent zu `teaserStat` auf `>95 %` geglättet.
2. **Karte #14 (`machtkonzentration`) — Ariane-6-Startzahl verifiziert:** `10` Starts bis Mitte Dez. 2026 (`1` in 2024, `4` in 2025, `5` in 2026 inkl. VA271 Nov. 2026) bestätigt und mit KeepTrack-Quelle belegt.
3. **Karte #16 (`zu-spaete-versprechen`) — NASA-SLS-Mathematik & Neuralink-Präzisierung:** `delayYears` für NASA SLS exakt auf `5` (`2022 − 2017 = 5`, alle Zeilen erfüllen exakt `actualOrTargetYear − plannedYear == delayYears`) korrigiert; bei Neuralink (Karten #14 & #16) klar abgegrenzt, dass die FDA-Freigabe vom 25. Nov. 2026 die **klinische Zulassungsstudie (LINK Pivotal Study)** betrifft und noch keine kommerzielle Marktzulassung darstellt.

---

## 3. Verifizierte Cross-Dossier-Ankerzahlen (Übersicht für `@ui-builder`)

- **SpaceX / Starlink:** `11'171` Starlink-Satelliten im Orbit (`9'278` im Betriebsorbit, `1'951` abgebaut, McDowell 8.12.2026); `13,6 Mio.` Consumer-Anschlüsse in `174` Märkten (Q3 2026, nach `2,3` / `4,4` / `8,9 Mio.` Ende 2023/2024/2025); `165` Falcon-9-Starts 2025 (`95 %` wiederverwendet); `2'213 t` Orbitalmasse 2025 (`>80 %` weltweit); Nasdaq-IPO `SPCX` am `12. Juni 2026` (`1,77 Bio. USD` Bewertung, `85,7 Mrd. USD` Gesamterlös inkl. Greenshoe).
- **Tesla:** `134'785` Mitarbeitende weltweit (SEC 10-K FY2025); `12'600` Beschäftigte in Grünheide (Okt. 2026, `304'734 m³` Frischwasser 2025 = `1,51 m³`/Auto); `46,7 GWh` Energiespeicher 2025 (`36,0 GWh` 9M 2026); `1` Brand je `140 Mio.` Meilen (2012–2024) vs. NFPA/DOT `1` je `17 Mio.` Meilen.
- **US-Haushalt / DOGE:** `40+ Bio. $` Bruttostaatsverschuldung (Aug. 2026); FY 2026 Ausgaben `7,40 Bio. $`, Defizit `1,99 Bio. $` (`6,2 %` BIP, CBO Nov. 2026); Nettozinslast `~1,1 Bio. $` (`19,5 %` Einnahmen); NASA-Budget FY 2026 `24,4 Mrd. $` (`~0,33 %`).
- **Vermögen & KI:** Forbes `890 Mrd. USD` (1. Dez. 2026; Bloomberg Nov. `856 Mrd. USD`), `>95 %` Unternehmensanteile; OpenAI Group PBC `852 Mrd. $` (März 2026), Musk v. Altman am `18. Mai 2026` wegen Verjährung abgewiesen.

---

**Freigabe:** Alle vier JSON-Dossiers in `scratch/` (`dossier_space.json`, `dossier_industry.json`, `dossier_geopolitics.json`, `dossier_wealth.json`) sind vollständig geprüft, konsistent und freigegeben für den Bau der interaktiven Web-App durch `@ui-builder`.
