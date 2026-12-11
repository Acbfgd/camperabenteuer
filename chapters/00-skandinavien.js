/*
 * KAPITEL 0 – Unsere erste große Tour (Lofoten & Schweden)  ·  VERGANGENE REISE
 *
 * Status 'locked-past': Die Reise ist auf der Europakarte sichtbar (Route + Name),
 * zeigt "Bald spielbar" mit Schloss und ist NICHT auswählbar/spielbar.
 * Sie blockiert auch keine anderen Kapitel (past: true).
 *
 * Später freischalten:
 *   1. Levels unten in "levels" eintragen (gleiches Format wie in 01-berge.js:
 *      type 'drive' | 'walk', theme, length, road, obstacles, coins, bubbles, ...)
 *   2. status: 'locked-past'  ->  status: 'playable'
 *   3. Fertig – das Kapitel ist dann auf der Karte wählbar.
 */
CG.registerChapter({
  id: '00-skandinavien',
  number: 0,
  past: true,                     // vergangene Reise: wird chronologisch vor Kapitel 1 einsortiert
  status: 'locked-past',          // 'locked-past' = sichtbar, aber noch nicht spielbar | 'playable'
  lockedText: 'Bald spielbar',

  title: 'Unsere erste große Tour',
  subtitle: 'Lofoten, Lappland & Stockholm',
  date: 'TODO: Datum',                          // TODO: z.B. 'Sommer 2024'
  place: 'Lofoten (Norwegen), Schwedisch-Lappland & Stockholm',

  // Hauptknoten auf der Karte (Pin)
  map: { lon: 13.9, lat: 68.2, label: 'Lofoten', labelSide: 'left' },   // labelSide: 'left' setzt die Beschriftung links vom Pin
  // Route ab Zuhause (Nürnberg) in Reihenfolge: Nürnberg > Lofoten > Lappland > Stockholm > zurück nach Nürnberg
  route: [
    { lon: 13.9, lat: 68.2, label: 'Lofoten' },     // Norwegen, Lofoten
    { lon: 19.5, lat: 68.0, label: 'Lappland' },    // Schwedisch-Lappland (ca. Kiruna/Abisko), etwa gleiche Breite wie Lofoten
    { lon: 18.07, lat: 59.33, label: 'Stockholm' }  // Stockholm
  ],
  returnHome: true,               // gestrichelte Rückfahrt Stockholm > Nürnberg anzeigen

  // TODO: Intro-Dialog (Insider von der Tour)
  intro: [
    { who: 'sys', name: 'Bordcomputer', text: 'Ziel: so weit nach Norden wie es geht.' },
    { who: 'basti', text: 'TODO Insider' },
    { who: 'jenny', text: 'TODO Insider' }
  ],

  // TODO: Levels nachträglich bauen. Ideen:
  //  - drive: Lange Anfahrt durch Schweden (Elche statt Steinböcke, Mücken-Wolken)
  //  - drive: Lappland-Straße (Rentiere, Mitternachtssonne)
  //  - walk:  Stockholm: Gamla Stan, Fähre, Zimtschnecken-Stopp
  //  - drive: Lofoten-Brücken & Küstenstraße (Wind als Gegner)
  //  - walk:  Wanderung auf einen Gipfel (z.B. Reinebringen) – Treppenstufen als Plattformen
  //  - walk:  Mitternachtssonne am Strand – Zimtschnecken & Muscheln sammeln
  levels: [],

  // TODO: Finale-Szene
  finale: null,

  // TODO: echte Fotos eintragen (src: 'img/…jpg')
  memories: [
    { caption: 'TODO: Lofoten' },
    { caption: 'TODO: Lappland' },
    { caption: 'TODO: Stockholm' }
  ],
  ending: { title: 'TODO', text: 'TODO', bonus: 10 }
});
