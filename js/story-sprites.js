/* Story-Sprites fuer Kapitel 1: Günther (IKEA-DJUNGELSKOG-Orang-Utan-Plüsch), Fuchs, Lebkuchenherz,
   Schneeflocke, Wegweiser, Schneehaufen. Gleicher Stil wie die Figuren (Outline, Lichtkante, Strähnen/Fell). */
(function (CG) {
  'use strict';
  var S = CG.spr, X = CG.pix;
  var A = function () { return CG.ART; };
  var FUR = ['#5c2410', '#843815', '#ad5220', '#cc6b2c', '#e2893f', '#f2a85c'];
  var FOUT = '#33150a';
  var MZ = ['#c99a6a', '#e4b88a', '#f2cfa2', '#fbe3bf'];

  function fur(p, cx, cy, rx, ry, seed, jag, k) {
    k = k == null ? 1 : k;
    for (var y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) for (var x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
      var nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.sqrt(nx * nx + ny * ny);
      var ang = Math.atan2(ny, nx), edge = 1 + (X.h2(Math.round(ang * 9), seed, 5) - 0.5) * (jag || 0.18);
      if (d > edge) continue;
      var l = 0.62 - (nx * 0.3 + ny * 0.34) * k + (X.h2(x, y, seed) - 0.5) * 0.3;
      if (d > 0.82) l -= 0.12;
      p.px(x, y, FUR[CG.clamp(Math.round(l * (FUR.length - 1)), 0, FUR.length - 1)]);
    }
  }
  function limb(p, pts, r0, r1, seed) {  // Arm als Kette von Fellkreisen
    for (var i = 0; i < pts.length - 1; i++) {
      for (var s = 0; s <= 8; s++) {
        var t = (i + s / 8) / (pts.length - 1), x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * s / 8, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s / 8, r = r0 + (r1 - r0) * t;
        fur(p, x, y, r, r, seed + i, 0.12, 1);
      }
    }
  }
  function face(p, cx, cy, mood) {
    // innere Gesichtsflaeche (Fell, etwas heller)
    for (var y = -9; y <= 9; y++) for (var x = -9; x <= 9; x++) {
      var nx = x / 9.2, ny = (y + 0.5) / 8.4; if (nx * nx + ny * ny > 1) continue;
      var l = 0.62 - (nx * 0.25 + ny * 0.3) + (X.h2(x + cx, y + cy, 4) - 0.5) * 0.18;
      p.px(cx + x, cy + y, FUR[CG.clamp(Math.round((0.15 + l * 0.8) * 5), 1, 5)]);
    }
    // Schnauze: abgerundetes Trapez, beige
    for (y = 5; y <= 15; y++) {
      var hw = 6.4 + (y - 5) * 0.46, rr = y > 12 ? Math.pow((y - 12) / 3.2, 2) * 2.4 : 0;
      for (x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
        var ax = Math.abs(x) + 0.5; if (ax > hw - rr) continue;
        var ml = 0.7 - x / 18 - (y - 5) / 22 + (X.h2(x, y, 9) - 0.5) * 0.12;
        p.px(cx + x, cy + y - 1, MZ[CG.clamp(Math.round(ml * 3.3), 0, 3)]);
      }
    }
    // Nasenpartie: kleine Nase mit zwei dunklen Nasenloechern
    p.rect(cx - 1, cy + 3, 3, 2, MZ[1]);
    p.px(cx - 2, cy + 4, '#3a2418'); p.px(cx + 2, cy + 4, '#3a2418'); p.px(cx - 1, cy + 5, '#6a4a34'); p.px(cx + 1, cy + 5, '#6a4a34');
    // duenne Laechellinie
    var sm = mood === 'open' ? [[-4, 10], [-3, 11], [-2, 12], [-1, 12], [0, 12], [1, 12], [2, 12], [3, 11], [4, 10]] : [[-6, 9], [-5, 10], [-4, 11], [-3, 11], [-2, 12], [-1, 12], [0, 12], [1, 12], [2, 12], [3, 11], [4, 11], [5, 10], [6, 9]];
    sm.forEach(function (q) { p.px(cx + q[0], cy + q[1], '#7b4f38'); });
    if (mood === 'open') { p.rect(cx - 2, cy + 11, 5, 2, '#5a2a2a'); p.rect(cx - 1, cy + 12, 3, 1, '#d97a7a'); }
    // Augen: beige gestickte Ringe, dunkle Pupille mit Glanzpunkt
    [-6.5, 6.5].forEach(function (ex) {
      var ecx = cx + ex + (ex > 0 ? 0.5 : 0), ecy = cy - 1;
      for (var yy = -5; yy <= 5; yy++) for (var xx = -5; xx <= 5; xx++) {
        var d = Math.sqrt(xx * xx + yy * yy);
        if (d > 4.4) continue;
        var c = d > 3.5 ? '#c0a074' : (d > 2.6 ? '#f0e0c0' : (d > 2.2 ? '#8a5a30' : '#15100e'));
        if (d > 3.5 && (xx + yy) % 2 === 0) c = '#f0e0c0';
        p.px(Math.round(ecx + xx), Math.round(ecy + yy), c);
      }
      p.px(Math.round(ecx - 1), Math.round(ecy - 1), '#ffffff'); p.px(Math.round(ecx + 1), Math.round(ecy + 1), '#8a8a95');
    });
  }
  function paintGuen(mode) {
    var W = 52, H = 54, p = new X.Pix(W, H), cx = 26;
    var hy = mode === 'buried' ? 14 : 15;
    // Arme (lang, schlaff) hinter dem Koerper
    function arms(up) {
      if (up) {
        limb(p, [[cx - 11, hy + 14], [cx - 17, hy + 7], [cx - 20, hy - 2]], 3.3, 3, 3);
        limb(p, [[cx + 11, hy + 14], [cx + 17, hy + 7], [cx + 20, hy - 2]], 3.3, 3, 8);
        p.ellipse(cx - 20, hy - 3, 2.6, 2.6, '#8a3d17'); p.ellipse(cx + 20, hy - 3, 2.6, 2.6, '#8a3d17');
      } else {
        limb(p, [[cx - 12, hy + 16], [cx - 15, hy + 24], [cx - 14, hy + 33], [cx - 11, hy + 38]], 3.4, 3, 3);
        limb(p, [[cx + 12, hy + 16], [cx + 15, hy + 24], [cx + 14, hy + 33], [cx + 17, hy + 37]], 3.4, 3, 8);
        p.ellipse(cx - 11, hy + 39, 2.8, 2.5, '#8a3d17'); p.ellipse(cx + 17, hy + 38, 2.8, 2.5, '#8a3d17');
      }
    }
    if (mode === 'buried') {
      arms(true); fur(p, cx, hy + 16, 11, 8, 2, 0.2, 1);
    } else {
      // Beine (kurz, Plüsch)
      if (mode === 'hang') { fur(p, cx - 6, hy + 34, 4.2, 6, 11, 0.12); fur(p, cx + 6, hy + 33, 4.2, 6, 12, 0.12); p.ellipse(cx - 6, hy + 38, 2.5, 1.6, MZ[1]); p.ellipse(cx + 6, hy + 37, 2.5, 1.6, MZ[1]); }
      else { fur(p, cx - 8, hy + 35, 6, 4.2, 11, 0.12); fur(p, cx + 8, hy + 35, 6, 4.2, 12, 0.12); p.ellipse(cx - 11, hy + 36, 2, 2, MZ[1]); p.ellipse(cx + 11, hy + 36, 2, 2, MZ[1]); }
      arms(mode === 'cheer');
      // Körper
      fur(p, cx, hy + 22, 11.5, 11, 2, 0.16, 0.9);
      for (var y = hy + 18; y < hy + 30; y++) for (var x = -5; x <= 5; x++) { var q = p.get(cx + x, y); if (q && (x * x) / 30 + ((y - hy - 24) * (y - hy - 24)) / 40 < 1 && X.h2(x, y, 6) > 0.35) p.px(cx + x, y, FUR[3]); }
    }
    // Kopf: zotteliger Fell-Kranz + Gesicht
    fur(p, cx, hy, 14.3, 12.6, 1, 0.3, 0.8);
    for (var i = -5; i <= 5; i += 2) p.px(cx + i * 2 + 1, hy - 13 + (Math.abs(i) % 3), FUR[4]);
    // kleine beige Ohren
    [[-14, 1], [14, -1]].forEach(function (e) { p.ellipse(cx + e[0], hy + e[1], 1.8, 2.8, '#e9cfa8'); p.px(cx + e[0], hy + e[1] + 1, '#c9a578'); });
    face(p, cx, hy, mode === 'cheer' ? 'open' : 'smile');
    p.outline(FOUT);
    var c = p.canvas(); c._cx = cx; c._h = H; return c;
  }

  function paintFox(frame) {
    var p = new X.Pix(40, 24);
    var O = ['#8a3410', '#c4561c', '#e8782a', '#f59a4a'];
    function body() {
      for (var y = 6; y < 17; y++) for (var x = 6; x < 29; x++) { var nx = (x - 17) / 12, ny = (y - 11.5) / 5.6; if (nx * nx + ny * ny <= 1) p.px(x, y, O[CG.clamp(Math.round(2.4 - ny * 1.4 - nx * 0.3), 0, 3)]); }
      for (var y2 = 12; y2 < 17; y2++) for (var x2 = 22; x2 < 28; x2++) if (p.get(x2, y2)) p.px(x2, y2, '#fbf4e6');
    }
    body();
    // Schwanz
    for (var i = 0; i < 12; i++) { var tx = 7 - i * 0.55, ty = 8 - Math.sin(i / 11 * 2.2) * 5 - (frame ? 1 : 0), r = 3.4 - Math.abs(i - 5) * 0.08 + (i > 9 ? -0.6 : 0); p.ellipse(tx, ty, r, r * 0.85, i > 8 ? '#fbf4e6' : O[2]); }
    // Kopf
    p.ellipse(31, 8, 5.2, 4.5, O[2]); p.rect(33, 8, 7, 4, O[3]); p.rect(37, 9, 4, 3, '#fbf4e6'); p.px(40, 9, '#1b1110'); p.px(39, 9, '#1b1110');
    p.rect(28, 3, 3, 4, O[1]); p.rect(32, 2, 3, 5, O[1]); p.px(29, 4, '#3a1a10'); p.px(33, 3, '#3a1a10');
    p.px(34, 7, '#1b1110'); p.px(35, 7, '#ffffff');
    // Beine (2 Frames)
    var legs = frame ? [[10, 19, 9], [14, 17, 12], [24, 20, 28], [27, 18, 31]] : [[11, 20, 8], [15, 21, 15], [24, 18, 26], [27, 21, 30]];
    legs.forEach(function (l) { p.line(l[0], 15, l[1], 21, O[1]); p.line(l[0] + 1, 15, l[1] + 1, 21, O[2]); p.rect(l[1] - 1, 21, 3, 2, '#2a1a14'); });
    p.outline('#3a1608');
    return p.canvas();
  }
  function paintLebkuchen() {
    var rows = [
      '..kkk...kkk..', '.kbBBBkBBBbk.', 'kbBBBBBBBBBbk', 'kBBwBBBBBwBBk', 'kBBBBBBBBBBBk', 'kBwBrBBBrBwBk',
      '.kBBBBwBBBBk.', '..kBBBBBBBk..', '...kBBwBBk...', '....kBBBk....', '.....kBk.....', '......k......'];
    return S.fromRows(rows, { k: '#3a1c0e', b: '#a65a2a', B: '#7e4020', w: '#fff6ea', r: '#e8505e' });
  }
  function paintFlake() {
    var p = new X.Pix(15, 15), c = 7;
    for (var a = 0; a < 6; a++) {
      var an = a / 6 * Math.PI * 2, dx = Math.cos(an), dy = Math.sin(an);
      for (var r = 0; r <= 6; r++) p.px(c + dx * r, c + dy * r, r > 4 ? '#ffffff' : '#d7ecff');
      var bx = c + dx * 4, by = c + dy * 4;
      [-1, 1].forEach(function (s) { var a2 = an + s * 0.9; p.px(bx + Math.cos(a2) * 1.5, by + Math.sin(a2) * 1.5, '#ffffff'); p.px(bx + Math.cos(a2) * 2.6, by + Math.sin(a2) * 2.6, '#bfe0ff'); });
    }
    p.px(c, c, '#ffffff'); p.outline('#4a74a8');
    return p.canvas();
  }
  function paintMound() {
    var p = new X.Pix(60, 22);
    for (var y = 0; y < 22; y++) for (var x = 0; x < 60; x++) {
      var dx = (x - 29.5) / 29, top = 21 - 20 * (1 - dx * dx) - Math.sin(x * 0.6) * 0.8;
      if (y < top || dx * dx > 1) continue;
      p.px(x, y, X.ramp(['#a9c1e0', '#d3e2f5', '#f2f7fe', '#ffffff'], 0.95 - (y - top) / 20 - dx * 0.18, x, y));
    }
    return p.canvas();
  }
  function paintSign() {
    var p = new X.Pix(40, 54);
    p.rect(17, 8, 4, 46, '#5e3a1e'); p.rect(17, 8, 1, 46, '#8f6440'); p.rect(20, 8, 1, 46, '#3a2414');
    p.rect(3, 6, 28, 10, '#a8784a'); p.rect(3, 6, 28, 1, '#cfa070'); p.rect(3, 15, 28, 1, '#6e4426');
    for (var i = 0; i < 6; i++) p.rect(31 + i, 6 + Math.floor(i * 0.7), 1, 10 - Math.abs(i - 5) * 0, '#a8784a');
    p.rect(31, 7, 4, 8, '#a8784a'); p.rect(35, 8, 2, 6, '#a8784a'); p.rect(37, 9, 1, 4, '#a8784a');
    p.rect(6, 10, 3, 2, '#5e3a1e'); p.rect(11, 10, 3, 2, '#5e3a1e'); p.rect(16, 10, 8, 2, '#5e3a1e');
    p.rect(2, 3, 30, 3, '#f4f8ff'); p.rect(15, 0, 8, 3, '#f4f8ff');
    p.outline('#2a1a0e');
    return p.canvas();
  }

  var cache = {};
  function once(k, fn) { return cache[k] || (cache[k] = fn()); }
  S.guenImg = function (mode) { return once('g' + mode, function () { return paintGuen(mode); }); };
  // Günther zeichnen. mode: sit | hang | buried | cheer | back (Rucksack-Position, Kopf lugt ueber die Schulter)
  S.drawGuenther = function (ctx, mode, x, y, flip, t) {
    var bob = 0;
    if (mode === 'back') {
      var img = S.guenImg('hang'), dw = img.width / A(), ph = Math.round(img.height * 0.55);
      var sw = Math.sin((t || 0) * 9) * 0.34;
      ctx.drawImage(img, 0, 0, img.width, ph, CG.snap(x - img._cx / A()), CG.snap(y - ph / A() + sw), dw, ph / A());
      return;
    }
    var im = S.guenImg(mode);
    ctx.fillStyle = 'rgba(20,24,48,0.2)'; ctx.fillRect(CG.snap(x - 6), CG.snap(y - 0.34), 12, 0.67);
    S.draw(ctx, im, x - im._cx / A(), y - im.height / A() + (mode === 'hang' ? 0 : 0.7), flip);
  };
  S.fox = function (ctx, x, y, t, flip) {
    var fr = [once('fox0', function () { return paintFox(0); }), once('fox1', function () { return paintFox(1); })];
    S.draw(ctx, fr[Math.floor(t * 8) % 2], x - 6.67, y - 8, flip);
  };
  S.signpost = function (ctx, x, y, flip) { S.draw(ctx, once('sign', paintSign), x - 6.67, y - 18, flip); };
  S.mound = function (ctx, x, y) { S.draw(ctx, once('mound', paintMound), x - 10, y - 6.5); };
  S.initStory = function () {
    S.items.lebkuchen = paintLebkuchen(); S.items.flake = paintFlake();
  };
})(window.CG);
