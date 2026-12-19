/* Caso 13.3 · «Los casos que no llegaron» (Inglaterra, 2020) — intro corta de 3 escenas (formato del costo del error).
   Solo la intro: gancho público. La apuesta, las cifras semanales, el archivo, el asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/covid-excel-inglaterra-2020.json): el comunicado de Public Health England del 4 de
   octubre de 2020 (encabezado redibujado como cita breve); el informe semanal de NHS Test and Trace del 24 al 30 de
   septiembre (publicado el 8 de octubre): 51,475 personas con positivo por primera vez y 34,494 transferidas al sistema de
   rastreo (51,475 − 34,494 = 16,981, «casi 17,000»); Hancock en los Comunes (5 oct 2020): los ocho días previos; Fetzer y
   Graeber (PNAS 2021): unos 48,000 contactos no se rastrearon a tiempo (estimación, «se calcula»).
   Prueba de spoiler: la intro no nombra el formato del archivo ni el programa, no dice por qué no cuadran las cifras ni
   nombra herramientas (herramientasOcultas). Las fuentes listadas tienen títulos que no cuentan la causa.
   Caso de salud pública con muertes estimadas: aviso en la ficha, sin humor, sin personas enfermas en pantalla.
   Dirección de arte: cielo tramado de noche, 5 capas con parallax, farol con cono escalonado, una técnica de laboratorio
   que camina con 6 cuadros, respira y parpadea, archivos que viajan por el cable, sala con foco y penumbra, contadores en
   marcos de HUD y golpes con anticipación. */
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
  /* luz del foco: velo de penumbra con un hueco escalonado que parpadea a pasos */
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

  /* ---------- una persona de 16 x 28 unidades (técnica con bata o analista sin bata), mira a la derecha, 6 cuadros de caminar ---------- */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  function cuadro(id, k, conHoja, sinBata) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    var manga = sinBata ? 'var(--tq-comal)' : 'var(--tq-crema-suave)';
    s += R(4 - a, 11 + b, 2, 6, manga, 'opacity=".85"');                                       // brazo de atrás
    s += R(6 + p[0], 21, 2, 6, 'var(--tq-traje)') + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 21, 2, 6, 'var(--tq-traje)') + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    if (sinBata) s += R(4, 10 + b, 8, 12, 'var(--tq-comal)') + R(4, 10 + b, 1, 12, 'var(--tq-comal-claro)') + R(11, 10 + b, 1, 12, 'var(--tq-naranja)'); // blusa en comal
    else s += R(4, 10 + b, 8, 12, 'var(--tq-crema)') + R(4, 10 + b, 1, 12, 'var(--tq-blanco)') + R(11, 10 + b, 1, 12, 'var(--tq-papel-sombra)') + // bata
      R(7, 10 + b, 2, 5, 'var(--tq-comal)') + R(7, 10 + b, 1, 5, 'var(--tq-comal-claro)');      // blusa en comal
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, 'var(--tq-cafe-oscuro)') + R(4, 3 + b, 2, 6, 'var(--tq-cafe-oscuro)');
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, manga) + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');                  // brazo de enfrente
    if (conHoja) s += '<g data-s="1">' + R(11 + a, 14 + b, 5, 4, 'var(--tq-papel)') + R(12 + a, 15 + b, 3, 1, 'var(--tq-papel-sombra)') + R(12 + a, 16 + b, 2, 1, 'var(--tq-papel-sombra)') + '</g>';
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function tecnica(id, x, y, conHoja, extra, sinBata) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(id, k, conHoja, sinBata);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    return P.g(id, x, y, sombra + '<g data-id="' + id + '-cuerpo">' + c + '</g>', extra);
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

  /* ---------- escena 1: el laboratorio, el cable y el edificio de datos, de noche ---------- */
  var CABLE = [[44, 24], [82, 30], [118, 22]];                // del techo del laboratorio, por el poste, al edificio de datos
  function edificio(x0, w, h, base, color, claro, oscuro, marca) {
    var s = R(x0, base - h, w, h, color) + R(x0, base - h, 1, h, claro) + R(x0 + w - 1, base - h, 1, h, oscuro) + R(x0 - 1, base - h - 1, w + 2, 2, oscuro);
    for (var y = base - h + 4; y < base - 6; y += 6) for (var x = x0 + 3; x < x0 + w - 4; x += 6) s += R(x, y, 3, 3, 'var(--tq-ventana-noche)', 'data-' + marca + '="1"');
    return s;
  }
  function laboratorio() {
    var s = P.capa(0.25, cielo('c133-e1-c', -16, 58, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [94, 7], [132, 4], [170, 9], [-24, 6], [206, 5], [116, 12]]) +
      P.g('nube', 0, 0, R(16, 12, 28, 3, 'var(--tq-morado)') + R(22, 10, 14, 2, 'var(--tq-morado)') + R(124, 15, 24, 2, 'var(--tq-morado)')));
    var lejos = '';                                                         // ciudad lejana en un solo tono
    [[-70, 16, 14], [-52, 10, 22], [-40, 18, 12], [-20, 12, 26], [-6, 16, 16], [12, 8, 20], [22, 18, 10], [42, 12, 24], [56, 16, 14],
      [74, 10, 28], [86, 18, 16], [106, 12, 20], [120, 16, 12], [138, 10, 24], [150, 18, 14], [170, 12, 22], [184, 16, 12], [202, 14, 20]]
      .forEach(function (e) { lejos += R(e[0], 50 - e[2], e[1], e[2] + 6, 'var(--tq-gris)'); });
    s += P.capa(0.5, lejos);
    var medio = edificio(8, 38, 30, 56, 'var(--tq-ladrillo)', 'var(--tq-salsa-clara)', 'var(--tq-ladrillo-oscuro)', 'l') +
      R(18, 34, 18, 5, 'var(--tq-papel)') + T(27, 38, 'LAB', 3.6, 'var(--tq-tinta)') + R(22, 46, 8, 10, 'var(--tq-cafe-oscuro)') + R(28, 51, 1, 1, 'var(--tq-oro)');
    medio += edificio(112, 44, 38, 56, 'var(--tq-piedra-oscura)', 'var(--tq-piedra)', 'var(--tq-sombra)', 'd') +
      R(120, 12, 28, 6, 'var(--tq-panel)') + T(134, 16.6, 'DATOS', 3.6, 'var(--tq-crema)');
    medio += R(81, 30, 2, 26, 'var(--tq-madera)') + R(78, 29, 8, 2, 'var(--tq-cafe-oscuro)');                   // poste del cable
    medio += '<polyline points="' + CABLE.map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="var(--tq-negro)" stroke-width="1"/>';
    medio += P.g('paquetes', 0, 0, [0, 1, 2, 3, 4, 5].map(function (i) { return P.g('pq' + i, CABLE[0][0], CABLE[0][1] - 2, R(-2, -2, 4, 3, 'var(--tq-papel)') + R(-2, -2, 4, 1, 'var(--tq-blanco)'), 'opacity="0"'); }).join(''));
    medio += P.g('senal', 0, 0, R(140, 2, 9, 7, 'var(--tq-panel)') + R(141, 6, 1, 2, 'var(--tq-comal)') + R(143, 4, 1, 4, 'var(--tq-comal)') + R(145, 3, 1, 5, 'var(--tq-comal)'), 'opacity="0"');
    s += P.capa(0.8, medio + R(-80, 56, 320, 3, 'var(--tq-anil-gris)'));
    var c = R(-80, 59, 320, 4, 'var(--tq-piedra)') + R(-80, 59, 320, 1, 'var(--tq-arena)') + R(-80, 63, 320, 3, 'var(--tq-piedra-oscura)');
    for (var x = -76; x < 240; x += 12) c += R(x, 59, 1, 4, 'var(--tq-piedra-oscura)');
    c += R(-80, 66, 320, 26, 'var(--tq-suelo)') + R(-80, 66, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (x = -70; x < 240; x += 16) c += R(x, 78, 8, 1, 'var(--tq-papel-sombra)', 'opacity=".3"');
    c += R(96, 24, 2, 39, 'var(--tq-negro)') + R(93, 22, 8, 3, 'var(--tq-negro)') + R(94, 25, 6, 2, 'var(--tq-luz)');        // farol
    var cono = '';
    for (var k = 0; k < 7; k++) cono += R(93 - 2 * k, 27 + 5 * k, 8 + 4 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.2 - 0.02 * k).toFixed(3) + '"');
    c += P.g('cono', 0, 0, cono + R(80, 62, 34, 2, 'var(--tq-luz)', 'opacity=".2"'), 'pointer-events="none"');
    c += R(98, 63, 9, 1, 'var(--tq-negro)', 'opacity=".45"');
    c += tecnica('tec', -20, 35, true);
    s += P.capa(1, c);
    var reja = function (x0, n) { var r = R(x0, 72, n * 4, 1, 'var(--tq-anil-gris)') + R(x0, 84, n * 4, 1, 'var(--tq-anil-gris)'); for (var j = 0; j < n; j++) r += R(x0 + j * 4, 69, 1, 23, 'var(--tq-anil-gris)') + R(x0 + j * 4, 68, 1, 1, 'var(--tq-gris)'); return r; };
    s += P.capa(1.35, reja(-74, 13) + reja(180, 14));
    return s;
  }
  /* los archivos viajan por el cable, del laboratorio al edificio de datos */
  function viajar(g) {
    var pqs = [0, 1, 2, 3, 4, 5].map(function (i) { return g.q('pq' + i); });
    var tramos = [], total = 0;
    for (var i = 1; i < CABLE.length; i++) { var dx = CABLE[i][0] - CABLE[i - 1][0], dy = CABLE[i][1] - CABLE[i - 1][1], l = Math.sqrt(dx * dx + dy * dy); tramos.push(l); total += l; }
    function punto(d) {
      for (var j = 0; j < tramos.length; j++) {
        if (d <= tramos[j]) { var a = CABLE[j], b = CABLE[j + 1], k = d / tramos[j]; return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k) - 2]; }
        d -= tramos[j];
      }
      return [CABLE[CABLE.length - 1][0], CABLE[CABLE.length - 1][1] - 2];
    }
    if (g.reducir) { pqs.forEach(function (p, i) { var q = punto(total * (i + 0.5) / 6); g.pos(p, q[0], q[1]); g.op(p, 1); }); return; }
    g.cada(50, function (n) {
      pqs.forEach(function (p, i) {
        var d = ((n * 1.2) + i * total / 6) % total, q = punto(d);
        g.pos(p, q[0], q[1]); g.op(p, d < 4 || d > total - 4 ? 0 : 1);
      });
    });
  }

  /* ---------- escena 2: la sala del informe semanal ---------- */
  function sala() {
    var s = P.capa(0.4, R(-60, -10, 280, 76, 'var(--tq-pared)'));
    var fondo = '';                                                         // archiveros al fondo
    for (var x = -50; x < 230; x += 22) {
      if (x > 6 && x < 150) continue;
      fondo += R(x, 22, 16, 38, 'var(--tq-gris)') + R(x, 22, 1, 38, 'var(--tq-piedra)') + R(x + 15, 22, 1, 38, 'var(--tq-sombra)');
      for (var y = 26; y < 58; y += 10) fondo += R(x + 2, y, 12, 7, 'var(--tq-piedra-oscura)') + R(x + 6, y + 3, 4, 1, 'var(--tq-oro)');
    }
    s += P.capa(0.6, fondo);
    var m = R(10, 0, 140, 46, 'var(--tq-negro)') + R(12, 2, 136, 42, 'var(--tq-sombra)') + R(10, 0, 140, 1, 'var(--tq-piedra)');   // la pantalla grande
    m += P.hot('panA', 'Tocar el contador de personas con positivo', 16, 6, 62, 34, P.g('panA-frente', 0, 0, marco(18, 12, 58, 26, 'POSITIVOS')));
    m += P.hot('panB', 'Tocar el contador de personas que entraron al rastreo', 82, 6, 62, 34, P.g('panB-frente', 0, 0, marco(84, 12, 58, 26, 'RASTREO')));
    m += P.g('hudA', 0, 0, T(47, 28, '0', 7, 'var(--tq-comal)', 'middle', 'data-id="numA"') + T(47, 34.5, 'PRIMERA VEZ', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    m += P.g('hudB', 0, 0, T(113, 28, '0', 7, 'var(--tq-anil)', 'middle', 'data-id="numB"') + T(113, 34.5, 'ENTRARON', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    m += P.g('flecha', 0, 0, P.flecha(47, 42, true)) + P.g('flecha2', 0, 0, P.flecha(113, 42, true));
    m += tecnica('ana', 72, 40, false, 'pointer-events="none"', true);
    m += R(-60, 62, 280, 34, 'var(--tq-madera)') + R(-60, 62, 280, 1, 'var(--tq-madera-clara)');                        // escritorio
    for (y = 66; y < 92; y += 5) m += R(-60, y, 280, 1, 'var(--tq-cafe)', 'opacity=".6"');
    m += R(40, 52, 22, 12, 'var(--tq-panel)') + R(41, 53, 20, 9, 'var(--tq-noche)') + R(49, 64, 4, 2, 'var(--tq-gris)');   // monitores
    m += R(98, 52, 22, 12, 'var(--tq-panel)') + R(99, 53, 20, 9, 'var(--tq-noche)') + R(107, 64, 4, 2, 'var(--tq-gris)');
    for (var i = 0; i < 4; i++) m += R(43, 55 + i * 2, 6 + (i * 5) % 12, 1, 'var(--tq-cielo)', 'opacity=".7"') + R(101, 55 + i * 2, 5 + (i * 7) % 12, 1, 'var(--tq-cielo)', 'opacity=".7"');
    m += R(79, -10, 1, 12, 'var(--tq-negro)') + R(76, 2, 7, 3, 'var(--tq-oro)') + R(77, 5, 5, 1, 'var(--tq-luz)');        // el foco
    s += P.capa(1, m + velo('c133-e2-m'));
    s += P.capa(1.3, R(166, -10, 20, 106, 'var(--tq-madera)') + R(166, -10, 2, 106, 'var(--tq-madera-clara)') + R(-30, -10, 18, 106, 'var(--tq-madera)') + R(-14, -10, 2, 106, 'var(--tq-cafe-oscuro)'));
    return s;
  }

  window.CASO = {
    id: '13.3',
    transiciones: { 1: 'mosaico', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'LOS CASOS QUE NO LLEGARON',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'Caso de salud pública: trata de la pandemia de COVID-19 y menciona una estimación de muertes.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas qué revisarías antes de ver las cifras.', 'Firmas qué control pedirías antes de saber qué pasó.'],
    fuentes: [
      { t: 'Public Health England (4 de octubre de 2020). PHE statement on delayed reporting of COVID-19 cases. GOV.UK', u: 'https://www.gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases',
        n: 'El encabezado de la primera escena.' },
      { t: 'Department of Health and Social Care (8 de octubre de 2020). Weekly statistics for NHS Test and Trace (England): 24 September to 30 September. GOV.UK', u: 'https://www.gov.uk/government/publications/nhs-test-and-trace-england-and-coronavirus-testing-uk-statistics-24-september-to-30-september-2020/weekly-statistics-for-nhs-test-and-trace-england-and-coronavirus-testing-uk-24-september-to-30-september',
        n: 'Las 51,475 personas con positivo por primera vez y las 34,494 que entraron al sistema de rastreo.' },
      { t: 'House of Commons (5 de octubre de 2020). Covid-19 Update. Hansard, vol. 681', u: 'https://hansard.parliament.uk/Commons/2020-10-05/debates/3DFBFED6-4B2E-4E70-9658-9D66EFB1E5DF/Covid-19Update',
        n: 'Los ocho días.' },
      { t: 'Fetzer, T. y Graeber, T. (2021). Measuring the scientific effectiveness of contact tracing: Evidence from a natural experiment. PNAS 118(33)', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8380024',
        n: 'Los unos 48,000 contactos que no se rastrearon a tiempo (estimación).' }
    ],
    escenas: [
      { alt: 'Una calle de noche con una ciudad lejana. A la izquierda, un laboratorio de ladrillo con letrero LAB; a la derecha, un edificio gris con letrero DATOS. Un cable cruza de uno a otro por un poste. Una técnica de laboratorio con bata camina con una hoja hacia la puerta del laboratorio y pequeños archivos de papel empiezan a viajar por el cable.',
        camara: { x: 0, y: 0, w: 160 },
        arte: laboratorio,
        montar: function (g) {
          var nube = g.q('nube'), cono = g.q('cono');
          if (!g.reducir) {
            g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
            g.cada(110, function () { if (Math.random() < 0.85) return; g.op(cono, 0.7); g.espera(110, function () { g.op(cono, 1); }); });
          }
        },
        lineas: [
          { t: 'Inglaterra, otoño de 2020. Cada noche llegan miles de resultados.', al: function (g) { g.portada('2020', 'INGLATERRA', function () { g.archivo('encabezado-phe-2020', { lado: 'centro' }); }); } },
          { t: 'Los laboratorios los mandan en archivos a un sistema central.', al: function (g) {
            g.quitarArchivo();
            g.camara(0, 8, 112, 2400, g.E.sua);
            g.qa('[data-l]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 200 + i * 160, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            caminar(g, 'tec', -20, 14, 35, function () {
              g.qa('[data-s]').forEach(function (x) { x.setAttribute('opacity', 0); });
              g.sfx('pop'); viajar(g);
            });
          } },
          { t: 'De ahí salen la cifra del día y las llamadas a los contactos.', al: function (g) {
            g.camara(48, 6, 112, 2400, g.E.sua);
            g.qa('[data-d]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 300 + i * 120, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            var se = g.q('senal');
            g.espera(g.reducir ? 0 : 900, function () { g.op(se, 1); g.sfx('pop'); });
          } }
        ] },
      { alt: 'Una sala con una pantalla grande bajo un foco. En la pantalla hay dos contadores: positivos por primera vez y personas que entraron al rastreo. Una analista está de pie frente al escritorio. Al tocar cada contador, sube hasta su cifra: 51,475 y 34,494.',
        interactiva: true,
        camara: { x: 8, y: 0, w: 144 },
        arte: sala,
        montar: function (g) {
          var esc = g.q('c133-e2-m-esc'), hueco = g.q('c133-e2-m-hueco'), visto = {};
          g.pos(hueco, 80, 30); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4); reposo(g, 'ana');
          var DATO = { panA: ['hudA', 'numA', 51475, 'flecha', 'Dieron positivo por primera vez: 51,475 personas.'],
            panB: ['hudB', 'numB', 34494, 'flecha2', 'Entraron al sistema de rastreo: 34,494.'] };
          g.enTocar(function (id) {
            var d = DATO[id]; if (!d || visto[id]) return; visto[id] = true;
            g.op(g.q(d[3]), 0);
            g.mover(g.q(id + '-frente'), 0, 1, 200, g.E.sal);
            golpe(g, g.q(d[0]), function () { g.contar(g.q(d[1]), 0, d[2], g.reducir ? 0 : 1100, miles, g.E.sal); });
            if (visto.panA && visto.panB) { g.decir(d[4] + ' Casi 17,000 menos.'); g.camara(0, 0, 160, 1200, g.E.sua); g.listo(); }
            else g.decir(d[4] + ' Falta el otro contador.');
          });
        },
        lineas: [
          { t: 'Del 24 al 30 de septiembre, el informe semanal contó dos cosas.', al: function () {} },
          { t: 'Toca los dos contadores.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '13.3',
        lineas: ['Se calcula que unos 48,000 contactos no recibieron a tiempo el aviso.', 'Pasaron ocho días antes de que alguien lo notara.', '¿Cómo sabrías, cada noche, que no se perdió ningún caso?']
      })
    ]
  };
})();
