# Jenny und Bastis Camperabenteuer

Pixel-Art-Browserspiel über eure echten Camper-Reisen. Reines HTML/CSS/JS, kein Build-Schritt.

## Neu in v0.5: Jennys Geburtstags-Abenteuer
**Kapitel 1 „Winterwellness in den Bergen“** ist jetzt eine Geschichte (Jenny spielt die ganze Zeit selbst):
1. **Verirrt im Schneewald** – Jenny verläuft sich im Nebel (Basti ist heimlich am Stellplatz geblieben). Spuren und Wegweiser folgen, Lebkuchenherzen sammeln, Eisflächen, Schneebälle von den Bäumen, ein verspielter Fuchs (springt man drauf, wird er zum Trampolin).
2. **Günther!** – Der Orang-Utan-Plüsch (IKEA DJUNGELSKOG) steckt im Baum. Über Äste hinaufklettern, dann am Schneehaufen 3× „Buddeln“ drücken. Danach sitzt Günther auf Jennys Rücken.
3. **Gemeinsam zurück** – Dämmerung, Wind, zugefrorener See, Hütte. Günther gibt den **Günther-Schwung** (in der Luft nochmal Springen = Doppelsprung) und wittert Geheimpfade (Plattformen erscheinen, wenn man in der Nähe ist). Das Licht (Lichterkette am Camper) kommt näher.
4. **Stellplatz** (Finale) – Basti wartet mit Geschenk und Kuchen mit Kerzen: „Alles Gute zum Geburtstag, Jenny!“ mit Konfetti, Herzen und Endkarte „Happy Birthday Jenny ❤️“. „Weiter“/Tippen schaltet die Sätze weiter.
5. **Bonus** – das alte Fahrlevel (Anfahrt im Camper), erst nach dem Finale frei.

Gemütlich gebaut: keine Herzen/Game-Over, Stürze setzen einfach zum letzten sicheren Punkt zurück, Sammelitems sind optional, großzügige Sprungpuffer (Coyote-Time).
Steuerung wie gehabt: ← → laufen, Springen (in der Luft nochmal = Günther-Schwung, am Schneehaufen = Buddeln), Tippen/„Weiter“ schaltet Dialoge weiter.

Camper = **Carado CV541 Pro** (Foto in `inspo/`), gemalt in `js/camper.js` (Aufstelldach fährt beim Parken hoch). Günther, Fuchs, Schneehaufen, Wegweiser in `js/story-sprites.js`.
Figuren sind größer (ca. 27 Welt-Einheiten, ~58 % der Camperhöhe).

### Platzhalter (TODO) für echte Insider/Daten
Alle Stellen in `chapters/01-berge.js` mit `// TODO` haben einen netten Standardtext, den du durch echte Insider-Sprüche, Datum/Ort/Fotos ersetzen kannst (Intro-Antwort, Schneemann-Spruch, Sturm-Spruch, Bastis Geburtstagsspruch, Widmung auf der Endkarte, Fotos unter `memories`, `date`, `place`, `map`).

## Grafik (ab v0.3)
- Gezeichnet wird in **960×540 Art-Pixeln** (3 Art-Pixel pro Welt-Einheit, Welt = 320×180). Level-Daten,
  Physik und Kollisionen bleiben in Welt-Einheiten, Kapitel-Dateien müssen also nicht angepasst werden.
- Jede Szene malt auf eine Offscreen-Leinwand (960×540), die dann pixelgenau auf den sichtbaren Canvas
  kopiert wird: auf dem Desktop 1:1, beim Vergrößern (Retina/Vollbild) ohne Weichzeichnen.
- Berge, Wald, Campingplatz, Himmel, Boden und Straße werden pro Stimmung (`theme`) einmal vorberechnet (`js/env.js`),
  Figuren, Camper, Items und Requisiten werden beim Start prozedural mit Schattierung und Outline gemalt (`js/sprites.js`, `js/pixel.js`).

## Aussehen (ab v0.4)
- Rahmen um das Spiel (Seitenhintergrund, Kopfzeile, Tabs, Geldbörse, Buttons, Hinweisleiste, Karten-Labels, Dialoge): helle, beige Palette – Farben stehen als CSS-Variablen oben in `css/style.css`.
- Figuren (Basti, Jenny, Platzwart) werden in `js/chars.js` gemalt (Chibi, ca. 22 Welt-Einheiten hoch). Platzwart: grüne Ranger-Jacke, Hut, grauer Schnurrbart.

