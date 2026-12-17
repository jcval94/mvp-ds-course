/* Caso 6.2 · «Las dos respuestas» (terapia hormonal en la menopausia) — intro corta de 3 escenas (formato del costo del error).
   Solo la intro: gancho público. La apuesta, las tablas, el asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/terapia-hormonal-whi.json): el artículo de NEJM del 15 de agosto de 1996 (Grodstein
   et al.) siguió a 59,337 enfermeras hasta por 16 años con cuestionarios cada dos años; estrógeno con progestina frente a
   no usuarias, riesgo relativo 0.39 (en pantalla: «menos de 4 por cada 10»); en 1999 se surtían unos 90 millones de
   recetas en EE. UU. (Hersh et al. 2004); el ensayo de 16,608 mujeres reclutó desde 1993.
   Prueba de spoiler: la intro no dice qué encontró el segundo estudio, no compara cómo eran los grupos ni nombra
   herramientas. Caso de salud: sin consejo médico, sin humor sobre las pacientes.
   Dirección de arte: cielo tramado al anochecer, 5 capas con parallax, farol con cono escalonado, una enfermera que camina
   con 6 cuadros, respira y parpadea, foco con penumbra en la oficina, marcos de HUD y golpes con anticipación. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function tramado(id, a, b, nivel) {
    var s = '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse">' + R(0, 0, 4, 4, a);
    for (var k = 0; k < 16; k++) if (BAYER[k] / 16 < nivel) s += R(k % 4, Math.floor(k / 4), 1, 1, b);
    return s + '</pattern>';
  }
  function cielo(pre, y0, y1, a, b, x, w) {
    var s = '<defs>', n = 5, h = (y1 - y0) / n; x = x == null ? -80 : x; w = w || 320;
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(x, y0 + Math.round(i * h), w, Math.min(Math.ceil(h) + 1, y1 - y0 - Math.round(i * h)), 'url(#' + pre + i + ')');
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
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".6" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }

  /* ---------- la enfermera: 16 x 28 unidades, mira a la derecha, 6 cuadros de caminar ---------- */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  function cuadro(k, conSobre) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 6, 'var(--tq-piel)', 'opacity=".8"');                          // brazo de atrás
    s += R(6 + p[0], 20, 2, 7, 'var(--tq-crema-suave)') + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 20, 2, 7, 'var(--tq-crema)') + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(5, 10 + b, 6, 6, 'var(--tq-comal)') + R(4, 16 + b, 8, 5, 'var(--tq-comal)');       // uniforme en comal
    s += R(5, 10 + b, 1, 6, 'var(--tq-comal-claro)') + R(11, 16 + b, 1, 5, 'var(--tq-naranja)') + R(10, 10 + b, 1, 6, 'var(--tq-naranja)');
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, 'var(--tq-cafe-oscuro)') + R(4, 3 + b, 2, 5, 'var(--tq-cafe-oscuro)');
    s += R(6, 0 + b, 5, 2, 'var(--tq-blanco)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, 'var(--tq-piel)');                                            // brazo de enfrente
    if (conSobre) s += '<g data-s="1">' + R(11 + a, 15 + b, 5, 3, 'var(--tq-papel)') + R(11 + a, 15 + b, 5, 1, 'var(--tq-papel-sombra)') + '</g>';
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function enfermera(id, x, y, conSobre) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k, conSobre);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    return P.g(id, x, y, sombra + '<g data-id="' + id + '-cuerpo">' + c + '</g>' + P.g(id + '-reac', 6, -8, '', 'opacity="0"'));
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

  /* ---------- escena 1: una calle de EE. UU. al anochecer ---------- */
  function calle() {
    var s = P.capa(0.25, cielo('c62-e1-c', -16, 46, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[10, 4], [34, 9], [62, 3], [98, 8], [136, 4], [176, 10], [-20, 6], [210, 5]]) +
      P.g('nube', 0, 0, R(20, 12, 26, 3, 'var(--tq-morado)') + R(26, 10, 14, 2, 'var(--tq-morado)') + R(118, 16, 22, 2, 'var(--tq-morado)')));
    var arboles = '';                                                       // árboles lejanos en un solo tono
    for (var x = -70; x < 260; x += 9) { var h = Math.round(9 + 4 * Math.sin(x / 13) + 3 * Math.sin(x / 5 + 2)); arboles += R(x, 42 - h, 9, h + 14, 'var(--tq-gris)'); }
    s += P.capa(0.5, arboles);
    var casas = '';                                                         // casas de madera con techo de dos aguas
    [[-60, 'var(--tq-madera)'], [-8, 'var(--tq-pared)'], [44, 'var(--tq-madera)'], [96, 'var(--tq-pared)'], [148, 'var(--tq-madera)'], [200, 'var(--tq-pared)']].forEach(function (c, i) {
      var x0 = c[0];
      for (var k = 0; k < 8; k++) casas += R(x0 + 2 + k * 2, 26 + 8 - k, 36 - k * 4, 1, 'var(--tq-ladrillo-oscuro)');
      casas += R(x0 + 4, 34, 32, 20, c[1]) + R(x0 + 4, 34, 1, 20, 'var(--tq-madera-clara)', 'opacity=".5"') + R(x0 + 35, 34, 1, 20, 'var(--tq-cafe-oscuro)');
      for (var y = 37; y < 54; y += 3) casas += R(x0 + 4, y, 32, 1, 'var(--tq-cafe-oscuro)', 'opacity=".35"');
      casas += R(x0 + 8, 38, 7, 6, 'var(--tq-ventana-noche)', 'data-v="' + i + '"') + R(x0 + 25, 38, 7, 6, 'var(--tq-ventana-noche)', 'data-v="' + i + '"');
      casas += R(x0 + 17, 44, 6, 10, 'var(--tq-cafe-oscuro)') + R(x0 + 21, 49, 1, 1, 'var(--tq-oro)');
    });
    s += P.capa(0.8, casas + R(-80, 54, 320, 3, 'var(--tq-anil-gris)'));
    // banqueta, pasto, el buzón y el farol
    var c = R(-80, 57, 320, 4, 'var(--tq-piedra)') + R(-80, 57, 320, 1, 'var(--tq-arena)') + R(-80, 61, 320, 3, 'var(--tq-piedra-oscura)');
    for (x = -76; x < 240; x += 12) c += R(x, 57, 1, 4, 'var(--tq-piedra-oscura)');
    c += R(-80, 64, 320, 28, 'var(--tq-suelo)') + R(-80, 64, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (x = -70; x < 240; x += 16) c += R(x, 76, 8, 1, 'var(--tq-papel-sombra)', 'opacity=".3"');
    c += R(111, 44, 2, 17, 'var(--tq-gris)') + R(111, 44, 1, 17, 'var(--tq-piedra-oscura)');                // poste del buzón
    c += R(105, 37, 14, 8, 'var(--tq-anil)') + R(106, 36, 12, 1, 'var(--tq-anil)') + R(105, 37, 14, 1, 'var(--tq-cielo)', 'opacity=".6"') +
      R(105, 44, 14, 1, 'var(--tq-anil-gris)') + R(105, 38, 1, 6, 'var(--tq-anil-gris)');
    c += P.g('bandera', 119, 44, '<g data-id="bandera-r" transform="rotate(90)">' + R(0, -5, 1, 5, 'var(--tq-salsa)') + R(1, -5, 3, 2, 'var(--tq-salsa)') + '</g>');
    c += R(113, 61, 8, 1, 'var(--tq-negro)', 'opacity=".4"');                // sombra dura del buzón
    c += R(140, 22, 2, 39, 'var(--tq-negro)') + R(137, 20, 8, 3, 'var(--tq-negro)') + R(138, 23, 6, 2, 'var(--tq-luz)');
    var cono = '';
    for (var k = 0; k < 7; k++) cono += R(137 - 2 * k, 25 + 5 * k, 8 + 4 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.22 - 0.022 * k).toFixed(3) + '"');
    c += P.g('cono', 0, 0, cono + R(124, 60, 34, 2, 'var(--tq-luz)', 'opacity=".2"'), 'pointer-events="none"');
    c += R(142, 61, 9, 1, 'var(--tq-negro)', 'opacity=".45"');
    c += enfermera('enf', -12, 33, true);
    s += P.capa(1, c);
    var reja = function (x0, n) { var r = R(x0, 70, n * 4, 1, 'var(--tq-anil-gris)') + R(x0, 82, n * 4, 1, 'var(--tq-anil-gris)'); for (var j = 0; j < n; j++) r += R(x0 + j * 4, 67, 1, 25, 'var(--tq-anil-gris)') + R(x0 + j * 4, 66, 1, 1, 'var(--tq-gris)'); return r; };
    s += P.capa(1.35, reja(-74, 14) + reja(176, 16));
    return s;
  }

  /* ---------- escena 2: la oficina del estudio ---------- */
  function bandeja(id, x, etiqueta, lado) {
    var d = R(x, 50, 40, 10, 'var(--tq-gris)') + R(x, 50, 40, 1, 'var(--tq-piedra)') + R(x, 50, 1, 10, 'var(--tq-piedra)') +
      R(x, 59, 40, 1, 'var(--tq-sombra)') + R(x + 39, 50, 1, 10, 'var(--tq-sombra)');
    for (var k = 0; k < 5; k++) d += R(x + 3 + (k % 2), 46 - k * 2, 34, 2, k % 2 ? 'var(--tq-papel)' : 'var(--tq-papel-pliegue)') + R(x + 3 + (k % 2), 47 - k * 2, 34, 1, 'var(--tq-papel-sombra)');
    d += R(x + 6, 53, 28, 5, 'var(--tq-papel)') + T(x + 20, 57, etiqueta, 3.6, 'var(--tq-comal-texto)');
    return P.hot(id, lado, x - 2, 34, 44, 28, P.g(id + '-frente', 0, 0, d));
  }
  function oficina() {
    var s = P.capa(0.4, R(-60, -10, 280, 76, 'var(--tq-pared)') + R(14, 6, 30, 22, 'var(--tq-piedra-oscura)') +
      cielo('c62-e2-c', 8, 26, 'var(--tq-noche)', 'var(--tq-morado-claro)', 16, 26) + R(28, 8, 2, 18, 'var(--tq-piedra-oscura)') + R(16, 16, 26, 1, 'var(--tq-piedra-oscura)'));
    var est = '';                                                            // estantes con cajas de cuestionarios
    for (var x = -50; x < 230; x += 34) {
      if (x > 0 && x < 48) continue;
      est += R(x, 18, 28, 2, 'var(--tq-madera)') + R(x, 38, 28, 2, 'var(--tq-madera)');
      for (var k = 0; k < 3; k++) est += R(x + 2 + k * 9, 10 + (k % 2), 7, 8 - (k % 2), 'var(--tq-manila)') + R(x + 2 + k * 9, 10 + (k % 2), 1, 8 - (k % 2), 'var(--tq-manila-clara)') +
        R(x + 2 + k * 9, 30, 7, 8, 'var(--tq-manila)') + R(x + 4 + k * 9, 33, 3, 2, 'var(--tq-papel)');
    }
    s += P.capa(0.6, est);
    var m = R(-60, 60, 280, 36, 'var(--tq-madera)') + R(-60, 60, 280, 1, 'var(--tq-madera-clara)');
    for (var y = 64; y < 92; y += 5) m += R(-60, y, 280, 1, 'var(--tq-cafe)', 'opacity=".6"');
    m += R(30, 60, 100, 2, 'var(--tq-sombra)', 'opacity=".5"');
    m += bandeja('bandA', 34, 'NO USABAN', 'Tocar la bandeja de las que no usaban hormonas') + bandeja('bandB', 86, 'USABAN E+P', 'Tocar la bandeja de las que usaban estrógeno con progestina');
    m += R(79, -10, 1, 14, 'var(--tq-negro)') + R(76, 4, 7, 3, 'var(--tq-oro)') + R(77, 7, 5, 1, 'var(--tq-luz)');   // el foco
    m += P.g('flecha', 0, 0, P.flecha(54, 28)) + P.g('flecha2', 0, 0, P.flecha(106, 28));
    s += P.capa(1, m + velo('c62-e2-m'));
    s += P.g('hudA', 0, 0, marco(28, 8, 52, 24, 'NO USABAN') + T(54, 22, '0', 7, 'var(--tq-comal)', 'middle', 'data-id="numA"') + T(54, 29, 'EVENTOS', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    s += P.g('hudB', 0, 0, marco(84, 8, 52, 24, 'USABAN E+P') + T(110, 22, '&lt;4', 7, 'var(--tq-comal)', 'middle') + T(110, 29, 'EVENTOS', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1.3, R(166, -10, 20, 106, 'var(--tq-madera)') + R(166, -10, 2, 106, 'var(--tq-madera-clara)') + R(-30, -10, 18, 106, 'var(--tq-madera)') + R(-14, -10, 2, 106, 'var(--tq-cafe-oscuro)'));
    return s;
  }

  window.CASO = {
    id: '6.2',
    transiciones: { 1: 'sobres', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'LAS DOS RESPUESTAS',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~22 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    aviso: 'Caso de salud: trabaja con estudios publicados y no es una recomendación sobre tratamientos.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas antes de abrir el segundo estudio.', 'Firmas tu decisión antes de saber qué pasó.'],
    fuentes: [
      { t: 'Grodstein, F. et al. (1996). Postmenopausal Estrogen and Progestin Use and the Risk of Cardiovascular Disease. N Engl J Med 335:453-461', u: 'https://doi.org/10.1056/NEJM199608153350701',
        n: 'Las 59,337 enfermeras, hasta 16 años de seguimiento y el riesgo relativo de 0.39 con estrógeno y progestina.' },
      { t: 'Hersh, A. L., Stefanick, M. L. y Stafford, R. S. (2004). JAMA 291', u: 'https://pubmed.ncbi.nlm.nih.gov/14709575/',
        n: 'Unos 90 millones de recetas de terapia hormonal en EE. UU. en 1999.' },
      { t: 'Writing Group for the Women’s Health Initiative Investigators (2002). JAMA 288:321-333', u: 'https://pubmed.ncbi.nlm.nih.gov/12117397/',
        n: 'El segundo estudio: 16,608 mujeres reclutadas desde 1993.' }
    ],
    escenas: [
      { alt: 'Una calle de casas de madera al anochecer, con árboles lejanos, un farol encendido y un buzón azul junto a la banqueta. Una enfermera con uniforme naranja camina con un sobre y lo deja en el buzón; la bandera del buzón se levanta.',
        camara: { x: 0, y: 0, w: 160 },
        arte: calle,
        montar: function (g) {
          var nube = g.q('nube'), cono = g.q('cono');
          if (!g.reducir) {
            g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
            g.cada(110, function () { if (Math.random() < 0.85) return; g.op(cono, 0.7); g.espera(110, function () { g.op(cono, 1); }); });
          }
        },
        lineas: [
          { t: 'Estados Unidos, agosto de 1996. Sale un estudio muy esperado.', al: function (g) { g.portada('1996', 'EE UU', function () { g.archivo('encabezado-nejm-1996', { lado: 'centro' }); }); } },
          { t: 'Siguió a 59,337 enfermeras hasta por 16 años.', al: function (g) {
            g.quitarArchivo();
            g.camara(28, 14, 112, 2600, g.E.sua);
            g.qa('[data-v]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 300 + i * 220, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            caminar(g, 'enf', -12, 90, 33, function () {
              g.qa('[data-s]').forEach(function (x) { x.setAttribute('opacity', 0); });
              var b = g.q('bandera-r');
              g.anim(300, function (t) { b.setAttribute('transform', 'rotate(' + Math.round(90 - 90 * t) + ')'); }, g.E.reb);
              g.sfx('pop');
            });
          } },
          { t: 'Cada dos años, por correo, contaban si usaban hormonas.', al: function (g) { g.camara(16, 8, 128, 2200, g.E.sua); } }
        ] },
      { alt: 'Una oficina con estantes de cajas de cuestionarios bajo un foco. En el escritorio hay dos bandejas: las que no usaban hormonas y las que usaban estrógeno con progestina. Al tocar cada una sale un marcador: 10 eventos coronarios en la primera y menos de 4 en la segunda.',
        interactiva: true,
        camara: { x: 8, y: 4, w: 144 },
        arte: oficina,
        montar: function (g) {
          var esc = g.q('c62-e2-m-esc'), hueco = g.q('c62-e2-m-hueco'), visto = {};
          g.pos(hueco, 80, 44); esc.setAttribute('transform', 'scale(2.3)');
          parpadeo(g, esc, 2.3);
          var DATO = { bandA: ['hudA', 'flecha', 'Sin hormonas: 10 eventos coronarios, para comparar.'],
            bandB: ['hudB', 'flecha2', 'Con estrógeno y progestina: menos de 4 por cada 10.'] };
          g.enTocar(function (id) {
            var d = DATO[id]; if (!d || visto[id]) return; visto[id] = true;
            g.op(g.q(d[1]), 0);
            g.mover(g.q(id + '-frente'), 0, 2, 200, g.E.sal);
            golpe(g, g.q(d[0]), function () {
              if (id === 'bandA') g.contar(g.q('numA'), 0, 10, g.reducir ? 0 : 900, function (v) { return String(v); }, g.E.sal);
            });
            if (visto.bandA && visto.bandB) { g.decir(d[2] + ' Diez contra menos de cuatro.'); g.camara(0, 0, 160, 1200, g.E.sua); g.listo(); }
            else g.decir(d[2] + ' Falta la otra bandeja.');
          });
        },
        lineas: [
          { t: 'Compararon a las que usaban estrógeno con progestina con las que no.', al: function () {} },
          { t: 'Toca las dos bandejas.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '6.2',
        lineas: ['En 1999 se surtían en EE. UU. unos 90 millones de recetas de hormonas.', 'En 1993 había empezado otro estudio, con 16,608 mujeres.', '¿Qué revisarías antes de creerle a un número tan bueno?']
      })
    ]
  };
})();
