/* Hintergruende in Art-Aufloesung: Himmel, Bergketten mit Felsstruktur, Wald- und Campingplatz-Streifen.
   Alle grossen Ebenen werden einmal pro Theme vorberechnet (gecacht) und dann pixelgenau verschoben. */
(function (CG) {
  'use strict';
  var E = CG.env = {};
  var X = CG.pix;
  E.THEMES = {
    winterTag: {
      sky: ['#7fb0e0', '#a9cdef', '#d6e8f7', '#f3e9f0'], sun: '#fff6d8', far: '#8ea4c4', farSnow: '#eef4fb', mid: '#5d7898', midSnow: '#dbe7f4',
      tree: '#2f5a4a', treeSnow: '#e8f1fa', ground: '#eef4fb', groundShade: '#c9d9ec', dirt: '#8aa0bd', road: '#4a4f5c', roadLine: '#e8e8e8',
      snow: true, stars: false, night: false, clouds: true
    },
    winterAbend: {
      sky: ['#1d2547', '#3a3768', '#7a5288', '#d9879a', '#f2b38f'], sun: '#ffd9b0', far: '#5a5a8a', farSnow: '#c8c4e4', mid: '#363b63', midSnow: '#9a9ccc',
      tree: '#1f3540', treeSnow: '#a9b6d6', ground: '#c9d3ec', groundShade: '#9aa8cf', dirt: '#5d6690', road: '#3a3d4c', roadLine: '#cfd0d8',
      snow: true, stars: true, night: false, clouds: true, warm: true
    },
    winterNacht: {
      sky: ['#060a1c', '#0e1533', '#1a2048', '#2d2a5a'], sun: '#f4f1d0', far: '#2c3460', farSnow: '#8790c0', mid: '#1c2244', midSnow: '#5c6596',
      tree: '#12242e', treeSnow: '#7383ad', ground: '#a9b6d9', groundShade: '#7f8dba', dirt: '#3d4672', road: '#2c2e3a', roadLine: '#a8a9b4',
      snow: true, stars: true, night: true, aurora: true
    },
    winterNebel: {
      sky: ['#9eb0c6', '#b9c8d9', '#d6e0ea', '#eef1f3'], sun: '#fffbe8', far: '#a3b1c3', farSnow: '#e9eef4', mid: '#7a8ca2', midSnow: '#d3dde8',
      tree: '#3a5e56', treeSnow: '#eef3f8', ground: '#f3f6fb', groundShade: '#cfdbea', dirt: '#8fa2bb', road: '#4a4f5c', roadLine: '#e8e8e8',
      snow: true, stars: false, night: false, clouds: true
    },
    winterDaemmerung: {
      sky: ['#2a3566', '#5a4a86', '#b3688e', '#f09a86', '#ffcf9a'], sun: '#ffe2b8', far: '#6a6296', farSnow: '#d9c8e6', mid: '#403f72', midSnow: '#b4a4d2',
      tree: '#1e3340', treeSnow: '#b9b9dc', ground: '#d6d8f0', groundShade: '#a9aedb', dirt: '#5d6690', road: '#3a3d4c', roadLine: '#cfd0d8',
      snow: true, stars: true, night: false, clouds: true, warm: true
    },
    sommer: {
      sky: ['#5aa8f5', '#8cc6ff', '#bfe0ff', '#fff2cf'], sun: '#fff3a0', far: '#7f9fc0', farSnow: '#dfe9f5', mid: '#5f8a5a', midSnow: null,
      tree: '#2f6a3a', treeSnow: null, ground: '#7fbf5a', groundShade: '#5f9f45', dirt: '#8a6a45', road: '#4a4f5c', roadLine: '#f0f0f0',
      snow: false, stars: false, night: false, clouds: true
    }
  };
  E.theme = function (level) {
    var name = level.theme || 'winterTag';
    var base = E.THEMES[name] || E.THEMES.winterTag;
    var th = Object.assign({}, base, level.palette || {});
    th._key = name + JSON.stringify(level.palette || {});
    return th;
  };
  var cache = {};
  function memo(key, fn) { return cache[key] || (cache[key] = fn()); }
  E.clearCache = function () { cache = {}; };
  function blitStrip(ctx, img, camX, par, y) {
    var w = img.width / CG.ART, h = img.height / CG.ART;
    var off = CG.snap(((camX * par) % w + w) % w);
    ctx.drawImage(img, -off, CG.snap(y), w, h);
    if (w - off < 320) ctx.drawImage(img, w - off, CG.snap(y), w, h);
  }

  // ---------------------------------------------------------------- Himmel
  function buildSky(th) {
    var Wd = 960, Ht = 540, b = new X.Buf(Wd, Ht), cols = th.sky.slice();
    // Zwischenstufen fuer weiche, aber pixelige Baender
    var ramp = [];
    for (var i = 0; i < cols.length - 1; i++) for (var k = 0; k < 3; k++) ramp.push(X.mix(cols[i], cols[i + 1], k / 3));
    ramp.push(cols[cols.length - 1]);
    for (var y = 0; y < Ht; y++) for (var x = 0; x < Wd; x++) b.set(x, y, X.ramp(ramp, Math.pow(y / Ht, 0.9), x, y));
    // Aurora (Nacht)
    if (th.aurora) {
      for (x = 0; x < Wd; x++) {
        var base = 90 + Math.sin(x * 0.006) * 40 + Math.sin(x * 0.017 + 1) * 18;
        var inten = Math.max(0, Math.sin(x * 0.004 + 0.6)) * (0.6 + 0.4 * X.noise2(x / 30, 0, 7));
        for (y = Math.max(0, Math.floor(base - 90)); y < base + 10; y++) {
          var t = (base - y) / 90; if (t < 0 || t > 1) continue;
          var a = inten * (1 - t) * (t < 0.1 ? t * 10 : 1) * (0.5 + 0.5 * X.noise2(x / 6, y / 40, 3));
          if (a > X.bayer(x, y) * 0.9 + 0.12) b.set(x, y, t < 0.35 ? '#5ef0b0' : (t < 0.7 ? '#3ab894' : '#3a7aa8'), 0.35);
        }
      }
    }
    // Sterne
    if (th.stars) for (i = 0; i < 260; i++) {
      var sx = Math.floor(X.h2(i, 1, 11) * Wd), sy = Math.floor(Math.pow(X.h2(i, 2, 11), 1.6) * Ht * (th.night ? 0.6 : 0.4));
      var bright = X.h2(i, 3, 11);
      b.set(sx, sy, bright > 0.8 ? '#ffffff' : (bright > 0.5 ? '#c8d2f0' : '#7f88b8'));
      if (bright > 0.93) { b.set(sx + 1, sy, '#9aa6d8'); b.set(sx - 1, sy, '#9aa6d8'); b.set(sx, sy + 1, '#9aa6d8'); b.set(sx, sy - 1, '#9aa6d8'); }
    }
    // Sonne / Mond mit Halo
    var mx = 750, my = th.night ? 90 : (th.warm ? 150 : 108), R = 24;
    for (y = -R * 3; y <= R * 3; y++) for (x = -R * 3; x <= R * 3; x++) {
      var d = Math.sqrt(x * x + y * y);
      if (d > R && d < R * 3) { var ha = (1 - (d - R) / (R * 2)) * 0.5; if (ha > X.bayer(mx + x, my + y) * 0.6 + 0.1) b.set(mx + x, my + y, th.sun, 0.18); }
    }
    for (y = -R; y <= R; y++) for (x = -R; x <= R; x++) {
      if (x * x + y * y > R * R) continue;
      var col = th.sun;
      if (th.night) {
        var cr = X.noise2((x + 40) / 7, (y + 40) / 7, 21);
        col = cr > 0.62 ? '#c9c4a6' : (cr > 0.55 ? '#dcd7b8' : '#f4f1d0');
        if (x + y > R * 0.9) col = X.mix(col, '#9a96a8', 0.35);
      } else if (x + y < -R * 0.6) col = '#ffffff';
      b.set(mx + x, my + y, col);
    }
    // Pixel-Wolken
    if (th.clouds) {
      var cl = th.warm ? ['#8a5a8a', '#c47a90', '#f2b0a0', '#ffd2b0'] : ['#a9bedc', '#d0def0', '#f4f8ff', '#ffffff'];
      [[120, 70, 1.2], [420, 46, 0.9], [610, 120, 0.7], [880, 60, 1.0], [300, 150, 0.6]].forEach(function (c, ci) {
        var cxp = c[0], cyp = c[1], s = c[2];
        for (var bb = 0; bb < 7; bb++) {
          var bx = cxp + (bb - 3) * 18 * s, br = (10 + X.h2(bb, ci, 5) * 12) * s, by = cyp - (bb > 1 && bb < 5 ? br * 0.5 : 0);
          for (var yy = -br; yy <= br * 0.55; yy++) for (var xx = -br * 1.3; xx <= br * 1.3; xx++) {
            if ((xx / 1.3) * (xx / 1.3) + yy * yy > br * br) continue;
            var l = 0.85 - (yy + br) / (br * 2) * 0.9 + (xx < 0 ? 0.1 : -0.05);
            b.set(Math.round(bx + xx), Math.round(by + yy), X.ramp(cl, l, Math.round(bx + xx), Math.round(by + yy)));
          }
        }
      });
    }
    return b.done();
  }
  E.sky = function (ctx, th, t) {
    var img = memo('sky' + th._key, function () { return buildSky(th); });
    ctx.drawImage(img, 0, 0, 320, 180);
    if (th.stars) {
      var p = 1 / CG.ART;
      for (var i = 0; i < 40; i++) {
        var on = Math.sin(t * (1.5 + (i % 5) * 0.4) + i * 7) > 0.6;
        if (!on) continue;
        var sx = Math.floor(X.h2(i, 7, 3) * 960) / 3, sy = Math.floor(X.h2(i, 8, 3) * 260) / 3;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(sx, sy, p, p); ctx.fillStyle = 'rgba(200,215,255,0.6)';
        ctx.fillRect(sx - p, sy, p, p); ctx.fillRect(sx + p, sy, p, p); ctx.fillRect(sx, sy - p, p, p); ctx.fillRect(sx, sy + p, p, p);
      }
    }
  };

  // ------------------------------------------------------------- Bergketten
  function ridge(u, F, s) { return 1 - Math.abs(X.noise2(u, 0.5, s, F) * 2 - 1); }
  function buildMountains(base, amp, col, snowCol, seed, far) {
    var Wd = 1920, y0 = base - amp - 6, Hw = 200 - y0, Ht = Math.round(Hw * 3), b = new X.Buf(Wd, Ht);
    var F = far ? 8 : 6;
    var rock = [X.shade(col, 0.48), X.shade(col, 0.62), X.shade(col, 0.76), X.shade(col, 0.9), X.mix(col, '#ffffff', 0.12)];
    var sn = snowCol ? [X.mix(snowCol, col, 0.5), X.mix(snowCol, col, 0.28), X.mix(snowCol, '#ffffff', 0.15), X.mix(snowCol, '#ffffff', 0.6)] : null;
    var haze = far ? X.mix(col, '#ffffff', 0.22) : X.mix(col, '#ffffff', 0.08);
    var nArr = new Float32Array(Wd + 8);
    for (var i = 0; i < Wd + 8; i++) {
      var u = ((i - 4 + Wd) % Wd) / Wd * F;
      var r1 = ridge(u, F, seed); nArr[i] = r1 * r1 * 0.6 + ridge(u * 2, F * 2, seed + 5) * 0.26 + ridge(u * 4, F * 4, seed + 7) * 0.1 + X.noise2(u * 12, 0.5, seed + 9, F * 12) * 0.04 + 0.05;
    }
    var R = 1920 / 16; // Rippen-Frequenz (periodisch)
    function rib(x, y) { var sl = Math.sin(x / 1920 * Math.PI * 2 * F) * 0.6; return 1 - Math.abs(X.noise2((x + y * sl) / 16, y / 45, seed + 3, R) * 2 - 1); }
    for (var x = 0; x < Wd; x++) {
      var n = nArr[x + 4], top = (base - n * amp - y0) * 3;
      var slope = (nArr[x + 7] - nArr[x + 1]) * amp * 0.55; // >0: Hang steigt nach rechts -> zur Sonne (links) geneigt
      var sDepth = sn ? Math.max(0, n - 0.45) * amp * 1.1 * 3 : 0;
      for (var y = Math.max(0, Math.floor(top)); y < Ht; y++) {
        var d = y - top;
        var r0 = rib(x - 2, y), r1 = rib(x + 2, y), rb = rib(x, y);
        var facet = (r0 - r1) * 2.2; // Rippe: linke Flanke hell, rechte dunkel
        var L = 0.55 + CG.clamp(slope, -0.4, 0.4) * 0.8 + facet * 0.6 + (X.h2(x, y, seed) - 0.5) * 0.08 - Math.min(0.3, d / (amp * 3) * 0.3);
        var strata = (Math.floor((y + X.noise2(x / 40, 0, seed + 4, 48) * 12) / 7) % 5 === 0) && d > 6;
        if (strata) L -= 0.12;
        var col2, snowy = false;
        if (sn) {
          var lim = sDepth * (0.65 + 0.5 * X.noise2(x / 22, y / 30, seed + 6, 1920 / 22 | 0));
          snowy = d < lim || (rb < 0.32 && d < lim * 1.9 + 4) || (d < 2 + X.h2(x, 1, seed) * 2);
        }
        if (snowy) col2 = X.rampN(sn, L + 0.2);
        else col2 = X.rampN(rock, L);
        if (y === Math.floor(top)) col2 = snowy ? sn[3] : rock[4];
        b.set(x, y, col2);
        // Stufen-Dunst zum Tal hin
        var hz = (y / 3 + y0 - (base - amp * 0.25)) / (amp * 0.5);
        if (hz > 0) b.set(x, y, haze, Math.min(0.6, Math.floor(hz * 3) / 3 * 0.45 + 0.1));
      }
    }
    var c = b.done(); c._y0 = y0; return c;
  }
  E.mountains = function (ctx, camX, par, base, amp, col, snowCol, seed) {
    var key = ['m', base, amp, col, snowCol, seed].join('|');
    var img = memo(key, function () { return buildMountains(base, amp, col, snowCol, seed, par < 0.1); });
    blitStrip(ctx, img, camX, par, img._y0);
  };

  // ------------------------------------------------------------ Waldstreifen
  function buildForest(base, col, snowCol, step) {
    var Wd = 1920, y0 = base - 40, Ht = 60 * 3, c = document.createElement('canvas'); c.width = Wd; c.height = Ht;
    var x = c.getContext('2d'), back = X.mix(col, X.shade(col, 1.4), 0.5);
    function tree(wx, by, h, cl, sc, sd) {
      var img = CG.spr.pineImg(h, cl, sc, sd), px = Math.round(wx * 3) - img._cx, py = Math.round((by - y0) * 3) - img.height + 1;
      x.drawImage(img, px, py); x.drawImage(img, px - Wd, py); x.drawImage(img, px + Wd, py);
    }
    var n = Math.round(640 / (step * 0.7));
    for (var i = 0; i < n; i++) tree(i * 640 / n + X.h2(i, 1, 4) * 6, base - 3 + X.h2(i, 2, 4) * 2, 10 + Math.floor(X.h2(i, 3, 4) * 10), back, snowCol, i % 3);
    n = Math.round(640 / step);
    for (i = 0; i < n; i++) tree(i * 640 / n + X.h2(i, 5, 4) * 7, base + X.h2(i, 6, 4) * 4, 14 + Math.floor(X.h2(i, 7, 4) * 14), col, snowCol, i % 4);
    // Waldboden
    var fl = snowCol ? [X.mix(snowCol, col, 0.5), X.mix(snowCol, col, 0.25), snowCol] : [X.shade(col, 0.7), col, X.mix(col, '#9cd0a0', 0.2)];
    var b = x.getImageData(0, 0, Wd, Ht);
    for (var yy = Math.round((base + 3 - y0) * 3); yy < Ht; yy++) for (var xx = 0; xx < Wd; xx++) {
      var idx = (yy * Wd + xx) * 4; if (b.data[idx + 3]) continue;
      var v = X.rgb(X.ramp(fl, 0.65 - (yy - (base + 3 - y0) * 3) / 60 + (X.h2(xx, yy, 2) - 0.5) * 0.3, xx, yy));
      b.data[idx] = v[0]; b.data[idx + 1] = v[1]; b.data[idx + 2] = v[2]; b.data[idx + 3] = 255;
    }
    x.putImageData(b, 0, 0);
    c._y0 = y0; return c;
  }
  E.forest = function (ctx, camX, par, base, col, snowCol, density) {
    var img = memo(['f', base, col, snowCol, density].join('|'), function () { return buildForest(base, col, snowCol, density || 14); });
    blitStrip(ctx, img, camX, par, img._y0);
  };

  // ------------------------------------------------------- Campingplatz-Streifen
  function buildCampsite(base, th) {
    var Wd = 1920, Hw = 70, y0 = base - Hw + 8, Ht = Hw * 3, c = document.createElement('canvas'); c.width = Wd; c.height = Ht;
    var p = new X.Pix(Wd, Ht), B = Ht - 24, lit = th.night || th.stars;
    var glow = lit ? ['#ffb347', '#ffcf6b', '#fff0b8'] : ['#3d5a80', '#5b7eaa', '#86a8d2'];
    var snow = th.snow ? ['#a9bedc', '#dce8f6', '#ffffff'] : null;
    function win(x0, y0w, w, h) {
      p.rect(x0 - 1, y0w - 1, w + 2, h + 2, '#2a1a0e');
      for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) p.px(x0 + xx, y0w + yy, X.ramp(glow, lit ? 0.9 - yy / h * 0.6 : 0.3 + ((xx - yy) % 7 === 0 ? 0.6 : 0), x0 + xx, y0w + yy));
      p.rect(x0 + (w >> 1), y0w, 1, h, '#2a1a0e');
      if (snow) p.rect(x0 - 2, y0w + h + 1, w + 4, 2, '#f4f8ff');
    }
    function roof(cx, yTop, half, yBase, col) {
      for (var yy = yTop; yy <= yBase; yy++) {
        var hw = 4 + (yy - yTop) / (yBase - yTop) * half;
        for (var xx = Math.round(cx - hw); xx <= Math.round(cx + hw); xx++) {
          var e = Math.min(xx - (cx - hw), cx + hw - xx);
          p.px(xx, yy, snow && (e < 7 || yy < yTop + 6) ? X.ramp(snow, 0.9 - (xx > cx ? 0.4 : 0) - e / 30, xx, yy) : X.ramp([X.shade(col, 0.7), col], 0.6, xx, yy));
        }
      }
      if (snow) for (var xx2 = Math.round(cx - half - 4); xx2 <= Math.round(cx + half + 4); xx2++) { p.px(xx2, yBase + 1, '#ffffff'); p.px(xx2, yBase + 2, '#c9d9ee'); if (X.h2(xx2, 4, 9) > 0.86) { p.px(xx2, yBase + 3, '#ffffff'); p.px(xx2, yBase + 4, '#c9e4f6'); } }
    }
    function chalet(x0, w, h, label) {
      var top = B - h;
      for (var yy = top; yy < B; yy++) for (var xx = x0; xx < x0 + w; xx++) p.px(xx, yy, (xx - x0) % 5 === 0 ? '#4a2e17' : X.ramp(['#5e3a1e', '#7a4a28', '#94603a'], 0.55 + (X.h2(xx, Math.floor(yy / 9), 2) - 0.5) * 0.4 - (xx - x0) / w * 0.3, xx, yy));
      p.rect(x0, B - 6, w, 6, '#6a6e78'); for (var xx3 = x0; xx3 < x0 + w; xx3 += 6) p.px(xx3, B - 3, '#4a4d56');
      roof(x0 + w / 2, top - 42, w / 2 + 6, top + 2, '#3a2414');
      for (var k = 0; k < Math.floor(w / 36); k++) win(x0 + 12 + k * 36, top + 14, 16, 14);
      p.rect(x0 + w - 22, B - 30, 14, 24, '#2a1a0e'); p.rect(x0 + w - 20, B - 28, 10, 22, '#5e3a1e');
      win(x0 + w / 2 - 8, top - 24, 16, 12);
      if (label) { p.rect(x0 + w / 2 - label.length * 3 - 4, top - 4, label.length * 6 + 8, 11, '#2a2833'); textP(label, x0 + w / 2 - label.length * 3 + 1, top - 2, '#ffd34d'); }
    }
    function block(x0, w, h, label) {
      var top = B - h;
      for (var yy = top; yy < B; yy++) for (var xx = x0; xx < x0 + w; xx++) p.px(xx, yy, X.ramp(['#a89c88', '#c9bea8', '#ddd3bf'], 0.6 - (xx - x0) / w * 0.4 + (X.h2(xx, yy, 6) - 0.5) * 0.15, xx, yy));
      p.rect(x0 - 4, top - 6, w + 8, 6, '#4a4d56'); if (snow) { p.rect(x0 - 5, top - 11, w + 10, 5, '#f4f8ff'); p.rect(x0 - 5, top - 7, w + 10, 1, '#c9d9ee'); }
      for (var k = 0; k < Math.floor(w / 30); k++) win(x0 + 10 + k * 30, top + 10, 14, 8);
      p.rect(x0 + 14, B - 26, 12, 26, '#3a4a5e'); p.rect(x0 + w - 30, B - 26, 12, 26, '#5e3a4a');
      if (label) { p.rect(x0 + w / 2 - label.length * 3 - 4, top + 24, label.length * 6 + 8, 11, '#2e7d74'); textP(label, x0 + w / 2 - label.length * 3 + 1, top + 26, '#f4efe2'); }
    }
    function caravan(x0, flip) {
      var w = 96, h = 42, top = B - h - 8;
      for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
        var cx = xx < 10 ? 10 - xx : (xx > w - 10 ? xx - (w - 10) : 0), cy = yy < 10 ? 10 - yy : 0;
        if (cx * cx + cy * cy > 100) continue;
        p.px(x0 + xx, top + yy, yy > 26 && yy < 30 ? (flip ? '#2e7d74' : '#c4573a') : X.ramp(['#cfd4db', '#eceef1', '#ffffff'], 0.8 - yy / h * 0.6, xx, yy));
      }
      win(x0 + (flip ? 56 : 14), top + 10, 22, 12); win(x0 + (flip ? 16 : 62), top + 10, 14, 12);
      p.ellipse(x0 + 48, B - 8, 7, 7, '#1e1d24'); p.ellipse(x0 + 48, B - 8, 3, 3, '#b9bec8');
      p.rect(flip ? x0 - 16 : x0 + w, B - 12, 16, 2, '#4a4d56');
      if (snow) { p.rect(x0 + 6, top - 3, w - 12, 4, '#f4f8ff'); p.rect(x0 + 6, top + 1, w - 12, 1, '#c9d9ee'); }
    }
    function lamp(x0) {
      p.rect(x0, B - 60, 3, 60, '#2a2833'); p.rect(x0 - 4, B - 64, 11, 5, '#2a2833'); p.rect(x0 - 3, B - 59, 9, 3, lit ? '#fff0b8' : '#8a919c');
      if (snow) p.rect(x0 - 5, B - 66, 13, 2, '#f4f8ff');
    }
    function fence(x0, w) {
      for (var xx = x0; xx < x0 + w; xx += 12) { p.rect(xx, B - 18, 3, 18, '#5e3a1e'); p.px(xx, B - 18, '#8f6440'); if (snow) p.rect(xx - 1, B - 20, 5, 2, '#f4f8ff'); }
      p.rect(x0, B - 14, w, 2, '#7a4a28'); p.rect(x0, B - 8, w, 2, '#7a4a28'); if (snow) { p.rect(x0, B - 15, w, 1, '#f4f8ff'); p.rect(x0, B - 9, w, 1, '#f4f8ff'); }
    }
    function textP(str, x0, yy, col) { for (var i = 0; i < str.length; i++) { var g = glyphRows(str[i]); for (var r = 0; r < 7; r++) for (var q = 0; q < 5; q++) if (g[r * 5 + q] === '1') p.px(x0 + i * 6 + q, yy + r, col); } }
    function pine(xw, h) { var img = CG.spr.pineImg(h, th.tree, th.treeSnow, 2); return { img: img, x: xw }; }
    // Layout
    chalet(70, 170, 66, 'REZEPTION'); fence(250, 120); caravan(400, false); lamp(520); block(600, 190, 52, 'WC DUSCHE');
    lamp(820); caravan(880, true); fence(1000, 90); chalet(1120, 140, 58, null); lamp(1300); caravan(1370, false); fence(1490, 60); block(1580, 150, 44, 'KIOSK'); lamp(1780); fence(1810, 100);
    // Schnee-/Wiesenboden
    for (var yy = B; yy < Ht; yy++) for (var xx = 0; xx < Wd; xx++) p.px(xx, yy, X.ramp(snow || [X.shade(th.ground, 0.8), th.ground, X.mix(th.ground, '#ffffff', 0.3)], 0.9 - (yy - B) / 30 + (X.h2(xx, yy, 3) - 0.5) * 0.2, xx, yy));
    var cv = p.canvas(), x = c.getContext('2d'); x.drawImage(cv, 0, 0);
    // Lichterketten zwischen Laternen
    if (lit) {
      [[520, 820], [1300, 1780]].forEach(function (pair) {
        for (var xx = pair[0]; xx < pair[1]; xx += 2) {
          var tt = (xx - pair[0]) / (pair[1] - pair[0]), sag = Math.sin(tt * Math.PI * 3) * 0, yy = B - 58 + Math.abs(Math.sin(tt * Math.PI * 3)) * 14 + sag;
          x.fillStyle = '#2a2833'; x.fillRect(xx, Math.round(yy), 2, 1);
          if (((xx - pair[0]) / 2) % 8 === 0) { x.fillStyle = ['#ff5a7a', '#ffd34d', '#5ad1ff', '#8cff7a'][((xx - pair[0]) / 16) % 4]; x.fillRect(xx, Math.round(yy) + 1, 2, 2); }
        }
      });
    }
    var xc = c.getContext('2d');
    var trees = [[30, 30], [380, 24], [585, 34], [1100, 28], [1555, 32], [1900, 26]];
    trees.forEach(function (tr) { var img = CG.spr.pineImg(tr[1], th.tree, th.treeSnow, 1); xc.drawImage(img, tr[0] - img._cx, B - img.height + 1); });
    c._y0 = y0; return c;
  }
  var glyphRows = function (ch) { return CG.spr._glyph(ch); };
  E.campsite = function (ctx, camX, par, base, th) {
    var img = memo('c' + base + th._key, function () { return buildCampsite(base, th); });
    blitStrip(ctx, img, camX, par, img._y0);
  };

  // ------------------------------------------------------------ Bodentextur
  E.groundTex = function (th) {
    return memo('g' + th._key, function () {
      var Wd = 960, Ht = 150, b = new X.Buf(Wd, Ht);
      var cols = [X.shade(th.groundShade, 0.82), th.groundShade, X.mix(th.groundShade, th.ground, 0.5), th.ground, X.mix(th.ground, '#ffffff', 0.55)];
      for (var y = 0; y < Ht; y++) for (var x = 0; x < Wd; x++) {
        var n = X.noise2(x / 40, y / 14, 31, Wd / 40);
        var l = 0.92 - y / 150 + (n - 0.5) * 0.35;
        // Windgangeln (Sastrugi): schmale, leicht wellige Schattenlinien
        var w = Math.sin(x / 11 + X.noise2(x / 60, y / 8, 33, Wd / 60) * 6 + y * 0.55);
        if (w > 0.93) l -= 0.22; else if (w < -0.97) l += 0.15;
        var col = X.rampN(cols, l);
        if (X.h2(x, y, 9) > 0.996) col = '#ffffff';
        b.set(x, y, col);
      }
      for (var k = 0; k < 40; k++) { // Fussspuren
        var fx = Math.floor(X.h2(k, 1, 12) * Wd), fy = 6 + Math.floor(X.h2(k, 2, 12) * 14);
        b.set(fx, fy, cols[1]); b.set(fx + 1, fy, cols[1]); b.set(fx + 1, fy + 1, cols[0]); b.set(fx + 6, fy + 3, cols[1]); b.set(fx + 7, fy + 3, cols[1]); b.set(fx + 7, fy + 4, cols[0]);
      }
      return b.done();
    });
  };

  // -------------------------------------------------------------- Schneefall
  var flakes = [];
  for (var i = 0; i < 170; i++) flakes.push({ x: Math.random() * 320, y: Math.random() * 180, s: 0.25 + Math.random() * 1.3, z: Math.random() });
  E.snow = function (ctx, dt, wind, th) {
    if (!th.snow) return;
    var p = 1 / CG.ART;
    flakes.forEach(function (f) {
      f.y += (10 + f.s * 16) * dt; f.x += (Math.sin(f.y * 0.05 + f.z * 6) * 6 - (wind || 0) * (0.3 + f.z)) * dt;
      if (f.y > 180) { f.y = -2; f.x = Math.random() * 320; }
      if (f.x < -2) f.x += 324; if (f.x > 322) f.x -= 324;
      var x = CG.snap(f.x), y = CG.snap(f.y);
      ctx.fillStyle = th.night ? '#dfe6ff' : '#ffffff';
      if (f.s > 1.2) { ctx.globalAlpha = 0.5; ctx.fillRect(x - p, y, p * 3, p); ctx.fillRect(x, y - p, p, p * 3); ctx.globalAlpha = 1; ctx.fillRect(x, y, p, p); }
      else if (f.s > 0.8) ctx.fillRect(x, y, p * 2, p * 2);
      else { ctx.globalAlpha = 0.8; ctx.fillRect(x, y, p, p); ctx.globalAlpha = 1; }
    });
  };
  // Pixelige Lichtscheibe (keine weichen Kanten)
  E.glow = function (ctx, cx, cy, r, col, a, sy) {
    var p = 1 / CG.ART, ry = r * (sy || 1);
    ctx.globalAlpha = a; ctx.fillStyle = col;
    for (var y = -ry; y <= ry; y += p) { var w = r * Math.sqrt(Math.max(0, 1 - (y / ry) * (y / ry))); ctx.fillRect(CG.snap(cx - w), CG.snap(cy + y), CG.snap(w * 2), p); }
    ctx.globalAlpha = 1;
  };
  // Strassenbelag-Textur (kachelbar, 1152 Art-Pixel = 384 Welt-Einheiten)
  E.roadTex = function (th) {
    return memo('r' + th._key, function () {
      var Wd = 1152, Ht = 16, b = new X.Buf(Wd, Ht), base = th.road;
      var cols = [X.shade(base, 0.78), X.shade(base, 0.9), base, X.mix(base, '#ffffff', 0.1)];
      for (var y = 0; y < Ht; y++) for (var x = 0; x < Wd; x++) {
        var col = X.ramp(cols, 0.55 + (X.h2(x, y, 77) - 0.5) * 0.9 - (y > 12 ? 0.4 : 0), x, y);
        if (y === 2 || y === 3) col = y === 2 ? '#f2f2ee' : '#cfd0d4';                 // Randlinie
        if ((y === 8 || y === 9) && (x % 36) < 18) col = y === 8 ? th.roadLine : X.shade(th.roadLine, 0.8); // Mittelstreifen
        if (y === 15) col = X.shade(base, 0.6);
        b.set(x, y, col);
      }
      return b.done();
    });
  };
  E.vignette = function (ctx, a) { ctx.fillStyle = 'rgba(10,8,25,' + a + ')'; ctx.fillRect(0, 0, 320, 180); };

  // --------------------------------------------------------------------- HUD
  // Kleine helle "Karten" fuer HUD-Elemente (passend zur beigen Huelle)
  E.hudPanel = function (ctx, x, y, w, h) {
    var p = 1 / CG.ART;
    ctx.fillStyle = 'rgba(80,56,30,0.35)'; ctx.fillRect(x, y + 2 * p, w, h);
    ctx.fillStyle = '#cdbb98'; ctx.fillRect(x - p, y - p, w + 2 * p, h + 2 * p);
    ctx.fillStyle = '#fbf6ea'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, w, p);
    ctx.fillStyle = '#efe4cc'; ctx.fillRect(x, y + h - p, w, p);
  };
  E.hud = function (ctx, hearts, maxH, progress, label) {
    var p = 1 / CG.ART;
    if (maxH > 0) E.hudPanel(ctx, 4, 4, 5 + maxH * 7.67, 10.67);
    for (var i = 0; i < maxH; i++) CG.spr.draw(ctx, CG.spr.items[i < hearts ? 'heart' : 'heartE'], 6 + i * 7.67, 5.67, false, 2);
    if (progress != null) {
      var x0 = 104, w = 112, pr = CG.clamp(progress, 0, 1);
      E.hudPanel(ctx, x0 - 3, 4, w + 6, 10.67);
      ctx.fillStyle = '#d9c9a8'; ctx.fillRect(x0, 7.67, w, 3.33);
      ctx.fillStyle = '#c2507c'; ctx.fillRect(x0, 7.67, CG.snap(w * pr), 3.33);
      ctx.fillStyle = '#f08aaa'; ctx.fillRect(x0, 7.67, CG.snap(w * pr), 2);
      ctx.fillStyle = '#ffd0dc'; ctx.fillRect(x0, 7.67, CG.snap(w * pr), p);
      for (var k = 1; k < 4; k++) { ctx.fillStyle = 'rgba(90,64,36,0.25)'; ctx.fillRect(x0 + w * k / 4, 7.67, p, 3.33); }
      ctx.fillStyle = '#3b2f28'; ctx.fillRect(x0 + w - 0.33, 5, p * 2, 8); ctx.fillStyle = '#e0a043'; ctx.fillRect(x0 + w + 0.33, 5, 3, 2.33);
      CG.spr.drawMiniCamper(ctx, x0 + CG.snap(w * pr), 8.33);
    }
    if (label) {
      var tw = String(label).length * 4;
      E.hudPanel(ctx, 316 - tw - 6, 4, tw + 7, 10.67);
      CG.spr.text(ctx, label, 312.67, 6.33, '#3b2f28', 'right', 2);
    }
  };
})(window.CG);