## Starten
- Lokal: Ordner mit einem kleinen Webserver öffnen, z.B. `python3 -m http.server 8000` im Ordner `game/`, dann http://localhost:8000
- Funktioniert auch direkt per Doppelklick auf `index.html` (Kapitel werden als normale Skripte geladen).
- Steuerung: ← → bzw. A/D, Springen = Leertaste/↑/W, Pause = Esc. Am Handy die großen Buttons.
- Spielstand (Münzen, Upgrades, Fortschritt) liegt im localStorage des Browsers.

## Europakarte
Die Karte ist die Übersicht über alle Reisen: Start ist immer **Zuhause (Nürnberg)**, jede Reise ist ein Pin mit Route.
- Spielbare Reisen: Pin mit Nummer; mit ← → wählen, Pin antippen oder „Losfahren“.
- Vergangene Reisen, die noch nicht nachgebaut sind (`status: 'locked-past'`): grauer Pin mit Schloss, Route und Name sichtbar,
  Label „Bald spielbar 🔒“. Nicht auswählbar und nicht startbar.
- Neue Touren werden nacheinander freigeschaltet (nächste Tour nach Abschluss der vorherigen). Vergangene Reisen (`past: true`)
  blockieren nichts.

## Neues Kapitel (neue Reise) hinzufügen
1. `chapters/01-berge.js` kopieren, z.B. nach `chapters/02-ostsee.js`.
2. Darin anpassen: `id`, `number`, `title`, `subtitle`, `map: { lon, lat, label }`, `intro`, `levels`, `finale` (optional), `memories`, `ending`.
   - Optional eine Route mit mehreren Stopps: `route: [{ lon, lat, label }, …]` und `returnHome: true` (gestrichelte Rückfahrt).
   - Level-Typen: `type: 'drive'` (Fahrabschnitt: `road`, `ice`, `obstacles`, `coins`, `bubbles`)
     und `type: 'walk'` (Laufabschnitt: `gaps`, `platforms`, `items`, `coins`, `stars`, `hazards`, `npcs`, `props`, `goal`).
   - Farben/Stimmung: `theme: 'winterTag' | 'winterAbend' | 'winterNacht' | 'sommer'` (oder eigene Farben über `palette`).
3. Dateinamen in `chapters/manifest.js` eintragen. Fertig – das Kapitel erscheint auf der Karte und wird nach dem vorherigen freigeschaltet.

## Vergangene Reise nachtragen (sichtbar, noch nicht spielbar)
Beispiel: `chapters/00-skandinavien.js` („Unsere erste große Tour“ – Lofoten, Lappland & Stockholm).
1. Neue Datei anlegen, z.B. `chapters/00b-ostsee-2023.js`, mit:
   ```js
   CG.registerChapter({
     id: '00b-ostsee-2023', number: 0,      // kleine Nummer = chronologisch vor den aktuellen Touren
     past: true,                            // vergangene Reise: blockiert keine anderen Kapitel
     status: 'locked-past',                 // sichtbar, „Bald spielbar“, nicht auswählbar
     lockedText: 'Bald spielbar',
     title: 'Ostsee-Wochenende', subtitle: '…',
     map: { lon: 10.9, lat: 54.1, label: 'Ostsee' },             // Pin
     route: [{ lon: 10.9, lat: 54.1, label: 'Ostsee' }],          // Stopps ab Zuhause
     returnHome: true,
     levels: []                                                    // TODO: später
   });
   ```
2. Dateinamen in `chapters/manifest.js` eintragen. Die Reise erscheint sofort auf der Karte (grau, mit Schloss).

## Vergangene Reise später freischalten
1. In der Kapitel-Datei die `levels` bauen (gleiches Format wie in `01-berge.js`), dazu `intro`, `finale`, `memories`, `ending`.
2. `status: 'locked-past'` → `status: 'playable'` ändern (oder die Zeile löschen). `past: true` bleibt stehen.
3. Fertig: Der Pin wird farbig mit Nummer, ist auswählbar und startbar. Kein anderes Kapitel wird dadurch gesperrt.

## Fotos
Fotos nach `photos/` legen und im Kapitel unter `memories` eintragen: `{ src: 'photos/01-berge-1.jpg', caption: '…' }`.

## Platzhalter
Alle Stellen mit `TODO` in den Kapitel-Dateien sind Platzhalter für echte Insider, Orte, Daten und Fotos
(z.B. die genauen Orte der Route (Lappland, Stockholm) in `00-skandinavien.js`).

Kartendaten: Ländergrenzen aus datasets/geo-countries (Natural Earth, ODC-PDDL), vorab gerastert in `js/europe-map.js`
(Generator: `tools/raster3.py` im Projektordner). Relief, Wasser, Wälder und Schnee werden beim Start daraus berechnet.
