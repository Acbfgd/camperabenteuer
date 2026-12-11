/*
 * Kapitel-Manifest: Jede Reise ist eine eigene Datei in diesem Ordner.
 * Neues Kapitel hinzufuegen:
 *   1. chapters/01-berge.js kopieren, z.B. nach chapters/02-ostsee.js
 *   2. id, number, title, map (lon/lat), Texte, Levels, memories anpassen
 *   3. Dateinamen hier unten eintragen – fertig.
 * Vergangene Reise nachtragen: siehe chapters/00-skandinavien.js (past: true, status: 'locked-past').
 */
window.CG = window.CG || {};
CG.CHAPTER_FILES = [
  '00-skandinavien.js',   // vergangene Reise (status 'locked-past': sichtbar, noch nicht spielbar)
  '01-berge.js'
  // '02-naechste-reise.js',
];
