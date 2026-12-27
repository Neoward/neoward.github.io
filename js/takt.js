// Bühne „Jeder Turm ist ein Instrument“: ein echtes Level aus dem Spiel als Bild, darauf Discs, Türme und Schüsse in Echtzeit.
// Alle Orte kommen aus buehne_daten.js (tools/dev/web_stage.gd), alle Zeiten von der Uhr in ton.js. Die Türme feuern auf ihren
// Schritten im 16er-Raster wie im Spiel; ein Klick auf eine Disc schießt sie ab, ein Klick auf einen Turm schaltet ihn um.
// Beim ersten Einschalten des Tons setzen die Türme nacheinander ein (auftritt), sonst versteht man nicht, wer da spielt.
(function () {
  var NW = window.NW, B = window.NW_BUEHNE, ton = NW.ton, D = NW.discs;
  var bild = document.getElementById('buehne-bild'), pult = document.getElementById('pult');
  if (!bild || !B) return;
  var c = bild.getContext('2d', { alpha: false });
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var TUERME = {
    arrow: { farbe: '40,214,255', muster: [2, 3, 6, 7, 10, 11, 14, 15], vor: 36, nach: 5 },
    ice: { farbe: '221,244,255', muster: [0, 3, 6, 8, 11, 14], vor: 20, nach: 5 },
    fire: { farbe: '30,230,206', muster: [0, 10], vor: 15, nach: 6 },
    chain: { farbe: '168,142,255', muster: [7, 15], vor: 20, nach: 7 },
    sniper: { farbe: '176,255,236', muster: [4, 12], vor: 44, nach: 5 },
    mortar: { farbe: '80,150,255', muster: [0], vor: 34, nach: 4 }
  };
  var FOLGE = ['arrow', 'ice', 'fire', 'chain', 'sniper', 'mortar'];
  var ART = ['klinge', 'reif', 'sichel', 'schuppe'], RADIUS = [0.27, 0.25, 0.29, 0.22];
  var MAG = '255,42,191', CYAN = '24,210,255', V = 5;            // V: halbe Felder je Schlag

  // --- Bilder ---------------------------------------------------------------
  function hol(name) { var i = new Image(); i.decoding = 'async'; i.src = 'img/' + name; return i; }
  var grund, feind, tuermeBild, bereit = false, blind = false;      // blind: Bilder fehlen, Pult und Ton laufen trotzdem
  function lade() {
    if (grund) return;
    grund = hol('buehne.jpg'); feind = hol('buehne_feind.webp'); tuermeBild = hol('buehne_tuerme.webp');
    Promise.all([grund.decode(), feind.decode(), tuermeBild.decode(), D.lade()]).then(function () { bereit = true; }, function () { bereit = blind = true; }).then(function () { anfang(); los(); });
  }
  var streif = null;
  function spur() {
    if (streif) return streif;
    streif = document.createElement('canvas'); streif.width = 128; streif.height = 16;
    var x = streif.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
    g.addColorStop(0, 'rgba(255,42,191,0)'); g.addColorStop(0.86, 'rgba(255,96,214,.8)'); g.addColorStop(1, 'rgba(255,96,214,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 8); x.lineTo(112, 3); x.lineTo(128, 5); x.lineTo(128, 11); x.lineTo(112, 13); x.closePath(); x.fill();
    return streif;
  }

  // --- Lage im Bild -----------------------------------------------------------
  var W = 0, H = 0, vx = 0, vw = 1, vy = 0, vh = 1, mass = 1;
  function groesse() {
    var r = bild.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.min(Math.round(r.width * d), 1900), h = Math.round(w * r.height / Math.max(r.width, 1));
    if (!w || !h) return;
    if (w !== W || h !== H) { bild.width = W = w; bild.height = H = h; }
    var a = W / H, b = B.groesse[0] / B.groesse[1];
    if (a >= b) { vw = 1; vx = 0; vh = b / a; vy = (1 - vh) * 0.7; } else { vh = 1; vy = 0; vw = a / b; vx = Math.max(0, Math.min(1 - vw, 0.44 - vw / 2)); }
    mass = H / vh / 1200;
  }
  function X(x) { return (x - vx) / vw * W; }
  function Y(y) { return (y - vy) / vh * H; }
  var WEG = B.wege[0], ENDE = WEG.length - 1;
  // Punkt auf der Bahn: s in halben Feldern, u quer (Felder, + links), h Höhe über der Bahn
  function ort(s, u, h) {
    var i = Math.max(0, Math.min(ENDE - 1, Math.floor(s))), k = Math.max(0, Math.min(1, s - i)), p = WEG[i], q = WEG[i + 1];
    function m(j) { return p[j] + (q[j] - p[j]) * k; }
    var x = m(0), y = m(1), a = u >= 0 ? 6 : 8, w = Math.abs(u);
    return [X(x + (m(a) - x) * w + (m(10) - x) * h), Y(y + (m(a + 1) - y) * w + (m(11) - y) * h), m(2) * mass, m(3), m(4), m(5)];
  }
  // Umriss der Plattformen (konvexe Hülle): Discs auf den hinteren Bahnen fliegen dahinter durch
  function huelle(p) {
    p = p.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function halb(l) {
      var r = [];
      l.forEach(function (q) {
        while (r.length > 1) {
          var a = r[r.length - 2], b = r[r.length - 1];
          if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
          r.pop();
        }
        r.push(q);
      });
      r.pop();
      return r;
    }
    return halb(p).concat(halb(p.slice().reverse()));
  }
  var stege = B.stege.map(function (s) { return huelle(s.ecken); });
  function drin(p, x, y) {
    var r = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
    }
    return r;
  }
  var VORN = 0;                                     // ab hier liegt die Bahn vor den Plattformen
  WEG.forEach(function (p, i) { if (stege.some(function (s) { return drin(s, p[0], p[1]); })) VORN = i + 4; });

  // --- Türme ------------------------------------------------------------------
  var tuerme = {};
  B.tuerme.forEach(function (t) {
    var d = 1e9, i0 = ENDE;
    for (var i = VORN; i <= ENDE; i++) {
      var q = (WEG[i][0] - t.fuss[0]) * 2.1, r = WEG[i][1] - t.fuss[1], e = (q * q + r * r) / (WEG[i][2] * WEG[i][2]);
      if (e < d) { d = e; i0 = i; }
    }
    tuerme[t.art] = { art: t.art, d: t, i0: i0, an: false, seit: -9, blitz: -9, solo: -9, muster: null, knopf: null };
  });
  FOLGE.forEach(function (a) { tuerme[a].muster = marken(a); });
  function marken(a) { var m = []; for (var i = 0; i < 16; i++) m.push(TUERME[a].muster.indexOf(i) >= 0); return m; }

  // --- Schwarm ----------------------------------------------------------------
  // Ein Schub je Takt. Lage einer Disc: V · (Schlag − Beginn − Aufenthalt) − Abstand zum Ersten
  var schuebe = [], schuesse = [], schnitte = [], naechsterTakt = 0, naechster16 = 0, front = 0, saat = 7, scherben = {}, schwelle = -9, tor = -9;
  function zufall() { saat = (saat * 16807) % 2147483647; return (saat & 0xffffff) / 0x1000000; }
  function zahlAn() { return FOLGE.reduce(function (n, a) { return n + (tuerme[a].an ? 1 : 0); }, 0); }

  function schub(takt) {
    var n = 10 + 5 * zahlAn(), form = (takt % 4 + 4) % 4, art = [0, 1, 0, 2][form], s = { b: takt * 4, halt: 0, bis: -1, discs: [], fuehrer: null };
    for (var i = 0; i < n; i++) {
      var u, l;
      if (form === 0) { var z = Math.floor(i / 3); u = (i % 3 - 1) * 0.62 + (z % 2 ? 0.16 : -0.16); l = z * 1.35; }
      else if (form === 1) { u = Math.sin(i * 0.62) * 0.86; l = i * 0.52; }
      else if (form === 2) { var r = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), q = i - r * (r + 1) / 2; u = (q - r / 2) * Math.min(0.42, 1.7 / Math.max(r, 1)); l = r * 1.5; }
      else { u = (zufall() * 2 - 1) * 0.95; l = zufall() * n * 0.42; }
      s.discs.push({ s: s, u: u, l: l + 1.6, h: 0.32 + zufall() * 0.22, art: i % 7 === 6 ? 3 : art, r: 1, k: zufall(), w: zufall() * 6.28, leben: 1, tot: 1e9, frost: -9 });
    }
    s.fuehrer = { s: s, u: 0, l: 0, h: 0.5, art: 1, r: 1.55, k: 0.2, w: 0, leben: 3, tot: 1e9, frost: -9, ring: true, treffer: -9 };
    s.discs.push(s.fuehrer);
    schuebe.push(s);
  }
  function wo(d, schlag) {
    var h = d.s.halt;
    if (d.s.bis > 0) h -= Math.max(0, d.s.bis - schlag);              // der Aufenthalt läuft noch
    var x = V * (schlag - d.s.b - h) - d.l;
    return x + 0.42 * Math.sin((schlag - 0.12) * 6.2832);            // leichter Stoß auf jeden Schlag
  }
  function anfang() {
    var b = Math.floor(ton.schlag());
    schuebe = []; schuesse = []; schnitte = []; scherben = {};
    naechsterTakt = Math.floor(b / 4) + 1;
    for (var k = naechsterTakt - 6; k < naechsterTakt; k++) schub(k);
    naechster16 = Math.ceil(ton.schlag() * 4) + 1;
    front = 0;
  }

  // Ziele eines Turms zur Zeit t: lebende Discs in seinem Abschnitt der Bahn, die vorderste zuerst
  function ziele(t, zeit, von, bis) {
    var b = (zeit - ton.start) / ton.spb(), r = [];
    schuebe.forEach(function (s) {
      s.discs.forEach(function (d) {
        if (d.leben <= 0) return;
        var x = wo(d, b);
        if (x >= von && x <= bis && x < ENDE) r.push([x, d]);
      });
    });
    r.sort(function (a, b2) { return b2[0] - a[0]; });
    return r;
  }
  function seite(x) { return Math.max(-0.7, Math.min(0.7, (x / Math.max(W, 1)) * 1.6 - 0.8)); }

  function treffe(d, zeit, wie, von) {
    d.leben -= wie === 'gewehr' ? 1 : (d.ring ? 0.5 : 1);
    if (d.leben > 0) { d.treffer = zeit; return; }
    d.leben = 0;
    d.tot = zeit;
    var b = (zeit - ton.start) / ton.spb(), p = ort(wo(d, b), d.u, d.h);
    schnitte.push({ t: zeit, p: p, d: d, w: von ? Math.atan2(p[1] - von[1], p[0] - von[0]) : d.w, wie: wie });
    if (d.ring) { d.s.bis = b + 3; d.s.halt += 3; }                    // der Anführer fällt, sein Schub stockt
    // Glas auf dem nächsten Sechzehntel, höchstens zwei je Schritt
    var n = Math.floor(b * 4 + 0.01) + 1;
    scherben[n] = (scherben[n] || 0) + 1;
    if (scherben[n] <= 2) ton.klang('glas', ton.zeit(n), d.ring ? 1.6 : 1, seite(p[0]), scherben[n] + (n % 3));
  }

  function feuer(a, n) {
    var t = tuerme[a], T = TUERME[a], zeit = ton.zeit(n), z = ziele(t, zeit, Math.max(VORN - 6, t.i0 - T.vor), t.i0 + T.nach);
    if (!z.length) return;
    var m = [X(t.d.muendung[0]), Y(t.d.muendung[1])], s = { a: a, t: zeit, m: m, z: [], n: n }, spb = ton.spb();
    function an(d, wann) { return ort(wo(d, (wann - ton.start) / spb), d.u, d.h); }
    t.blitz = zeit;
    ton.klang(a === 'arrow' && n % 2 ? 'arrow2' : a, zeit, zeit < t.solo ? 1.4 : 1, seite(m[0]), { ice: 2, fire: 0, chain: 1 }[a] || 0);
    if (a === 'arrow') {
      s.z = [an(z[0][1], zeit)];
      treffe(z[0][1], zeit + 0.02, a, m);
    } else if (a === 'ice') {
      z.slice(0, 5).forEach(function (q, i) { q[1].frost = zeit; if (i < 1) { s.z = [an(q[1], zeit)]; treffe(q[1], zeit + 0.05, a, m); } });
    } else if (a === 'fire') {
      z.slice(0, 5).forEach(function (q, i) { var w = zeit + 0.05 + i * spb * 0.14; s.z.push(an(q[1], w)); treffe(q[1], w, a, m); });
    } else if (a === 'chain') {
      var k = z.shift(), kette = [k];
      while (kette.length < 5 && z.length) {
        var b0 = kette[kette.length - 1], best = 0, bd = 1e9;
        z.forEach(function (q, i) { var d = Math.abs(q[0] - b0[0]) + Math.abs(q[1].u - b0[1].u) * 1.5; if (d < bd) { bd = d; best = i; } });
        kette.push(z.splice(best, 1)[0]);
      }
      kette.forEach(function (q, i) { var w = zeit + i * 0.03; s.z.push(an(q[1], w)); treffe(q[1], w, a, i ? s.z[i - 1] : m); });
    } else if (a === 'sniper') {
      var p0 = an(z[0][1], zeit), dx = p0[0] - m[0], dy = p0[1] - m[1], l = Math.hypot(dx, dy) || 1;
      s.z = [p0];
      var weit = l + Math.min(l * 0.6, W * 0.09);                       // endet kurz hinter dem Ziel auf der Bahn, nicht im Himmel
      s.e = [m[0] + dx / l * weit, m[1] + dy / l * weit];
      treffe(z[0][1], zeit + 0.01, a, m);
      z.slice(1).map(function (q) {
        var p = an(q[1], zeit), v = (p[0] - m[0]) * dx / l + (p[1] - m[1]) * dy / l;
        return [Math.abs((p[0] - m[0]) * dy / l - (p[1] - m[1]) * dx / l) + (v < 0 ? 1e6 : 0), q[1], v];
      }).filter(function (q) { return q[0] < 26 * mass * 2; }).slice(0, 5).forEach(function (q) { treffe(q[1], zeit + 0.01 + q[2] / W * 0.08, a, m); });
    } else {
      // Rakete: ein Schlag Flug, dann die Explosion im dichtesten Haufen
      var wann = zeit + spb, best2 = null, meist = -1;
      z = ziele(t, wann, Math.max(VORN - 4, t.i0 - T.vor), t.i0 + T.nach + 6);
      if (!z.length) return;
      z.forEach(function (q) { var g = 0; z.forEach(function (r) { if (Math.abs(r[0] - q[0]) < 3.2) g++; }); if (g > meist) { meist = g; best2 = q; } });
      s.z = [ort(best2[0], 0, 0.25)];
      s.d = spb;
      ton.klang('boom', wann, 1, seite(s.z[0][0]), 0);
      z.forEach(function (q) { var e = Math.abs(q[0] - best2[0]); if (e < 3.2) treffe(q[1], wann + 0.02 + e * 0.02, a, s.z[0]); });
    }
    schuesse.push(s);
  }

  // --- Eigener Schuss ---------------------------------------------------------
  var zeiger = null, eigene16 = -1;
  function maus(e) { var r = bild.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  function schiess(p) {
    var n = Math.floor((ton.jetzt() - ton.start) / ton.spb() * 4) + 1, zeit = ton.an ? ton.zeit(n) : ton.jetzt();
    if (ton.an && n === eigene16) return;
    eigene16 = n;
    var b = (zeit - ton.start) / ton.spb(), best = null, bd = 1e9;
    schuebe.forEach(function (s) {
      s.discs.forEach(function (d) {
        if (d.leben <= 0) return;
        var x = wo(d, b);
        if (x < 0 || x > ENDE) return;
        var q = ort(x, d.u, d.h), e = Math.hypot(q[0] - p[0], q[1] - p[1]) - RADIUS[d.art] * d.r * q[2];
        if (e < bd) { bd = e; best = [d, q]; }
      });
    });
    var von = [W * 0.9, H * 1.04], z = best && bd < Math.max(18 * W / Math.max(bild.clientWidth, 1), 10) ? best : null;
    schuesse.push({ a: 'gewehr', t: zeit, m: von, z: [z ? z[1] : p], n: n });
    ton.klang('gewehr', zeit, 1, 0.45, 0);
    if (z) treffe(z[0], zeit + 0.02, 'gewehr', von);
  }
  function turmUnter(p) {
    var r = null;
    FOLGE.forEach(function (a) {
      var f = tuerme[a].d, x = X(f.fuss[0]), y = Y((f.fuss[1] * 2 + f.kopf[1]) / 3), g = Math.max(f.mass * mass * 0.55, 20 * W / Math.max(bild.clientWidth, 1));
      if (Math.hypot(p[0] - x, p[1] - y) < g) r = a;
    });
    return r;
  }
  bild.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    var p = maus(e), a = turmUnter(p);
    if (a) { auftritt = []; schalte(a, !tuerme[a].an); return; }
    schiess(p);
    if (e.pointerType === 'mouse') { zeiger = p; try { bild.setPointerCapture(e.pointerId); } catch (x) { } }
  });
  bild.addEventListener('pointermove', function (e) {
    var p = maus(e);
    if (zeiger) zeiger = p;
    bild.style.cursor = turmUnter(p) ? 'pointer' : '';
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { bild.addEventListener(n, function () { zeiger = null; }); });

  // --- Zeichnen ---------------------------------------------------------------
  function licht(f, x, y, r, a, hart) { D.licht(c, f, x, y, r, a, hart); }
  function disc(d, p, jetzt) {
    var nx = p[3] + 0.34 * Math.sin(d.w * 3 + jetzt * 1.1), ny = p[4], nz = p[5] + 0.62 + 0.22 * Math.sin(jetzt * 1.7 + d.w), r = RADIUS[d.art] * d.r * p[2];
    D.male(c, d.art, p[0], p[1], r, nx, ny, nz);
    if (!d.ring) return;
    c.setTransform(1, 0, 0, 1, p[0], p[1]);
    c.rotate(Math.atan2(nx, ny));
    c.strokeStyle = 'rgba(255,255,255,.92)';
    c.lineWidth = Math.max(1.2, r * 0.11);
    c.beginPath(); c.ellipse(0, 0, r * 1.22, r * 1.22 * Math.max(0.12, Math.abs(nz) / Math.hypot(nx, ny, nz)), 0, 0, 6.2832); c.stroke();
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function schweif(d, x, p) {
    var q = ort(Math.max(0, x - 3.2 - d.k * 1.6), d.u, d.h), l = Math.hypot(p[0] - q[0], p[1] - q[1]), b = RADIUS[d.art] * p[2] * 1.15;
    if (l < 2) return;
    c.setTransform(1, 0, 0, 1, q[0], q[1]);
    c.rotate(Math.atan2(p[1] - q[1], p[0] - q[0]));
    c.drawImage(spur(), 0, -b / 2, Math.max(l - b * 0.36, 1), b);
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function flaeche(bis) {
    // Bahn vom Portal bis zur Front, samt Rand (2,6 Felder je Seite)
    c.beginPath();
    var i, p, n = Math.min(ENDE, Math.floor(bis));
    for (i = 0; i <= n; i++) { p = WEG[i]; c.lineTo(X(p[0] + (p[6] - p[0]) * 2.6), Y(p[1] + (p[7] - p[1]) * 2.6)); }
    for (i = n; i >= 0; i--) { p = WEG[i]; c.lineTo(X(p[0] + (p[8] - p[0]) * 2.6), Y(p[1] + (p[9] - p[1]) * 2.6)); }
    c.closePath();
  }
  function ganz(b) { c.drawImage(b, vx * b.width, vy * b.height, vw * b.width, vh * b.height, 0, 0, W, H); }
  function linie(pts, f, breit, a) {
    c.globalAlpha = Math.max(0, Math.min(1, a));
    c.strokeStyle = 'rgb(' + f + ')';
    c.lineWidth = breit;
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.stroke();
  }
  function zacken(a, b, k) {
    var r = [a], n = 6, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / (l || 1), ny = (b[0] - a[0]) / (l || 1);
    for (var i = 1; i < n; i++) { var u = i / n, w = (Math.sin(k * 37.7 + i * 91.3) * 43758.5) % 1 * 0.16 * l; r.push([a[0] + (b[0] - a[0]) * u + nx * w, a[1] + (b[1] - a[1]) * u + ny * w]); }
    r.push(b);
    return r;
  }
  function wirkung(s, jetzt) {
    var t = jetzt - s.t, T = TUERME[s.a], f = T ? T.farbe : '120,232,255', g = Math.max(1, mass * 2.1), m = s.m, z = s.z[0], i;
    if (t < 0) return true;
    if (s.a === 'arrow' || s.a === 'gewehr') {
      if (t > 0.13) return false;
      var u = Math.min(1, t / 0.045), v = Math.max(0, u - 0.55);
      linie([[m[0] + (z[0] - m[0]) * v, m[1] + (z[1] - m[1]) * v], [m[0] + (z[0] - m[0]) * u, m[1] + (z[1] - m[1]) * u]], '214,250,255', g * (s.a === 'gewehr' ? 2.1 : 1.5), 1 - t / 0.13);
      licht(f, m[0], m[1], g * 15, 0.9 - t * 9, true);
      return true;
    }
    if (s.a === 'ice') {
      if (t > 0.42) return false;
      for (i = 0; i < 11; i++) {
        var e = Math.min(1, t * 4.4 - i * 0.05), w = Math.sin(i * 12.9 + s.n) * 0.13 * e;
        if (e <= 0) continue;
        licht(f, m[0] + (z[0] - m[0]) * e - (z[1] - m[1]) * w, m[1] + (z[1] - m[1]) * e + (z[0] - m[0]) * w, g * (4 + e * 13), (1 - t / 0.42) * 0.42);
      }
      return true;
    }
    if (s.a === 'fire') {
      var dauer = 0.62;
      if (t > dauer) return false;
      var ziel = s.z[Math.min(s.z.length - 1, Math.floor(t / dauer * s.z.length))];
      for (i = 0; i < 15; i++) {
        var q = ((i / 15 + t * 3.1) % 1), o = Math.sin(i * 7.7 + t * 21) * 0.09 * q;
        licht(q > 0.62 ? f : '170,255,240', m[0] + (ziel[0] - m[0]) * q - (ziel[1] - m[1]) * o, m[1] + (ziel[1] - m[1]) * q + (ziel[0] - m[0]) * o, g * (5 + q * 19), (1 - t / dauer) * 0.62 * (1.05 - q * 0.6));
      }
      return true;
    }
    if (s.a === 'chain') {
      if (t > 0.3) return false;
      var kette = [m].concat(s.z), a = 1 - t / 0.3;
      for (i = 1; i < kette.length; i++) {
        if (t < (i - 1) * 0.03) break;
        var pts = zacken(kette[i - 1], kette[i], s.n + i + Math.floor(t * 30));
        linie(pts, f, g * 3.4, a * 0.5);
        linie(pts, '240,234,255', g * 1.3, a);
        licht(f, kette[i][0], kette[i][1], g * 17, a * 0.8, true);
      }
      return true;
    }
    if (s.a === 'sniper') {
      if (t > 0.46) return false;
      var b = 1 - t / 0.46;
      linie([m, s.e], f, g * (1 + 5 * b), b * 0.38);
      linie([m, s.e], '244,255,252', g * (0.5 + 1.5 * b), b);
      licht(f, m[0], m[1], g * 26, b * 1.2 - 0.2, true);
      return true;
    }
    // Rakete
    if (t < s.d) {
      var k = t / s.d, hoch = Math.min(H * 0.26, 90 * g);
      for (i = 0; i < 9; i++) {
        var k2 = k - i * 0.028;
        if (k2 < 0) break;
        licht(i ? f : '200,224,255', m[0] + (z[0] - m[0]) * k2, m[1] + (z[1] - m[1]) * k2 - Math.sin(k2 * 3.1416) * hoch, g * (i ? 9 - i * 0.6 : 11), i ? 0.42 - i * 0.04 : 1, !i);
      }
      return true;
    }
    t -= s.d;
    if (t > 0.75) return false;
    var r = Math.sqrt(t / 0.75), gr = z[2];
    licht(f, z[0], z[1], gr * (0.5 + r * 1.5), 0.9 - t * 5.4, true);
    licht(f, z[0], z[1], gr * (1.1 + r * 1.6), 0.5 - t * 1.1);
    for (i = 0; i < 13; i++) {
      var wi = i * 2.4, e2 = (0.4 + (i % 4) * 0.23) * r * gr * 1.7;
      licht(f, z[0] + Math.cos(wi) * e2, z[1] + Math.sin(wi) * e2 * 0.6 - r * gr * 0.4, gr * (0.42 + r * 0.6), (1 - t / 0.75) * 0.26);
    }
    c.globalAlpha = (1 - r) * 0.95;
    c.strokeStyle = 'rgb(188,216,255)';
    c.lineWidth = g * 3 * (1 - r) + 0.5;
    c.beginPath(); c.ellipse(z[0], z[1] + gr * 0.1, gr * 2.3 * r, gr * 0.8 * r, 0, 0, 6.2832); c.stroke();
    return true;
  }
  // Abschuss wie im Spiel: der eigene Treffer schneidet, Türme zerbröseln
  function schnitt(s, jetzt) {
    var u = (jetzt - s.t) / 0.6, d = s.d, p = s.p, r = RADIUS[d.art] * d.r * p[2], o;
    if (u < 0) return true;
    if (u > 1) return false;
    if (s.wie !== 'gewehr' && !d.ring) { D.broesel(c, d.art, p[0], p[1], r, u, d.k, TUERME[s.wie].farbe); return true; }
    D.haelften(c, d.art, p[0], p[1], r, s.w, u, 5);
    c.globalCompositeOperation = 'lighter';
    for (o = 0; o < 9; o++) {
      var w = o * 0.698 + d.w, e = r * (0.8 + u * (2.6 + (o % 3)));
      linie([[p[0] + Math.cos(w) * e, p[1] + Math.sin(w) * e], [p[0] + Math.cos(w) * e * 1.28, p[1] + Math.sin(w) * e * 1.28]], '255,190,238', Math.max(1, r * 0.07), 1 - u * u);
    }
    return true;
  }
  function turm(t, jetzt) {
    var d = t.d, g = d.mass * mass, x = X(d.fuss[0]), y = Y(d.fuss[1]);
    if (!t.an) {
      // freier Bauplatz wie im Spiel: Rahmen mit Plus
      c.globalAlpha = 0.85;
      c.strokeStyle = 'rgb(120,214,240)';
      c.lineWidth = Math.max(1.2, g * 0.028);
      c.beginPath(); c.ellipse(x, y, g * 0.46, g * 0.19, 0, 0, 6.2832); c.stroke();
      c.beginPath(); c.moveTo(x - g * 0.15, y); c.lineTo(x + g * 0.15, y); c.moveTo(x, y - g * 0.06); c.lineTo(x, y + g * 0.06); c.stroke();
      c.globalAlpha = 1;
      return;
    }
    var u = Math.min(1, (jetzt - t.seit) / 0.45), k = ruhig ? 1 : 1 - Math.pow(1 - u, 3), b = d.bild, q = d.blatt;
    var x0 = X(b[0]), y0 = Y(b[1]), w = b[2] / vw * W, h = b[3] / vh * H, ruck = Math.max(0, 1 - (jetzt - t.blitz) / 0.09) * (jetzt >= t.blitz ? 1 : 0);
    c.globalAlpha = 1;
    c.drawImage(tuermeBild, q[0], q[1], q[2], q[3], x + (x0 - x) * k, y + (y0 - y) * k + ruck * g * 0.012, w * k, h * k);
    if (u < 1) {
      c.globalCompositeOperation = 'lighter';
      licht(CYAN, x, y, g * (0.4 + u), 1 - u, true);
      c.globalAlpha = (1 - u) * 0.8;
      c.fillStyle = 'rgb(150,240,255)';
      c.fillRect(x - g * 0.05 * (1 - u), y - g * 2.4, g * 0.1 * (1 - u), g * 2.4);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
    }
  }

  function male(jetzt) {
    var b = (jetzt - ton.start) / ton.spb(), hinten = [], vorn = [], weit = 0;
    schuebe.forEach(function (s) {
      s.discs.forEach(function (d) {
        if (jetzt >= d.tot) return;
        var x = wo(d, b);
        if (x < 0.2) return;
        if (x >= ENDE - 6) { d.tot = jetzt; d.leben = 0; schwelle = jetzt; return; }
        if (x > weit) weit = x;
        var p = ort(x, d.u, d.h);
        if (p[0] < -60 || p[0] > W + 60 || p[1] > H + 60) return;
        (x < VORN ? hinten : vorn).push([p[2], d, p, x]);
      });
    });
    front += (weit > front ? 1 : -1) * Math.min(Math.abs(weit - front), (weit > front ? 0.9 : 0.55));
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    ganz(grund);
    c.save(); flaeche(front + 1.5); c.clip(); ganz(feind); c.restore();
    // die Front selbst: ein Lichtstrich quer über die Bahn
    var fs = Math.min(front + 1.5, ENDE - 1), fp = ort(fs, 1.34, 0.02), fq = ort(fs, -1.34, 0.02);
    c.globalCompositeOperation = 'lighter';
    if (front > 2 && !stege.some(function (s) { return drin(s, (fp[0] / W) * vw + vx, (fp[1] / H) * vh + vy); })) {
      linie([fp, fq], '255,42,191', Math.max(3, fp[2] * 0.16), 0.28);
      linie([fp, fq], '255,150,226', Math.max(1.2, fp[2] * 0.035), 0.9);
    }
    // hintere Bahnen, danach die Plattformen wieder darüber
    hinten.sort(function (p, q) { return p[0] - q[0]; });
    c.globalAlpha = 0.6;
    hinten.forEach(function (q) { schweif(q[1], q[3], q[2]); });
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    hinten.forEach(function (q) { disc(q[1], q[2], jetzt); });
    stege.forEach(function (s) {
      c.save(); c.beginPath();
      s.forEach(function (p) { c.lineTo(X(p[0]), Y(p[1])); });
      c.closePath(); c.clip(); ganz(grund); ganz(feind); c.restore();
    });
    // Portal leuchtet, wenn ein Schub herauskommt
    var g0 = B.tore[0], gl = Math.max(0, 1 - (jetzt - tor) / 0.9);
    c.globalCompositeOperation = 'lighter';
    if (jetzt >= tor) licht(MAG, X(g0[0]), Y(g0[1] - 0.13), g0[2] * mass * 3.4, gl * 0.55);
    c.globalAlpha = 0.6;
    vorn.forEach(function (q) { schweif(q[1], q[3], q[2]); });
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    // Türme und Discs von hinten nach vorn
    FOLGE.forEach(function (a) { vorn.push([tuerme[a].d.mass * mass, null, tuerme[a]]); });
    vorn.sort(function (p, q) { return p[0] - q[0]; });
    vorn.forEach(function (q) {
      if (!q[1]) { turm(q[2], jetzt); return; }
      disc(q[1], q[2], jetzt);
      if (jetzt - q[1].frost > 0 && jetzt - q[1].frost < 0.8 || jetzt - (q[1].treffer || -9) > 0 && jetzt - q[1].treffer < 0.12) {
        c.globalCompositeOperation = 'lighter';
        licht(TUERME.ice.farbe, q[2][0], q[2][1], RADIUS[q[1].art] * q[1].r * q[2][2] * 1.5, 0.5);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }
    });
    schnitte = schnitte.filter(function (s) { return schnitt(s, jetzt); });
    c.globalCompositeOperation = 'lighter';
    schuesse = schuesse.filter(function (s) { return wirkung(s, jetzt); });
    // die Schwelle der Zuflucht flammt auf, wenn etwas durchkommt
    var sl = B.schwelle[0], sa = Math.max(0, 1 - (jetzt - schwelle) / 0.5);
    if (sa > 0) linie([[X(sl[0]), Y(sl[1])], [X(sl[2]), Y(sl[3])]], MAG, 9 * mass * 2, sa);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }

  // --- Ablauf -------------------------------------------------------------------
  var laeuft = false, sicht = false, letzterSchritt = -1, wach = !ruhig;      // ruhige Darstellung: steht still, bis jemand die Bühne bedient
  function bild_auf_bild() {
    if (!laeuft) return;
    requestAnimationFrame(bild_auf_bild);
    var jetzt = ton.jetzt(), b = (jetzt - ton.start) / ton.spb();
    if (Math.abs(b * 4 - naechster16) > 24) anfang();                  // war nicht zu sehen oder die Uhr sprang
    while (ton.zeit(naechster16) < jetzt + 0.14) {
      var n = naechster16++, s16 = ((n % 16) + 16) % 16;
      if (s16 === 0) {
        if (auftritt.length && ton.an && n >= auftritt[0][1]) schalte(auftritt.shift()[0], true, ton.zeit(n));
        schub(naechsterTakt++);
        tor = ton.zeit(n);
        schuebe = schuebe.filter(function (s) { return s.b > n / 4 - 80 && s.discs.some(function (d) { return d.leben > 0 || d.tot > jetzt - 1; }); });
      }
      FOLGE.forEach(function (a) { if (tuerme[a].an && tuerme[a].muster[s16]) feuer(a, n); });
      if (zeiger && n % 2 === 0) schiess(zeiger);
      delete scherben[n - 8];
    }
    if (!blind) male(jetzt);
    FOLGE.forEach(function (a) { var t = tuerme[a], f = jetzt >= t.blitz && jetzt < t.blitz + 0.11; if (f !== t.hell) { t.hell = f; t.reihe.classList.toggle('feuert', f); } });
    var jetzt16 = ((Math.floor(b * 4) % 16) + 16) % 16;
    if (jetzt16 !== letzterSchritt) { letzterSchritt = jetzt16; zeige(jetzt16); }
  }
  function los() {
    var soll = bereit && sicht && !document.hidden;
    if (soll && !wach) { groesse(); anfang(); if (!blind) male(ton.jetzt()); return; }
    if (soll && !laeuft) { laeuft = true; groesse(); requestAnimationFrame(bild_auf_bild); }
    if (!soll) laeuft = false;
  }

  function wecke() { if (!wach) { wach = true; los(); } }
  [bild, pult, document.getElementById('ton')].forEach(function (e) { e.addEventListener('click', wecke); });

  // --- Schrittpult --------------------------------------------------------------
  var spalten = [];
  for (var q = 0; q < 16; q++) spalten.push([]);
  FOLGE.forEach(function (a) {
    var t = tuerme[a], r = document.createElement('div'), k = document.createElement('button'), im = new Image(), n = document.createElement('span'), f = document.createElement('div');
    r.className = 'reihe';
    r.style.setProperty('--f', 'rgb(' + TUERME[a].farbe + ')');
    k.type = 'button';
    im.src = 'img/turm_' + a + '.webp'; im.alt = ''; im.loading = 'lazy'; im.width = im.height = 50;
    n.dataset.t = 't_' + a;
    k.append(im, n);
    k.addEventListener('click', function () { auftritt = []; schalte(a, !t.an); });
    f.className = 'schritte';
    t.felder = [];
    for (var i = 0; i < 16; i++) (function (i) {
      var s = document.createElement('button');
      s.type = 'button';
      s.addEventListener('click', function () { auftritt = []; t.muster[i] = !t.muster[i]; zeichne(); if (!t.an && t.muster[i]) schalte(a, true); });
      f.append(s); t.felder.push(s); spalten[i].push(s);
    })(i);
    r.append(k, f);
    pult.append(r);
    t.knopf = k; t.reihe = r;
  });
  function zeige(j) {
    for (var i = 0; i < 16; i++) for (var k = 0; k < spalten[i].length; k++) spalten[i][k].classList.toggle('jetzt', i === j);
  }
  function zeichne() {
    FOLGE.forEach(function (a) {
      var t = tuerme[a], name = NW.t('t_' + a);
      t.knopf.setAttribute('aria-pressed', t.an);
      t.knopf.lastChild.textContent = name;
      t.reihe.classList.toggle('an', t.an);
      t.felder.forEach(function (f, i) {
        f.setAttribute('aria-pressed', t.muster[i]);
        f.setAttribute('aria-label', name + ', ' + NW.t('schritt') + ' ' + (i + 1));
      });
    });
  }
  // Lage der Musik nach der Zahl der Türme: ohne Türme ruhig, dann Kick und Bass, ab vier das ganze Stück
  function stufe() { var n = zahlAn(); return n === 0 ? 0 : n < 4 ? 1 : 2; }
  function schalte(a, an, wann) {
    var t = tuerme[a];
    t.an = an;
    t.seit = wann || ton.jetzt();
    if (an) { t.solo = t.seit + 6 * ton.spb(); ton.platz(5 * ton.spb()); }   // der Neue ist gut einen Takt lang deutlich zu hören
    ton.stelleStufe(auftritt.length ? 1 : stufe());
    zeichne();
  }
  // Erstes Einschalten: ein Takt nur Kick und Bass, dann setzt mit jedem Takt ein Turm ein
  var auftritt = [], neu = true;
  function beginne() {
    if (!neu) return;
    neu = false;
    auftritt = FOLGE.filter(function (a) { return tuerme[a].an; }).map(function (a, i) { tuerme[a].an = false; return [a, 16 * (i + 1)]; });
    ton.stelleStufe(auftritt.length ? 1 : 0);
    zeichne();
  }
  document.getElementById('pult-neu').addEventListener('click', function () { FOLGE.forEach(function (a) { tuerme[a].muster = marken(a); }); zeichne(); });
  document.addEventListener('sprache', zeichne);
  document.addEventListener('takt-neu', function () { if (bereit) anfang(); });

  // --- Ton ------------------------------------------------------------------------
  var knopf = document.getElementById('ton'), schrift = knopf.querySelector('[data-t]');
  function beschrifte(k) { schrift.dataset.t = k; schrift.textContent = NW.t(k); }
  knopf.addEventListener('click', function () {
    if (ton.an) { ton.ausschalten(); knopf.setAttribute('aria-pressed', false); beschrifte('ton_an'); return; }
    beschrifte('ton_laedt');
    ton.ein().then(function () { knopf.setAttribute('aria-pressed', true); beschrifte('ton_aus'); beginne(); }, function () { beschrifte('ton_fehlt'); });
  });
  var regler = document.getElementById('laut');
  regler.value = ton.musik * 100;
  regler.addEventListener('input', function () { ton.stelleMusik(regler.value / 100); });
  var musik = document.getElementById('musik');
  musik.addEventListener('change', function () {
    if (ton.an) beschrifte('ton_laedt');
    ton.stelleWelt(+musik.value).then(function () { beschrifte(ton.an ? 'ton_aus' : 'ton_an'); }, function () { beschrifte('ton_fehlt'); });
  });

  zeichne();
  ['arrow', 'chain', 'mortar'].forEach(function (a) { tuerme[a].an = true; });
  ton.stufe = stufe();
  zeichne();
  // zu sehen heißt: Bild oder Pult, man schaltet auch, wenn das Bild schon hinausgeschoben ist
  var teile = {};
  var wache = new IntersectionObserver(function (e) {
    e.forEach(function (x) { teile[x.target.id] = x.isIntersecting; });
    sicht = !!(teile['buehne-bild'] || teile.pult);
    if (sicht) lade();
    ton.nah('buehne', sicht);
    los();
  }, { rootMargin: '120px' });
  wache.observe(bild); wache.observe(pult);
  document.addEventListener('visibilitychange', los);
  new ResizeObserver(function () { groesse(); if (!wach) los(); }).observe(bild);
  NW.buehne = { zustand: function () { return { schuebe: schuebe.length, discs: schuebe.reduce(function (n, s) { return n + s.discs.filter(function (d) { return d.leben > 0; }).length; }, 0), front: front, vorn: VORN, ende: ENDE }; } };
})();
