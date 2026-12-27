// Rundblick: ein eingefrorener Augenblick je Welt, in dem man sich frei umsieht. Sechs Würfelseiten aus dem Spiel
// (tools/dev/store_pictures.gd, STORE_RUND), gezeichnet mit WebGL. Ohne WebGL bleibt das Standbild stehen.
(function () {
  var D = window.NW_RUND || {}, fenster = document.getElementById('rund');
  if (!fenster) return;
  var bild = document.getElementById('rund-bild'), glas = document.getElementById('rund-glas'), gewehr = document.getElementById('rund-gewehr');
  var knoepfe = [].slice.call(document.querySelectorAll('.welten button'));
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, GR = Math.PI / 180, T31 = Math.tan(31 * GR);
  var welt = '1', gier = 0, neigung = 0, vg = 0, vn = 0, sg = 0, sn = 0, angefasst = false, seit = 0;
  var gl = null, u = {}, textur = null, geladen = '', laedt = '', sicht = false, nah = false, laeuft = false, vorher = 0, W = 0, H = 0;

  function richte(w) { var d = D[w]; gier = d ? d.gier : 0; neigung = d ? d.neigung : 0; vg = vn = 0; }

  function start() {
    if (gl) return true;
    gl = glas.getContext('webgl2', { alpha: false, antialias: false }) || glas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return false;
    function stueck(art, text) { var s = gl.createShader(art); gl.shaderSource(s, text); gl.compileShader(s); return s; }
    var p = gl.createProgram();
    gl.attachShader(p, stueck(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main() { v = p; gl_Position = vec4(p, 0.0, 1.0); }'));
    gl.attachShader(p, stueck(gl.FRAGMENT_SHADER, 'precision highp float; uniform samplerCube w; uniform vec3 f, r, o; varying vec2 v;' +
      'void main() { gl_FragColor = vec4(textureCube(w, f + r * v.x + o * v.y).rgb, 1.0); }'));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(p, 'p');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['f', 'r', 'o'].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return true;
  }
  glas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; textur = null; geladen = ''; aus(); });
  glas.addEventListener('webglcontextrestored', function () { if (nah) lade(welt); });

  function aus() { glas.classList.remove('an'); fenster.classList.remove('mit-gewehr'); }

  // Die sechs Seiten holen, je Bild eine auf die Grafikkarte legen (sonst stockt das Rollen auf dem Telefon)
  function lade(w) {
    if (!D[w] || geladen === w || laedt === w || !start()) return;
    laedt = w;
    var seiten = [0, 1, 2, 3, 4, 5].map(function (i) { var b = new Image(); b.src = 'img/rund_' + w + '_' + i + '.webp'; return b; });
    Promise.all(seiten.map(function (b) { return b.decode(); })).then(function () {
      if (laedt !== w || !gl) return;
      if (textur) gl.deleteTexture(textur);
      textur = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, textur);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
        .forEach(function (q) { gl.texParameteri(gl.TEXTURE_CUBE_MAP, q[0], q[1]); });
      var i = 0;
      (function eine() {
        if (laedt !== w || !gl) return;
        gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, seiten[i]);
        if (++i < 6) { requestAnimationFrame(eine); return; }
        geladen = w; laedt = '';
        if (D[w].gewehr) gewehr.src = 'img/gewehr_' + w + '.webp';
        seit = performance.now();
        male();
        glas.classList.add('an');
        fenster.classList.toggle('mit-gewehr', !!D[w].gewehr);
        los();
      })();
    }).catch(function () { if (laedt === w) laedt = ''; });
  }

  // halbe Öffnung senkrecht (als Tangens): so viel wie das Standbild zeigt, im Hochformat weiter
  function oeffnung() { return W / H >= 16 / 9 ? T31 * (16 / 9) * H / W : W / H < 1 ? Math.tan(38 * GR) : T31; }
  function groesse() {
    W = fenster.clientWidth; H = fenster.clientHeight;
    var d = Math.min(window.devicePixelRatio || 1, 1.75);
    glas.width = Math.round(W * d); glas.height = Math.round(H * d);
    if (gl) gl.viewport(0, 0, glas.width, glas.height);
    if (geladen) male();
  }
  function male() {
    if (!gl || !textur) return;
    var t = oeffnung(), a = gier * GR, b = neigung * GR, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), q = t * W / H;
    gl.viewport(0, 0, glas.width, glas.height);
    gl.uniform3f(u.f, sa * cb, sb, -ca * cb);
    gl.uniform3f(u.r, ca * q, 0, sa * q);
    gl.uniform3f(u.o, -sa * sb * t, cb * t, ca * sb * t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    var r = D[welt] && D[welt].gewehr;
    if (r) {
      var fh = H * T31 / t, fw = fh * 16 / 9, x = W / 2 + (r[0] - 0.5) * fw, y = Math.max(H / 2 + (r[1] - 0.5) * fh, H - r[3] * fh);
      gewehr.style.width = r[2] * fw + 'px';
      gewehr.style.height = r[3] * fh + 'px';
      // das Gewehr folgt dem Blick mit etwas Verzug
      gewehr.style.transform = 'translate(' + (x - sg * 2.2).toFixed(1) + 'px,' + (y + 3 + Math.abs(sg) * 0.35 + sn * 1.6).toFixed(1) + 'px) rotate(' + (-sg * 0.05).toFixed(2) + 'deg)';
    }
  }
  function schritt(jetzt) {
    if (!laeuft) return;
    var dt = Math.min(0.05, (jetzt - vorher) / 1000 || 0.016), d = D[welt];
    vorher = jetzt;
    if (!griff) {
      gier += vg * dt; neigung += vn * dt;
      var k = Math.exp(-dt * 3.6); vg *= k; vn *= k;
      if (!angefasst && !ruhig) {
        var s = (jetzt - seit) / 1000, w = Math.min(1, s / 3);
        gier = d.gier + Math.sin(s * 0.3) * 9 * w; neigung = d.neigung + Math.sin(s * 0.23) * 2.4 * w;
      }
    }
    neigung = Math.max(-72, Math.min(74, neigung));
    var kg = 1 - Math.exp(-dt * 9);
    sg += (Math.max(-46, Math.min(46, vg * 0.22)) - sg) * kg; sn += (Math.max(-24, Math.min(24, vn * 0.2)) - sn) * kg;
    if (griff) { vg *= Math.exp(-dt * 6); vn *= Math.exp(-dt * 6); }
    male();
    if (griff || !angefasst && !ruhig || Math.abs(vg) + Math.abs(vn) + Math.abs(sg) + Math.abs(sn) > 0.05) requestAnimationFrame(schritt); else laeuft = false;
  }
  function los() { if (!laeuft && geladen && sicht && !document.hidden) { laeuft = true; vorher = performance.now(); requestAnimationFrame(schritt); } }

  // --- Bedienung ---
  var griff = null;
  fenster.addEventListener('pointerdown', function (e) {
    if (e.button || !geladen) return;
    griff = [e.clientX, e.clientY, performance.now()]; vg = vn = 0; angefasst = true;
    fenster.classList.add('zieht');
    try { fenster.setPointerCapture(e.pointerId); } catch (x) { }
    los();
  });
  fenster.addEventListener('pointermove', function (e) {
    if (!griff) return;
    var g = 2 * Math.atan(oeffnung()) / GR / H, dx = -(e.clientX - griff[0]) * g, dy = (e.clientY - griff[1]) * g, t = performance.now(), dt = Math.max(0.008, (t - griff[2]) / 1000);
    gier += dx; neigung += dy;
    vg += (dx / dt - vg) * 0.35; vn += (dy / dt - vn) * 0.35;
    griff = [e.clientX, e.clientY, t];
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) {
    fenster.addEventListener(n, function () { if (griff && performance.now() - griff[2] > 90) vg = vn = 0; griff = null; fenster.classList.remove('zieht'); });
  });
  fenster.addEventListener('dragstart', function (e) { e.preventDefault(); });
  fenster.addEventListener('keydown', function (e) {
    var r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!r) return;
    e.preventDefault(); angefasst = true;
    vg = Math.max(-150, Math.min(150, vg + r[0] * 72)); vn = Math.max(-90, Math.min(90, vn + r[1] * 54));
    los();
  });

  function waehle(w, fokus) {
    if (w === welt) return;
    welt = w; angefasst = false;
    knoepfe.forEach(function (k) { var an = k.dataset.welt === w; k.setAttribute('aria-selected', an); k.tabIndex = an ? 0 : -1; if (an && fokus) k.focus(); });
    aus();
    bild.src = 'img/rund_' + w + '.jpg';
    richte(w);
    laeuft = false; geladen = '';
    lade(w);
  }
  knoepfe.forEach(function (k, i) {
    k.setAttribute('aria-controls', 'rund');
    k.tabIndex = i ? -1 : 0;
    k.addEventListener('click', function () { waehle(k.dataset.welt); });
    k.addEventListener('keydown', function (e) {
      var r = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (r) { e.preventDefault(); waehle(knoepfe[(i + r + 4) % 4].dataset.welt, true); }
    });
  });
  richte(welt);
  groesse();
  new ResizeObserver(groesse).observe(fenster);
  new IntersectionObserver(function (e) { nah = e[0].isIntersecting; if (nah) lade(welt); }, { rootMargin: '500px' }).observe(fenster);
  new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) los(); else laeuft = false; }).observe(fenster);
  document.addEventListener('visibilitychange', function () { if (document.hidden) laeuft = false; else los(); });
  window.NW.rund = { waehle: waehle, stelle: function (g, n) { angefasst = true; gier = g; neigung = n; vg = vn = sg = sn = 0; male(); }, stand: function () { return { welt: welt, geladen: geladen, gier: gier, neigung: neigung }; } };
})();
