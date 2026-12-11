/*
 * KAPITEL 1 – Winterwellness in den Bergen (Jennys Geburtstagswochenende)
 *
 * STORY: Jennys Geburtstagsmorgen in den verschneiten Bergen. Nach der Sauna verläuft sich Jenny im Schnee-Nebel –
 * und ihr Plüsch-Orang-Utan Günther ist auch weg. Basti ist heimlich am Stellplatz geblieben und bereitet die Überraschung vor.
 *   Stufe 1  "Verirrt im Schneewald"  – Jenny folgt Spuren & Wegweisern, sammelt Lebkuchenherzen.
 *   Stufe 2  "Günther!"               – Jenny klettert zu Günther in den Baum, buddelt ihn aus dem Schnee. (Ab hier zu zweit.)
 *   Stufe 3  "Gemeinsam zurück"       – gefrorener See, Wind, Berghütte; Günther-Schwung = Doppelsprung, er wittert Geheimpfade.
 *   Finale   "Am Stellplatz"          – Lichterkette, Kuchen, Geschenk, Basti: Alles Gute zum Geburtstag!
 *   Bonus    Serpentinen-Anfahrt      – das alte Fahr-Level (optional, nach dem Finale freigeschaltet).
 *
 * Alles mit "TODO" sind Platzhalter: echte Insider, Orte, Daten und Fotos eintragen.
 * Koordinaten:  x = Position im Level (Pixel),  y / h = Hoehe ueber Boden.
 * Wer spricht:  who: 'basti' | 'jenny' | 'guenther' (Gedankenblase)
 * "cozy: true" = kein Game Over: Treffer schubsen nur, Stuerze setzen Jenny sicher zurueck.
 */
