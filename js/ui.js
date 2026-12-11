/* DOM-Huelle: Tabs, Geldboerse, Sprechblasen, Overlays */
(function (CG) {
  'use strict';
  var U = CG.ui = {};
  var $ = function (id) { return document.getElementById(id); };
  var bubblePool = {}, bubbleUsed = {};

  U.init = function () {
    U.el = {
      tabs: $('tabs'), scene: $('sceneName'), coins: $('coins'), hint: $('hint'), stage: $('stage'),
      bubbles: $('bubbles'), overlay: $('overlay'), controls: $('controls'), jump: $('bJump'), side: $('sidepanel'),
      sound: $('btnSound'), full: $('btnFull'), pause: $('btnPause')
    };
    U.updateSound();
    U.el.sound.onclick = function () { CG.save.sound = !CG.save.sound; CG.persist(); U.updateSound(); CG.sfx.unlock(); CG.sfx.click(); };
    U.el.full.onclick = function () {
      var app = $('app');
      if (document.fullscreenElement) document.exitFullscreen();
      else if (app.requestFullscreen) app.requestFullscreen().catch(function () {});
      else if (app.webkitRequestFullscreen) app.webkitRequestFullscreen();
    };
    U.el.pause.onclick = function () { CG.togglePause(); };
    $('lnkShop').onclick = function (e) { e.preventDefault(); CG.go('shop'); };
    $('lnkMap').onclick = function (e) { e.preventDefault(); CG.go('map'); };
    $('lnkReset').onclick = function (e) {
      e.preventDefault();
      U.overlay({
        kicker: 'SPIELSTAND', title: 'Alles zurücksetzen?',
        body: '<p>Münzen, Upgrades und Fortschritt werden gelöscht.</p>',
        buttons: [{ label: 'Abbrechen', onClick: U.closeOverlay }, { label: 'Zurücksetzen', primary: true, onClick: function () { CG.resetSave(); U.closeOverlay(); CG.go('map'); U.updateWallet(); } }]
      });
    };
  };
  U.updateSound = function () { U.el.sound.textContent = CG.save.sound ? 'Ton an' : 'Ton aus'; U.el.sound.classList.toggle('off', !CG.save.sound); };
  U.setSceneName = function (s) { U.el.scene.textContent = s; };
  U.setHint = function (s) { U.el.hint.innerHTML = s || ''; };
  U.setJumpLabel = function (s) { U.el.jump.innerHTML = s; };
  U.setMode = function (mode) { // 'play' | 'map' | 'shop'
    document.body.dataset.mode = mode;
    U.el.side.innerHTML = '';
    U.el.side.hidden = mode !== 'shop';
  };
  U.updateWallet = function (extra) {
    var v = CG.save.coins + (extra || 0);
    U.el.coins.textContent = '€ ' + v;
  };
  U.pulseWallet = function () { var w = U.el.coins.parentNode; w.classList.remove('pulse'); void w.offsetWidth; w.classList.add('pulse'); };

  // Tabs: Karte | Levels des aktuellen Kapitels | Werkstatt
  U.renderTabs = function (ch, activeKey) {
    var html = '';
    function tab(key, num, label, locked, done) {
      return '<button class="tab' + (key === activeKey ? ' active' : '') + (locked ? ' locked' : '') + (done ? ' done' : '') +
        '" data-key="' + key + '"' + (locked ? ' disabled' : '') + '><span class="num">' + num + '</span><span class="lbl">' + label + '</span></button>';
    }
    html += tab('map', '00', 'Karte', false, false);
    if (ch) {
      var p = CG.prog(ch.id);
      ch.levels.forEach(function (lv, i) {
        var n = ('0' + (i + 1)).slice(-2);
        html += tab('lv' + i, n, lv.tab || lv.title, !CG.levelUnlocked(ch, i), p.done.indexOf(i) >= 0);
      });
    }
    html += tab('shop', '⚙', 'Werkstatt', false, false);
    U.el.tabs.innerHTML = html;
    Array.prototype.forEach.call(U.el.tabs.querySelectorAll('.tab'), function (b) {
      b.onclick = function () {
        CG.sfx.unlock(); CG.sfx.click();
        var k = b.dataset.key;
        if (k === 'map') CG.go('map');
        else if (k === 'shop') CG.go('shop');
        else CG.startLevel(ch, parseInt(k.slice(2), 10));
      };
    });
  };

  // ---- Sprechblasen (DOM, damit der Text scharf bleibt) ----------------------
  var NAMES = { basti: 'Basti', jenny: 'Jenny', guenther: 'Günther' };
  U.bubble = function (key, sx, sy, text, who, name) {
    var b = bubblePool[key];
    if (!b) {
      b = document.createElement('div'); b.className = 'bubble';
      b.innerHTML = '<span class="who"></span><span class="txt"></span>';
      U.el.bubbles.appendChild(b); bubblePool[key] = b;
    }
    b.className = 'bubble ' + (who || 'npc');
    b.querySelector('.who').textContent = name || NAMES[who] || '';
    if (b._t !== text) { b.querySelector('.txt').textContent = text; b._t = text; }
    var sw = U.el.bubbles.clientWidth || 960, py = CG.clamp(sy / CG.H * 100, 12, 100);
    b.style.display = 'block';
    var bw = b.offsetWidth || 200, ax = sx / CG.W * sw, left = CG.clamp(ax, bw / 2 + 6, sw - bw / 2 - 6);
    b.style.left = left + 'px'; b.style.top = py + '%';
    b.style.setProperty('--tail', CG.clamp(bw / 2 + (ax - left), 16, bw - 16) + 'px');
    bubbleUsed[key] = true;
  };
  // Karten-Beschriftungen (DOM, scharf auf jedem Display); Position in Weltkoordinaten
  var labelPool = {}, labelUsed = {};
  U.label = function (key, sx, sy, text, cls) {
    var l = labelPool[key];
    if (!l) { l = document.createElement('div'); U.el.bubbles.appendChild(l); labelPool[key] = l; }
    if (l._c !== cls) { l.className = cls || 'maplabel'; l._c = cls; }
    if (l._t !== text) { l.textContent = text; l._t = text; }
    l.style.left = (sx / CG.W * 100) + '%'; l.style.top = (sy / CG.H * 100) + '%';
    l.style.display = 'block';
    labelUsed[key] = true;
  };
  U.flushBubbles = function () {
    Object.keys(bubblePool).forEach(function (k) { if (!bubbleUsed[k]) bubblePool[k].style.display = 'none'; });
    Object.keys(labelPool).forEach(function (k) { if (!labelUsed[k]) labelPool[k].style.display = 'none'; });
    bubbleUsed = {}; labelUsed = {};
  };
  U.clearBubbles = function () {
    Object.keys(bubblePool).forEach(function (k) { bubblePool[k].remove(); }); bubblePool = {}; bubbleUsed = {};
    Object.keys(labelPool).forEach(function (k) { labelPool[k].remove(); }); labelPool = {}; labelUsed = {};
  };

  // ---- Overlays ---------------------------------------------------------------
  U.overlay = function (o) {
    var el = U.el.overlay;
    var h = '<div class="ov-card ' + (o.cls || '') + '">';
    if (o.kicker) h += '<div class="ov-kicker">' + o.kicker + '</div>';
    if (o.title) h += '<h2 class="ov-title">' + o.title + '</h2>';
    if (o.sub) h += '<div class="ov-sub">' + o.sub + '</div>';
    if (o.body) h += '<div class="ov-body">' + o.body + '</div>';
    if (o.lines) {
      h += '<div class="ov-lines">';
      o.lines.forEach(function (l, i) {
        h += '<div class="line ' + (l.who || 'sys') + '" style="animation-delay:' + (0.25 + i * 0.45) + 's"><span class="who">' + (l.name || NAMES[l.who] || 'Bordcomputer') + '</span>' + l.text + '</div>';
      });
      h += '</div>';
    }
    h += '<div class="ov-btns">';
    (o.buttons || []).forEach(function (b, i) { h += '<button class="ov-btn' + (b.primary ? ' primary' : '') + '" data-i="' + i + '">' + b.label + '</button>'; });
    h += '</div></div>';
    el.innerHTML = h; el.hidden = false; el.className = 'show';
    Array.prototype.forEach.call(el.querySelectorAll('.ov-btn'), function (btn) {
      btn.onclick = function () { CG.sfx.unlock(); CG.sfx.click(); var b = o.buttons[+btn.dataset.i]; if (b.onClick) b.onClick(); };
    });
    var prim = el.querySelector('.ov-btn.primary'); U._primary = prim;
    CG.overlayOpen = true;
    U.hideBubblesTemp = true;
  };
  U.closeOverlay = function () { U.el.overlay.hidden = true; U.el.overlay.innerHTML = ''; U.el.overlay.className = ''; CG.overlayOpen = false; U._primary = null; };
  U.pressPrimary = function () { if (U._primary) U._primary.click(); };

  U.toast = function (msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    U.el.stage.appendChild(t); setTimeout(function () { t.remove(); }, 2200);
  };
})(window.CG);
