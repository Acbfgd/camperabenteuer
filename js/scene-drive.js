/* Szene: Fahr-Level (Seitenansicht, Camper ueber Serpentinen, Schnee & Eis) */
(function (CG) {
  'use strict';
  var D = CG.scenes.drive = { pausable: true };
  var S, lv, th, Hh, L;
  var CAMX = 112, BASEY = 128, WB = 29;   // WB = halber Achsabstand (Welt-Einheiten)

  function buildTerrain(road, length) {
    var arr = new Float32Array(length + 600), x = 0, h = 0;
    (road || []).forEach(function (seg) {
      var len = seg[0], rise = seg[1];
      for (var i = 0; i < len && x < arr.length; i++, x++) arr[x] = h + rise * CG.smooth(i / len);
      h += rise;
    });
    for (; x < arr.length; x++) arr[x] = h;
    return arr;
  }
  function H(wx) { var i = Math.floor(wx), f = wx - i; i = CG.clamp(i, 0, Hh.length - 2); return Hh[i] * (1 - f) + Hh[i + 1] * f; }
  function onIce(wx) { return (lv.ice || []).some(function (r) { return wx >= r[0] && wx <= r[1]; }); }

  var OBS = { rock: { w: 12, h: 6 }, drift: { w: 16, h: 5 }, ibex: { w: 10, h: 10 }, snowman: { w: 10, h: 15 } };

  D.enter = function (p) {
    lv = p.lv; L = lv.length || 2400; th = CG.env.theme(lv);
    Hh = buildTerrain(lv.road, L);
    S = {
      x: 40, v: 0, z: 0, vz: 0, hearts: CG.maxHearts(), invul: 0, coins: 0, done: false, doneT: 0, wheel: 0, shake: 0,
      coinList: CG.expandRows(lv.coins, 14).map(function (c) { return { x: c.x, h: c.h, taken: false }; }),
      obs: (lv.obstacles || []).map(function (o) { var d = OBS[o.type] || OBS.rock; return { x: o.x, x0: o.x, type: o.type, w: d.w, h: d.h, range: o.range || 0, hitT: 0 }; }),
      bubbles: (lv.bubbles || []).map(function (b) { return Object.assign({ shown: false }, b); }),
      cur: null, curT: 0, slip: 0, iceWarned: false
    };
    S.camH = H(S.x);
    CG.ui.setMode('play');
    CG.ui.setSceneName((lv.title || 'Fahrt').toUpperCase());
    CG.ui.setJumpLabel('Hüpfer ↑');
    CG.ui.setHint(lv.hint || '');
    CG.ui.renderTabs(p.ch, 'lv' + p.li);
  };

  D.debug = function () { return S; };
  function say(text, who, dur) { S.cur = { text: text, who: who }; S.curT = dur || 3.6; }

  D.update = function (dt) {
    var I = CG.input, chains = CG.hasUp('ketten');
    var slope = (H(S.x + 6) - H(S.x - 6)) / 12, ang = Math.atan(slope);
    var ice = onIce(S.x), grip = ice && !chains ? 0.28 : 1;
    if (ice && !chains && !S.iceWarned) { S.iceWarned = true; say(lv.iceText || 'Uiii, glatt hier! Mit Schneeketten wär das easy.', 'jenny', 3); }
    if (!S.done) {
      if (S.z <= 0) {
        var acc = 0;
        if (I.right) acc += 150 * grip;
        if (I.left) acc -= (S.v > 0 ? 220 : 90) * grip;
        acc -= 235 * Math.sin(ang);
        S.v += acc * dt;
        S.v -= S.v * (I.right || I.left ? 0.25 : 0.7) * dt;
        S.slip = ice && !chains && (I.right || I.left) ? 1 : 0;
        if (I.jumpHit) { S.vz = 150; S.z = 0.01; CG.sfx.hop(); }
      }
      S.v = CG.clamp(S.v, -70, 165);
    } else {
      S.v *= Math.pow(0.15, dt);
      S.doneT += dt;
      if (S.doneT > 1.4 && !S.reported) { S.reported = true; CG.levelDone(S.coins); }
    }
    S.x = Math.max(30, S.x + S.v * dt);
    if (S.x <= 30 && S.v < 0) S.v = 0;
    if (S.z > 0) { S.z += S.vz * dt; S.vz -= 430 * dt; if (S.z <= 0) { S.z = 0; S.vz = 0; S.shake = 0.12; } }
    S.wheel += (S.v * dt) / 6.1 + (S.slip ? dt * 18 : 0);
    S.camH += (H(S.x) - S.camH) * Math.min(1, dt * 5);
    S.invul = Math.max(0, S.invul - dt); S.shake = Math.max(0, S.shake - dt);

    // Hindernisse
    S.obs.forEach(function (o) {
      if (o.type === 'ibex') o.x = o.x0 + Math.sin(CG.t * 0.9 + o.x0) * (o.range || 18);
      if (S.invul > 0 || S.done) return;
      if (Math.abs(o.x - (S.x + 20)) < o.w / 2 + 26 && S.z < o.h - 1) {
        S.hearts--; S.invul = 1.6; S.v = -75; S.vz = 70; S.z = 0.01; S.shake = 0.35; CG.sfx.hit();
        say(o.type === 'ibex' ? (lv.ibexText || 'Sorry, Herr Steinbock!') : (lv.crashText || 'Autsch! Vorsichtig, das ist unser Zuhause!'), Math.random() < 0.5 ? 'jenny' : 'basti', 2.4);
        if (S.hearts <= 0) { S.done = true; S.reported = true; setTimeout(function () { CG.levelFail('Der Camper braucht eine Pause'); }, 500); }
      }
    });
    // Muenzen
    S.coinList.forEach(function (c) {
      if (c.taken) return;
      if (c.x - S.x > -34 && c.x - S.x < 42 && c.h >= S.z - 4 && c.h <= S.z + 30) { c.taken = true; S.coins++; CG.sfx.coin(); CG.ui.updateWallet(S.coins); }
    });
    // Sprechblasen aus den Kapiteldaten
    S.bubbles.forEach(function (b) { if (!b.shown && S.x >= b.x) { b.shown = true; say(b.text, b.who, b.dur || 4); } });
    if (S.curT > 0) { S.curT -= dt; if (S.curT <= 0) S.cur = null; }
    if (!S.done && S.x >= L) { S.done = true; say(lv.goalText || 'Angekommen!', 'jenny', 3); CG.sfx.horn(); }
  };

  function X3(n) { return CG.pix.h2(n, 0, 5); }
  function sy(wx) { return BASEY - (H(wx) - S.camH); }

  D.draw = function (ctx, dt) {
    var t = CG.t, camX = S.x - CAMX;
    var shx = S.shake > 0 ? CG.snap((Math.random() - 0.5) * 3) : 0, shy = S.shake > 0 ? CG.snap((Math.random() - 0.5) * 2) : 0;
    ctx.save(); ctx.translate(shx, shy);
    CG.env.sky(ctx, th, t);
    var vy = (S.camH) * 0.15;
    ctx.save(); ctx.translate(0, CG.snap(vy * 0.3));
    CG.env.mountains(ctx, camX, 0.06, 92, 62, th.far, th.farSnow, 3);
    ctx.restore();
    ctx.save(); ctx.translate(0, CG.snap(vy * 0.6));
    CG.env.mountains(ctx, camX, 0.18, 122, 50, th.mid, th.midSnow, 11);
    CG.env.forest(ctx, camX, 0.4, 132, th.tree, th.treeSnow, 13);
    ctx.restore();

    // Strasse + Gelaende: pro Art-Pixel-Spalte eine 1px-Scheibe aus vorberechneten Texturen
    var p = 1 / CG.ART, gt = CG.env.groundTex(th), rt = CG.env.roadTex(th), offA = Math.round(camX * CG.ART);
    for (var ax = -3; ax < 966; ax++) {
      var x = ax * p, wx = camX + x, y = CG.snap(sy(wx)), gx = ((ax + offA) % gt.width + gt.width) % gt.width, rx = ((ax + offA) % rt.width + rt.width) % rt.width;
      ctx.fillStyle = th.groundShade; ctx.fillRect(x, y + 5, p, 185 - y);
      ctx.drawImage(gt, gx, 0, 1, gt.height, x, y + 5.67, p, gt.height * p);
      ctx.fillStyle = th.dirt; ctx.fillRect(x, y + 5, p, 2 * p);
      ctx.drawImage(rt, rx, 0, 1, 16, x, y - p, p, 16 * p);
      var wq = Math.floor(wx * CG.ART);
      if (onIce(wx)) {
        ctx.globalAlpha = 0.55; ctx.fillStyle = '#bfe9ff'; ctx.fillRect(x, y - p, p, 4); ctx.globalAlpha = 1;
        if ((wq + Math.floor(t * 20)) % 41 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y - 2 * p, p, p); ctx.fillRect(x, y, p, p); }
      }
      if (th.snow) { // Schneewall am Strassenrand
        var bump = Math.floor(X3(wq) * 3) + (Math.floor(wx / 7) % 3 === 0 ? 1 : 0);
        ctx.fillStyle = '#f4f8ff'; ctx.fillRect(x, y - p * (bump + 1), p, p * (bump + 1));
        ctx.fillStyle = '#c9d9ee'; ctx.fillRect(x, y - p, p, p);
      }
      // Leitplanke
      var post = ((Math.floor(wx * CG.ART) % 66) + 66) % 66;
      if (post < 3) { ctx.fillStyle = post === 0 ? '#9aa1ac' : '#5e6573'; ctx.fillRect(x, y - 7, p, 6); }
      ctx.fillStyle = '#d0d5dc'; ctx.fillRect(x, y - 7, p, p); ctx.fillStyle = '#a3abb8'; ctx.fillRect(x, y - 7 + p, p, p); ctx.fillStyle = '#6a717e'; ctx.fillRect(x, y - 7 + 2 * p, p, p);
      if (th.snow && X3(wq + 999) > 0.35) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y - 7 - p, p, p); }
    }
    // Start- & Zielschild
    if (L - camX < 360) {
      var gx = L + 30 - camX, gy = sy(L + 30);
      CG.spr.flagSign(ctx, gx, gy, lv.goalSign || 'CAMPING', '#c2507c');
      CG.spr.pine(ctx, gx + 30, gy, 26, th.tree, th.treeSnow, 1); CG.spr.pine(ctx, gx + 46, gy, 34, th.tree, th.treeSnow, 2);
    }
    // Muenzen
    S.coinList.forEach(function (c) { if (!c.taken && c.x - camX > -10 && c.x - camX < 330) CG.spr.drawCoin(ctx, c.x - camX, sy(c.x) - 6 - c.h, t + c.x * 0.01); });
    // Hindernisse
    S.obs.forEach(function (o) {
      var ox = o.x - camX; if (ox < -20 || ox > 340) return;
      var oy = sy(o.x);
      if (o.type === 'rock') CG.spr.rock(ctx, ox, oy, th.snow);
      else if (o.type === 'drift') CG.spr.drift(ctx, ox, oy);
      else if (o.type === 'ibex') CG.spr.ibex(ctx, ox, oy, t, Math.cos(CG.t * 0.9 + o.x0) < 0);
      else if (o.type === 'snowman') CG.spr.snowman(ctx, ox, oy, t);
    });
    // Camper
    var slope = (H(S.x + WB) - H(S.x - WB)) / (2 * WB), camY = (sy(S.x + WB) + sy(S.x - WB)) / 2;
    var blink = S.invul > 0 && Math.floor(t * 12) % 2 === 0;
    if (!blink) CG.spr.drawCamper(ctx, CAMX, camY - S.z, { angle: -Math.atan(slope), wheelRot: S.wheel, t: t, bounce: (S.v > 30 && Math.floor(t * 10) % 2 === 0) ? 0 : 0 });
    if (S.slip) { ctx.fillStyle = '#ffffff'; for (var k = 0; k < 6; k++) ctx.fillRect(CG.snap(CAMX - 40 - Math.random() * 10), CG.snap(sy(S.x - 36) - 2 - Math.random() * 4), p * 2, p * 2); }
    // Abgase / Schneestaub
    if (Math.abs(S.v) > 40 && S.z === 0) { ctx.globalAlpha = 0.6; ctx.fillStyle = '#f4f8ff'; for (var k2 = 0; k2 < 3; k2++) ctx.fillRect(CG.snap(CAMX - 52 - Math.random() * 8), CG.snap(sy(S.x - 46) - 2 - Math.random() * 4), p * (1 + k2 % 2) * 2, p * (1 + k2 % 2) * 2); ctx.globalAlpha = 1; }
    CG.env.snow(ctx, dt, S.v * 0.5, th);
    ctx.restore();
    CG.env.hud(ctx, S.hearts, CG.maxHearts(), S.x / L, Math.round(Math.abs(S.v) * 0.6) + ' KM/H');
    if (S.cur) CG.ui.bubble('drive', CAMX + 6, sy(S.x) - S.z - 54, S.cur.text, S.cur.who);
  };
})(window.CG);
