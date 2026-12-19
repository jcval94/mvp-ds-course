/* Caso 6.11 · «La sucursal que no cuadra» (E56 del temario: Horizon, Reino Unido) — intro corta de 3 escenas (formato del
   costo del error). Solo la intro: gancho público. La apuesta, los registros, el asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/horizon-post-office.json): la sentencia Bates and Others v Post Office Ltd (No 6)
   «Horizon Issues», [2019] EWHC 3408 (QB), del 16 de diciembre de 2019, en la Alta Corte (Rolls Building, Londres): su
   encabezado se redibuja como cita breve; el apéndice 2 de esa sentencia incluye el caso de Dalmellington (Escocia); el
   informe de Fujitsu del 19 de noviembre de 2015 (FUJ00085882): en octubre de 2015 llegó una bolsa de efectivo al
   servicio de extensión de Dalmellington y el sistema mostró un déficit de 24,000 libras; Bates (No 3), [2019] EWHC 606
   (QB), párr. 10: la regla general de la empresa era que un faltante de Horizon lo había causado quien atendía la
   sucursal; algunas personas pagaron de su bolsillo y otras fueron condenadas.
   Prueba de spoiler: la intro no muestra cuánto traía la bolsa ni cuántas veces se registró, no dice por qué no cuadra,
   no nombra herramientas (herramientasOcultas) ni dice qué decidieron los tribunales. Las fuentes listadas tienen
   títulos y direcciones que no cuentan el desenlace.
   Caso con víctimas (docs/GUIA_CASOS.md): aviso en la ficha, sin nombres de personas afectadas ni sus fotos, sin humor,
   sin sonido ni destello en la cifra. Dirección de arte: cielo tramado de noche, 5 capas con parallax, transeúntes de
   6 cuadros con sombra y reposo, farol con cono escalonado, sucursal con lámpara y penumbra, reloj y lluvia en la
   ventana, cifras en marcos de HUD con odómetro y golpe con anticipación. */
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
  /* luz de la lámpara: velo de penumbra con un hueco escalonado que parpadea a pasos */
  function velo(pre) {
    var hueco = P.disco(0, 0, 34, 'var(--tq-gris)') + P.disco(0, 0, 25, 'var(--tq-pared)') + P.disco(0, 0, 17, 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".55" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }
  function miles(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------- una persona de 16 x 28 unidades, mira a la derecha, 6 cuadros de caminar ----------
     ropa: { t: torso, c: luz, o: sombra, p: pantalón, largo: cabello largo }. Hombres en anil, mujeres en comal. */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  var ANIL = { t: 'var(--tq-anil)', c: 'var(--tq-cielo)', o: 'var(--tq-anil-gris)', p: 'var(--tq-traje)' };
  var COMAL = { t: 'var(--tq-comal)', c: 'var(--tq-comal-claro)', o: 'var(--tq-naranja)', p: 'var(--tq-traje)', largo: true };
  function cuadro(k, ropa) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 6, ropa.o, 'opacity=".85"');                                        // brazo de atrás
    s += R(6 + p[0], 21, 2, 6, ropa.p) + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 21, 2, 6, ropa.p) + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(4, 10 + b, 8, 12, ropa.t) + R(4, 10 + b, 1, 12, ropa.c) + R(11, 10 + b, 1, 12, ropa.o);  // torso con luz y sombra
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, 'var(--tq-cafe-oscuro)');
    s += ropa.largo ? R(4, 3 + b, 2, 8, 'var(--tq-cafe-oscuro)') : R(4, 3 + b, 1, 3, 'var(--tq-cafe-oscuro)');
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, ropa.t) + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');              // brazo de enfrente
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function persona(id, x, y, ropa, extra, espejo) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k, ropa);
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

  /* ---------- escena 1: la corte de noche, en una calle de Londres ---------- */
  function corte() {
    var s = P.capa(0.25, cielo('c611-e1-c', -16, 56, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [94, 7], [132, 4], [170, 9], [-24, 6], [206, 5], [116, 12]]) +
      P.g('nube', 0, 0, R(16, 12, 28, 3, 'var(--tq-morado)') + R(22, 10, 14, 2, 'var(--tq-morado)') + R(124, 15, 24, 2, 'var(--tq-morado)')));
    var lejos = '';                                                         // ciudad lejana en un solo tono
    [[-70, 16, 14], [-52, 10, 24], [-40, 18, 12], [-20, 12, 28], [-6, 16, 18], [12, 10, 22], [24, 14, 12], [126, 12, 26],
      [140, 16, 14], [158, 10, 30], [170, 18, 16], [190, 12, 20], [204, 16, 12]]
      .forEach(function (e) { lejos += R(e[0], 50 - e[2], e[1], e[2] + 6, 'var(--tq-gris)'); });
    lejos += R(150, 14, 2, 8, 'var(--tq-gris)') + R(148, 20, 6, 2, 'var(--tq-gris)');                    // una grúa lejana
    s += P.capa(0.5, lejos);
    var m = '';                                                             // el edificio de la corte: piedra y vidrio
    m += R(34, 10, 92, 48, 'var(--tq-piedra-oscura)') + R(34, 10, 92, 1, 'var(--tq-piedra)') + R(34, 10, 1, 48, 'var(--tq-piedra)') + R(125, 10, 1, 48, 'var(--tq-sombra)');
    for (var y = 14; y < 46; y += 6) for (var x = 38; x < 122; x += 6) m += R(x, y, 4, 4, 'var(--tq-ventana-noche)', 'data-v="1"');
    for (x = 37; x < 124; x += 6) m += R(x, 13, 1, 34, 'var(--tq-piedra)', 'opacity=".6"');                 // parteluces
    m += R(66, 46, 28, 12, 'var(--tq-sombra)') + R(68, 48, 24, 10, 'var(--tq-noche)');
    m += P.g('puertaLuz', 0, 0, R(68, 48, 24, 10, 'var(--tq-luz)', 'opacity=".55"') + R(74, 48, 1, 10, 'var(--tq-oro)') + R(85, 48, 1, 10, 'var(--tq-oro)'), 'opacity="0"');
    m += R(60, 42, 40, 3, 'var(--tq-piedra)') + R(60, 44, 40, 1, 'var(--tq-sombra)');                    // marquesina
    m += R(-2, 30, 30, 28, 'var(--tq-ladrillo)') + R(-2, 30, 30, 1, 'var(--tq-salsa-clara)') + R(27, 30, 1, 28, 'var(--tq-ladrillo-oscuro)');
    m += R(132, 26, 34, 32, 'var(--tq-ladrillo)') + R(132, 26, 34, 1, 'var(--tq-salsa-clara)') + R(132, 26, 1, 32, 'var(--tq-ladrillo-oscuro)');
    [[3, 36], [12, 36], [3, 46], [12, 46], [20, 46], [137, 32], [146, 32], [155, 32], [137, 44], [146, 44], [155, 44]]
      .forEach(function (v) { m += R(v[0], v[1], 5, 5, 'var(--tq-ventana-noche)', 'data-c="1"'); });
    s += P.capa(0.8, m + R(-80, 56, 320, 3, 'var(--tq-anil-gris)'));
    var c = R(-80, 59, 320, 4, 'var(--tq-piedra)') + R(-80, 59, 320, 1, 'var(--tq-arena)') + R(-80, 63, 320, 3, 'var(--tq-piedra-oscura)');
    for (x = -76; x < 240; x += 12) c += R(x, 59, 1, 4, 'var(--tq-piedra-oscura)');
    c += R(-80, 66, 320, 26, 'var(--tq-suelo)') + R(-80, 66, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (x = -70; x < 240; x += 16) c += R(x, 78, 8, 1, 'var(--tq-papel-sombra)', 'opacity=".3"');
    c += R(116, 24, 2, 39, 'var(--tq-negro)') + R(113, 22, 8, 3, 'var(--tq-negro)') + R(114, 25, 6, 2, 'var(--tq-luz)');     // farol
    var cono = '';
    for (var k = 0; k < 7; k++) cono += R(113 - 2 * k, 27 + 5 * k, 8 + 4 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.2 - 0.02 * k).toFixed(3) + '"');
    c += P.g('cono', 0, 0, cono + R(100, 62, 34, 2, 'var(--tq-luz)', 'opacity=".2"'), 'pointer-events="none"');
    c += R(118, 63, 9, 1, 'var(--tq-negro)', 'opacity=".45"');
    c += persona('pasoA', -20, 35, ANIL) + persona('pasoB', 172, 37, COMAL, '', true);
    s += P.capa(1, c);
    var reja = function (x0, n) { var r = R(x0, 72, n * 4, 1, 'var(--tq-anil-gris)') + R(x0, 84, n * 4, 1, 'var(--tq-anil-gris)'); for (var j = 0; j < n; j++) r += R(x0 + j * 4, 69, 1, 23, 'var(--tq-anil-gris)') + R(x0 + j * 4, 68, 1, 1, 'var(--tq-gris)'); return r; };
    s += P.capa(1.35, reja(-74, 13) + reja(180, 14));
    return s;
  }

  /* ---------- escena 2: el mostrador de una sucursal pequeña, de noche ---------- */
  function mostrador() {
    var s = P.capa(0.4, R(-60, -10, 280, 76, 'var(--tq-pared)'));
    var f = '';                                                             // anaqueles con paquetes y una ventana con lluvia
    [[-40, 14], [124, 14], [124, 32], [-40, 32]].forEach(function (a) {
      f += R(a[0], a[1] + 8, 40, 2, 'var(--tq-madera)') + R(a[0], a[1] + 8, 40, 1, 'var(--tq-madera-clara)');
      for (var i = 0; i < 4; i++) f += R(a[0] + 2 + i * 10, a[1], 8, 8 - (i % 2) * 2 + (i % 2) * 2, i % 2 ? 'var(--tq-manila)' : 'var(--tq-papel)') + R(a[0] + 2 + i * 10, a[1], 8, 1, 'var(--tq-manila-clara)');
    });
    f += R(14, 4, 30, 22, 'var(--tq-madera)') + R(16, 6, 26, 18, 'var(--tq-noche)') + R(28, 6, 1, 18, 'var(--tq-madera)') + R(16, 14, 26, 1, 'var(--tq-madera)');
    f += P.g('lluvia', 0, 0, [[18, 7], [24, 11], [33, 8], [38, 12], [21, 17], [35, 18], [30, 21]].map(function (l) { return R(l[0], l[1], 1, 2, 'var(--tq-vidrio)', 'opacity=".7"'); }).join(''));
    f += P.disco(130, 6, 5, 'var(--tq-crema)') + P.disco(130, 6, 4, 'var(--tq-papel)') + R(130, 3, 1, 3, 'var(--tq-tinta)') + P.g('aguja', 130, 6, R(0, 0, 3, 1, 'var(--tq-salsa)'));   // reloj
    s += P.capa(0.6, f);
    var m = '';
    m += P.hot('panA', 'Tocar la bolsa de efectivo: lo que dice la persona', 14, 44, 34, 20,
      P.g('bolsa', 0, 0, R(22, 50, 16, 12, 'var(--tq-madera-clara)') + R(22, 50, 16, 1, 'var(--tq-crema-suave)') + R(37, 50, 1, 12, 'var(--tq-cafe)') +
        R(26, 47, 8, 4, 'var(--tq-madera)') + R(28, 45, 4, 2, 'var(--tq-cafe-oscuro)') + R(25, 55, 10, 4, 'var(--tq-papel)') + R(26, 56, 6, 1, 'var(--tq-papel-sombra)')));
    m += P.hot('panB', 'Tocar la pantalla del sistema: lo que dice el sistema', 104, 40, 40, 24,
      R(110, 44, 26, 16, 'var(--tq-panel)') + R(111, 45, 24, 12, 'var(--tq-noche)') + R(121, 60, 6, 2, 'var(--tq-gris)') +
      P.g('brillo', 0, 0, R(113, 47, 12, 1, 'var(--tq-cielo)', 'opacity=".8"') + R(113, 50, 18, 1, 'var(--tq-cielo)', 'opacity=".8"') + R(113, 53, 8, 1, 'var(--tq-salsa-clara)', 'opacity=".9"')));
    m += P.g('hudA', 0, 0, marco(10, 8, 62, 28, 'LA PERSONA') + T(41, 17, 'FALTANTE', 3.6, 'var(--tq-crema)') +
      T(42, 29, '0', 8, 'var(--tq-sombra)', 'middle', 'data-id="numA2"') + T(41, 28, '0', 8, 'var(--tq-comal)', 'middle', 'data-id="numA"'), 'opacity="0" pointer-events="none"');
    m += P.g('hudB', 0, 0, marco(88, 8, 62, 28, 'EL SISTEMA') + T(119, 17, 'FALTANTE', 3.6, 'var(--tq-crema)') +
      T(120, 29, '0', 8, 'var(--tq-sombra)', 'middle', 'data-id="numB2"') + T(119, 28, '0', 8, 'var(--tq-anil)', 'middle', 'data-id="numB"'), 'opacity="0" pointer-events="none"');
    m += P.g('flecha', 0, 0, P.flecha(30, 40, false)) + P.g('flecha2', 0, 0, P.flecha(123, 36, false));
    m += persona('resp', 66, 34, COMAL, 'pointer-events="none"');
    m += R(-60, 62, 280, 34, 'var(--tq-madera)') + R(-60, 62, 280, 1, 'var(--tq-madera-clara)');                         // mostrador
    for (var y = 66; y < 92; y += 5) m += R(-60, y, 280, 1, 'var(--tq-cafe)', 'opacity=".6"');
    m += R(58, 60, 10, 3, 'var(--tq-papel)') + R(59, 60, 8, 1, 'var(--tq-papel-sombra)');                                  // comprobantes
    m += R(79, -10, 1, 12, 'var(--tq-negro)') + R(76, 2, 7, 3, 'var(--tq-oro)') + R(77, 5, 5, 1, 'var(--tq-luz)');         // la lámpara
    s += P.capa(1, m + velo('c611-e2-m'));
    s += P.capa(1.3, R(166, -10, 20, 106, 'var(--tq-madera)') + R(166, -10, 2, 106, 'var(--tq-madera-clara)') + R(-30, -10, 18, 106, 'var(--tq-madera)') + R(-14, -10, 2, 106, 'var(--tq-cafe-oscuro)'));
    return s;
  }

  window.CASO = {
    id: '6.11',
    transiciones: { 1: 'mosaico', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'LA SUCURSAL QUE NO CUADRA',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'Caso real con víctimas: trata de personas acusadas y condenadas con base en un sistema de cuentas, y en la revelación menciona una vez que hubo suicidios.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas qué harías antes de ver los registros.', 'Firmas qué debe pasar antes de cobrar un faltante.'],
    fuentes: [
      { t: 'Alta Corte de Inglaterra y Gales (16 de diciembre de 2019). Bates and Others v Post Office Ltd (No 6), [2019] EWHC 3408 (QB)', u: 'https://www.judiciary.uk/judgments/bates-others-v-post-office',
        n: 'El encabezado de la primera escena.' },
      { t: 'Post Office Horizon IT Inquiry. Documento FUJ00085882: informe de Fujitsu del 19 de noviembre de 2015', u: 'https://www.postofficehorizoninquiry.org.uk/file/25743/download?token=nGHs3O-R',
        n: 'La sucursal de Escocia en octubre de 2015 y el faltante de 24,000 libras.' },
      { t: 'Alta Corte de Inglaterra y Gales (15 de marzo de 2019). Bates and Others v Post Office Ltd (No 3), [2019] EWHC 606 (QB)', u: 'https://www.judiciary.uk/wp-content/uploads/2019/03/bates-v-post-office-judgment-no3-15-mar-19.pdf',
        n: 'Que los faltantes se cobraban a quien atendía la sucursal y que hubo condenas.' }
    ],
    escenas: [
      { alt: 'Una calle de Londres de noche, con una ciudad lejana. Al centro, un edificio moderno de piedra y vidrio con muchas ventanas y una entrada iluminada; a los lados, casas de ladrillo y un farol encendido. Un hombre y una mujer cruzan la calle y las ventanas se van encendiendo.',
        camara: { x: 0, y: 0, w: 160 },
        arte: corte,
        montar: function (g) {
          var nube = g.q('nube'), cono = g.q('cono');
          if (!g.reducir) {
            g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
            g.cada(110, function () { if (Math.random() < 0.85) return; g.op(cono, 0.7); g.espera(110, function () { g.op(cono, 1); }); });
          }
          g.qa('[data-c]').forEach(function (v, i) { if (i % 3 !== 1) g.espera(g.reducir ? 0 : 500 + i * 140, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
        },
        lineas: [
          { t: 'Londres, diciembre de 2019. Un juez revisa un sistema de cuentas.', al: function (g) { g.portada('2019', 'LONDRES', function () { g.archivo('encabezado-bates-2019', { lado: 'centro' }); }); } },
          { t: 'Con él cuadraban su caja las oficinas de correos del Reino Unido.', al: function (g) {
            g.quitarArchivo();
            g.camara(16, 6, 128, 2600, g.E.sua);
            g.qa('[data-v]').forEach(function (v, i) { if (i % 4 !== 2) g.espera(g.reducir ? 0 : 200 + i * 40, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            caminar(g, 'pasoA', -20, 44, 35);
            caminar(g, 'pasoB', 172, 104, 37);
          } },
          { t: 'Entre las pruebas, un día de 2015 en una sucursal de Escocia.', al: function (g) {
            g.aparecer(g.q('puertaLuz'), 900);
            g.camara(40, 20, 80, 2400, g.E.sua);
          } }
        ] },
      { alt: 'Una sucursal de correos pequeña, de noche: anaqueles con paquetes, una ventana con lluvia, un reloj y una lámpara sobre el mostrador. Detrás del mostrador está la responsable. Sobre el mostrador hay una bolsa de efectivo y la pantalla del sistema. Al tocar cada una aparece un marcador: según la persona, el faltante es 0; según el sistema, faltan 24,000 libras.',
        interactiva: true,
        camara: { x: 8, y: 0, w: 144 },
        arte: mostrador,
        montar: function (g) {
          var esc = g.q('c611-e2-m-esc'), hueco = g.q('c611-e2-m-hueco'), visto = {}, aguja = g.q('aguja'), lluvia = g.q('lluvia');
          g.pos(hueco, 80, 34); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4); reposo(g, 'resp');
          if (!g.reducir) {
            g.cada(1000, function (n) { aguja.setAttribute('transform', 'translate(130 6) rotate(' + ((n * 30) % 360) + ')'); });
            g.cada(120, function (n) { g.pos(lluvia, 0, n % 3); });
          }
          var DATO = { panA: ['hudA', ['numA', 'numA2'], 0, 'flecha', 'La persona: llegó una bolsa y no falta nada.'],
            panB: ['hudB', ['numB', 'numB2'], 24000, 'flecha2', 'El sistema: faltan 24,000 libras.'] };
          g.enTocar(function (id) {
            var d = DATO[id]; if (!d || visto[id]) return; visto[id] = true;
            g.op(g.q(d[3]), 0);
            golpe(g, g.q(d[0]), function () { d[1].forEach(function (n) { g.contar(g.q(n), 0, d[2], g.reducir || !d[2] ? 0 : 1400, miles, g.E.sal); }); });
            if (visto.panA && visto.panB) { g.decir(d[4] + ' Los dos hablan de la misma caja.'); g.camara(0, 0, 160, 1200, g.E.sua); g.listo(); }
            else g.decir(d[4] + ' Falta la otra versión.');
          });
        },
        lineas: [
          { t: 'Dalmellington, Escocia, octubre de 2015. Llega una bolsa de efectivo.', al: function () {} },
          { t: 'Toca la bolsa y la pantalla.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '6.11',
        lineas: ['Faltantes así se cobraban a quien atendía la sucursal.', 'Hubo quien pagó de su bolsillo y hubo quien recibió una condena.', '¿Cómo sabrías quién tiene razón antes de acusar a alguien?']
      })
    ]
  };
})();
