/* Detaillierte Pixel-Sprites in Art-Aufloesung (CG.ART = 3 Art-Pixel pro Welt-Einheit).
   Gezeichnet wird immer in Weltkoordinaten (320x180), Bilder werden 1:1 auf Art-Pixel gelegt. */
(function (CG) {
  'use strict';
  var S = CG.spr = {};
  var X = CG.pix;
  var A = function () { return CG.ART; };
  var P = function () { return 1 / CG.ART; };
  var OUT = '#1b1626';

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  S.canvas = canvas;
  S.fromRows = function (rows, pal, w) {
    w = w || Math.max.apply(null, rows.map(function (r) { return r.length; }));
    var c = canvas(w, rows.length), x = c.getContext('2d');
    rows.forEach(function (r, y) { for (var i = 0; i < r.length; i++) { var col = pal[r[i]]; if (col) { x.fillStyle = col; x.fillRect(i, y, 1, 1); } } });
    return c;
  };
  // Bild (Art-Pixel) an Weltposition; scale = ganzzahliger Zoom in Art-Pixeln
  S.draw = function (ctx, img, x, y, flip, scale) {
    var k = scale || 1, dw = img.width * k / A(), dh = img.height * k / A();
    x = CG.snap(x); y = CG.snap(y);
    if (flip) { ctx.save(); ctx.translate(x + dw, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, dw, dh); ctx.restore(); }
    else ctx.drawImage(img, x, y, dw, dh);
  };
  S.rect = function (ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(CG.snap(x), CG.snap(y), CG.snap(w), CG.snap(h)); };

  S.chars = {};
  S.init = function () {
    ['basti', 'jenny', 'platzwart'].forEach(function (n) { S.chars[n] = [0, 1, 2, 3, 4].map(function (f) { return S.paintChar(n, f); }); });
    S.items = {
      coin: paintCoin(), wood: paintWood(), candle: paintCandle(), cake: paintCake(), gift: paintGift(),
      heart: paintHeart(false), heartE: paintHeart(true), star: paintStar(), towel: paintGift()
    };
    if (S.initStory) S.initStory();
  };
  S.drawChar = function (ctx, name, x, y, frame, flip) {
    var fr = S.chars[name] || S.chars.basti, ch = S.CHAR.h / A();
    // Laufzyklus: Frames 1/2 (Schritt) werden mit dem Passier-Schritt (4) zu 4 Phasen ergaenzt
    var fi = frame || 0;
    if (fi === 1 || fi === 2) { var ph = Math.floor(CG.t * 11) % 4; fi = [1, 4, 2, 4][ph]; }
    ctx.fillStyle = 'rgba(20,24,48,0.14)'; ctx.fillRect(CG.snap(x - 8.5), CG.snap(y - 0.34), 17, 0.67);
    ctx.fillStyle = 'rgba(20,24,48,0.24)'; ctx.fillRect(CG.snap(x - 6.5), CG.snap(y - 0.34), 13, 0.67);
    S.draw(ctx, fr[fi], x - (fr[fi]._cx != null ? fr[fi]._cx : S.CHAR.cx) / A(), y - ch, flip);
  };

  // ======================================================================
  // Items
  // ======================================================================
  function paintCoin() {
    var p = new X.Pix(17, 17);
    p.ellipse(8, 8, 7.5, 7.5, '#c27a12'); p.ellipse(8, 8, 6.5, 6.5, '#ffcf3d'); p.ellipse(8, 8, 4.5, 4.5, '#e09a1c'); p.ellipse(8, 8, 3.5, 3.5, '#ffd95a');
    p.map(function (x, y, c) { if ((c === '#ffcf3d' || c === '#ffd95a') && x + y < 12) return '#fff1a8'; if (c === '#ffcf3d' && x + y > 21) return '#e5a22a'; });
    p.rect(7, 6, 1, 5, '#b4700f'); p.rect(9, 6, 1, 5, '#b4700f'); p.px(8, 5, '#b4700f'); p.px(8, 11, '#b4700f');
    p.outline('#5a3606');
    return p.canvas();
  }
  function paintWood() {
    var p = new X.Pix(23, 14);
    p.rect(1, 2, 18, 9, '#7a4a28');
    for (var x = 1; x < 19; x++) { p.px(x, 2, '#a26a3e'); p.px(x, 3, X.h2(x, 3, 5) > 0.5 ? '#94603a' : '#7a4a28'); p.px(x, 10, '#55321b'); if (X.h2(x, 7, 2) > 0.6) p.px(x, 6 + (x % 3), '#5e3a1e'); }
    p.ellipse(19, 6, 3, 4.6, '#e9c48a'); p.ellipse(19, 6, 2, 3, '#d4a464'); p.ellipse(19, 6, 1, 1.5, '#e9c48a'); p.px(19, 6, '#a87a40');
    p.rect(3, 0, 6, 2, '#f4f8ff'); p.rect(11, 1, 5, 1, '#f4f8ff');
    p.outline('#3a2414');
    return p.canvas();
  }
  function paintCandle() {
    var p = new X.Pix(11, 24);
    p.ellipse(5, 3, 2.5, 3.5, '#ff7a2a'); p.ellipse(5, 4, 1.5, 2.5, '#ffd34d'); p.px(5, 5, '#ffffff'); p.px(5, 4, '#fff6c0');
    p.px(5, 8, '#2a2018');
    p.rect(3, 9, 5, 11, '#fbf4f0');
    for (var y = 9; y < 20; y++) { p.px(3 + ((y + 1) % 5), y, '#ef7fa6'); p.px(3 + ((y + 2) % 5), y, '#ef7fa6'); p.px(7, y, '#e0d4d4'); }
    p.px(4, 10, '#ffffff'); p.px(6, 9, '#fbf4f0'); p.px(6, 10, '#fbf4f0');
    p.rect(1, 20, 9, 2, '#f2c14e'); p.rect(1, 21, 9, 1, '#c99a2e');
    p.outline('#3a1a26');
    return p.canvas();
  }
  function paintCake() {
    var p = new X.Pix(29, 27);
    p.rect(0, 23, 29, 2, '#dfe3ea'); p.rect(1, 25, 27, 1, '#aab2c0');
    p.rect(2, 15, 25, 8, '#f3dcb0'); for (var x = 2; x < 27; x++) { p.px(x, 22, '#d9b67c'); if (x > 21) for (var y = 15; y < 22; y++) p.px(x, y, '#e4c48c'); }
    p.rect(2, 14, 25, 1, '#fff8ec'); p.rect(2, 18, 25, 1, '#f7a0b8');
    p.rect(3, 8, 23, 6, '#ef7fa6'); for (x = 3; x < 26; x++) { p.px(x, 8, '#ffb3c8'); if (x % 4 === 1) { p.px(x, 14, '#ef7fa6'); p.px(x, 15, '#ef7fa6'); } if (x > 21) for (y = 9; y < 14; y++) p.px(x, y, '#d9638c'); }
    [7, 14, 21].forEach(function (cx) { p.rect(cx, 3, 2, 5, '#fbf4f0'); p.px(cx, 4, '#7ec8e8'); p.px(cx + 1, 6, '#7ec8e8'); p.px(cx, 1, '#ff9a3d'); p.px(cx + 1, 1, '#ffd34d'); p.px(cx, 0, '#ffd34d'); p.px(cx, 2, '#2a2018'); });
    [5, 11, 18, 24].forEach(function (cx) { p.px(cx, 9, '#d9443b'); p.px(cx + 1, 9, '#ff6b63'); });
    p.outline('#4a2232');
    return p.canvas();
  }
  function paintGift() {
    var p = new X.Pix(26, 25);
    p.rect(2, 10, 22, 13, '#ef7fa6'); for (var y = 10; y < 23; y++) { p.rect(19, y, 5, 1, '#d1608a'); p.px(3, y, '#ffaac4'); }
    p.rect(1, 7, 24, 4, '#ff9fbe'); p.rect(1, 10, 24, 1, '#c2507c');
    p.rect(11, 7, 4, 16, '#ffffff'); p.rect(14, 7, 1, 16, '#d8dce6');
    p.ellipse(8, 4, 3.5, 2.8, '#ffffff'); p.ellipse(17, 4, 3.5, 2.8, '#ffffff'); p.ellipse(8, 4, 1.5, 1.2, '#e0b0c4'); p.ellipse(17, 4, 1.5, 1.2, '#e0b0c4');
    p.rect(11, 3, 4, 4, '#f4f4f8');
    p.outline('#4a2232');
    return p.canvas();
  }
  function paintHeart(empty) {
    var rows = ['.kk...kk.', 'krRk.kRrk', 'kRRRkRRRk', 'kRRRRRRRk', 'kRRRRRRDk', '.kRRRRDk.', '..kRRDk..', '...kDk...', '....k....'];
    var pal = empty ? { k: '#1b1626', r: '#a0a6b4', R: '#6e7484', D: '#555a68' } : { k: '#1b1626', r: '#ffd0d6', R: '#ff5a6e', D: '#c2304a' };
    return S.fromRows(rows, pal);
  }
  function paintStar() {
    var p = new X.Pix(19, 19);
    for (var y = 0; y < 19; y++) for (var x = 0; x < 19; x++) {
      var dx = x - 9, dy = y - 9.5, a = Math.atan2(dy, dx), r = Math.sqrt(dx * dx + dy * dy);
      var k = Math.cos(5 * (a + Math.PI / 2)), lim = 4 + 4.6 * Math.pow((k + 1) / 2, 2.2);
      if (r <= lim) p.px(x, y, r < 3 ? '#fffbe0' : (dx + dy < 0 ? '#fff1a0' : '#ffcf3d'));
    }
    p.outline('#7a5408');
    return p.canvas();
  }
  S.drawCoin = function (ctx, x, y, t) {
    var img = S.items.coin, dw = img.width / A(), dh = img.height / A();
    var w = Math.max(P() * 2, CG.snap(dw * Math.abs(Math.cos(t * 3))));
    ctx.drawImage(img, CG.snap(x - w / 2), CG.snap(y - dh / 2), w, dh);
  };
  S.drawItem = function (ctx, name, x, y, t, scale) {
    if (name === 'coin') return S.drawCoin(ctx, x, y, t || 0);
    var img = S.items[name]; if (!img) return;
    var k = scale || 1;
    var bob = t ? CG.snap(Math.sin(t * 4 + x * 0.1) * 1.2) : 0;
    var dw = img.width * k / A(), dh = img.height * k / A();
    ctx.drawImage(img, CG.snap(x - dw / 2), CG.snap(y - dh + bob), dw, dh);
    if ((name === 'candle' || name === 'cake') && Math.sin((t || 0) * 20 + x) > 0.3) {
      ctx.fillStyle = 'rgba(255,220,140,0.35)'; ctx.fillRect(CG.snap(x - 1.3), CG.snap(y - dh + bob - 0.7), 2.67, 2);
    }
  };

  function textPix(p, str, x, y, col) {
    for (var i = 0; i < str.length; i++) { var g = glyph(str[i]); for (var r = 0; r < 7; r++) for (var c = 0; c < 5; c++) if (g[r * 5 + c] === '1') p.px(x + i * 6 + c, y + r, col); }
  }

  // ======================================================================
  // Landschaft & Requisiten
  // ======================================================================
  var pineCache = {};
  // Detaillierte Tanne. h in Welt-Einheiten. Liefert Canvas (Art-Pixel), Fusspunkt unten Mitte.
  S.pineImg = function (h, dark, snow, seed) {
    var key = [Math.round(h), dark, snow, seed || 0].join('|');
    if (pineCache[key]) return pineCache[key];
    var s = 3, H = Math.round(h * s), Wd = Math.round(h * 0.62 * s) | 1, p = new X.Pix(Wd + 2, H + 1), cx = (Wd + 2) >> 1;
    var g0 = X.shade(dark, 0.62), g1 = dark, g2 = X.mix(dark, '#9cd0a0', 0.22), g3 = X.mix(dark, '#d8f0c8', 0.38);
    var sn0 = snow ? X.mix(snow, '#5a6c9c', 0.35) : null, sn1 = snow, sn2 = snow ? X.mix(snow, '#ffffff', 0.6) : null;
    var trunkH = Math.max(3, Math.round(H * 0.08));
    p.rect(cx - 1, H - trunkH, 3, trunkH, '#4a3020'); p.px(cx - 1, H - trunkH, '#2e1c10');
    var crownH = H - trunkH, tiers = Math.max(4, Math.round(crownH / 9)), tierH = crownH / tiers, sd = seed || 0;
    for (var y = 0; y < crownH; y++) {
      var t = y / crownH, ti = Math.floor(y / tierH), ty = (y - ti * tierH) / tierH;
      var maxHalf = (Wd / 2) * (0.12 + 0.88 * Math.pow((ti + 1) / tiers, 0.95));
      var half = maxHalf * (0.35 + 0.65 * ty);
      for (var x = -Math.ceil(half); x <= Math.ceil(half); x++) {
        var jag = X.h2(x + 50, y, sd) * 1.6;
        if (Math.abs(x) > half - jag + 0.6) continue;
        var light = 0.55 - x / (half + 1) * 0.4 + (X.h2(x, y, sd + 3) - 0.5) * 0.45 - ty * 0.25;
        var col = X.ramp([g0, g1, g2, g3], light, x + cx, y);
        if (snow && ty < 0.38 && light > 0.2) col = X.ramp([sn0, sn1, sn2], 0.4 + light * 0.6 - ty, x + cx, y);
        if (snow && ti === 0 && ty < 0.6) col = X.ramp([sn0, sn1, sn2], 0.6 + light * 0.4, x + cx, y);
        p.px(cx + x, y, col);
      }
    }
    var c = p.canvas(); c._cx = cx; pineCache[key] = c;
    return c;
  };
  S.pine = function (ctx, x, y, h, dark, snow, seed) {
    var img = S.pineImg(h, dark, snow, seed);
    S.draw(ctx, img, x - img._cx / A(), y - img.height / A() + P());
  };
  var cacheP = {};
  function cached(key, fn) { return cacheP[key] || (cacheP[key] = fn()); }
  S.rock = function (ctx, x, y, snow) {
    var img = cached('rock' + (snow ? 1 : 0), function () {
      var p = new X.Pix(40, 22);
      for (var yy = 0; yy < 22; yy++) for (var xx = 0; xx < 40; xx++) {
        var dx = (xx - 19.5) / 19, dy = (yy - 21) / 20, v = dx * dx + dy * dy * 1.1 + (X.noise2(xx / 5, yy / 5, 9) - 0.5) * 0.35;
        if (v > 1) continue;
        var l = 0.6 - dx * 0.35 - dy * 0.25 + (X.noise2(xx / 3, yy / 3, 4) - 0.5) * 0.6;
        p.px(xx, yy, X.ramp(['#3e414c', '#5a5f6c', '#7a7f8c', '#9ca1ad'], l, xx, yy));
      }
      if (snow) p.map(function (xx, yy) { var top = 6 + Math.abs(xx - 19) * 0.35 + X.h2(xx, 1, 3) * 2; if (yy < top) return yy < top - 2 ? '#f4f8ff' : '#c9d9ee'; });
      p.outline('#1b1626');
      return p.canvas();
    });
    S.draw(ctx, img, x - 6.67, y - 7.33);
  };
  S.drift = function (ctx, x, y) {
    var img = cached('drift', function () {
      var p = new X.Pix(52, 18);
      for (var yy = 0; yy < 18; yy++) for (var xx = 0; xx < 52; xx++) {
        var dx = (xx - 25.5) / 25, top = 17 - 15 * (1 - dx * dx) - Math.sin(xx * 0.5) * 0.8;
        if (yy < top || dx * dx > 1) continue;
        var l = 0.9 - (yy - top) / 18 * 0.9 - dx * 0.2;
        p.px(xx, yy, X.ramp(['#9db7d6', '#c9daf0', '#eef4fd', '#ffffff'], l, xx, yy));
      }
      p.map(function (xx, yy, c) { if (X.h2(xx, yy, 7) > 0.97) return '#ffffff'; });
      return p.canvas();
    });
    S.draw(ctx, img, x - 8.67, y - 6);
  };
  S.ibex = function (ctx, x, y, t, flip) {
    var img = cached('ibex', function () {
      var p = new X.Pix(42, 36), b = '#9b7b55', bd = '#6e5236', bl = '#bd9a6e', k = '#2a2018';
      p.ellipse(22, 19, 13, 7, b); p.map(function (xx, yy, c) { if (c === b && yy > 21) return bd; if (c === b && yy < 15) return bl; });
      p.rect(12, 23, 20, 2, '#e8dcc6');
      [11, 16, 27, 32].forEach(function (lx, i) { p.rect(lx, 24, 3, 10, i % 2 ? bd : b); p.rect(lx, 33, 3, 2, k); });
      p.rect(6, 9, 6, 12, b); p.ellipse(7, 9, 4.5, 4, b); p.rect(1, 8, 5, 4, bl); p.px(2, 11, k); p.px(6, 7, k);
      p.rect(3, 12, 2, 4, bd);
      for (var a = 0; a < 16; a++) { var an = Math.PI * (1.05 + a / 16 * 0.9); p.px(10 + Math.cos(an) * 9 + 9, 8 + Math.sin(an) * 8 + 2, '#5e4a32'); p.px(10 + Math.cos(an) * 9 + 9, 9 + Math.sin(an) * 8 + 2, '#7a6248'); }
      p.rect(33, 15, 3, 3, bd);
      p.outline(k);
      return p.canvas();
    });
    S.draw(ctx, img, x - 7, y - 12 - (Math.sin(t * 6) > 0.9 ? P() : 0), flip);
  };
  S.snowman = function (ctx, x, y, t) {
    var img = cached('snowman', function () {
      var p = new X.Pix(36, 54);
      function ball(cx, cy, r) { p.ellipse(cx, cy, r, r, '#f4f8ff'); p.map(function (xx, yy, c) { if (c !== '#f4f8ff') return; var dx = xx - cx, dy = yy - cy; if (dx * dx + dy * dy <= r * r) { var l = 0.85 - (dx + dy) / (2 * r) * 0.6; return X.ramp(['#a9bedc', '#d4e2f4', '#f4f8ff', '#ffffff'], l, xx, yy); } }); }
      ball(18, 41, 11); ball(18, 24, 8.5); ball(18, 11, 6.5);
      p.rect(10, 0, 16, 2, '#1b1626'); p.rect(13, -6, 10, 7, '#26232e'); p.rect(13, 0, 10, 1, '#c43b3b');
      p.rect(15, 9, 2, 2, '#1b1626'); p.rect(20, 9, 2, 2, '#1b1626'); p.rect(18, 12, 5, 2, '#ff8a2a'); p.px(22, 13, '#d9661a');
      p.rect(10, 17, 17, 3, '#c43b3b'); p.rect(21, 17, 4, 9, '#c43b3b'); for (var i = 11; i < 27; i += 3) p.px(i, 18, '#f4efe2');
      [22, 26, 30].forEach(function (yy) { p.rect(17, yy, 2, 2, '#1b1626'); });
      p.line(9, 24, 1, 18, '#5e3a1e'); p.line(27, 24, 35, 17, '#5e3a1e'); p.px(2, 16, '#5e3a1e'); p.px(34, 15, '#5e3a1e');
      p.outline('#4a5a7a');
      return p.canvas();
    });
    S.draw(ctx, img, x - 6, y - 18);
  };
  S.snowball = function (ctx, x, y, r, t) {
    var img = cached('sb' + r, function () {
      var R = r * 3, p = new X.Pix(R * 2 + 3, R * 2 + 3), c = R + 1;
      for (var yy = 0; yy < R * 2 + 3; yy++) for (var xx = 0; xx < R * 2 + 3; xx++) {
        var dx = xx - c, dy = yy - c, d = Math.sqrt(dx * dx + dy * dy); if (d > R) continue;
        var l = 0.85 - (dx + dy) / (2 * R) * 0.7 + (X.h2(xx, yy, 2) - 0.5) * 0.2;
        p.px(xx, yy, X.ramp(['#8fa9c9', '#c4d6ee', '#eef4fd', '#ffffff'], l, xx, yy));
      }
      p.outline('#5e7aa0');
      return p.canvas();
    });
    var rot = Math.floor(t * 8) % 4;
    S.draw(ctx, img, x - img.width / 6, y - img.height / 3 + P(), rot % 2 === 1);
  };
  S.flagSign = function (ctx, x, y, text, col) {
    x = CG.snap(x); y = CG.snap(y);
    var w = Math.max(30, String(text).length * 4 + 8);
    ctx.fillStyle = '#3a2414'; ctx.fillRect(x - 0.33, y - 26, 2.67, 26);
    ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x, y - 26, 2, 26); ctx.fillStyle = '#8f6440'; ctx.fillRect(x, y - 26, 0.67, 26);
    ctx.fillStyle = '#2a1a0e'; ctx.fillRect(x + 1 - w / 2 - 0.67, y - 34, w + 1.33, 13.33);
    ctx.fillStyle = col || '#2e7d74'; ctx.fillRect(x + 1 - w / 2, y - 33.33, w, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 1 - w / 2, y - 33.33, w, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x + 1 - w / 2, y - 22.33, w, 1);
    ctx.fillStyle = '#f4f8ff'; ctx.fillRect(x + 1 - w / 2 - 0.67, y - 35, w + 1.33, 1.33);
    S.text(ctx, text, x + 1, y - 29.67, '#fff6e0', 'center', 2);
  };
  S.sauna = function (ctx, x, y, t, night, label) {
    label = label || 'SAUNA';
    var img = cached('sauna' + (night ? 'n' : 'd') + label, function () {
      var Wd = 156, Ht = 126, p = new X.Pix(Wd, Ht), base = Ht - 1, wallTop = base - 78, L = 9, R = 147;
      // Stein-Sockel
      for (var yy = base - 6; yy <= base; yy++) for (var xx = L; xx < R; xx++) p.px(xx, yy, X.ramp(['#4a4d56', '#6a6e78', '#8a8e98'], 0.5 + (X.h2(Math.floor(xx / 5), Math.floor(yy / 3), 1) - 0.5), xx, yy));
      // Blockbohlen
      for (yy = wallTop; yy < base - 6; yy++) {
        var log = (yy - wallTop) % 9, lt = log / 8;
        for (xx = L; xx < R; xx++) {
          var l = 0.75 - Math.abs(lt - 0.35) * 1.2 + (X.h2(xx, Math.floor((yy - wallTop) / 9), 5) - 0.5) * 0.25 + (X.noise2(xx / 7, yy / 2, 3) - 0.5) * 0.3;
          p.px(xx, yy, log === 8 ? '#3a2414' : X.ramp(['#5e3a1e', '#7a4a28', '#94603a', '#b07a48'], l, xx, yy));
        }
        if (log > 1 && log < 8) { p.rect(L - 4, yy, 4, 1, X.ramp(['#7a4a28', '#c4925a'], 0.8 - Math.abs(log - 4) / 4, 0, yy)); p.rect(R, yy, 4, 1, X.ramp(['#7a4a28', '#c4925a'], 0.6 - Math.abs(log - 4) / 4, 0, yy)); }
      }
      // Dach mit dicker Schneeschicht und Eiszapfen
      var roofBase = wallTop + 2, apex = 6;
      for (yy = apex; yy <= roofBase; yy++) {
        var tt = (yy - apex) / (roofBase - apex), half = 8 + tt * (Wd / 2 - 2);
        for (xx = Math.round(Wd / 2 - half); xx <= Math.round(Wd / 2 + half); xx++) {
          var edge = Math.min(xx - (Wd / 2 - half), Wd / 2 + half - xx);
          var snowDepth = 10 + X.h2(xx, 0, 8) * 3;
          var col = edge < snowDepth * 0.6 || yy < apex + 12 ? X.ramp(['#a9bedc', '#dce8f6', '#ffffff'], 0.9 - (xx > Wd / 2 ? 0.35 : 0) - edge / 30, xx, yy) : X.ramp(['#3a2414', '#5e3a1e'], 0.5, xx, yy);
          p.px(xx, yy, col);
        }
      }
      for (xx = 2; xx < Wd - 2; xx++) { var dep = 3 + Math.round(X.h2(xx, 2, 4) * 3); for (yy = roofBase; yy < roofBase + dep; yy++) p.px(xx, yy, yy === roofBase + dep - 1 ? '#a9bedc' : '#f4f8ff'); if (X.h2(xx, 9, 1) > 0.84) for (var ic = 0; ic < 4 + X.h2(xx, 3, 3) * 7; ic++) p.px(xx, roofBase + dep + ic, ic > 3 ? '#c9e4f6' : '#ffffff'); }
      // Kamin
      p.rect(106, 4, 14, 30, '#6a6e78'); for (yy = 4; yy < 34; yy += 4) p.rect(106, yy, 14, 1, '#4a4d56'); p.rect(104, 1, 18, 4, '#f4f8ff'); p.rect(104, 4, 18, 1, '#a9bedc');
      // Tuer
      var dx0 = 26, dy0 = base - 54;
      p.rect(dx0 - 2, dy0 - 2, 34, 50, '#2a1a0e');
      for (yy = dy0; yy < base - 6; yy++) for (xx = dx0; xx < dx0 + 30; xx++) p.px(xx, yy, (xx - dx0) % 7 === 0 ? '#3a2414' : X.ramp(['#5e3a1e', '#7a4a28', '#8f5a32'], 0.6 - (xx - dx0) / 40, xx, yy));
      p.rect(dx0 + 22, dy0 + 24, 3, 6, '#f2c14e'); p.rect(dx0 + 10, dy0 + 6, 10, 8, night ? '#ffcf6b' : '#c9a050');
      // Fenster mit Sprossen
      var wx0 = 78, wy0 = base - 58;
      p.rect(wx0 - 3, wy0 - 3, 42, 32, '#2a1a0e');
      for (yy = wy0; yy < wy0 + 26; yy++) for (xx = wx0; xx < wx0 + 36; xx++) p.px(xx, yy, night ? X.ramp(['#ffb347', '#ffcf6b', '#fff0b8'], 0.9 - (yy - wy0) / 40 - Math.abs(xx - wx0 - 18) / 60, xx, yy) : X.ramp(['#c47a2a', '#e8a54b', '#f7c46a'], 0.7 - (yy - wy0) / 40, xx, yy));
      p.rect(wx0 + 17, wy0, 2, 26, '#2a1a0e'); p.rect(wx0, wy0 + 12, 36, 2, '#2a1a0e');
      p.rect(wx0 - 4, wy0 + 26, 44, 3, '#f4f8ff');
      // Schild
      p.rect(30, wallTop - 15, 64, 15, '#2a2833'); p.rect(31, wallTop - 14, 62, 13, '#3a3646'); textPix(p, label, 62 - Math.round(label.length * 3), wallTop - 11, '#ffd34d');
      p.outline('#1b1626');
      return p.canvas();
    });
    var w = img.width / A(), h = img.height / A();
    // Rauch aus dem Kamin
    for (var i = 0; i < 7; i++) {
      var pr = (t * 0.5 + i / 7) % 1, sx = x - 3 + 37.6 + Math.sin(pr * 6 + i) * 3, sy = y - h + 1 - pr * 26;
      ctx.globalAlpha = 0.55 * (1 - pr); ctx.fillStyle = '#e6ecf5';
      var r = 1 + pr * 2.5; ctx.fillRect(CG.snap(sx - r / 2), CG.snap(sy - r / 2), CG.snap(r), CG.snap(r)); ctx.globalAlpha = 1;
    }
    if (night) { // warmes Licht auf dem Schnee
      ctx.fillStyle = 'rgba(255,200,110,0.12)'; ctx.fillRect(CG.snap(x + 20), CG.snap(y - 21), 18, 21);
      ctx.fillStyle = 'rgba(255,200,110,0.14)'; ctx.fillRect(CG.snap(x + 18), CG.snap(y), 24, 2);
    }
    S.draw(ctx, img, x - 3, y - h + P());
  };
  S.lantern = function (ctx, x, y, t) {
    var img = cached('lantern', function () {
      var p = new X.Pix(15, 84);
      p.rect(6, 18, 3, 64, '#2a2833'); p.rect(6, 18, 1, 64, '#4a4d56'); p.rect(4, 80, 7, 4, '#2a2833');
      p.rect(2, 4, 11, 3, '#2a2833'); p.rect(3, 7, 9, 10, '#2a2833'); p.rect(4, 8, 7, 8, '#ffe39a'); p.rect(5, 9, 3, 4, '#fff8dc');
      p.rect(6, 1, 3, 3, '#2a2833'); p.rect(1, 3, 13, 2, '#f4f8ff');
      return p.canvas();
    });
    var a = 0.16 + 0.05 * Math.sin(t * 5 + x);
    ctx.fillStyle = 'rgba(255,214,130,' + a + ')'; ctx.fillRect(CG.snap(x - 6), CG.snap(y - 31), 13, 12);
    ctx.fillStyle = 'rgba(255,214,130,' + (a * 0.8) + ')'; ctx.fillRect(CG.snap(x - 4), CG.snap(y - 33), 9, 16);
    ctx.fillStyle = 'rgba(255,214,130,0.08)'; ctx.fillRect(CG.snap(x - 7), CG.snap(y - 0.67), 15, 1.67);
    S.draw(ctx, img, x - 2.33, y - 28 + P());
  };
  S.fence = function (ctx, x, y, w) {
    x = CG.snap(x); y = CG.snap(y);
    for (var i = 0; i < w; i += 6) {
      ctx.fillStyle = '#3a2414'; ctx.fillRect(x + i - 0.33, y - 10, 2.67, 10);
      ctx.fillStyle = '#7a5232'; ctx.fillRect(x + i, y - 10, 2, 10); ctx.fillStyle = '#9b6e46'; ctx.fillRect(x + i, y - 10, 0.67, 10);
      ctx.fillStyle = '#f4f8ff'; ctx.fillRect(x + i - 0.33, y - 11, 2.67, 1.33);
    }
    [7.67, 4.33].forEach(function (ry) {
      ctx.fillStyle = '#3a2414'; ctx.fillRect(x, y - ry - 0.33, w, 1.67);
      ctx.fillStyle = '#8a5e3a'; ctx.fillRect(x, y - ry, w, 1); ctx.fillStyle = '#ac7e54'; ctx.fillRect(x, y - ry, w, 0.34);
      ctx.fillStyle = '#f4f8ff'; ctx.fillRect(x, y - ry - 0.67, w, 0.67);
    });
  };
  S.table = function (ctx, x, y) {
    var img = cached('table', function () {
      var p = new X.Pix(78, 36);
      p.rect(3, 6, 72, 5, '#8f5a32'); p.rect(3, 6, 72, 1, '#b07a48'); p.rect(3, 10, 72, 1, '#5e3a1e');
      for (var i = 3; i < 75; i += 12) p.px(i, 8, '#5e3a1e');
      p.line(12, 11, 6, 35, '#5e3a1e'); p.line(13, 11, 7, 35, '#7a4a28'); p.line(65, 11, 71, 35, '#5e3a1e'); p.line(64, 11, 70, 35, '#7a4a28');
      p.rect(0, 22, 78, 3, '#7a4a28'); p.rect(0, 22, 78, 1, '#9b6a3e');
      p.rect(3, 3, 72, 3, '#f4f8ff'); p.rect(0, 20, 78, 2, '#f4f8ff');
      p.outline('#2a1a0e');
      return p.canvas();
    });
    S.draw(ctx, img, x - 13, y - 12 + P());
  };
  S.campfire = function (ctx, x, y, t) {
    x = CG.snap(x); y = CG.snap(y);
    ctx.fillStyle = '#5e3a1e'; ctx.fillRect(x - 4, y - 1.33, 8, 1.33); ctx.fillStyle = '#3a2414'; ctx.fillRect(x - 3, y - 2, 6, 0.67);
    for (var i = 0; i < 6; i++) {
      var f = Math.sin(t * 9 + i * 1.7) * 0.6 + 1, h = (2.5 + (i % 3)) * f;
      ctx.fillStyle = i % 2 ? '#ff9a3d' : '#ffd34d'; ctx.fillRect(CG.snap(x - 2.33 + i * 0.67), CG.snap(y - 2 - h), 0.67, CG.snap(h));
    }
  };

  // ======================================================================
  // 5x7-Pixelschrift (1 Glyphen-Pixel = scale Art-Pixel)
  // ======================================================================
  var FONT = {
    A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111',
    D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
    G: '01111100001000010111100011000101111', H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111',
    J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111',
    M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110',
    P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001',
    S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110',
    V: '10001100011000110001100010101000100', W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001',
    Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111',
    '0': '01110100011001110101110011000101110', '1': '00100011000010000100001000010001110', '2': '01110100010000100010001000100011111',
    '3': '01110100010000100110000011000101110', '4': '00010001100101010010111110001000010', '5': '11111100001111000001000011000101110',
    '6': '01110100001000011110100011000101110', '7': '11111000010001000100001000010000100', '8': '01110100011000101110100011000101110',
    '9': '01110100011000101111000010000101110', ' ': '00000000000000000000000000000000000', '-': '00000000000000011111000000000000000',
    '!': '00100001000010000100001000000000100', '.': '00000000000000000000000000000000100', '?': '01110100010000100010001000000000100',
    ':': '00000001000000000000000000010000000', '/': '00001000100001000100010000100010000', '+': '00000001000010011111001000010000000',
    'Ä': '01010000000111010001111111000110001', 'Ö': '01010000000111010001100011000101110', 'Ü': '01010000001000110001100011000101110',
    '&': '01100100101001001100101011001001101', "'": '00100001000000000000000000000000000'
  };
  function glyph(ch) { return FONT[ch] || FONT['?']; }
  S._glyph = glyph;
  S.text = function (ctx, str, x, y, col, align, scale) {
    str = String(str).toUpperCase();
    var k = scale || 1, p = P() * k, adv = 6 * p, w = str.length * adv - p;
    var sx = CG.snap(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x); y = CG.snap(y);
    ctx.fillStyle = col || '#fff';
    for (var i = 0; i < str.length; i++) { var g = glyph(str[i]); for (var r = 0; r < 7; r++) for (var c = 0; c < 5; c++) if (g[r * 5 + c] === '1') ctx.fillRect(sx + i * adv + c * p, y + r * p, p, p); }
    return w;
  };
})(window.CG);
