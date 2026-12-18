#!/usr/bin/env python3
"""Distill the 4 verified dossier JSONs into data/experiences_v2.json and validate strictly."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DOSSIER_DIR = DATA_DIR / "dossiers"
DOSSIER_FILES = [
    "dossier_space.json",
    "dossier_industry.json",
    "dossier_geopolitics.json",
    "dossier_wealth.json",
]
OUT_PATH = DATA_DIR / "experiences_v2.json"

CATEGORY_SHORT = {
    "space": "Raumfahrt",
    "industry": "Auto & DE",
    "geopolitics": "Politik & X",
    "wealth": "Geld & Tech",
}

DISTILLED = {
    "weltraumschrott": {
        "headlineClaim": "«Er müllt den Weltraum mit Starlink voll.»",
        "heroStat": {
            "value": "< 5 Jahre",
            "label": "bis ein Starlink von selbst verglüht",
        },
        "quiz": {
            "question": "Wie lange kreist ein kaputter Satellit ab 1'000 km Höhe — verglichen mit Starlink?",
            "options": ["Rund 10 Jahre", "Rund 100 Jahre", "Über 1'000 Jahre"],
            "correctIndex": 2,
            "revealPunchline": "Über 1'000 Jahre! Starlink fliegt tief bei 480–550 km und verglüht von selbst in unter 5 Jahren.",
        },
        "stage": {
            "title": "Die Höhe entscheidet über den Schrott",
            "prompt": "Zieh den Satelliten höher und sieh, wie lange Trümmer im All bleiben.",
            "takeaway": "Tiefe Bahnen reinigen sich von selbst — echter Langzeit-Müll kreist viel höher.",
        },
        "counterfactual": {
            "question": "Wäre der Weltraumschrott ohne Starlink weg?",
            "answer": "Nein: Langlebiger Müll aus Raketenstufen und Waffentests kreist viel höher bei 700–1'200 km. Zudem starten China und Amazon längst eigene Netze.",
            "chips": [
                {
                    "icon": "fire",
                    "stat": "99,7 % weg",
                    "text": "Russland-Trümmer bei 480 km verglühten in 5 Jahren",
                },
                {
                    "icon": "alert",
                    "stat": "65 % noch da",
                    "text": "China-Waffentest (865 km) kreist 19 Jahre später weiter",
                },
                {
                    "icon": "shield",
                    "stat": "1 zu 1 Mio.",
                    "text": "Starlink weicht 100× vorsichtiger aus als die ISS",
                },
            ],
        },
        "verdict": {
            "whyNot": "Steuerbare Satelliten tief bei 480–550 km sind kein ewiger Müll. Langlebiger Schrott stammt vor allem aus höheren Bahnen, Raketenstufen und Waffentests.",
            "fairPoint": "Die Wissenschaft warnt zu Recht: Satelliten stören Teleskope und Funkastronomie (32× mehr Strahlung bei V2-Mini). Auch Metallstaub beim Verglühen sorgt für Kritik.",
        },
    },
    "raketen-klima": {
        "headlineClaim": "«Seine Raketenstarts machen das Klima kaputt.»",
        "heroStat": {
            "value": "< 0,001 %",
            "label": "Anteil aller Raketen am globalen CO₂",
        },
        "quiz": {
            "question": "Wie viel CO₂ stösst die Luftfahrt pro Jahr aus — gegenüber ~0,18 Mio. t bei allen Raketen?",
            "options": ["~10 Mio. t", "~1'000 Mio. t", "~38'000 Mio. t"],
            "correctIndex": 1,
            "revealPunchline": "Rund 1'000 Mio. t (1 Mrd. t)! Alle Raketen weltweit liegen bei ~0,18 Mio. t — unter 0,001 % des CO₂.",
        },
        "stage": {
            "title": "Finde die Rakete im CO₂-Raster",
            "prompt": "Such den winzigen Raketen-Punkt im Luftfahrt-Feld — und halte dann Tesla dagegen.",
            "takeaway": "Beim direkten CO₂ sind Raketen winzig — Teslas Flotte und Speicher sparten 2025 rund 37 Mio. t ein.",
        },
        "counterfactual": {
            "question": "Würde ein SpaceX-Stopp das Weltklima retten?",
            "answer": "Ein Stopp aller SpaceX-Starts senkt weltweites CO₂ um unter 0,0002 % — wie wenige Stunden Luftfahrt. Einwegraketen brauchen pro Tonne sogar mehr Material.",
            "chips": [
                {
                    "icon": "leaf",
                    "stat": "37 Mio. t",
                    "text": "CO₂e sparten Tesla-Autos und Speicher allein 2025 ein",
                },
                {
                    "icon": "recycle",
                    "stat": "95 % recycelt",
                    "text": "Fast jede Falcon 9 fliegt mit gebrauchtem Booster",
                },
                {
                    "icon": "globe",
                    "stat": "Klimadaten",
                    "text": "Falcon 9 bringt wichtige Klimasatelliten ins All",
                },
            ],
        },
        "verdict": {
            "whyNot": "Beim CO₂-Ausstoss sind Raketen im Weltvergleich kaum messbar (0,00018 % durch Falcon 9). Selbst die gesamte Raumfahrt liegt weit unter der Luftfahrt.",
            "fairPoint": "Forscher warnen aber vor Russ in der Stratosphäre: Dort wirkt er 500× stärker als am Boden. Weil Raketenstarts sich seit 2020 vervierfachten, braucht es klare Regeln.",
        },
    },
    "subventionen": {
        "headlineClaim": "«Er ist nur dank Staats-Subventionen reich geworden.»",
        "heroStat": {
            "value": "9 Jahre",
            "label": "zu früh zahlte Tesla den Staatskredit zurück",
        },
        "quiz": {
            "question": "Was zahlte die NASA pro Astronauten-Sitz bei SpaceX — statt $90 Mio. bei Boeing?",
            "options": ["$20 Mio.", "$55 Mio.", "$110 Mio."],
            "correctIndex": 1,
            "revealPunchline": "$55 Mio. pro Sitz! Über $22 Mrd. der oft zitierten $38 Mrd. waren solche Spar-Aufträge für den Staat.",
        },
        "stage": {
            "title": "Geschenk oder gutes Geschäft?",
            "prompt": "Vergleiche die NASA-Sitzpreise und schalte auf die Staats-Bilanz um.",
            "takeaway": "SpaceX sparte der NASA Milliarden, und Tesla zahlte seinen $465-Mio.-Kredit mit Zinsen vorzeitig zurück.",
        },
        "counterfactual": {
            "question": "Hätte es ohne den Staat überhaupt geklappt?",
            "answer": "Kaum so schnell: 2008 rettete ein NASA-Vertrag SpaceX vor dem Aus. Ohne SpaceX hätte die NASA aber noch lange bis $90 Mio. pro Sitz an Russland gezahlt.",
            "chips": [
                {
                    "icon": "ticket",
                    "stat": "$55 Mio. / Sitz",
                    "text": "Crew Dragon statt $86–90 Mio. bei Russland oder Boeing",
                },
                {
                    "icon": "bank",
                    "stat": "$11,2 Mrd. Minus",
                    "text": "Kostete die GM-Rettung — Tesla zahlte plus Zinsen zurück",
                },
                {
                    "icon": "flame",
                    "stat": "$725 Mrd. / Jahr",
                    "text": "Flossen 2024 weltweit direkt in fossile Subventionen (IWF)",
                },
            ],
        },
        "verdict": {
            "whyNot": "Festpreis-Aufträge und ein früh zurückgezahlter Kredit sind keine Geldgeschenke. Durch SpaceX sparte der US-Staat Milliarden gegenüber Sojus und Boeing.",
            "fairPoint": "Staatliche Regeln halfen Tesla dennoch stark: $13,4 Mrd. kamen über CO₂-Zertifikate rein, plus Steuerpakete. Musks pauschale Kritik an Fördergeld wirkt da widersprüchlich.",
        },
    },
    "weltraum-ego-hobby": {
        "headlineClaim": "«Raumfahrt ist nur ein teures Milliardärs-Hobby.»",
        "heroStat": {
            "value": "13,6 Mio.",
            "label": "Starlink-Anschlüsse in 174 Ländern",
        },
        "quiz": {
            "question": "Wie viel Prozent der US-Bundesausgaben fliessen 2026 in die gesamte NASA?",
            "options": ["Rund 0,33 %", "Rund 4,5 %", "Rund 12 %"],
            "correctIndex": 0,
            "revealPunchline": "Nur 0,33 % ($24,4 Mrd.)! Weltweit fliessen $450 Mrd. in Kosmetik und $2'887 Mrd. ins Militär.",
        },
        "stage": {
            "title": "Was die Welt wirklich ausgibt",
            "prompt": "Vergleiche die Blasengrössen — und schalte um auf den Nutzen für die Erde.",
            "takeaway": "Raumfahrt kostet viel weniger als gedacht — und versorgt 13,6 Mio. Anschlüsse sowie Notrufe im Funkloch.",
        },
        "counterfactual": {
            "question": "Was würde der Erde heute ohne SpaceX fehlen?",
            "answer": "Nach dem Sojus-Aus 2022 hätten Europa und die USA kaum eigene Starts für Klimasatelliten gehabt. Auch globales Internet für abgelegene Schulen gäbe es so kaum.",
            "chips": [
                {
                    "icon": "signal",
                    "stat": "13,6 Mio.",
                    "text": "Haushalte, Schulen und Schiffe in 174 Ländern online",
                },
                {
                    "icon": "rocket",
                    "stat": "−95 % Kosten",
                    "text": "Vom $54'500-Shuttle auf $2'700/kg mit Falcon 9",
                },
                {
                    "icon": "money",
                    "stat": "$73,7 Mrd.",
                    "text": "Raumfahrt-Geld wird auf der Erde bezahlt (NASA-Effekt)",
                },
            ],
        },
        "verdict": {
            "whyNot": "SpaceX löst vor allem sehr irdische Probleme: Internet im Funkloch, Katastrophenhilfe, Klimadaten und westliche Raumfahrt. Das Geld landet in Jobs auf der Erde.",
            "fairPoint": "Musks Mars-Termine blieben bisher Luftschlösser: Für 2026 versprach er fünf Mars-Flüge, keiner fand statt (neu frühestens 2028). Auch seine All-Dominanz bleibt heikel.",
        },
    },
    "tesla-braende-framing": {
        "headlineClaim": "«Teslas fangen ständig Feuer — rollende Brandbomben!»",
        "heroStat": {
            "value": "8× seltener",
            "label": "brennen Teslas pro km als der US-Schnitt",
        },
        "quiz": {
            "question": "Wie viele Fahrzeuge brennen in den USA im Schnitt — an einem einzigen Tag?",
            "options": ["Etwa 40 Autos", "Etwa 570 Autos", "Etwa 3'500 Autos"],
            "correctIndex": 1,
            "revealPunchline": "Rund 570 Autos pro Tag (~208'000 im Jahr)! Fast alle sind Verbrenner — in News steht nur «PKW».",
        },
        "stage": {
            "title": "Schlagzeile vs. Feuerwehr-Statistik",
            "prompt": "Klick die Schlagzeile zum Wechseln — und starte den US-Tageszähler.",
            "takeaway": "Ein einzelner Tesla-Brand schafft es in die Schlagzeilen, während 570 tägliche US-Brände anonym bleiben.",
        },
        "counterfactual": {
            "question": "Was wäre, wenn Medien jede Automarke nennen würden?",
            "answer": "Stünde bei jedem Brand die Automarke statt nur «PKW», wären die News voll von Verbrennern. Dass E-Autos gefährlicher wirken, liegt vor allem an Klick-Schlagzeilen.",
            "chips": [
                {
                    "icon": "flag",
                    "stat": "4,5 vs. 69",
                    "text": "Brände je 100'000 Pkw in Schweden 2025: E/Hybrid vs. Rest",
                },
                {
                    "icon": "flame",
                    "stat": "7,4 % Brände",
                    "text": "In Norwegen machen E-Autos 28,3 % aller Pkw aus",
                },
                {
                    "icon": "newspaper",
                    "stat": "AXA 2022",
                    "text": "Inszenierter Tesla-Brand ohne Akku-Zellen: AXA entschuldigte sich",
                },
            ],
        },
        "verdict": {
            "whyNot": "Flottendaten und Feuerwehr-Statistiken aus den USA, Schweden und Norwegen zeigen klar: Teslas und E-Autos brennen deutlich seltener als Verbrenner.",
            "fairPoint": "Brennt ein Akku doch, ist das Löschen und Kühlen aufwendiger. Auch Kritik an rein elektronischen Türgriffen bei Stromausfall stimmt — China verbietet sie ab 2027.",
        },
    },
    "jobs-deutschland": {
        "headlineClaim": "«Musk vernichtet Jobs und schadet dem Standort Deutschland.»",
        "heroStat": {
            "value": "+12'600 Jobs",
            "label": "neu aufgebaut in Grünheide seit 2020",
        },
        "quiz": {
            "question": "Wie viele Jobs bauen VW, Audi, Bosch, ZF & Co. in Deutschland ab — während Tesla ein Werk baut?",
            "options": ["~15'000 Jobs", "~45'000 Jobs", "Über 92'000 Jobs"],
            "correctIndex": 2,
            "revealPunchline": "Über 92'000 Stellen fallen weg — während Tesla in Brandenburg 12'600 neue Jobs aufgebaut hat.",
        },
        "stage": {
            "title": "Die Deutschland-Job-Waage",
            "prompt": "Leg die Stellenabbauten der Traditionskonzerne auf die Waage — und dann Giga Berlin.",
            "takeaway": "Während die deutsche Autoindustrie seit 2018 rund 142'500 Jobs verlor, schuf Tesla 12'600 neue Stellen.",
        },
        "counterfactual": {
            "question": "Hätte Deutschland ohne Tesla weniger Stellen verloren?",
            "answer": "Nein: Hohe Kosten, China-Konkurrenz und Verbrenner-Aus treffen VW, Bosch & ZF sowieso. Ohne Tesla fehlte Brandenburg aber sein grösster privater Arbeitgeber.",
            "chips": [
                {
                    "icon": "factory",
                    "stat": "~5 Mrd. €",
                    "text": "Bereits investiert in Grünheide (plus 3 Mrd. € Ausbauplan)",
                },
                {
                    "icon": "users",
                    "stat": ">1'600",
                    "text": "Ehemals Arbeitslose fanden in der Gigafactory einen Job",
                },
                {
                    "icon": "globe",
                    "stat": "134'785",
                    "text": "Tesla-Mitarbeitende weltweit Ende 2025 (2019: 48'016)",
                },
            ],
        },
        "verdict": {
            "whyNot": "Musk als Jobkiller für Deutschland darzustellen dreht die Fakten um. Sieben Traditionskonzerne bauen über 92'000 Stellen ab, während Tesla 12'600 neue schuf.",
            "fairPoint": "Die Kritik an der Arbeitskultur stimmt: Tesla lehnt Tarifverträge ab und bekämpft die IG Metall. Auch hoher Druck, Hausbesuche 2024 und 10-%-Kürzungen waren umstritten.",
        },
    },
    "giga-berlin-wasser": {
        "headlineClaim": "«Tesla saugt Brandenburg leer und rodet gesunden Wald.»",
        "heroStat": {
            "value": "0,30 Mio. m³",
            "label": "Frischwasser 2025 (−33 % weniger als 2024)",
        },
        "quiz": {
            "question": "Wie viel mehr Wasser pumpt der Braunkohle-Nachbar LEAG als Teslas Gigafactory?",
            "options": ["5× mehr", "50× mehr", "525× mehr"],
            "correctIndex": 2,
            "revealPunchline": "525× mehr! Tesla braucht 0,30 Mio. m³ — die Braunkohle nebenan 160 Mio. m³.",
        },
        "stage": {
            "title": "Der Wassertropfen-Schock",
            "prompt": "Lass die 525 Braunkohle-Tropfen neben Teslas Tropfen fallen — und prüfe den Wald.",
            "takeaway": "Tesla recycelt 100 % Prozesswasser, braucht 1,51 m³ pro Auto und forstete 637 ha Mischwald auf.",
        },
        "counterfactual": {
            "question": "Wäre Brandenburg ohne Tesla nicht mehr trocken?",
            "answer": "Nein: Die Trockenheit kommt von wenig Regen, Klimawandel und über 58 Mrd. m³ abgepumptem Tagebau-Wasser. Ohne Teslas 0,30 Mio. m³ bliebe das Problem fast identisch.",
            "chips": [
                {
                    "icon": "drop",
                    "stat": "1,51 m³ / Auto",
                    "text": "Fast halb so viel wie der EU-Auto-Schnitt (2,84 m³)",
                },
                {
                    "icon": "recycle",
                    "stat": "−33 % Wasser",
                    "text": "2025 sank der Verbrauch dank 100 % Recycling stark",
                },
                {
                    "icon": "tree",
                    "stat": "173 → 637 ha",
                    "text": "Karton-Kiefernplantage ersetzt durch neuen Mischwald",
                },
            ],
        },
        "verdict": {
            "whyNot": "Tesla nutzt nur 0,305 Mio. m³ (knapp 22 % seines Limits) — und der Wald war eine Kiefernplantage auf altem Industrieland. Die Braunkohle pumpt 525× mehr.",
            "fairPoint": "Trotzdem ist der Standort heikel: Tesla nutzt echtes Trinkwasser in einer trockenen Region — teils im Wasserschutzgebiet. Neuer Mischwald braucht 15–20 Jahre.",
        },
    },
    "batterien-kobalt": {
        "headlineClaim": "«E-Auto-Akkus sind schlimmer fürs Klima und voller Kobalt.»",
        "heroStat": {
            "value": "−73 % CO₂",
            "label": "über das ganze Autoleben im EU-Mix",
        },
        "quiz": {
            "question": "Nach wie vielen Kilometern überholt ein E-Auto im EU-Strommix den Benziner beim CO₂?",
            "options": ["Nach ~17'000 km", "Nach ~90'000 km", "Nach ~160'000 km"],
            "correctIndex": 0,
            "revealPunchline": "Schon nach ~17'000 km (in Deutschland ~28'000 km)! Am Ende spart es im EU-Mix 73 % CO₂.",
        },
        "stage": {
            "title": "Wann überholt das E-Auto den Benziner?",
            "prompt": "Schieb die Autos über die Strasse, wechsle den Strommix — und klick auf den Kobalt-Fakt.",
            "takeaway": "Ein E-Auto holt den Akku-Rucksack früh auf — und über 55 % neuer Akkus brauchen gar kein Kobalt mehr.",
        },
        "counterfactual": {
            "question": "Was passiert, wenn wir einfach beim Verbrenner bleiben?",
            "answer": "Ein Verbrenner verbrennt rund 17'000 Liter Sprit und stösst 56 Tonnen CO₂ aus — unwiderruflich weg. Akkumetalle dagegen fördert man einmal und recycelt sie zu über 95 %.",
            "chips": [
                {
                    "icon": "battery",
                    "stat": ">55 % LFP",
                    "text": "Über die Hälfte neuer E-Auto-Akkus hat 0 % Kobalt",
                },
                {
                    "icon": "oil",
                    "stat": "Raffinerien",
                    "text": "Auch für Benzin und Diesel braucht es Kobalt zum Entschwefeln",
                },
                {
                    "icon": "recycle",
                    "stat": ">95 % zurück",
                    "text": "Redwood recycelt Akkumetalle — ab 2031 EU-Pflicht",
                },
            ],
        },
        "verdict": {
            "whyNot": "Unabhängige Studien (ICCT, Fraunhofer) sind eindeutig: E-Autos sparen 40–73 % CO₂, Akkus halten locker 320'000 km und die Mehrheit neuer Zellen ist kobaltfrei.",
            "fairPoint": "Rohstoff-Lieferketten bleiben ein Problem: Im Kongo gibt es weiter Kinderarbeit, Nickelabbau schadet dem Wald, und China beherrscht >80 % der Zellproduktion.",
        },
    },
    "starlink-ukraine": {
        "headlineClaim": "«Er schaltete Starlink für die Ukraine ab und hilft Russland.»",
        "heroStat": {
            "value": "50'000+",
            "label": "Starlink-Terminals im Einsatz für die Ukraine",
        },
        "quiz": {
            "question": "Wie viele Starlink-Terminals schaltete SpaceX im Sept. 2022 über der Krim ab?",
            "options": ["0 (war nie aktiv)", "Rund 500 Terminals", "Alle 20'000 Terminals"],
            "correctIndex": 0,
            "revealPunchline": "Null! Über der Krim war Starlink wegen US-Sanktionen nie an — Musks Biograf korrigierte den Fehler 2023.",
        },
        "stage": {
            "title": "Starlink im Krieg: 2022 bis 2026",
            "prompt": "Klick dich durch die Zeitpunkte — von der Notfall-Hilfe bis zur Russen-Sperre.",
            "takeaway": "Starlink hielt die Ukraine seit Feb. 2022 online und kappte 2026 russische Schwarzmarkt-Geräte.",
        },
        "counterfactual": {
            "question": "Was wäre im Ukraine-Krieg ohne Starlink passiert?",
            "answer": "Kurz vor dem Angriff hackte Russland das Viasat-Netz der Ukraine. Ohne zehntausende Starlink-Geräte wären Frontfunk, Drohnen und Spitäler zusammengebrochen.",
            "chips": [
                {
                    "icon": "bolt",
                    "stat": "48 Stunden",
                    "text": "Nach dem Hilferuf lief Starlink landesweit in der Ukraine",
                },
                {
                    "icon": "shield",
                    "stat": "3'000 Starshield",
                    "text": "Militärisch verschlüsselte Terminals über das Pentagon",
                },
                {
                    "icon": "lock",
                    "stat": "Feb. 2026",
                    "text": "SpaceX und Kiew sperren russische Schwarzmarkt-Geräte",
                },
            ],
        },
        "verdict": {
            "whyNot": "Über der Krim wurde kein laufender Dienst abgestellt, sondern keine Sanktions-Ausnahme freigeschaltet. Seit 2022 trägt Starlink das Kommunikationsnetz der Ukraine.",
            "fairPoint": "Die Sorge vor Ein-Mann-Macht im Krieg ist aber berechtigt. Musks provokante Tweets, Streit mit Polen und Debatten um ein 160-km/h-Drohnenlimit zeigen das Risiko klar.",
        },
    },
    "doge-staat": {
        "headlineClaim": "«Er hat bei Trump wahllos den US-Staat zerschlagen.»",
        "heroStat": {
            "value": "1,1 Bio. $",
            "label": "US-Zinsen 2026 — mehr als das Militär",
        },
        "quiz": {
            "question": "Wie viel Prozent der Zuschuss-Kürzungen auf DOGEs Spar-Website waren laut Rechnungshof unbelegt?",
            "options": ["Rund 15 %", "Rund 50 %", "Rund 96 %"],
            "correctIndex": 2,
            "revealPunchline": "96 % unbelegt! Und trotz 237'652 Stellen weniger stiegen die US-Ausgaben 2026 um $386 Mrd.",
        },
        "stage": {
            "title": "Schulden-Realität vs. DOGE-Trichter",
            "prompt": "Vergleiche Zinsen und Militär — und klick dich durch den DOGE-Spar-Trichter.",
            "takeaway": "Die US-Schuldenkrise ist real, doch DOGE verfehlte sein $2-Bio.-Ziel meilenweit.",
        },
        "counterfactual": {
            "question": "Wären die US-Schulden ohne DOGE kleiner oder grösser?",
            "answer": "Fast gleich: Über zwei Drittel des Budgets sind feste Posten wie Renten, Gesundheit und Zinsen. Eine Reform über den Kongress hätte aber viel weniger Chaos erzeugt.",
            "chips": [
                {
                    "icon": "chart",
                    "stat": "40+ Bio. $",
                    "text": "US-Staatsschulden überschritten im August 2026 diese Marke",
                },
                {
                    "icon": "users",
                    "stat": "−10,3 % Stellen",
                    "text": "237'652 Stellen weg — meist über bezahlte Abfindungen",
                },
                {
                    "icon": "clock",
                    "stat": "130 Tage",
                    "text": "Musk schied Ende Mai 2025 nach Streit ums Budgetgesetz aus",
                },
            ],
        },
        "verdict": {
            "whyNot": "Das Schuldenproblem ist kein Hirngespinst: Die USA zahlen erstmals mehr für Zinsen ($1,1 Bio.) als fürs Militär. Und das Budget entscheidet am Ende der Kongress.",
            "fairPoint": "Die Kritik an DOGE ist hart und berechtigt: Sparzahlen waren zu 96 % unbelegt, Entlassungen chaotisch, Interessenkonflikte offensichtlich und die USAID-Kürzungen verheerend.",
        },
    },
    "x-twitter-kollaps": {
        "headlineClaim": "«Er hat Twitter/X komplett ruiniert und zerstört.»",
        "heroStat": {
            "value": "550 Mio.",
            "label": "aktive X-Nutzer trotz −80 % Belegschaft",
        },
        "quiz": {
            "question": "Wie stark bremsen Community Notes das Weiterverbreiten falscher Posts auf X?",
            "options": ["Rund −12 %", "Rund −46,1 %", "Rund −85 %"],
            "correctIndex": 1,
            "revealPunchline": "Um 46,1 % (PNAS 2025)! Selbst Meta, YouTube und TikTok kopierten das System — aber X' Werbeumsatz fiel um 60 %.",
        },
        "stage": {
            "title": "4 Prophezeiungen im Realitäts-Check",
            "prompt": "Tippe jede Karte an und dreh sie um: Was wurde vorhergesagt — was geschah wirklich?",
            "takeaway": "X brach technisch nie zusammen und prägte die Branche, verlor aber 60 % seines Werbeumsatzes.",
        },
        "counterfactual": {
            "question": "Wie sähe Twitter ohne Musks Übernahme heute aus?",
            "answer": "Das alte Twitter schrieb in 8 von 10 Jahren rote Zahlen, hätte aber wohl stabilere Werbeeinnahmen behalten. Dafür gäbe es Community Notes wohl kaum als Branchenstandard.",
            "chips": [
                {
                    "icon": "users",
                    "stat": "550 Mio. Nutzer",
                    "text": "Aktive X-Nutzende pro Monat plus 6,3 Mio. Bezahl-Abos",
                },
                {
                    "icon": "check",
                    "stat": "97 % akkurat",
                    "text": "Faktentreue der Community Notes zu Impfungen (JAMA)",
                },
                {
                    "icon": "trending-down",
                    "stat": "−60 % Werbung",
                    "text": "Werbeumsatz sank von $4,51 Mrd. (2021) auf ~$1,8 Mrd.",
                },
            ],
        },
        "verdict": {
            "whyNot": "Der prophezeite Technik-Kollaps nach 80 % Stellenabbau blieb aus. X zählt ~550 Mio. aktive Nutzer und setzte mit Community Notes einen neuen Standard gegen Fake News.",
            "fairPoint": "Wirtschaftlich traf der Umbau X hart: Der Werbeumsatz fiel um 60 %, erst der xAI-Deal rettete den Wert. Zudem fördern Klick-Prämien Bots, Spam und künstliche Empörung.",
        },
    },
    "openai-ki-monopol": {
        "headlineClaim": "«Er greift OpenAI aus Neid an und will KI ausbremsen.»",
        "heroStat": {
            "value": "122 Tage",
            "label": "Bauzeit von xAIs 100'000-GPU-Cluster",
        },
        "quiz": {
            "question": "Auf welchen Wert stieg die einstige OpenAI-Stiftung nach dem Umbau bis März 2026?",
            "options": ["$90 Mrd.", "$320 Mrd.", "$852 Mrd."],
            "correctIndex": 2,
            "revealPunchline": "$852 Mrd.! Aus dem einstigen Non-Profit (Musk spendete <$45 Mio.) wurde ein Konzern — xAI kontert mit $250 Mrd.",
        },
        "stage": {
            "title": "Von der Stiftung zum Milliarden-Duell",
            "prompt": "Schieb den Zeitregler von 2015 bis 2026 und verfolg den Bruch zwischen OpenAI und xAI.",
            "takeaway": "Musk bremste KI nicht aus, sondern baute mit Colossus in 122 Tagen harte Konkurrenz zu OpenAI.",
        },
        "counterfactual": {
            "question": "Wie sähe die KI-Welt ohne Musk heute aus?",
            "answer": "Ohne Musks Starthilfe hätte OpenAI 2015 kaum Top-Forscher gewonnen. Und ohne xAI läge die westliche KI-Spitze noch enger bei Microsoft, Google und Amazon.",
            "chips": [
                {
                    "icon": "heart",
                    "stat": "<$45 Mio.",
                    "text": "Spendete Musk 2015 für die gemeinnützige OpenAI-Gründung",
                },
                {
                    "icon": "cpu",
                    "stat": "200'000 GPUs",
                    "text": "xAIs Colossus verdoppelte sich nach 122 Tagen rasch",
                },
                {
                    "icon": "scale",
                    "stat": "Verjährt",
                    "text": "Jury wies Musks Klage 2026 aus Fristgründen ab",
                },
            ],
        },
        "verdict": {
            "whyNot": "Musk verschlief KI nicht, sondern gründete OpenAI 2015 als Non-Profit mit. Dass eine steuerbegünstigte Stiftung zum $852-Mrd.-Konzern wird, wirft echte Rechtsfragen auf.",
            "fairPoint": "Als reiner Open-Source-Retter überzeugt Musk nicht: 2017/18 wollte er OpenAI selbst kontrollieren. Auch xAIs Top-Modelle sind zu, und Memphis-Turbinen sorgten für Ärger.",
        },
    },
    "trillionaer-vermoegen": {
        "headlineClaim": "«Niemand darf eine Billion auf dem Konto horten.»",
        "heroStat": {
            "value": ">95 % Aktien",
            "label": "in Firmen gebunden — kein Bargeld-Tresor",
        },
        "quiz": {
            "question": "Wie viel Buchvermögen verlor Musk im Sommer 2026 in nur sechs Wochen?",
            "options": ["~$50 Mrd.", "~$200 Mrd.", "~$750 Mrd."],
            "correctIndex": 2,
            "revealPunchline": "Rund $750 Mrd. (von $1,45 Bio. auf $695,7 Mrd.)! Kein Bargeld-Tresor schrumpft so — es sind Aktienkurse.",
        },
        "stage": {
            "title": "Versuch es auszucashen!",
            "prompt": "Zieh den Verkaufs-Regler hoch und sieh, was mit Kurs, Steuern und Pensionskassen passiert.",
            "takeaway": "Ein Massenverkauf drückt den Kurs massiv — und 80,1 % von Tesla gehören anderen Anlegern und Pensionskassen.",
        },
        "counterfactual": {
            "question": "Was passiert bei einem erzwungenen Aktienverkauf?",
            "answer": "Man verteilt kein Bargeld um, sondern drückt Kurse zulasten von Pensionskassen. Musk hätte wohl die Kontrolle verloren, bevor SpaceX und Tesla profitabel wurden.",
            "chips": [
                {
                    "icon": "users",
                    "stat": "80,1 % andere",
                    "text": "Über 4'334 Fonds, Pensionskassen & Kleinanleger halten Tesla",
                },
                {
                    "icon": "receipt",
                    "stat": "~$11 Mrd. Steuer",
                    "text": "Zahlte Musk 2021 beim Ausüben von Aktienoptionen",
                },
                {
                    "icon": "lock",
                    "stat": "Verkaufssperre",
                    "text": "SpaceX-Anteile bis Juni 2027, viele Tesla-Aktien bis 2028",
                },
            ],
        },
        "verdict": {
            "whyNot": "Musk hortet keine Billion in bar: Über 95 % sind schwankende Firmenanteile mit Verkaufssperren. Auch das 2025er-Paket zahlt nur bei extremem Kursanstieg auf $8,5 Bio.",
            "fairPoint": "Extreme Macht durch Geld bleibt berechtigte Kritik: Musk verpfändete 207,5 Mio. Aktien für steuerfreie Kredite und gab über $291 Mio. für Politik aus.",
        },
    },
    "machtkonzentration": {
        "headlineClaim": "«Ein Einzelner darf nicht so viel Macht über Technik haben.»",
        "heroStat": {
            "value": ">80 % Masse",
            "label": "aller Fracht ins All brachte SpaceX 2025 hoch",
        },
        "quiz": {
            "question": "Wie oft startete Europas Ariane 6 von 2024 bis 2026 — im Vergleich zu 165 Falcon-9-Starts 2025?",
            "options": ["10 Starts", "48 Starts", "95 Starts"],
            "correctIndex": 0,
            "revealPunchline": "Nur 10 Starts in zweieinhalb Jahren! SpaceX dominiert, weil alte Platzhirsche jahrelang nicht lieferten.",
        },
        "stage": {
            "title": "Die «Wer liefert?»-Arena",
            "prompt": "Wechsle zwischen Raketen, Satelliten und E-Autos — und sieh, woher die Dominanz kommt.",
            "takeaway": "SpaceX kaufte keine Rivalen auf — seine Vormacht entstand, weil Konkurrenten jahrelang zurücklagen.",
        },
        "counterfactual": {
            "question": "Wo stünde der Westen heute ohne Musks Firmen?",
            "answer": "Nach dem Sojus-Aus 2022 und den Verspätungen von Ariane 6 und Starliner hätte der Westen kaum bezahlbaren Zugang zum All gehabt. Auch Krisen-Internet fehlte weltweit.",
            "chips": [
                {
                    "icon": "rocket",
                    "stat": "165 vs. 10",
                    "text": "Falcon 9 allein 2025 gegen alle Ariane-6-Flüge bis Ende 2026",
                },
                {
                    "icon": "alert",
                    "stat": "−$16 Mrd.",
                    "text": "Verlor Fords E-Auto-Sparte (2022–2025), Boeing >$2 Mrd.",
                },
                {
                    "icon": "car",
                    "stat": "Echter Wettbewerb",
                    "text": "Bei E-Autos zog BYD 2025 vorbei — Dominanz ist kein Gesetz",
                },
            ],
        },
        "verdict": {
            "whyNot": "Musk erschlich kein Monopol durch Zukäufe oder Schutzgesetze. SpaceX und Tesla füllten ein Innovationsloch, weil etablierte Riesen nicht lieferten.",
            "fairPoint": "Dennoch ist dies der stärkste Kritikpunkt: Über 80 % Stimmrechte bei SpaceX, Starlink und xAI in einer Hand sind ein echtes Klumpenrisiko. Es braucht starke Rivalen.",
        },
    },
    "kein-ingenieur": {
        "headlineClaim": "«Er ist kein Ingenieur, sondern nur ein Marketing-Investor.»",
        "heroStat": {
            "value": "6 Top-Ingenieure",
            "label": "bestätigen öffentlich seine Technik-Führung",
        },
        "quiz": {
            "question": "Wie viele Mitarbeitende hatte Tesla, als Musk im Februar 2004 mit $6,5 Mio. einstieg?",
            "options": ["Nur 3 Personen", "Rund 120 Personen", "Über 1'000 Personen"],
            "correctIndex": 0,
            "revealPunchline": "Nur 3 Personen — keine Fabrik, kein Serienauto! Und SpaceX gründete Musk 2002 komplett bei Null.",
        },
        "stage": {
            "title": "Was echte Chef-Ingenieure sagen",
            "prompt": "Blättere durch die Zeugnisse von 6 Top-Ingenieuren — und tippe die 4 Technik-Badges an.",
            "takeaway": "Weggefährten wie John Carmack und Tom Mueller belegen: Musk denkt tief in Physik und Systembau.",
        },
        "counterfactual": {
            "question": "Reicht viel Geld allein, um SpaceX oder Tesla zu bauen?",
            "answer": "Das Gegenbeispiel läuft live: Boeing, VW und Jeff Bezos hatten viel mehr Kapital als Musk 2002. Geld allein brachte aber weder Raketen-Landungen noch Gigacasting.",
            "chips": [
                {
                    "icon": "degree",
                    "stat": "B.A. Physik",
                    "text": "Bestätigte Abschlüsse in Physik und Ökonomie (UPenn)",
                },
                {
                    "icon": "wrench",
                    "stat": "70 → 1 Teil",
                    "text": "Gigacasting sparte in Fremont rund 300 Roboter ein",
                },
                {
                    "icon": "rocket",
                    "stat": "<$3 vs. $150–200",
                    "text": "Starship-Wechsel von Kohlefaser auf Edelstahl pro Kilo",
                },
            ],
        },
        "verdict": {
            "whyNot": "Ein blosser Investor gründet kein SpaceX bei Null und überzeugt keine NASA-Veteranen. Physikstudium, Hardware-Wechsel und 6 Ingenieur-Zeugnisse widerlegen den Mythos.",
            "fairPoint": "Ein einsames Genie ist Musk aber nicht: Zehntausende Ingenieure machen die Detailarbeit. Sein harter Stil vergrault Talente — und der Cybertruck wurde zum Flop.",
        },
    },
    "zu-spaete-versprechen": {
        "headlineClaim": "«Er liefert immer zu spät — alles nur Hype und Luftschlösser.»",
        "heroStat": {
            "value": "37 Flüge",
            "label": "mit demselben Falcon-9-Booster geflogen",
        },
        "quiz": {
            "question": "Wie viele Jahre Verspätung hat das Bahnprojekt Stuttgart 21 (2019 → 2031)?",
            "options": ["+6 Jahre", "+12 Jahre", "+20 Jahre"],
            "correctIndex": 1,
            "revealPunchline": "12 Jahre Verspätung (und 14,5 Mrd. € statt 4,1 Mrd.)! Selbst der BER kam 9 Jahre zu spät — Robotaxi 6 Jahre.",
        },
        "stage": {
            "title": "Das grosse Verspätungs-Rennen",
            "prompt": "Starte das Rennen der Verspätungen — und schalte um auf das, was trotzdem gelang.",
            "takeaway": "Musks Termine sind chronisch zu optimistisch — aber seine Teams liefern Durchbrüche Jahre vor allen anderen.",
        },
        "counterfactual": {
            "question": "Sind sichere Termine ohne Durchbruch besser?",
            "answer": "Alte Konzerne versprachen weniger — und kamen bei Ariane 6 oder SLS trotzdem Jahre zu spät. Ehrlichere Termine für Käufer hätten Tesla aber viel Vertrauen bewahrt.",
            "chips": [
                {
                    "icon": "rocket",
                    "stat": "37 Flüge",
                    "text": "Rekord eines einzelnen Falcon-9-Boosters plus Mechazilla-Fang",
                },
                {
                    "icon": "trophy",
                    "stat": "Welt-Nr. 1",
                    "text": "Model Y wurde 2023 das meistverkaufte Auto der Welt",
                },
                {
                    "icon": "brain",
                    "stat": ">30 Patienten",
                    "text": "Neuralink erhielt im Nov. 2026 FDA-Start für Zulassungsstudie",
                },
            ],
        },
        "verdict": {
            "whyNot": "Verspätet geliefert ist nicht nie geliefert: 37 Booster-Flüge, gefangene Starship-Stufen und 13,6 Mio. Starlink-Kunden sind reale Durchbrüche, keine Luftschlösser.",
            "fairPoint": "Wo Kunden vorab zahlen, ist «Elon Time» aber inakzeptabel: Jahrelange FSD-Zusagen führten zu Klagen und einer DMV-Rüge — und der Cybertruck läuft 2027 in Austin aus.",
        },
    },
}


def count_sentences(text: str) -> int:
    # Mask common abbreviations and decimal/number dots so only real sentence endings count
    cleaned = re.sub(
        r"\b(Mio|Mrd|Bio|ca|ggü|Jan|Feb|Mär|Apr|Jun|Jul|Aug|Sept|Okt|Nov|Dez|B\.A|B\.S|z\.B|u\.a|Nr)\.",
        r"\1<DOT>",
        text,
    )
    cleaned = re.sub(r"(\d)\.", r"\1<DOT>", cleaned)
    # Remove trailing ellipsis or abbreviations
    parts = [p.strip() for p in re.split(r"[.!?]+(?:\s+|$)", cleaned) if p.strip()]
    return len(parts)


def extract_numbers(text: str) -> set[str]:
    # Extract normalized numeric tokens (digits with optional thousands ' and decimal , or .)
    raw = re.findall(r"\d+(?:['’]\d+)*(?:[,.]\d+)?", text)
    return {r.replace("’", "'") for r in raw}


def main():
    originals = []
    for fn in DOSSIER_FILES:
        data = json.loads((DOSSIER_DIR / fn).read_text(encoding="utf-8"))
        domain = data["domain"]
        for c in data["cards"]:
            originals.append((domain, c))

    assert len(originals) == 16, f"Expected 16 original cards, got {len(originals)}"

    cards_v2 = []
    total_sources = 0
    around_corner = 0

    for domain, orig in originals:
        cid = orig["id"]
        assert cid in DISTILLED, f"Missing distilled entry for {cid}"
        d = DISTILLED[cid]

        card = {
            "id": cid,
            "number": orig["number"],
            "domain": domain,
            "category": orig["category"],
            "categoryShort": CATEGORY_SHORT[domain],
            "isAroundTheCorner": orig["isAroundTheCorner"],
            "headlineClaim": d["headlineClaim"],
            "heroStat": d["heroStat"],
            "quiz": d["quiz"],
            "stage": {
                "title": d["stage"]["title"],
                "prompt": d["stage"]["prompt"],
                "takeaway": d["stage"]["takeaway"],
                "visualType": orig["realityCheck"]["visualSpec"]["type"],
                "visualData": orig["realityCheck"]["visualSpec"]["data"],
            },
            "counterfactual": d["counterfactual"],
            "verdict": {
                "tag": orig["verdict"]["tag"],
                "severity": orig["verdict"]["severity"],
                "whyNot": d["verdict"]["whyNot"],
                "fairPoint": d["verdict"]["fairPoint"],
            },
            "sources": orig["sources"],
        }
        cards_v2.append(card)
        total_sources += len(orig["sources"])
        if orig["isAroundTheCorner"]:
            around_corner += 1

    # Sort strictly by number 1..16
    cards_v2.sort(key=lambda x: x["number"])

    payload = {
        "meta": {
            "title": "Musk: Mythos vs. Realität",
            "subtitle": "16 Behauptungen. Tippe eine Karte an — rate, probier es selbst aus, versteh es in 30 Sekunden.",
            "asOf": "Dezember 2026",
            "totalCards": len(cards_v2),
            "totalSources": total_sources,
            "aroundTheCornerCount": around_corner,
            "categories": [
                {"id": "space", "label": "Raumfahrt", "fullLabel": "Raumfahrt & Umwelt"},
                {"id": "industry", "label": "Auto & DE", "fullLabel": "Auto, Arbeit & DE"},
                {"id": "geopolitics", "label": "Politik & X", "fullLabel": "Geopolitik & Plattformen"},
                {"id": "wealth", "label": "Geld & Tech", "fullLabel": "Geld, Macht & Tech"},
            ],
        },
        "cards": cards_v2,
    }

    out_str = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    OUT_PATH.write_text(out_str, encoding="utf-8")

    # ================= STRICT VALIDATION =================
    errors = []
    warnings = []

    # 1. Zero eszett
    if "ß" in out_str:
        errors.append(f"Found {out_str.count('ß')} occurrences of 'ß'!")

    # 2. Count checks
    if len(cards_v2) != 16:
        errors.append(f"Card count {len(cards_v2)} != 16")
    if [c["number"] for c in cards_v2] != list(range(1, 17)):
        errors.append("Card numbers not 1..16")
    if total_sources != 122:
        errors.append(f"Total sources {total_sources} != 122")
    if around_corner != 7:
        errors.append(f"Around-the-corner count {around_corner} != 7")

    orig_by_id = {c["id"]: c for _, c in originals}
    correct_idx_dist = {0: 0, 1: 0, 2: 0}

    for c in cards_v2:
        cid = f"#{c['number']:02d} {c['id']}"
        orig = orig_by_id[c["id"]]

        # Character limits
        limits = [
            ("headlineClaim", c["headlineClaim"], 65),
            ("heroStat.value", c["heroStat"]["value"], 16),
            ("heroStat.label", c["heroStat"]["label"], 45),
            ("quiz.question", c["quiz"]["question"], 105),
            ("quiz.revealPunchline", c["quiz"]["revealPunchline"], 130),
            ("stage.title", c["stage"]["title"], 45),
            ("stage.prompt", c["stage"]["prompt"], 95),
            ("stage.takeaway", c["stage"]["takeaway"], 130),
            ("counterfactual.question", c["counterfactual"]["question"], 65),
            ("counterfactual.answer", c["counterfactual"]["answer"], 170),
            ("verdict.whyNot", c["verdict"]["whyNot"], 175),
            ("verdict.fairPoint", c["verdict"]["fairPoint"], 175),
        ]
        for field, val, max_len in limits:
            if len(val) > max_len:
                errors.append(f"{cid} {field}: {len(val)} > {max_len} chars -> {val!r}")

        # Quiz checks
        opts = c["quiz"]["options"]
        if len(opts) != 3:
            errors.append(f"{cid} quiz.options must have 3 items")
        for idx, opt in enumerate(opts):
            if len(opt) > 28:
                errors.append(f"{cid} quiz.options[{idx}]: {len(opt)} > 28 chars -> {opt!r}")
        ci = c["quiz"]["correctIndex"]
        if ci not in (0, 1, 2):
            errors.append(f"{cid} invalid correctIndex {ci}")
        else:
            correct_idx_dist[ci] += 1

        # Chips checks
        chips = c["counterfactual"]["chips"]
        if len(chips) != 3:
            errors.append(f"{cid} must have exactly 3 counterfactual chips")
        for idx, ch in enumerate(chips):
            if len(ch["stat"]) > 20:
                errors.append(f"{cid} chips[{idx}].stat: {len(ch['stat'])} > 20 -> {ch['stat']!r}")
            if len(ch["text"]) > 70:
                errors.append(f"{cid} chips[{idx}].text: {len(ch['text'])} > 70 -> {ch['text']!r}")

        # Sentence limits
        for field, val, max_s in [
            ("stage.takeaway", c["stage"]["takeaway"], 1),
            ("counterfactual.answer", c["counterfactual"]["answer"], 2),
            ("verdict.whyNot", c["verdict"]["whyNot"], 2),
            ("verdict.fairPoint", c["verdict"]["fairPoint"], 2),
        ]:
            sc = count_sentences(val)
            if sc > max_s:
                errors.append(f"{cid} {field}: {sc} sentences > {max_s} -> {val!r}")

        # Verbatim fidelity checks
        if c["stage"]["visualType"] != orig["realityCheck"]["visualSpec"]["type"]:
            errors.append(f"{cid} visualType mismatch")
        if c["stage"]["visualData"] != orig["realityCheck"]["visualSpec"]["data"]:
            errors.append(f"{cid} visualData mismatch")
        if c["verdict"]["tag"] != orig["verdict"]["tag"]:
            errors.append(f"{cid} verdict.tag mismatch")
        if c["verdict"]["severity"] != orig["verdict"]["severity"]:
            errors.append(f"{cid} verdict.severity mismatch")
        if c["sources"] != orig["sources"]:
            errors.append(f"{cid} sources mismatch")

        # Number audit (compare distilled prose excluding quiz wrong distractors against original dossier JSON)
        orig_blob = json.dumps(orig, ensure_ascii=False)
        orig_nums = extract_numbers(orig_blob)
        prose_parts = [
            c["headlineClaim"],
            c["heroStat"]["value"],
            c["heroStat"]["label"],
            c["quiz"]["question"],
            c["quiz"]["options"][c["quiz"]["correctIndex"]],
            c["quiz"]["revealPunchline"],
            c["stage"]["title"],
            c["stage"]["prompt"],
            c["stage"]["takeaway"],
            c["counterfactual"]["question"],
            c["counterfactual"]["answer"],
            *[ch["stat"] + " " + ch["text"] for ch in c["counterfactual"]["chips"]],
            c["verdict"]["whyNot"],
            c["verdict"]["fairPoint"],
        ]
        new_nums = extract_numbers(" ".join(prose_parts))
        missing_in_orig = sorted(new_nums - orig_nums)
        if missing_in_orig:
            warnings.append(f"{cid} numbers to verify against original: {missing_in_orig}")

    print(f"Wrote {OUT_PATH} ({len(out_str):,} bytes)")
    print(f"Cards: {len(cards_v2)}, Sources: {total_sources}, Around-the-corner: {around_corner}, Eszett: {out_str.count('ß')}")
    print(f"Quiz correctIndex distribution: {correct_idx_dist}")

    if warnings:
        print("\n--- NUMBER AUDIT NOTES (inspect manually!) ---")
        for w in warnings:
            print("  NOTE:", w)

    if errors:
        print("\n!!! VALIDATION ERRORS !!!")
        for e in errors:
            print("  ERROR:", e)
        raise SystemExit(1)
    else:
        print("\nALL HARD VALIDATION CHECKS PASSED!")


if __name__ == "__main__":
    main()
