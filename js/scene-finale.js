/* Szene: Kapitel-Finale (Geburtstags-Szene am Stellplatz) – Texte kommen aus der Kapitel-Datei.
   Jenny kommt mit Günther im Arm zurück, der Camper leuchtet mit Lichterkette, Basti wartet mit Kuchen & Geschenk. */
(function (CG) {
  'use strict';
  var F = CG.scenes.finale = { pausable: false, pauseOnOverlay: false };
  var S, ch, th, lvIdx = null, GROUND = 150;
  var CONF = ['#ff5a7a', '#ffd34d', '#5ad1ff', '#8cff7a', '#ef7fa6', '#ffffff', '#ff9a3d', '#b48cff'];
  F.enter = function (p) {
    ch = p.ch; lvIdx = p.li != null ? p.li : null;
    var fin = ch.finale;
    if (!fin) { CG.chapterDone(ch); return; }
    th = CG.env.theme({ theme: fin.theme || 'winterNacht' });
    S = { t: 0, jx: 30, line: -1, lineT: 0, parts: [], conf: [], hearts: [], ended: false, fw: 0, cheer: 0, hh: 0 };
    CG.ui.setMode('play');
    CG.ui.setSceneName((fin.title || 'Finale').toUpperCase());
    CG.ui.setJumpLabel('Weiter ↵');
    CG.ui.setHint(fin.hint || 'Tippe auf „Weiter“ für den nächsten Satz.');
    CG.ui.renderTabs(ch, 'lv' + (lvIdx != null ? lvIdx : ch.levels.length - 1));
  };
  function shower(n) { for (var i = 0; i < n; i++) S.conf.push({ x: Math.random() * 320, y: -Math.random() * 90, vx: (Math.random() - 0.5) * 16, vy: 20 + Math.random() * 30, c: CONF[i % CONF.length], ph: Math.random() * 6, w: 1 + (i % 2) }); }
  function hearts(x, y, n) { for (var i = 0; i < n; i++) S.hearts.push({ x: x + (Math.random() - 0.5) * 22, y: y - Math.random() * 6, vy: -12 - Math.random() * 14, life: 2 + Math.random(), ph: Math.random() * 6 }); }
  function nextLine() {
    var lines = ch.finale.lines || [];
    S.line++; S.lineT = 0;
    var L = lines[S.line];
    if (L) {
      if (L.act === 'confetti') { shower(150); CG.sfx.pop(); }
      if (L.act === 'hearts') { hearts(S.who === 'x' ? 0 : 150, GROUND - 26, 8); hearts(184, GROUND - 28, 6); CG.sfx.star(); }
      if (L.act === 'cheer') S.cheer = 3;
    }
    if (S.line >= lines.length && !S.ended) {
      S.ended = true; CG.sfx.win(); shower(120); hearts(160, GROUND - 20, 14);
      setTimeout(function () {
        var ec = ch.finale.endCard || {};
        CG.ui.overlay({ cls: 'cine', kicker: ec.kicker || 'FINALE', title: ec.title || ch.finale.bigText || 'Hurra!', body: (ec.photos && ec.photos.length ? '<div class="bd-photos">' + ec.photos.map(function (ph, i) { return '<figure class="polaroid bd-photo" style="--r:' + (i % 2 ? 2.2 : -2.2) + 'deg"><img src="' + ph.src + '" alt="' + (ph.caption || '') + '">' + (ph.caption ? '<figcaption>' + ph.caption + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>' : '') + '<p>' + (ec.text || ch.finale.outro || '') + '</p><div class="loot">❤️ ❤️ ❤️</div>',
          buttons: [{ label: 'Erinnerungen ansehen', primary: true, onClick: function () {
            if (lvIdx != null) { var pr = CG.prog(ch.id); if (pr.done.indexOf(lvIdx) < 0) pr.done.push(lvIdx); CG.persist(); }
            CG.chapterDone(ch);
          } }] });
      }, 3600);
    }
  }
  function burst(x, y) {
    for (var i = 0; i < 26; i++) { var a = Math.random() * 6.28, sp = 20 + Math.random() * 45; S.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1 + Math.random() * 0.6, c: CONF[i % CONF.length] }); }
    CG.sfx.pop();
  }
  F.update = function (dt) {
    if (!S) return;
    S.t += dt; S.lineT += dt; S.cheer = Math.max(0, S.cheer - dt);
    if (S.jx < 132) S.jx += 34 * dt;
    else if (S.line < 0) nextLine();
    var lines = ch.finale.lines || [];
    if (S.line >= 0 && !S.ended && (CG.input.jumpHit || S.lineT > (lines[S.line] && lines[S.line].dur || 4.4))) nextLine();
    if (S.line >= 2 || S.ended) { S.hh -= dt; if (S.hh <= 0) { S.hh = 1.6; hearts(S.line % 2 ? 132 : 184, GROUND - 26, 2); } }
    if (S.ended || S.line >= 1) { S.fw -= dt; if (S.fw <= 0) { S.fw = S.ended ? 0.35 : 1.8; burst(40 + Math.random() * 240, 20 + Math.random() * 50); } }
    S.parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; p.life -= dt; });
    S.parts = S.parts.filter(function (p) { return p.life > 0; });
    S.conf.forEach(function (c) { c.y += c.vy * dt; c.x += c.vx * dt + Math.sin(S.t * 3 + c.ph) * 0.2; });
    S.conf = S.conf.filter(function (c) { return c.y < 156; });
    S.hearts.forEach(function (h) { h.y += h.vy * dt; h.x += Math.sin(S.t * 2 + h.ph) * 0.2; h.life -= dt; });
    S.hearts = S.hearts.filter(function (h) { return h.life > 0; });
  };
  F.tap = function () { if (S && S.line >= 0 && !S.ended) nextLine(); };
  F.draw = function (ctx, dt) {
    if (!S) return;
    var t = CG.t;
    CG.env.sky(ctx, th, t);
    CG.env.mountains(ctx, 0, 0, 96, 60, th.far, th.farSnow, 5);
    CG.env.mountains(ctx, 0, 0, 120, 40, th.mid, th.midSnow, 17);
    CG.env.forest(ctx, 40, 1, 138, th.tree, th.treeSnow, 14);
    CG.env.campsite(ctx, 300, 1, 150, th);
    S.parts.forEach(function (p) { ctx.globalAlpha = Math.min(1, p.life); ctx.fillStyle = p.c; ctx.fillRect(CG.snap(p.x), CG.snap(p.y), 2 / CG.ART, 2 / CG.ART); });
    ctx.globalAlpha = 1;
    ctx.drawImage(CG.env.groundTex(th), 0, 0, 960, 90, 0, GROUND, 320, 30); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, GROUND - 1 / CG.ART, 320, 1 / CG.ART);
    CG.spr.sauna(ctx, 6, GROUND, t, true);
    CG.spr.drawCamper(ctx, 264, GROUND, { parked: true, t: t, glow: true, up: Object.assign({}, CG.save.upgrades, { licht: true }) });
    CG.spr.lantern(ctx, 112, GROUND, t); CG.spr.lantern(ctx, 206, GROUND, t);
    CG.spr.table(ctx, 158, GROUND);
    CG.spr.drawItem(ctx, 'cake', 158, GROUND - 11, t);
    CG.spr.drawItem(ctx, 'gift', 146, GROUND - 11, 0);
    var fl = 0.14 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23);
    CG.env.glow(ctx, 158, GROUND - 20, 18, '#ffd98a', fl); CG.env.glow(ctx, 158, GROUND - 22, 9, '#ffe9b0', 0.12);
    var walking = S.jx < 132;
    var jf = walking ? 1 + Math.floor(t * 8) % 2 : (S.cheer > 0 || S.ended ? 3 * (Math.floor(t * 4) % 2) : 0);
    CG.spr.drawChar(ctx, 'jenny', S.jx, GROUND, jf, false);
    // Günther im Arm (hüpft vor Freude mit)
    var gb = (S.ended || S.cheer > 0) ? Math.abs(Math.sin(t * 6)) * 1.6 : (walking ? Math.abs(Math.sin(t * 9)) * 0.5 : 0);
    CG.spr.drawGuenther(ctx, (S.ended || S.cheer > 0) ? 'cheer' : 'hang', S.jx + 6.5, GROUND - 3 - gb - (jf === 3 ? 2 : 0), false, t);
    CG.spr.drawChar(ctx, 'basti', 184, GROUND, S.ended ? 3 * (Math.floor(t * 4) % 2) : 0, true);
    // Konfetti + Herzen
    S.conf.forEach(function (c) { ctx.fillStyle = c.c; ctx.fillRect(CG.snap(c.x), CG.snap(c.y), c.w * 0.67 + 0.33, 1); });
    S.hearts.forEach(function (h) { ctx.globalAlpha = Math.min(1, h.life); CG.spr.draw(ctx, CG.spr.items.heart, h.x - 1.5, h.y, false, 1); });
    ctx.globalAlpha = 1;
    if (S.ended) {
      var s = ch.finale.bigText || 'HURRA!';
      CG.spr.text(ctx, s, 160.67, 46.67, '#1b1626', 'center', 4); CG.spr.text(ctx, s, 160, 46, Math.floor(t * 4) % 2 ? '#ffd34d' : '#ef7fa6', 'center', 4);
    }
    CG.env.snow(ctx, dt, 0, th);
    var lines = ch.finale.lines || [], L = lines[S.line];
    if (L && !S.ended) {
      var bx = L.who === 'jenny' ? S.jx : (L.who === 'guenther' ? S.jx + 8 : 184);
      CG.ui.bubble('fin', bx, GROUND - (L.who === 'guenther' ? 24 : 33), L.text, L.who);
    }
  };
})(window.CG);
