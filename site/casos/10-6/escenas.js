/* Caso 10.6 (provisional; E66 del temario) · «Sin nombre» (Massachusetts, 1997) — intro corta de 3 escenas (formato del
   costo del error). Solo la intro: gancho público. La apuesta, la lista, el asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/sweeney-gobernador-1997.json), todos de Sweeney (1997), Journal of Law, Medicine &
   Ethics 25: 98-110 (encabezado redibujado como cita breve): la Group Insurance Commission compra el seguro médico de los
   empleados del estado y guarda datos sin identificar de unas 135,000 personas (empleados y familias); dio una copia a
   un investigador; la mayoría de las ciudades vende su lista de votantes; la lista de Cambridge de 1997 tiene 54,805
   votantes, con fecha de nacimiento, nombre y domicilio.
   Prueba de spoiler: la intro no dice qué datos se dejaron en el archivo, no cruza nada, no cuenta cuántas personas quedan,
   no menciona al gobernador ni nombra herramientas (herramientasOcultas). La única fuente de la ficha tiene un título que
   no cuenta el mecanismo; las demás (cuyos títulos lo delatan) solo aparecen en el caso, después de la firma.
   Datos de salud de personas reales: ninguno se muestra ni se insinúa (aviso en la ficha). Sin humor.
   Dirección de arte: cielo tramado, 5 capas con parallax, farol y lámpara con cono escalonado y parpadeo, una persona que
   camina con 6 cuadros, respira y parpadea, archiveros y disquetes, marcadores en marcos de HUD y golpes con anticipación. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function tramado(id, a, b, nivel) {
    var s = '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse">' + R(0, 0, 4, 4, a);
    for (var k = 0; k < 16; k++) if (BAYER[k] / 16 < nivel) s += R(k % 4, Math.floor(k / 4), 1, 1, b);
    return s + '</pattern>';
  }
  function cielo(pre, y0, y1, a, b) {
    var s = '<defs>', n = 5, h = (y1 - y0) / n;
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(-80, y0 + Math.round(i * h), 320, Math.min(Math.ceil(h) + 1, y1 - y0 - Math.round(i * h)), 'url(#' + pre + i + ')');
    return s;
  }
  /* marco de HUD con bisel (luz arriba a la izquierda), remaches, scanlines y cartucho */
  function marco(x, y, w, h, cartucho) {
    var s = R(x, y, w, h, 'var(--tq-panel)') + R(x, y, w, 1, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-piedra)') +
      R(x, y + h - 1, w, 1, 'var(--tq-sombra)') + R(x + w - 1, y, 1, h, 'var(--tq-sombra)');
    [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].forEach(function (p) { s += R(p[0], p[1], 1, 1, 'var(--tq-oro)'); });
    for (var yy = y + 3; yy < y + h - 2; yy += 2) s += R(x + 2, yy, w - 4, 1, 'var(--tq-tinta)', 'opacity=".5"');
    if (cartucho) s += R(x + 3, y - 4, Math.round(cartucho.length * 3.6) + 6, 5, 'var(--tq-comal)') + T(x + 6, y - 0.6, cartucho, 3.6, 'var(--tq-comal-texto)', 'start');
    return s;
  }
  /* golpe: anticipación (sube y se encoge), caída, congelar, aplastar y estirar, polvo, sacudida y rebote */
  function golpe(g, el, fin) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.sfx('golpe');
        g.chispas(cx, cy, { n: 10, color: 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir();
        g.espera(100, function () {
          g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
        });
      });
    });
  }
  /* cono de luz de un farol: franjas escalonadas que se abren hacia el piso */
  function cono(id, x, y, pasos, piso) {
    var s = '';
    for (var k = 0; k < pasos; k++) s += R(x - 2 * k, y + 5 * k, 6 + 4 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.2 - 0.02 * k).toFixed(3) + '"');
    return P.g(id, 0, 0, s + R(x - 2 * pasos - 4, piso, 14 + 4 * pasos, 2, 'var(--tq-luz)', 'opacity=".2"'), 'pointer-events="none"');
  }
  function farol(x, y0, alto) {
    return R(x, y0, 2, alto, 'var(--tq-negro)') + R(x - 3, y0 - 2, 8, 3, 'var(--tq-negro)') + R(x - 2, y0 + 1, 6, 2, 'var(--tq-luz)');
  }
  function parpadeo(g, el) {
    if (g.reducir) return;
    g.cada(110, function () { if (Math.random() < 0.86) return; g.op(el, 0.7); g.espera(110, function () { g.op(el, 1); }); });
  }
  function miles(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------- una persona de 16 x 28 unidades, mira a la derecha, 6 cuadros de caminar ----------
     o = { abrigo, claro, oscuro, pelo, gorra, carga: 'carpeta' | 'bolsa' } */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  function cuadro(k, o) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 7, o.oscuro, 'opacity=".9"');                                    // brazo de atrás
    s += R(6 + p[0], 21, 2, 6, 'var(--tq-traje)') + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 21, 2, 6, 'var(--tq-traje)') + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(4, 10 + b, 8, 12, o.abrigo) + R(4, 10 + b, 1, 12, o.claro) + R(11, 10 + b, 1, 12, o.oscuro) + R(7, 10 + b, 1, 12, o.oscuro, 'opacity=".5"');
    if (o.carga === 'bolsa') s += R(3, 14 + b, 3, 6, 'var(--tq-cafe)') + R(3, 14 + b, 3, 1, 'var(--tq-madera-clara)') + R(5, 10 + b, 1, 5, 'var(--tq-cafe-oscuro)');
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, o.pelo) + R(4, 3 + b, 2, 5, o.pelo);
    if (o.gorra) s += R(4, 0 + b, 8, 2, o.oscuro) + R(10, 2 + b, 3, 1, o.oscuro);
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, o.abrigo) + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');                // brazo de enfrente
    if (o.carga === 'carpeta') s += '<g data-s="1">' + R(11 + a, 13 + b, 6, 5, 'var(--tq-manila)') + R(11 + a, 13 + b, 6, 1, 'var(--tq-manila-clara)') + R(12 + a, 15 + b, 4, 1, 'var(--tq-papel-sombra)') + '</g>';
    if (o.carga === 'bolsa') s += '<g data-s="1">' + R(12 + a, 15 + b, 5, 3, 'var(--tq-papel)') + R(12 + a, 15 + b, 5, 1, 'var(--tq-blanco)') + '</g>';
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function persona(id, x, y, o, extra) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k, o);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    return P.g(id, x, y, sombra + '<g data-id="' + id + '-cuerpo">' + c + '</g>', extra);
  }
  function verCuadro(g, id, k) { g.qa('[data-id="' + id + '-cuerpo"] [data-f]').forEach(function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* caminar de x0 a x1: 3 unidades por cuadro (los pies no patinan); al llegar frena y descansa */
  function caminar(g, id, x0, x1, y, fin) {
    var el = g.q(id), x = x0, dir = x1 > x0 ? 1 : -1;
    if (g.reducir) { g.pos(el, x1, y); verCuadro(g, id, 2); if (fin) fin(); return; }
    var t = g.cada(110, function (n) {
      x += 3 * dir;
      if ((x - x1) * dir >= 0) {
        x = x1; clearInterval(t); g.pos(el, Math.round(x), y); verCuadro(g, id, 5);
        g.espera(140, function () { verCuadro(g, id, 2); reposo(g, id); if (fin) fin(); });
        return;
      }
      g.pos(el, Math.round(x), y); verCuadro(g, id, n % 6); if (n % 3 === 0) g.sfx('paso');
    });
  }
  /* reposo: respira cada ~2 s y parpadea cada 3 a 5 s */
  function reposo(g, id) {
    if (g.reducir) return;
    var cuerpo = g.q(id + '-cuerpo');
    g.cada(2000, function () { g.pos(cuerpo, 0, -1); g.espera(500, function () { g.pos(cuerpo, 0, 0); }); });
    (function parpadear() {
      g.espera(3000 + Math.round(Math.random() * 2000), function () {
        var ojos = g.qa('[data-id="' + id + '-cuerpo"] [data-ojo]');
        ojos.forEach(function (o) { o.setAttribute('opacity', 0); });
        g.espera(120, function () { ojos.forEach(function (o) { o.setAttribute('opacity', 1); }); parpadear(); });
      });
    })();
  }


  /* ---------- escena 1: un edificio de oficinas del estado, de noche ---------- */
  function oficinas() {
    var s = P.capa(0.25, cielo('c106-e1-c', -16, 60, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [96, 8], [132, 4], [170, 9], [-24, 6], [206, 5], [118, 13]]) + P.luna(24, 10) +
      P.g('nube', 0, 0, R(14, 16, 30, 3, 'var(--tq-morado)') + R(20, 14, 16, 2, 'var(--tq-morado)') + R(110, 18, 26, 2, 'var(--tq-morado)')));
    var lejos = '';                                                    // la ciudad lejana en un solo tono, con una cúpula
    [[-70, 16, 14], [-52, 12, 22], [-36, 14, 12], [-18, 12, 18], [150, 12, 20], [166, 14, 12], [182, 12, 24], [200, 16, 14]]
      .forEach(function (e) { lejos += R(e[0], 52 - e[2], e[1], e[2] + 8, 'var(--tq-gris)'); });
    lejos += R(132, 34, 20, 26, 'var(--tq-gris)');
    for (var k = 0; k < 5; k++) lejos += R(134 + 2 * k, 32 - 2 * k, 16 - 4 * k > 2 ? 16 - 4 * k : 2, 2, 'var(--tq-gris)');
    lejos += R(141, 20, 2, 6, 'var(--tq-gris)');
    s += P.capa(0.5, lejos);
    var m = '';                                                        // el edificio: piedra, cornisa, ventanas en rejilla
    m += R(28, 14, 104, 44, 'var(--tq-piedra-oscura)') + R(28, 14, 1, 44, 'var(--tq-piedra)') + R(131, 14, 1, 44, 'var(--tq-sombra)');
    m += R(24, 10, 112, 4, 'var(--tq-piedra)') + R(24, 13, 112, 1, 'var(--tq-sombra)', 'opacity=".5"');
    for (var y = 17; y < 44; y += 8) for (var x = 33; x < 128; x += 8) if (!(x > 70 && x < 90 && y > 34)) m += R(x, y, 4, 5, 'var(--tq-ventana-noche)', 'data-v="1"');
    m += T(80, 13.4, 'OFICINAS DEL ESTADO', 3.6, 'var(--tq-tinta)', 'middle');
    m += R(74, 46, 12, 12, 'var(--tq-cafe-oscuro)') + R(79, 46, 1, 12, 'var(--tq-cafe)') + R(84, 52, 1, 1, 'var(--tq-oro)');
    m += R(70, 56, 20, 2, 'var(--tq-piedra)');
    s += P.capa(0.8, m + R(-80, 58, 320, 3, 'var(--tq-anil-gris)'));
    var c = R(-80, 61, 320, 4, 'var(--tq-piedra)') + R(-80, 61, 320, 1, 'var(--tq-arena)') + R(-80, 65, 320, 2, 'var(--tq-piedra-oscura)');
    for (x = -76; x < 240; x += 12) c += R(x, 61, 1, 4, 'var(--tq-piedra-oscura)');
    c += R(-80, 67, 320, 25, 'var(--tq-suelo)');
    var rayas = '';
    for (x = -74; x < 236; x += 20) rayas += R(x, 78, 10, 1, 'var(--tq-papel-sombra)', 'opacity=".35"');
    c += P.g('rayas', 0, 0, rayas);
    c += P.g('reflejo', 0, 0, R(74, 70, 12, 2, 'var(--tq-ventana)', 'opacity=".3"') + R(40, 72, 16, 1, 'var(--tq-ventana)', 'opacity=".2"') + R(108, 72, 18, 1, 'var(--tq-ventana)', 'opacity=".2"'), 'opacity="0"');
    c += farol(16, 36, 25) + cono('cono1', 15, 39, 5, 60) + farol(144, 36, 25) + cono('cono2', 143, 39, 5, 60);
    c += persona('ujier', -20, 33, { abrigo: 'var(--tq-comal)', claro: 'var(--tq-comal-claro)', oscuro: 'var(--tq-naranja)', pelo: 'var(--tq-cafe-oscuro)', carga: 'carpeta' });
    s += P.capa(1, c);
    var rama = function (x0, dir) {                                    // ramas desnudas, en grises azulados
      var r = R(x0, -10, 4, 106, 'var(--tq-anil-gris)');
      [[8, 6], [20, 10], [34, 7], [50, 12]].forEach(function (e) { r += R(dir > 0 ? x0 + 4 : x0 - e[1], e[0], e[1], 2, 'var(--tq-anil-gris)') + R(dir > 0 ? x0 + 4 + e[1] - 2 : x0 - e[1], e[0] - 4, 2, 4, 'var(--tq-anil-gris)'); });
      return r;
    };
    s += P.capa(1.35, rama(-46, 1) + rama(206, -1));
    return s;
  }

  /* ---------- escena 2: el cuarto de archivo, con la lámpara, los archiveros, la mesa y dos disquetes ---------- */
  function archivero(x, h) {                                           // archivero de cuatro cajones con su etiqueta
    var s = R(x, 62 - h, 14, h, 'var(--tq-anil-gris)') + R(x, 62 - h, 1, h, 'var(--tq-vidrio)', 'opacity=".5"') + R(x + 13, 62 - h, 1, h, 'var(--tq-sombra)');
    for (var k = 0; k < 4; k++) {
      var y = 62 - h + 2 + k * Math.floor((h - 2) / 4);
      s += R(x + 2, y, 10, Math.floor((h - 2) / 4) - 2, 'var(--tq-gris)') + R(x + 5, y + 1, 4, 2, 'var(--tq-papel)', 'opacity=".8"') + R(x + 6, y + 4, 2, 1, 'var(--tq-oro)');
    }
    return s;
  }
  function archivo() {
    var s = P.capa(0.25, R(-80, -16, 320, 108, 'var(--tq-pared)') + '<defs>' + tramado('c106-e2-p', 'var(--tq-pared)', 'var(--tq-vacio)', 0.25) + '</defs>' +
      R(-80, -16, 320, 108, 'url(#c106-e2-p)'));
    var v = R(-56, 6, 34, 30, 'var(--tq-cafe-oscuro)') + R(-54, 8, 30, 26, 'var(--tq-noche)') + R(-40, 8, 2, 26, 'var(--tq-cafe-oscuro)') + R(-54, 20, 30, 2, 'var(--tq-cafe-oscuro)');
    v += P.estrellas([[-50, 12], [-30, 14], [-46, 26], [-28, 28]]);
    s += P.capa(0.5, v + R(-80, 40, 320, 2, 'var(--tq-sombra)', 'opacity=".4"'));
    var m = '';
    [-20, -4, 12, 108, 124, 140, 156].forEach(function (x, i) { m += archivero(x, i % 2 ? 26 : 30); });
    s += P.capa(0.8, m + R(-80, 62, 320, 2, 'var(--tq-sombra)', 'opacity=".5"'));
    var c = R(-80, 64, 320, 28, 'var(--tq-madera)') + R(-80, 64, 320, 1, 'var(--tq-madera-clara)');
    for (var x = -76; x < 240; x += 14) c += R(x, 64, 1, 28, 'var(--tq-cafe)', 'opacity=".5"');
    /* la mesa, la computadora y los dos disquetes */
    c += R(44, 56, 70, 3, 'var(--tq-cafe)') + R(44, 56, 70, 1, 'var(--tq-madera-clara)') + R(48, 59, 3, 16, 'var(--tq-cafe-oscuro)') + R(107, 59, 3, 16, 'var(--tq-cafe-oscuro)');
    c += R(70, 40, 22, 16, 'var(--tq-crema-suave)') + R(72, 42, 18, 11, 'var(--tq-noche)') + P.g('pantalla', 0, 0, R(73, 44, 10, 1, 'var(--tq-anil)') + R(73, 47, 14, 1, 'var(--tq-anil)') + R(73, 50, 7, 1, 'var(--tq-anil)'), 'opacity=".4"');
    c += R(76, 56, 10, 1, 'var(--tq-crema-suave)');
    c += P.g('disquetes', 0, 0, R(96, 52, 7, 4, 'var(--tq-anil)') + R(98, 52, 3, 1, 'var(--tq-crema-suave)') + R(99, 50, 7, 4, 'var(--tq-salsa)') + R(101, 50, 3, 1, 'var(--tq-crema-suave)'));
    c += P.g('pila', 0, 0, R(52, 52, 12, 4, 'var(--tq-manila)') + R(52, 52, 12, 1, 'var(--tq-manila-clara)') + R(53, 49, 11, 3, 'var(--tq-manila)') + R(53, 49, 11, 1, 'var(--tq-manila-clara)'));
    /* la lámpara del techo, arriba a la izquierda: su cono cae sobre la mesa */
    c += R(56, -16, 1, 52, 'var(--tq-negro)') + R(52, 36, 9, 3, 'var(--tq-negro)') + R(54, 38, 5, 1, 'var(--tq-luz)');
    c += cono('cono3', 54, 40, 3, 56);
    c += persona('archivista', -20, 36, { abrigo: 'var(--tq-anil)', claro: 'var(--tq-cielo)', oscuro: 'var(--tq-traje)', pelo: 'var(--tq-cafe-oscuro)', carga: 'carpeta' }, 'pointer-events="none"');
    /* los dos marcadores, arriba */
    c += P.hot('panA', 'Tocar el marcador de las personas en los datos de la comisión', 6, 2, 72, 34, P.g('panA-frente', 0, 0, marco(8, 8, 68, 26, 'DATOS SIN NOMBRE')));
    c += P.hot('panB', 'Tocar el marcador de la lista de votantes de Cambridge', 82, 2, 72, 34, P.g('panB-frente', 0, 0, marco(84, 8, 68, 26, 'LISTA DE VOTANTES')));
    c += P.g('hudA', 0, 0, T(42, 14.5, 'UNAS', 3.6, 'var(--tq-crema)') + T(42, 23, '0', 6, 'var(--tq-comal)', 'middle', 'data-id="numA"') + T(42, 31.5, 'PERSONAS', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    c += P.g('hudB', 0, 0, T(118, 14.5, 'CAMBRIDGE 1997', 3.6, 'var(--tq-crema)') + T(118, 23, '0', 6, 'var(--tq-anil)', 'middle', 'data-id="numB"') + T(118, 31.5, 'VOTANTES', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    c += P.g('flecha', 0, 0, P.flecha(42, 37, true)) + P.g('flecha2', 0, 0, P.flecha(118, 37, true));
    s += P.capa(1, c);
    s += P.capa(1.35, R(-80, -16, 12, 108, 'var(--tq-sombra)') + R(-68, -16, 2, 108, 'var(--tq-gris)') + R(228, -16, 12, 108, 'var(--tq-sombra)') + R(226, -16, 2, 108, 'var(--tq-gris)'));
    return s;
  }

  window.CASO = {
    id: '10.6',
    transiciones: { 1: 'mosaico', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'SIN NOMBRE',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'Este caso trata del expediente médico de una persona real y de los datos de miles de familias. No mostramos ni insinuamos ningún dato de salud de nadie.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas qué tan anónimo es un registro sin nombre.', 'Firmas si publicarías el archivo antes de saber qué pasó.'],
    fuentes: [
      { t: 'Sweeney, L. (1997). Weaving Technology and Policy Together to Maintain Confidentiality. Journal of Law, Medicine & Ethics, 25, 98-110', u: 'https://latanyasweeney.org/JLME.pdf',
        n: 'El encabezado de la primera escena; la comisión, las 135,000 personas, la copia para un investigador, la venta de listas de votantes y los 54,805 votantes de Cambridge en 1997.' }
    ],
    escenas: [
      { alt: 'Massachusetts de noche. Un edificio de oficinas del estado, de piedra, con muchas ventanas, entre dos faroles; a lo lejos, la silueta de la ciudad y una cúpula. Una persona con abrigo camina por la banqueta con una carpeta hacia la puerta, y las ventanas se encienden.',
        camara: { x: 0, y: 0, w: 160 },
        arte: oficinas,
        montar: function (g) {
          var nube = g.q('nube'), rayas = g.q('rayas');
          parpadeo(g, g.q('cono1')); parpadeo(g, g.q('cono2'));
          if (!g.reducir) {
            g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
            g.cada(300, function (n) { g.pos(rayas, n % 2 ? 1 : 0, 0); });
          }
        },
        lineas: [
          { t: 'Massachusetts, 1997. Un artículo revisa quién comparte datos médicos.', al: function (g) { g.portada('1997', 'MASSACHUSETTS', function () { g.archivo('encabezado-jlme-1997', { lado: 'centro' }); }); } },
          { t: 'Un ejemplo: la comisión que compra el seguro médico del estado.', al: function (g) { g.sfx('pop'); } },
          { t: 'Guarda datos de unas 135,000 personas: empleados y sus familias.', al: function (g) {
            g.quitarArchivo();
            g.camara(24, 8, 112, 2600, g.E.sua);
            g.op(g.q('reflejo'), 1);
            g.qa('[data-v]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 200 + i * 60, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            caminar(g, 'ujier', -20, 62, 33, function () { g.qa('[data-s]').forEach(function (x) { x.setAttribute('opacity', 0); }); g.sfx('puerta'); });
          } }
        ] },
      { alt: 'Un cuarto de archivo de noche, con archiveros de cuatro cajones, una ventana y una lámpara que ilumina una mesa con una computadora, carpetas y dos disquetes. Una persona camina hacia la mesa. Arriba hay dos marcadores: al tocar el primero sube hasta unas 135,000 personas en los datos sin nombre; al tocar el segundo sube hasta 54,805 votantes en la lista de Cambridge de 1997.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: archivo,
        montar: function (g) {
          var visto = {};
          parpadeo(g, g.q('cono3'));
          caminar(g, 'archivista', -20, 24, 36, null);
          if (!g.reducir) g.cada(700, function (n) { g.op(g.q('pantalla'), n % 2 ? 0.4 : 0.7); });
          var DATO = {
            panA: function () {
              golpe(g, g.q('hudA'), function () { g.contar(g.q('numA'), 0, 135000, g.reducir ? 0 : 1300, miles, g.E.sal); });
              g.pop(g.q('pila'), 260);
              return 'Datos de unas 135,000 personas, sin nombres.';
            },
            panB: function () {
              golpe(g, g.q('hudB'), function () { g.contar(g.q('numB'), 0, 54805, g.reducir ? 0 : 1200, miles, g.E.sal); });
              g.pop(g.q('disquetes'), 260);
              return 'La lista de votantes de Cambridge de 1997: 54,805 personas, con nombre y domicilio.';
            }
          };
          g.enTocar(function (id) {
            if (!DATO[id] || visto[id]) return; visto[id] = true;
            g.op(g.q(id === 'panA' ? 'flecha' : 'flecha2'), 0);
            g.mover(g.q(id + '-frente'), 0, 1, 200, g.E.sal);
            var dicho = DATO[id]();
            if (visto.panA && visto.panB) { g.decir(dicho + ' Dos archivos de la misma época.'); g.listo(); }
            else g.decir(dicho + ' Falta el otro marcador.');
          });
        },
        lineas: [
          { t: 'Los datos salen sin nombres. Una copia va a un investigador.', al: function (g) { g.sfx('pop'); } },
          { t: 'La mayoría de las ciudades vende su lista de votantes.', al: function () {} },
          { t: 'Toca los dos marcadores.', al: function () {} }
        ] },
      C.final({
        codigo: '10.6',
        lineas: ['La lista trae la fecha de nacimiento, el nombre y el domicilio.', 'En juego: la intimidad médica de unas 135,000 personas.', '¿Qué tan anónimo es un dato sin nombre?']
      })
    ]
  };
})();
