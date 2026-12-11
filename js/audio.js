/* Mini-Sound per WebAudio (keine Dateien noetig) */
(function (CG) {
  'use strict';
  var ac = null;
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, dur, type, vol, slide, delay) {
    if (!CG.save.sound) return;
    var a = ctx(); if (!a) return;
    var t = a.currentTime + (delay || 0);
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol || 0.06, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol) {
    if (!CG.save.sound) return;
    var a = ctx(); if (!a) return;
    var len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = a.createBufferSource(), g = a.createGain();
    s.buffer = buf; g.gain.value = vol || 0.08; s.connect(g); g.connect(a.destination); s.start();
  }
  CG.sfx = {
    unlock: function () { ctx(); },
    coin: function () { tone(880, 0.07, 'square', 0.05); tone(1320, 0.1, 'square', 0.05, null, 0.06); },
    star: function () { [988, 1319, 1568, 1976].forEach(function (f, i) { tone(f, 0.12, 'triangle', 0.06, null, i * 0.05); }); },
    jump: function () { tone(300, 0.15, 'square', 0.04, 620); },
    hop: function () { tone(160, 0.18, 'sawtooth', 0.04, 320); },
    hit: function () { noise(0.25, 0.12); tone(140, 0.25, 'square', 0.05, 60); },
    item: function () { tone(660, 0.08, 'triangle', 0.07); tone(990, 0.14, 'triangle', 0.07, null, 0.07); },
    click: function () { tone(520, 0.04, 'square', 0.03); },
    buy: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.1, 'square', 0.045, null, i * 0.07); }); },
    win: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.07, null, i * 0.11); }); },
    horn: function () { tone(330, 0.25, 'sawtooth', 0.04); tone(415, 0.25, 'sawtooth', 0.03); },
    pop: function () { tone(200 + Math.random() * 400, 0.2, 'triangle', 0.04, 80); noise(0.12, 0.04); }
  };
})(window.CG);
