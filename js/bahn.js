// Lichtbahn: ein Weg aus Glas und Metall läuft durch die ganze Seite. Wie im Spiel zeigen die Leisten, wer die Linie hält:
// was schon gelesen ist, leuchtet cyan, davor kommen die Discs auf magentafarbener Bahn entgegen und zerspringen an der Front.
// Die Leinwand liegt in der Seite (nicht fest im Fenster) und wandert mit, so rollt sie ohne Versatz mit dem Inhalt.
(function () {
  var NW = window.NW, D = NW.discs, bild = document.getElementById('bahn'), main = document.querySelector('main');
  if (!bild || !main) return;
  var c = bild.getContext('2d'), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, VH = 0, d = 1, B = 150, S = [], G = [], front = 0, zeit = 0, vorher = 0, laeuft = false, sicht = false, gekappt = -1, weg = {}, schnitte = [], h = 0;
  var TEMPO = 190, ABSTAND = 46;                    // Bildpunkte je Sekunde; Weg zwischen zwei Discs

  // --- Verlauf --------------------------------------------------------------
  function kasten(q) {
    var e = document.querySelector(q);
    if (!e) return { l: 0, r: W, t: 0, b: 0, m: W / 2, h: 0 };
    var r = e.getBoundingClientRect(), o = main.getBoundingClientRect().top;
    return { l: r.left, r: r.right, t: r.top - o, b: r.bottom - o, m: (r.left + r.right) / 2, h: r.height };
  }
  // Eckpunkte des Wegs aus der Lage der Abschnitte: quer durch die Lücken, sonst neben oder hinter den Inhalten
  function ecken() {
    var film = kasten('.film'), rahmen = kasten('.film-rahmen'), takt = kasten('.takt'), buehne = kasten('.buehne'), fuss = kasten('.pult-kasten'), kampf = kasten('.kampf'), kt = kasten('.kampf-text'),
      kb = kasten('.kampf-bild'), fallen = kasten('.fallen'), reihe = kasten('.fallen-reihe'), bosse = kasten('.bosse'), bilder = kasten('.bilder'), rolle = kasten('.rolle'),
      ende = kasten('.ende'), eng = W < 961, rechts = Math.max(rahmen.r + B * 0.42, W - B * 0.62), rand = eng ? W - 4 : W * 0.87;
    if (eng) {
      var ft = kasten('.fallen h2'), q1 = (fuss.b + kb.t) / 2, q2 = (kt.b + ft.t) / 2, q3 = (reihe.b + bosse.t) / 2, links = -B * 0.12;
      return [[W * 0.5, -80], [W * 0.5, film.t + B * 1.1], [rand, film.t + B * 1.1], [rand, q1], [links, q1], [links, q2], [rand, q2],
        [rand, q3], [W * 0.4, q3], [W * 0.4, bosse.t + 200], [rand, bosse.b - 200], [rand, ende.t + ende.h * 0.4]];
    }
    return [[W * 0.42, -120], [W * 0.42, film.t + (rahmen.t - film.t) * 0.42], [rechts, film.t + (rahmen.t - film.t) * 0.62], [rechts, film.b + 260], [rand, film.b + 460], [rand, buehne.t + 220],
      [W * 0.12, buehne.b - 200], [W * 0.12, fuss.b + (kt.t - fuss.b) * 0.40], [kb.m, fuss.b + (kt.t - fuss.b) * 0.56], [kb.m, reihe.t + B * 0.95], [-B * 2, reihe.t + B * 0.95],
      [-B * 2, bosse.t + 200], [W * 0.66, bosse.b - 200], [W * 0.66, rolle.t + 160], [W * 0.3, rolle.b - 160], [W * 0.3, rolle.b + (ende.t - rolle.b) * 0.42], [ende.m, rolle.b + (ende.t - rolle.b) * 0.6],
      [ende.m, ende.t + ende.h * 0.5]];
  }
  // Ecken ausrunden und in kurze Stücke teilen: [x, y, Richtung x, Richtung y, Länge]
  function runde(P, R) {
    var o = [], i, j, n, a = P[0];
    function zu(x, y) { var l = o[o.length - 1]; if (!l || Math.hypot(x - l[0], y - l[1]) > 0.5) o.push([x, y, 0, 0, 0]); }
    function linie(p, q) { n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 16)); for (j = 1; j <= n; j++) zu(p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n); }
    zu(a[0], a[1]);
    for (i = 1; i < P.length - 1; i++) {
      var p = P[i], l1 = Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]), l2 = Math.hypot(P[i + 1][0] - p[0], P[i + 1][1] - p[1]);
      var u = [(p[0] - P[i - 1][0]) / l1, (p[1] - P[i - 1][1]) / l1], v = [(P[i + 1][0] - p[0]) / l2, (P[i + 1][1] - p[1]) / l2];
      var w = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])));
      if (w < 0.03) { linie(a, p); a = p; continue; }
      var t = Math.min(R * Math.tan(w / 2), l1 * 0.5, l2 * 0.5), r = t / Math.tan(w / 2), s = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : -1;
      var A = [p[0] - u[0] * t, p[1] - u[1] * t], M = [A[0] - u[1] * r * s, A[1] + u[0] * r * s], w0 = Math.atan2(A[1] - M[1], A[0] - M[0]);
      linie(a, A);
      n = Math.max(2, Math.ceil(r * w / 12));
      for (j = 1; j <= n; j++) zu(M[0] + Math.cos(w0 + s * w * j / n) * r, M[1] + Math.sin(w0 + s * w * j / n) * r);
      a = [p[0] + v[0] * t, p[1] + v[1] * t];
    }
    linie(a, P[P.length - 1]);
    for (i = 0; i < o.length; i++) {
      var q0 = o[Math.max(0, i - 1)], q1 = o[Math.min(o.length - 1, i + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1;
      o[i][2] = (q1[0] - q0[0]) / l; o[i][3] = (q1[1] - q0[1]) / l;
      if (i) o[i][4] = o[i - 1][4] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]);
    }
    return o;
  }
  // Höhe in der Seite → Stelle auf dem Weg: auf senkrechten Stücken gleich, quer läuft die Front in einem Zug hinüber
  function eiche() {
    var i = 0, j, n = S.length, k;
    G = new Array(n);
    while (i < n) {
      if (S[i][3] > 0.92) { G[i] = S[i][1]; i++; continue; }
      j = i;
      var sum = [0];
      while (j < n && S[j][3] <= 0.92) { sum.push(sum[sum.length - 1] + Math.max(S[j][3], 0.16) * 16); j++; }
      var g0 = i ? G[i - 1] : S[0][1], g1 = j < n ? S[j][1] : g0 + sum[sum.length - 1];
      for (k = i; k < j; k++) G[k] = g0 + (g1 - g0) * sum[k - i + 1] / (sum[sum.length - 1] + 16);
      i = j;
    }
    for (i = 1; i < n; i++) if (G[i] < G[i - 1] + 0.01) G[i] = G[i - 1] + 0.01;
  }
  function suche(feld, wert) { var a = 0, b = S.length - 1; while (a < b) { var m = (a + b) >> 1; if (feld(m) < wert) a = m + 1; else b = m; } return a; }
  function laenge(i) { return S[i][4]; }
  function stelle(y) { var i = suche(function (k) { return G[k]; }, y), p = Math.max(1, i), k = Math.max(0, Math.min(1, (y - G[p - 1]) / (G[p] - G[p - 1] || 1))); return S[p - 1][4] + (S[p][4] - S[p - 1][4]) * k; }
  function ort(s, quer) {
    var i = Math.max(1, suche(laenge, s)), a = S[i - 1], b = S[i], k = Math.max(0, Math.min(1, (s - a[4]) / (b[4] - a[4] || 1)));
    var tx = a[2] + (b[2] - a[2]) * k, ty = a[3] + (b[3] - a[3]) * k;
    return [a[0] + (b[0] - a[0]) * k - ty * quer, a[1] + (b[1] - a[1]) * k + tx * quer, tx, ty];
  }

  function bau() {
    W = document.documentElement.clientWidth; VH = window.innerHeight;
    d = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 1.25);
    B = W < 961 ? Math.max(36, W * 0.09) : Math.min(136, W * 0.094);
    h = Math.round(VH * 1.5);
    bild.width = Math.round(W * d); bild.height = Math.round(h * d);
    bild.style.width = W + 'px'; bild.style.height = h + 'px';
    S = runde(ecken(), B * 1.02);
    eiche();
    male();
  }

  // --- Discs: unendlicher Strom, die i-te liegt bei i · Abstand − Zeit · Tempo ------
  function zufall(i, k) { var x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
  function lage(i) { return i * ABSTAND + zufall(i, 1) * ABSTAND * 0.7 - zeit * TEMPO; }
  function gibt(i) { return ((i % 13) + 13) % 13 < 8 && !weg[i]; }          // Trupps mit Lücken dazwischen
  function gestalt(i) {
    var f = Math.floor(i / 13), art = [0, 1, 0, 2][((f % 4) + 4) % 4], gr = B * (W < 700 ? 0.17 : 0.12) * (0.9 + zufall(i, 3) * 0.25);
    return { art: art, r: gr, quer: Math.sin(i * 1.9 + f) * B * 0.27 };
  }
  function kappe(i, s) {
    var g = gestalt(i), p = ort(s, g.quer), top = verschub();
    if (p[1] > top && p[1] < top + h && schnitte.length < 26) schnitte.push({ t: zeit, p: p, g: g, w: Math.atan2(p[3], p[2]) + (zufall(i, 5) - 0.5) * 1.6 });
  }

  // --- Zeichnen ----------------------------------------------------------------
  function verschub() { return Math.max(0, Math.min(main.offsetHeight - h, window.scrollY - main.offsetTop - VH * 0.25)); }
  function zug(i0, i1, quer) {
    c.beginPath();
    for (var i = i0; i <= i1; i++) c.lineTo(S[i][0] - S[i][3] * quer, S[i][1] + S[i][2] * quer);
  }
  function strich(farbe, breit) { c.strokeStyle = farbe; c.lineWidth = breit; c.stroke(); }
  function male() {
    if (!S.length) return;
    var top = verschub(), i0 = 0, i1 = S.length - 1, i, o;
    bild.style.transform = 'translateY(' + top + 'px)';
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, bild.width, bild.height);
    while (i0 < i1 && G[i0] < top - 400) i0++;
    while (i1 > i0 && G[i1] > top + h + 400) i1--;
    if (i1 - i0 < 2) return;
    c.setTransform(d, 0, 0, d, 0, -top * d);
    c.lineJoin = 'round'; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    // Körper: dunkle Seitenwand, Metallrand, Glas
    c.save(); c.translate(0, B * 0.13); zug(i0, i1, 0); strich('#04070b', B); c.restore();
    c.save(); c.translate(0, B * 0.05); zug(i0, i1, 0); strich('#151d26', B); c.restore();
    zug(i0, i1, 0); strich('#33404c', B); strich('#51626f', B * 0.985); strich('#26313b', B * 0.955); strich('#0a0f16', B * 0.80);
    // Fugen quer über das Glas
    c.beginPath();
    for (i = i0; i <= i1; i++) {
      if (Math.floor(S[i][4] / 96) === Math.floor(S[Math.max(0, i - 1)][4] / 96)) continue;
      c.moveTo(S[i][0] - S[i][3] * B * 0.39, S[i][1] + S[i][2] * B * 0.39); c.lineTo(S[i][0] + S[i][3] * B * 0.39, S[i][1] - S[i][2] * B * 0.39);
    }
    strich('rgba(150,190,214,.09)', 1.5);
    // Leisten: hinter der Front cyan, davor magenta
    var f = Math.max(i0, Math.min(i1, suche(laenge, front)));
    c.lineJoin = 'round';
    [[i0, f, '24,210,255', '196,246,255', 0.05], [f, i1, '255,42,191', '255,150,226', 0.10]].forEach(function (q) {
      if (q[1] <= q[0]) return;
      zug(q[0], q[1], 0); strich('rgba(' + q[2] + ',' + q[4] + ')', B * 0.78);
      for (o = -1; o <= 1; o += 2) {
        zug(q[0], q[1], o * B * 0.40);
        strich('rgba(' + q[2] + ',.13)', B * 0.16); strich('rgba(' + q[2] + ',.85)', B * 0.036); strich('rgba(' + q[3] + ',.9)', B * 0.012);
      }
    });
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (!D.da()) return;
    var fp = ort(front, 0), x = function (p) { return p[0] * d; }, y = function (p) { return (p[1] - top) * d; };
    // Front: Lichtstrich quer, weicher Schein
    c.globalCompositeOperation = 'lighter';
    D.licht(c, '255,42,191', x(fp), y(fp), B * 0.95 * d, 0.36);
    var a = ort(front, B * 0.4), b = ort(front, -B * 0.4);
    c.globalAlpha = 0.95; c.beginPath(); c.moveTo(x(a), y(a)); c.lineTo(x(b), y(b)); c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,42,191,.5)'; c.lineWidth = B * 0.05 * d; c.stroke(); c.strokeStyle = '#ffd9f3'; c.lineWidth = Math.max(1.5, B * 0.014 * d); c.stroke();
    // Discs mit Spur
    var n0 = Math.floor((S[i0][4] + zeit * TEMPO) / ABSTAND) - 1, n1 = Math.ceil((S[i1][4] + zeit * TEMPO) / ABSTAND) + 1, liste = [];
    for (i = Math.max(n0, gekappt + 1); i <= n1; i++) {
      if (!gibt(i)) continue;
      var s = lage(i);
      if (s < front || s > S[i1][4]) continue;
      var g = gestalt(i), p = ort(s, g.quer), q2 = ort(Math.min(s + B * 0.95, S[S.length - 1][4]), g.quer);
      liste.push([p, g, i]);
      // Spur: läuft nach hinten spitz aus
      var l = c.createLinearGradient(x(q2), y(q2), x(p), y(p)), br = g.r * 0.55 * d;
      l.addColorStop(0, 'rgba(255,42,191,0)'); l.addColorStop(1, 'rgba(255,96,214,.6)');
      c.globalAlpha = 1; c.fillStyle = l;
      c.beginPath(); c.moveTo(x(q2), y(q2)); c.lineTo(x(p) - p[3] * br, y(p) + p[2] * br); c.lineTo(x(p) + p[3] * br, y(p) - p[2] * br); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    liste.forEach(function (e) {
      var w = zeit * 1.6 + e[2] * 1.7;
      D.male(c, e[1].art, x(e[0]), y(e[0]), e[1].r * d, 0.42 * Math.sin(w) - e[0][2] * 0.3, 0.62 + 0.2 * Math.cos(w * 0.8), 0.9);
    });
    schnitte = schnitte.filter(function (e) {
      var u = (zeit - e.t) / 0.55;
      if (u >= 1) return false;
      D.haelften(c, e.g.art, x(e.p), y(e.p), e.g.r * d, e.w, u, 4);
      return true;
    });
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }

  function schritt(jetzt) {
    if (!laeuft) return;
    requestAnimationFrame(schritt);
    var dt = Math.min(0.05, (jetzt - vorher) / 1000 || 0.016), ziel, i, s;
    vorher = jetzt;
    zeit += dt;
    ziel = stelle(Math.max(-60, window.scrollY - main.offsetTop + VH * 0.6));
    front += (ziel - front) * (1 - Math.exp(-dt * (ziel > front ? 5 : 3)));
    // alles, was die Front erreicht oder überholt hat, zerspringt
    if (gekappt < 0) gekappt = Math.floor((front + zeit * TEMPO) / ABSTAND) - 1;
    for (i = gekappt + 1; i < gekappt + 400; i++) {
      s = lage(i);
      if (s > front) break;
      if (gibt(i)) kappe(i, front);
      delete weg[i];
      gekappt = i;
    }
    male();
  }
  function los() {
    var an = sicht && !document.hidden;
    if (an && !laeuft) {
      D.lade().then(function () { if (ruhig) male(); }, function () { });
      if (ruhig) return;
      laeuft = true; vorher = performance.now(); requestAnimationFrame(schritt);
    }
    if (!an) laeuft = false;
  }

  // Klick oder Tipp auf eine Disc zerschneidet sie, solange darunter nichts Bedienbares liegt
  document.addEventListener('pointerdown', function (e) {
    if (!laeuft || e.button || e.target.closest('a,button,select,input,video,canvas,dialog,[role="application"],.rolle')) return;
    var o = main.getBoundingClientRect().top, px = e.clientX, py = e.clientY - o, best = -1, bd = 1e9, i;
    var n0 = gekappt + 1, n1 = Math.ceil((S[S.length - 1][4] + zeit * TEMPO) / ABSTAND);
    for (i = n0; i < n1; i++) {
      if (!gibt(i)) continue;
      var s = lage(i);
      if (s > S[S.length - 1][4]) break;
      var g = gestalt(i), p = ort(s, g.quer), e2 = Math.hypot(p[0] - px, p[1] - py) - g.r;
      if (e2 < bd) { bd = e2; best = i; }
    }
    if (best >= 0 && bd < 20) { kappe(best, lage(best)); weg[best] = true; }
  });
  window.addEventListener('scroll', function () { if (!laeuft && sicht) { front = stelle(window.scrollY - main.offsetTop + VH * 0.6); male(); } }, { passive: true });
  new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; los(); }).observe(main);
  document.addEventListener('visibilitychange', los);
  var wart = 0;
  function neu() { clearTimeout(wart); wart = setTimeout(function () { bau(); }, 120); }
  new ResizeObserver(neu).observe(main);
  document.addEventListener('sprache', neu);
  bau();

  // Kulisse dahinter: die Stadt der Welt, zu der das passt, was gerade zu sehen ist
  var tafeln = {}, aktuell = null, kulisse = document.getElementById('kulisse');
  if (kulisse) {
    var schau = new IntersectionObserver(function (e) {
      e.forEach(function (q) {
        if (!q.isIntersecting) return;
        var w = q.target.dataset.stadt;
        if (w === aktuell) return;
        aktuell = w;
        if (!tafeln[w]) { tafeln[w] = document.createElement('div'); tafeln[w].style.backgroundImage = 'url(img/stadt_' + w + '.jpg)'; kulisse.append(tafeln[w]); void tafeln[w].offsetWidth; }
        Object.keys(tafeln).forEach(function (k) { tafeln[k].classList.toggle('an', k === w); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('[data-stadt]').forEach(function (s) { schau.observe(s); });
  }
  NW.bahn = { stand: function () { return { front: front, laenge: S[S.length - 1][4], stuecke: S.length, laeuft: laeuft, schnitte: schnitte.length }; } };
})();
