/* Caso 8.8 · «La marca» (Países Bajos, 2012–2021) — intro corta de 3 escenas (formato del costo del error).
   Solo la intro: gancho público. La apuesta, la muestra de solicitudes, el asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/subsidios-paises-bajos.json): el informe «Ongekend onrecht» de la comisión de
   investigación de la Tweede Kamer, entregado el 17 de diciembre de 2020 (encabezado redibujado como cita breve); de 2012
   a 2019 se dio la calificación «opzet/grove schuld» (intención o negligencia grave) a entre 25,000 y 35,000 personas y,
   en una muestra posterior, 94 de cada 100 calificaciones eran injustas con los criterios de hoy (informe, p. 21); una
   firma faltante podía hacer que se reclamara el subsidio de todo el año (p. 16-17); el gabinete renunció el 15 de enero
   de 2021 (conferencia de prensa del gobierno).
   Prueba de spoiler: la intro no dice cómo se elegía a quién revisar, ni qué grupos cargaron con las marcas, ni nombra
   herramientas (herramientasOcultas). Las fuentes listadas tienen títulos que no cuentan el mecanismo.
   Caso con víctimas (familias e hijos): aviso en la ficha, sin personas afectadas en pantalla, sin humor, sin monedas.
   Dirección de arte: cielo tramado, 5 capas con parallax, faroles con cono escalonado y parpadeo, una persona con abrigo
   y un cartero que caminan con 6 cuadros, respiran y parpadean, el estanque con reflejos, cartas que viajan a las puertas,
   marcadores en marcos de HUD y golpes con anticipación. */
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

  /* ---------- escena 1: La Haya de noche, el edificio del Parlamento junto al estanque ---------- */
  function torre(x, base, h, color, claro, oscuro) {               // torre redonda de ladrillo con techo en punta
    var s = R(x, base - h, 10, h, color) + R(x, base - h, 2, h, claro) + R(x + 8, base - h, 2, h, oscuro);
    for (var k = 0; k < 6; k++) s += R(x + 1 + k, base - h - 2 - 2 * k, 8 - 2 * k > 0 ? 8 - 2 * k : 1, 2, 'var(--tq-piedra-oscura)');
    s += R(x + 4, base - h - 16, 2, 4, 'var(--tq-negro)');
    s += R(x + 4, base - h + 6, 2, 4, 'var(--tq-ventana-noche)', 'data-v="1"');
    return s;
  }
  function parlamento() {
    var s = P.capa(0.25, cielo('c88-e1-c', -16, 60, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [96, 8], [132, 4], [170, 9], [-24, 6], [206, 5], [118, 13]]) + P.luna(140, 10) +
      P.g('nube', 0, 0, R(14, 14, 30, 3, 'var(--tq-morado)') + R(20, 12, 16, 2, 'var(--tq-morado)') + R(110, 18, 26, 2, 'var(--tq-morado)')));
    var lejos = '';                                                    // la ciudad lejana en un solo tono, con una torre de iglesia
    [[-70, 16, 12], [-52, 12, 18], [-38, 16, 10], [-18, 12, 20], [-4, 16, 14], [16, 10, 16], [30, 16, 8], [150, 12, 18], [166, 14, 12], [182, 12, 22], [200, 16, 14]]
      .forEach(function (e) { lejos += R(e[0], 52 - e[2], e[1], e[2] + 8, 'var(--tq-gris)'); });
    lejos += R(-30, 22, 6, 38, 'var(--tq-gris)') + R(-29, 16, 4, 6, 'var(--tq-gris)') + R(-28, 10, 2, 6, 'var(--tq-gris)');
    s += P.capa(0.5, lejos);
    var m = '';                                                        // el salón con su fachada de piedra, dos torres y alas de ladrillo
    m += R(10, 30, 30, 28, 'var(--tq-ladrillo)') + R(10, 30, 30, 1, 'var(--tq-salsa-clara)') + R(120, 28, 36, 30, 'var(--tq-ladrillo)') + R(120, 28, 36, 1, 'var(--tq-salsa-clara)');
    for (var y = 34; y < 54; y += 7) for (var x = 13; x < 38; x += 6) m += R(x, y, 3, 4, 'var(--tq-ventana-noche)', 'data-v="1"');
    for (y = 32; y < 54; y += 7) for (x = 123; x < 154; x += 6) m += R(x, y, 3, 4, 'var(--tq-ventana-noche)', 'data-v="1"');
    m += R(50, 22, 60, 36, 'var(--tq-piedra-oscura)') + R(50, 22, 1, 36, 'var(--tq-piedra)') + R(109, 22, 1, 36, 'var(--tq-sombra)');
    for (var k = 0; k < 10; k++) m += R(60 + 2 * k, 21 - 2 * k, 40 - 4 * k, 2, 'var(--tq-piedra-oscura)');                 // frontón escalonado
    m += R(76, 8, 8, 6, 'var(--tq-piedra)') + R(79, 4, 2, 4, 'var(--tq-negro)');
    m += R(74, 26, 12, 14, 'var(--tq-ventana-noche)', 'data-v="1"') + R(79, 26, 2, 14, 'var(--tq-piedra-oscura)') + R(74, 32, 12, 1, 'var(--tq-piedra-oscura)'); // rosetón
    m += R(76, 46, 8, 12, 'var(--tq-cafe-oscuro)') + R(80, 52, 1, 1, 'var(--tq-oro)');                                       // puerta
    m += torre(42, 58, 30, 'var(--tq-ladrillo)', 'var(--tq-salsa-clara)', 'var(--tq-ladrillo-oscuro)') + torre(108, 58, 30, 'var(--tq-ladrillo)', 'var(--tq-salsa-clara)', 'var(--tq-ladrillo-oscuro)');
    s += P.capa(0.8, m + R(-80, 58, 320, 3, 'var(--tq-anil-gris)'));
    var c = R(-80, 61, 320, 4, 'var(--tq-piedra)') + R(-80, 61, 320, 1, 'var(--tq-arena)') + R(-80, 65, 320, 2, 'var(--tq-piedra-oscura)');
    for (x = -76; x < 240; x += 12) c += R(x, 61, 1, 4, 'var(--tq-piedra-oscura)');
    c += R(-80, 67, 320, 25, 'var(--tq-noche)');                                                                            // el estanque
    var ondas = '';
    for (y = 70; y < 90; y += 4) for (x = -74 + (y % 8); x < 236; x += 18) ondas += R(x, y, 6, 1, 'var(--tq-cielo)', 'opacity=".35"');
    c += P.g('ondas', 0, 0, ondas);
    c += P.g('reflejo', 0, 0, R(74, 70, 12, 2, 'var(--tq-ventana)', 'opacity=".35"') + R(76, 75, 8, 1, 'var(--tq-ventana)', 'opacity=".25"') + R(18, 72, 16, 1, 'var(--tq-ventana)', 'opacity=".25"') + R(126, 72, 22, 1, 'var(--tq-ventana)', 'opacity=".25"'), 'opacity="0"');
    c += farol(30, 36, 25) + cono('cono1', 29, 39, 5, 60) + farol(132, 36, 25) + cono('cono2', 131, 39, 5, 60);
    c += persona('ujier', -20, 33, { abrigo: 'var(--tq-comal)', claro: 'var(--tq-comal-claro)', oscuro: 'var(--tq-naranja)', pelo: 'var(--tq-cafe-oscuro)', carga: 'carpeta' });
    s += P.capa(1, c);
    var rama = function (x0, dir) {                                    // ramas desnudas de invierno, en grises azulados
      var r = R(x0, -10, 4, 106, 'var(--tq-anil-gris)');
      [[8, 6], [20, 10], [34, 7], [50, 12]].forEach(function (e) { r += R(dir > 0 ? x0 + 4 : x0 - e[1], e[0], e[1], 2, 'var(--tq-anil-gris)') + R(dir > 0 ? x0 + 4 + e[1] - 2 : x0 - e[1], e[0] - 4, 2, 4, 'var(--tq-anil-gris)'); });
      return r;
    };
    s += P.capa(1.35, rama(-46, 1) + rama(206, -1));
    return s;
  }

  /* ---------- escena 2: una calle de casas angostas, el cartero y los dos marcadores ---------- */
  function casa(x, w, h, color, claro, oscuro, i) {                     // casa con frontón escalonado, puerta y ranura de correo
    var base = 62, s = R(x, base - h, w, h, color) + R(x, base - h, 1, h, claro) + R(x + w - 1, base - h, 1, h, oscuro);
    for (var k = 0; k < 3; k++) s += R(x + 2 + 2 * k, base - h - 3 - 3 * k, w - 4 - 4 * k, 3, color) + R(x + 2 + 2 * k, base - h - 3 - 3 * k, w - 4 - 4 * k, 1, claro);
    for (var y = base - h + 3; y < base - 14; y += 8) for (var xx = x + 3; xx < x + w - 4; xx += 6) s += R(xx, y, 3, 5, 'var(--tq-ventana-noche)', 'data-w="1"');
    s += R(x + Math.round(w / 2) - 3, base - 11, 6, 11, 'var(--tq-cafe-oscuro)') + R(x + Math.round(w / 2) - 2, base - 7, 4, 1, 'var(--tq-oro)', 'data-ranura="' + i + '"');
    return s;
  }
  var PUERTAS = [];
  function calle() {
    var s = P.capa(0.25, cielo('c88-e2-c', -16, 50, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[12, 40], [44, 44], [120, 42], [150, 46], [-20, 44], [190, 41]]));
    var lejos = '';
    for (var x = -70; x < 240; x += 14) lejos += R(x, 24 + (x * 7 % 9), 12, 40, 'var(--tq-gris)') + R(x + 3, 20 + (x * 7 % 9), 6, 4, 'var(--tq-gris)');
    s += P.capa(0.5, lejos);
    var m = '', paleta = [['var(--tq-ladrillo)', 'var(--tq-salsa-clara)', 'var(--tq-ladrillo-oscuro)'], ['var(--tq-piedra-oscura)', 'var(--tq-piedra)', 'var(--tq-sombra)'],
      ['var(--tq-cafe)', 'var(--tq-madera-clara)', 'var(--tq-cafe-oscuro)']];
    PUERTAS = [];
    [[-34, 22, 34], [-12, 20, 30], [8, 22, 36], [30, 20, 32], [50, 22, 38], [72, 20, 30], [92, 22, 34], [114, 20, 36], [134, 22, 32], [156, 20, 34], [176, 22, 30]].forEach(function (c, i) {
      var p = paleta[i % 3]; m += casa(c[0], c[1], c[2], p[0], p[1], p[2], i); PUERTAS.push(c[0] + Math.round(c[1] / 2));
    });
    s += P.capa(0.8, m + R(-80, 62, 320, 2, 'var(--tq-anil-gris)'));
    var c = R(-80, 64, 320, 28, 'var(--tq-suelo)') + R(-80, 64, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (x = -76; x < 240; x += 8) c += R(x, 70 + (x % 16 ? 0 : 6), 4, 1, 'var(--tq-papel-sombra)', 'opacity=".25"');
    c += farol(66, 34, 30) + cono('cono3', 65, 37, 6, 63);
    c += P.g('cartas', 0, 0, [0, 1, 2, 3].map(function (i) { return P.g('carta' + i, 0, 0, R(-2, -1, 5, 3, 'var(--tq-papel)') + R(-2, -1, 5, 1, 'var(--tq-blanco)') + R(0, 0, 1, 1, 'var(--tq-salsa)'), 'opacity="0"'); }).join(''));
    c += persona('cartero', -20, 36, { abrigo: 'var(--tq-anil)', claro: 'var(--tq-cielo)', oscuro: 'var(--tq-traje)', pelo: 'var(--tq-cafe-oscuro)', gorra: true, carga: 'bolsa' }, 'pointer-events="none"');
    /* los dos marcadores, arriba, en el cielo de la calle */
    c += P.hot('panA', 'Tocar el marcador de personas marcadas de 2012 a 2019', 6, 2, 72, 34, P.g('panA-frente', 0, 0, marco(8, 8, 68, 26, 'MARCADAS 2012-2019')));
    c += P.hot('panB', 'Tocar el marcador de la muestra revisada después', 82, 2, 72, 34, P.g('panB-frente', 0, 0, marco(84, 8, 68, 26, 'MUESTRA REVISADA')));
    c += P.g('hudA', 0, 0, T(42, 19, '0', 6, 'var(--tq-comal)', 'middle', 'data-id="numA"') + T(42, 31.5, 'PERSONAS', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    c += P.g('hudA2', 0, 0, T(42, 26, 'A 35,000', 4.6, 'var(--tq-salsa-clara)', 'middle'), 'opacity="0" pointer-events="none"');
    c += P.g('hudB', 0, 0, '<g transform="translate(88 11) scale(.4)">' + P.rejilla(0, 0, 'm94', { n: 94, parcial: 0, base: 'var(--tq-crema-suave)', marca: 'var(--tq-salsa)', conMarca: true, semilla: 88 }) + '</g>' +
      T(130, 21, '0', 7, 'var(--tq-salsa)', 'middle', 'data-id="numB"') + T(130, 28.5, 'DE 100', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    c += P.g('flecha', 0, 0, P.flecha(42, 37, true)) + P.g('flecha2', 0, 0, P.flecha(118, 37, true));
    s += P.capa(1, c);
    var bolardos = function (x0, n) { var r = ''; for (var j = 0; j < n; j++) r += R(x0 + j * 9, 76, 3, 16, 'var(--tq-anil-gris)') + R(x0 + j * 9, 75, 3, 1, 'var(--tq-gris)') + R(x0 + j * 9, 80, 3, 1, 'var(--tq-oro)', 'opacity=".6"'); return r; };
    s += P.capa(1.35, bolardos(-74, 5) + bolardos(186, 5));
    return s;
  }
  /* el cartero entrega: una carta viaja de su bolsa a una ranura y la ventana de esa casa se enciende */
  function entregar(g, i, x0, y0) {
    var carta = g.q('carta' + (i % 4)), xd = PUERTAS[i], yd = 55;
    var vents = g.qa('[data-w]');
    if (g.reducir) { g.op(carta, 0); return; }
    g.pos(carta, x0, y0); g.op(carta, 1); g.sfx('pop');
    g.anim(420, function (t) { g.pos(carta, x0 + (xd - x0) * t, y0 + (yd - y0) * t - 10 * Math.sin(t * Math.PI)); }, g.E.lin, function () {
      g.op(carta, 0);
      var v = vents[(i * 5) % vents.length]; if (v) v.setAttribute('fill', 'var(--tq-ventana)');
    });
  }

  window.CASO = {
    id: '8.8',
    transiciones: { 1: 'mosaico', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'LA MARCA',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'Este caso trata de familias reales, con hijos pequeños, a las que una oficina de gobierno marcó como defraudadoras. No mostramos a ninguna de ellas.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas qué revisarías antes de ver las solicitudes.', 'Firmas si seguirías usando el sistema antes de saber qué pasó.'],
    fuentes: [
      { t: 'Tweede Kamer, Parlementaire ondervragingscommissie Kinderopvangtoeslag (17 de diciembre de 2020). Ongekend onrecht. Kamerstuk 35 510, nr. 2', u: 'https://www.officielebekendmakingen.nl/kst-35510-2.pdf',
        n: 'El encabezado de la primera escena; las 25,000 a 35,000 personas marcadas, la muestra de 94 de cada 100 (p. 21) y el subsidio de todo el año (p. 16-17).' },
      { t: 'Gobierno de los Países Bajos (15 de enero de 2021). Letterlijke tekst persconferentie na ministerraad', u: 'https://www.rijksoverheid.nl/documenten/2021/01/15/letterlijke-tekst-persconferentie-na-ministerraad-15-januari-2021',
        n: 'La renuncia del gabinete.' }
    ],
    escenas: [
      { alt: 'La Haya de noche. Frente a un estanque, un salón de piedra con frontón escalonado y dos torres de ladrillo, entre alas de ladrillo con ventanas. Una persona con abrigo camina por la orilla con una carpeta hacia la puerta, y las ventanas se encienden.',
        camara: { x: 0, y: 0, w: 160 },
        arte: parlamento,
        montar: function (g) {
          var nube = g.q('nube'), ondas = g.q('ondas');
          parpadeo(g, g.q('cono1')); parpadeo(g, g.q('cono2'));
          if (!g.reducir) {
            g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
            g.cada(260, function (n) { g.pos(ondas, n % 2 ? 1 : -1, 0); });
          }
        },
        lineas: [
          { t: 'La Haya, 17 de diciembre de 2020. El Parlamento recibe un informe.', al: function (g) { g.portada('2020', 'LA HAYA', function () { g.archivo('informe-ongekend-onrecht-2020', { lado: 'centro' }); }); } },
          { t: 'Se titula «Ongekend onrecht»: injusticia sin precedentes.', al: function (g) { g.sfx('pop'); } },
          { t: 'Trata de un subsidio que ayuda a pagar la guardería de los hijos.', al: function (g) {
            g.quitarArchivo();
            g.camara(24, 10, 112, 2600, g.E.sua);
            g.op(g.q('reflejo'), 1);
            g.qa('[data-v]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 200 + i * 90, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            caminar(g, 'ujier', -20, 58, 33, function () { g.qa('[data-s]').forEach(function (x) { x.setAttribute('opacity', 0); }); g.sfx('puerta'); });
          } }
        ] },
      { alt: 'Una calle de casas angostas con frontones escalonados, de noche, bajo un farol. Un cartero con gorra camina dejando cartas en las puertas. Arriba hay dos marcadores: al tocar el primero sube hasta 25,000 y aparece «a 35,000» personas marcadas de 2012 a 2019; al tocar el segundo, una rejilla de 100 cuadros se llena hasta 94.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: calle,
        montar: function (g) {
          var visto = {};
          parpadeo(g, g.q('cono3'));
          caminar(g, 'cartero', -20, 100, 36, null);
          if (!g.reducir) {
            var k = 0;
            g.cada(900, function () { if (k > 9) return; var el = g.q('cartero'); entregar(g, (k++ % PUERTAS.length), (el._x || 0) + 14, 50); });
          }
          var DATO = {
            panA: function () {
              golpe(g, g.q('hudA'), function () { g.contar(g.q('numA'), 0, 25000, g.reducir ? 0 : 1200, miles, g.E.sal); g.espera(g.reducir ? 0 : 1300, function () { g.pop(g.q('hudA2'), 280); g.op(g.q('hudA2'), 1); }); });
              return 'Marcadas de 2012 a 2019: entre 25,000 y 35,000 personas.';
            },
            panB: function () {
              golpe(g, g.q('hudB'), function () {
                var cuadros = g.qa('[data-r="m94"]');
                if (g.reducir) cuadros.forEach(function (c) { c.style.opacity = 1; });
                else cuadros.forEach(function (c, i) { g.espera(i * 12, function () { c.style.opacity = 1; }); });
                g.contar(g.q('numB'), 0, 94, g.reducir ? 0 : 1100, null, g.E.sal);
              });
              return 'Una muestra revisada después: con los criterios de hoy, 94 de cada 100 marcas eran injustas.';
            }
          };
          g.enTocar(function (id) {
            if (!DATO[id] || visto[id]) return; visto[id] = true;
            g.op(g.q(id === 'panA' ? 'flecha' : 'flecha2'), 0);
            g.mover(g.q(id + '-frente'), 0, 1, 200, g.E.sal);
            var dicho = DATO[id]();
            if (visto.panA && visto.panB) { g.decir(dicho + ' Es el número que no cuadra.'); g.listo(); }
            else g.decir(dicho + ' Falta el otro marcador.');
          });
        },
        lineas: [
          { t: 'Para vigilar el subsidio, un sistema elige qué solicitudes revisar.', al: function () {} },
          { t: 'A miles, la oficina les pone una marca: intención o negligencia grave.', al: function (g) { g.sfx('pop'); } },
          { t: 'Toca los dos marcadores.', al: function () {} }
        ] },
      C.final({
        codigo: '8.8',
        lineas: ['Una firma faltante podía costar el subsidio de todo el año.', 'En enero de 2021, el gobierno entero renunció.', '¿Quién paga cuando un sistema así se equivoca?']
      })
    ]
  };
})();
