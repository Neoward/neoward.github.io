// Allgemeines: Kopfzeile, Film im Kopfbild, Trailer, Bilderrolle mit Großansicht.
(function () {
  var NW = window.NW, ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Kopfzeile bekommt ihren Grund, sobald der große Schriftzug weg ist
  var kopf = document.getElementById('kopf'), wort = document.querySelector('.wortmarke');
  if (kopf && wort) new IntersectionObserver(function (e) { kopf.classList.toggle('fest', !e[0].isIntersecting && e[0].boundingClientRect.top < 200); }, { rootMargin: '-70px 0px 0px' }).observe(wort);

  // Film im Kopfbild: erst laden, wenn alles andere da ist, nicht bei gespartem Datenvolumen oder ruhiger Darstellung
  var film = document.getElementById('held-film'), netz = navigator.connection || {};
  if (film && film.dataset.src && !ruhig && !netz.saveData && !/2g/.test(netz.effectiveType || '')) {
    addEventListener('load', function () {
      film.src = matchMedia('(max-aspect-ratio: 4/5)').matches && film.dataset.hoch || film.dataset.src;      // Hochformat: eigener Ausschnitt
      film.addEventListener('playing', function () { film.classList.add('an'); }, { once: true });
      film.load();
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) film.play().catch(function () { }); else film.pause();
      }).observe(film);
    });
  }

  // Trailer: eigener Startknopf über dem Standbild, danach die Bedienung des Browsers
  var trailer = document.getElementById('trailer-film'), los = document.getElementById('trailer-knopf');
  if (trailer && los) {
    trailer.controls = false;
    los.hidden = false;
    var spiel = function () {
      los.hidden = true;
      trailer.controls = true;
      trailer.play().catch(function () { los.hidden = false; trailer.controls = false; });
      if (NW.ton && NW.ton.an) document.getElementById('ton').click();      // nicht zwei Musiken zugleich
    };
    los.addEventListener('click', spiel);
    document.getElementById('trailer-los').addEventListener('click', function () { spiel(); });
    trailer.addEventListener('ended', function () { trailer.controls = false; trailer.load(); los.hidden = false; });
  }

  // Bilderrolle: natives seitliches Rollen mit Einrasten, zwei Knöpfe zum Blättern, Klick öffnet groß
  var BILDER = ['glut', 'visier', 'reihe', 'fall', 'flut', 'boss', 'steil', 'falle', 'kugel', 'rampe', 'turm', 'licht'];
  var rolle = document.getElementById('rolle'), gross = document.getElementById('gross');
  if (!rolle || !gross) return;
  var grossBild = gross.querySelector('img');
  BILDER.forEach(function (n) {
    var k = document.createElement('button'), b = new Image();
    k.type = 'button';
    b.src = 'img/s_' + n + '.jpg'; b.width = 1600; b.height = 900; b.loading = 'lazy'; b.decoding = 'async';
    b.dataset.tAlt = 'b_' + n;
    k.append(b);
    k.addEventListener('click', function () { grossBild.src = b.src; grossBild.alt = b.alt; gross.showModal(); });
    rolle.append(k);
  });
  function namen() { rolle.querySelectorAll('img').forEach(function (b) { b.alt = NW.t(b.dataset.tAlt); }); }
  namen();
  document.addEventListener('sprache', namen);
  gross.addEventListener('click', function () { gross.close(); });
  var links = document.getElementById('b-links'), rechts = document.getElementById('b-rechts');
  function blaettern(r) { rolle.scrollBy({ left: r * (rolle.firstElementChild.offsetWidth + 16), behavior: ruhig ? 'auto' : 'smooth' }); }
  function stand() { links.disabled = rolle.scrollLeft < 8; rechts.disabled = rolle.scrollLeft > rolle.scrollWidth - rolle.clientWidth - 8; }
  links.addEventListener('click', function () { blaettern(-1); });
  rechts.addEventListener('click', function () { blaettern(1); });
  rolle.addEventListener('scroll', stand, { passive: true });
  stand();
})();
