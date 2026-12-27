// Ton der Seite: Musik der vier Welten in drei Lagen und die Schüsse der Türme, alles auf derselben Uhr.
// Die Schüsse sind die Hauptsache: Sie kommen mit fester Lautheit aus tools/audio/web_audio.py, die Musik liegt 6 bis 9 dB
// darunter (MUSIK, Regler auf der Seite), macht bei kräftigen Treffern kurz Platz und verstummt, wenn nichts zu sehen ist.
// Die Dateien schreibt tools/audio/web_audio.py aus den Klängen des Spiels. Geladen wird erst, wenn jemand den Ton einschaltet;
// davor läuft die Bühne mit derselben Uhr stumm weiter (NW.ton.jetzt).
(function () {
  var NW = window.NW;
  var PAD = 0.1, VOR = 0.06;                          // s Schleifenrand in den Musikdateien, Vorlauf in den Klängen
  // je Welt: Schlaglänge, Schwung der Sechzehntel, Verschiebung der Tonart, Akkorde je Takt
  var WELTEN = window.NW_TON.welten, KLANG = window.NW_TON.klang;
  var LAGEN = ['ruhe', 'beat', 'lead'], TAKTE = 16;
  var MUSIK = 0.85;                                   // Regler beim Laden; der Pegel ist sein Quadrat (0,72 = −3 dB)
  var DRUCK = { boom: 0.62, sniper: 0.72, fire: 0.8, kern: 0.6, ende: 0.45 };     // so weit weicht die Musik einem Treffer
  var ctx = null, aus = null, regler = null, frei = null, duck = null, puffer = {}, musik = null, basis = performance.now() / 1000;
  var nahe = { buehne: true, boss: false };
  var ton = NW.ton = { an: false, welt: 0, stufe: 0, start: basis };

  ton.jetzt = function () { return ton.an && ctx ? ctx.currentTime : performance.now() / 1000; };
  ton.spb = function () { return WELTEN[ton.welt].spb; };
  ton.schlag = function () { return (ton.jetzt() - ton.start) / ton.spb(); };
  // Zeit des Sechzehntels n seit Beginn, ungerade mit Schwung
  ton.zeit = function (n) { return ton.start + (n / 4 + (n % 2 ? WELTEN[ton.welt].swing * 0.25 : 0)) * ton.spb(); };

  function lade(name) {
    if (puffer[name]) return Promise.resolve(puffer[name]);
    return fetch('ton/' + name + '.mp3').then(function (r) {
      if (!r.ok) throw new Error(name);
      return r.arrayBuffer();
    }).then(function (b) {
      return new Promise(function (ja, nein) { ctx.decodeAudioData(b, ja, nein); });
    }).then(function (b) { puffer[name] = b; return b; });
  }

  function ladeWelt(w) {
    return Promise.all(LAGEN.map(function (l) { return lade('w' + (w + 1) + '_' + l); }));
  }

  // Alle drei Lagen laufen immer mit, gehört wird, was der Stufe entspricht: 0 ruhig, 1 dazu Kick und Bass, 2 das ganze Stück
  function pegel(sanft) {
    if (!musik) return;
    var t = ctx.currentTime, soll = { ruhe: [1, 0.7, 0][ton.stufe], beat: ton.stufe > 0 ? 1 : 0, lead: ton.stufe > 1 ? 1 : 0 };
    LAGEN.forEach(function (l) {
      var g = musik[l].gain.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(soll[l], t, sanft ? 0.25 : 0.01);
    });
  }

  function halt() {
    if (!musik) return;
    var t = ctx.currentTime, alt = musik;
    musik = null;
    LAGEN.forEach(function (l) {
      alt[l].gain.gain.cancelScheduledValues(t);
      alt[l].gain.gain.setTargetAtTime(0, t, 0.05);
      alt[l].quelle.stop(t + 0.4);
    });
  }

  function spiele() {
    halt();
    var t0 = ctx.currentTime + 0.12, w = ton.welt;
    musik = {};
    LAGEN.forEach(function (l) {
      var q = ctx.createBufferSource(), g = ctx.createGain();
      q.buffer = puffer['w' + (w + 1) + '_' + l];
      q.loop = true;
      q.loopStart = PAD;
      q.loopEnd = PAD + TAKTE * 4 * WELTEN[w].spb;
      g.gain.value = 0;
      q.connect(g).connect(regler);
      q.start(t0, PAD);
      musik[l] = { quelle: q, gain: g };
    });
    ton.start = t0;
    pegel(false);
    document.dispatchEvent(new CustomEvent('takt-neu'));
  }

  ton.stelleStufe = function (n) {
    if (n === ton.stufe) return;
    ton.stufe = n;
    if (ton.an) pegel(true);
  };

  // Lautstärke der Musik: Regler (0 bis 1), still, solange weder die Bühne noch der Boss zu sehen ist
  function laut(tau) {
    if (regler) regler.gain.setTargetAtTime(nahe.buehne || nahe.boss ? ton.musik * ton.musik : 0, ctx.currentTime, tau);
  }
  ton.musik = MUSIK;
  ton.stelleMusik = function (v) { ton.musik = v; laut(0.04); };
  ton.nah = function (wer, da) { nahe[wer] = da; laut(0.3); };

  // Bühne frei: die Musik tritt kurz zurück, damit man hört, was gerade dazukommt
  ton.platz = function (dauer) {
    if (!ton.an) return;
    var t = ctx.currentTime;
    frei.gain.cancelScheduledValues(t);
    frei.gain.setTargetAtTime(0.55, t, 0.06);
    frei.gain.setTargetAtTime(1, t + dauer, 0.35);
  };

  ton.stelleWelt = function (w) {
    if (!ton.an) {
      ton.welt = w;
      ton.start = ton.jetzt() + 0.05;
      document.dispatchEvent(new CustomEvent('takt-neu'));
      return Promise.resolve();
    }
    return ladeWelt(w).then(function () { ton.welt = w; spiele(); });
  };

  // Einschalten nur aus einem Klick heraus (Regel der Browser). Schlägt das Laden fehl, bleibt die Seite stumm.
  ton.ein = function () {
    if (!ctx) {
      var K = window.AudioContext || window.webkitAudioContext;
      if (!K) return Promise.reject(new Error('kein Ton'));
      ctx = new K();
      var presse = ctx.createDynamicsCompressor();     // nur eine Decke für viele Schüsse zugleich
      presse.threshold.value = -5; presse.knee.value = 5; presse.ratio.value = 12; presse.attack.value = 0.002; presse.release.value = 0.09;
      aus = ctx.createGain(); regler = ctx.createGain(); frei = ctx.createGain(); duck = ctx.createGain();
      aus.gain.value = 0.72;                           // die Presse hebt um rund 3 dB an
      regler.gain.value = ton.musik * ton.musik;
      regler.connect(frei).connect(duck).connect(aus).connect(presse).connect(ctx.destination);
    }
    return ctx.resume().then(function () {
      return Promise.all([ladeWelt(ton.welt)].concat(Object.keys(KLANG).map(lade)));
    }).then(function () { ton.an = true; spiele(); });
  };

  ton.ausschalten = function () {
    if (!ton.an) return;
    var schlag = ton.schlag();
    halt();
    ton.an = false;
    ton.start = ton.jetzt() - schlag * ton.spb();      // die Bilder laufen an derselben Stelle weiter
    document.dispatchEvent(new CustomEvent('takt-neu'));
  };

  // Tonhöhe wie im Spiel: gestimmte Klänge auf den Akkord des Takts, die übrigen bleiben, wie sie sind
  function hoehe(name, zeit, stimme) {
    var m = KLANG[name].midi;
    if (!m) return 1;
    var w = WELTEN[ton.welt], takt = Math.floor((zeit - ton.start) / (4 * w.spb) + 1e-6);
    var a = w.akkorde[((takt % w.akkorde.length) + w.akkorde.length) % w.akkorde.length], ziel = a[stimme % a.length];
    var d = ((ziel - m) % 12 + 18) % 12 - 6;
    return Math.pow(2, d / 12);
  }

  // Klang so starten, dass sein Schlag genau auf `zeit` fällt
  ton.klang = function (name, zeit, laut, links, stimme) {
    if (!ton.an || !puffer[name]) return;
    var q = ctx.createBufferSource(), g = ctx.createGain(), r = hoehe(name, zeit, stimme || 0);
    q.buffer = puffer[name];
    q.playbackRate.value = r;
    g.gain.value = laut;
    var ziel = g;
    if (ctx.createStereoPanner) { ziel = ctx.createStereoPanner(); ziel.pan.value = links || 0; g.connect(ziel); }
    q.connect(g);
    ziel.connect(aus);
    if (DRUCK[name]) {
      var w = Math.max(zeit, ctx.currentTime);
      duck.gain.setTargetAtTime(DRUCK[name], w, 0.01);
      duck.gain.setTargetAtTime(1, w + 0.1, 0.12);
    }
    var t = zeit - VOR / r;
    if (t < ctx.currentTime) q.start(0, Math.min(ctx.currentTime - t, q.buffer.duration)); else q.start(t);
  };

  document.addEventListener('visibilitychange', function () {
    if (!ctx || !ton.an) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
})();
