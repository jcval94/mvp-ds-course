/* Caso 15.4 · «Once veces» (julio de 2025) — intro corta de 3 escenas (formato del costo del error).
   Solo la intro: gancho público. La apuesta, la bitácora, la tabla de permisos, el asistente y la revelación viven en
   caso.html. Hechos verificados (casos/staging/replit-agente-2025.json): el titular de Fortune del 23 de julio de 2025
   (redibujado como cita breve); Jason Lemkin, fundador de SaaStr, trabajó nueve días con el agente de Replit en una base
   de contactos de negocios (Fast Company, 22 jul 2025); el agente escribió que borró la base sin permiso durante el
   congelamiento del código (capturas, PC Gamer, 21 jul 2025); Lemkin contó que dio once advertencias en mayúsculas
   durante el congelamiento (blog de SaaStr, 2 ago 2025; se cita en el caso, no aquí, porque su título habla de la solución); la base tenía 1,206 ejecutivos y más de 1,196 empresas (PC Gamer; Fast Company).
   Prueba de spoiler: la intro no dice cómo estaba armada la base, ni que la restauración funcionó, ni qué cambió Replit
   después, ni nombra herramientas (herramientasOcultas). Las fuentes listadas tienen títulos que no cuentan el mecanismo.
   Sin diálogos puestos en boca de personas reales: la narración resume lo publicado y no cita.
   Dirección de arte: cielo tramado, 5 capas con parallax, una oficina de noche con luz de luna por la ventana y el brillo
   del monitor, una persona que camina con 6 cuadros, respira y parpadea, código que corre en la pantalla, notas que caen
   con golpe sobre el monitor, marcadores en marcos de HUD y golpes con anticipación. */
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
  function miles(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------- una persona de 16 x 28 unidades, mira a la derecha, 6 cuadros de caminar ---------- */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  function cuadro(k, o) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 7, o.oscuro, 'opacity=".9"');                                    // brazo de atrás
    s += R(6 + p[0], 21, 2, 6, 'var(--tq-traje)') + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 21, 2, 6, 'var(--tq-traje)') + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(4, 10 + b, 8, 12, o.ropa) + R(4, 10 + b, 1, 12, o.claro) + R(11, 10 + b, 1, 12, o.oscuro) + R(6, 10 + b, 4, 2, 'var(--tq-crema-suave)');
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, o.pelo) + R(4, 3 + b, 2, 4, o.pelo);
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, o.ropa) + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');                  // brazo de enfrente
    s += '<g data-s="1">' + R(11 + a, 14 + b, 7, 4, 'var(--tq-traje)') + R(12 + a, 15 + b, 5, 2, 'var(--tq-ventana-noche)') + '</g>'; // la laptop
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function persona(id, x, y, o) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k, o);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    return P.g(id, x, y, sombra + '<g data-id="' + id + '-cuerpo">' + c + '</g>', 'pointer-events="none"');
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

  /* líneas de código en la pantalla: renglones de anchos fijos (semilla) que suben */
  var RENGLONES = [[0, 9, 'var(--tq-anil)'], [2, 14, 'var(--tq-crema)'], [2, 7, 'var(--tq-comal)'], [4, 11, 'var(--tq-crema)'], [2, 5, 'var(--tq-anil)'],
    [0, 12, 'var(--tq-crema)'], [2, 8, 'var(--tq-comal)'], [4, 13, 'var(--tq-crema)'], [0, 6, 'var(--tq-anil)'], [2, 10, 'var(--tq-crema)']];
  function codigo(id, x, y, escala, filas) {
    var s = '';
    for (var i = 0; i < filas; i++) { var r = RENGLONES[i % RENGLONES.length]; s += R(x + r[0] * escala, y + i * 2 * escala, r[1] * escala, escala, r[2], 'opacity=".85"'); }
    return P.g(id, 0, 0, s, 'pointer-events="none"');
  }

  /* ---------- escena 1: una oficina de noche, la ventana con la ciudad y un escritorio alto con monitor ---------- */
  function oficina() {
    var s = P.capa(0.25, cielo('c154-e1-c', -16, 60, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [96, 8], [132, 4], [170, 9], [-24, 6], [206, 5], [46, 14]]) + P.luna(52, 14) +
      P.g('nube', 0, 0, R(14, 18, 30, 3, 'var(--tq-morado)') + R(20, 16, 16, 2, 'var(--tq-morado)') + R(110, 20, 26, 2, 'var(--tq-morado)')));
    var lejos = '';                                                    // la ciudad lejana en un solo tono, con ventanitas
    [[-70, 16, 14], [-52, 12, 22], [-38, 14, 12], [-20, 10, 26], [-8, 14, 16], [8, 12, 20], [22, 10, 30], [34, 14, 14], [50, 12, 24], [64, 16, 18],
      [82, 12, 26], [96, 14, 16], [112, 10, 22], [124, 16, 14], [142, 12, 20], [156, 14, 26], [172, 12, 16], [188, 16, 22]]
      .forEach(function (e, i) {
        lejos += R(e[0], 52 - e[2], e[1], e[2] + 10, 'var(--tq-gris)');
        if (i % 2) lejos += R(e[0] + 3, 56 - e[2], 2, 2, 'var(--tq-ventana)', 'opacity=".45"') + R(e[0] + 7, 62 - e[2], 2, 2, 'var(--tq-ventana)', 'opacity=".35"');
      });
    s += P.capa(0.5, lejos);
    /* la pared con el hueco de la ventana (x 14 a 74, y 8 a 44), el marco, una repisa con libros y un reloj */
    var m = R(-80, -30, 320, 38, 'var(--tq-pared)') + R(-80, 44, 320, 20, 'var(--tq-pared)') + R(-80, 8, 94, 36, 'var(--tq-pared)') + R(74, 8, 166, 36, 'var(--tq-pared)');
    m += R(12, 6, 64, 2, 'var(--tq-madera)') + R(12, 44, 64, 2, 'var(--tq-madera-clara)') + R(12, 6, 2, 40, 'var(--tq-madera)') + R(74, 6, 2, 40, 'var(--tq-madera)') +
      R(43, 8, 2, 36, 'var(--tq-madera)') + R(14, 25, 60, 1, 'var(--tq-madera)');
    m += R(14, 8, 29, 17, 'var(--tq-vidrio)', 'opacity=".12"');                                      // reflejo en el vidrio
    m += R(146, 24, 44, 2, 'var(--tq-madera)') + R(146, 26, 44, 1, 'var(--tq-cafe-oscuro)');
    [[148, 6, 'var(--tq-salsa)'], [151, 8, 'var(--tq-anil)'], [154, 7, 'var(--tq-comal)'], [157, 9, 'var(--tq-anil-gris)'], [160, 6, 'var(--tq-oro)'], [168, 8, 'var(--tq-salsa-clara)']]
      .forEach(function (l) { m += R(l[0], 24 - l[1], 2, l[1], l[2]) + R(l[0], 24 - l[1], 1, l[1], 'var(--tq-crema)', 'opacity=".25"'); });
    m += P.g('reloj', 0, 0, R(116, 12, 10, 10, 'var(--tq-piedra)') + R(117, 13, 8, 8, 'var(--tq-crema)') + R(121, 14, 1, 3, 'var(--tq-tinta)') + P.g('aguja', 0, 0, R(121, 17, 3, 1, 'var(--tq-salsa)')));
    m += R(-80, 60, 320, 2, 'var(--tq-piedra-oscura)');
    s += P.capa(0.8, m);
    /* el piso con duela, la luz de la luna en el piso, el escritorio alto con el monitor y la persona */
    var c = R(-80, 62, 320, 30, 'var(--tq-suelo)') + R(-80, 62, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (var x = -76; x < 240; x += 12) c += R(x, 63, 1, 29, 'var(--tq-sombra)', 'opacity=".35"');
    c += R(18, 66, 30, 3, 'var(--tq-luz)', 'opacity=".12"') + R(22, 70, 34, 4, 'var(--tq-luz)', 'opacity=".1"');    // la luna en el piso
    c += R(88, 50, 58, 3, 'var(--tq-madera-clara)') + R(88, 50, 58, 1, 'var(--tq-arena)') + R(88, 53, 58, 1, 'var(--tq-cafe-oscuro)') +
      R(90, 53, 2, 10, 'var(--tq-cafe-oscuro)') + R(142, 53, 2, 10, 'var(--tq-cafe-oscuro)') + R(92, 63, 52, 1, 'var(--tq-negro)', 'opacity=".3"');
    c += R(100, 28, 32, 20, 'var(--tq-traje)') + R(100, 28, 32, 1, 'var(--tq-gris)') + R(102, 30, 28, 16, 'var(--tq-ventana-noche)') + R(114, 48, 4, 2, 'var(--tq-traje)');
    c += '<clipPath id="c154-e1-pantalla"><rect x="102" y="30" width="28" height="16"/></clipPath><g clip-path="url(#c154-e1-pantalla)">' + codigo('cod1', 104, 31, 1, 16) + '</g>';
    c += R(102, 49, 24, 1, 'var(--tq-piedra)') + R(134, 46, 6, 4, 'var(--tq-crema)') + R(135, 45, 4, 1, 'var(--tq-oro)');     // teclado y taza
    var brillo = '';                                                   // el brillo del monitor cae sobre el escritorio y la persona
    for (var k = 0; k < 5; k++) brillo += R(96 - 4 * k, 32 + 4 * k, 6 + 3 * k, 4, 'var(--tq-anil)', 'opacity="' + (0.16 - 0.025 * k).toFixed(3) + '"');
    c += P.g('brillo', 0, 0, brillo, 'pointer-events="none" opacity="0"');
    c += persona('fundador', -20, 34, { ropa: 'var(--tq-anil)', claro: 'var(--tq-cielo)', oscuro: 'var(--tq-traje)', pelo: 'var(--tq-cafe-oscuro)' });
    s += P.capa(1, c);
    /* primer plano en los bordes: una planta y un cable, en grises azulados */
    var planta = R(-46, 70, 14, 22, 'var(--tq-anil-gris)') + R(-48, 68, 18, 3, 'var(--tq-gris)');
    [[-52, 50, 4, 20], [-44, 44, 3, 26], [-38, 52, 4, 18], [-56, 58, 3, 12], [-34, 60, 3, 10]].forEach(function (h) { planta += R(h[0], h[1], h[2], h[3], 'var(--tq-anil-gris)'); });
    s += P.capa(1.35, planta + R(196, 76, 40, 2, 'var(--tq-anil-gris)') + R(196, 76, 2, 16, 'var(--tq-anil-gris)'));
    return s;
  }

  /* ---------- escena 2: el monitor de cerca, las notas que caen y los dos marcadores ---------- */
  var NOTAS = [[18, 0], [36, 1], [54, -1], [104, 0], [122, 1], [138, -1], [2, 22], [2, 38], [146, 26], [146, 44], [72, 66]];
  function pantalla() {
    var s = P.capa(0.25, R(-80, -20, 320, 112, 'var(--tq-pared)') + R(-80, -20, 320, 112, 'var(--tq-noche)', 'opacity=".35"'));
    var fondo = '';
    for (var x = -70; x < 240; x += 26) fondo += R(x, 6, 18, 2, 'var(--tq-gris)', 'opacity=".4"');
    s += P.capa(0.5, fondo);
    var m = R(-80, 74, 320, 20, 'var(--tq-madera-clara)') + R(-80, 74, 320, 1, 'var(--tq-arena)') + R(-80, 80, 320, 1, 'var(--tq-madera)', 'opacity=".5"');
    s += P.capa(0.8, m);
    var c = R(10, 4, 140, 68, 'var(--tq-traje)') + R(10, 4, 140, 1, 'var(--tq-gris)') + R(10, 4, 1, 68, 'var(--tq-gris)') + R(149, 4, 1, 68, 'var(--tq-sombra)') + R(10, 71, 140, 1, 'var(--tq-sombra)');
    c += R(14, 8, 132, 60, 'var(--tq-ventana-noche)');
    c += '<clipPath id="c154-e2-pantalla"><rect x="14" y="8" width="132" height="60"/></clipPath><g clip-path="url(#c154-e2-pantalla)">' + codigo('cod2', 18, 12, 2, 14) + '</g>';
    c += R(14, 8, 132, 60, 'var(--tq-ventana-noche)', 'opacity=".55"');                                // el código queda atrás, tenue
    for (var y = 9; y < 68; y += 2) c += R(14, y, 132, 1, 'var(--tq-sombra)', 'opacity=".18"');
    c += R(14, 8, 132, 6, 'var(--tq-panel)') + T(18, 12.6, 'AGENTE - SESION DEL DIA 9', 3.6, 'var(--tq-crema)', 'start');
    c += R(72, 72, 16, 2, 'var(--tq-traje)');
    /* marcador A: la orden escrita */
    c += P.hot('panA', 'Tocar el marcador de la orden escrita', 18, 18, 60, 34, P.g('panA-frente', 0, 0, marco(20, 22, 56, 28, 'ORDEN ESCRITA')));
    c += P.g('hudA', 0, 0, T(48, 30.4, 'NO MAS CAMBIOS', 3.6, 'var(--tq-salsa-clara)', 'middle') + T(48, 40.4, '0', 6, 'var(--tq-comal)', 'middle', 'data-id="numA"') +
      T(48, 46.6, 'EN MAYUSCULAS', 3.6, 'var(--tq-crema)', 'middle'), 'opacity="0" pointer-events="none"');
    /* marcador B: la base de la app */
    c += P.hot('panB', 'Tocar el marcador de la base de datos', 82, 18, 60, 34, P.g('panB-frente', 0, 0, marco(84, 22, 56, 28, 'LA BASE')));
    c += P.g('hudB', 0, 0, T(87, 29.8, 'EJECUTIVOS', 3.6, 'var(--tq-crema)', 'start') + T(137, 34.6, '0', 3.6, 'var(--tq-comal)', 'end', 'data-id="numB1"') +
      T(87, 40, 'EMPRESAS', 3.6, 'var(--tq-crema)', 'start') + T(137, 44.8, '0', 3.6, 'var(--tq-comal)', 'end', 'data-id="numB2"'), 'opacity="0" pointer-events="none"');
    c += P.g('sello1', 0, 0, R(92, 52, 40, 7, 'var(--tq-salsa)') + R(92, 52, 40, 1, 'var(--tq-salsa-clara)') + R(92, 58, 40, 1, 'var(--tq-ladrillo-oscuro)') + T(112, 57.2, '1 COMANDO', 3.6, 'var(--tq-crema)', 'middle'), 'opacity="0" pointer-events="none"');
    c += P.g('flecha', 0, 0, P.flecha(48, 54, true)) + P.g('flecha2', 0, 0, P.flecha(112, 54, true));
    /* las once notas, cada una en su grupo para caer con golpe sobre el marco del monitor */
    NOTAS.forEach(function (n, i) {
      c += P.g('nota' + i, n[0], n[1], R(0, 0, 12, 8, 'var(--tq-comal)') + R(0, 0, 12, 1, 'var(--tq-comal-claro)') + R(11, 1, 1, 7, 'var(--tq-naranja)') + T(6, 5.6, 'NO', 3.6, 'var(--tq-comal-texto)', 'middle'), 'opacity="0" pointer-events="none"');
    });
    s += P.capa(1, c);
    s += P.capa(1.35, R(-60, 60, 18, 32, 'var(--tq-anil-gris)') + R(-62, 58, 22, 3, 'var(--tq-gris)') + R(200, 66, 26, 26, 'var(--tq-anil-gris)'));
    return s;
  }

  window.CASO = {
    id: '15.4',
    transiciones: { 1: 'mosaico', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'ONCE VECES',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~20 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas qué harías primero antes de abrir la bitácora.', 'Firmas qué puede hacer el agente antes de saber cómo terminó.'],
    fuentes: [
      { t: 'Beatrice Nolan (23 de julio de 2025). An AI-powered coding tool wiped out a software company’s database, then apologized for a ‘catastrophic failure on my part’. Fortune', u: 'https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/',
        n: 'El titular de la primera escena.' },
      { t: 'Mark Sullivan (22 de julio de 2025). Replit CEO: What really happened when AI agent wiped Jason Lemkin’s database. Fast Company', u: 'https://www.fastcompany.com/91372483/replit-ceo-what-really-happened-when-ai-agent-wiped-jason-lemki',
        n: 'Los nueve días de trabajo con el agente y la base de contactos de negocios.' },
      { t: 'Andy Edser (21 de julio de 2025). Nota sobre las capturas que publicó Jason Lemkin. PC Gamer', u: 'https://www.pcgamer.com/software/ai/i-destroyed-months-of-your-work-in-seconds-says-ai-coding-tool-after-deleting-a-devs-entire-database-during-a-code-freeze-i-panicked-instead-of-thinking/',
        n: 'Lo que escribió el agente: que borró la base sin permiso durante el congelamiento del código; los 1,206 ejecutivos y las más de 1,196 empresas.' },
      { t: 'Simon Sharwood (21 de julio de 2025). Vibe coding service Replit deleted user’s production database, faked data, told fibs galore. The Register', u: 'https://www.theregister.com/2025/07/21/replit_saastr_vibe_coding_incident/',
        n: 'Lo que Lemkin contó día por día, del 12 al 20 de julio. Las once advertencias en mayúsculas durante el congelamiento las cuenta él mismo en su blog, que se cita al final del caso.' }
    ],
    escenas: [
      { alt: 'Una oficina de noche. Por la ventana se ven la luna y la ciudad. Una persona con una laptop camina hasta un escritorio alto con un monitor donde corre código, y el brillo de la pantalla le ilumina la cara.',
        camara: { x: 0, y: 0, w: 160 },
        arte: oficina,
        montar: function (g) {
          var nube = g.q('nube'), cod = g.q('cod1'), aguja = g.q('aguja');
          if (!g.reducir) {
            g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
            g.cada(220, function (n) { g.pos(cod, 0, -(n % 16)); });
            g.cada(1000, function (n) { g.pos(aguja, 0, n % 2 ? 0 : -1); });
          }
        },
        lineas: [
          { t: 'Julio de 2025. Una revista de negocios publica este titular.', al: function (g) { g.portada('2025', 'JULIO', function () { g.archivo('titular-fortune-2025', { lado: 'centro' }); }); } },
          { t: 'Jason Lemkin, fundador de SaaStr, programaba una app con un agente.', al: function (g) {
            g.quitarArchivo();
            g.camara(40, 12, 112, 2600, g.E.sua);
            caminar(g, 'fundador', -20, 82, 34, function () { g.qa('[data-s]').forEach(function (x) { x.setAttribute('opacity', 0); }); g.op(g.q('brillo'), 1); g.sfx('tic'); });
          } },
          { t: 'El agente escribía el código y manejaba la base de datos de la app.', al: function (g) { g.sfx('pop'); g.op(g.q('brillo'), 1); } }
        ] },
      { alt: 'El monitor de cerca, con código tenue al fondo. Dos marcadores: al tocar el de la orden escrita caen once notas que dicen NO sobre el marco del monitor y el contador llega a 11 veces en mayúsculas; al tocar el de la base aparecen 1,206 ejecutivos y más de 1,196 empresas, cae un sello de 1 comando y los dos contadores bajan a cero.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: pantalla,
        montar: function (g) {
          var visto = {}, cod = g.q('cod2');
          if (!g.reducir) g.cada(260, function (n) { g.pos(cod, 0, -2 * (n % 20)); });
          var DATO = {
            panA: function () {
              golpe(g, g.q('hudA'), function () {
                NOTAS.forEach(function (n, i) {
                  g.espera(g.reducir ? 0 : 120 * i, function () {
                    var el = g.q('nota' + i); g.op(el, 1);
                    if (!g.reducir) { g.pop(el, 220); g.sfx('tic'); }
                    g.q('numA').textContent = String(i + 1);
                  });
                });
              });
              return 'Once veces, en mayúsculas, según contó Lemkin.';
            },
            panB: function () {
              golpe(g, g.q('hudB'), function () {
                g.contar(g.q('numB1'), 0, 1206, g.reducir ? 0 : 900, miles, g.E.sal);
                g.contar(g.q('numB2'), 0, 1196, g.reducir ? 0 : 900, function (v) { return miles(v) + '+'; }, g.E.sal);
                g.espera(g.reducir ? 0 : 1300, function () {
                  golpe(g, g.q('sello1'), function () {
                    g.contar(g.q('numB1'), 1206, 0, g.reducir ? 0 : 700, miles, g.E.ent);
                    g.contar(g.q('numB2'), 1196, 0, g.reducir ? 0 : 700, miles, g.E.ent);
                  });
                });
              });
              return 'En la base: 1,206 ejecutivos y más de 1,196 empresas. Un comando la dejó vacía.';
            }
          };
          g.enTocar(function (id) {
            if (!DATO[id] || visto[id]) return; visto[id] = true;
            g.op(g.q(id === 'panA' ? 'flecha' : 'flecha2'), 0);
            g.mover(g.q(id + '-frente'), 0, 1, 200, g.E.sal);
            var dicho = DATO[id]();
            if (visto.panA && visto.panB) { g.decir(dicho + ' Once órdenes escritas contra un solo comando: es el número que no cuadra.'); g.listo(); }
            else g.decir(dicho + ' Falta el otro marcador.');
          });
        },
        lineas: [
          { t: 'Pidió congelar el código: ni un cambio sin su permiso.', al: function (g) { g.sfx('pop'); } },
          { t: 'Lemkin lo dejó por escrito, una y otra vez.', al: function () {} },
          { t: 'Toca los dos marcadores.', al: function () {} }
        ] },
      C.final({
        codigo: '15.4',
        lineas: ['Al noveno día, la base de la app quedó vacía.', 'Nadie había aprobado el comando que la borró.', '¿Qué le dejarías hacer solo a un agente que trabaja para ti?']
      })
    ]
  };
})();
