// Gemeinsame Zeichenhelfer: Discs aus img/discs.webp (vier Formen in 13 Neigungen, tools/dev/web_figures.gd), Lichtflecke und die
// beiden Arten zu zerspringen: der eigene Treffer schneidet in zwei Hälften mit weißer Kante, Türme zerbröseln.
(function () {
  var NW = window.NW, Z = 128, blatt = null, flecke = {};
  var D = NW.discs = {
    KLINGE: 0, REIF: 1, SICHEL: 2, SCHUPPE: 3,
    lade: function () {
      if (!blatt) { blatt = new Image(); blatt.decoding = 'async'; blatt.src = 'img/discs.webp'; }
      return blatt.decode();
    },
    da: function () { return !!blatt && blatt.complete && blatt.naturalWidth > 0; },
    // weicher Lichtfleck, einmal je Farbe gemalt; hart = weißer Kern
    fleck: function (f, hart) {
      var k = f + (hart ? 'h' : '');
      if (flecke[k]) return flecke[k];
      var l = document.createElement('canvas'); l.width = l.height = 128;
      var x = l.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, hart ? 'rgba(255,255,255,1)' : 'rgba(' + f + ',.9)');
      if (hart) g.addColorStop(0.15, 'rgba(' + f + ',.95)');
      g.addColorStop(0.4, 'rgba(' + f + ',.36)');
      g.addColorStop(1, 'rgba(' + f + ',0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      return (flecke[k] = l);
    },
    licht: function (c, f, x, y, r, a, hart) {
      if (a <= 0.004 || r < 0.5) return;
      c.globalAlpha = Math.min(1, a);
      c.drawImage(D.fleck(f, hart), x - r, y - r, r * 2, r * 2);
    },
    // Normale im Bild: x nach rechts, y nach oben, z zum Betrachter (muss nicht die Länge 1 haben)
    male: function (c, art, x, y, r, nx, ny, nz, a) {
      var l = Math.hypot(nx, ny, nz) || 1, k = Math.round(Math.acos(Math.min(1, Math.abs(nz / l))) / 1.5708 * 12);
      c.setTransform(1, 0, 0, 1, x, y);
      c.rotate(Math.atan2(nx, ny));
      c.globalAlpha = a === undefined ? 1 : a;
      c.drawImage(blatt, k * Z, art * Z, Z, Z, -r, -r, r * 2, r * 2);
      c.setTransform(1, 0, 0, 1, 0, 0);
    },
    // zwei Hälften: w Richtung des Schnitts, u Verlauf 0..1, k Neigung (0 flach zum Betrachter … 12), (dx, dy) Flug
    haelften: function (c, art, x, y, r, w, u, k, dx, dy) {
      for (var o = -1; o <= 1; o += 2) {
        c.setTransform(1, 0, 0, 1, x + (dx || 0) * u, y + (dy || 0) * u + u * u * r * 2.4);
        c.rotate(w + o * u * 1.7);
        c.translate(0, o * r * (0.1 + u * 1.75));
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1 - u * u;
        c.drawImage(blatt, k * Z, art * Z + (o < 0 ? 0 : Z / 2), Z, Z / 2, -r, o < 0 ? -r : 0, r * 2, r);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - u * u) * (1 - u); c.fillStyle = '#fff';
        c.fillRect(-r * 0.92, -r * 0.05, r * 1.84, Math.max(1, r * 0.1));
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      D.licht(c, '24,210,255', x, y, r * (1.2 + u * 1.4), (1 - u * 3) * 0.9, true);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    },
    broesel: function (c, art, x, y, r, u, saat, farbe) {
      c.globalCompositeOperation = 'source-over';
      for (var i = 0; i < 9; i++) {
        if (i === 4) continue;
        var sx = i % 3, sy = Math.floor(i / 3), q = u * (0.7 + ((saat * 97 + i * 31) % 10) / 12), z = Z / 3, b = r * 2 / 3 * (1 - u * 0.55);
        c.setTransform(1, 0, 0, 1, x + (sx - 1) * r * (0.66 + q * 1.9), y + (sy - 1) * r * (0.66 + q * 1.3) + u * u * r * 2.4);
        c.rotate((i % 2 ? 1 : -1) * q * 3.4);
        c.globalAlpha = 1 - u * u;
        c.drawImage(blatt, 5 * Z + sx * z, art * Z + sy * z, z, z, -b / 2, -b / 2, b, b);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'lighter';
      D.licht(c, farbe, x, y, r * (1.1 + u), (1 - u * 4) * 0.8, true);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
  };
})();
