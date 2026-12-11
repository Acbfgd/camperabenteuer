/* Szene: Detaillierte Pixel-Europakarte = Uebersicht aller Reisen.
   - Zuhause (Nuernberg) ist der Startpunkt, jede Reise ist ein Knoten mit Route.
   - Kapitel mit status 'locked-past' (vergangene Reisen) sind sichtbar, aber "Bald spielbar" und nicht waehlbar. */
(function (CG) {
  'use strict';
  var M = CG.scenes.map = { pausable: false };
  var EU, mapImg, selId = null, route = 0, pins = {};
  var X;

  function merc(lat) { return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }
  // lon/lat -> Art-Pixel der Karte (960x540)
  function proj(lon, lat) {
    var lon0 = EU.lonC - (EU.W / 2 / EU.K) * 180 / Math.PI;
    return { x: (lon - lon0) * Math.PI / 180 * EU.K, y: (merc(EU.latTop) - merc(lat)) * EU.K };
  }
  // lon/lat -> Weltkoordinaten (320x180)
  M.toWorld = function (lon, lat) { var p = proj(lon, lat); return { x: p.x / CG.ART, y: p.y / CG.ART }; };

  // ------------------------------------------------------------ Karte bauen
  var RANGES = [ // Gebirge als Hoehenruecken: Punkte [lon,lat], Hoehe, Breite (Grad)
    { p: [[5.6, 44.0], [6.8, 45.3], [7.2, 45.9], [8.6, 46.4], [10.3, 46.6], [12.2, 47.0], [13.8, 47.2], [15.6, 47.5]], h: 1.0, w: 0.65 },
    { p: [[-1.8, 43.0], [0.6, 42.7], [2.8, 42.4]], h: 0.8, w: 0.45 },
    { p: [[6.2, 59.0], [7.6, 60.6], [8.6, 61.8], [10.4, 62.4], [12.6, 63.6], [14.2, 65.2], [15.8, 66.8], [17.4, 68.0], [19.4, 68.9], [21.4, 69.4]], h: 0.78, w: 0.9 },
    { p: [[18.8, 49.4], [21.0, 49.2], [23.2, 48.3], [25.0, 47.4], [25.9, 46.0], [24.8, 45.4], [22.6, 45.3]], h: 0.6, w: 0.6 },
    { p: [[14.4, 45.6], [16.4, 44.1], [18.4, 43.1], [20.2, 42.2], [22.0, 42.4], [24.0, 42.0], [25.6, 42.7]], h: 0.55, w: 0.6 },
    { p: [[8.4, 44.3], [10.8, 44.1], [13.2, 42.4]], h: 0.5, w: 0.45 },
    { p: [[-5.6, 56.6], [-4.4, 57.4], [-3.4, 57.0]], h: 0.45, w: 0.6 },
    { p: [[-20, 64.6], [-17.5, 64.8], [-16, 65.2]], h: 0.6, w: 0.9 },
    { p: [[7.8, 50.5], [10.0, 50.6], [12.5, 50.4], [14.8, 50.8], [16.4, 50.4]], h: 0.32, w: 0.45 },
    { p: [[8.0, 48.2], [8.4, 47.8]], h: 0.35, w: 0.4 },
    { p: [[2.8, 45.3], [3.2, 44.6]], h: 0.35, w: 0.6 },
    { p: [[39.6, 43.6], [44.0, 42.8], [47.4, 41.6]], h: 0.85, w: 0.7 },
    { p: [[-8.8, 43.0], [-5.0, 43.1], [-3.0, 43.1]], h: 0.45, w: 0.4 }
  ];
  function buildMap() {
    X = CG.pix; EU = CG.EUROPE;
    var W = EU.W, H = EU.H, N = W * H, k, x, y, i;
    // RLE dekodieren: 0 = Wasser, sonst Laenderindex + 1
    var land = new Uint8Array(N);
    for (y = 0; y < H; y++) {
      var row = EU.rle[y], pos = 0, xx = 0;
      while (pos < row.length) {
        var ch = row[pos++], num = '';
        while (pos < row.length && row.charCodeAt(pos) >= 48 && row.charCodeAt(pos) <= 57) num += row[pos++];
        var len = parseInt(num, 10), v = ch === '.' ? 0 : EU.chars.indexOf(ch) + 1;
        if (v) land.fill(v, y * W + xx, y * W + xx + len);
        xx += len;
      }
    }
    // Abstand zur Kueste (Chamfer) fuer Wassertiefe
    var dist = new Float32Array(N);
    for (i = 0; i < N; i++) dist[i] = land[i] ? 0 : 999;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; if (!dist[i]) continue; var d = dist[i]; if (x > 0) d = Math.min(d, dist[i - 1] + 1); if (y > 0) d = Math.min(d, dist[i - W] + 1); if (x > 0 && y > 0) d = Math.min(d, dist[i - W - 1] + 1.4); if (x < W - 1 && y > 0) d = Math.min(d, dist[i - W + 1] + 1.4); dist[i] = d; }
    for (y = H - 1; y >= 0; y--) for (x = W - 1; x >= 0; x--) { i = y * W + x; if (!dist[i]) continue; d = dist[i]; if (x < W - 1) d = Math.min(d, dist[i + 1] + 1); if (y < H - 1) d = Math.min(d, dist[i + W] + 1); if (x < W - 1 && y < H - 1) d = Math.min(d, dist[i + W + 1] + 1.4); if (x > 0 && y < H - 1) d = Math.min(d, dist[i + W - 1] + 1.4); dist[i] = d; }
    // Hoehenfeld
    var elev = new Float32Array(N);
    var pxPerDeg = EU.K * Math.PI / 180;
    RANGES.forEach(function (r) {
      var pts = r.p.map(function (q) { return proj(q[0], q[1]); }), wpx = r.w * pxPerDeg * 1.4;
      for (var s = 0; s < pts.length - 1 || (pts.length === 1 && s === 0); s++) {
        var a = pts[s], b = pts[Math.min(s + 1, pts.length - 1)];
        var x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - wpx * 2.5)), x1 = Math.min(W - 1, Math.ceil(Math.max(a.x, b.x) + wpx * 2.5));
        var y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - wpx * 2.5)), y1 = Math.min(H - 1, Math.ceil(Math.max(a.y, b.y) + wpx * 2.5));
        var dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
        for (var yy = y0; yy <= y1; yy++) for (var xq = x0; xq <= x1; xq++) {
          var t = CG.clamp(((xq - a.x) * dx + (yy - a.y) * dy) / L2, 0, 1), ex = a.x + dx * t - xq, ey = a.y + dy * t - yy;
          var v2 = r.h * Math.exp(-(ex * ex + ey * ey) / (wpx * wpx));
          var j = yy * W + xq; if (v2 > elev[j]) elev[j] = v2;
        }
        if (pts.length === 1) break;
      }
    });
    for (i = 0; i < N; i++) {
      x = i % W; y = (i / W) | 0;
      var nz = X.noise2(x / 9, y / 9, 41) * 0.55 + X.noise2(x / 3.5, y / 3.5, 42) * 0.3 + X.noise2(x / 30, y / 30, 43) * 0.15;
      elev[i] = land[i] ? elev[i] * (0.55 + nz * 0.8) + nz * 0.12 : 0;
    }
    var deu = EU.isos.indexOf('DEU') + 1;
    var b = new X.Buf(W, H);
    var WATER = ['#16294d', '#1b335c', '#21406e', '#2a5182', '#336595', '#3f7aa8'];
    for (y = 0; y < H; y++) {
      var latF = 1 - y / H; // 0 = Sueden, 1 = Norden
      for (x = 0; x < W; x++) {
        i = y * W + x;
        var c = land[i];
        if (!c) {
          var dd = dist[i], deep = Math.min(1, dd / 26);
          var col = X.ramp(WATER, 0.95 - deep * 0.95 + (X.noise2(x / 14, y / 10, 7) - 0.5) * 0.2, x, y);
          if (dd < 1.6) col = '#7fb8d8';
          else if (dd < 2.6 && X.h2(x, y, 3) > 0.35) col = '#4f8fba';
          if (dd > 6 && ((x + Math.floor(y / 5) * 3) % 23 === 0) && y % 5 === 0 && X.noise2(x / 40, y / 40, 9) > 0.55) col = '#3f6f9e';
          var lonLine = false;
          b.set(x, y, col);
          continue;
        }
        var e = elev[i];
        var ex = (elev[Math.min(N - 1, i + 1)] - elev[Math.max(0, i - 1)]), ey = (elev[Math.min(N - 1, i + W)] - elev[Math.max(0, i - W)]);
        var shade = -(ex + ey) * 5.5;
        var tint = (c * 37 % 7) / 7 - 0.5;
        var biome, lj = latF + (X.noise2(x / 16, y / 16, 51) - 0.5) * 0.14 + (X.bayer(x, y) - 0.5) * 0.12;
        if (lj > 0.72) biome = ['#3e5a45', '#4d6b4e', '#5f7c58', '#76906a', '#91a682'];
        else if (lj > 0.5) biome = ['#3f6044', '#4e7350', '#628a5c', '#7aa06a', '#98b880'];
        else biome = ['#556c3e', '#6a8248', '#7f9852', '#98ad62', '#b4c47c'];
        if (c === deu) biome = ['#6b6a3e', '#857f48', '#9c9454', '#b5aa66', '#cfc282'];
        var L = 0.5 + shade + tint * 0.12 + (X.noise2(x / 6, y / 6, 12) - 0.5) * 0.3 - e * 0.15;
        var colL = X.ramp(biome, L, x, y);
        // Waelder (dunkle Tupfen) im Norden & Mittelgebirge
        if (latF > 0.3 && e < 0.45 && X.noise2(x / 7, y / 7, 19) > 0.58 && X.h2(x, y, 4) > 0.45) colL = X.shade(biome[1], 0.82);
        if (e > 0.42) colL = X.ramp(['#5e5848', '#7a7260', '#968e7a', '#b8b0a0'], 0.5 + shade * 1.3 + (X.h2(x, y, 8) - 0.5) * 0.3, x, y);
        var snowLine = 0.74 - latF * 0.28;
        if (e > snowLine) colL = X.ramp(['#9fb0cc', '#cad6e8', '#eef3fb', '#ffffff'], 0.6 + shade * 1.4, x, y);
        // Grenzen
        var r = x < W - 1 ? land[i + 1] : c, dn = y < H - 1 ? land[i + W] : c;
        if ((r && r !== c) || (dn && dn !== c)) colL = X.mix(colL, '#2a2238', 0.55);
        // Kuestensaum
        if ((x > 0 && !land[i - 1]) || (x < W - 1 && !land[i + 1]) || (y > 0 && !land[i - W]) || (y < H - 1 && !land[i + W])) colL = X.mix(colL, '#e8d9a8', 0.45);
        b.set(x, y, colL);
      }
    }
    // Gradnetz (nur auf Wasser, gepunktet)
    for (var lon = -30; lon <= 60; lon += 10) for (var lat = 42; lat <= 71; lat += 0.12) {
      var q = proj(lon, lat), qi = Math.round(q.y) * W + Math.round(q.x);
      if (q.x >= 0 && q.x < W && q.y >= 0 && q.y < H && !land[qi] && Math.round(lat / 0.12) % 3 === 0) b.set(Math.round(q.x), Math.round(q.y), '#2f4f7e');
    }
    for (lat = 45; lat <= 70; lat += 5) for (x = 0; x < W; x += 3) { var qy = Math.round(proj(0, lat).y), qj = qy * W + x; if (!land[qj]) b.set(x, qy, '#2f4f7e'); }
    // Rahmen-Vignette
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var edge = Math.min(x, y, W - 1 - x, H - 1 - y);
      if (edge < 14 && (14 - edge) / 14 * 0.8 > X.bayer(x, y)) b.set(x, y, '#0c1428', 0.45);
    }
    mapImg = b.done();
    // Pins
    pins.home = homeImg(); pins.play = pinImg('#ef7fa6', '#ffd0dc', '#b84a76'); pins.done = pinImg('#6cc28a', '#c8f0d0', '#3a8a5a');
    pins.past = pinImg('#8c93a8', '#c8cede', '#5e6478'); pins.sel = pinImg('#ffd34d', '#fff3b0', '#c99a2e');
  }
  function pinImg(c, l, d) {
    var p = new X.Pix(19, 27);
    p.ellipse(9, 8, 8, 8, c);
    for (var y = 14; y < 25; y++) { var hw = Math.max(0, (25 - y) * 0.55); p.rect(Math.round(9 - hw), y, Math.round(hw * 2) + 1, 1, c); }
    p.map(function (x, y, col) { if (x + y < 10) return l; if (x > 12 && y > 4) return d; });
    p.ellipse(9, 8, 4.5, 4.5, '#fbf7ee');
    p.outline('#1b1626');
    return p.canvas();
  }
  function homeImg() {
    var p = new X.Pix(25, 23);
    for (var y = 0; y < 9; y++) p.rect(12 - y - 2, 2 + y, (y + 2) * 2 + 1, 1, y < 2 ? '#e05a4a' : '#c4573a');
    p.rect(4, 11, 17, 10, '#f2ede0'); p.rect(15, 11, 6, 10, '#d8d0bc');
    p.rect(7, 13, 4, 4, '#ffd34d'); p.rect(14, 14, 4, 7, '#7a4a28'); p.rect(17, 3, 3, 5, '#6a6e78');
    p.rect(9, 15, 1, 1, '#ef7fa6');
    p.outline('#1b1626');
    return p.canvas();
  }
  function lockIcon(ctx, x, y) {
    var P = 1 / CG.ART;
    ctx.fillStyle = '#4a4f62'; ctx.fillRect(x - 4 * P, y - 1 * P, 9 * P, 7 * P);
    ctx.fillStyle = '#c8cede'; ctx.fillRect(x - 3 * P, y, 7 * P, 5 * P);
    ctx.fillStyle = '#4a4f62'; ctx.fillRect(x - 2 * P, y - 5 * P, 2 * P, 4 * P); ctx.fillRect(x + 2 * P, y - 5 * P, 2 * P, 4 * P); ctx.fillRect(x - 1 * P, y - 6 * P, 4 * P, 2 * P);
    ctx.fillRect(x, y + 1 * P, P, 2 * P);
  }

  // ------------------------------------------------------------ Logik
  function stopsOf(ch) {
    var pts = (ch.route && ch.route.length) ? ch.route : [ch.map];
    return pts.map(function (s) { var w = M.toWorld(s.lon, s.lat); return { x: w.x, y: w.y, label: s.label }; });
  }
  function nodePos(ch) { return M.toWorld(ch.map.lon, ch.map.lat); }
  M.nodeScreen = function (id) { var ch = CG.getChapter(id); return ch ? nodePos(ch) : null; };
  M.selectedId = function () { return selId; };
  function selCh() { return CG.getChapter(selId); }

  M.enter = function (params) {
    if (!mapImg) buildMap();
    CG.ui.setMode('map');
    CG.ui.setSceneName('EUROPAKARTE');
    CG.ui.setJumpLabel('Losfahren ↵');
    var ch = CG.selectedChapter(); selId = ch ? ch.id : null;
    CG.ui.renderTabs(ch && CG.chapterUnlockedCh(ch) ? ch : null, 'map');
    updateHint();
    if (params.title) showTitle();
    else if (params.justDone) CG.ui.toast('Neue Reise? Erzählt mir davon – dann gibt es ein neues Kapitel!');
  };
  function showTitle() {
    CG.ui.overlay({
      cls: 'cine title', kicker: 'JENNY & BASTI · AUF TOUR',
      title: CG.TITLE, sub: 'Unsere Reisen als Pixel-Abenteuer',
      body: '<div class="facts"><div><span>START</span>Zuhause · Nürnberg</div><div><span>CREW</span>Jenny & Basti</div><div><span>FAHRZEUG</span>Carado CV541 Pro</div></div>',
      lines: [
        { who: 'sys', name: 'Bordcomputer', text: 'Tank voll, Wassertank voll, Kaffee an Bord.' },
        { who: 'basti', text: 'Jede Reise wird ein Punkt auf der Karte.' },
        { who: 'jenny', text: 'Und ich bestimme die Musik. 🎶' }
      ],
      buttons: [{ label: 'Einsteigen', primary: true, onClick: function () { CG.save.introSeen = true; CG.persist(); CG.ui.closeOverlay(); } }]
    });
  }
  function updateHint() {
    var ch = selCh();
    var past = CG.chapters.filter(CG.isLockedPast);
    var pastTxt = past.length ? '<br><span class="dim">Vergangene Reisen: ' + past.map(function (c) { return c.title + ' (' + (c.lockedText || 'Bald spielbar') + ' 🔒)'; }).join(' · ') + '</span>' : '';
    if (!ch) { CG.ui.setHint('Noch keine spielbare Reise.' + pastTxt); return; }
    var p = CG.prog(ch.id);
    CG.ui.setHint('<b>Kapitel ' + ch.number + ' · ' + ch.title + '</b><br>' + (ch.subtitle || '') + ' · ' +
      (p.completed ? 'abgeschlossen ✓' : p.done.length + '/' + ch.levels.length + ' Levels') +
      '<span class="dim"> · ← → wählen, Losfahren starten</span>' + pastTxt);
  }
  function select(ch) {
    if (!ch || !CG.chapterUnlockedCh(ch)) return;
    selId = ch.id; CG.save.selectedId = ch.id; CG.persist();
    CG.ui.renderTabs(ch, 'map'); updateHint(); CG.sfx.click();
  }
  function cycle(dir) {
    var list = CG.selectableChapters(); if (!list.length) return;
    var i = list.indexOf(selCh());
    select(list[((i < 0 ? 0 : i + dir) + list.length) % list.length]);
  }
  function start() {
    var ch = selCh(); if (!ch) return;
    if (!CG.chapterUnlockedCh(ch)) { CG.ui.toast('Noch gesperrt 🔒'); return; }
    CG.sfx.horn(); CG.startChapter(ch);
  }
  M.update = function (dt) {
    var I = CG.input;
    if (I.leftHit) cycle(-1);
    if (I.rightHit) cycle(1);
    if (I.jumpHit) start();
    route = (route + dt * 0.12) % 1;
  };
  M.tap = function (pt) {
    var best = null, bd = 1e9;
    CG.chapters.forEach(function (ch) {
      var p = nodePos(ch), d = Math.hypot(p.x - pt.x, p.y - 5 - pt.y);
      if (d < 13 && d < bd) { bd = d; best = ch; }
    });
    if (!best) return;
    if (CG.isLockedPast(best)) { CG.ui.toast((best.title || 'Diese Reise') + ': ' + (best.lockedText || 'Bald spielbar') + ' 🔒'); CG.sfx.click(); return; }
    if (!CG.chapterUnlockedCh(best)) { CG.ui.toast('Noch gesperrt 🔒'); return; }
    if (best.id === selId) start(); else select(best);
  };
  function curvePt(a, b, t, bend) {
    var k = bend == null ? 0.18 : bend;
    var mx = (a.x + b.x) / 2 + (b.y - a.y) * k, my = (a.y + b.y) / 2 - (b.x - a.x) * k, u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y };
  }
  function legs(ch) {
    var home = M.toWorld(CG.HOME.lon, CG.HOME.lat), pts = [home].concat(stopsOf(ch)), out = [];
    for (var i = 0; i < pts.length - 1; i++) out.push({ a: pts[i], b: pts[i + 1], ret: false });
    if (ch.returnHome && pts.length > 1) out.push({ a: pts[pts.length - 1], b: home, ret: true });
    return out;
  }
  function drawRoute(ctx, ch, t, active) {
    var P = 1 / CG.ART, locked = CG.isLockedPast(ch);
    var col = locked ? '#d6dbea' : (active ? '#ffd34d' : '#ef7fa6');
    legs(ch).forEach(function (lg, li) {
      var len = Math.hypot(lg.b.x - lg.a.x, lg.b.y - lg.a.y), n = Math.max(6, Math.round(len / (lg.ret ? 2.2 : 1.6)));
      var bend = lg.ret ? -0.12 : 0.16;
      for (var k = 0; k <= n; k++) {
        var phase = locked ? 0 : Math.floor(t * 8);
        if ((k + phase) % (lg.ret ? 4 : 3) === 0) continue;
        if (lg.ret && k % 2) continue;
        var q = curvePt(lg.a, lg.b, k / n, bend), x = CG.snap(q.x), y = CG.snap(q.y);
        ctx.globalAlpha = lg.ret ? 0.55 : 1;
        ctx.fillStyle = '#1b1626'; ctx.fillRect(x - P, y - P, P * 4, P * 4);
        ctx.fillStyle = col; ctx.fillRect(x, y, P * 2, P * 2);
        ctx.globalAlpha = 1;
      }
    });
  }
  M.draw = function (ctx) {
    var t = CG.t, P = 1 / CG.ART;
    ctx.drawImage(mapImg, 0, 0, 320, 180);
    var home = M.toWorld(CG.HOME.lon, CG.HOME.lat), sel = selCh();
    // Routen: zuerst vergangene/inaktive, dann die gewaehlte oben drauf
    CG.chapters.forEach(function (ch) { if (ch !== sel) drawRoute(ctx, ch, t, false); });
    if (sel) drawRoute(ctx, sel, t, true);
    // Zwischen-Stopps (kleine Punkte + Label)
    CG.chapters.forEach(function (ch) {
      stopsOf(ch).forEach(function (s, si) {
        var isMain = Math.abs(s.x - nodePos(ch).x) < 0.5 && Math.abs(s.y - nodePos(ch).y) < 0.5;
        if (isMain) return;
        var x = CG.snap(s.x), y = CG.snap(s.y), locked = CG.isLockedPast(ch);
        ctx.fillStyle = '#1b1626'; ctx.fillRect(x - 2 * P * 1.5, y - 2 * P * 1.5, P * 7, P * 7);
        ctx.fillStyle = locked ? '#c8cede' : '#ef7fa6'; ctx.fillRect(x - P * 2, y - P * 2, P * 5, P * 5);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - P, y - P, P * 2, P * 2);
        CG.ui.label('st' + ch.id + si, s.x, s.y + 3, s.label || '', 'maplabel small' + (locked ? ' past' : ''));
      });
    });
    // Zuhause
    CG.spr.draw(ctx, pins.home, home.x - 25 / 6, home.y - 21 * P);
    CG.ui.label('home', home.x, home.y - 12, '🏠 ' + CG.HOME.label, 'maplabel home');
    // Kapitel-Knoten
    CG.chapters.forEach(function (ch) {
      var p = nodePos(ch), active = sel && ch.id === sel.id, locked = CG.isLockedPast(ch), unlocked = CG.chapterUnlockedCh(ch), done = CG.prog(ch.id).completed;
      var bob = active ? CG.snap(Math.sin(t * 4) * 1.2) : 0;
      if (active) { // pulsierender Ring
        var r = 6 + (t * 6 % 4);
        ctx.globalAlpha = 0.6 - (t * 6 % 4) / 8; ctx.fillStyle = '#ffd34d';
        for (var a = 0; a < 40; a++) { var an = a / 40 * Math.PI * 2; ctx.fillRect(CG.snap(p.x + Math.cos(an) * r), CG.snap(p.y + Math.sin(an) * r * 0.5), P * 2, P * 2); }
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = 'rgba(16,12,30,0.35)'; ctx.fillRect(CG.snap(p.x - 3), CG.snap(p.y - P), 6, P * 3);
      var img = locked ? pins.past : active ? pins.sel : done ? pins.done : unlocked ? pins.play : pins.past;
      CG.spr.draw(ctx, img, p.x - 19 / 6, p.y - 26 * P + bob);
      if (locked || !unlocked) lockIcon(ctx, CG.snap(p.x), CG.snap(p.y - 6.67 + bob));
      else CG.spr.text(ctx, String(ch.number), p.x + P, p.y - 7.67 + bob, '#1b1626', 'center');
      var lbl = (ch.map.label || ch.title) + (locked ? ' · ' + (ch.lockedText || 'Bald spielbar') + ' 🔒' : (done ? ' ✓' : ''));
      var left = ch.map.labelSide === 'left';
      CG.ui.label('n' + ch.id, left ? p.x - 4 : p.x, left ? p.y - 11 : p.y + 2, lbl, 'maplabel' + (active ? ' active' : '') + (locked ? ' past' : '') + (left ? ' left' : ''));
    });
    // Mini-Camper faehrt die Route der gewaehlten Reise
    if (sel && CG.chapterUnlockedCh(sel)) {
      var lg = legs(sel), tot = lg.length, tt = route * tot, li = Math.min(tot - 1, Math.floor(tt)), f = CG.smooth(tt - li);
      var L = lg[li], q = curvePt(L.a, L.b, f, L.ret ? -0.12 : 0.16);
      CG.spr.drawMiniCamper(ctx, q.x, q.y - 1, L.b.x < L.a.x);
    }
    // Titel oben links
    CG.env.hudPanel(ctx, 4, 4, 100, 11.67);
    ctx.fillStyle = '#e0a043'; ctx.fillRect(4, 14.33, 100, P * 2);
    CG.spr.text(ctx, 'UNSERE REISEN', 7, 6.33, '#3b2f28', 'left', 2);
    CG.spr.text(ctx, 'EUROPA', 101, 8.67, '#8d7c6b', 'right', 1);
  };
})(window.CG);
