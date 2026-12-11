/* Figuren: Chibi-Pixel-Charaktere (50x66 Art-Pixel = ca. 16,7x22 Welt-Einheiten) mit grossem Kopf,
   Gesicht (Augen mit Glanzpunkt, Brauen, Mund, Wangen), Haar mit Strähnen/Glanzlichtern, Outline,
   Kleidungsdetails und Schuhen. Frontal gezeichnet; Posen: 0 Idle, 1/2 Schritt, 3 Sprung, 4 Passier-Schritt. */
(function (CG) {
  'use strict';
  var S = CG.spr, X = CG.pix;
  var OUT = '#1d1420', CW = 50, CHH = 66, CX = 25;
  
  // ---- kleine Mal-Helfer ------------------------------------------------
  // Farbrampen: [dunkel, mittel-dunkel, mittel, hell, Glanz]
  function ellipseLit(p, cx, cy, rx, ry, ramp, k) {
    k = k || 1;
    for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      var nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) continue;
      var l = 0.58 - (nx * 0.34 + ny * 0.36) * k;
      p.px(x, y, ramp[CG.clamp(Math.round(l * (ramp.length - 1)), 0, ramp.length - 1)]);
    }
  }
  // Rechteck mit Licht links, Schatten rechts/unten (ramp: [dunkel, mittel, hell])
  function boxLit(p, x0, y0, w, h, ramp) {
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var c = ramp[1];
      if (x === 0 || (x === 1 && w > 7)) c = ramp[2];
      if (x >= w - 2 && w > 4) c = ramp[0];
      if (y >= h - 1 && h > 3) c = ramp[0];
      p.px(x0 + x, y0 + y, c);
    }
  }
  function strandHair(p, mask, ramp, seed) { // Strähnen-Textur über vorhandene Haarpixel
    mask.forEach(function (q) {
      var x = q[0], y = q[1], s = (x + Math.floor(y * 0.55) + seed) % 5;
      p.px(x, y, s === 0 ? ramp[0] : s === 3 ? ramp[3] : ramp[2]);
    });
  }
  function pose(f) {
    var P = { bodyDy: 0, ll: { dx: 0, lift: 0 }, rl: { dx: 0, lift: 0 }, la: 0, ra: 0, up: false, tuck: false };
    if (f === 1) { P.ll = { dx: -2, lift: 0 }; P.rl = { dx: 3, lift: 3 }; P.la = 3; P.ra = -3; }
    if (f === 2) { P.ll = { dx: -3, lift: 3 }; P.rl = { dx: 2, lift: 0 }; P.la = -3; P.ra = 3; }
    if (f === 4) { P.bodyDy = -1; P.ll = { dx: 0, lift: 2 }; P.rl = { dx: 0, lift: 0 }; P.la = 0; P.ra = 0; }
    if (f === 3) { P.bodyDy = -1; P.up = true; P.ll = { dx: -2, lift: 4 }; P.rl = { dx: 3, lift: 2 }; }
    return P;
  }

  // ---- Basti ------------------------------------------------------------
  var B = {
    hair: ['#24130a', '#3f2412', '#5e3a1f', '#85552d', '#b07a44'],
    skin: ['#c98660', '#e2a27a', '#f4c29b', '#ffdcc0'],
    jk: ['#124a45', '#1c6e64', '#2b8d80', '#52b8a8'],
    cream: '#f6efdc', creamS: '#cfc5a8', rust: '#c9553a', rustD: '#923b28', mustard: '#e0a53a',
    jean: ['#233e6e', '#35589a', '#4f74b8'], jeanL: '#7a9bd6',
    shoe: ['#bdb6a2', '#f4f0e4', '#ffffff'], gum: '#d3a063', gumD: '#a8763e', lace: '#8a8576'
  };
  function shoe(p, x0, fy, side, white, accent, accent2, sole, soleD, shadeD, mid) {
    // 12 breite Sohle ab x0; Spitze zeigt nach 'side' (-1 links, +1 rechts)
    var w = 12;
    for (var y = 0; y < 6; y++) for (var x = 0; x < w; x++) {
      var ex = side < 0 ? x : w - 1 - x; // 0 = Spitze
      if (y <= 1 && ex < 2) continue;      // runde Kappe
      if (y === 0 && ex < 4) continue;
      var c;
      if (y === 0) c = shadeD;              // Schaft-Kante
      else if (y <= 3) c = (y === 3) ? mid : white;
      else c = y === 4 ? sole : soleD;
      p.px(x0 + x, fy + y, c);
    }
    // seitlicher Streifen / Logo (zur Spitze hin), Schnuersenkel oben
    for (var k = 0; k < 4; k++) p.px(x0 + (side < 0 ? 5 + k : 6 - k), fy + 2, accent);
    p.px(x0 + (side < 0 ? 4 : 7), fy + 3, accent2);
    for (k = 0; k < 3; k++) p.px(x0 + (side < 0 ? 4 + k * 1 : 7 - k), fy + 1, k % 2 ? shadeD : '#ffffff');
  }
  function paintBasti(f) {
    var P = pose(f), p = new X.Pix(CW, CHH), by = P.bodyDy, C = B;
    // Beine (Jeans)
    function leg(x0, lg, side) {
      var fy = 60 - lg.lift, top = 47 + by, xx = x0 + lg.dx;
      if (P.up && lg.lift > 2) { fy -= 0; }
      boxLit(p, xx, top, 8, fy - top + 1, C.jean);
      for (var y = top + 5; y < fy - 2; y += 6) p.rect(xx + 2, y, 4, 1, C.jean[0]); // Falten
      p.px(xx + 1, top + 3, C.jeanL); p.px(xx + 1, top + 4, C.jeanL); p.px(xx + 6, top + 10, C.jean[0]);
      p.rect(xx + 3, fy - 1, 3, 1, C.jean[0]); // Saum
      shoe(p, xx - 2 + (side < 0 ? -1 : 1), fy, side, C.shoe[2], C.rust, C.mustard, C.gum, C.gumD, C.shoe[0], C.shoe[1]);
    }
    leg(17, P.ll, -1); leg(25, P.rl, 1);
    // Torso (Trainingsjacke, Retro-Farbblöcke)
    var ty = 27 + by;
    boxLit(p, 16, ty + 1, 18, 21, C.jk);
    p.rect(17, ty, 16, 2, C.jk[2]); p.px(16, ty + 1, null);
    // Schulterpasse hell + Retro-Streifen quer (cremefarben, rost, senf)
    p.rect(17, ty + 7, 16, 2, C.cream); p.rect(17, ty + 9, 16, 1, C.creamS);
    p.rect(17, ty + 10, 16, 2, C.rust); p.rect(17, ty + 12, 16, 1, C.rustD);
    for (var y = ty + 2; y < ty + 7; y++) { p.px(17, y, C.jk[3]); p.px(18, y, C.jk[3]); }
    // Reissverschluss
    p.rect(25, ty + 3, 1, 18, C.cream); for (y = ty + 4; y < ty + 21; y += 2) p.px(26, y, C.creamS);
    p.px(25, ty + 2, '#d9d2bd'); p.rect(24, ty + 3, 3, 1, '#9fa6a8');
    // Stehkragen
    p.rect(19, ty - 1, 13, 3, C.jk[1]); p.rect(19, ty - 1, 13, 1, C.jk[3]); p.px(19, ty + 1, C.cream); p.px(31, ty + 1, C.cream);
    p.rect(22, ty - 1, 7, 2, C.skin[1]); // Halsausschnitt
    // Brust-Logo + Tasche
    p.rect(28, ty + 4, 3, 2, C.cream); p.px(29, ty + 4, C.rust);
    p.rect(19, ty + 17, 4, 1, C.jk[0]); p.rect(28, ty + 17, 4, 1, C.jk[0]);
    // Saum (gerippt, rost)
    p.rect(16, ty + 20, 18, 3, C.rust); p.rect(16, ty + 22, 18, 1, C.rustD);
    for (x = 17; x < 33; x += 2) p.px(x, ty + 21, C.rustD);
    // Arme
    function arm(x0, swing, side) {
      var top = ty + 1, len = 17;
      if (P.up) {
        // Arme nach oben-aussen
        for (var k = 0; k < 14; k++) {
          var ax = x0 + side * Math.round(k * 0.5) + (side > 0 ? 0 : 0), ay = top + 2 - k;
          p.rect(ax, ay, 5, 2, k % 2 ? C.jk[1] : C.jk[2]);
          p.px(ax + (side > 0 ? 3 : 1), ay, C.cream);
        }
        var hx = x0 + side * 7, hy = top - 14;
        ellipseLit(p, hx + 2, hy, 3, 3, C.skin);
        return;
      }
      boxLit(p, x0, top + (swing > 0 ? 1 : 0), 5, len + (swing > 0 ? 0 : swing * 0), C.jk);
      p.rect(x0 + (side > 0 ? 1 : 3), top + 2 + (swing > 0 ? 1 : 0), 1, len - 4, C.cream); // Ärmelstreifen
      p.rect(x0 + (side > 0 ? 2 : 2), top + 2 + (swing > 0 ? 1 : 0), 1, len - 4, C.rust);
      var cy = top + len - 2 + (swing > 0 ? 1 : 0);
      p.rect(x0, cy, 5, 2, C.jk[0]);                                                   // Bündchen
      ellipseLit(p, x0 + 2, cy + 4 + (swing < 0 ? -1 : 0), 2.4, 2.8, C.skin);                          // Hand
    }
    var x;
    arm(11, P.la, -1); arm(34, P.ra, 1);
    p.px(15, ty + 1, C.jk[2]);
    // Hals + Kopf
    p.rect(22, ty - 3, 6, 4, C.skin[1]); p.rect(22, ty - 1, 6, 1, C.skin[0]);
    var hy = by;
    ellipseLit(p, 25, 13 + hy, 15, 12.5, C.hair, 0.9);              // Haar (Volumen)
    ellipseLit(p, 25, 17 + hy, 12.3, 10.4, C.skin);                // Gesicht
    p.rect(12, 16 + hy, 1, 4, C.skin[1]); p.rect(37, 16 + hy, 1, 4, C.skin[0]);           // Ohren
    p.px(12, 17 + hy, C.skin[0]); p.px(37, 17 + hy, C.skin[0]);
    // Gesicht: Kinn-Schatten
    for (x = 17; x < 34; x++) p.px(x, 26 + hy, p.get(x, 26 + hy) ? C.skin[0] : undefined);
    // Haar-Pony (Seitenscheitel links) + Strähnen
    var mask = [];
    for (x = 11; x <= 39; x++) {
      var fb = x < 18 ? 12 + (18 - x) * 0.45 : 10 + Math.min(4, (x - 18) * 0.27) + ((x * 5) % 4 === 0 ? 1 : 0);
      if (x > 34) fb = 12 + (x - 34) * 1.1;
      for (var yy = 1; yy <= fb; yy++) {
        var dx = (x - 25) / 14.6, dy = (yy - 13) / 12.3;
        if (dx * dx + dy * dy <= 1.02) mask.push([x, yy + hy]);
      }
    }
    // Tolle (oben mehr Volumen)
    for (x = 15; x < 33; x++) for (yy = 0; yy < 3; yy++) { var tt = (x - 24) / 9; if (yy >= 1 + tt * tt * 2.2) mask.push([x, yy + hy]); }
    strandHair(p, mask, C.hair.slice(0, 4), 1);
    // Glanzlichter (Halo-Band)
    for (x = 16; x < 32; x++) { var gy = 5 + Math.round(Math.abs(x - 23) * 0.35); p.px(x, gy + hy, C.hair[4]); if (x % 3 === 0) p.px(x, gy + 1 + hy, C.hair[3]); }
    // Seitenhaar
    p.rect(11, 12 + hy, 3, 8, C.hair[1]); p.rect(11, 12 + hy, 1, 8, C.hair[2]); p.rect(36, 12 + hy, 3, 7, C.hair[0]);
    // Augenbrauen
    p.rect(18, 13 + hy, 4, 1, C.hair[1]); p.rect(29, 13 + hy, 4, 1, C.hair[1]); p.px(21, 14 + hy, C.hair[1]); p.px(29, 14 + hy, C.hair[1]);
    // Augen (gross, dunkel, Glanzpunkte)
    [[19, 'l'], [29, 'r']].forEach(function (e) {
      var ex = e[0], ey = 15 + hy;
      p.rect(ex, ey, 3, 5, '#2a1810'); p.rect(ex, ey + 4, 3, 1, '#5a3a2a');
      p.px(ex, ey, '#ffffff'); p.px(ex + 1, ey + 1, '#ffffff' ); p.px(ex + 2, ey + 3, '#8c6a52');
      p.px(ex - 1, ey - 1 + 1, C.skin[0]);
    });
    // Nase, Mund (Lächeln), Wangen
    p.px(25, 20 + hy, C.skin[0]); p.px(26, 21 + hy, C.skin[0]);
    p.rect(22, 23 + hy, 6, 1, '#8c4650'); p.px(21, 22 + hy, '#8c4650'); p.px(28, 22 + hy, '#8c4650');
    p.rect(23, 24 + hy, 4, 1, '#c26a6a'); p.px(24, 23 + hy, '#f6efe6'); p.px(25, 23 + hy, '#f6efe6'); p.px(26, 23 + hy, '#f6efe6');
    p.rect(15, 21 + hy, 3, 1, '#f1948a'); p.rect(32, 21 + hy, 3, 1, '#f1948a');
    p.outline(OUT);
    return p.canvas();
  }

  // ---- Jenny ------------------------------------------------------------
  var J = {
    hair: ['#9a7326', '#c79a3a', '#e8c25e', '#f6dd88', '#fff5c4'],
    skin: ['#d89572', '#eeb08c', '#fbcfae', '#ffe6d2'],
    blk: ['#0c0b10', '#1b1a22', '#2c2a36', '#4a475a'],
    gold: '#f0c24a', goldD: '#b98a22',
    shoe: ['#9aa1ae', '#d8dce4', '#ffffff'], grey: '#7d8492', greyD: '#565c6a', sole: '#e9ebf0', soleD: '#aeb3c0', teal: '#8fb8c8'
  };
  function paintJenny(f) {
    var P = pose(f), p = new X.Pix(CW, CHH), by = P.bodyDy, C = J, x, y;
    // Haar hinten (lang, leicht gewellt)
    var hy = by;
    ellipseLit(p, 25, 13 + hy, 14.4, 12.2, C.hair, 0.8);
    for (y = 13; y < 46; y++) {
      var wob = Math.round(Math.sin(y * 0.28) * 0.8), half = y < 24 ? 13.3 : Math.max(7.5, 13.3 - (y - 24) * 0.3);
      for (x = Math.round(25 - half) + wob; x <= Math.round(25 + half) + wob; x++) {
        var l = 0.5 + (x - 25) / 40 * -0.5 + (y - 13) / 70 * -0.35 + (((x + Math.floor(y / 2)) % 6 === 0) ? 0.14 : 0);
        p.px(x, y + hy, C.hair[CG.clamp(Math.round(l * 4), 0, 4)]);
      }
    }
    for (x = 16; x < 35; x++) { var ey = 43 + Math.round(Math.sin(x * 0.9) * 1.6 + 1); p.px(x, ey + hy, C.hair[0]); }
    // Beine (schwarze Leggings)
    function leg(x0, lg, side) {
      var fy = 60 - lg.lift, top = 46 + by, xx = x0 + lg.dx;
      boxLit(p, xx, top, 7, fy - top + 1, [C.blk[0], C.blk[1], C.blk[3]]);
      p.px(xx + 1, top + 4, C.blk[3]); p.px(xx + 1, top + 5, C.blk[3]); p.px(xx + 1, top + 9, C.blk[3]);
      // dicke weisse Socken-Kante
      p.rect(xx, fy - 1, 7, 2, '#f1f2f6');
      shoe(p, xx - 2 + (side < 0 ? -1 : 1), fy, side, C.shoe[2], C.grey, C.teal, C.sole, C.soleD, C.shoe[0], C.shoe[1]);
      // NB-530: graues "N"-Logo, silberne Fersenkappe
      var nx = xx - 2 + (side < 0 ? -1 : 1);
      var base = side < 0 ? nx + 4 : nx + 5;
      p.px(base, fy + 2, C.greyD); p.px(base, fy + 3, C.greyD); p.px(base + 1, fy + 2, C.greyD); p.px(base + 2, fy + 2, C.greyD); p.px(base + 2, fy + 3, C.greyD);
      p.rect(side < 0 ? nx + 8 : nx, fy + 1, 3, 3, C.shoe[0]);
    }
    leg(18, P.ll, -1); leg(25, P.rl, 1);
    // Oberteil (schwarzer Strick-Pulli, leicht oversized)
    var ty = 27 + by;
    boxLit(p, 17, ty + 1, 16, 19, [C.blk[0], C.blk[1], C.blk[2]]);
    p.rect(18, ty, 14, 2, C.blk[2]);
    for (y = ty + 3; y < ty + 17; y += 3) { p.rect(19, y, 3, 1, C.blk[3]); }                 // Strickfalten/Licht
    p.rect(17, ty + 18, 16, 2, C.blk[0]); for (x = 18; x < 33; x += 2) p.px(x, ty + 19, C.blk[2]); // Saumrippe
    p.rect(22, ty - 1, 6, 3, C.skin[1]); p.rect(23, ty + 2, 4, 1, C.skin[1]); p.px(24, ty + 3, C.skin[1]); // Ausschnitt
    p.px(24, ty + 2, C.gold); p.px(25, ty + 3, C.gold); p.px(26, ty + 2, C.gold); p.px(25, ty + 4, C.goldD); // Kette + Anhänger
    p.rect(26, ty + 12, 4, 1, C.blk[3]);
    // Arme
    function arm(x0, swing, side) {
      var top = ty + 1, len = 16;
      if (P.up) {
        for (var k = 0; k < 14; k++) { var ax = x0 + side * Math.round(k * 0.5), ay = top + 2 - k; p.rect(ax, ay, 4, 2, k % 2 ? C.blk[1] : C.blk[2]); }
        ellipseLit(p, x0 + side * 7 + 2, top - 14, 2.8, 2.8, C.skin); return;
      }
      boxLit(p, x0, top + (swing > 0 ? 1 : 0), 4, len, [C.blk[0], C.blk[1], C.blk[3]]);
      var cy = top + len - 1 + (swing > 0 ? 1 : 0);
      p.rect(x0, cy, 4, 2, C.blk[0]);
      ellipseLit(p, x0 + 1.5, cy + 4, 2.2, 2.6, C.skin);
    }
    arm(12, P.la, -1); arm(34, P.ra, 1);
    // Hals + Gesicht
    p.rect(22, ty - 3, 6, 4, C.skin[1]); p.rect(22, ty - 1, 6, 1, C.skin[0]);
    ellipseLit(p, 25, 17 + hy, 11.8, 10.2, C.skin);
    p.rect(12, 16 + hy, 1, 3, C.skin[1]); p.rect(37, 16 + hy, 1, 3, C.skin[0]);
    p.px(12, 20 + hy, C.gold); p.px(37, 20 + hy, C.gold); p.px(37, 21 + hy, C.goldD); p.px(12, 21 + hy, C.goldD); // kleine Ohrringe
    for (x = 17; x < 34; x++) p.px(x, 26 + hy, p.get(x, 26 + hy) ? C.skin[0] : undefined);
    // Pony: Mittelscheitel, seitlich gestrichen + Strähnen
    var mask = [];
    for (x = 11; x <= 39; x++) {
      var d = Math.abs(x - 25), fb = 8 + Math.min(7, d * 0.55) + ((x * 3) % 5 === 0 ? 1 : 0);
      if (d > 11) fb = 12 + (d - 11) * 1.2;
      for (var yy = 1; yy <= fb; yy++) { var dx = (x - 25) / 14.5, dy = (yy - 13) / 12.4; if (dx * dx + dy * dy <= 1.03) mask.push([x, yy + hy]); }
    }
    strandHair(p, mask, C.hair.slice(0, 4), 2);
    // Glanzlichter: leuchtendes Halo-Band + Strähnenglanz
    for (x = 14; x < 37; x++) { var gy = 5 + Math.round(Math.abs(x - 25) * 0.32); p.px(x, gy + hy, C.hair[4]); p.px(x, gy + 1 + hy, C.hair[3]); }
    for (y = 17; y < 33; y += 4) { p.px(12, y + hy, C.hair[4]); p.px(12, y + hy + 1, C.hair[3]); }
    // Seitensträhnen vor den Schultern
    for (y = 14; y < 33; y++) { var wb = 0, tp = y < 24 ? 3 : 2; p.rect(11 + wb, y + hy, tp, 1, C.hair[2 + (y % 6 < 3 ? 0 : -1)]); p.px(11 + wb, y + hy, C.hair[3]); p.rect(37 + wb, y + hy, tp, 1, C.hair[1 + (y % 6 < 3 ? 1 : 0)]); }
    p.px(13, 14 + hy, C.hair[2]); p.px(36, 14 + hy, C.hair[1]);
    // Brauen, Augen (mit Wimpern), Mund
    p.rect(18, 13 + hy, 4, 1, C.hair[0]); p.rect(29, 13 + hy, 4, 1, C.hair[0]); p.px(18, 14 + hy, C.hair[0]);
    [19, 29].forEach(function (ex, i) {
      var ey = 15 + hy;
      p.rect(ex, ey, 3, 5, '#2a1a22'); p.rect(ex, ey + 4, 3, 1, '#6a4a5a');
      p.px(ex, ey, '#ffffff'); p.px(ex + 1, ey + 1, '#ffffff'); p.px(ex + 2, ey + 3, '#8aa8c8');
      p.px(ex - 1, ey, '#2a1a22'); p.px(ex + 3, ey, '#2a1a22'); // Wimpern
      p.px(ex - 1, ey - 1, '#2a1a22');
    });
    p.px(25, 20 + hy, C.skin[0]);
    p.rect(23, 23 + hy, 4, 1, '#c25a6e'); p.px(22, 22 + hy, '#c25a6e'); p.px(27, 22 + hy, '#c25a6e'); p.rect(24, 24 + hy, 2, 1, '#e08a98');
    p.rect(15, 21 + hy, 3, 1, '#f8a09c'); p.rect(32, 21 + hy, 3, 1, '#f8a09c');
    p.outline(OUT);
    return p.canvas();
  }

  // ---- Platzwart: aelterer Herr, gruene Ranger-Jacke, Hut, grauer Schnurrbart ----
  var W = {
    skin: ['#b97b55', '#d19970', '#e3b48a', '#f1c9a2'], hair: ['#6b6f72', '#9aa0a3', '#c6cacb', '#eceeee'],
    jk: ['#1c3d22', '#2a5a30', '#3b7a42', '#5ea05e'], hat: ['#2c2a1a', '#4a4630', '#6a6444'], band: '#c8a03a',
    pants: ['#4a4128', '#6b5e3a', '#8a7a4e'], boot: ['#2a1a10', '#4a2e1a', '#6e4628'], strap: '#d8c070'
  };
  function paintWart(f) {
    var P = pose(f), p = new X.Pix(CW, CHH), by = P.bodyDy, C = W, x, y, hy = by;
    function leg(x0, lg, side) {
      var fy = 60 - lg.lift, top = 47 + by, xx = x0 + lg.dx;
      boxLit(p, xx, top, 8, fy - top + 1, C.pants);
      p.rect(xx + 2, top + 6, 4, 1, C.pants[0]);
      // Wanderstiefel
      for (var yy = 0; yy < 6; yy++) for (var k = 0; k < 11; k++) {
        var ex = side < 0 ? k : 10 - k; if (yy < 2 && ex < 2) continue;
        p.px(xx - 2 + (side < 0 ? -1 : 1) + k, fy + yy, yy === 5 ? '#14100c' : (yy === 4 ? C.boot[0] : (k % 5 === 0 ? C.boot[2] : C.boot[1])));
      }
      p.rect(xx - 1, fy - 2, 10, 2, C.boot[1]); p.rect(xx - 1, fy - 2, 10, 1, C.boot[2]);
    }
    leg(16, P.ll, -1); leg(26, P.rl, 1);
    var ty = 27 + by;
    boxLit(p, 14, ty + 1, 22, 21, C.jk); p.rect(15, ty, 20, 2, C.jk[2]);
    p.rect(14, ty + 20, 22, 2, C.jk[0]);
    p.rect(25, ty + 2, 1, 19, '#c8d0b8'); for (y = ty + 3; y < ty + 20; y += 2) p.px(26, y, '#8a9478');
    // Warnstreifen + Brusttasche + Abzeichen
    p.rect(15, ty + 14, 20, 2, C.strap); p.rect(15, ty + 14, 20, 1, '#f0e0a0');
    p.rect(17, ty + 6, 6, 5, C.jk[0]); p.rect(17, ty + 6, 6, 1, C.jk[3]); p.rect(18, ty + 7, 4, 3, C.jk[1]);
    p.rect(29, ty + 6, 4, 4, C.band); p.rect(30, ty + 7, 2, 2, '#fff2b0'); p.px(29, ty + 6, '#fff2b0');
    p.rect(17, ty - 1, 16, 3, '#6a4a2c'); p.rect(17, ty - 1, 16, 1, '#8a6440'); p.rect(22, ty - 1, 6, 2, C.skin[1]);
    function arm(x0, swing, side) {
      var top = ty + 1, len = 17;
      if (P.up) { for (var k = 0; k < 14; k++) p.rect(x0 + side * Math.round(k * 0.5), top + 2 - k, 5, 2, k % 2 ? C.jk[1] : C.jk[2]); ellipseLit(p, x0 + side * 7 + 2, top - 14, 3, 3, C.skin); return; }
      boxLit(p, x0, top + (swing > 0 ? 1 : 0), 6, len, C.jk);
      var cy = top + len - 2 + (swing > 0 ? 1 : 0);
      p.rect(x0, cy, 6, 2, C.jk[0]); p.rect(x0, ty + 8, 6, 1, C.strap);
      ellipseLit(p, x0 + 2.5, cy + 4, 2.8, 2.8, C.skin);
    }
    arm(8, P.la, -1); arm(36, P.ra, 1);
    p.rect(22, ty - 3, 6, 4, C.skin[0]);
    // Kopf: etwas laenglicher, Falten, buschige graue Brauen, grosser grauer Schnurrbart
    ellipseLit(p, 25, 18 + hy, 12, 10, C.skin);
    p.rect(12, 17 + hy, 1, 4, C.skin[1]); p.rect(37, 17 + hy, 1, 4, C.skin[0]);
    p.rect(16, 24 + hy, 18, 1, undefined);
    // Brauen buschig, grau
    p.rect(17, 13 + hy, 5, 2, C.hair[2]); p.rect(28, 13 + hy, 5, 2, C.hair[2]); p.px(17, 15 + hy, C.hair[1]); p.px(32, 15 + hy, C.hair[1]);
    // kleine Augen
    [19, 29].forEach(function (ex) { p.rect(ex, 16 + hy, 2, 3, '#2a1c14'); p.px(ex, 16 + hy, '#ffffff'); p.px(ex - 1, 19 + hy, C.skin[0]); p.px(ex + 2, 19 + hy, C.skin[0]); });
    // Nase markant
    p.rect(24, 18 + hy, 3, 4, C.skin[2]); p.rect(26, 20 + hy, 1, 2, C.skin[0]); p.rect(24, 22 + hy, 3, 1, C.skin[0]);
    // Schnurrbart: grau, kompakt, haengende Enden (KEIN Vollbart, Kinn bleibt frei)
    for (x = 19; x <= 32; x++) {
      var d = Math.abs(x - 25.5), h = d < 5 ? 3 : 2;
      for (y = 0; y < h; y++) p.px(x, 21 + y + hy, (x + y) % 3 === 0 ? C.hair[1] : (y === 0 ? C.hair[3] : C.hair[2]));
    }
    p.px(19, 23 + hy, C.hair[1]); p.px(19, 24 + hy, C.hair[1]); p.px(32, 23 + hy, C.hair[1]); p.px(32, 24 + hy, C.hair[1]);
    p.px(25, 24 + hy, C.skin[0]);
    p.rect(23, 25 + hy, 5, 1, '#8a4a44'); p.rect(22, 26 + hy, 7, 1, C.skin[0]); // Mund unter dem Schnurrbart
    p.rect(14, 22 + hy, 2, 1, '#e08a7a'); p.rect(35, 22 + hy, 2, 1, '#e08a7a');
    // Falten
    p.px(16, 17 + hy, C.skin[0]); p.px(34, 17 + hy, C.skin[0]); p.px(18, 21 + hy, C.skin[0]); p.px(32, 21 + hy, C.skin[0]);
    // Hut: breite Krempe, dunkelgruen, Band + Feder/Abzeichen
    for (x = 6; x < 45; x++) { var dd = Math.abs(x - 25) / 19.5, ry = Math.round(Math.sqrt(Math.max(0, 1 - dd * dd)) * 3); for (y = 0; y <= ry; y++) p.px(x, 9 + hy + y - (x === 6 || x === 44 ? 0 : 0), y === 0 ? '#5c7a4a' : (y === ry ? '#1b2a18' : '#35502e')); }
    ellipseLit(p, 25, 5 + hy, 11.5, 7.5, ['#1b2a18', '#26401f', '#35502e', '#4a6e3e', '#6a9058'], 0.9);
    p.rect(14, 8 + hy, 22, 2, '#2a1a10'); p.rect(14, 8 + hy, 22, 1, '#6e4628');
    p.rect(30, 6 + hy, 3, 4, C.band); p.px(31, 7 + hy, '#fff2b0');
    p.rect(33, 1 + hy, 1, 7, '#c8d8c0'); p.rect(34, 2 + hy, 1, 5, '#9bb090'); // Feder
    p.outline(OUT);
    return p.canvas();
  }

  // ---- Vergroesserung: inhaltsbewusste Zeilen-/Spaltenverdopplung ------------------------------
  // Die 50x66-Vorlage wird auf 61x81 Art-Pixel (ca. 20x27 Welt-Einheiten = 1/6,7 der Szenenhoehe) gebracht, indem
  // gezielt Spalten/Zeilen verdoppelt werden, die zu ihren Nachbarn (fast) identisch sind. So bleiben Pixel
  // gleich gross und scharf (kein Verwischen), Outlines/Augen/Schuhe werden nicht zerrissen. Gleiche Auswahl fuer
  // alle Frames einer Figur => keine Wackler im Laufzyklus.
  var TARGET_W = 61, TARGET_H = 81, FRAMES = 5;
  function rawChar(name, f) { return name === 'jenny' ? paintJenny(f) : name === 'platzwart' ? paintWart(f) : paintBasti(f); }
  function pickDups(cost, usable, n, gap) {
    var order = [];
    for (var i = 0; i < cost.length; i++) if (usable[i]) order.push(i);
    order.sort(function (a, b) { return cost[a] - cost[b] || a - b; });
    var chosen = [];
    for (var gp = gap; gp >= 1 && chosen.length < n; gp--) {
      order.forEach(function (i) {
        if (chosen.length >= n || chosen.indexOf(i) >= 0) return;
        if (chosen.every(function (c) { return Math.abs(c - i) >= gp; })) chosen.push(i);
      });
    }
    return chosen.sort(function (a, b) { return a - b; });
  }
  var scaledCache = {};
  function scaledFrames(name) {
    if (scaledCache[name]) return scaledCache[name];
    var raws = [], datas = [];
    for (var f = 0; f < FRAMES; f++) { var c = rawChar(name, f); raws.push(c); datas.push(c.getContext('2d').getImageData(0, 0, c.width, c.height).data); }
    var w = raws[0].width, h = raws[0].height;
    function key(d, x, y) { var i = (y * w + x) * 4; return d[i + 3] ? (d[i] << 16 | d[i + 1] << 8 | d[i + 2]) : -1; }
    var colCost = [], colUse = [], rowCost = [], rowUse = [], x, y, k;
    for (x = 0; x < w; x++) {
      var cc = 0, used = false;
      for (k = 0; k < FRAMES; k++) for (y = 0; y < h; y++) {
        var v = key(datas[k], x, y); if (v >= 0) used = true;
        if (x > 0 && key(datas[k], x - 1, y) !== v) cc++;
        if (x < w - 1 && key(datas[k], x + 1, y) !== v) cc++;
      }
      colCost.push(cc); colUse.push(used && x > 1 && x < w - 2);
    }
    for (y = 0; y < h; y++) {
      var rc = 0, usedR = false;
      for (k = 0; k < FRAMES; k++) for (x = 0; x < w; x++) {
        var v2 = key(datas[k], x, y); if (v2 >= 0) usedR = true;
        if (y > 0 && key(datas[k], x, y - 1) !== v2) rc++;
        if (y < h - 1 && key(datas[k], x, y + 1) !== v2) rc++;
      }
      rowCost.push(rc); rowUse.push(usedR && y > 1 && y < h - 2);
    }
    var dc = pickDups(colCost, colUse, TARGET_W - w, 3), dr = pickDups(rowCost, rowUse, TARGET_H - h, 3);
    var xs = [], ys = [];
    for (x = 0; x < w; x++) { xs.push(x); if (dc.indexOf(x) >= 0) xs.push(x); }
    for (y = 0; y < h; y++) { ys.push(y); if (dr.indexOf(y) >= 0) ys.push(y); }
    var out = raws.map(function (c) {
      var o = S.canvas(xs.length, ys.length), ox = o.getContext('2d');
      ys.forEach(function (sy, ny) { xs.forEach(function (sx, nx) { ox.drawImage(c, sx, sy, 1, 1, nx, ny, 1, 1); }); });
      o._cx = xs.indexOf(CX); return o;
    });
    out.cx = xs.indexOf(CX);
    scaledCache[name] = out;
    return out;
  }
  S.CHAR = { w: TARGET_W, h: TARGET_H, cx: 30 };
  S.paintChar = function (name, f) { var fr = scaledFrames(name); S.CHAR.cx = fr.cx; return fr[f]; };
})(window.CG);