CG.registerChapter({
  id: '01-berge',
  number: 1,
  title: 'Winterwellness in den Bergen',
  subtitle: 'Jennys Geburtstagswochenende',
  date: 'Jennys Geburtstag',                // TODO: echtes Datum, z.B. 'Januar 2027'
  place: 'Verschneite Alpen',               // TODO: echter Campingplatz / Ort
  map: { lon: 11.4, lat: 47.27, label: 'Alpen' }, // TODO: echte Koordinaten des Stellplatzes

  // Intro-Dialog vor Kapitelstart (Chat-Stil)
  intro: [
    { who: 'sys', name: 'Bordcomputer', text: 'Ziel: Berge, Schnee, Sauna. Anlass: Jennys Geburtstag. 🎂' },
    { who: 'basti', text: 'Geh ruhig noch eine Runde spazieren, Schatz. Ich … räum nur kurz den Camper auf. 😇' },
    { who: 'jenny', text: 'Du … räumst auf? Freiwillig? Das glaub ich erst, wenn ich es sehe. 😄' },   // TODO Insider: Jennys echte Antwort
    { who: 'sys', name: 'Bordcomputer', text: 'Plötzlich ist Günther weg – ausgerissen! Jenny läuft ihm hinterher, um ihn zurückzuholen. Im Schnee-Nebel verliert sie den Weg …' }
  ],

  levels: [
    // ---------------------------------------------------------------- Stufe 1
    {
      type: 'walk', id: 'schneewald', tab: 'Schneewald', title: 'Verirrt im Schneewald',
      theme: 'winterNebel', cozy: true, scenery: 'forest', fog: 0.95, fogClear: 0.75,
      party: ['jenny'], coinSprite: 'lebkuchen', coinName: 'Lebkuchenherzen',
      hint: '<b>←/→</b> laufen · <b>Springen</b> über Bäche & Eis · Folge den <b>Spuren</b> und Wegweisern. Sammle Lebkuchenherzen 🍪',
      length: 1520, start: 40,
      intro: [
        { who: 'jenny', text: 'Günther! Günther, wo bist du? Komm zurück! … Mist, und jetzt dieser Nebel.', dur: 3.6 },
        { who: 'jenny', text: 'Ich bin Günther hinterhergelaufen – und hab mich verlaufen. An meinem Geburtstag. Typisch. 🙈', dur: 3.8 },
        { who: 'jenny', text: 'Wo steckst du nur, kleiner Ausreißer? Ich hol dich zurück!', dur: 3.4 }
      ],
      gaps: [[430, 462], [1190, 1224]],
      ice: [[540, 640], [1010, 1100]],
      platforms: [
        { x: 270, y: 20, w: 38 }, { x: 440, y: 34, w: 20, float: true }, { x: 700, y: 26, w: 44 },
        { x: 760, y: 46, w: 30, float: true }, { x: 1200, y: 30, w: 20, float: true }, { x: 1300, y: 24, w: 40 }
      ],
      coins: [
        { x: 110, n: 4, y: 2 }, { x: 270, n: 3, y: 28 }, { x: 425, n: 4, y: 40 }, { x: 560, n: 5, y: 2 },
        { x: 705, n: 3, y: 30 }, { x: 770, n: 2, y: 52 }, { x: 880, n: 4, y: 2 }, { x: 1040, n: 4, y: 2 },
        { x: 1190, n: 3, y: 40 }, { x: 1310, n: 4, y: 28 }
      ],
      hazards: [
        { type: 'drop', x: 335, top: 84, ph: 0 }, { type: 'fox', x: 760, range: 70, speed: 0.9 },
        { type: 'drop', x: 960, top: 84, ph: 1.4 }, { type: 'drop', x: 1140, top: 84, ph: 0.6 }, { type: 'snowball', x: 1390, range: 26 }
      ],
      npcs: [
        { x: 880, type: 'snowman', name: 'Schneemann', text: 'Ich bin nur zum Angucken da. Aber der Weg geht da lang →' }  // TODO Insider: eigener Schneemann-Spruch
      ],
      props: [
        { x: 90, type: 'signpost' }, { x: 170, type: 'footprints', n: 10 }, { x: 335, type: 'tree', h: 70 }, { x: 560, type: 'tree', h: 40 },
        { x: 640, type: 'signpost' }, { x: 700, type: 'footprints', n: 8 }, { x: 960, type: 'tree', h: 70 }, { x: 1140, type: 'tree', h: 70 },
        { x: 1260, type: 'footprints', n: 7 }, { x: 1420, type: 'tree', h: 36 }
      ],
      bubbles: [
        { x: 190, who: 'jenny', text: 'Fußspuren im Schnee! Kleine. Vielleicht führen die zum Weg zurück?' },
        { x: 420, who: 'jenny', text: 'Ein Bach! Erst drüber hüpfen, dann Lebkuchen einsammeln. Gegen Frust hilft Zucker. 🍪' },
        { x: 600, who: 'jenny', text: 'Eisglatt hier! Schön langsam … wie ein Pinguin. 🐧' },
        { x: 960, who: 'jenny', text: 'Schneeschuhwandern ist auch nur Spazierengehen mit Muskelkater. 🥾' }  // TODO Insider: Jennys Spruch zum Wandern
      ],
      fallText: 'Brrr! Zum Glück gleich wieder am Ufer.',
      hitText: 'Hoppla! Ein verspielter Schneeball.',
      dropText: 'Pfff! Schnee im Kragen!',
      goal: {
        x: 1450, type: 'signpost',
        seq: [
          { who: 'jenny', text: 'Ein Wegweiser! „Stellplatz → 2 km“. Immerhin die richtige Richtung. 🎉', dur: 3.6 },
          { who: 'jenny', text: 'Und die kleinen Spuren führen genau dahin … Moment. Das sind Pfotenabdrücke? Oder … Plüschfüße?', dur: 4.2 },
          { who: 'jenny', text: 'Ich folge den Spuren. Vielleicht finde ich ja Günther!', dur: 3 }
        ]
      },
      doneTitle: 'Spuren gefunden!',
      doneText: 'Jenny hat den Weg aus dem dichten Nebel gefunden. Die Lebkuchenherzen wandern in die Geldbörse – dafür gibt’s in der Werkstatt Camper-Ausbau.'
    },

    // ---------------------------------------------------------------- Stufe 2
    {
      type: 'walk', id: 'guenther', tab: 'Günther!', title: 'Günther!',
      theme: 'winterTag', cozy: true, scenery: 'forest', fog: 0.35, fogClear: 0.5,
      party: ['jenny'], coinSprite: 'flake', coinName: 'Schneeflocken',
      hintBefore: '<b>←/→</b> laufen · <b>Springen</b> über Bäche · Klettere über die <b>Äste</b>. Folge den kleinen Spuren …',
      hint: 'Da ist er! Klettere über die <b>Äste</b> zu <b>Günther</b> hinauf. Danach: neben den Schneehaufen stellen und <b>Buddeln</b> drücken!',
      length: 1180, start: 40,
      intro: [
        { who: 'jenny', text: 'Die Spuren enden bei dem großen Baum da hinten. Hat sich da oben was bewegt?', dur: 3.8 }
      ],
      gaps: [[300, 332]],
      ice: [[150, 230]],
      platforms: [
        { x: 520, y: 16, w: 36 }, { x: 590, y: 34, w: 30, float: true }, { x: 660, y: 52, w: 30, float: true },
        { x: 722, y: 58, w: 50, float: true }, { x: 305, y: 34, w: 22, float: true }
      ],
      coins: [
        { x: 100, n: 4, y: 2 }, { x: 300, n: 3, y: 42 }, { x: 400, n: 4, y: 2 }, { x: 520, n: 2, y: 24 }, { x: 590, n: 2, y: 42 },
        { x: 660, n: 2, y: 60 }, { x: 960, n: 5, y: 2 }, { x: 1060, n: 4, y: 2 }
      ],
      hazards: [
        { type: 'drop', x: 420, top: 84, ph: 0.5 }, { type: 'fox', x: 230, range: 50, speed: 1 }
      ],
      props: [
        { x: 70, type: 'signpost', flip: false }, { x: 420, type: 'tree', h: 70 }, { x: 620, type: 'tree', h: 92 }, { x: 764, type: 'tree', h: 112 },
        { x: 1010, type: 'tree', h: 40 }, { x: 1120, type: 'tree', h: 62 }
      ],
      bubbles: [
        { x: 75, who: 'jenny', text: 'Noch mehr kleine Abdrücke … die hören beim großen Baum auf.' },
        { x: 480, who: 'jenny', text: 'Ein Plüschohr! … oder ein Ast? Ich muss da hoch. 🌲' },
        { x: 640, who: 'jenny', text: 'Springen von Ast zu Ast – hoffentlich schaut Basti nicht zu.' }
      ],
      fallText: 'Plumps! Zum Glück weicher Schnee. Nochmal.',
      rescue: {
        perch: { x: 752, y: 58 }, pile: { x: 900 },
        buriedText: 'Günther?! Du steckst ja bis zur Nase im Schnee! Warte, ich buddel dich frei!',
        digHint: 'Neben den <b>Schneehaufen</b> stellen und 3× <b>Buddeln</b> drücken!',
        seq: [
          { who: 'jenny', text: 'GÜNTHER!! Da bist du ja, du kleiner Ausreißer! 😭', dur: 3.4, act: 'pop' },
          { who: 'guenther', text: 'Uuh-uuh! 🐒 (Entschuldige, Jenny … ich hab meinen Teddy gesucht. Der geht immer verloren! Und dann … Baum.)', dur: 4.6 },
          { who: 'jenny', text: 'Komm her, Plüschaffe. Ich hab dich. Und ich lass dich nie wieder los.', dur: 3.6, act: 'attach' },
          { who: 'guenther', text: 'Uuh. (Du riechst nach Sauna und Lebkuchen. Perfekt.)', dur: 3.6 },
          { who: 'jenny', text: 'Okay, Team Günther & Jenny: Jetzt finden wir den Stellplatz!', dur: 3.4 },
          { who: 'guenther', text: 'Uh-uh! 🐒 (Tipp: Drück in der Luft nochmal Springen – das gibt Günther-Schwung!)', dur: 4.6 }
        ]
      },
      hintAfter: 'Günther sitzt jetzt auf deinem Rücken. <b>In der Luft nochmal Springen</b> = Günther-Schwung (Doppelsprung)!',
      doneTitle: 'Günther ist wieder da!',
      doneText: 'Ein Orang-Utan-Plüsch, ein bisschen Schnee im Fell – und eine sehr erleichterte Jenny. Ab jetzt sind sie zu zweit.'
    },

    // ---------------------------------------------------------------- Stufe 3
    {
      type: 'walk', id: 'heimweg', tab: 'Heimweg', title: 'Gemeinsam zurück',
      theme: 'winterDaemmerung', cozy: true, scenery: 'forest', fog: 0.5, fogClear: 0.95, beacon: { from: 0.15 },
      party: ['jenny'], guenther: 'carry', coinSprite: 'lebkuchen', coinName: 'Lebkuchenherzen',
      hint: '<b>In der Luft nochmal Springen</b> = Günther-Schwung. Er wittert Geheimpfade ✨. Über das Eis, durch den Wind – das Licht kommt näher!',
      length: 1960, start: 40,
      intro: [
        { who: 'jenny', text: 'Okay, Günther, festhalten. Es wird schon dämmrig – Richtung Stellplatz!', dur: 3.6 },
        { who: 'guenther', text: 'Uuh. 🐒 (Ich bin das Navi. Folge meiner Nase.)', dur: 3.4 }
      ],
      gaps: [[870, 902], [980, 1008], [1400, 1436]],
      ice: [[760, 1060]],
      wind: [{ x0: 560, x1: 730, dir: -1, f: 30 }, { x0: 1500, x1: 1700, dir: 1, f: 38 }],
      platforms: [
        { x: 230, y: 22, w: 40 }, { x: 330, y: 50, w: 34, float: true, hidden: true }, { x: 420, y: 24, w: 30, float: true },
        { x: 600, y: 24, w: 36 },         { x: 1100, y: 22, w: 40 }, { x: 1230, y: 30, w: 30, float: true }, { x: 1250, y: 58, w: 30, float: true, hidden: true },
        { x: 1395, y: 28, w: 24, float: true }, { x: 1560, y: 48, w: 40, float: true, hidden: true }, { x: 1720, y: 26, w: 36 }
      ],
      coins: [
        { x: 110, n: 4, y: 2 }, { x: 230, n: 3, y: 30 }, { x: 330, n: 3, y: 58 }, { x: 430, n: 3, y: 32 }, { x: 600, n: 3, y: 32 },
        { x: 886, n: 2, y: 40 }, { x: 994, n: 2, y: 40 }, { x: 1110, n: 3, y: 30 }, { x: 1250, n: 3, y: 66 }, { x: 1395, n: 2, y: 36 },
        { x: 1560, n: 3, y: 56 }, { x: 1730, n: 3, y: 34 }, { x: 1830, n: 4, y: 2 }
      ],
      hazards: [
        { type: 'drop', x: 270, top: 84, ph: 0 }, { type: 'fox', x: 500, range: 55, speed: 1 },
        { type: 'drop', x: 1180, top: 84, ph: 1.1 }, { type: 'drop', x: 1330, top: 84, ph: 0.4 }, { type: 'snowball', x: 1630, range: 30 }
      ],
      props: [
        { x: 270, type: 'tree', h: 70 }, { x: 120, type: 'tree', h: 40 }, { x: 700, type: 'tree', h: 42 }, { x: 1180, type: 'tree', h: 70 },
        { x: 1330, type: 'tree', h: 70 }, { x: 1120, type: 'hut', text: 'HÜTTE' }, { x: 1020, type: 'signpost' },
        { x: 1880, type: 'camper', licht: true }, { x: 1790, type: 'lantern' }, { x: 1940, type: 'lantern' }
      ],
      bubbles: [
        { x: 60, who: 'guenther', text: 'Uuh! 🐒 (Tipp: In der Luft nochmal Springen = Günther-Schwung!)', dur: 4.4 },
        { x: 560, who: 'jenny', text: 'Puh, Gegenwind! Wer hat den Wind eigentlich bestellt?' },
        { x: 770, who: 'jenny', text: 'Ein zugefrorener See. Günther, nicht strampeln, wir gleiten da einfach drüber. ⛸️' },
        { x: 1100, who: 'guenther', text: 'Uuh-uuh. (Eine Hütte! Kurz aufwärmen? … Ooooh, ich rieche Schokobrezeln! 🥨)', dur: 4 },
        { x: 1480, who: 'jenny', text: 'Wenn ich zuhause bin, will ich eine heiße Schokolade. Mit Sahne. Und Sauna!' },  // TODO Insider: Jennys Spruch bei Sturm
        { x: 1700, who: 'jenny', text: 'Siehst du das Licht da vorn, Günther? Bunt und blinkend … das ist unser Camper!' }
      ],
      fallText: 'Plumps ins Eisloch – aber Günther hält dicht. Weiter!',
      hitText: 'Hoppla! Aber Günther hält sich fest.',
      goal: {
        x: 1850, type: 'none',
        seq: [
          { who: 'jenny', text: 'Unser Camper … mit Lichterkette?! Und sämtliche Fenster leuchten.', dur: 3.6 },
          { who: 'guenther', text: 'Uuh? 🐒 (Sieht aus wie Weihnachten. Oder wie … Überraschung.)', dur: 3.8 },
          { who: 'jenny', text: 'Das riecht verdächtig nach Überraschung. Los, Günther, wir gehen rein!', dur: 3.4 }
        ]
      },
      doneTitle: 'Fast zuhause!',
      doneText: 'Durch Nebel, Eis und Wind – und Günther ist dabei. Am Stellplatz brennt Licht …'
    },

    // ---------------------------------------------------------------- Finale als Level
    { type: 'finale', id: 'stellplatz', tab: 'Stellplatz', title: 'Am Stellplatz' },

    // ---------------------------------------------------------------- Bonus (optional): altes Fahr-Level
    {
      bonus: true,
      type: 'drive', id: 'anfahrt', tab: 'Bonus', title: 'Bonus: Serpentinen-Anfahrt',
      theme: 'winterTag',
      hint: '<b>→</b> Gas · <b>←</b> Bremse · <b>Hüpfer</b> über Felsen & Schneewehen. Hellblaue Stellen sind Eis!',
      length: 2600,
      // Strassenprofil: [Laenge, Anstieg] – positiv = bergauf
      road: [[160, 0], [220, 34], [140, 0], [260, 60], [120, 10], [200, -30], [180, 50], [150, 0], [240, 70], [160, 0], [220, -40], [200, 30], [350, 0]],
      ice: [[590, 720], [1470, 1620], [1880, 2010]],
      obstacles: [
        { x: 330, type: 'rock' }, { x: 470, type: 'drift' }, { x: 860, type: 'rock' },
        { x: 1230, type: 'ibex', range: 16 }, { x: 1350, type: 'drift' }, { x: 1760, type: 'snowman' },
        { x: 2080, type: 'rock' }, { x: 2300, type: 'drift' }, { x: 2420, type: 'rock' }
      ],
      coins: [
        { x: 200, n: 4, h: 10 }, { x: 440, n: 3, h: 24 }, { x: 560, n: 5 }, { x: 950, n: 5 }, { x: 1220, n: 3, h: 26 },
        { x: 1450, n: 4 }, { x: 1700, n: 5, h: 8 }, { x: 2120, n: 4 }, { x: 2350, n: 5, h: 22 }, { x: 2480, n: 4 }
      ],
      bubbles: [
        { x: 45, who: 'jenny', text: 'Geburtstagswochenende, wir kommen! ❄️' },
        { x: 380, who: 'basti', text: 'Navi sagt: noch 12 Kurven. Ich sag: noch 40.' },  // TODO Insider
        { x: 820, who: 'jenny', text: 'Snack-Pause? Wir fahren seit fünf Minuten! 🥨' },  // TODO Insider
        { x: 1300, who: 'basti', text: 'Ein Steinbock! Der guckt genauso verpeilt wie ich morgens.' },
        { x: 1850, who: 'jenny', text: 'Unser Lied! Lauter!! 🎶' },  // TODO Insider: echter Lieblingssong
        { x: 2400, who: 'basti', text: 'Da vorne ist der Campingplatz!' }
      ],
      iceText: 'Uiii, glatt hier! Mit Schneeketten wär das easy.',
      crashText: 'Autsch! Vorsicht, das ist unser Zuhause!',
      goalText: 'Angekommen! Erstmal Heizung an.',
      goalSign: 'CAMPING',
      doneTitle: 'Gut angekommen!',
      doneText: 'Der Carado steht sicher auf dem Stellplatz. Ab jetzt ist Wellness-Wochenende!'  // TODO: Wie lief die echte Anfahrt?
    }
  ],

  // Finale (Level 4): Jenny kommt mit Günther im Arm zurück, Basti wartet mit Kuchen und Geschenk
  finale: {
    type: 'birthday', theme: 'winterNacht', title: 'Alles Gute, Jenny!',
    bigText: 'ALLES GUTE JENNY!',
    lines: [
      { who: 'jenny', text: 'Moment mal … die Lichterkette? Der Kuchen? Basti?! 😳' },
      { who: 'basti', text: 'Alles Gute zum Geburtstag, Jenny! 🎂', act: 'confetti' },
      { who: 'jenny', text: 'Du hast das alles heimlich vorbereitet, während ich mich im Schnee verlaufen hab?' },
      { who: 'basti', text: 'Ich hab nur den Camper „aufgeräumt“. 😇' },  // TODO Insider: Bastis Ausrede
      { who: 'guenther', text: 'Uuh-uuh! 🐒 (Ich war übrigens nicht verloren. Ich hab nur kurz Urlaub gemacht.)', act: 'cheer' },
      { who: 'jenny', text: 'Günther, du Lügner. Aber ihr zwei seid das beste Geburtstagsgeschenk. ❤️', act: 'hearts' },
      { who: 'basti', text: 'Ich hab dich lieb, Jenny. Auf noch ganz viele Abenteuer – mit Camper, Günther und Kuchen. ❤️' },  // TODO: Bastis persönlicher Geburtstagsspruch
      { who: 'guenther', text: 'hochbegabtenaffenbettnasenbeinfuss sicher 🐒', act: 'cheer' },
      { who: 'jenny', text: 'Kerzen aus, Wunsch denken … und pusten! 🕯️', act: 'confetti' }
    ],
    endCard: { kicker: 'HAPPY BIRTHDAY', title: 'Happy Birthday Jenny ❤️',
      photos: [
        { src: 'photos/glueckwunsch-guenther.jpg', caption: 'Jenny & Günther 🐒' },
        { src: 'photos/glueckwunsch-morgen.jpg', caption: 'Guten Morgen, Geburtstagskind ☀️' }
      ],
      text: 'Schnee, Sauna, Lichterkette, Günther und Basti. Für Jenny – von Basti.' },  // TODO: Persönliche Widmung (Datum, Ort, ein Satz nur für Jenny),
    outro: 'Schnee, Sauna, Lichterkette, Günther und Basti. Für Jenny – von Basti.'
  },

  // Erinnerungen auf dem Endbildschirm: src z.B. 'photos/01-berge-1.jpg' (Ordner photos/)
  memories: [
    { src: null, caption: 'Unser Stellplatz im Schnee' },   // TODO: echte Fotos (src: 'photos/…jpg')
    { src: null, caption: 'Sauna-Abend' },
    { src: null, caption: 'Günther im Schnee 🐒' }
  ],
  ending: { title: 'Winterwellness: geschafft!', text: 'Jenny, Günther und Basti sind zusammen am Stellplatz. Kapitel 1 ist im Album – die nächste Reise wartet schon auf der Karte.', bonus: 10 }
});
