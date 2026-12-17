/* Caso 3.9 (E09 de la estructura; el número 3.9 es provisional) · «La altura del mar» (Fukushima, 2011) —
   intro corta de 3 escenas (formato del costo del error). Solo la intro: gancho público. La apuesta, el registro, la
   arena, el encargo al asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/fukushima-tsunami-2011.json): la construcción empezó en 1967 (NAS 2014, cap. 3); el
   terreno de las unidades 1 a 4 está a 10 m sobre el nivel O.P.; el diseño original suponía 3.1 m, del tsunami de Chile de
   1960 medido en Onahama; en 2011 el agua pasó por encima del terreno; tres de los seis reactores sufrieron daño grave
   en el núcleo y unas 78,000 personas fueron evacuadas (NAS 2014, resumen).
   Prueba de spoiler: la intro no dice cuánto subió el agua en 2011 (solo que pasó de 10 m), no muestra ninguna
   estimación posterior a 1960 ni nombra herramientas.
   Caso con víctimas (docs/GUIA_CASOS.md): sin personas, sin la ola, sin inundación animada, sin destellos ni sonido en
   las cifras; las muertes no se usan como gancho (se mencionan una vez, en la revelación del caso).
   Dirección de arte: cielo tramado, 5 capas con parallax, mar con crestas que se mueven, luces de la planta con cono
   escalonado que parpadea, marcos de HUD para las cifras y golpes con anticipación sin destello. Sin personajes: es un
   caso con víctimas y la escena es un lugar (decisión abierta para el autor). */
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
  /* golpe sin destello ni sonido (cifras de un caso con víctimas): anticipación, caída, aplastar, polvo y rebote */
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
        g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
      });
    });
  }
  /* mar: franjas de agua con crestas que se mueven (un nodo por cresta, pool fijo) */
  function mar(y0, x0, w, pre) {
    var s = R(x0, y0, w, 90 - y0 + 10, 'var(--tq-anil)') + R(x0, y0, w, 2, 'var(--tq-vidrio)', 'opacity=".5"');
    for (var k = 0; k < 4; k++) s += R(x0, y0 + 6 + k * 6, w, 1, 'var(--tq-noche)', 'opacity="' + (0.15 + 0.08 * k).toFixed(2) + '"');
    for (var i = 0; i < 18; i++) {
      var y = y0 + 3 + (i % 5) * 5;
      s += R(x0 + ((i * 37) % w), y, 4 + (i % 3) * 2, 1, 'var(--tq-vidrio)', 'data-cresta="' + pre + '" data-y="' + y + '" opacity=".7"');
    }
    return s;
  }
  function moverCrestas(g, pre) {
    var cs = g.qa('[data-cresta="' + pre + '"]');
    if (g.reducir) return;
    var x0 = cs.map(function (c) { return +c.getAttribute('x'); });
    g.cada(180, function (n) { cs.forEach(function (c, i) { c.setAttribute('x', Math.round(x0[i] + ((n + i * 3) % 12) - 6)); }); });
  }
  /* edificio de la planta con canto de luz a la izquierda y sombra a la derecha */
  function edificio(x, y, w, h, ventanas) {
    var s = R(x, y, w, h, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-crema-suave)', 'opacity=".5"') + R(x + w - 1, y, 1, h, 'var(--tq-piedra-oscura)') + R(x, y, w, 1, 'var(--tq-crema-suave)', 'opacity=".4"');
    for (var i = 0; i < ventanas; i++) s += R(x + 2 + i * 4, y + 4, 2, 2, 'var(--tq-ventana-noche)', 'data-v="1"');
    return s;
  }

  /* ---------- escena 1: la costa de noche ---------- */
  function costa() {
    var s = P.capa(0.25, cielo('c39-e1-c', -12, 50, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[6, 4], [24, 10], [44, 3], [70, 8], [104, 5], [128, 11], [150, 4], [176, 9], [-14, 7]]) + P.luna(132, 14));
    var montes = '';                                                      // montes lejanos en un solo tono
    for (var x = -70; x < 250; x += 4) { var h = Math.round(9 + 6 * Math.sin(x / 27) + 3 * Math.sin(x / 11 + 2)); montes += R(x, 46 - h, 4, h + 12, 'var(--tq-morado)'); }
    s += P.capa(0.5, montes);
    var lomas = '';                                                       // lomas de la costa, más cercanas
    for (x = -70; x < 250; x += 4) { var h2 = Math.round(4 + 3 * Math.sin(x / 15 + 1)); lomas += R(x, 52 - h2, 4, h2 + 8, 'var(--tq-piedra-oscura)'); }
    s += P.capa(0.8, lomas);
    // la terraza con la planta (sujeto), el mar y el rompeolas
    var c = R(-80, 56, 320, 8, 'var(--tq-piedra-oscura)') + R(40, 50, 120, 14, 'var(--tq-piedra-oscura)') + R(40, 50, 120, 1, 'var(--tq-piedra)');
    for (x = 42; x < 158; x += 6) c += R(x, 53 + (x % 3), 3, 1, 'var(--tq-sombra)', 'opacity=".5"');   // textura de la terraza
    var planta = edificio(54, 38, 13, 12, 2) + edificio(70, 38, 13, 12, 2) + edificio(86, 38, 13, 12, 2) + edificio(102, 38, 13, 12, 2) +
      edificio(56, 44, 70, 6, 0) + R(56, 44, 70, 1, 'var(--tq-gris)') +
      R(120, 22, 3, 22, 'var(--tq-gris)') + R(120, 22, 1, 22, 'var(--tq-crema-suave)', 'opacity=".5"') + R(120, 26, 3, 2, 'var(--tq-salsa)') + R(120, 32, 3, 2, 'var(--tq-salsa)');
    c += P.hot('planta', 'Tocar la planta para ver a qué altura está', 50, 20, 80, 32, planta);
    // la luz de un mástil: cono escalonado y charco de luz sobre la terraza
    c += R(134, 30, 1, 20, 'var(--tq-negro)') + R(132, 29, 5, 2, 'var(--tq-luz)');
    var cono = '';
    for (var k = 0; k < 5; k++) cono += R(132 - 2 * k, 31 + 4 * k, 5 + 4 * k, 4, 'var(--tq-luz)', 'opacity="' + (0.22 - 0.03 * k).toFixed(3) + '"');
    c += P.g('cono', 0, 0, cono + R(122, 50, 26, 1, 'var(--tq-luz)', 'opacity=".3"'), 'pointer-events="none"');
    c += mar(64, -80, 320, 'e1');
    c += R(36, 60, 2, 8, 'var(--tq-piedra)') + R(36, 66, 30, 2, 'var(--tq-piedra)') + R(36, 66, 30, 1, 'var(--tq-gris)');   // rompeolas
    c += P.g('flecha1', 0, 0, P.flecha(90, 15), 'opacity="0"');
    s += P.capa(1, c);
    // primer plano en los bordes: rocas y un pino en grises azulados
    var pino = R(-30, 30, 2, 60, 'var(--tq-anil-gris)') + R(-38, 30, 18, 3, 'var(--tq-anil-gris)') + R(-34, 26, 14, 4, 'var(--tq-anil-gris)') + R(-36, 38, 16, 3, 'var(--tq-anil-gris)');
    s += P.capa(1.35, pino + R(-40, 78, 34, 14, 'var(--tq-anil-gris)') + R(166, 76, 30, 16, 'var(--tq-anil-gris)') + R(166, 76, 30, 1, 'var(--tq-gris)'));
    // marcador del terreno (se muestra al tocar)
    s += P.g('hudT', 0, 0, R(44, 50, 1, 14, 'var(--tq-comal)') + R(42, 50, 5, 1, 'var(--tq-comal)') + R(42, 63, 5, 1, 'var(--tq-comal)') +
      marco(6, 30, 34, 16, 'TERRENO') + T(23, 42, '10 M', 6, 'var(--tq-comal)'), 'opacity="0"');
    return s;
  }

  /* ---------- escena 2: la regla del mar ---------- */
  var MAR0 = 74, M = 4;                                                   // nivel del mar y unidades por metro
  function yM(m) { return Math.round(MAR0 - m * M); }
  function corte() {
    var s = cielo('c39-e2-c', -4, 60, 'var(--tq-noche)', 'var(--tq-morado)', -10, 180) + P.estrellas([[44, 6], [70, 12], [96, 4], [150, 8]]);
    s += R(-10, 58, 180, 2, 'var(--tq-morado)');                          // horizonte
    // el terreno de la planta en corte: acantilado a 10 m con un edificio encima
    var t = R(108, yM(10), 60, MAR0 - yM(10) + 20, 'var(--tq-piedra-oscura)') + R(108, yM(10), 60, 1, 'var(--tq-piedra)') + R(108, yM(10), 1, MAR0 - yM(10), 'var(--tq-piedra)');
    for (var y = yM(10) + 4; y < MAR0; y += 5) t += R(110 + (y % 7), y, 6, 1, 'var(--tq-sombra)', 'opacity=".6"');
    t += edificio(122, yM(10) - 12, 18, 12, 3) + edificio(142, yM(10) - 9, 14, 9, 2);
    s += t;
    s += P.g('agua', 0, 0, mar(MAR0, -10, 118, 'e2'));
    s += R(-10, MAR0 + 6, 180, 20, 'var(--tq-anil)');
    // la regla: marco de HUD con marcas cada 2 m (tocable)
    var regla = marco(6, yM(16) - 2, 22, MAR0 - yM(16) + 6, 'METROS');
    for (var m = 0; m <= 16; m += 2) regla += R(22, yM(m), 4, 1, 'var(--tq-crema)') + T(18, yM(m) + 1.4, String(m), 3.6, 'var(--tq-crema)', 'end');
    s += P.hot('regla', 'Tocar la regla para medir', 4, yM(16) - 8, 28, MAR0 - yM(16) + 14, regla);
    s += R(30, yM(10), 78, 1, 'var(--tq-piedra)', 'opacity=".6"') + T(70, yM(10) - 1.5, 'TERRENO 10 M', 3.6, 'var(--tq-crema)');
    // marca del diseño (sube desde el mar) y marca de 2011 (pasa el terreno, sin cifra exacta)
    s += P.g('lineaD', 0, 0, R(30, 0, 78, 1, 'var(--tq-comal)') + R(30, 1, 78, 1, 'var(--tq-sombra)', 'opacity=".5"'), 'opacity="0"');
    s += P.g('hudD', 0, 0, marco(36, yM(3.1) - 15, 40, 11, 'DISENO') + T(56, yM(3.1) - 7, '3.1 M', 5, 'var(--tq-comal)'), 'opacity="0" pointer-events="none"');
    var flecha11 = R(96, 0, 1, 10, 'var(--tq-salsa-clara)') + R(95, 1, 3, 1, 'var(--tq-salsa-clara)') + R(94, 2, 5, 1, 'var(--tq-salsa-clara)');
    s += P.g('linea11', 0, 0, R(30, 0, 78, 1, 'var(--tq-salsa-clara)') + flecha11, 'opacity="0"');
    s += P.g('hud11', 0, 0, marco(40, yM(16) - 2, 52, 13, '2011') + T(66, yM(16) + 7, 'MAS DE 10 M ?', 4, 'var(--tq-salsa-clara)'), 'opacity="0" pointer-events="none"');
    s += P.g('flecha2', 0, 0, P.flecha(17, yM(16) - 10), 'opacity="0"');
    return s;
  }

  window.CASO = {
    id: '3.9',
    transiciones: { 1: { tipo: 'iris', x: 17, y: 45 }, 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'LA ALTURA DEL MAR',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'El caso trata sobre el terremoto y el tsunami de 2011 en Japón, en el que murieron miles de personas. No mostramos el tsunami ni a las víctimas.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas antes de ver el registro.', 'Firmas tu decisión antes de saber qué pasó.'],
    fuentes: [
      { t: 'National Academies (2014), Lessons Learned from the Fukushima Nuclear Accident…, cap. 3', u: 'https://nap.nationalacademies.org/read/18294/chapter/6',
        n: 'El inicio de la construcción (1967), el diseño de 3.1 m con el tsunami de Chile de 1960 y el terreno a 10 m.' },
      { t: 'National Academies (2014), resumen', u: 'https://www.nationalacademies.org/read/18294/chapter/4',
        n: 'Tres de los seis reactores con daño grave y unas 78,000 personas evacuadas.' }
    ],
    escenas: [
      { alt: 'De noche, en la costa, una planta con cuatro edificios y una chimenea sobre una terraza junto al mar, con montes al fondo. Al tocar la planta aparece un marcador: el terreno está a 10 metros sobre el mar.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: costa,
        montar: function (g) {
          var cono = g.q('cono'), visto = false;
          moverCrestas(g, 'e1');
          if (!g.reducir) g.cada(110, function () { if (Math.random() < 0.8) return; g.op(cono, Math.random() < 0.5 ? 0.7 : 1); g.espera(110, function () { g.op(cono, 1); }); });
          g.qa('[data-v]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 500 + i * 120, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.op(g.q('flecha1'), 0);
            golpe(g, g.q('hudT'));
            g.decir('El terreno de la planta queda a 10 m sobre el mar.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Costa de Fukushima, Japón, 1967.', al: function (g) { g.portada('1967', 'FUKUSHIMA', function () { g.archivo('planta-1975', { lado: 'centro' }); }); } },
          { t: 'Empieza a construirse una planta nuclear junto al mar.', al: function (g) { g.quitarArchivo(); g.camara(30, 10, 112, 2400, g.E.sua); } },
          { t: 'Toca la planta para ver a qué altura está.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.op(g.q('flecha1'), 1); } }
        ] },
      { alt: 'Corte de la costa: a la izquierda el mar y una regla de 0 a 16 metros; a la derecha el terreno de la planta a 10 metros. Al tocar la regla sube una marca hasta 3.1 metros, el diseño; al tocarla otra vez, una marca de 2011 pasa por encima del terreno, sin cifra exacta.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: corte,
        montar: function (g) {
          var toques = 0, agua = g.q('agua');
          moverCrestas(g, 'e2');
          g.pos(g.q('lineaD'), 0, MAR0); g.pos(g.q('linea11'), 0, MAR0);
          g.enTocar(function () {
            toques++;
            if (toques === 1) {
              g.op(g.q('flecha2'), 0);
              g.op(g.q('lineaD'), 1);
              g.mover(g.q('lineaD'), 0, yM(3.1), g.reducir ? 0 : 900, g.E.sal, function () { golpe(g, g.q('hudD')); });
              g.mover(agua, 0, -Math.round(3.1 * M), g.reducir ? 0 : 900, g.E.sal);
              g.decir('Diseño: 3.1 m. El terreno queda a 10 m. Toca otra vez.');
            } else if (toques === 2) {
              g.op(g.q('linea11'), 1);
              g.mover(g.q('linea11'), 0, yM(13), g.reducir ? 0 : 1400, g.E.sua, function () { golpe(g, g.q('hud11')); });
              g.decir('En marzo de 2011 el agua pasó por encima de los 10 m del terreno.');
              g.listo();
            }
          });
        },
        lineas: [
          { t: 'Para el diseño se usa un tsunami ya medido: Chile, 1960.', al: function (g) { g.archivo('chile-1960', { lado: 'der', ms: 3800 }); } },
          { t: 'Toca la regla.', al: function (g) { g.quitarArchivo(); g.op(g.q('flecha2'), 1); g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '3.9',
        lineas: ['Tres de sus seis reactores sufrieron daños graves.', 'Unas 78,000 personas tuvieron que dejar sus casas.', '¿Qué tendrías que mirar para saber hasta dónde puede subir el mar?']
      })
    ]
  };
})();
