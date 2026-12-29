/* Caso 9.1 (id 9.1 del temario: Tesco Clubcard) · «Lo que sabe la tarjeta» — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. El caso es mixto (docs/PAGINA_O_COLAB.md, fila de 9.1): expediente, apuesta, la libreta
   de una taquería y la fricción viven en caso.html; la herramienta, el trabajo del asistente, su verificación, la firma y
   la revelación, en un cuaderno corto de Colab (backend).
   Hechos verificados (casos/staging/tesco-clubcard-1995.json): prueba de una tarjeta en unas pocas tiendas (las fuentes no
   coinciden en cuántas), unos tres meses de compras de 1994 revisados por dunnhumby (Computer Weekly, 2025), la tarjeta en
   todas las tiendas en 1995 y los vales acumulados del informe anual de Tesco de 1999 (12 millones de libras en mayo de
   1995, 496 en febrero de 1999: «casi 500»).
   Prueba de spoiler: la intro no dice qué hizo Tesco con los datos ni cómo se agrupan clientes, no nombra la herramienta
   y no cita fuentes cuyo título o dirección cuenten el desenlace (esas van en el cuaderno). Sin víctimas.
   Dirección de arte: fondos tramados con capas y parallax, gente de 6 cuadros con sombra y reposo, una luz con penumbra
   por escena, marcos de HUD con odómetro y golpes con anticipación. Ayudantes copiados de 13-8/escenas.js. */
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
  /* ladrillo aparejado en un <pattern>: hiladas de 3 y juntas alternas */
  function ladrillo(id) {
    return '<defs><pattern id="' + id + '" width="8" height="8" patternUnits="userSpaceOnUse">' +
      R(0, 0, 8, 8, 'var(--tq-ladrillo)') + R(0, 0, 8, 1, 'var(--tq-salsa-clara)', 'opacity=".25"') +
      R(0, 3, 8, 1, 'var(--tq-ladrillo-oscuro)') + R(0, 7, 8, 1, 'var(--tq-ladrillo-oscuro)') +
      R(3, 0, 1, 3, 'var(--tq-ladrillo-oscuro)') + R(7, 4, 1, 3, 'var(--tq-ladrillo-oscuro)') + '</pattern></defs>';
  }
  /* marco de HUD con bisel (luz arriba a la izquierda), remaches, scanlines y cartucho */
  function marco(x, y, w, h, cartucho) {
    var s = R(x, y, w, h, 'var(--tq-panel)') + R(x, y, w, 1, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-piedra)') +
      R(x, y + h - 1, w, 1, 'var(--tq-sombra)') + R(x + w - 1, y, 1, h, 'var(--tq-sombra)');
    [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].forEach(function (p) { s += R(p[0], p[1], 1, 1, 'var(--tq-oro)'); });
    for (var yy = y + 3; yy < y + h - 2; yy += 2) s += R(x + 2, yy, w - 4, 1, 'var(--tq-tinta)', 'opacity=".5"');
    if (cartucho) s += R(x + 3, y - 4, cartucho.length * 3 + 6, 5, 'var(--tq-comal)') + T(x + 6, y - 0.6, cartucho, 3.6, 'var(--tq-comal-texto)', 'start');
    return s;
  }
  var miles = function (v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    if (p.falda) s += R(5, 18 + b, 6, 8 - b, 'var(--tq-piel)') + R(4, 17 + b, 8, 5, p.falda);
    else s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(4, 9 + b, 8, 10, p.camisa) + R(4, 9 + b, 1, 9, p.luz) + R(11, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(3, 10 + b, 1, 7, p.luz);
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(4, 3 + b, 1, 4, p.pelo) + R(11, 3 + b, 1, 2, p.pelo) + R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 2, p.pelo);
    if (p.largo) s += R(3, 3 + b, 2, 7, p.pelo) + R(11, 3 + b, 2, 6, p.pelo);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    if (p.bolsa) s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(11 + BRAZO[k], 16 + b, 4, 4, p.bolsa) + R(12 + BRAZO[k], 15 + b, 2, 1, 'var(--tq-cafe)');
    else s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(12 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');
    var vis = k ? ' visibility="hidden"' : ' visibility="visible"';
    return '<g data-f="' + k + '"' + vis + '>' + s + '</g>';
  }
  /* señal sobre la cabeza: «!» (vuelve) o «?» (no se sabe) */
  function senal(id, tipo) {
    var c = 'var(--tq-comal)', s;
    if (tipo === '!') s = R(7, -11, 2, 5, c) + R(7, -4, 2, 2, c);
    else s = R(6, -11, 4, 1, c) + R(9, -10, 1, 2, c) + R(7, -8, 2, 1, c) + R(7, -7, 1, 1, c) + R(7, -4, 1, 2, c);
    var fondo = R(5, -12, 6, 10, 'var(--tq-panel)', 'opacity=".6"');
    return '<g data-id="' + id + '" opacity="0" pointer-events="none">' + fondo + s + '</g>';
  }
  function persona(id, x, y, p, extra) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k, p);
    s += senal(id + '-si', '!') + senal(id + '-no', '?');
    return P.g(id, x, y, s, extra);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* camina hasta x2 a 3 unidades por cuadro (los pies no patinan), frena y queda en reposo */
  function caminar(g, el, x2, fin) {
    var x = el._x, y = el._y, k = 0;
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    if (el._pausa) { clearInterval(el._pausa); el._pausa = null; }
    var id = g.cada(110, function () {
      x += 3; k = (k + 1) % 6;
      if (x >= x2) { clearInterval(id); g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { verCuadro(el, 0); reposo(g, el); if (fin) fin(); }); return; }
      g.pos(el, x, y); verCuadro(el, k);
    });
  }
  /* reposo: respira cada 2 s y parpadea cada 3 a 5 s, con fase propia */
  function reposo(g, el, fase) {
    if (g.reducir) return;
    var n = fase || 0, ojos = el.querySelectorAll('[data-ojos]'), sig = 3 + (n % 3);
    el._pausa = g.cada(1000, function () {
      n++;
      verCuadro(el, n % 2 ? 1 : 0);
      if (--sig <= 0) {
        sig = 3 + Math.floor(Math.random() * 3);
        [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 0); });
        g.espera(130, function () { [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 1); }); });
      }
    });
  }
  /* golpe: anticipación (sube y se encoge), caída, congelar, aplastar y estirar, polvo, sacudida y rebote */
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
  /* luz con penumbra: velo azulado con un hueco escalonado que se coloca sobre la fuente de luz */
  function velo(pre, r) {
    r = r || 34;
    var hueco = P.disco(0, 0, r, 'var(--tq-gris)') + P.disco(0, 0, Math.round(r * 0.74), 'var(--tq-pared)') + P.disco(0, 0, Math.round(r * 0.5), 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".6" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }

  var HOMBRE = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)' };
  var HOMBRE2 = { camisa: 'var(--tq-anil-gris)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-cafe-oscuro)', pelo: 'var(--tq-cafe-oscuro)' };
  var MUJER = { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', falda: 'var(--tq-anil-gris)', pelo: 'var(--tq-cafe-oscuro)', largo: true };

  /* ---------- piezas de este caso ---------- */
  var CLIENTA = { camisa: 'var(--tq-rosa)', luz: 'var(--tq-salsa-clara)', falda: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', largo: true };
  /* carrito de supermercado: canasta de rejilla y ruedas; los productos (data-prod) aparecen al tocar */
  function carrito(id, x, y) {
    var s = R(x, y, 12, 1, 'var(--tq-crema-suave)') + R(x, y + 6, 12, 1, 'var(--tq-crema-suave)');
    for (var k = 0; k <= 12; k += 3) s += R(x + k, y, 1, 7, 'var(--tq-crema-suave)');
    s += R(x - 3, y - 2, 4, 1, 'var(--tq-crema-suave)') + R(x + 1, y + 7, 10, 1, 'var(--tq-gris)') +
      R(x + 1, y + 8, 2, 2, 'var(--tq-negro)') + R(x + 9, y + 8, 2, 2, 'var(--tq-negro)');
    return s;
  }
  function productos(id, x, y, colores) {
    var s = '';
    colores.forEach(function (c, k) { s += R(x + 1 + (k % 4) * 3, y - 3 - Math.floor(k / 4) * 3, 3, 3, c, 'data-prod="' + id + '" opacity="0"'); });
    return s;
  }
  function ticket(id) {
    return P.g(id, 0, 0, R(0, 0, 6, 8, 'var(--tq-papel)') + R(1, 2, 4, 1, 'var(--tq-papel-sombra)') + R(1, 4, 3, 1, 'var(--tq-papel-sombra)') +
      R(1, 6, 4, 1, 'var(--tq-anil)'), 'opacity="0" pointer-events="none"');
  }

  /* ---------- escena 1: el supermercado al anochecer ---------- */
  function tienda() {
    var s = P.capa(0.25, cielo('c91-e1-c', -12, 36, 'var(--tq-morado)', 'var(--tq-rosa-oscuro)') + R(-40, 30, 260, 40, 'var(--tq-morado)'));
    var lejos = '';
    for (var x = -36; x < 200; x += 18) {
      var h = 10 + (x * 7 % 9 + 9) % 9;
      lejos += R(x, 32 - h, 16, 40, 'var(--tq-morado-claro)') + R(x + 2, 30 - h, 12, 2, 'var(--tq-morado-claro)');
      lejos += R(x + 4, 36 - h, 2, 2, 'var(--tq-ventana)', 'opacity=".45"') + R(x + 10, 40 - h, 2, 2, 'var(--tq-ventana)', 'opacity=".35"');
    }
    s += P.capa(0.5, lejos);
    var fachada = ladrillo('c91-e1-l') + R(-40, 30, 260, 38, 'url(#c91-e1-l)') + R(-40, 30, 260, 2, 'var(--tq-piedra-oscura)');
    fachada += R(48, 33, 64, 11, 'var(--tq-anil-gris)') + R(48, 33, 64, 1, 'var(--tq-cielo)', 'opacity=".5"') + R(48, 43, 64, 1, 'var(--tq-sombra)') +
      T(80, 41, 'TESCO', 6, 'var(--tq-crema)');
    [[-34, 30], [2, 30], [122, 30], [158, 30]].forEach(function (v) {
      fachada += R(v[0], 47, 28, 15, 'var(--tq-ventana)') + R(v[0], 47, 28, 1, 'var(--tq-luz)') + R(v[0] + 13, 47, 2, 15, 'var(--tq-piedra-oscura)');
    });
    fachada += R(64, 47, 32, 21, 'var(--tq-vidrio)') + R(79, 47, 2, 21, 'var(--tq-anil-gris)') + R(64, 47, 32, 1, 'var(--tq-blanco)', 'opacity=".6"');
    var piso = R(-40, 68, 260, 30, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra-oscura)');
    for (var p = -40; p < 220; p += 20) piso += R(p, 80, 12, 1, 'var(--tq-crema-suave)', 'opacity=".35"');
    s += P.capa(0.8, fachada + piso);
    var cerca = '';
    [[4, CLIENTA, ['var(--tq-salsa)', 'var(--tq-comal)', 'var(--tq-anil)', 'var(--tq-crema)', 'var(--tq-salsa-clara)', 'var(--tq-oro)']],
      [96, HOMBRE, ['var(--tq-comal)']], [124, MUJER, ['var(--tq-anil)', 'var(--tq-rosa)', 'var(--tq-crema)']]].forEach(function (c, i) {
      var x = c[0];
      cerca += P.hot('k' + i, 'Tocar al cliente ' + (i + 1), x - 2, 34, 34, 36,
        persona('q' + i, x, 40, c[1], 'pointer-events="none"') + carrito('c' + i, x + 16, 58) + productos('k' + i, x + 16, 58, c[2])) + P.flecha(x + 8, 30);
    });
    s += P.capa(1, cerca + persona('pasa', -24, 40, HOMBRE2, 'pointer-events="none"') + velo('c91-e1-m', 40));
    s += P.capa(1.35, R(-22, 8, 3, 90, 'var(--tq-gris)') + R(-25, 6, 9, 3, 'var(--tq-gris)') + R(-24, 9, 7, 2, 'var(--tq-luz)', 'opacity=".8"') +
      R(178, 8, 3, 90, 'var(--tq-gris)') + R(175, 6, 9, 3, 'var(--tq-gris)') + R(176, 9, 7, 2, 'var(--tq-luz)', 'opacity=".8"'));
    return s;
  }

  /* ---------- escena 2: la caja con la tarjeta de prueba ---------- */
  function caja() {
    var s = P.capa(0.3, R(-40, -12, 260, 80, 'var(--tq-pared)'));
    var anaquel = '';
    for (var a = -36; a < 200; a += 26) {
      for (var n = 0; n < 3; n++) {
        anaquel += R(a, 12 + n * 12, 22, 1, 'var(--tq-piedra-oscura)');
        for (var k = 0; k < 5; k++) anaquel += R(a + 1 + k * 4, 6 + n * 12, 3, 6, ['var(--tq-salsa)', 'var(--tq-comal)', 'var(--tq-anil)', 'var(--tq-crema)', 'var(--tq-oro)'][(k + n + a) % 5 < 0 ? 0 : (k + n + a) % 5], 'opacity=".55"');
      }
    }
    s += P.capa(0.6, anaquel);
    var d = R(-40, 68, 260, 28, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += persona('cajera', 42, 30, MUJER, 'pointer-events="none"');
    d += R(24, 52, 80, 6, 'var(--tq-madera)') + R(24, 52, 80, 1, 'var(--tq-madera-clara)') + R(24, 58, 80, 10, 'var(--tq-cafe)') + R(24, 58, 80, 1, 'var(--tq-sombra)', 'opacity=".5"');
    d += R(30, 47, 14, 5, 'var(--tq-piedra)') + R(32, 48, 10, 2, 'var(--tq-tinta)');
    var lector = R(76, 44, 14, 8, 'var(--tq-tinta)') + R(77, 45, 12, 3, 'var(--tq-anil-gris)') + R(82, 44, 2, 8, 'var(--tq-negro)') +
      P.g('tarjeta', 0, 0, R(79, 36, 8, 5, 'var(--tq-anil)') + R(79, 37, 8, 1, 'var(--tq-negro)') + R(80, 39, 3, 1, 'var(--tq-crema)'), 'opacity="0"');
    d += P.hot('lector', 'Tocar el lector de tarjetas de la caja', 70, 32, 26, 24, lector) + P.flecha(83, 28);
    d += persona('cliente', 106, 40, CLIENTA, 'pointer-events="none"') + carrito('cc', 122, 58);
    var archivo = R(138, 46, 20, 22, 'var(--tq-manila)') + R(138, 46, 20, 2, 'var(--tq-manila-clara)') + R(144, 54, 8, 2, 'var(--tq-cafe)') +
      T(148, 64, 'DATOS', 3.6, 'var(--tq-comal-texto)');
    for (var t = 0; t < 3; t++) archivo += R(139 + t * 6, 42, 5, 4, 'var(--tq-papel)', 'data-guardado="' + t + '" opacity="0"');
    d += archivo + ticket('t0') + ticket('t1') + ticket('t2');
    s += P.capa(1, d + velo('c91-e2-m', 44));
    s += P.capa(1.35, R(-40, 86, 260, 10, 'var(--tq-piedra-oscura)') + R(-40, 86, 260, 1, 'var(--tq-gris)', 'opacity=".6"'));
    return s;
  }

  /* ---------- escena 3: la oficina que revisa las compras ---------- */
  function analisis() {
    var s = P.capa(0.3, R(-40, -12, 260, 80, 'var(--tq-pared)') + R(-40, 54, 260, 2, 'var(--tq-piedra)', 'opacity=".4"'));
    s += P.capa(0.6, R(8, 6, 34, 24, 'var(--tq-noche)') + R(8, 6, 34, 1, 'var(--tq-piedra)') + R(24, 6, 2, 24, 'var(--tq-piedra)') +
      P.estrellas([[12, 10], [32, 13], [16, 22], [38, 24]]) + P.luna(34, 16));
    var muro = R(60, 6, 92, 34, 'var(--tq-crema-suave)', 'opacity=".25"');
    for (var h = 0; h < 3; h++) {
      var x = 64 + h * 30;
      muro += R(x, 10, 24, 26, 'var(--tq-papel)') + R(x, 10, 24, 1, 'var(--tq-papel-sombra)');
      for (var l = 0; l < 4; l++) muro += R(x + 3, 14 + l * 5, 6 + ((l * 7 + h * 3) % 12), 2, 'var(--tq-anil-gris)', 'data-hoja="' + h + '" opacity="0"');
      muro += P.g('qh' + h, 0, 0, T(x + 12, 34, '?', 6, 'var(--tq-salsa)'), 'opacity="0"');
    }
    s += P.capa(0.8, muro);
    var d = R(-40, 68, 260, 28, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += R(4, 52, 54, 5, 'var(--tq-madera)') + R(4, 52, 54, 1, 'var(--tq-madera-clara)') + R(8, 57, 4, 11, 'var(--tq-cafe-oscuro)') + R(50, 57, 4, 11, 'var(--tq-cafe-oscuro)');
    d += R(30, 38, 20, 14, 'var(--tq-piedra)') + R(32, 40, 16, 9, 'var(--tq-tinta)');
    for (var m = 0; m < 3; m++) d += R(34, 42 + m * 2, 5 + (m * 4) % 9, 1, 'var(--tq-anil)', 'opacity=".9"');
    d += persona('an1', 14, 40, MUJER, 'pointer-events="none"') + persona('an2', 54, 40, HOMBRE2, 'pointer-events="none"');
    [[78, 0], [104, 1], [130, 2]].forEach(function (p) {
      var pila = '';
      for (var k = 0; k < 6; k++) pila += R(p[0] + (k % 2), 64 - k * 2, 14, 2, k % 2 ? 'var(--tq-papel)' : 'var(--tq-papel-pliegue)', 'data-pila="' + p[1] + '"');
      d += P.hot('p' + p[1], 'Tocar la pila de tickets ' + (p[1] + 1), p[0] - 3, 48, 22, 22, pila) + P.flecha(p[0] + 7, 46);
    });
    s += P.capa(1, d + velo('c91-e3-m', 40));
    return s;
  }

  /* ---------- escena 4: el informe y los vales ---------- */
  var HUD = [['MAY 1995', 12], ['FEB 1999', 496]];
  function informe() {
    var s = P.capa(0.3, R(-40, -12, 260, 80, 'var(--tq-pared)') + R(-40, 62, 260, 2, 'var(--tq-piedra)', 'opacity=".4"'));
    var fondo = '';
    for (var c = 0; c < 8; c++) fondo += R(-30 + c * 28, 40, 14, 22, 'var(--tq-gris)', 'opacity=".35"');
    s += P.capa(0.6, fondo);
    var d = R(-40, 68, 260, 28, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += R(20, 56, 120, 5, 'var(--tq-madera)') + R(20, 56, 120, 1, 'var(--tq-madera-clara)') + R(26, 61, 4, 7, 'var(--tq-cafe-oscuro)') + R(130, 61, 4, 7, 'var(--tq-cafe-oscuro)');
    d += R(64, 50, 32, 6, 'var(--tq-papel)') + R(64, 50, 32, 1, 'var(--tq-papel-sombra)') + R(66, 52, 18, 1, 'var(--tq-anil-gris)');
    for (var v = 0; v < 18; v++) d += R(40 + (v * 37) % 84, 53 - (v % 3), 2, 1, 'var(--tq-oro)', 'data-vale="' + v + '" opacity="0"');
    HUD.forEach(function (q, i) {
      var x = 12 + i * 76;
      d += P.hot('h' + i, 'Tocar el marcador de ' + (i ? 'febrero de 1999' : 'mayo de 1995'), x - 2, 4, 64, 34,
        marco(x, 8, 60, 28, q[0]) + T(x + 30, 23, '?', 6, 'var(--tq-luz)', 'middle', 'data-id="v' + i + '"') +
        T(x + 30, 31, 'MILLONES DE LIBRAS', 3.6, 'var(--tq-papel-sombra)'));
    });
    d += P.g('casi', 0, 0, marco(40, 40, 80, 12) + T(80, 48.5, 'CASI 500', 5, 'var(--tq-comal)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c91-e4-m', 46));
    return s;
  }

  window.CASO = {
    id: '9.1',
    transiciones: { 1: 'barrido', 2: 'mosaico', 3: { tipo: 'iris', x: 80, y: 30 }, 4: 'titulo' }, /* motor.js, TRANS */
    titulo: 'LO QUE SABE LA TARJETA',
    volver: '../../index.html',
    resolver: 'caso.html', mixto: true,
    duracionIntro: '~1 min',
    duracionCaso: '~15 min aquí y ~20 min en Colab',
    medios: 'medios.json',
    herramientas: ['Mirar una nube de puntos', 'Revisar el trabajo de un asistente'],
    despues: ['Abres el expediente aquí mismo y apuestas antes de mirar la libreta.', 'Mueves unos centros con el dedo sobre los clientes de una taquería.',
      'Terminas en un cuaderno corto: la tabla completa, tu revisión y tu firma.'],
    fuentes: [
      { t: 'Tesco PLC (1999). Annual Review and Summary Financial Statement 1999, p. 4', u: 'https://www.tescoplc.com/media/1440/annual_review_1999.pdf',
        n: 'El gráfico de los vales acumulados: 12 millones de libras en mayo de 1995 y 496 en febrero de 1999.' },
      { t: 'Davis, G. (2025). Computer Weekly, 22 de enero de 2025', u: 'https://www.computerweekly.com/feature/Clubcard-at-30-the-evolution-of-retail-loyalty',
        n: 'La prueba en unas pocas tiendas, los tres meses de compras de 1994 que revisó dunnhumby y la tarjeta en todas las tiendas en 1995.' }
    ],
    escenas: [
      { alt: 'Un supermercado al anochecer, con su letrero encendido y casas al fondo. Tres clientes esperan con sus carritos frente a la entrada; otro cruza caminando. Al tocar a cada cliente, su carrito se llena con cosas distintas y le aparece un signo de interrogación.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: tienda,
        montar: function (g) {
          var tocados = {}, hueco = g.q('c91-e1-m-hueco'), esc = g.q('c91-e1-m-esc');
          g.pos(hueco, 80, 52); esc.setAttribute('transform', 'scale(2.6)');
          parpadeo(g, esc, 2.6);
          [0, 1, 2].forEach(function (i) { reposo(g, g.q('q' + i), i); });
          var DICE = ['Una llena el carrito para toda la semana.', 'Otro solo pasa por algo para comer.', 'Otra compra para una fiesta.'];
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^k\d$/.test(id) || tocados[i]) return;
            tocados[i] = true;
            g.qa('[data-prod="k' + i + '"]').forEach(function (p, k) { g.espera(g.reducir ? 0 : 90 * k, function () { p.setAttribute('opacity', 1); g.sfx('tic'); }); });
            var q = g.q('q' + i + '-no'); g.op(q, 1); g.pop(q, 300); g.sfx('pregunta');
            if (Object.keys(tocados).length < 3) { g.decir(DICE[i]); return; }
            g.espera(g.reducir ? 0 : 700, function () { g.decir('Tres clientes, tres carritos distintos. En la caja, todos son iguales.'); g.listo(); });
          });
        },
        lineas: [
          { t: 'Inglaterra, 1994. En los supermercados Tesco entra gente de todo tipo.', al: function (g) {
            g.portada('INGLATERRA 1994', 'TESCO');
            var t = g.q('pasa'); caminar(g, t, 176, function () { g.op(t, 0); });
          } },
          { t: 'Cada quien llena su carrito distinto, y la caja no sabe quién es quién.', al: function (g) { g.camara(24, 14, 112, 2600, g.E.sua); } },
          { t: 'Toca a tres clientes.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'Una caja de supermercado con una cajera, una clienta con su carrito y un lector de tarjetas sobre el mostrador. Al tocar el lector, pasa una tarjeta y un ticket vuela a una caja de archivo que dice datos.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: caja,
        montar: function (g) {
          var n = 0, hueco = g.q('c91-e2-m-hueco'), esc = g.q('c91-e2-m-esc'), ocupado = false;
          g.pos(hueco, 80, 30); esc.setAttribute('transform', 'scale(2.6)');
          parpadeo(g, esc, 2.6);
          reposo(g, g.q('cajera'), 0); reposo(g, g.q('cliente'), 1);
          g.enTocar(function (id) {
            if (id !== 'lector' || n >= 3 || ocupado) return;
            ocupado = true;
            var k = n++, tj = g.q('tarjeta'), tk = g.q('t' + k);
            g.op(tj, 1); g.pos(tj, 0, -4); g.sfx('tic');
            g.mover(tj, 0, 8, g.reducir ? 0 : 260, g.E.ent, function () {
              g.op(tj, 0); g.pos(tj, 0, 0);
              g.op(tk, 1); g.pos(tk, 80, 40);
              g.mover(tk, 139 + k * 6, 37, g.reducir ? 0 : 700, g.E.sal, function () {
                g.op(tk, 0); g.qa('[data-guardado="' + k + '"]').forEach(function (r) { r.setAttribute('opacity', 1); });
                g.sfx('moneda'); ocupado = false;
                if (n < 3) { g.decir(['Un ticket con nombre.', 'Otro ticket, de otra persona.'][k]); return; }
                g.decir('Cada ticket ya sabe de quién es.'); g.listo();
              });
            });
          });
        },
        lineas: [
          { t: 'En unas pocas tiendas, Tesco prueba una tarjeta para sus clientes.', al: function (g) { g.camara(24, 10, 112, 2400, g.E.sua); } },
          { t: 'En la caja se pasa la tarjeta, y cada compra queda con nombre.', al: function (g) { g.camara(48, 14, 112, 2400, g.E.sua); } },
          { t: 'Toca el lector de la caja tres veces.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'De noche, en una oficina, dos personas trabajan junto a un escritorio con una computadora. En la pared hay tres hojas en blanco y en el piso tres pilas de tickets. Al tocar cada pila, se llena una hoja de la pared con barras y le aparece un signo de interrogación.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: analisis,
        montar: function (g) {
          var hecho = {}, hueco = g.q('c91-e3-m-hueco'), esc = g.q('c91-e3-m-esc');
          g.pos(hueco, 40, 44); esc.setAttribute('transform', 'scale(2.6)');
          parpadeo(g, esc, 2.6);
          reposo(g, g.q('an1'), 0); reposo(g, g.q('an2'), 1);
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^p\d$/.test(id) || hecho[i]) return;
            hecho[i] = true; g.sfx('tic');
            var pila = g.qa('[data-pila="' + i + '"]');
            pila.forEach(function (h, k) { if (k > 1) g.espera(g.reducir ? 0 : 80 * (6 - k), function () { h.setAttribute('opacity', 0); }); });
            g.qa('[data-hoja="' + i + '"]').forEach(function (b, k) { g.espera(g.reducir ? 0 : 300 + 120 * k, function () { b.setAttribute('opacity', 1); }); });
            g.espera(g.reducir ? 0 : 900, function () { var q = g.q('qh' + i); g.op(q, 1); g.pop(q, 300); g.sfx('pregunta'); });
            if (Object.keys(hecho).length < 3) { g.decir(['Compras de un mes.', 'Compras de otro mes.'][Object.keys(hecho).length - 1]); return; }
            g.espera(g.reducir ? 0 : 1300, function () { g.decir('Tres meses de compras, cliente por cliente. ¿Qué dicen?'); g.listo(); });
          });
        },
        lineas: [
          { t: 'Una empresa de análisis, dunnhumby, revisa tres meses de esas compras.', al: function (g) { g.camara(0, 12, 112, 2400, g.E.sua); } },
          { t: 'Pilas de tickets, cada uno con el nombre de quien compró.', al: function (g) { g.camara(48, 14, 112, 2400, g.E.sua); } },
          { t: 'Toca las tres pilas de tickets.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'Una sala con una mesa larga y un informe encima. Arriba, dos marcadores: los vales de la tarjeta acumulados a mayo de 1995 y a febrero de 1999. Al tocarlos suben a 12 y a 496 millones de libras y cae un letrero: casi 500. Encima se clava un gráfico del informe anual de Tesco de 1999.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: informe,
        montar: function (g) {
          var tocados = {}, hueco = g.q('c91-e4-m-hueco'), esc = g.q('c91-e4-m-esc');
          g.pos(hueco, 80, 40); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4);
          var DICE = ['Mayo de 1995: 12 millones de libras en vales.', 'Febrero de 1999: 496 millones, acumulados.'];
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^h\d$/.test(id) || tocados[i]) return;
            tocados[i] = true; g.sfx('tic');
            g.contar(g.q('v' + i), 0, HUD[i][1], g.reducir ? 0 : (i ? 1600 : 700), function (v) { return String(Math.round(v)); }, g.E.sal);
            g.qa('[data-vale]').forEach(function (v, k) { if (k % 2 === i) g.espera(g.reducir ? 0 : 60 * k, function () { v.setAttribute('opacity', 1); }); });
            if (Object.keys(tocados).length < 2) { g.decir(DICE[i]); return; }
            g.espera(g.reducir ? 0 : 1800, function () {
              golpe(g, g.q('casi'), function () { g.decir('Casi 500 millones de libras regalados en vales.'); g.listo(); }, 'var(--tq-oro)');
            });
          });
        },
        lineas: [
          { t: 'En 1995, la tarjeta llega a todas las tiendas de Tesco.', al: function (g) { g.camara(16, 14, 128, 2200, g.E.sua); } },
          { t: 'Cada compra con la tarjeta va sumando vales de descuento.', al: function (g) {
            g.camara(0, 0, 160, 1600, g.E.sua);
            g.archivo('tesco-informe-1999-vales', { lado: 'centro', ms: 4600 });
          } },
          { t: 'Toca los dos marcadores.', al: function (g) { g.quitarArchivo(); g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '9.1',
        lineas: ['Una tarjeta que regala dinero y anota cada compra.', 'Millones de clientes, y ninguno compra igual que otro.',
          '¿Qué harías tú con lo que sabe la tarjeta?']
      })
    ]
  };
})();
