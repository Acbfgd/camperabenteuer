/* Camper: Carado CV541 Pro (Fiat Ducato, Hochdach, schwarzes Aufstelldach, silbergrau) – nach Foto von Basti.
   Gezeichnet in Art-Pixeln (3 pro Welt-Einheit). Geometrie stammt aus Fotokoordinaten (535x315 px, Seitenansicht nach rechts),
   K = Art-Pixel pro Foto-Pixel. Der Camper ist ca. 89 x 46 Welt-Einheiten gross (Personen = ca. 58 % der Hoehe).
   Upgrades (Solar, Markise, Fahrradtraeger, Lichterkette, Schneeketten) sitzen auf diesen Koordinaten. */
(function (CG) {
  'use strict';
  var S = CG.spr, X = CG.pix;
  var K = 0.67, OXA = 36, TOPA = 40, W = 344, H = 182, GY = 179;       // Canvas (Art-Pixel); GY = Bodenlinie
  var WA = { x: 165.5, y: 250 }, WB = { x: 424.5, y: 250.5 }, WR = 27.5; // Radmitten / Reifenradius im Foto
  function ax2(px) { return OXA + (px - 90) * K; }
  function ay2(py) { return TOPA + (py - 72) * K; }
  var AXA = ax2(WA.x), AXB = ax2(WB.x), AYW = 159.5;
  S.CAMPER = { w: W / 3, h: H / 3, groundY: GY / 3, axleA: AXA / 3, axleB: AXB / 3, cx: (OXA + 134.7) / 3 };

  // ---- Geometrie-Helfer (Fotokoordinaten) ------------------------------------------------
  function inPoly(pts, x, y) {
    var c = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  function inR(x0, y0, x1, y1, x, y) { return x >= x0 && x <= x1 && y >= y0 && y <= y1; }
  function inRR(x0, y0, x1, y1, r, x, y) {
    if (!inR(x0, y0, x1, y1, x, y)) return false;
    var cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x, cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
  }
  function d2(x, y, c) { return Math.sqrt((x - c.x) * (x - c.x) + (y - c.y) * (y - c.y)); }

  var BODY = [[97, 98], [94, 112], [92, 135], [91, 165], [91, 208], [87, 212], [87, 248], [91, 252], [455, 252], [484, 255], [493, 250], [493, 232], [491, 214], [488, 202],
    [483, 192], [472, 183], [460, 176], [447, 171], [435, 164], [420, 151], [404, 137], [388, 124], [372, 112], [358, 104], [346, 98], [338, 96]];
  var BUMP_R = [[87, 212], [90, 208], [128, 208], [138, 222], [136, 252], [91, 252], [87, 248]];
  var BUMP_F = [[452, 247], [480, 239], [491, 231], [494, 250], [486, 255], [456, 254]];
  var ROOF = [[97, 100], [97, 86], [100, 79], [106, 75], [112, 73], [268, 73], [276, 71], [293, 71], [304, 75], [320, 83], [333, 90], [344, 95], [347, 98], [341, 100]];
  var CABWIN = [[345, 128], [370, 127], [388, 133], [404, 149], [418, 168], [427, 181], [427, 186], [385, 185], [360, 179], [346, 166]];
  var PANE = [[349, 132], [368, 131], [380, 150], [388, 170], [380, 173], [366, 171], [350, 166]];
  var HEADL = [[441, 183], [457, 183], [470, 189], [476, 196], [462, 199], [446, 192]];
  var GRILL = [[476, 207], [489, 205], [492, 232], [480, 235]];
  var TAIL = [[91, 167], [99, 171], [102, 183], [103, 199], [101, 210], [93, 209], [91, 195]];
  var SWOOSH = [[236, 179], [330, 179], [345, 181], [398, 186], [398, 193], [345, 192], [300, 189], [236, 183]];
  var SLASH = [[149, 11, 0], [172, 14, 1], [199, 13, 0], [226, 10, 1]];  // Oberkante x, Breite, Farbe (0 dunkel, 1 mittel)

  var SIL = ['#f0f1f4', '#e1e3e8', '#d0d3da', '#bec2cb', '#a9aeb9', '#9096a2'];
  var BLK = '#17181c', BLK2 = '#25272d', OUT = '#1a1b21';

  function paintBase(parked, lit) {
    var p = new X.Pix(W, H), rr = parked ? 24 : 0;
    function roofIn(x, y) { return inPoly(ROOF, x, y + rr); }
    for (var ay = 0; ay < H; ay++) for (var ax = 0; ax < W; ax++) {
      var fx = (ax - OXA + 0.5) / K + 90, fy = (ay - TOPA + 0.5) / K + 72, c = null;
      // ---- Dach (Aufstelldach) ----
      if (roofIn(fx, fy)) {
        var ry = fy + rr;
        if (!roofIn(fx, fy - 1.9)) c = '#6a6e79';
        else if (!roofIn(fx, fy - 4.2)) c = '#444852';
        else if (ry < 88) c = '#2b2d34';
        else if (ry < 90) c = '#40434c';
        else if (ry < 96) c = '#22242a';
        else c = '#0f1013';
        if (fx < 104 && ry > 80 && ry < 96) c = '#17181c';
        p.px(ax, ay, c); continue;
      }
      if (rr && fx > 98 && fx < 338 && fy >= 100 - rr && fy < 100) {      // Faltenbalg des hochgestellten Dachs
        var pl = ((Math.floor(fx) % 15) + 15) % 15;
        c = pl < 2 ? '#1c1d22' : (fy < 100 - rr + 2.5 ? '#14151a' : (pl < 4 ? '#4a4e58' : '#343841'));
        if (fy > 97.5) c = '#14151a';
        p.px(ax, ay, c); continue;
      }
      if (!inPoly(BODY, fx, fy)) continue;
      var dA = d2(fx, fy, WA), dB = d2(fx, fy, WB);
      // ---- Radhaus ----
      if (dA < 32.5 || dB < 32.5) { p.px(ax, ay, fy < 200 ? '#1d1f25' : '#0e0f12'); continue; }
      if ((dA < 38 || dB < 38) && fy < 250) { p.px(ax, ay, (dA > 36 || dB > 36) ? '#575b66' : '#31343c'); continue; }
      // ---- Stossfaenger ----
      if (inPoly(BUMP_R, fx, fy)) { c = (fy < 211 ? '#3b3e46' : (fx < 92 ? '#2c2e35' : (fy > 246 ? '#0f1013' : BLK2))); if (fy > 232 && fy < 246 && fx > 100 && fx < 130 && Math.floor(fy) % 5 === 0) c = '#34363d'; p.px(ax, ay, c); continue; }
      if (inPoly(BUMP_F, fx, fy)) { c = fy < 241 && fx > 478 ? '#2b2d34' : (fy > 250 ? '#0f1013' : BLK2); if (fy < 244 && fx > 462 && fx < 490 && fy > 238) c = '#3d4048'; p.px(ax, ay, c); continue; }
      // ---- Front: Scheinwerfer, Grill, Blinker, Spiegel ----
      if (fx > 425) {
        if (inPoly(HEADL, fx, fy)) {
          var ed = !inPoly(HEADL, fx - 2, fy) || !inPoly(HEADL, fx + 2, fy) || !inPoly(HEADL, fx, fy - 2) || !inPoly(HEADL, fx, fy + 2);
          c = ed ? '#343a43' : (fy < 189 ? '#f6f9fc' : (fx > 462 ? '#b4c2d0' : '#8796a6'));
          p.px(ax, ay, c); continue;
        }
        if (inPoly(GRILL, fx, fy)) { c = ((Math.floor(fy) % 7) < 2) ? '#2d2f36' : '#0e0f12'; p.px(ax, ay, c); continue; }
        if (inRR(428, 160, 443, 173, 3, fx, fy)) { c = fy < 163 ? '#5b5f6b' : (fx < 432 ? '#3b3e46' : BLK); p.px(ax, ay, c); continue; }
        if (inR(433, 172, 438, 179, fx, fy)) { p.px(ax, ay, BLK); continue; }
      }
      // ---- Fahrerfenster ----
      if (inPoly(CABWIN, fx, fy)) {
        c = BLK;
        if (inPoly(PANE, fx, fy)) { c = fy < 148 ? '#46605f' : '#36494e'; if (Math.abs((fx - 346) - (fy - 128) * 0.55 - 2) < 3 && fy > 134) c = '#6f8c86'; }
        else if (fx > 375 && fx < 405 && fy > 140 && fy < 172 && (fx + fy) % 17 < 3) c = '#2b323a';
        p.px(ax, ay, c); continue;
      }
      // ---- Tuergriffe ----
      if (inRR(314, 177, 323, 194, 3, fx, fy)) { p.px(ax, ay, fx < 316.5 ? '#40434c' : BLK); continue; }
      if (inRR(344, 178, 354, 195, 3, fx, fy)) { p.px(ax, ay, fx < 346.5 ? '#40434c' : BLK); continue; }
      // ---- grosses Schiebetuer-Fenster ----
      if (inR(236, 126, 316, 176, fx, fy)) {
        var edge = fx < 238.5 || fx > 313.5 || fy < 128.5 || fy > 173.5;
        if (edge) c = '#33363d';
        else if (lit) { var tt = (fy - 128) / 46; c = tt < 0.18 ? '#7a5a2e' : (tt > 0.8 ? '#a8742b' : ((Math.floor(fx / 4) % 2) ? '#f2bf62' : '#e7ab4a')); if (fx < 242 || fx > 308) c = '#8a5f26'; }
        else { c = fy > 166 ? '#202329' : '#0d0e11'; if (fy > 130 && fy < 150 && fx - (fy - 130) * 1.1 > 238 && fx - (fy - 130) * 1.1 < 246) c = '#262a31'; }
        p.px(ax, ay, c); continue;
      }
      // ---- kleines Heckfenster ----
      if (inRR(123, 133, 177, 158, 7, fx, fy)) { c = BLK; if (fy < 136 && fx < 150) c = '#2a2d34'; if (fy > 153) c = '#0b0c0e'; p.px(ax, ay, c); continue; }
      // ---- Rueckleuchte ----
      if (inPoly(TAIL, fx, fy)) { c = fy < 184 ? '#c8262f' : (fy < 197 ? '#ff9a3a' : '#a81d27'); if (fx < 94) c = fy < 184 ? '#ff7a74' : (fy < 197 ? '#ffd08a' : '#d6525a'); p.px(ax, ay, c); continue; }
      // ---- Heck: Schloss ----
      if (d2(fx, fy, { x: 107, y: 181 }) < 5.5) { p.px(ax, ay, d2(fx, fy, { x: 107, y: 181 }) < 2.2 ? '#3e7fd0' : '#23252b'); continue; }
      // ---- Tuerseite: Schiebetuer-Grafik, Streifen ----
      if (fy >= 127 && fy <= 173 && fx > 140) {
        var hit = -1;
        for (var si = 0; si < SLASH.length; si++) { var sx = SLASH[si][0] + (fy - 127) * 0.87; if (fx >= sx && fx <= sx + SLASH[si][1]) hit = SLASH[si][2]; }
        if (hit >= 0) { c = hit ? '#8d9099' : '#595c66'; p.px(ax, ay, c); continue; }
      }
      if (inPoly(SWOOSH, fx, fy)) { p.px(ax, ay, fy < 181 ? '#4f525b' : '#6a6d76'); continue; }
      if (fx >= 316 && fx <= 338 && fy >= 127 && fy <= 180) { p.px(ax, ay, fx < 319 ? '#5d6069' : '#7c7f88'); continue; }
      // blaugrauer Schwung (Dekorlinie) von der Schiebetuer zur Nase
      var ly = 183 + (fx - 236) * 0.082;
      if (fx > 236 && fx < 438 && fy > ly - 0.2 && fy < ly + 2.6 && !(fx > 345 && fx < 400 && fy < ly + 0)) { p.px(ax, ay, '#566a80'); continue; }
      // duenne Linie am Griff entlang (Heck -> Kabine) + Endbloecke
      if ((fy >= 172 && fy <= 174.6 && fx > 105 && fx < 232) || inR(105, 170, 118, 176, fx, fy) || inR(204, 170, 214, 176, fx, fy)) { p.px(ax, ay, fy > 174.6 ? '#9a9fa9' : '#3a3d45'); continue; }
      if (fy >= 124.5 && fy <= 126 && fx > 106 && fx < 216) { p.px(ax, ay, '#8f949f'); continue; }
      // ---- Logo "carado" ----
      var lx = (fx - 140) / 15, lyy = (fy - 108) / 6.2, ld = lx * lx + lyy * lyy;
      if (ld <= 1) {
        if (Math.abs(fy - 108) < 2.4) { c = (Math.floor(fx / 2.6) % 2) ? '#3d4048' : '#e4e6ea'; }
        else c = '#454851';
        p.px(ax, ay, c); continue;
      }
      // ---- Schweller, Stufe, Unterboden ----
      if (inR(222, 231, 372, 245, fx, fy)) { p.px(ax, ay, fy < 233 ? '#3a3d45' : (fy > 243 ? '#0f1013' : BLK)); continue; }
      if (inR(265, 250, 325, 258, fx, fy)) { p.px(ax, ay, (fy > 252 && fy < 255) ? '#c4c8d0' : '#2c2e35'); continue; }
      if (fy > 245) { p.px(ax, ay, fy > 249.5 ? '#14151a' : '#4a4d56'); continue; }
      // ---- Tuerfugen ----
      if ((fx > 221 && fx < 223.6 && fy > 100 && fy < 245) || (fx > 328 && fx < 330.6 && fy > 100 && fy < 245)) { p.px(ax, ay, '#8e939e'); continue; }
      if (fx > 417 && fx < 419.4 && fy > 196 && fy < 224) { p.px(ax, ay, '#8e939e'); continue; }
      if (fy > 197 && fy < 199 && fx > 106 && fx < 330) { p.px(ax, ay, '#a3a8b2'); continue; }
      // ---- Lack: Silbergrau mit Verlauf ----
      var t = CG.clamp((fy - 100) / 148, 0, 1), v = t * (SIL.length - 1), i0 = Math.min(SIL.length - 2, Math.floor(v)), fr = v - i0;
      var idx = i0 + (fr > 0.78 && ((ax + ay) & 1) === 0 ? 1 : 0) + (fr > 0.9 ? 1 : 0);
      if (fx < 106) idx += 1; if (fx < 97) idx += 1;
      if (fy > 100 && fy < 103) idx = Math.max(idx, 2);
      if (fy > 118 && fy < 123.5) idx = Math.max(0, idx - 1);                      // Schulterlicht
      if (fx > 400 && fy < 172 && fy > 135 && fx < 450 && (fx - 400) * 0.9 + 134 > fy) idx = Math.max(0, idx - 1);
      p.px(ax, ay, SIL[CG.clamp(idx, 0, SIL.length - 1)]);
    }
    p.outline(OUT);
    return p;
  }

  // ---- Rad-Frames (gecacht, 12 Rotationsstufen ueber 72 Grad) ----------------------------
  var wheelCache = {};
  function wheelFrames(chains) {
    var key = chains ? 'k' : 'n'; if (wheelCache[key]) return wheelCache[key];
    var frames = [], R = 18.4, SZ = 39, c0 = 19;
    for (var f = 0; f < 12; f++) {
      var rot = f / 12 * (Math.PI * 2 / 5), p = new X.Pix(SZ, SZ);
      for (var y = 0; y < SZ; y++) for (var x = 0; x < SZ; x++) {
        var dx = x - c0, dy = y - c0, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx), col;
        if (r > R) continue;
        if (r > 12.6) { var seg = Math.floor(((a - rot) / (Math.PI * 2) * 36 % 36 + 36) % 36); col = r > R - 1.1 ? '#0d0d10' : (seg % 2 ? '#26252b' : '#17161b'); if (r < 14.2 && dx + dy < -8) col = '#33323a'; }
        else if (r > 11.2) col = (dx + dy < -4) ? '#d7dce4' : '#8b929d';
        else if (r > 3.6) {
          var sa = ((a - rot) % (Math.PI * 2 / 5) + Math.PI * 2) % (Math.PI * 2 / 5), per = Math.PI * 2 / 5;
          var spoke = sa < 0.5 * per * 0.55 || (sa > per * 0.62 && sa < per * 0.9 && r > 6.5);
          var inner = r < 6.4;
          col = spoke ? ((dx + dy < 0) ? '#f1f4f8' : '#bcc3cd') : '#2b2d34';
          if (inner && !spoke) col = '#3c3f47';
        } else col = r < 2 ? '#c8283a' : '#23252b';
        p.px(x, y, col);
      }
      if (chains) for (var k = 0; k < 12; k++) {
        var an = rot + k / 12 * Math.PI * 2;
        for (var rr = 12.2; rr <= R - 0.4; rr += 1) { p.px(c0 + Math.cos(an) * rr, c0 + Math.sin(an) * rr, Math.floor(rr) % 2 ? '#e4eaf2' : '#98a2ae'); }
      }
      if (chains) for (var a2 = 0; a2 < 60; a2++) { var an2 = a2 / 60 * Math.PI * 2; p.px(c0 + Math.cos(an2) * (R - 0.8), c0 + Math.sin(an2) * (R - 0.8), a2 % 2 ? '#e4eaf2' : '#98a2ae'); }
      frames.push(p.canvas());
    }
    wheelCache[key] = frames;
    return frames;
  }

  // ---- Upgrades -------------------------------------------------------------------------
  function bikeWheel(p, cx, cy, r) {
    for (var a = 0; a < 64; a++) { var an = a / 64 * Math.PI * 2; p.px(cx + Math.cos(an) * r, cy + Math.sin(an) * r, '#17161b'); p.px(cx + Math.cos(an) * (r - 1), cy + Math.sin(an) * (r - 1), '#3d3d46'); p.px(cx + Math.cos(an) * (r - 2), cy + Math.sin(an) * (r - 2), '#3d3d46'); }
    for (a = 0; a < 8; a++) { var an2 = a / 8 * Math.PI * 2; p.line(cx, cy, cx + Math.cos(an2) * (r - 2), cy + Math.sin(an2) * (r - 2), '#c3c8d0'); }
    p.rect(cx - 1, cy - 1, 3, 3, '#e6eaf0');
  }
  function addUpgrades(p, up, parked, rr) {
    var roofTop = ay2(73) - rr * K - 0.5;
    if (up.solar) {
      var x0 = Math.round(ax2(130)), x1 = Math.round(ax2(262)), y1 = Math.round(roofTop) - 1, y0 = y1 - 6;
      p.rect(x0 + 6, y1, 3, 2, '#5e6573'); p.rect(x1 - 9, y1, 3, 2, '#5e6573');
      p.rect(x0, y0, x1 - x0, 7, '#c9ced6'); p.rect(x0, y0, x1 - x0, 1, '#f1f4f8');
      p.rect(x0 + 1, y0 + 1, x1 - x0 - 2, 5, '#1d2c5a');
      for (var cx = x0 + 1; cx < x1 - 1; cx++) { var seam = (cx - x0) % 9 === 0; for (var yy = y0 + 1; yy < y0 + 6; yy++) p.px(cx, yy, seam ? '#c9ced6' : (yy === y0 + 1 ? '#5a78c0' : ((cx + yy) % 7 === 0 ? '#3a5596' : '#27407e'))); }
      p.rect(x0, y0 + 6, x1 - x0, 1, '#7d848e');
      p.outline(OUT);
    }
    if (up.markise) {
      var bx0 = Math.round(ax2(100)), bx1 = Math.round(ax2(336)), by = Math.round(ay2(100 - 0)) + 1;
      p.rect(bx0, by, bx1 - bx0, 6, '#8a909c'); p.rect(bx0, by, bx1 - bx0, 1, '#d0d5dc'); p.rect(bx0, by + 4, bx1 - bx0, 2, '#5e6573'); p.rect(bx0 - 1, by, 2, 6, '#3a3d46'); p.rect(bx1 - 1, by, 2, 6, '#3a3d46');
      if (parked) {
        var vy = by + 6, vl = bx0 - 3, vr = bx1 + 3;
        for (var x2 = vl; x2 < vr; x2++) {
          var k2 = Math.floor((x2 - vl) / 9) % 2, s1 = k2 ? '#2e7d74' : '#f4efe2', s2 = k2 ? '#23615a' : '#d7d0c0';
          for (var y3 = 0; y3 < 11; y3++) p.px(x2, vy + y3, y3 > 8 ? s2 : s1);
          var dip = Math.abs(((x2 - vl) % 9) - 4) < 2 ? 2 : 1;
          for (y3 = 11; y3 < 11 + dip; y3++) p.px(x2, vy + y3, s2);
        }
        p.rect(vl, vy, vr - vl, 1, '#ffffff');
        [vl + 1, vr - 3].forEach(function (px2) { p.rect(px2, vy + 12, 2, GY - 5 - (vy + 12), '#8a909c'); p.rect(px2, vy + 12, 1, GY - 5 - (vy + 12), '#c3c8d0'); p.rect(px2 - 2, GY - 6, 6, 3, '#5e6573'); });
        p.outline(OUT);
      }
    }
    if (up.rad) {
      var rx = Math.round(ax2(91)), by0 = Math.round(ay2(214));
      var wr = 13, rear = rx - 20, front = rx + 20;
      // Heckträger
      p.rect(rx - 2, Math.round(ay2(208)), 3, Math.round(ay2(246) - ay2(208)), '#2a2833'); p.rect(rx - 8, Math.round(ay2(246)) - 3, 8, 3, '#2a2833'); p.rect(rx - 8, Math.round(ay2(214)) - 2, 8, 3, '#2a2833');
      [['#c4573a', 0], ['#2e7d74', 4]].forEach(function (bk) {
        var cx0 = rear + bk[1], cx1 = front + bk[1] - 2, cy0 = by0 + 5 - bk[1] / 2, col2 = bk[0];
        bikeWheel(p, cx0, cy0, wr); bikeWheel(p, cx1, cy0, wr);
        var mx = Math.round((cx0 + cx1) / 2) - 2, my = cy0 - 14;
        p.line(cx0, cy0, mx, my, col2); p.line(mx, my, cx1 - 3, cy0 - 12, col2); p.line(cx1 - 3, cy0 - 12, cx1, cy0, col2); p.line(mx, my, mx + 3, cy0, col2); p.line(mx + 3, cy0, cx0, cy0, col2);
        p.line(cx1 - 3, cy0 - 12, cx1 - 5, cy0 - 17, '#2a2833'); p.rect(cx1 - 9, cy0 - 18, 7, 2, '#2a2833'); p.rect(mx - 4, my - 3, 7, 2, '#2a2833'); p.line(mx, my, mx, my - 2, '#2a2833');
        p.line(cx0, cy0, mx, my + 1, col2);
      });
    }
  }

  var baseCache = {}, imgCache = {};
  function camperImg(up, parked, lit) {
    var bkey = (parked ? 'p' : 'd') + (lit ? 'l' : 'n');
    if (!baseCache[bkey]) baseCache[bkey] = paintBase(parked, lit).d.slice();
    var key = bkey + ['solar', 'markise', 'rad'].map(function (k) { return up[k] ? 1 : 0; }).join('');
    if (imgCache[key]) return imgCache[key];
    var p = new X.Pix(W, H); p.d = baseCache[bkey].slice();
    addUpgrades(p, up, parked, parked ? 24 : 0);
    return (imgCache[key] = p.canvas());
  }

  S.drawCamper = function (ctx, x, y, opts) {
    opts = opts || {};
    var up = opts.up || CG.save.upgrades || {}, parked = !!opts.parked, lit = parked && !!opts.glow;
    var img = camperImg(up, parked, lit), C = S.CAMPER;
    ctx.save();
    ctx.translate(CG.snap(x), CG.snap(y));
    if (!opts.angle && !opts.noShadow) {
      ctx.fillStyle = 'rgba(16,20,44,0.20)'; ctx.fillRect(-C.cx + 8, -0.67, 90, 1.34); ctx.fillStyle = 'rgba(16,20,44,0.2)'; ctx.fillRect(-C.cx + 12, -1, 82, 0.34);
    }
    if (opts.angle) ctx.rotate(opts.angle);
    if (opts.flip) ctx.scale(-1, 1);
    var ox = -C.cx, oy = -C.groundY + (opts.bounce || 0);
    ctx.drawImage(img, ox, oy, W / 3, H / 3);
    var frames = wheelFrames(up.ketten), rot = opts.wheelRot || 0, per = Math.PI * 2 / 5;
    var fi = Math.floor(((rot % per) + per) % per / per * 12) % 12;
    [AXA, AXB].forEach(function (ax) {
      ctx.drawImage(frames[fi], ox + (ax - 19.5) / 3, oy + (AYW - 19.5 + 0.5) / 3, 13, 13);
    });
    if (up.licht) {
      var cols = ['#ff5a7a', '#ffd34d', '#5ad1ff', '#8cff7a', '#ff9a3d'], t = opts.t || 0, p = 1 / 3;
      var x0 = ox + ax2(102) / 3, x1 = ox + ax2(335) / 3, n = 30, ly0 = oy + ay2(100.5) / 3 + (parked ? 0 : 0.34);
      for (var i = 0; i < n; i++) {
        var f = i / (n - 1), sag = Math.sin(f * Math.PI * 4) * 0.5 + 0.5;
        var lx = CG.snap(x0 + f * (x1 - x0)), ly = CG.snap(ly0 + (sag > 0.5 ? 1.0 : 0.34));
        ctx.fillStyle = '#2a2833'; ctx.fillRect(lx, ly0, p * 1.4, p);
        var on = ((i + Math.floor(t * 3)) % 3) !== 0;
        if (on && opts.glow) { ctx.globalAlpha = 0.28; ctx.fillStyle = cols[i % 5]; ctx.fillRect(lx - p * 2, ly - p * 2, p * 6, p * 6); ctx.globalAlpha = 1; }
        ctx.fillStyle = on ? cols[i % 5] : '#3a3646'; ctx.fillRect(lx, ly, p * 2, p * 2);
        if (on) { ctx.fillStyle = '#ffffff'; ctx.fillRect(lx, ly, p, p); }
      }
    }
    ctx.restore();
  };

  // kleines Karten-/HUD-Symbol (Seitenansicht nach rechts)
  S.drawMiniCamper = function (ctx, x, y, flip) {
    if (!S._mini) {
      var p = new X.Pix(30, 17);
      p.rect(2, 3, 20, 9, '#c9ccd4'); p.rect(22, 5, 3, 7, '#c9ccd4'); p.px(22, 4, '#c9ccd4'); p.px(23, 4, '#c9ccd4'); p.px(24, 5, '#c9ccd4'); p.px(25, 8, '#c9ccd4');
      p.rect(2, 1, 20, 3, '#2b2d34'); p.rect(3, 1, 17, 1, '#555963'); p.px(22, 2, '#2b2d34'); p.px(23, 3, '#2b2d34');
      p.rect(4, 5, 4, 2, '#17181c'); p.rect(10, 5, 7, 4, '#17181c'); p.rect(21, 5, 3, 3, '#33454b'); p.px(21, 5, '#6f8c86');
      p.rect(2, 9, 20, 1, '#9096a2'); p.rect(2, 11, 22, 1, '#8a8f9b'); p.rect(12, 8, 6, 1, '#6a6d76');
      p.rect(1, 8, 1, 3, '#c8262f'); p.rect(2, 11, 3, 2, '#17181c'); p.rect(24, 11, 3, 2, '#17181c'); p.px(26, 8, '#fff1b8');
      p.ellipse(7, 13, 2.2, 2.2, '#17181c'); p.ellipse(20, 13, 2.2, 2.2, '#17181c'); p.px(7, 13, '#e1e5eb'); p.px(20, 13, '#e1e5eb');
      p.outline('#1b1626');
      S._mini = p.canvas();
    }
    S.draw(ctx, S._mini, x - 5, y - 5, flip);
  };
})(window.CG);
