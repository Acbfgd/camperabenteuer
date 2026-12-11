/* Szene: Lauf-Level (Side-Scroller, Basti steuert, Jenny folgt) */
(function (CG) {
  'use strict';
  var W = CG.scenes.walk = { pausable: true };
  var S, lv, th, GROUND = 150;
  var ITEM_NAMES = { wood: 'HOLZ', candle: 'KERZEN', cake: 'KUCHEN', gift: 'GESCHENK', towel: 'HANDTUCH' };

  function overGap(x) { return (lv.gaps || []).some(function (g) { return x > g[0] + 2 && x < g[1] - 2; }); }

  W.enter = function (p) {
    lv = p.lv; th = CG.env.theme(lv);
    var party = lv.party || ['basti', 'jenny'];
    S = {
      len: lv.length || 1200, px: lv.start || 40, py: GROUND, vx: 0, vy: 0, onGround: true, face: 1,
      lead: party[0], follow: party[1] || null, hist: [], hearts: CG.maxHearts(), invul: 0, coins: 0, done: false, doneT: 0,
      safeX: lv.start || 40, have: {}, cur: null, curT: 0, curWho: null, needT: 0, moving: false, fmove: false,
      cozy: !!lv.cozy, coyote: 0, jbuf: 0, usedDouble: false, seq: null, hasGuen: lv.guenther === 'carry', parts: [], rev: {}, dig: 0, tt: 0, introT: 0.6,
      items: (lv.items || []).map(function (i) { return Object.assign({ taken: false }, i); }),
      coinList: CG.expandRows(lv.coins, 10).map(function (c) { return { x: c.x, y: c.y != null ? c.y : c.h, taken: false }; }),
      stars: (lv.stars || []).map(function (s) { return { x: s.x, y: s.y, taken: false }; }),
      haz: (lv.hazards || []).map(function (h) { return { x: h.x, x0: h.x, range: h.range || 50, type: h.type || 'snowball', speed: h.speed || 1, top: h.top || 78, period: h.period || 3.6, ph: h.ph || 0, dir: 1, hy: 0, told: false }; }),
      bubbles: (lv.bubbles || []).map(function (b) { return Object.assign({ shown: false }, b); }),
      guen: lv.rescue ? { state: 'stuck', x: lv.rescue.perch.x, y: GROUND - lv.rescue.perch.y, t: 0, told: false } : null
    };
    S.totalCoins = S.coinList.length;
    S.fx = S.px - 14; S.fy = GROUND; S.starBonus = starBonus;
    CG.ui.setMode('play');
    CG.ui.setSceneName((lv.title || 'Unterwegs').toUpperCase());
    CG.ui.setJumpLabel('Springen ↑');
    S.seenGuen = !lv.hintBefore;
    CG.ui.setHint(lv.hintBefore || lv.hint || '');
    CG.ui.renderTabs(p.ch, 'lv' + p.li);
  };
  W.debug = function () { return S; };
  function say(text, who, dur) { S.cur = text; S.curWho = who; S.curT = dur || 3.6; }
  function needsLeft() {
    var need = (lv.goal && lv.goal.need) || {}, left = 0, parts = [];
    Object.keys(need).forEach(function (k) { var m = need[k] - (S.have[k] || 0); if (m > 0) { left += m; parts.push(m + ' ' + (ITEM_NAMES[k] || k)); } });
    return { left: left, text: parts.join(', ') };
  }
  function hurt(msg) {
    if (S.invul > 0) return;
    S.hearts--; S.invul = 1.5; CG.sfx.hit();
    if (msg) say(msg, S.follow && Math.random() < 0.6 ? S.follow : S.lead, 2.2);
    if (S.hearts <= 0 && !S.done) { S.done = true; S.failed = true; setTimeout(function () { CG.levelFail('Zu kalt, zu viele Stürze'); }, 400); }
  }

  // ---- Mini-Dialoge (Sequenzen) --------------------------------------------------
  function startSeq(lines, onEnd) { S.seq = { lines: lines || [], i: -1, t: 0, onEnd: onEnd }; nextSeq(); }
  function nextSeq() {
    var q = S.seq; if (!q) return;
    q.i++; q.t = 0;
    if (q.i >= q.lines.length) { var e = q.onEnd; S.seq = null; S.cur = null; S.curT = 0; if (e) e(); return; }
    var l = q.lines[q.i];
    if (l.act === 'attach') { S.hasGuen = true; S.guen && (S.guen.state = 'carried'); sparkle(S.px, S.py - 20, 14); CG.sfx.item(); CG.ui.setHint(lv.hintAfter || lv.hint || ''); }
    if (l.act === 'pop') { sparkle(S.px, S.py - 12, 10); }
    say(l.text, l.who, (l.dur || 3.6) + 1);
  }
  W.tap = function () { if (S && S.seq && S.seq.t > 0.35) nextSeq(); };
  function sparkle(x, y, n, cols) {
    cols = cols || ['#fff6c0', '#ffffff', '#ffd9a0', '#ffc2d6'];
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, sp = 10 + Math.random() * 30; S.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14, life: 0.5 + Math.random() * 0.6, c: cols[i % cols.length], g: 40 }); }
  }
  function puff(x, y, n) { for (var i = 0; i < n; i++) S.parts.push({ x: x + (Math.random() - 0.5) * 8, y: y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 30, life: 0.5 + Math.random() * 0.4, c: i % 2 ? '#ffffff' : '#d6e6f8', g: 60 }); }
  function finish(msg, who) {
    if (S.done) return;
    S.done = true; CG.sfx.item();
    if (msg) say(msg, who || S.lead, 3);
  }
  function cozyHit(msg, dir, push) {
    if (S.invul > 0) return;
    S.invul = 1.0; S.vx = dir * (push || 90); S.vy = -100; S.onGround = false; CG.sfx.hit();
    puff(S.px, S.py - 6, 6);
    if (msg) say(msg, S.lead, 2.6);
  }
  function inIce(x) { return (lv.ice || []).some(function (r) { return x >= r[0] && x <= r[1]; }); }
  W.inIce = inIce;
  function platTop(pl) { return GROUND - pl.y; }
  function platVisible(i, pl) { return !pl.hidden || S.rev[i]; }

  W.update = function (dt) {
    var I = CG.input;
    S.tt += dt;
    // Kapitel-Intro-Monolog
    if (lv.intro && !S.introDone) { S.introT -= dt; if (S.introT <= 0) { S.introDone = true; startSeq(lv.intro, null); } }
    var locked = !!S.seq;
    if (S.seq) { S.seq.t += dt; var l0 = S.seq.lines[S.seq.i]; if (I.jumpHit || S.seq.t > ((l0 && l0.dur) || 3.6)) { if (S.seq.t > 0.3) nextSeq(); I.jumpHit = false; } }
    if (S.done) {
      S.doneT += dt; S.vx = 0;
      if (!S.failed && S.doneT > (lv.doneDelay || 1.2) && !S.reported) { S.reported = true; CG.levelDone(S.coins + S.starBonus()); }
    } else if (locked) {
      S.vx *= Math.pow(0.001, dt);
    } else {
      var spd = CG.hasUp('rad') ? 95 : 72;
      var target = (I.right ? 1 : 0) - (I.left ? 1 : 0);
      var onIce = S.onGround && inIce(S.px);
      S.vx += (target * spd - S.vx) * Math.min(1, dt * (S.onGround ? (onIce ? 2.6 : 14) : 6));
      if (target) S.face = target;
      // Springen: Coyote-Time + Eingabe-Puffer (verzeihend), Günther-Schwung als Doppelsprung
      if (I.jumpHit) S.jbuf = 0.14;
      var rescue = lv.rescue, g = S.guen;
      if (g && g.state === 'buried' && S.onGround && Math.abs(S.px - rescue.pile.x) < 20 && S.jbuf > 0) {
        S.jbuf = 0; S.dig++; CG.sfx.coin(); puff(rescue.pile.x + (S.dig % 2 ? -6 : 6), GROUND - 4, 8); sparkle(rescue.pile.x, GROUND - 8, 5, ['#ffffff', '#d6e6f8']);
        if (S.dig >= 3) { g.state = 'free'; g.t = 0; }
        else say(S.dig === 1 ? 'Schippschipp … noch zweimal!' : 'Gleich hab ich dich!', 'jenny', 1.6);
      } else if (S.jbuf > 0 && (S.coyote > 0)) { S.vy = -218; S.onGround = false; S.coyote = 0; S.jbuf = 0; CG.sfx.jump(); S.usedDouble = false; }
      else if (I.jumpHit && !S.onGround && S.hasGuen && !S.usedDouble && S.coyote <= 0) {
        S.vy = -192; S.usedDouble = true; S.jbuf = 0; CG.sfx.star(); sparkle(S.px, S.py - 4, 12, ['#ffb060', '#ffd9a0', '#ffffff']);
        if (!S.toldDouble) { S.toldDouble = true; say('Uuh-uh! 🐒', 'guenther', 1.4); }
      }
    }
    S.jbuf = Math.max(0, S.jbuf - dt);
    S.coyote = S.onGround ? 0.12 : Math.max(0, S.coyote - dt);
    S.vy += 650 * dt;
    var wind = 0;
    (lv.wind || []).forEach(function (w) { if (S.px >= w.x0 && S.px <= w.x1) wind += w.dir * (w.f || 36); });
    var nx = CG.clamp(S.px + (S.vx + wind) * dt, 6, S.len - 6), ny = S.py + S.vy * dt;
    var landed = false;
    if (S.vy >= 0) {
      (lv.platforms || []).forEach(function (pl, i) {
        if (!platVisible(i, pl)) return;
        var top = GROUND - pl.y;
        if (nx >= pl.x - 3 && nx <= pl.x + pl.w + 3 && S.py <= top + 0.5 && ny >= top) { ny = top; landed = true; }
      });
      if (!landed && !overGap(nx) && S.py <= GROUND + 0.5 && ny >= GROUND) { ny = GROUND; landed = true; }
    }
    var wasAir = !S.onGround;
    S.onGround = landed; if (landed) { S.vy = 0; S.usedDouble = false; if (wasAir && S.vy === 0 && S.landFx !== S.tt) { /* leichtes Schnee-Puffchen */ puff(nx, ny, 2); } }
    S.moving = Math.abs(nx - S.px) > 0.05;
    S.px = nx; S.py = ny;
    if (S.onGround && S.py === GROUND && !overGap(S.px - 8) && !overGap(S.px + 8)) S.safeX = S.px;
    if (S.py > 200) { // in den Eisbach gefallen
      if (S.cozy) { say(lv.fallText || 'Brrr! Zum Glück gleich wieder am Ufer.', S.lead, 2.4); S.invul = 1; }
      else if (CG.hasUp('markise')) { say('Markise sei Dank: kurz aufgewärmt, weiter geht’s!', S.lead, 2.4); S.invul = 1; }
      else hurt(lv.fallText || 'Brrr, Eisbach! Schnell wieder raus.');
      S.px = S.safeX - 10 * S.face; S.py = GROUND; S.vy = 0; S.hist = [];
    }
    // Jenny folgt entlang Bastis Weg
    if (S.follow) {
      var last = S.hist[S.hist.length - 1];
      if (!last || Math.abs(last.x - S.px) + Math.abs(last.y - S.py) >= 1.5) S.hist.push({ x: S.px, y: S.py, f: S.face, g: S.onGround });
      if (S.hist.length > 60) S.hist.shift();
      var idx = S.hist.length - 1 - 13;
      var ox = S.fx;
      if (idx >= 0) { var h = S.hist[idx]; S.fx = h.x; S.fy = h.y; S.ff = h.f; S.fg = h.g; S.hist.splice(0, Math.max(0, idx - 1)); }
      S.fmove = Math.abs(S.fx - ox) > 0.05;
    }
    S.invul = Math.max(0, S.invul - dt);
    // Gefahren
    S.haz.forEach(function (hz) {
      if (hz.type === 'drop') {
        var ph = ((S.tt + hz.ph) % hz.period) / hz.period;           // 0..1
        hz.state = ph < 0.3 ? 'shake' : (ph < 0.42 ? 'fall' : (ph < 0.55 ? 'splat' : 'idle'));
        hz.hy = hz.state === 'fall' ? hz.top + (GROUND - 4 - hz.top) * ((ph - 0.3) / 0.12) : (hz.state === 'splat' ? GROUND - 3 : -99);
        if (hz.state === 'shake' && Math.random() < dt * 14 && Math.abs(hz.x - S.px) < 170) S.parts.push({ x: hz.x + (Math.random() - 0.5) * 12, y: hz.top - 2, vx: 0, vy: 10, life: 0.6, c: '#ffffff', g: 40 });
        if (!S.done && !locked && hz.state === 'fall' && Math.abs(hz.x - S.px) < 8 && hz.hy > S.py - 29 && hz.hy < S.py + 2) {
          if (S.cozy) cozyHit(lv.dropText || 'Pfff! Schnee im Kragen!', S.px < hz.x ? -1 : 1, 70); else { hurt(lv.hitText || 'Schneeball-Attacke!'); }
        }
        return;
      }
      if (hz.type === 'fox') {
        var prevX = hz.x; hz.x = hz.x0 + Math.sin(S.tt * hz.speed * 1.1 + hz.x0) * hz.range; hz.dir = hz.x >= prevX ? 1 : -1;
        var dx = S.px - hz.x;
        if (!S.done && !locked && Math.abs(dx) < 11) {
          if (S.vy > 20 && S.py < GROUND - 5 && S.py > GROUND - 22) { S.vy = -215; S.onGround = false; S.usedDouble = false; CG.sfx.star(); sparkle(hz.x, GROUND - 8, 8); if (!hz.told) { hz.told = true; say('Boing! Der Fuchs ist ein Trampolin 🦊', S.lead, 2.4); } }
          else if (S.py > GROUND - 9 && S.invul <= 0) { S.invul = 0.7; S.vx = (dx < 0 ? -1 : 1) * 80; S.vy = -70; S.onGround = false; CG.sfx.hit(); say(hz.msg || 'Der Fuchs will spielen! 🦊', S.lead, 2.2); }
        }
        return;
      }
      hz.x = hz.x0 + Math.sin(CG.t * hz.speed * 1.2 + hz.x0) * hz.range;
      if (!S.done && !locked && Math.abs(hz.x - S.px) < 8 && S.py > GROUND - 9) {
        if (S.cozy) cozyHit(lv.hitText || 'Schneeball-Attacke!', S.px < hz.x ? -1 : 1, 110);
        else { hurt(lv.hitText || 'Schneeball-Attacke!'); S.vx = (S.px < hz.x ? -1 : 1) * 160; S.vy = -120; S.onGround = false; }
      }
    });
    // Versteckte Pfade: Günther "wittert" sie
    if (S.hasGuen) (lv.platforms || []).forEach(function (pl, i) {
      if (pl.hidden && !S.rev[i] && Math.abs(S.px - (pl.x + pl.w / 2)) < 85) {
        S.rev[i] = true; sparkle(pl.x + pl.w / 2, GROUND - pl.y, 14, ['#ffb060', '#fff6c0', '#ffffff']); CG.sfx.star();
        if (!S.toldHidden) { S.toldHidden = true; say('Uuh! Uh-uh! 🐒 (Da ist ein Geheimpfad!)', 'guenther', 3); }
      }
    });
    // Rettung: Günther sitzt hoch oben im Baum und plumpst in den Schneehaufen
    var gu = S.guen;
    // Hinweis unter dem Spielbereich: Günther erst verraten, wenn Jenny ihn im Bild sieht
    if (lv.hintBefore && !S.seenGuen && gu) {
      var camXv = CG.clamp(S.px - 130, 0, Math.max(0, S.len - 320));
      if (gu.state !== 'stuck' || (gu.x - camXv > -6 && gu.x - camXv < 314)) { S.seenGuen = true; CG.ui.setHint(lv.hint || ''); }
    }
    if (gu && lv.rescue) {
      var R = lv.rescue;
      gu.t += dt;
      if (gu.state === 'stuck' && !locked && Math.abs(S.px - gu.x) < 18 && Math.abs(S.py - gu.y) < 16) {
        gu.state = 'flying'; gu.t = 0; gu.sx = gu.x; gu.sy = gu.y; sparkle(gu.x, gu.y - 8, 8); CG.sfx.pop && CG.sfx.pop();
        say('Uuh?! … Uuuuh!! 🙈', 'guenther', 1.8);
      }
      if (gu.state === 'flying') {
        var u = Math.min(1, gu.t / 0.95);
        gu.x = gu.sx + (R.pile.x - gu.sx) * u; gu.y = gu.sy + (GROUND - 4 - gu.sy) * u * u - Math.sin(u * Math.PI) * 26;
        if (u >= 1) { gu.state = 'buried'; gu.x = R.pile.x; gu.y = GROUND; puff(gu.x, GROUND - 6, 14); CG.sfx.hit(); say(R.buriedText || 'Das war Günther! … Er steckt im Schnee fest. Buddeln!', 'jenny', 4); CG.ui.setHint(R.digHint || 'Neben den Schneehaufen stellen und <b>Buddeln</b> drücken (3×)!'); }
      }
      if (gu.state === 'free' && !S.seq) {
        gu.state = 'seq'; puff(R.pile.x, GROUND - 8, 18); sparkle(R.pile.x, GROUND - 16, 16);
        startSeq(R.seq, function () { finish(null); });
      }
      var near = gu.state === 'buried' && Math.abs(S.px - R.pile.x) < 20;
      var lab = near ? 'Buddeln ⛏' : 'Springen ↑';
      if (S.lastLab !== lab) { S.lastLab = lab; CG.ui.setJumpLabel(lab); }
    }
    // Items, Muenzen, Sterne
    S.items.forEach(function (it) {
      if (it.taken) return;
      if (Math.abs(it.x - S.px) < 9 && Math.abs((GROUND - it.y - 4) - (S.py - 10)) < 15) {
        it.taken = true; S.have[it.type] = (S.have[it.type] || 0) + 1; CG.sfx.item();
        if (it.text) say(it.text, it.who || S.lead, 3);
      }
    });
    S.coinList.forEach(function (c) {
      if (!c.taken && Math.abs(c.x - S.px) < 9 && Math.abs((GROUND - c.y - 3) - (S.py - 10)) < 15) { c.taken = true; S.coins++; CG.sfx.coin(); sparkle(c.x, GROUND - c.y - 3, 5); CG.ui.updateWallet(S.coins + S.starBonus()); }
    });
    if (CG.hasUp('licht')) S.stars.forEach(function (s) {
      if (!s.taken && Math.abs(s.x - S.px) < 9 && Math.abs((GROUND - s.y - 4) - (S.py - 10)) < 14) { s.taken = true; CG.sfx.star(); CG.ui.updateWallet(S.coins + S.starBonus()); say('Ein Glitzerstern! +3', S.lead, 1.6); }
    });
    // Sprechblasen
    S.bubbles.forEach(function (b) { if (!b.shown && S.px >= b.x) { b.shown = true; say(b.text, b.who === 'jenny' && !S.follow ? S.lead : b.who, b.dur || 4); } });
    if (S.curT > 0 && !S.seq) { S.curT -= dt; if (S.curT <= 0) S.cur = null; }
    // Partikel
    S.parts.forEach(function (q) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 30) * dt; q.life -= dt; });
    S.parts = S.parts.filter(function (q) { return q.life > 0; });
    // Ziel
    var gl = lv.goal;
    if (gl && !S.done && !S.seq && gl.type !== 'rescue' && S.px >= gl.x - 12) {
      var n = needsLeft();
      if (n.left <= 0) {
        if (gl.seq) startSeq(gl.seq, function () { finish(null); });
        else finish(gl.reachText || 'Geschafft!', gl.reachWho || (S.follow || S.lead));
      }
      else if (S.needT <= 0) { say(CG.fmt(gl.needText || 'Uns fehlt noch: {list}', { list: n.text, n: n.left }), S.follow || S.lead, 2.6); S.needT = 3; }
    }
    S.needT = Math.max(0, S.needT - dt);
  };
  function starBonus() { return S ? S.stars.filter(function (s) { return s.taken; }).length * 3 : 0; }


  // ---- Stimmung & Deko -------------------------------------------------------------
  function drawFog(ctx, camX, t, mult) {
    if (!lv.fog) return;
    var amt = lv.fog * (1 - CG.clamp(S.px / S.len, 0, 1) * (lv.fogClear == null ? 0.7 : lv.fogClear)) * (mult || 1);
    if (amt <= 0.01) return;
    var cols = th.night ? '170,180,215' : '236,242,248';
    for (var i = 0; i < 7; i++) {
      var w = 170 + i * 30, sp = 3 + i * 1.6, par = 0.2 + i * 0.07;
      var x = ((i * 97 - camX * par - t * sp) % (w + 330) + (w + 330)) % (w + 330) - w;
      var y = 74 + i * 11 + Math.sin(t * 0.3 + i) * 3, h = 44 + (i % 3) * 8;
      var g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, 'rgba(' + cols + ',0)'); g.addColorStop(0.5, 'rgba(' + cols + ',' + (amt * 0.5).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + cols + ',0)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    }
    ctx.fillStyle = 'rgba(' + cols + ',' + (amt * 0.12).toFixed(3) + ')'; ctx.fillRect(0, 0, 320, 160);
  }
  function drawBeacon(ctx, camX, t) {
    var b = lv.beacon; if (!b) return;
    var pr = CG.clamp((S.px / S.len - (b.from || 0.15)) / (1 - (b.from || 0.15)), 0, 1), a = 0.05 + pr * pr * 0.5;
    var cx = 320 - 6 + (1 - pr) * 40, cy = 138;
    var g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 60 + pr * 70);
    g.addColorStop(0, 'rgba(255,214,130,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 60, 320, 120);
    // ferne Lichterkette am Horizont (wird mit dem Fortschritt heller)
    var cols = ['#ff5a7a', '#ffd34d', '#5ad1ff', '#8cff7a', '#ff9a3d'];
    for (var i = 0; i < 9; i++) {
      var lx = 320 - (9 - i) * 8 + (1 - pr) * 30, ly = 128 + Math.sin(i * 1.3) * 2 + (i % 2);
      if (lx < 0 || lx > 320) continue;
      ctx.globalAlpha = Math.min(1, pr * 1.6) * (0.55 + 0.45 * Math.sin(t * 3 + i * 2));
      ctx.fillStyle = cols[i % 5]; ctx.fillRect(CG.snap(lx), CG.snap(ly), 1.34, 1.34);
    }
    ctx.globalAlpha = 1;
  }
  function drawPrints(ctx, x, n, dir) {
    for (var i = 0; i < n; i++) {
      var px = x + i * 9 * dir, py = GROUND + 3 + (i % 2) * 2.4;
      ctx.fillStyle = 'rgba(120,150,190,0.55)'; ctx.fillRect(CG.snap(px), CG.snap(py), 4, 1.67);
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(CG.snap(px), CG.snap(py - 0.34), 4, 0.67);
      ctx.fillStyle = 'rgba(120,150,190,0.5)'; ctx.fillRect(CG.snap(px + 4.5 * dir), CG.snap(py + 0.34), 1.34, 1);
    }
  }
  function drawDrop(ctx, hz, hx, t) {
    var top = hz.top, st = hz.state, sh = st === 'shake' ? Math.sin(t * 60) * 0.7 : 0;
    ctx.fillStyle = '#e8f1fa'; ctx.fillRect(CG.snap(hx - 6 + sh), CG.snap(top - 3), 12, 3.67);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(CG.snap(hx - 4 + sh), CG.snap(top - 4.5), 8, 1.67);
    ctx.fillStyle = '#c9d9ee'; ctx.fillRect(CG.snap(hx - 6 + sh), CG.snap(top), 12, 0.67);
    if (st === 'shake') { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(CG.snap(hx - 1 + sh * 2), CG.snap(top + 1 + ((t * 20) % 4)), 1, 1); }
    if (st === 'fall') CG.spr.snowball(ctx, hx, hz.hy + 4, 3, t);
    if (st === 'fall' || st === 'shake') { ctx.fillStyle = 'rgba(40,60,110,0.18)'; ctx.fillRect(CG.snap(hx - 5), GROUND - 0.34, 10, 1); }
    if (st === 'splat') { ctx.fillStyle = '#ffffff'; ctx.fillRect(CG.snap(hx - 5), GROUND - 1.67, 10, 1.67); ctx.fillRect(CG.snap(hx - 3), GROUND - 3, 6, 1.34); }
  }
  function drawWind(ctx, camX, t) {
    (lv.wind || []).forEach(function (w) {
      if (w.x1 - camX < 0 || w.x0 - camX > 320) return;
      for (var i = 0; i < 16; i++) {
        var x = w.x0 + ((i * 53 + t * 120 * w.dir) % (w.x1 - w.x0) + (w.x1 - w.x0)) % (w.x1 - w.x0) - camX, y = 60 + ((i * 37) % 80);
        if (x < -10 || x > 330) continue;
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(CG.snap(x), CG.snap(y), 8 + (i % 3) * 3, 0.67);
      }
    });
  }
  function drawRescue(ctx, camX, t) {
    var g = S.guen, R = lv.rescue; if (!g || !R) return;
    var px = R.pile.x - camX;
    if (g.state === 'stuck') {
      // Günther sitzt auf dem Ast und baumelt (leicht)
      CG.spr.drawGuenther(ctx, 'hang', g.x - camX, g.y + Math.sin(t * 2.2) * 0.4, false, t);
      if (Math.sin(t * 3) > 0.2) { ctx.fillStyle = '#ffd9a0'; ctx.fillRect(CG.snap(g.x - camX + 8), CG.snap(g.y - 22 + Math.sin(t * 6)), 1, 1); }
    } else if (g.state === 'flying') {
      CG.spr.drawGuenther(ctx, 'cheer', g.x - camX, g.y, Math.floor(t * 8) % 2 === 0, t);
    } else if (g.state === 'buried') {
      CG.spr.drawGuenther(ctx, 'buried', px, GROUND - 3 + 1.4 * S.dig * 0.4, false, t);
    } else if (g.state === 'free' || g.state === 'seq') {
      var u = Math.min(1, g.t / 0.6);
      CG.spr.drawGuenther(ctx, 'cheer', px + (S.px - R.pile.x) * u * 0.9, GROUND - Math.sin(u * Math.PI) * 16, false, t);
    }
    if (g.state === 'buried' || g.state === 'flying') {
      var sc = 1 - S.dig * 0.18;
      var img = CG.spr.items && null;
      if (g.state === 'buried') CG.spr.mound(ctx, px, GROUND + 1.5 + S.dig * 1.4);
    }
  }

  W.draw = function (ctx, dt) {
    var t = CG.t, camX = CG.snap(CG.clamp(S.px - 130, 0, Math.max(0, S.len - 320)));
    CG.env.sky(ctx, th, t);
    CG.env.mountains(ctx, camX, 0.06, 92, 60, th.far, th.farSnow, 5);
    CG.env.mountains(ctx, camX, 0.15, 116, 40, th.mid, th.midSnow, 17);
    CG.env.forest(ctx, camX, 0.35, 134, th.tree, th.treeSnow, 12);
    if (lv.scenery === 'forest') { CG.env.forest(ctx, camX, 0.55, 150, th.tree, th.treeSnow, 21); }
    else CG.env.campsite(ctx, camX, 0.5, 146, th);
    drawBeacon(ctx, camX, t);
    drawFog(ctx, camX, t, 0.55);
    // Requisiten (hinten)
    (lv.props || []).forEach(function (pr) {
      var x = pr.x - camX; if (x < -90 || x > 400) return;
      if (pr.type === 'camper') CG.spr.drawCamper(ctx, x, GROUND, { parked: true, t: t, glow: th.night || th.stars || th.warm, up: pr.licht ? Object.assign({}, CG.save.upgrades, { licht: true }) : undefined });
      else if (pr.type === 'tree') CG.spr.pine(ctx, x, GROUND, pr.h || 30, th.tree, th.treeSnow, Math.floor(pr.x) % 3);
      else if (pr.type === 'lantern') CG.spr.lantern(ctx, x, GROUND, t);
      else if (pr.type === 'fence') CG.spr.fence(ctx, x, GROUND, pr.w || 30);
      else if (pr.type === 'sauna') CG.spr.sauna(ctx, x, GROUND, t, th.night);
      else if (pr.type === 'table') CG.spr.table(ctx, x, GROUND);
      else if (pr.type === 'snowman') CG.spr.snowman(ctx, x, GROUND, t);
      else if (pr.type === 'sign') CG.spr.flagSign(ctx, x, GROUND, pr.text || '', pr.color);
      else if (pr.type === 'signpost') CG.spr.signpost(ctx, x, GROUND, !!pr.flip);
      else if (pr.type === 'hut') CG.spr.sauna(ctx, x, GROUND, t, th.night || th.warm, pr.text || 'HÜTTE');
      else if (pr.type === 'footprints') drawPrints(ctx, x, pr.n || 6, pr.dir || 1);
      else if (pr.type === 'stump') CG.spr.stump && CG.spr.stump(ctx, x, GROUND);
    });
    if (lv.goal && lv.goal.type === 'hut') CG.spr.sauna(ctx, lv.goal.x - camX - 6, GROUND, t, th.night || th.warm, lv.goal.text || 'HÜTTE');
    if (lv.goal && lv.goal.type === 'signpost') CG.spr.signpost(ctx, lv.goal.x - camX, GROUND, false);
    if (lv.goal && lv.goal.type === 'sauna') CG.spr.sauna(ctx, lv.goal.x - camX - 6, GROUND, t, th.night);
    if (lv.goal && lv.goal.type === 'flag') CG.spr.flagSign(ctx, lv.goal.x - camX, GROUND, lv.goal.sign || 'ZIEL', '#c2507c');
    // Boden (Textur-Scheiben pro Art-Pixel-Spalte), Luecken = Eisbach
    var p = 1 / CG.ART, gt = CG.env.groundTex(th), offA = Math.round(camX * CG.ART);
    for (var ax = 0; ax < 960; ax++) {
      var x = ax * p, wx = x + camX, gq = Math.floor(wx * CG.ART);
      if (overGap(wx)) {
        var wl = 160 + CG.snap(Math.sin(wx * 0.2 + t * 3) * 0.67);
        ctx.fillStyle = '#0f1f3a'; ctx.fillRect(x, GROUND, p, 10);
        ctx.fillStyle = '#1d3554'; ctx.fillRect(x, wl, p, 180 - wl);
        ctx.fillStyle = '#2a4a72'; ctx.fillRect(x, wl + 3, p, 2 * p);
        ctx.fillStyle = (Math.floor(wx / 3 + t * 4) % 5 === 0) ? '#9fd0f0' : '#3f6f9e'; ctx.fillRect(x, wl, p, p);
        continue;
      }
      var gx = ((ax + offA) % gt.width + gt.width) % gt.width;
      ctx.drawImage(gt, gx, 0, 1, 90, x, GROUND, p, 30);
      if (lv.ice && inIce(wx)) { ctx.fillStyle = 'rgba(150,215,255,0.62)'; ctx.fillRect(x, GROUND - p, p, 30); ctx.fillStyle = (gq + Math.floor(t * 6)) % 37 === 0 ? '#ffffff' : 'rgba(255,255,255,0.35)'; ctx.fillRect(x, GROUND, p, p * 2); if (CG.pix.h2(Math.floor(gq / 9), 3, 6) > 0.8 && gq % 9 < 7) { ctx.fillStyle = 'rgba(70,120,170,0.55)'; ctx.fillRect(x, GROUND + 3 + (Math.floor(gq / 9) % 5) * 2, p, p); } }
      var edgeL = overGap(wx - 1.5), edgeR = overGap(wx + 1.5);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x, GROUND - p, p, p * (CG.pix.h2(gq, 1, 3) > 0.7 ? 2 : 1));
      if (edgeL || edgeR) { ctx.fillStyle = '#9fb7d8'; ctx.fillRect(x, GROUND + 1, p, 29); ctx.fillStyle = '#c9e4f6'; if (gq % 3 === 0) ctx.fillRect(x, GROUND + 1, p, 3); }
    }
    // Plattformen (verschneite Holzkisten / Baumstaemme)
    (lv.platforms || []).forEach(function (pl, pi) {
      var x = CG.snap(pl.x - camX), y = GROUND - pl.y; if (x > 330 || x + pl.w < -10) return;
      if (pl.hidden && !S.rev[pi]) { if (S.hasGuen && Math.abs(S.px - (pl.x + pl.w / 2)) < 150 && Math.sin(t * 5 + pl.x) > 0.8) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(CG.snap(x + pl.w / 2), CG.snap(y - 2), 2 / CG.ART, 2 / CG.ART); } return; }
      if (pl.y > 8 && !pl.float) {
        [x + 2, x + pl.w - 4].forEach(function (lx) { ctx.fillStyle = '#3a2414'; ctx.fillRect(lx - p, y + 6, 2 + 2 * p, pl.y - 6); ctx.fillStyle = '#6e4a2c'; ctx.fillRect(lx, y + 6, 2, pl.y - 6); ctx.fillStyle = '#8f6440'; ctx.fillRect(lx, y + 6, p, pl.y - 6); });
      }
      ctx.fillStyle = '#2a1a0e'; ctx.fillRect(x - p, y - p, pl.w + 2 * p, 6 + 2 * p);
      ctx.fillStyle = '#8a5a32'; ctx.fillRect(x, y, pl.w, 6);
      ctx.fillStyle = '#a8784a'; ctx.fillRect(x, y + p, pl.w, p);
      ctx.fillStyle = '#6e4426'; ctx.fillRect(x, y + 3, pl.w, p); ctx.fillRect(x, y + 6 - 2 * p, pl.w, 2 * p);
      ctx.fillStyle = '#5e3a1e'; for (var k = 5; k < pl.w - 1; k += 8) { ctx.fillRect(x + k, y + p, p, 5 - p); ctx.fillStyle = '#d0a070'; ctx.fillRect(x + k - 1, y + 2 * p, p, p); ctx.fillRect(x + k + 1, y + 4, p, p); ctx.fillStyle = '#5e3a1e'; }
      if (th.snow) {
        for (var sx = 0; sx < pl.w * CG.ART; sx++) {
          var hh = 1 + Math.floor(CG.pix.h2(sx + pl.x * 3, 2, 8) * 2.2) + (sx > 2 && sx < pl.w * 3 - 3 ? 1 : 0);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(x + sx * p, y - hh * p, p, hh * p);
          ctx.fillStyle = '#c9d9ee'; ctx.fillRect(x + sx * p, y, p, p);
          if (CG.pix.h2(sx, pl.x, 4) > 0.9) { ctx.fillStyle = '#e6f4ff'; ctx.fillRect(x + sx * p, y + 6, p, p * (2 + (sx % 3))); }
        }
      }
    });
    // NPCs
    (lv.npcs || []).forEach(function (n) {
      var x = n.x - camX; if (x < -20 || x > 340) return;
      if (n.type === 'snowman') CG.spr.snowman(ctx, x, GROUND, t);
      else CG.spr.drawChar(ctx, n.type, x, GROUND, 0, S.px < n.x);
      if (Math.abs(n.x - S.px) < 46 && n.text && !S.cur) CG.ui.bubble('npc' + n.x, x, GROUND - 33, n.text, 'npc', n.name || '');
    });
    // Items, Muenzen, Sterne
    S.items.forEach(function (it) { if (!it.taken) CG.spr.drawItem(ctx, it.type, it.x - camX, GROUND - it.y, t); });
    S.coinList.forEach(function (c) { if (c.taken) return; if (lv.coinSprite) CG.spr.drawItem(ctx, lv.coinSprite, c.x - camX, GROUND - c.y + 1, t + c.x * 0.01); else CG.spr.drawCoin(ctx, c.x - camX, GROUND - c.y - 3, t + c.x * 0.01); });
    var licht = CG.hasUp('licht');
    S.stars.forEach(function (s) {
      if (s.taken) return;
      if (licht) CG.spr.drawItem(ctx, 'star', s.x - camX, GROUND - s.y, t);
      else if (Math.sin(t * 3 + s.x) > 0.95) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(CG.snap(s.x - camX), CG.snap(GROUND - s.y - 4), 2 / CG.ART, 2 / CG.ART); }
    });
    // Gefahren
    S.haz.forEach(function (hz) {
      var hx = hz.x - camX;
      if (hz.type === 'fox') CG.spr.fox(ctx, hx, GROUND, t, hz.dir < 0);
      else if (hz.type === 'drop') drawDrop(ctx, hz, hx, t);
      else CG.spr.snowball(ctx, hx, GROUND, 4, t);
    });
    drawWind(ctx, camX, t);
    drawRescue(ctx, camX, t);
    // Figuren
    var frame = !S.onGround ? 3 : (S.moving ? 1 + Math.floor(t * 9) % 2 : 0);
    if (S.follow) {
      var ff = S.fg === false ? 3 : (S.fmove ? 1 + Math.floor(t * 9 + 1) % 2 : 0);
      CG.spr.drawChar(ctx, S.follow, S.fx - camX, S.fy, ff, (S.ff || 1) < 0);
    }
    var blink = S.invul > 0 && Math.floor(t * 12) % 2 === 0;
    if (S.hasGuen && !blink) CG.spr.drawGuenther(ctx, 'back', S.px - camX - S.face * 9.5, S.py - 14 + (S.onGround ? 0 : -1), S.face < 0, S.moving ? t : 0);
    if (!blink) CG.spr.drawChar(ctx, S.lead, S.px - camX, S.py, frame, S.face < 0);
    S.parts.forEach(function (q) { ctx.globalAlpha = Math.min(1, q.life * 2); ctx.fillStyle = q.c; ctx.fillRect(CG.snap(q.x - camX), CG.snap(q.y), 2 / CG.ART, 2 / CG.ART); });
    ctx.globalAlpha = 1;
    // Licht-Stimmung nachts
    if (th.night) {
      CG.env.glow(ctx, S.px - camX, S.py - 8, 26, '#ffd98a', 0.07); CG.env.glow(ctx, S.px - camX, S.py - 8, 15, '#ffd98a', 0.05);
    }
    drawFog(ctx, camX, t, 0.35);
    CG.env.snow(ctx, dt, S.vx * 0.2, th);
    // HUD
    CG.env.hud(ctx, S.hearts, S.cozy ? 0 : CG.maxHearts(), S.px / S.len, null);
    var need = (lv.goal && lv.goal.need) || {}, hx = 313;
    if (lv.coinSprite && S.totalCoins) {
      var ctxt = S.coins + '/' + S.totalCoins, ctw = ctxt.length * 4 - 0.33;
      CG.env.hudPanel(ctx, hx - ctw - 17, 4, ctw + 19, 12);
      CG.spr.text(ctx, ctxt, hx, 7.33, '#3b2f28', 'right', 2);
      CG.spr.drawItem(ctx, lv.coinSprite, hx - ctw - 8, 14, 0, 0.8);
      hx -= ctw + 24;
    }
    if (S.hasGuen) {
      CG.env.hudPanel(ctx, hx - 20, 4, 22, 12);
      CG.spr.drawGuenther(ctx, 'back', hx - 9, 17, false, 0); 
      hx -= 26;
    }
    Object.keys(need).reverse().forEach(function (k) {
      var txt = (S.have[k] || 0) + '/' + need[k];
      var tw = txt.length * 4 - 0.33;
      CG.env.hudPanel(ctx, hx - tw - 17, 4, tw + 19, 12);
      CG.spr.text(ctx, txt, hx, 7.33, (S.have[k] || 0) >= need[k] ? '#2f7d4a' : '#3b2f28', 'right', 2);
      CG.spr.drawItem(ctx, k, hx - tw - 8, 14, 0);
      hx -= tw + 24;
    });
    // Sprechblase
    if (S.cur) {
      var who = S.curWho, bx = S.px - camX, by = Math.min(S.py, S.fy) - 33;   // Blase immer ueber beiden Figuren (verdeckt keinen springenden Spieler)
      if (who === S.follow) bx = S.fx - camX;
      if (who === 'guenther') {
        if (S.guen && !S.hasGuen && S.guen.state !== 'carried') { bx = S.guen.x - camX; by = Math.min(S.guen.y, S.py) - 24; }
        else { bx = S.px - camX - S.face * 8; by = S.py - 36; }
      }
      CG.ui.bubble('walk', bx, by, S.cur, who);
    }
  };
})(window.CG);
