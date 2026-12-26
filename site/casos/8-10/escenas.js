/* Caso 8.10 (D08 del temario; id provisional) · «23 de abril» (Ciudad de México, abril de 2009) — intro de 5 escenas
   (formato completo). Solo la intro: gancho público. La apuesta, los partes día por día, el informe del asistente y la
   revelación viven en caso.html.
   Hechos verificados (casos/staging/influenza-mexico-2009.json): OMS, Disease Outbreak News del 24 de abril de 2009 (en
   el Distrito Federal, enfermedad tipo influenza desde el 18 de marzo y más de 854 casos de neumonía al 23 de abril; 18
   casos de México confirmados en Canadá); Chowell et al. (2011), tabla 1 (Canadá confirma el virus nuevo el 23 de abril;
   vacaciones de primavera de unos 34 millones de estudiantes del 5 al 18 de abril); MMWR 58(21) (más ingresos por
   neumonía en hospitales de la capital desde el 10 de abril); MMWR del 30 de abril, versión en español (encabezado, de
   dominio público).
   CASO CON VÍCTIMAS: sin muertes en la intro, sin hospitales por dentro ni personas enfermas; solo lugares, documentos y
   cifras. Sin humor.
   Prueba de spoiler: la intro no dice qué se decidió, qué pasó con la curva ni por qué los conteos cambian; no nombra
   las herramientas (herramientasOcultas). El encabezado del informe va con el texto tapado.
   Dirección de arte: cielo tramado, cuatro o cinco capas con parallax, personas de 6 cuadros con sombra y reposo, una
   fuente de luz con penumbra por escena, marcos de HUD, golpes con anticipación y una pantalla VS. Sin verde. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* tramado ordenado 4 x 4 entre dos tonos: un <pattern> por nivel, un nodo por franja */
  function tramado(id, a, b, nivel) {
    var s = '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse">' + R(0, 0, 4, 4, a);
    for (var k = 0; k < 16; k++) if (BAYER[k] / 16 < nivel) s += R(k % 4, Math.floor(k / 4), 1, 1, b);
    return s + '</pattern>';
  }
  function cielo(pre, y0, y1, a, b) {
    var s = '<defs>', n = 5, h = (y1 - y0) / n;
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(-40, y0 + Math.round(i * h), 240, Math.ceil(h) + 1, 'url(#' + pre + i + ')');
    return s;
  }
  /* marco de HUD con bisel (luz arriba a la izquierda), remaches, scanlines y cartucho */
  function marco(x, y, w, h, cartucho) {
    var s = R(x, y, w, h, 'var(--tq-panel)') + R(x, y, w, 1, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-piedra)') +
      R(x, y + h - 1, w, 1, 'var(--tq-sombra)') + R(x + w - 1, y, 1, h, 'var(--tq-sombra)');
    [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].forEach(function (p) { s += R(p[0], p[1], 1, 1, 'var(--tq-oro)'); });
    for (var yy = y + 3; yy < y + h - 2; yy += 2) s += R(x + 2, yy, w - 4, 1, 'var(--tq-tinta)', 'opacity=".5"');
    if (cartucho) s += R(x + 3, y - 4, Math.ceil(cartucho.length * 3.6) + 6, 5, 'var(--tq-comal)') + T(x + 6, y - 0.6, cartucho, 3.6, 'var(--tq-comal-texto)', 'start');
    return s;
  }
  /* números pseudoaleatorios con semilla (las ventanas encendidas no cambian entre visitas) */
  function semilla(n) { var sd = n; return function () { sd = (sd * 1103515245 + 12345) >>> 0; return (sd >>> 16) / 65536; }; }
  /* edificios lejanos: bloques con ventanas encendidas al azar (con semilla) */
  function skyline(y, sd, tono, luz, hmin, hmax) {
    var r = semilla(sd), s = '', x = -40;
    hmin = hmin || 12; hmax = hmax || 34;
    while (x < 210) {
      var w = 10 + Math.floor(r() * 12), h = hmin + Math.floor(r() * (hmax - hmin));
      s += R(x, y - h, w, h + 30, tono) + R(x, y - h, 1, h + 30, 'var(--tq-piedra-oscura)', 'opacity=".6"');
      for (var yy = y - h + 3; yy < y + 6; yy += 4) for (var xx = x + 2; xx < x + w - 2; xx += 3) if (r() < 0.32) s += R(xx, yy, 1, 2, luz, 'opacity=".8"');
      x += w + 1 + Math.floor(r() * 3);
    }
    return s;
  }
  /* un volcán en silueta: escalones de rectángulos y nieve en la punta */
  function volcan(cx, base, alto, ancho, nieve) {
    var s = '';
    for (var k = 0; k < alto; k++) {
      var w = Math.round(ancho * (1 - k / alto)) + 4;
      s += R(cx - Math.round(w / 2), base - k - 1, w, 1, nieve && k > alto - 6 ? 'var(--tq-papel-sombra)' : 'var(--tq-pared)', nieve && k > alto - 6 ? 'opacity=".75"' : '');
    }
    s += R(cx - Math.round(ancho / 2) - 2, base - 1, 2, 1, 'var(--tq-gris)', 'opacity=".5"');
    return s;
  }

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  var ALUMNO = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)', mochila: 'var(--tq-salsa)' };
  var ALUMNA = { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', mochila: 'var(--tq-oro)', largo: true };
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(3, 9 + b, 10, 10, p.camisa) + R(3, 9 + b, 1, 9, p.luz) + R(12, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    if (p.mochila) s += R(0, 10 + b, 3, 7, p.mochila) + R(0, 10 + b, 3, 1, 'var(--tq-luz)', 'opacity=".5"');
    s += R(3, 17 + b, 10, 1, 'var(--tq-tinta)', 'opacity=".5"');
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 3, p.pelo) + R(11, 3 + b, 1, 2, p.pelo);
    if (p.largo) s += R(4, 2 + b, 1, 7, p.pelo) + R(11, 3 + b, 1, 5, p.pelo);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    s += R(13 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(13 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');
    return '<g data-f="' + k + '"' + (k ? ' visibility="hidden"' : '') + '>' + s + '</g>';
  }
  function persona(id, x, y, p) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k, p);
    return P.g(id, x, y, s);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* camina hasta x2 a 3 unidades por cuadro (los pies no patinan), frena y queda en reposo */
  function caminar(g, el, x2, fin, fase) {
    var x = el._x, y = el._y, k = 0, dir = x2 >= x ? 1 : -1;
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    var id = g.cada(110, function () {
      x += 3 * dir; k = (k + 1) % 6;
      if ((x - x2) * dir >= 0) { clearInterval(id); g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { verCuadro(el, 0); reposo(g, el, fase); if (fin) fin(); }); return; }
      g.pos(el, x, y); verCuadro(el, k);
    });
  }
  /* reposo: respira cada 2 s y parpadea cada 3 a 5 s, con fase propia */
  function reposo(g, el, fase) {
    if (g.reducir) return;
    var n = fase || 0, ojos = el.querySelectorAll('[data-ojos]'), sig = 3 + (n % 3);
    g.cada(1000, function () {
      n++;
      verCuadro(el, n % 2 ? 1 : 0);
      if (--sig <= 0) {
        sig = 3 + Math.floor(Math.random() * 3);
        [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 0); });
        g.espera(130, function () { [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 1); }); });
      }
    });
  }
  /* golpe: anticipación, caída, congelar, aplastar y estirar, polvo, sacudida y rebote */
  function golpe(g, el, fin, polvo) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.chispas(cx, cy, { n: 10, color: polvo || 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir(); g.destello('var(--tq-blanco)', 0.35); g.sfx('golpe');
        g.anim(100, function () {}, g.E.lin, function () {
          g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
        });
      });
    });
  }
  /* luz con penumbra: velo azulado con un hueco escalonado sobre la fuente de luz */
  function velo(pre, r, alfa) {
    r = r || 34;
    var hueco = P.disco(0, 0, r, 'var(--tq-gris)') + P.disco(0, 0, Math.round(r * 0.74), 'var(--tq-pared)') + P.disco(0, 0, Math.round(r * 0.5), 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity="' + (alfa || '.55') + '" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }
  function luz(g, pre, x, y, escala, fija) {
    var hueco = g.q(pre + '-hueco'), esc = g.q(pre + '-esc');
    g.pos(hueco, x, y); esc.setAttribute('transform', 'scale(' + escala + ')'); if (!fija) parpadeo(g, esc, escala);
  }
  /* farol de la calle (primer plano) */
  function farol(x, y) {
    return R(x, y, 2, 40, 'var(--tq-anil-gris)') + R(x, y, 1, 40, 'var(--tq-gris)', 'opacity=".5"') + R(x - 4, y - 2, 10, 3, 'var(--tq-panel)') +
      R(x - 3, y + 1, 8, 2, 'var(--tq-luz)') + R(x - 10, y + 3, 22, 8, 'var(--tq-luz)', 'opacity=".12"');
  }

  /* ---------- escena 1: la ciudad de noche y el hospital ---------- */
  var HW = [];   // ventanas del hospital: [x, y]
  for (var hy = 0; hy < 4; hy++) for (var hx = 0; hx < 5; hx++) HW.push([92 + hx * 9, 34 + hy * 8]);
  function ciudad() {
    var s = P.capa(0.25, cielo('c810-e1-c', -14, 34, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[6, 4], [30, 9], [52, 3], [88, 6], [118, 2], [150, 8], [176, 5], [-14, 6]]) + P.luna(136, 8));
    s += P.capa(0.35, volcan(20, 34, 22, 52, true) + volcan(62, 34, 16, 44, true) + volcan(190, 36, 14, 40, false));
    var torre = R(146, 10, 8, 32, 'var(--tq-panel)') + R(146, 10, 1, 32, 'var(--tq-gris)') + R(149, 2, 2, 8, 'var(--tq-anil-gris)') + R(148, 0, 4, 2, 'var(--tq-salsa)', 'opacity=".8"');
    s += P.capa(0.5, skyline(42, 7, 'var(--tq-panel)', 'var(--tq-ventana)', 6, 18) + torre);
    s += P.capa(0.8, skyline(58, 23, 'var(--tq-gris)', 'var(--tq-luz)', 8, 22));
    var d = R(-40, 70, 260, 26, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    for (var x = -36; x < 220; x += 16) d += R(x, 80, 8, 1, 'var(--tq-crema)', 'opacity=".35"');
    // el hospital: muro claro, ventanas apagadas, letrero con cruz
    var h = R(86, 26, 50, 44, 'var(--tq-papel-sombra)') + R(86, 26, 50, 1, 'var(--tq-crema)') + R(86, 26, 1, 44, 'var(--tq-crema)') +
      R(135, 26, 1, 44, 'var(--tq-piedra)') + R(84, 24, 54, 3, 'var(--tq-piedra)');
    HW.forEach(function (w, i) { h += P.g('hw' + i, 0, 0, R(w[0], w[1], 5, 4, 'var(--tq-ventana-noche)') + R(w[0], w[1], 5, 4, 'var(--tq-ventana)', 'data-on="1" opacity="0"')); });
    h += R(106, 62, 10, 8, 'var(--tq-noche)') + R(110, 62, 1, 8, 'var(--tq-piedra)');
    h += R(104, 14, 14, 10, 'var(--tq-crema)') + R(109, 15, 4, 8, 'var(--tq-salsa)') + R(106, 17, 10, 4, 'var(--tq-salsa)');
    d += P.hot('hospital', 'Tocar el hospital', 82, 12, 58, 60, h) + P.flecha(111, 8);
    d += P.g('hud', 0, 0, marco(42, 16, 40, 20, 'NEUMONIAS') + T(47, 23, 'MAS DE', 3.6, 'var(--tq-papel-sombra)', 'start') +
      T(62, 32, '0', 6, 'var(--tq-luz)', 'middle', 'data-id="neu"'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c810-e1-m', 36));
    s += P.capa(1.35, farol(-30, 44) + farol(184, 40) + R(-40, 88, 260, 8, 'var(--tq-negro)', 'opacity=".6"'));
    return s;
  }

  /* ---------- escena 2: la escuela, de mañana ---------- */
  var FILA = [['a0', ALUMNO, -60], ['a1', ALUMNA, -80], ['a2', ALUMNO, -100], ['a3', ALUMNA, -120], ['a4', ALUMNO, -140]];
  function escuela() {
    var s = P.capa(0.25, cielo('c810-e2-c', -14, 36, 'var(--tq-anil-gris)', 'var(--tq-vidrio)') + P.disco(22, 6, 6, 'var(--tq-luz)') + P.disco(22, 6, 4, 'var(--tq-blanco)', 'opacity=".7"'));
    s += P.capa(0.5, skyline(40, 41, 'var(--tq-gris)', 'var(--tq-crema)', 8, 20));
    var e = R(-40, 26, 260, 38, 'var(--tq-crema)') + R(-40, 26, 260, 2, 'var(--tq-ladrillo)') + R(-40, 56, 260, 8, 'var(--tq-ladrillo)') + R(-40, 56, 260, 1, 'var(--tq-ladrillo-oscuro)');
    for (var x = -34; x < 220; x += 18) e += R(x, 34, 10, 14, 'var(--tq-vidrio)') + R(x, 34, 10, 1, 'var(--tq-blanco)', 'opacity=".6"') + R(x + 4, 34, 1, 14, 'var(--tq-crema)');
    e += R(56, 16, 48, 10, 'var(--tq-ladrillo)') + R(56, 16, 48, 1, 'var(--tq-ladrillo-oscuro)') + T(80, 23.4, 'ESCUELA', 4.4, 'var(--tq-crema)');
    e += R(70, 40, 20, 24, 'var(--tq-madera)') + R(70, 40, 20, 1, 'var(--tq-madera-clara)') + R(79, 40, 2, 24, 'var(--tq-cafe-oscuro)');
    s += P.capa(0.8, e);
    var d = R(-40, 64, 260, 32, 'var(--tq-arena)') + R(-40, 64, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    for (var y = 70; y < 96; y += 8) d += R(-40, y, 260, 1, 'var(--tq-papel-sombra)', 'opacity=".5"');
    var campana = R(112, 30, 2, 12, 'var(--tq-piedra-oscura)') + R(108, 28, 10, 3, 'var(--tq-oro)') + R(109, 31, 8, 6, 'var(--tq-oro)') + R(109, 31, 2, 6, 'var(--tq-luz)', 'opacity=".6"') + R(112, 37, 2, 2, 'var(--tq-cafe)');
    d += P.hot('campana', 'Tocar la campana de la escuela', 104, 24, 18, 20, P.g('cmp', 0, 0, '<g data-id="cmp-in">' + campana + '</g>')) + P.flecha(113, 20);
    FILA.forEach(function (a) { d += persona(a[0], a[2], 60, a[1]); });
    d += P.g('hud', 0, 0, marco(112, 46, 38, 18, 'ALUMNOS') + T(131, 55, '34', 6, 'var(--tq-luz)') + T(131, 61, 'MILLONES', 3.6, 'var(--tq-papel-sombra)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c810-e2-m', 46, '.32'));
    s += P.capa(1.35, R(-40, 84, 40, 12, 'var(--tq-anil-gris)') + R(-40, 84, 40, 1, 'var(--tq-gris)') + R(186, 70, 4, 26, 'var(--tq-anil-gris)') + R(182, 68, 12, 3, 'var(--tq-gris)'));
    return s;
  }

  /* ---------- escena 3: neumonías contra confirmados, en pantalla VS ---------- */
  function tubo(x, y, id) {
    return P.g(id, 0, 0, R(x, y, 3, 8, 'var(--tq-vidrio)') + R(x, y + 4, 3, 4, 'var(--tq-salsa-clara)') + R(x, y - 1, 3, 1, 'var(--tq-anil)'), 'opacity=".2"');
  }
  function versus() {
    var s = P.capa(0.25, cielo('c810-e3-c', -10, 96, 'var(--tq-noche)', 'var(--tq-morado)'));
    var vs = R(-40, -10, 120, 110, 'var(--tq-panel)', 'opacity=".55"');
    for (var y = -10; y < 100; y += 5) vs += R(78 + Math.round((45 - y) / 8), y, 5, 5, 'var(--tq-oro)', 'opacity=".45"');
    s += P.capa(0.5, vs);
    var m = R(-40, 86, 260, 20, 'var(--tq-vacio)') + R(-40, 86, 260, 1, 'var(--tq-blanco)', 'opacity=".5"');
    var izq = marco(8, 22, 60, 30, 'CAPITAL') + T(38, 32, 'MAS DE', 3.6, 'var(--tq-papel-sombra)') + T(38, 46, '0', 12, 'var(--tq-oro)', 'middle', 'data-id="n-neu"') +
      T(38, 58, 'NEUMONIAS', 3.8, 'var(--tq-crema)');
    m += P.hot('lado-neu', 'Tocar el lado de las neumonías', 4, 14, 68, 52, izq) + P.flecha(38, 12);
    var der = marco(92, 22, 60, 30, 'CANADA') + T(122, 44, '0', 12, 'var(--tq-oro)', 'middle', 'data-id="n-conf"') + T(122, 58, 'CONFIRMADOS', 3.8, 'var(--tq-crema)');
    for (var k = 0; k < 18; k++) der += tubo(98 + (k % 9) * 6, 62 + Math.floor(k / 9) * 11, 'tb' + k);
    m += P.hot('lado-conf', 'Tocar el lado de los confirmados', 88, 14, 68, 72, der) + P.flecha(122, 12);
    m += P.g('vs', 0, 0, R(68, 28, 24, 14, 'var(--tq-salsa)') + R(68, 28, 24, 1, 'var(--tq-salsa-clara)') + R(69, 41, 24, 1, 'var(--tq-tinta)') +
      T(80.8, 38.4, 'VS', 6, 'var(--tq-tinta)') + T(80, 37.6, 'VS', 6, 'var(--tq-crema)'), 'opacity="0"');
    s += P.capa(1, m + velo('c810-e3-m', 50));
    s += P.capa(0, T(80, 8, 'JUEVES 23 DE ABRIL DE 2009', 3.8, 'var(--tq-crema)'));
    return s;
  }

  /* ---------- escena 4: la sala de decisiones, de noche ---------- */
  var DIAS = ['23', '24', '25', '26', '27', '28', '29', '30'];
  function sala() {
    var s = P.capa(0.25, R(-40, -10, 260, 70, 'var(--tq-noche)') + R(100, 6, 44, 30, 'var(--tq-ventana-noche)') + skyline(36, 77, 'var(--tq-panel)', 'var(--tq-ventana)') +
      R(-40, 36, 260, 40, 'var(--tq-noche)'));
    var muro = R(-40, -10, 140, 56, 'var(--tq-pared)') + R(144, -10, 80, 56, 'var(--tq-pared)') + R(100, 36, 44, 10, 'var(--tq-pared)') + R(100, -10, 44, 16, 'var(--tq-pared)');
    muro += R(99, 5, 46, 1, 'var(--tq-piedra)') + R(99, 36, 46, 1, 'var(--tq-piedra)') + R(121, 6, 2, 30, 'var(--tq-pared)');
    // el calendario en la pared
    var cal = R(30, 8, 30, 30, 'var(--tq-papel)') + R(30, 8, 30, 7, 'var(--tq-salsa)') + T(45, 13.4, 'ABR 2009', 3.6, 'var(--tq-crema)') +
      R(31, 38, 30, 1, 'var(--tq-sombra)', 'opacity=".5"') + T(45, 32, '23', 12, 'var(--tq-tinta)', 'middle', 'data-id="dia"');
    muro += P.hot('calendario', 'Tocar el calendario', 26, 4, 38, 38, cal) + P.flecha(45, 1);
    s += P.capa(0.8, muro);
    var d = R(-40, 70, 260, 26, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += R(14, 56, 132, 5, 'var(--tq-madera)') + R(14, 56, 132, 1, 'var(--tq-madera-clara)') + R(18, 61, 4, 11, 'var(--tq-cafe-oscuro)') + R(138, 61, 4, 11, 'var(--tq-cafe-oscuro)');
    d += R(30, 44, 2, 12, 'var(--tq-piedra-oscura)') + R(26, 41, 10, 4, 'var(--tq-oro)') + R(28, 45, 6, 1, 'var(--tq-luz)');
    d += R(52, 50, 14, 6, 'var(--tq-salsa)') + R(53, 48, 12, 3, 'var(--tq-salsa-clara)') + R(56, 51, 6, 3, 'var(--tq-tinta)', 'opacity=".5"');
    for (var k = 0; k < 8; k++) d += P.g('hoja' + k, 0, 0, R(98, 49, 22, 7, 'var(--tq-papel)') + T(109, 54.4, 'PARTE', 3.6, 'var(--tq-piedra-oscura)'), 'opacity="0"');
    s += P.capa(1, d + velo('c810-e4-m', 34));
    s += P.capa(1.35, R(-40, 78, 30, 18, 'var(--tq-cafe-oscuro)') + R(-40, 78, 30, 1, 'var(--tq-madera-clara)') + R(186, 30, 6, 66, 'var(--tq-cafe-oscuro)'));
    s += P.capa(0, P.g('hud', 0, 0, marco(4, 54, 38, 14, 'PARTES') + T(23, 64, '0', 5, 'var(--tq-luz)', 'middle', 'data-id="partes"'), 'opacity="0"'));
    return s;
  }

  window.CASO = {
    id: '8.10',
    transiciones: { 1: 'mosaico', 2: 'barrido', 3: { tipo: 'iris', x: 45, y: 24 }, 4: 'titulo' },
    titulo: '23 DE ABRIL',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    despues: ['Abres el expediente aquí mismo, en la página.', 'Decides día por día con los partes de esos días, sin ver los siguientes.', 'Firmas qué recomiendas antes de saber qué pasó.'],
    fuentes: [
      { t: 'OMS, Disease Outbreak News, 24 de abril de 2009', u: 'https://www.who.int/emergencies/disease-outbreak-news/item/2009_04_24-en',
        n: 'Al 23 de abril, más de 854 casos de neumonía en el Distrito Federal desde el 18 de marzo; 18 casos de México confirmados en un laboratorio de Canadá.' },
      { t: 'Chowell et al. (2011). PLoS Medicine 8(5): e1000436, tabla 1', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3101203',
        n: 'Canadá confirma el virus nuevo el 23 de abril; vacaciones de primavera de unos 34 millones de estudiantes del 5 al 18 de abril.' },
      { t: 'CDC, MMWR 58(21), 5 de junio de 2009', u: 'https://www.cdc.gov/mmwr/preview/mmwrhtml/mm5821a2.htm',
        n: 'Una encuesta en 23 hospitales de la capital encontró más ingresos por neumonía desde el 10 de abril.' },
      { t: 'CDC, MMWR, 30 de abril de 2009 (versión en español)', u: 'https://cdc.gov/mmwR/preview/mmwrhtml/mm58d0430a2ensp.htm',
        n: 'El encabezado del informe que aparece en la intro; el material del MMWR es de dominio público.' }
    ],
    escenas: [
      { alt: 'La Ciudad de México de noche: volcanes nevados al fondo, edificios con ventanas encendidas y, en la calle, un hospital con una cruz roja y las ventanas apagadas. Al tocarlo, sus ventanas se encienden una a una y un marcador cuenta más de 854 neumonías.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: ciudad,
        montar: function (g) {
          var visto = false;
          luz(g, 'c810-e1-m', 111, 30, 2);
          g.enTocar(function (id) {
            if (id !== 'hospital' || visto) return; visto = true;
            var k = 0, orden = HW.map(function (w, i) { return i; }).sort(function (a, b) { return ((a * 7) % 20) - ((b * 7) % 20); });
            function fin() {
              g.contar(g.q('neu'), 0, 854, g.reducir ? 0 : 1400);
              golpe(g, g.q('hud'), function () { g.decir('Más de 854 neumonías desde el 18 de marzo, sobre todo en adultos jóvenes.'); g.listo(); });
            }
            if (g.reducir) { orden.forEach(function (i) { g.op(g.q('hw' + i).querySelector('[data-on]'), 1); }); fin(); return; }
            var t = g.cada(70, function () {
              if (k >= orden.length) { clearInterval(t); fin(); return; }
              g.op(g.q('hw' + orden[k]).querySelector('[data-on]'), 1); if (k % 4 === 0) g.sfx('tic'); k++;
            });
          });
        },
        lineas: [
          { t: 'Ciudad de México, abril de 2009.', al: function (g) { g.portada('ABRIL 2009', 'CIUDAD DE MEXICO'); } },
          { t: 'A los hospitales de la capital llegan más neumonías de lo normal.', al: function (g) { g.camara(40, 10, 112, 2800, g.E.sua); } },
          { t: 'Toca el hospital.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una escuela de mañana, con ventanas, una puerta de madera y una campana dorada. Al tocar la campana, cinco estudiantes con mochila cruzan el patio hacia la puerta y aparece un marcador: 34 millones de estudiantes.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: escuela,
        montar: function (g) {
          var visto = false;
          luz(g, 'c810-e2-m', 22, 6, 2.4, true);
          g.enTocar(function (id) {
            if (id !== 'campana' || visto) return; visto = true;
            var cmp = g.q('cmp-in');
            if (!g.reducir) g.cada(90, function (n) { if (n < 10) cmp.setAttribute('transform', 'translate(' + (n % 2 ? 1 : -1) + ' 0)'); else cmp.removeAttribute('transform'); });
            g.sfx('ok');
            var llegan = 0;
            FILA.forEach(function (a, i) {
              g.espera(g.reducir ? 0 : i * 260, function () {
                caminar(g, g.q(a[0]), 18 + i * 15, function () {
                  if (++llegan < FILA.length) return;
                  golpe(g, g.q('hud'), function () { g.decir('De la primaria a la universidad, las aulas se llenan otra vez.'); g.listo(); });
                }, i);
              });
            });
          });
        },
        lineas: [
          { t: 'Las vacaciones de primavera terminaron el 18 de abril.', al: function (g) { g.camara(8, 4, 144, 2400, g.E.sua); } },
          { t: 'Unos 34 millones de estudiantes vuelven a las aulas del país.', al: function () {} },
          { t: 'Toca la campana.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Pantalla de juego dividida en dos. A la izquierda, un marcador sube a más de 854 neumonías en la capital. A la derecha, 18 tubos de ensayo se encienden y un marcador llega a 18 casos de México confirmados en Canadá. Entre los dos cae un letrero VS.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: versus,
        montar: function (g) {
          var hechos = {};
          luz(g, 'c810-e3-m', 80, 40, 2.4);
          function ambos() {
            if (!hechos['lado-neu'] || !hechos['lado-conf'] || hechos.fin) return;
            hechos.fin = true;
            golpe(g, g.q('vs'), function () { g.decir('Cientos de neumonías de un lado. Un puñado de casos confirmados del otro.'); g.listo(); });
          }
          g.enTocar(function (id) {
            if ((id !== 'lado-neu' && id !== 'lado-conf') || hechos[id]) return; hechos[id] = true;
            if (id === 'lado-neu') {
              g.contar(g.q('n-neu'), 0, 854, g.reducir ? 0 : 1100);
              g.espera(g.reducir ? 0 : 1120, function () { if (!hechos['lado-conf']) g.decir('Más de 854 neumonías en la capital. Falta el otro lado.'); ambos(); });
              return;
            }
            var k = 0;
            function listo() { g.q('n-conf').textContent = '18'; if (!hechos['lado-neu']) g.decir('18 casos confirmados con el virus nuevo. Falta el otro lado.'); ambos(); }
            if (g.reducir) { for (var j = 0; j < 18; j++) g.op(g.q('tb' + j), 1); listo(); return; }
            var t = g.cada(80, function () {
              if (k >= 18) { clearInterval(t); listo(); return; }
              g.op(g.q('tb' + k), 1); k++; g.q('n-conf').textContent = String(k); if (k % 3 === 0) g.sfx('tic');
            });
          });
        },
        lineas: [
          { t: 'Jueves 23 de abril: un laboratorio de Canadá confirma un virus nuevo.', al: function () {} },
          { t: 'Lo confirmó en las muestras de 18 pacientes de México.', al: function () {} },
          { t: 'Toca cada lado de la pantalla.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una sala de noche con una ventana a la ciudad, un escritorio con lámpara y un teléfono rojo, y un calendario de abril de 2009 en la pared. Al tocar el calendario, sus hojas pasan del 23 al 30 y sobre el escritorio cae una hoja de parte por cada día.',
        interactiva: true,
        camara: { x: 8, y: 6, w: 144 },
        arte: sala,
        montar: function (g) {
          var visto = false;
          luz(g, 'c810-e4-m', 31, 44, 2);
          g.enTocar(function (id) {
            if (id !== 'calendario' || visto) return; visto = true;
            g.quitarArchivo();
            var f = 0, dia = g.q('dia'), cuenta = g.q('partes');
            function fin() { golpe(g, g.q('hud'), function () { g.decir('Cada día llega un parte nuevo, y ninguno trae la cuenta completa.'); g.listo(); }); }
            if (g.reducir) { dia.textContent = DIAS[7]; cuenta.textContent = '8'; for (var j = 0; j < 8; j++) { g.op(g.q('hoja' + j), 1); g.pos(g.q('hoja' + j), (j % 2) - 2, -2 * j); } fin(); return; }
            var t = g.cada(260, function () {
              if (f >= 8) { clearInterval(t); fin(); return; }
              dia.textContent = DIAS[f]; cuenta.textContent = String(f + 1);
              var h = g.q('hoja' + f); g.op(h, 1); g.pos(h, -60, -30); g.mover(h, (f % 2) - 2, -2 * f, 240, g.E.sal); g.sfx('tic'); f++;
            });
          });
        },
        lineas: [
          { t: 'Una semana después, los CDC publicaron un informe sobre el brote en México.', al: function (g) {
            g.archivo('encabezado-mmwr-2009', { lado: 'centro', ms: 4200 });
            g.camara(16, 8, 128, 2600, g.E.sua);
          } },
          { t: 'Pero las decisiones no esperan al informe: se toman con el parte del día.', al: function () {} },
          { t: 'Toca el calendario.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '8.10',
        lineas: ['Es jueves 23 de abril y los datos no van a completarse esta noche.', 'Cerrar tiene un costo. Esperar también.', '¿Cierras las escuelas de una ciudad entera con lo que sabes hoy?']
      })
    ]
  };
})();
