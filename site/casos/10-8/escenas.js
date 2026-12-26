/* Caso 10.8 · «La directiva» (E61 del temario: Boeing 737 MAX; el ID 10.8 es provisional) — intro corta de 3 escenas
   (formato del costo del error). Solo la intro: gancho público. La apuesta, el registro de aprobaciones, el asistente y la
   revelación viven en caso.html.
   Hechos verificados (casos/staging/boeing-737-max.json): la FAA emitió la directiva de emergencia AD 2018-23-51 el 7 nov
   2018 para los 737-8 y -9, por órdenes repetidas de bajar la nariz con el estabilizador (Federal Register, 6 dic 2018);
   la FAA dio el certificado del 737-8, el primer modelo, el 8 mar 2017 (Cámara de Representantes, 2020, p. 5); hay dos sensores de ángulo de
   ataque, uno a cada lado de la nariz; el izquierdo de PK-LQP se cambió en Denpasar el 28 oct 2018 y tenía un sesgo de 21
   grados que la prueba de instalación no detectó (KNKT, 2019); hubo accidentes en 2018 y 2019 y la FAA prohibió volar el
   737 MAX el 13 mar 2019 (FAA, resumen de su revisión, 2020).
   Prueba de spoiler: la intro no dice con cuántos sensores decide el sistema, no dice quién aprobó qué ni nombra
   herramientas (herramientasOcultas). Caso con víctimas (docs/GUIA_CASOS.md): aviso en la ficha; sin accidentes, sin
   víctimas ni pasajeros, sin sonido ni destello en las cifras. Dirección de arte: cielo tramado, 5 capas con parallax,
   persona de 6 cuadros con sombra y reposo, reflector con cono escalonado, lámpara del hangar con penumbra, cifras en
   marcos de HUD con odómetro y golpe con anticipación. */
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
  function cielo(pre, x0, w, y0, y1, a, b) {
    var s = '<defs>', n = 5, h = (y1 - y0) / n;
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(x0, y0 + Math.round(i * h), w, Math.min(Math.ceil(h) + 1, y1 - y0 - Math.round(i * h)), 'url(#' + pre + i + ')');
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
  /* golpe sin destello ni sonido (caso con víctimas): anticipación, caída, aplastar y estirar, polvo, sacudida y rebote */
  function golpe(g, el, fin) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.chispas(cx, cy, { n: 10, color: 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir();
        g.espera(100, function () {
          g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
        });
      });
    });
  }
  /* luz de una lámpara: velo de penumbra con un hueco escalonado que parpadea a pasos */
  function velo(pre) {
    var hueco = P.disco(0, 0, 34, 'var(--tq-gris)') + P.disco(0, 0, 25, 'var(--tq-pared)') + P.disco(0, 0, 17, 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".5" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }

  /* ---------- una persona de 16 x 28 unidades, mira a la derecha, 6 cuadros de caminar ----------
     ropa: { t: torso, c: luz, o: sombra, p: pantalón, largo: cabello largo, chaleco: franja reflejante } */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  var ANIL = { t: 'var(--tq-anil)', c: 'var(--tq-cielo)', o: 'var(--tq-anil-gris)', p: 'var(--tq-traje)', chaleco: true };
  var COMAL = { t: 'var(--tq-comal)', c: 'var(--tq-comal-claro)', o: 'var(--tq-naranja)', p: 'var(--tq-traje)', largo: true };
  function cuadro(k, ropa, carga) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 6, ropa.o, 'opacity=".85"');                                        // brazo de atrás
    s += R(6 + p[0], 21, 2, 6, ropa.p) + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 21, 2, 6, ropa.p) + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(4, 10 + b, 8, 12, ropa.t) + R(4, 10 + b, 1, 12, ropa.c) + R(11, 10 + b, 1, 12, ropa.o);  // torso con luz y sombra
    if (ropa.chaleco) s += R(4, 15 + b, 8, 1, 'var(--tq-crema)', 'opacity=".8"');                   // franja reflejante
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, 'var(--tq-cafe-oscuro)');
    s += ropa.largo ? R(4, 3 + b, 2, 8, 'var(--tq-cafe-oscuro)') : R(4, 3 + b, 1, 3, 'var(--tq-cafe-oscuro)');
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, ropa.t) + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');              // brazo de enfrente
    if (carga === 'hoja') s += R(11 + a, 14 + b, 4, 5, 'var(--tq-papel)') + R(11 + a, 14 + b, 4, 1, 'var(--tq-papel-sombra)');
    if (carga === 'lampara') s += R(11 + a, 16 + b, 4, 2, 'var(--tq-gris)') + R(15 + a, 16 + b, 1, 2, 'var(--tq-luz)');
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function persona(id, x, y, ropa, carga, extra, espejo) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k, ropa, carga);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    var cuerpo = '<g data-id="' + id + '-cuerpo">' + c + '</g>';
    if (espejo) cuerpo = '<g transform="translate(16 0) scale(-1 1)">' + cuerpo + '</g>';
    return P.g(id, x, y, sombra + cuerpo, extra);
  }
  function verCuadro(g, id, k) { g.qa('[data-id="' + id + '-cuerpo"] [data-f]').forEach(function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* caminar de x0 a x1: 3 unidades por cuadro, los pies no patinan; al llegar, frena y descansa */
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

  /* un avión de pasillo único, de perfil, mirando a la izquierda, sin colores de ninguna aerolínea.
     El estabilizador horizontal (la cola) va en su propio grupo para poder inclinarlo. */
  function avion(x, y) {
    var s = '';
    [[72, -2, 12, 2], [74, -5, 10, 3], [76, -8, 8, 3], [78, -11, 6, 3], [80, -14, 4, 3]].forEach(function (t) {   // timón, en flecha
      s += R(x + t[0], y + t[1], t[2], t[3], 'var(--tq-anil-gris)') + R(x + t[0], y + t[1], 1, t[3], 'var(--tq-cielo)', 'opacity=".5"');
    });
    s += R(x + 8, y, 76, 9, 'var(--tq-papel)') + R(x + 8, y, 76, 1, 'var(--tq-crema)') + R(x + 8, y + 7, 76, 2, 'var(--tq-papel-sombra)');   // fuselaje
    s += R(x + 2, y + 2, 6, 6, 'var(--tq-papel)') + R(x, y + 4, 2, 3, 'var(--tq-papel-sombra)') + R(x + 4, y + 1, 4, 1, 'var(--tq-crema)'); // nariz
    s += R(x + 5, y + 2, 4, 2, 'var(--tq-ventana-noche)');                                       // cabina
    for (var i = 0; i < 15; i++) s += R(x + 14 + i * 4, y + 3, 2, 1, 'var(--tq-ventana)', 'data-vent="1" opacity=".25"');
    s += R(x + 32, y + 8, 28, 2, 'var(--tq-gris)') + R(x + 44, y + 10, 14, 2, 'var(--tq-gris)');   // ala
    s += R(x + 34, y + 10, 10, 5, 'var(--tq-piedra)') + R(x + 34, y + 10, 10, 1, 'var(--tq-crema-suave)') + R(x + 33, y + 11, 1, 3, 'var(--tq-negro)'); // motor
    s += R(x + 12, y + 9, 1, 5, 'var(--tq-negro)') + R(x + 11, y + 14, 3, 2, 'var(--tq-negro)');   // tren de nariz
    s += R(x + 48, y + 12, 1, 4, 'var(--tq-negro)') + R(x + 46, y + 14, 5, 2, 'var(--tq-negro)');  // tren principal
    s += P.g('estab', 0, 0, R(x + 74, y + 1, 14, 2, 'var(--tq-gris)') + R(x + 74, y + 1, 14, 1, 'var(--tq-piedra)'));
    s += R(x + 82, y - 15, 1, 1, 'var(--tq-salsa)', 'data-baliza="1"');                          // luz de la cola
    return s;
  }

  /* ---------- escena 1: la plataforma de un aeropuerto, de noche ---------- */
  function plataforma() {
    var s = P.capa(0.25, cielo('c108-e1-c', -80, 320, -16, 60, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [94, 7], [132, 4], [170, 9], [-24, 6], [206, 5], [116, 12], [-50, 11]]) +
      P.g('nube', 0, 0, R(16, 12, 28, 3, 'var(--tq-morado)') + R(22, 10, 14, 2, 'var(--tq-morado)') + R(124, 15, 24, 2, 'var(--tq-morado)')));
    var lejos = '';                                                         // ciudad y cerros lejanos en un solo tono
    [[-80, 50, 30], [-56, 44, 40], [-20, 48, 34], [10, 46, 30], [36, 49, 26], [120, 47, 36], [150, 45, 40], [186, 48, 40]]
      .forEach(function (e) { lejos += R(e[0], e[1], e[2], 60 - e[1], 'var(--tq-gris)'); });
    [[-44, 46], [-8, 50], [128, 49], [164, 47]].forEach(function (v) { lejos += R(v[0], v[1], 1, 1, 'var(--tq-luz)', 'opacity=".6"'); });
    s += P.capa(0.5, lejos);
    var m = '';                                                             // torre de control y hangar
    m += R(104, 20, 6, 38, 'var(--tq-piedra-oscura)') + R(104, 20, 1, 38, 'var(--tq-piedra)') + R(100, 14, 14, 7, 'var(--tq-piedra-oscura)') +
      R(101, 15, 12, 4, 'var(--tq-ventana-noche)', 'data-torre="1"') + R(106, 10, 2, 4, 'var(--tq-gris)');
    m += R(-40, 30, 64, 28, 'var(--tq-piedra-oscura)') + R(-40, 30, 64, 1, 'var(--tq-piedra)');
    for (var x = -36; x < 22; x += 8) m += R(x, 32, 1, 26, 'var(--tq-sombra)', 'opacity=".6"');
    m += R(30, 40, 26, 18, 'var(--tq-pared)') + R(30, 40, 26, 1, 'var(--tq-piedra)') + R(55, 40, 1, 18, 'var(--tq-sombra)');   // la oficina de la aerolínea
    m += R(34, 44, 8, 6, 'var(--tq-ventana-noche)', 'data-ofi="1"') + R(46, 44, 6, 14, 'var(--tq-sombra)') + P.g('puertaLuz', 0, 0, R(46, 44, 6, 14, 'var(--tq-luz)', 'opacity=".5"'), 'opacity="0"');
    s += P.capa(0.8, m + R(-80, 58, 320, 2, 'var(--tq-anil-gris)'));
    var c = R(-80, 60, 320, 32, 'var(--tq-suelo)') + R(-80, 60, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (x = -76; x < 240; x += 14) c += R(x, 74, 7, 1, 'var(--tq-oro)', 'opacity=".35"');          // línea de rodaje
    c += avion(58, 40);
    c += R(156, 22, 2, 41, 'var(--tq-negro)') + R(152, 20, 10, 3, 'var(--tq-negro)') + R(153, 23, 8, 1, 'var(--tq-luz)');  // reflector
    var cono = '';
    for (var k = 0; k < 7; k++) cono += R(149 - 4 * k, 24 + 5 * k, 10 + 6 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.18 - 0.02 * k).toFixed(3) + '"');
    c += P.g('cono', 0, 0, cono + R(120, 61, 50, 2, 'var(--tq-luz)', 'opacity=".18"'), 'pointer-events="none"');
    c += R(158, 63, 10, 1, 'var(--tq-negro)', 'opacity=".45"');
    c += persona('ops', 24, 33, ANIL, 'hoja');
    s += P.capa(1, c);
    var borde = function (x0, n) { var r = ''; for (var j = 0; j < n; j++) r += R(x0 + j * 9, 82, 2, 3, 'var(--tq-anil-gris)') + R(x0 + j * 9, 81, 2, 1, (j % 2 ? 'var(--tq-oro)' : 'var(--tq-salsa-clara)'), 'opacity=".8"'); return r; };
    s += P.capa(1.35, borde(-76, 7) + borde(176, 7));
    return s;
  }

  /* ---------- escena 2: un hangar en Denpasar; la nariz de un avión, de perfil, con sus dos sensores ---------- */
  function hangar() {
    var s = P.capa(0.3, cielo('c108-e2-c', -60, 280, -10, 26, 'var(--tq-noche)', 'var(--tq-morado)') + P.estrellas([[4, 2], [40, 6], [96, 3], [150, 8], [188, 4]]));
    var f = '';                                                             // muro con ventanales altos y costillas del techo
    f += R(-60, 26, 280, 40, 'var(--tq-pared)');
    for (var x = -56; x < 220; x += 24) f += R(x, -10, 3, 76, 'var(--tq-gris)') + R(x, -10, 1, 76, 'var(--tq-anil-gris)');
    for (x = -50; x < 220; x += 24) f += R(x, 30, 16, 8, 'var(--tq-ventana-noche)');
    s += P.capa(0.55, f);
    var mm = '';                                                            // gabinetes y escalera
    mm += R(118, 40, 22, 26, 'var(--tq-salsa)') + R(118, 40, 22, 1, 'var(--tq-salsa-clara)') + R(139, 40, 1, 26, 'var(--tq-rosa-oscuro)');
    for (var y = 44; y < 64; y += 5) mm += R(120, y, 18, 1, 'var(--tq-rosa-oscuro)');
    mm += R(146, 34, 2, 32, 'var(--tq-gris)') + R(156, 34, 2, 32, 'var(--tq-gris)');
    for (y = 38; y < 66; y += 6) mm += R(146, y, 12, 1, 'var(--tq-gris)');
    s += P.capa(0.8, mm);
    var m = R(-60, 66, 280, 30, 'var(--tq-suelo)') + R(-60, 66, 280, 1, 'var(--tq-piedra)');
    for (x = -56; x < 220; x += 16) m += R(x, 78, 8, 1, 'var(--tq-papel-sombra)', 'opacity=".25"');
    /* la nariz, mirando a la izquierda: el lado izquierdo del avión es el que vemos */
    m += R(60, 30, 100, 26, 'var(--tq-papel)') + R(60, 30, 100, 2, 'var(--tq-crema)') + R(60, 52, 100, 4, 'var(--tq-papel-sombra)');
    m += R(50, 33, 10, 22, 'var(--tq-papel)') + R(44, 37, 6, 16, 'var(--tq-papel)') + R(40, 41, 4, 9, 'var(--tq-papel-sombra)') + R(44, 37, 16, 1, 'var(--tq-crema)');
    m += R(52, 34, 12, 5, 'var(--tq-ventana-noche)') + R(53, 35, 4, 2, 'var(--tq-cielo)', 'opacity=".5"') + R(66, 34, 4, 5, 'var(--tq-ventana-noche)');
    m += R(76, 34, 10, 16, 'var(--tq-papel-sombra)') + R(76, 34, 10, 1, 'var(--tq-crema)');          // puerta delantera
    for (var i = 0; i < 6; i++) m += R(94 + i * 10, 37, 4, 3, 'var(--tq-ventana-noche)');
    m += R(64, 56, 2, 10, 'var(--tq-negro)') + R(61, 63, 8, 3, 'var(--tq-negro)');                    // tren de nariz
    m += R(60, 66, 20, 1, 'var(--tq-negro)', 'opacity=".4"');
    /* sensor del otro lado (derecho): asoma detrás, más oscuro */
    m += P.hot('senDer', 'Tocar el sensor del lado derecho, al otro lado de la nariz', 52, 14, 20, 20,
      R(60, 26, 2, 5, 'var(--tq-gris)') + R(61, 22, 5, 2, 'var(--tq-gris)') + R(59, 30, 4, 1, 'var(--tq-piedra-oscura)'));
    /* sensor de este lado (izquierdo): una veleta pequeña bajo la cabina */
    m += P.hot('senIzq', 'Tocar el sensor del lado izquierdo, el más cercano', 48, 40, 22, 20,
      R(58, 46, 4, 4, 'var(--tq-gris)') + R(61, 47, 7, 2, 'var(--tq-piedra)') + R(66, 46, 2, 1, 'var(--tq-crema-suave)'));
    m += P.g('fIzq', 0, 0, P.flecha(60, 41, false)) + P.g('fDer', 0, 0, P.flecha(62, 16, false));
    m += persona('tec', 168, 37, COMAL, 'lampara', 'pointer-events="none"', true);
    m += R(84, -10, 1, 14, 'var(--tq-negro)') + R(80, 4, 9, 3, 'var(--tq-oro)') + R(81, 7, 7, 1, 'var(--tq-luz)');   // lámpara del hangar
    /* marcadores (aparecen al tocar) */
    m += P.g('hudI', 0, 0, marco(6, 6, 42, 14, 'SENSOR IZQ') + T(27, 15, 'CAMBIADO', 3.6, 'var(--tq-comal)'), 'opacity="0" pointer-events="none"');
    m += P.g('hudD', 0, 0, marco(108, 6, 42, 14, 'SENSOR DER') + T(129, 15, 'SIN CAMBIO', 3.6, 'var(--tq-anil)'), 'opacity="0" pointer-events="none"');
    m += P.g('hudC', 0, 0, marco(76, 63, 46, 16, 'DIFERENCIA') + T(89, 75, '00', 7, 'var(--tq-sombra)', 'middle', 'data-id="difB"') +
      T(88, 74, '00', 7, 'var(--tq-crema)', 'middle', 'data-id="dif"') + T(98, 73, 'GRADOS', 3.6, 'var(--tq-crema)', 'start'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, m + velo('c108-e2-m'));
    s += P.capa(1.3, R(6, 76, 16, 20, 'var(--tq-oro)') + R(6, 76, 16, 1, 'var(--tq-luz)') + R(8, 80, 12, 2, 'var(--tq-negro)', 'opacity=".5"') +
      R(152, -10, 12, 106, 'var(--tq-piedra-oscura)') + R(152, -10, 2, 106, 'var(--tq-piedra)'));
    return s;
  }
  function dos(v) { return (v < 10 ? '0' : '') + v; }

  window.CASO = {
    id: '10.8',
    transiciones: { 1: { tipo: 'iris', x: 92, y: 44 }, 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'LA DIRECTIVA',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'Este caso trata de dos accidentes de avión, en 2018 y 2019, en los que murieron 346 personas. No mostramos los accidentes ni a las víctimas.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas quién debía firmar antes de ver los documentos.', 'Firmas tu decisión antes de saber qué pasó después.'],
    fuentes: [
      { t: 'FAA (6 de diciembre de 2018), Airworthiness Directives; The Boeing Company Airplanes, AD 2018-23-51, Federal Register', u: 'https://www.govinfo.gov/content/pkg/FR-2018-12-06/html/2018-26365.htm',
        n: 'La directiva de emergencia del 7 de noviembre de 2018: número, fecha y lo que avisa.' },
      { t: 'Comité de Transporte e Infraestructura de la Cámara de Representantes de EE. UU. (septiembre de 2020), informe final sobre el 737 MAX', u: 'https://democrats-transportation.house.gov/imo/media/doc/final_boeing_737_max_report.pdf',
        n: 'La fecha del certificado del 737-8 y los dos accidentes.' },
      { t: 'KNKT, Indonesia (octubre de 2019), informe final sobre el PK-LQP (copia del informe oficial)', u: 'https://asianaviation.com/wp-content/uploads/2018-035-PK-LQP-Final-Report.pdf',
        n: 'Los dos sensores, el cambio en Denpasar y los 21 grados.' },
      { t: 'FAA (18 de noviembre de 2020), resumen de su revisión del Boeing 737 MAX', u: 'https://www.faa.gov/sites/faa.gov/files/2022-08/737_RTS_Summary.pdf',
        n: 'La orden del 13 de marzo de 2019 que prohibió volar el avión.' }
    ],
    escenas: [
      { alt: 'Un aeropuerto de noche. Al fondo, cerros, una torre de control y un hangar; al centro, un avión de pasillo único estacionado, sin colores de aerolínea, junto a un reflector encendido. Una persona con chaleco sale de una oficina con una hoja en la mano.',
        camara: { x: 0, y: 0, w: 160 },
        arte: plataforma,
        montar: function (g) {
          var nube = g.q('nube'), cono = g.q('cono'), baliza = g.qa('[data-baliza]')[0];
          if (!g.reducir) {
            g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
            g.cada(110, function () { if (Math.random() < 0.85) return; g.op(cono, 0.7); g.espera(110, function () { g.op(cono, 1); }); });
            g.cada(700, function (n) { baliza.setAttribute('opacity', n % 2 ? 0.2 : 1); });
          }
          g.qa('[data-torre],[data-ofi]').forEach(function (v) { v.setAttribute('fill', 'var(--tq-ventana)'); });
        },
        lineas: [
          { t: '7 de noviembre de 2018. La FAA manda una directiva de emergencia.', al: function (g) { g.portada('2018', 'EE. UU.', function () { g.archivo('directiva-2018-23-51', { lado: 'centro' }); }); } },
          { t: 'Va al Boeing 737 MAX: la FAA certificó su primer modelo en marzo de 2017.', al: function (g) {
            g.quitarArchivo();
            g.aparecer(g.q('puertaLuz'), 600);
            g.camara(16, 8, 128, 2600, g.E.sua);
            g.qa('[data-vent]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 300 + i * 90, function () { v.setAttribute('opacity', 1); }); });
            caminar(g, 'ops', 24, 66, 33);
          } },
          { t: 'Avisa que el avión podría bajar la nariz una y otra vez, por su cuenta.', al: function (g) {
            g.camara(56, 18, 96, 2200, g.E.sua);
            var est = g.q('estab');
            if (g.reducir) return;
            [0, 1, 2].forEach(function (k) {
              g.espera(900 + k * 700, function () { est.setAttribute('transform', 'translate(0 1)'); g.espera(300, function () { est.setAttribute('transform', 'translate(0 0)'); }); });
            });
          } }
        ] },
      { alt: 'Un hangar de noche, con ventanales altos y una lámpara colgante. La nariz de un avión, de perfil, tiene dos sensores pequeños: uno de este lado, bajo la cabina, y otro que asoma por arriba, del otro lado. Una técnica llega con una lámpara. Al tocar cada sensor aparece un marcador: el izquierdo, cambiado ese día; el derecho, sin cambio; y la diferencia entre los dos: 21 grados.',
        interactiva: true,
        camara: { x: 8, y: 0, w: 144 },
        arte: hangar,
        montar: function (g) {
          var esc = g.q('c108-e2-m-esc'), hueco = g.q('c108-e2-m-hueco'), visto = {};
          g.pos(hueco, 84, 34); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4);
          caminar(g, 'tec', 168, 132, 37);
          var DATO = { senIzq: ['hudI', 'fIzq', 'El izquierdo: el que cambiaron ese día.'], senDer: ['hudD', 'fDer', 'El derecho: no lo cambiaron.'] };
          g.enTocar(function (id) {
            var d = DATO[id]; if (!d || visto[id]) return; visto[id] = true;
            g.op(g.q(d[1]), 0);
            golpe(g, g.q(d[0]));
            if (!(visto.senIzq && visto.senDer)) { g.decir(d[2] + ' Falta el otro.'); return; }
            g.decir(d[2] + ' El nuevo marcaba 21 grados de más. La prueba de instalación no lo detectó.');
            g.espera(g.reducir ? 0 : 500, function () {
              golpe(g, g.q('hudC'), function () {
                ['dif', 'difB'].forEach(function (n) { g.contar(g.q(n), 0, 21, g.reducir ? 0 : 1200, dos, g.E.sal); });
              });
            });
            g.listo();
          });
        },
        lineas: [
          { t: 'El sistema que lo hace mira el ángulo del ala contra el aire.', al: function () {} },
          { t: 'Lo miden dos sensores, uno a cada lado de la nariz.', al: function (g) { g.camara(0, 6, 112, 2000, g.E.sua); } },
          { t: 'Denpasar, 28 de octubre de 2018: cambiaron uno. Toca los dos.', al: function (g) { g.camara(0, 0, 144, 1200, g.E.sua); g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '10.8',
        lineas: ['Hubo dos accidentes, en 2018 y 2019.', 'En marzo de 2019, la FAA prohibió volar el 737 MAX.', '¿Quién firmó que el sistema era seguro, y qué sabía al firmar?']
      })
    ]
  };
})();
