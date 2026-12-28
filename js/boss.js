// Der Boss als Schwarm: 64 bis 136 Discs bilden eine große Form um den Kern. Wer klickt oder hält, schießt ein Loch
// hinein und trifft dann den weißen Ring. Figuren und Kerne kommen aus dem Spiel (boss_daten.js, tools/dev/web_figures.gd).
(function () {
  var NW = window.NW, B = window.NW_BOSS, D = NW.discs, bild = document.getElementById('boss'), stand = document.getElementById('boss-stand');
  if (!bild || !B) return;
  var c = bild.getContext('2d', { alpha: false }), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FOLGE = [
    { k: 'puls', welt: 1, art: 1, r: 0.5, grund: [6, 26, 32] },
    { k: 'vey', welt: 1, art: 1, r: 0.62, grund: [6, 26, 32] },
    { k: 'kael', welt: 2, art: 2, r: 0.66, grund: [6, 13, 34] },
    { k: 'orun', welt: 3, art: 0, r: 0.6, grund: [14, 8, 34] },
    { k: 'kern', welt: 4, art: 3, r: 0.72, grund: [30, 10, 6] }
  ];
  var KERN_TREFFER = 22;
  var W = 0, H = 0, cx = 0, cy = 0, mass = 1, sicht = false, laeuft = false, nr = 0, boss = null, besiegt = 0, letzter = null, blick = [0, 0], soll = [0, 0];
  var fest = [];                                    // Splitter und Lichter

  function hol(n) { var b = new Image(); b.decoding = 'async'; b.src = 'img/' + n; return b; }
  function bereit(b) { return b && b.complete && b.naturalWidth > 0; }
  function neu(i) {
    var f = FOLGE[i], d = B[f.k];
    boss = { f: f, d: d, seit: uhr(), leben: KERN_TREFFER, tot: 0, blitz: -9, wo: [], da: new Float32Array(d.n).fill(1), weg: 0 };
    boss.grund = hol('stadt_' + f.welt + '.jpg');
    boss.kern = hol('kern_' + f.k + '.webp');
    sage();
  }
  function uhr() { return performance.now() / 1000; }
  function schlag() { return NW.ton ? NW.ton.schlag() : uhr() * 2.05; }
  function sage() {
    if (!boss) return;
    var n = NW.t(boss.f.k);
    stand.textContent = besiegt >= FOLGE.length && boss.tot ? NW.t('boss_alle') : boss.tot ? n + ' ' + NW.t('boss_tot') : n + '\n' + NW.t('boss_von').replace('{n}', nr + 1) + (letzter ? '' : ' · ' + NW.t('boss_los'));
  }
  document.addEventListener('sprache', sage);

  function licht(f, x, y, r, a) { D.licht(c, f, x, y, r, a, true); }

  function groesse() {
    var r = bild.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 1.75);
    if (!r.width || !r.height) return;
    W = bild.width = Math.round(r.width * d); H = bild.height = Math.round(r.height * d);
    var hoch = W / H < 1.05;
    mass = Math.min(hoch ? W / 6.6 : W / 9.2, H / 6.4, hoch ? 1e4 : (W - 475 * d) / 6.6);   // Bildpunkte je Feld in der Ebene des Kerns; quer bleibt links der Text frei
    cx = hoch ? W * 0.5 : Math.min(W * 0.66, W - 3.5 * mass); cy = H * (hoch ? 0.63 : 0.52);
  }

  // Lage jeder Disc: Achse der Figur im Raum, Umlauf nach der Uhr, zwischen zwei Figuren weich gemischt
  function achse(a) {
    if (a >= 2.5) return [[1, 0, 0], [0, 1, 0]];                              // quer: Achse waagrecht, u nach oben
    var w = a * Math.PI / 2 * 0.86;                                           // 0 zum Betrachter, 1 nach oben
    return [[0, Math.sin(w), Math.cos(w)], [1, 0, 0]];
  }
  function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function figur(f, i, zeit) {
    var r = f.rows, j = i * 5, A = f.A || (f.A = achse(f.axis)), u = A[1], v = f.V || (f.V = kreuz(A[0], u)), w = r[j + 2] + r[j + 3] * zeit, cw = Math.cos(w), sw = Math.sin(w);
    var x = u[0] * cw + v[0] * sw, y = u[1] * cw + v[1] * sw, z = u[2] * cw + v[2] * sw, k = Math.cos(r[j + 4]), s = Math.sin(r[j + 4]), q = r[j + 1], l = r[j];
    return [x * q + A[0][0] * l, y * q + A[0][1] * l, z * q + A[0][2] * l, x * k + A[0][0] * s, y * k + A[0][1] * s, z * k + A[0][2] * s];
  }
  function weich(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  function bau(jetzt) {
    var b = boss, d = b.d, t = jetzt - b.seit, bt = schlag(), zeit = ruhig ? 1.2 : jetzt * 0.55, ein = weich(t / 1.5), i, p, q, m, o = [];
    // alle acht Schläge wechselt die Form, im Takt der Musik
    var ph = ((bt / 8) % 2 + 2) % 2, k = ruhig ? 0 : ph < 1 ? weich((ph - 0.84) / 0.16) : 1 - weich((ph - 1.84) / 0.16);
    var cb = Math.cos(blick[0]), sb = Math.sin(blick[0]), cn = Math.cos(blick[1]), sn = Math.sin(blick[1]);
    var stoss = 1 + (ruhig ? 0 : 0.035 * Math.pow(1 - ((bt % 1) + 1) % 1, 3)), tot = b.tot ? jetzt - b.tot : 0;
    for (i = 0; i < d.n; i++) {
      if (b.da[i] <= 0) { b.wo[i] = null; continue; }
      p = figur(d.figs[0], i, zeit); q = figur(d.figs[1], i, zeit);
      for (m = 0; m < 6; m++) p[m] += (q[m] - p[m]) * k;
      // hereinfliegen: aus der Tiefe, jede Disc etwas später
      var e = weich(ein * 1.7 - (i % 17) / 17 * 0.7), w = 1 + (1 - e) * 2.4 + (tot ? tot * (1.6 + (i % 7) * 0.5) : 0);
      var x = p[0] * w * stoss, y = p[1] * w * stoss - tot * tot * 1.2, z = p[2] * w * stoss - (1 - e) * 9;
      var x1 = x * cb + z * sb, z1 = -x * sb + z * cb, y1 = y * cn - z1 * sn, z2 = y * sn + z1 * cn;
      var n0 = p[3] * cb + p[5] * sb, n2 = -p[3] * sb + p[5] * cb, n1 = p[4] * cn - n2 * sn, n3 = p[4] * sn + n2 * cn;
      var l = Math.hypot(n0, n1, n3) || 1, s = 8.5 / Math.max(1.5, 8.5 - z2);
      b.wo[i] = [cx + x1 * mass * s, cy - y1 * mass * s, z2, B.r * 1.16 * mass * s, n0 / l, n1 / l, n3 / l, i, Math.min(1, e * 1.4) * (tot ? Math.max(0, 1 - tot / 1.5) : 1)];
      o.push(b.wo[i]);
    }
    o.sort(function (a, e2) { return a[2] - e2[2]; });
    return o;
  }

  function male(jetzt) {
    var b = boss, f = b.f, g = f.grund, i;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.fillStyle = 'rgb(' + g.join() + ')'; c.fillRect(0, 0, W, H);
    if (bereit(b.grund)) {
      var s = Math.max(W * 1.06 / b.grund.width, H * 1.06 / b.grund.height), bw = b.grund.width * s, bh = b.grund.height * s;
      c.drawImage(b.grund, (W - bw) / 2 - blick[0] * W * 0.05, (H - bh) / 2 - blick[1] * H * 0.06, bw, bh);
      var v = c.createLinearGradient(0, 0, W, 0), hoch = W / H < 1.05;
      if (hoch) v = c.createLinearGradient(0, 0, 0, H);
      v.addColorStop(0, 'rgba(' + g.join() + ',.93)'); v.addColorStop(hoch ? 0.34 : 0.42, 'rgba(' + g.join() + ',.5)'); v.addColorStop(1, 'rgba(' + g.join() + ',.3)');
      c.fillStyle = v; c.fillRect(0, 0, W, H);
    }
    var o = bau(jetzt), tot = b.tot ? jetzt - b.tot : 0, kern = false;
    function maleKern() {
      kern = true;
      var r = f.r * mass * (1 + Math.max(0, 1 - (jetzt - b.blitz) / 0.12) * 0.08) * (tot ? Math.max(0, 1 - tot / 0.25) : 1) * weich((jetzt - b.seit) / 0.8);
      if (r < 1) return;
      c.globalCompositeOperation = 'lighter';
      licht('255,42,191', cx, cy, r * 2.6, 0.5);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      if (bereit(b.kern)) { var kw = r * 2.1, kh = kw * b.kern.height / b.kern.width; c.drawImage(b.kern, cx - kw / 2, cy - kh / 2, kw, kh); }
      c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, r * 0.075);
      c.beginPath(); c.arc(cx, cy, r * 1.16, -Math.PI / 2, -Math.PI / 2 + 6.2832 * Math.max(0, b.leben) / KERN_TREFFER); c.stroke();
      if (jetzt - b.blitz < 0.12) { c.globalCompositeOperation = 'lighter'; licht('24,210,255', cx, cy, r * 1.8, 1 - (jetzt - b.blitz) / 0.12); c.globalCompositeOperation = 'source-over'; }
    }
    for (i = 0; i < o.length; i++) { if (!kern && o[i][2] > 0) maleKern(); D.male(c, f.art, o[i][0], o[i][1], o[i][3], o[i][4], o[i][5], o[i][6], o[i][8]); }
    if (!kern) maleKern();
    c.globalAlpha = 1;
    fest = fest.filter(function (s2) { return splitter(s2, jetzt); });
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setTransform(1, 0, 0, 1, 0, 0);
    if (b.tot && tot > 2.2) { nr = (nr + 1) % FOLGE.length; if (!nr) besiegt = 0; neu(nr); }
  }
  function splitter(s, jetzt) {
    var t = jetzt - s.t, u = t / s.d;
    if (t < 0) return true;
    if (u > 1) return false;
    if (s.art === 'schuss') {
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - u; c.strokeStyle = 'rgb(200,246,255)'; c.lineWidth = Math.max(1.5, mass * 0.035);
      var a = Math.max(0, Math.min(1, t / 0.05) - 0.5), e = Math.min(1, t / 0.05);
      c.beginPath(); c.moveTo(s.v[0] + (s.z[0] - s.v[0]) * a, s.v[1] + (s.z[1] - s.v[1]) * a); c.lineTo(s.v[0] + (s.z[0] - s.v[0]) * e, s.v[1] + (s.z[1] - s.v[1]) * e); c.stroke();
      return true;
    }
    if (s.art === 'knall') {
      c.globalCompositeOperation = 'lighter';
      licht('24,210,255', s.z[0], s.z[1], mass * (1 + u * 4.4), (1 - u) * 0.9);
      c.globalAlpha = (1 - u) * 0.9; c.strokeStyle = 'rgb(190,244,255)'; c.lineWidth = mass * 0.12 * (1 - u) + 1;
      c.beginPath(); c.arc(s.z[0], s.z[1], mass * (0.6 + u * 4), 0, 6.2832); c.stroke();
      return true;
    }
    var q = s.q;
    D.haelften(c, s.form, q[0], q[1], q[3], s.dr, u, Math.min(8, Math.round(Math.acos(Math.min(1, Math.abs(q[6]))) / 1.5708 * 12)), s.w[0], s.w[1]);
    return true;
  }

  // --- Schießen -----------------------------------------------------------------
  var druck = null, folgeSchuss = 0;
  function ort(e) { var r = bild.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  function schiess(p, jetzt) {
    var b = boss, von = [W * 0.94, H * 1.05], best = null, i, q, nah = [];
    if (b.tot || jetzt - b.seit < 0.9) return;
    if (!letzter) { letzter = true; sage(); }
    var t = NW.ton;
    if (t && t.an) t.klang('gewehr', t.jetzt() + 0.07, 0.8, 0.4, 0);
    fest.push({ art: 'schuss', t: jetzt, d: 0.12, v: von, z: p });
    for (i = 0; i < b.wo.length; i++) {
      q = b.wo[i];
      if (!q) continue;
      var e = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (e < q[3] * 1.05 && (!best || q[2] > best[2])) best = q;
      if (e < q[3] * 2.5) nah.push([e, q]);
    }
    var imKern = Math.hypot(p[0] - cx, p[1] - cy) < b.f.r * mass * 1.2;
    if (best && (best[2] > 0 || !imKern)) {
      // die getroffene Disc und die nächste daneben, sonst dauert das Loch zu lange
      nah.sort(function (a, e2) { return a[0] - e2[0]; });
      nah.slice(0, 2).forEach(function (n, j) {
        q = n[1];
        if (n !== nah[0] && Math.abs(q[2] - best[2]) > 0.9) return;
        b.da[q[7]] = 0; b.weg++;
        fest.push({ art: 'schnitt', t: jetzt + j * 0.03, d: 0.7, q: q.slice(), form: b.f.art, dr: Math.atan2(q[1] - von[1], q[0] - von[0]), w: [(q[0] - cx) * 0.5, (q[1] - cy) * 0.5] });
      });
      if (t && t.an) t.klang('glas', t.zeit(Math.floor(t.schlag() * 4) + 1), 1.2, 0.2, b.weg % 3);
    } else if (imKern) {
      b.leben--; b.blitz = jetzt;
      if (t && t.an) t.klang(b.leben > 0 ? 'kern' : 'ende', t.zeit(Math.floor(t.schlag() * 4) + 1), 1, 0.2, 0);
      if (b.leben <= 0) { b.tot = jetzt; besiegt++; fest.push({ art: 'knall', t: jetzt, d: 0.9, z: [cx, cy] }); sage(); }
    }
  }
  bild.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    druck = ort(e); folgeSchuss = uhr() + 0.12;
    schiess(druck, uhr());
    if (e.pointerType === 'mouse') { try { bild.setPointerCapture(e.pointerId); } catch (x) { } }
  });
  bild.addEventListener('pointermove', function (e) {
    var p = ort(e);
    if (druck) druck = p;
    if (e.pointerType === 'mouse') soll = [(p[0] / W - 0.5) * 0.7, (p[1] / H - 0.5) * 0.4];
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { bild.addEventListener(n, function () { druck = null; }); });
  bild.addEventListener('contextmenu', function (e) { if (druck) e.preventDefault(); });

  function schritt() {
    if (!laeuft) return;
    requestAnimationFrame(schritt);
    var jetzt = uhr();
    if (!D.da()) return;
    if (!ruhig) { blick[0] += (soll[0] + Math.sin(jetzt * 0.31) * 0.12 - blick[0]) * 0.06; blick[1] += (soll[1] + Math.sin(jetzt * 0.23) * 0.06 - blick[1]) * 0.06; }
    if (druck && jetzt > folgeSchuss) { folgeSchuss = jetzt + 0.115; schiess(druck, jetzt); }
    male(jetzt);
  }
  function los() {
    var an = sicht && !document.hidden;
    if (an && !laeuft) { laeuft = true; D.lade(); if (!boss) neu(0); groesse(); requestAnimationFrame(schritt); }
    if (!an) laeuft = false;
  }
  new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (NW.ton) NW.ton.nah('boss', sicht); los(); }, { rootMargin: '80px' }).observe(bild);
  document.addEventListener('visibilitychange', los);
  new ResizeObserver(groesse).observe(bild);
  NW.boss = { zeige: function (i) { nr = i; neu(i); }, stand: function () { return boss && { k: boss.f.k, weg: boss.weg, leben: boss.leben, tot: boss.tot, wo: [cx, cy, W, H] }; } };
})();
