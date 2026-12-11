/* Pixel-Werkzeuge: Maler auf Art-Pixel-Raster, Rauschen, Dithering, Farbrampen */
(function (CG) {
  'use strict';
  var X = CG.pix = {};
  var hexCache = {};
  X.rgb = function (c) {
    var v = hexCache[c]; if (v) return v;
    var n = parseInt(c.slice(1), 16);
    v = hexCache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return v;
  };
  X.hex = function (r, g, b) {
    return '#' + ((1 << 24) | (CG.clamp(Math.round(r), 0, 255) << 16) | (CG.clamp(Math.round(g), 0, 255) << 8) | CG.clamp(Math.round(b), 0, 255)).toString(16).slice(1);
  };
  X.mix = function (a, b, t) { var A = X.rgb(a), B = X.rgb(b); return X.hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  X.shade = function (c, f) { var A = X.rgb(c); return X.hex(A[0] * f, A[1] * f, A[2] * f); };

  // Hash / Rauschen (deterministisch, optional periodisch in x)
  function h2(i, j, s) {
    var n = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  }
  X.h2 = h2;
  X.noise2 = function (x, y, s, px) {
    var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    var i1 = i + 1;
    if (px) { i = ((i % px) + px) % px; i1 = ((i1 % px) + px) % px; }
    var a = h2(i, j, s), b = h2(i1, j, s), c = h2(i, j + 1, s), d = h2(i1, j + 1, s);
    var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  X.fbm2 = function (x, y, s, oct, px) {
    var v = 0, amp = 0.5, f = 1, tot = 0;
    for (var o = 0; o < (oct || 4); o++) { v += X.noise2(x * f, y * f, s + o * 17, px ? px * f : 0) * amp; tot += amp; amp *= 0.5; f *= 2; }
    return v / tot;
  };
  X.noise1p = function (x, s, px) { return X.noise2(x, 0.5, s, px); };
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  X.bayer = function (x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; };
  // Farbrampe mit Dithering: t in [0,1]
  X.ramp = function (cols, t, x, y) {
    var n = cols.length, v = CG.clamp(t, 0, 0.9999) * (n - 1) + (X.bayer(x, y) - 0.5);
    return cols[CG.clamp(Math.round(v), 0, n - 1)];
  };

  X.rampN = function (cols, t) { var n = cols.length; return cols[CG.clamp(Math.round(CG.clamp(t, 0, 1) * (n - 1)), 0, n - 1)]; };

  // ---- Maler -----------------------------------------------------------
  function Pix(w, h) { this.w = w; this.h = h; this.d = new Array(w * h); }
  Pix.prototype.px = function (x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.d[y * this.w + x] = c; };
  Pix.prototype.get = function (x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return undefined; return this.d[y * this.w + x]; };
  Pix.prototype.rect = function (x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.px(x + i, y + j, c); };
  Pix.prototype.ellipse = function (cx, cy, rx, ry, c) {
    for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      var dx = (x + 0.5 - cx - 0.5) / rx, dy = (y + 0.5 - cy - 0.5) / ry;
      if (dx * dx + dy * dy <= 1) this.px(x, y, c);
    }
  };
  Pix.prototype.line = function (x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (;;) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  // Pixel-fuer-Pixel umfaerben, f(x,y,c) -> neue Farbe oder undefined
  Pix.prototype.map = function (f) {
    for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) { var c = this.d[y * this.w + x]; if (c) { var n = f(x, y, c); if (n) this.d[y * this.w + x] = n; } }
  };
  Pix.prototype.outline = function (c) {
    var add = [];
    for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) {
      if (this.d[y * this.w + x]) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) add.push(y * this.w + x);
    }
    var d = this.d; add.forEach(function (i) { d[i] = c; });
  };
  Pix.prototype.canvas = function () {
    var c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    var x = c.getContext('2d'), im = x.createImageData(this.w, this.h), a = im.data;
    for (var i = 0; i < this.d.length; i++) {
      var col = this.d[i]; if (!col) continue;
      var v = X.rgb(col); a[i * 4] = v[0]; a[i * 4 + 1] = v[1]; a[i * 4 + 2] = v[2]; a[i * 4 + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c;
  };
  X.Pix = Pix;
  X.newPix = function (w, h) { return new Pix(w, h); };

  // ImageData-Puffer fuer grosse Ebenen
  X.Buf = function (w, h) {
    this.w = w; this.h = h;
    this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h;
    this.x = this.c.getContext('2d'); this.im = this.x.createImageData(w, h); this.a = this.im.data;
  };
  X.Buf.prototype.set = function (x, y, col, alpha) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    var v = typeof col === 'string' ? X.rgb(col) : col, i = (y * this.w + x) * 4, a = this.a;
    if (alpha == null || alpha >= 1) { a[i] = v[0]; a[i + 1] = v[1]; a[i + 2] = v[2]; a[i + 3] = 255; }
    else {
      var ia = a[i + 3] / 255, na = alpha + ia * (1 - alpha);
      a[i] = (v[0] * alpha + a[i] * ia * (1 - alpha)) / (na || 1); a[i + 1] = (v[1] * alpha + a[i + 1] * ia * (1 - alpha)) / (na || 1); a[i + 2] = (v[2] * alpha + a[i + 2] * ia * (1 - alpha)) / (na || 1);
      a[i + 3] = na * 255;
    }
  };
  X.Buf.prototype.done = function () { this.x.putImageData(this.im, 0, 0); return this.c; };
})(window.CG);
