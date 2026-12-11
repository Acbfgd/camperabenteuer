/* Hauptschleife, Eingabe, Szenenwechsel, Kapitel-Ablauf */
(function (CG) {
  'use strict';
  var canvas, ctx, last = 0;
  CG.scenes = CG.scenes || {};
  CG.scene = null; CG.paused = false; CG.overlayOpen = false;
  CG.t = 0;

  // ---- Eingabe ---------------------------------------------------------------
  var I = CG.input = { left: false, right: false, jump: false, jumpHit: false, leftHit: false, rightHit: false };
  function setKey(name, down) {
    if (down && !I[name]) I[name + 'Hit'] = true;
    I[name] = down;
  }
  var KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', Enter: 'jump' };
  window.addEventListener('keydown', function (e) {
    CG.sfx.unlock();
    if (e.code === 'Escape' || e.code === 'KeyP') { CG.togglePause(); e.preventDefault(); return; }
    if (CG.overlayOpen && (e.code === 'Enter' || e.code === 'Space')) { if (!e.repeat) CG.ui.pressPrimary(); e.preventDefault(); return; }
    var k = KEYMAP[e.code]; if (k) { setKey(k, true); e.preventDefault(); }
  });
  window.addEventListener('keyup', function (e) { var k = KEYMAP[e.code]; if (k) { setKey(k, false); e.preventDefault(); } });
  window.addEventListener('blur', function () { I.left = I.right = I.jump = false; });
  function bindBtn(id, name) {
    var b = document.getElementById(id);
    var down = function (e) { e.preventDefault(); CG.sfx.unlock(); setKey(name, true); b.classList.add('down'); if (b.setPointerCapture && e.pointerId != null) try { b.setPointerCapture(e.pointerId); } catch (x) {} };
    var up = function (e) { e.preventDefault(); setKey(name, false); b.classList.remove('down'); };
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  // ---- Szenen ----------------------------------------------------------------
  CG.go = function (name, params) {
    if (CG.scene && CG.scene.exit) CG.scene.exit();
    CG.ui.closeOverlay(); CG.ui.clearBubbles(); CG.paused = false;
    CG.sceneName = name;
    CG.scene = CG.scenes[name];
    I.jumpHit = I.leftHit = I.rightHit = false;
    if (CG.scene && CG.scene.enter) CG.scene.enter(params || {});
    CG.ui.updateWallet();
  };
  CG.togglePause = function () {
    if (!CG.scene || !CG.scene.pausable) return;
    if (CG.paused) { CG.paused = false; CG.ui.closeOverlay(); return; }
    CG.paused = true;
    CG.ui.overlay({
      kicker: 'PAUSE', title: 'Kurze Kaffeepause ☕',
      buttons: [
        { label: 'Zur Karte', onClick: function () { CG.go('map'); } },
        { label: 'Neu starten', onClick: function () { CG.startLevel(CG.cur.ch, CG.cur.li); } },
        { label: 'Weiter', primary: true, onClick: function () { CG.paused = false; CG.ui.closeOverlay(); } }
      ]
    });
  };

  // ---- Kapitel-Ablauf -----------------------------------------------------------
  CG.cur = { ch: null, li: 0 };
  CG.startChapter = function (ch) {
    if (!CG.chapterUnlockedCh(ch)) { CG.ui.toast(CG.isLockedPast(ch) ? (ch.lockedText || 'Bald spielbar') + ' 🔒' : 'Noch gesperrt 🔒'); return; }
    var p = CG.prog(ch.id);
    var li = 0;
    for (var i = 0; i < ch.levels.length; i++) { if (!ch.levels[i].bonus && p.done.indexOf(i) < 0) { li = i; break; } }
    CG.cur.ch = ch;
    CG.ui.overlay({
      cls: 'cine', kicker: 'KAPITEL ' + ('0' + ch.number).slice(-2) + ' · ' + (ch.date || ''),
      title: ch.title, sub: ch.subtitle,
      body: '<div class="facts"><div><span>ZIEL</span>' + (ch.place || '') + '</div><div><span>CREW</span>Basti & Jenny</div><div><span>FAHRZEUG</span>Carado CV541 Pro</div></div>',
      lines: ch.intro || [],
      buttons: [{ label: 'Zur Karte', onClick: function () { CG.ui.closeOverlay(); } },
        { label: p.completed ? 'Nochmal spielen' : (li > 0 ? 'Weiterspielen' : "Los geht's"), primary: true, onClick: function () { CG.startLevel(ch, p.completed ? 0 : li); } }]
    });
  };
  CG.startLevel = function (ch, li) {
    if (!CG.chapterUnlockedCh(ch) || !ch.levels[li] || !CG.levelUnlocked(ch, li)) return;
    CG.cur.ch = ch; CG.cur.li = li;
    var lv = ch.levels[li];
    CG.go(lv.type, { ch: ch, li: li, lv: lv });
  };
  // Level geschafft: Muenzen gutschreiben, naechstes Level / Finale
  CG.levelDone = function (coins, extra) {
    var ch = CG.cur.ch, li = CG.cur.li, p = CG.prog(ch.id);
    if (p.done.indexOf(li) < 0) p.done.push(li);
    CG.save.coins += coins; CG.persist(); CG.ui.updateWallet(); CG.ui.pulseWallet();
    CG.sfx.win();
    var lv = ch.levels[li];
    var nextLi = -1; for (var q = li + 1; q < ch.levels.length; q++) { if (!ch.levels[q].bonus) { nextLi = q; break; } }
    var lastLevel = nextLi < 0 && !lv.bonus;
    var nextIsFinale = nextLi >= 0 && ch.levels[nextLi].type === 'finale';
    var cn = lv.coinName || 'Münzen';
    CG.ui.renderTabs(ch, 'lv' + li);
    CG.ui.overlay({
      kicker: 'LEVEL ' + ('0' + (li + 1)).slice(-2) + ' GESCHAFFT', title: lv.doneTitle || 'Geschafft!',
      body: '<p>' + (lv.doneText || '') + '</p><div class="loot">+ ' + coins + ' ' + cn + (extra ? ' · ' + extra : '') + '</div>',
      buttons: [
        { label: 'Werkstatt', onClick: function () { CG.go('shop', { back: (lastLevel || nextLi < 0) ? null : { ch: ch, li: nextLi } }); } },
        lv.bonus ? { label: 'Zur Karte', primary: true, onClick: function () { CG.go('map'); } }
        : lastLevel ? { label: 'Zum Finale ✦', primary: true, onClick: function () { CG.go('finale', { ch: ch }); } }
          : { label: nextIsFinale ? 'Zum Finale ✦' : 'Nächstes Level →', primary: true, onClick: function () { CG.startLevel(ch, nextLi); } }
      ]
    });
  };
  CG.levelFail = function (reason) {
    var ch = CG.cur.ch, li = CG.cur.li;
    CG.ui.overlay({
      kicker: 'OH NEIN', title: reason || 'Keine Herzen mehr',
      body: '<p>Gesammelte Münzen dieses Levels sind weg. Kurz durchatmen, nochmal!</p>',
      buttons: [{ label: 'Zur Karte', onClick: function () { CG.go('map'); } }, { label: 'Nochmal', primary: true, onClick: function () { CG.startLevel(ch, li); } }]
    });
  };
  CG.chapterDone = function (ch) {
    var p = CG.prog(ch.id); var first = !p.completed;
    p.completed = true; CG.persist();
    var mem = (ch.memories || []).map(function (m, i) {
      var inner = m.src ? '<img src="' + m.src + '" alt="">' : '<div class="ph"><span>Foto ' + (i + 1) + '</span></div>';
      return '<figure class="polaroid" style="--r:' + ((i % 2 ? 1 : -1) * (1.5 + i * 0.7)) + 'deg">' + inner + '<figcaption>' + m.caption + '</figcaption></figure>';
    }).join('');
    CG.ui.overlay({
      cls: 'end', kicker: 'KAPITEL ' + ('0' + ch.number).slice(-2) + ' ABGESCHLOSSEN', title: (ch.ending && ch.ending.title) || ch.title,
      body: '<p>' + ((ch.ending && ch.ending.text) || '') + '</p><h3 class="mem-h">Erinnerungen</h3><div class="memories">' + mem + '</div>' +
        (first ? '<div class="loot">+ ' + (ch.ending && ch.ending.bonus || 0) + ' Bonus-Münzen</div>' : ''),
      buttons: [{ label: 'Werkstatt', onClick: function () { CG.go('shop'); } }, { label: 'Zur Karte', primary: true, onClick: function () { CG.go('map', { justDone: ch.id }); } }]
    });
    if (first && ch.ending && ch.ending.bonus) { CG.save.coins += ch.ending.bonus; CG.persist(); CG.ui.updateWallet(); }
  };

  // ---- Schleife ----------------------------------------------------------------
  function frame(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    CG.t += dt;
    CG.fitCanvas();
    if (CG.scene) {
      if (!CG.paused && !(CG.overlayOpen && CG.scene.pauseOnOverlay !== false)) CG.scene.update(dt);
      artCtx.setTransform(CG.ART, 0, 0, CG.ART, 0, 0); crisp(artCtx);
      CG.scene.draw(artCtx, dt);
      present();
    }
    I.jumpHit = I.leftHit = I.rightHit = false;
    if (CG.overlayOpen) CG.ui.clearBubblesSoft && CG.ui.clearBubblesSoft();
    CG.ui.flushBubbles();
    requestAnimationFrame(frame);
  }

  CG.canvasPoint = function (e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * CG.W, y: (e.clientY - r.top) / r.height * CG.H };
  };

  function crisp(c) {
    c.imageSmoothingEnabled = false;
    if (c.webkitImageSmoothingEnabled !== undefined) c.webkitImageSmoothingEnabled = false;
    if (c.mozImageSmoothingEnabled !== undefined) c.mozImageSmoothingEnabled = false;
  }
  // Pipeline: alle Szenen zeichnen in Weltkoordinaten (320x180) auf eine Offscreen-Art-Leinwand
  // mit 960x540 Art-Pixeln (CG.ART = 3). Diese wird dann pixelgenau auf das sichtbare Canvas
  // (CSS-Groesse x devicePixelRatio) kopiert: Vergroessern immer "nearest neighbour" = scharf,
  // nur beim Verkleinern (Handy) wird geglaettet, damit keine Details verschluckt werden.
  var art, artCtx;
  CG.fitCanvas = function () {
    if (!canvas) return;
    var stage = document.getElementById('stage');
    var dpr = window.devicePixelRatio || 1;
    var cssW = Math.max(1, stage.clientWidth), cssH = Math.max(1, stage.clientHeight);
    var bw = Math.round(cssW * dpr), bh = Math.round(cssH * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    canvas.style.width = '100%'; canvas.style.height = '100%';
  };
  function present() {
    var bw = canvas.width, bh = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var down = bw < art.width;
    ctx.imageSmoothingEnabled = down;
    if (down) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(art, 0, 0, bw, bh);
  }
  CG.boot = function () {
    canvas = document.getElementById('game'); ctx = canvas.getContext('2d', { alpha: false });
    art = document.createElement('canvas'); art.width = CG.W * CG.ART; art.height = CG.H * CG.ART;
    artCtx = art.getContext('2d', { alpha: false });
    CG.ctx = artCtx; CG.artCanvas = art;
    CG.fitCanvas();
    window.addEventListener('resize', CG.fitCanvas);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', CG.fitCanvas);
    CG.loadSave();
    CG.spr.init();
    CG.ui.init();
    bindBtn('bLeft', 'left'); bindBtn('bRight', 'right'); bindBtn('bJump', 'jump');
    canvas.addEventListener('pointerdown', function (e) { CG.sfx.unlock(); if (CG.scene && CG.scene.tap && !CG.overlayOpen) CG.scene.tap(CG.canvasPoint(e)); });
    if (!CG.chapters.length) console.warn('Keine Kapitel registriert');
    CG.go('map', { title: !CG.save.introSeen });
    requestAnimationFrame(function (ts) { last = ts; frame(ts); });
  };

  // Kapitel-Dateien laden (Manifest: chapters/manifest.js), dann starten
  function loadChapters(done) {
    var files = (CG.CHAPTER_FILES || []).slice();
    (function next() {
      if (!files.length) return done();
      var s = document.createElement('script');
      s.src = 'chapters/' + files.shift() + '?v=' + CG.VERSION;
      s.onload = next; s.onerror = function () { console.error('Kapitel konnte nicht geladen werden: ' + s.src); next(); };
      document.head.appendChild(s);
    })();
  }
  window.addEventListener('DOMContentLoaded', function () { loadChapters(CG.boot); });
})(window.CG);
