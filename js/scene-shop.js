/* Szene: Werkstatt – Upgrades kaufen, Camper-Vorschau */
(function (CG) {
  'use strict';
  var P = CG.scenes.shop = { pausable: false, pauseOnOverlay: false };
  var back = null, preview = null, th;
  P.enter = function (p) {
    back = p.back || null; preview = null;
    th = CG.env.theme({ theme: 'winterTag' });
    CG.ui.setMode('shop');
    CG.ui.setSceneName('WERKSTATT · CAMPER-AUSBAU');
    CG.ui.setHint('');
    CG.ui.renderTabs(CG.cur.ch || CG.selectedChapter(), 'shop');
    render();
  };
  function render() {
    var el = CG.ui.el.side;
    var h = '<div class="shop-head"><span>Aufrüsten mit gesammelten Münzen</span><button class="ov-btn primary" id="shopBack">' + (back ? 'Weiter zum nächsten Level →' : 'Zurück zur Karte') + '</button></div><div class="shop-grid">';
    CG.UPGRADES.forEach(function (u) {
      var own = CG.hasUp(u.id), afford = CG.save.coins >= u.cost;
      h += '<div class="up' + (own ? ' own' : '') + (preview === u.id ? ' sel' : '') + '" data-id="' + u.id + '">' +
        '<div class="up-top"><span class="up-ic">' + u.icon + '</span><b>' + u.name + '</b><span class="up-cost">' + (own ? 'eingebaut ✓' : '€ ' + u.cost) + '</span></div>' +
        '<p>' + u.desc + '</p>' +
        (own ? '' : '<button class="buy" data-id="' + u.id + '"' + (afford ? '' : ' disabled') + '>' + (afford ? 'Kaufen' : 'Zu wenig Münzen') + '</button>') + '</div>';
    });
    h += '</div>';
    el.innerHTML = h;
    document.getElementById('shopBack').onclick = function () { CG.sfx.click(); if (back) CG.startLevel(back.ch, back.li); else CG.go('map'); };
    Array.prototype.forEach.call(el.querySelectorAll('.up'), function (d) {
      d.onclick = function () { preview = d.dataset.id; CG.sfx.click(); render(); };
    });
    Array.prototype.forEach.call(el.querySelectorAll('.buy'), function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        var u = CG.UPGRADES.find(function (x) { return x.id === b.dataset.id; });
        if (!u || CG.save.coins < u.cost) return;
        CG.save.coins -= u.cost; CG.save.upgrades[u.id] = true; CG.persist();
        CG.sfx.buy(); CG.ui.updateWallet(); CG.ui.pulseWallet(); CG.ui.toast(u.name + ' eingebaut!');
        preview = u.id; render();
      };
    });
  }
  P.update = function () {};
  P.draw = function (ctx, dt) {
    var t = CG.t;
    CG.env.sky(ctx, th, t);
    CG.env.mountains(ctx, 0, 0, 96, 60, th.far, th.farSnow, 9);
    CG.env.forest(ctx, 0, 0, 132, th.tree, th.treeSnow, 16);
    ctx.drawImage(CG.env.groundTex(th), 0, 0, 960, 102, 0, 146, 320, 34); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 146 - 1 / CG.ART, 320, 1 / CG.ART);
    // Werkstatt-Rahmen
    ctx.fillStyle = 'rgba(27,22,38,0.35)'; ctx.fillRect(60, 147, 240, 4);
    var up = Object.assign({}, CG.save.upgrades);
    if (preview && !up[preview] && Math.floor(t * 2.5) % 2 === 0) up[preview] = true;
    ctx.save(); ctx.translate(188, 149); ctx.scale(2, 2);
    CG.spr.drawCamper(ctx, 0, 0, { up: up, t: t, glow: true });
    ctx.restore();
    CG.spr.drawChar(ctx, 'basti', 24, 149, 0, false);
    CG.spr.drawChar(ctx, 'jenny', 44, 149, Math.floor(t) % 4 === 0 ? 3 : 0, false);
    CG.env.hudPanel(ctx, 100, 5, 120, 27);
    CG.spr.text(ctx, 'CARADO CV541 PRO', 160, 8, '#3b2f28', 'center', 2);
    var owned = CG.UPGRADES.filter(function (u) { return CG.hasUp(u.id); }).length;
    CG.spr.text(ctx, 'AUSBAU ' + owned + '/' + CG.UPGRADES.length, 160, 16, '#2e7d74', 'center', 2);
    if (preview && !CG.hasUp(preview)) CG.spr.text(ctx, 'VORSCHAU', 160, 24, '#c2507c', 'center', 2);
    CG.env.snow(ctx, dt, 0, th);
  };
})(window.CG);
