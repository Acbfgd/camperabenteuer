/* Jenny und Bastis Camperabenteuer – Kern: Namespace, Kapitel-Registry, Spielstand, Upgrades, Helfer */
window.CG = window.CG || {};
(function (CG) {
  'use strict';
  CG.W = 320; CG.H = 180;          // logische Welt (Level-Koordinaten bleiben gleich)
  CG.ART = 3;                      // Art-Pixel pro Welt-Einheit: gezeichnet wird in 960x540 Art-Pixeln
  CG.VERSION = '0.5.0';
  CG.TITLE = 'Jenny und Bastis Camperabenteuer';
  CG.snap = function (v) { return Math.round(v * CG.ART) / CG.ART; };
  CG.px = function () { return 1 / CG.ART; };

  // ---- Kapitel-Registry -------------------------------------------------
  CG.chapters = [];
  CG.scenes = {};
  CG.registerChapter = function (ch) {
    if (!ch || !ch.id) { console.warn('Kapitel ohne id', ch); return; }
    if (CG.chapters.some(function (c) { return c.id === ch.id; })) return;
    ch.levels = ch.levels || [];
    ch.status = ch.status || 'playable';   // 'playable' | 'locked-past'
    CG.chapters.push(ch);
    CG.chapters.sort(function (a, b) { return (a.number || 0) - (b.number || 0); });
  };
  CG.getChapter = function (id) { return CG.chapters.find(function (c) { return c.id === id; }); };

  // Zuhause (Startpunkt aller Touren auf der Karte)
  CG.HOME = { lon: 11.08, lat: 49.45, label: 'Zuhause' };

  // ---- Upgrades ---------------------------------------------------------
  CG.UPGRADES = [
    { id: 'ketten',  name: 'Schneeketten',  cost: 12, icon: '❄', desc: 'Voller Grip auf Eis und steilen Rampen in Fahr-Levels.' },
    { id: 'licht',   name: 'Lichterkette',  cost: 10, icon: '✦', desc: 'Macht versteckte Sterne (je 3 Münzen) sichtbar. Und es ist einfach gemütlicher.' },
    { id: 'markise', name: 'Markise',       cost: 14, icon: '⛱', desc: 'Rastplatz-Bonus: Wer in Lauf-Levels in den Eisbach fällt, verliert kein Herz.' },
    { id: 'rad',     name: 'Fahrradträger', cost: 18, icon: '🚲', desc: 'Bikes dabei: Ihr lauft in Lauf-Levels schneller.' },
    { id: 'solar',   name: 'Solarpanel',    cost: 22, icon: '☀', desc: 'Volle Bordbatterie: +1 Herz in allen Levels.' }
  ];
  CG.hasUp = function (id) { return !!CG.save.upgrades[id]; };

  // ---- Spielstand (localStorage) ----------------------------------------
  var KEY = 'camperChroniken.save.v1';
  function fresh() { return { coins: 0, upgrades: {}, progress: {}, sound: true, introSeen: false, selectedId: null }; }
  CG.save = fresh();
  CG.loadSave = function () {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); CG.save = Object.assign(fresh(), s); }
    } catch (e) { console.warn('Spielstand nicht lesbar', e); }
  };
  CG.persist = function () {
    try { localStorage.setItem(KEY, JSON.stringify(CG.save)); } catch (e) { /* privat-modus o.ae. */ }
  };
  CG.resetSave = function () { CG.save = fresh(); CG.persist(); };
  CG.prog = function (chId) {
    var p = CG.save.progress[chId];
    if (!p) { p = CG.save.progress[chId] = { done: [], completed: false, best: 0 }; }
    return p;
  };
  // Vergangene Reisen mit status 'locked-past' sind auf der Karte sichtbar, aber (noch) nicht spielbar.
  CG.isLockedPast = function (ch) { return !!ch && ch.status === 'locked-past'; };
  // Freischalt-Logik:
  //  - 'locked-past'      -> nie auswaehlbar (bis status auf 'playable' gesetzt wird)
  //  - past: true         -> vergangene Reise, sobald spielbar immer offen (blockiert nichts)
  //  - aktuelle Touren    -> erste ist offen, jede weitere nach Abschluss der vorherigen aktuellen Tour
  CG.chapterUnlockedCh = function (ch) {
    if (!ch || CG.isLockedPast(ch)) return false;
    if (ch.past) return true;
    var main = CG.chapters.filter(function (c) { return !c.past; });
    var i = main.indexOf(ch);
    if (i <= 0) return true;
    return !!CG.prog(main[i - 1].id).completed;
  };
  CG.chapterUnlocked = function (idx) { return CG.chapterUnlockedCh(CG.chapters[idx]); };
  CG.selectableChapters = function () { return CG.chapters.filter(CG.chapterUnlockedCh); };
  CG.selectedChapter = function () {
    var ch = CG.getChapter(CG.save.selectedId);
    if (ch && CG.chapterUnlockedCh(ch)) return ch;
    var list = CG.selectableChapters();
    return list[list.length - 1] || CG.chapters[0];
  };
  CG.levelUnlocked = function (ch, li) {
    var p = CG.prog(ch.id);
    if (ch.levels[li] && ch.levels[li].bonus) return !!p.completed;
    if (li === 0) return true;
    return p.done.indexOf(li - 1) >= 0 || p.done.indexOf(li) >= 0;
  };
  CG.maxHearts = function () { return 3 + (CG.hasUp('solar') ? 1 : 0); };

  // ---- Helfer -------------------------------------------------------------
  CG.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  CG.lerp = function (a, b, t) { return a + (b - a) * t; };
  CG.smooth = function (t) { return t * t * (3 - 2 * t); };
  // deterministisches Rauschen fuer Landschaften
  CG.hash = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  CG.noise1 = function (x) {
    var i = Math.floor(x), f = x - i;
    return CG.lerp(CG.hash(i), CG.hash(i + 1), CG.smooth(f));
  };
  // Muenz-Reihen aus Kurzschreibweise expandieren: {x, n, gap, h}
  CG.expandRows = function (list, defH) {
    var out = [];
    (list || []).forEach(function (r) {
      var n = r.n || 1, gap = r.gap || 14;
      for (var i = 0; i < n; i++) out.push({ x: r.x + i * gap, h: (r.h != null ? r.h : defH), y: r.y });
    });
    return out;
  };
  CG.fmt = function (s, vars) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ''; }); };
})(window.CG);
