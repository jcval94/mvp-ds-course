/* Caso 4.9 (provisional; E16 de docs/ESTRUCTURA_GENERACION_1.md) · «Hoy No Circula» — intro corta de 3 escenas
   (formato del costo del error). Solo el gancho: la apuesta, la serie, el informe del asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/hoy-no-circula.json): Davis (2017, Scientific Reports, CC BY 4.0) dice que la restricción
   llegó en noviembre de 1989 tras niveles récord de contaminación y que en 2008 se amplió a los sábados; Davis (2008, JPE)
   da el inicio el lunes 20 de noviembre de 1989, la regla por último dígito de la placa (las que terminan en 5 no circulan
   los lunes), de 5 a. m. a 10 p. m., 2.3 millones de vehículos y 460,000 por día, y la red de monitoreo horaria desde 1986.
   «Uno de cada cinco» es 460,000 / 2.3 millones. Sin herramientas ni gráficas. Sin víctimas. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;

  /* Un auto visto de lado: 14 x 7 unidades, luz arriba a la izquierda. */
  function auto(c, sombra) {
    return R(1, 6, 13, 1, 'var(--tq-sombra)') +
      R(0, 3, 14, 3, c) + R(0, 5, 14, 1, sombra) + R(3, 0, 8, 3, c) + R(4, 1, 3, 2, 'var(--tq-vidrio)') + R(8, 1, 2, 2, 'var(--tq-vidrio)') +
      R(2, 5, 3, 2, 'var(--tq-negro)') + R(9, 5, 3, 2, 'var(--tq-negro)') + R(13, 3, 1, 1, 'var(--tq-oro)');
  }
  /* Cielo de smog: degradado tramado entre dos tokens (un patrón por franja). */
  function tramado(id, a, b, denso) {
    var pts = denso ? [[0, 0], [2, 0], [1, 1], [3, 1], [0, 2], [2, 2], [1, 3], [3, 3]] : [[0, 0], [2, 2]];
    return '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse">' + R(0, 0, 4, 4, a) +
      pts.map(function (p) { return R(p[0], p[1], 1, 1, b); }).join('') + '</pattern>';
  }
  function edificios(xs, base, color, ventana) {
    return xs.map(function (e) {
      var s = R(e[0], base - e[2], e[1], e[2], color);
      if (ventana) for (var y = base - e[2] + 3; y < base - 3; y += 5) for (var x = e[0] + 2; x < e[0] + e[1] - 2; x += 4) s += R(x, y, 2, 2, ventana);
      return s;
    }).join('');
  }

  function ciudad() {
    var s = '<defs>' + tramado('c49-e1-alto', 'var(--tq-cafe)', 'var(--tq-arena)', false) + tramado('c49-e1-medio', 'var(--tq-cafe)', 'var(--tq-arena)', true) +
      tramado('c49-e1-bajo', 'var(--tq-arena)', 'var(--tq-crema-suave)', false) + '</defs>';
    s += P.capa(0.3, R(-20, -10, 200, 30, 'url(#c49-e1-alto)') + R(-20, 20, 200, 18, 'url(#c49-e1-medio)') + R(-20, 38, 200, 20, 'url(#c49-e1-bajo)') +
      P.disco(34, 18, 5, 'var(--tq-crema-suave)', 'opacity="0.7"'));
    // siluetas lejanas en un solo tono; la torre alta con antena
    s += P.capa(0.5, edificios([[-10, 14, 18], [6, 10, 24], [18, 16, 14], [36, 8, 30], [46, 14, 20], [62, 12, 26], [76, 6, 44], [84, 14, 22],
      [100, 12, 16], [114, 16, 28], [132, 10, 20], [144, 20, 24], [166, 14, 18]], 58, 'var(--tq-piedra-oscura)') + R(78, 6, 2, 8, 'var(--tq-piedra-oscura)'));
    s += P.capa(0.5, P.g('bruma1', 0, 0, R(-30, 30, 120, 6, 'var(--tq-arena)', 'opacity="0.35"') + R(70, 40, 130, 5, 'var(--tq-arena)', 'opacity="0.3"')));
    // plano medio con ventanas
    s += P.capa(0.8, edificios([[-12, 22, 26], [12, 18, 34], [32, 24, 22], [58, 16, 30], [76, 26, 24], [104, 18, 32], [124, 22, 22], [148, 26, 30]],
      66, 'var(--tq-pared)', 'var(--tq-ventana)'));
    // avenida
    s += R(-30, 66, 220, 30, 'var(--tq-suelo)') + R(-30, 66, 220, 1, 'var(--tq-piedra)');
    for (var x = -24; x < 190; x += 16) s += R(x, 76, 8, 1, 'var(--tq-crema)');
    s += P.g('a1', 8, 68, auto('var(--tq-anil)', 'var(--tq-anil-gris)')) + P.g('a2', 46, 79, auto('var(--tq-comal)', 'var(--tq-cafe)')) +
      P.g('a3', 92, 68, auto('var(--tq-salsa)', 'var(--tq-ladrillo-oscuro)')) + P.g('a4', 128, 79, auto('var(--tq-papel)', 'var(--tq-papel-sombra)'));
    s += P.capa(0.5, P.g('bruma2', 0, 0, R(-20, 52, 200, 4, 'var(--tq-arena)', 'opacity="0.25"')));
    // primer plano: la parte trasera de un auto con su placa (zona tocable)
    s += P.g('trasera', 0, 0,
      R(96, 56, 52, 30, 'var(--tq-morado)') + R(96, 56, 52, 2, 'var(--tq-morado-claro)') + R(146, 56, 2, 30, 'var(--tq-sombra)') +
      R(100, 60, 8, 4, 'var(--tq-salsa-clara)') + R(136, 60, 8, 4, 'var(--tq-salsa-clara)') + R(96, 82, 52, 4, 'var(--tq-negro)'));
    s += P.hot('placa', 'Tocar la placa del auto', 106, 64, 32, 16,
      R(108, 66, 28, 12, 'var(--tq-papel)') + R(108, 66, 28, 1, 'var(--tq-blanco)') + R(108, 77, 28, 1, 'var(--tq-papel-sombra)') +
      T(122, 75, '125', 7, 'var(--tq-tinta)'));
    s += P.g('marcar', 0, 0, R(133, 67, 2, 10, 'var(--tq-comal)', 'opacity="0.9"'), 'opacity="0" pointer-events="none"');
    s += P.g('sello', 0, 0, R(72, 38, 66, 22, 'var(--tq-salsa)') + R(74, 40, 62, 18, 'var(--tq-papel)') +
      T(105, 49, 'LUNES', 7, 'var(--tq-salsa)') + T(105, 56, 'NO CIRCULA', 4.4, 'var(--tq-tinta)'), 'opacity="0" pointer-events="none"');
    return s;
  }

  var CARRILES = [50, 59, 68, 77], COLORES = [['var(--tq-anil)', 'var(--tq-anil-gris)'], ['var(--tq-comal)', 'var(--tq-cafe)'],
    ['var(--tq-salsa)', 'var(--tq-ladrillo-oscuro)'], ['var(--tq-papel)', 'var(--tq-papel-sombra)'], ['var(--tq-morado-claro)', 'var(--tq-morado)']];
  function avenida() {
    var s = '<defs>' + tramado('c49-e2-cielo', 'var(--tq-cafe)', 'var(--tq-arena)', true) + '</defs>';
    s += P.capa(0.3, R(-20, -10, 200, 50, 'url(#c49-e2-cielo)'));
    s += P.capa(0.6, edificios([[-6, 16, 20], [10, 14, 28], [26, 20, 18], [48, 12, 24], [62, 18, 16], [82, 14, 30], [98, 20, 20], [120, 12, 26], [134, 26, 18]],
      44, 'var(--tq-piedra-oscura)'));
    s += R(-20, 44, 200, 46, 'var(--tq-suelo)') + R(-20, 44, 200, 2, 'var(--tq-piedra)');
    var rayas = '';
    for (var k = 0; k < 3; k++) for (var x = -26; x < 190; x += 14) rayas += R(x, 57 + k * 9, 6, 1, 'var(--tq-crema)');
    s += P.g('rayas', 0, 0, rayas);
    s += R(-20, 85, 200, 5, 'var(--tq-piedra)');                                                   // banqueta donde se estacionan
    // 20 autos: 4 carriles de 5; uno de cada cinco quedará parado
    for (var i = 0; i < 20; i++) {
      var fila = Math.floor(i / 5), col = i % 5, c = COLORES[(i + fila) % 5];
      s += P.g('v' + i, 6 + col * 26 + (fila % 2) * 10, CARRILES[fila] - 6, '<g data-cuerpo="' + i + '">' + auto(c[0], c[1]) + '</g>');
    }
    // semáforo tocable
    s += P.hot('semaforo', 'Tocar el semáforo para parar uno de cada cinco autos', 140, 10, 16, 38,
      R(146, 22, 3, 24, 'var(--tq-gris)') + R(142, 10, 11, 18, 'var(--tq-negro)') + R(142, 10, 11, 1, 'var(--tq-gris)') +
      P.g('luzroja', 0, 0, R(145, 12, 5, 4, 'var(--tq-salsa-clara)'), 'opacity="0.25"') + R(145, 18, 5, 4, 'var(--tq-oro)', 'opacity="0.25"') +
      R(145, 23, 5, 4, 'var(--tq-anil)')) + P.flecha(147, 4);
    // marcador tipo HUD
    s += P.g('hud', 0, 0, R(4, 4, 72, 22, 'var(--tq-panel)') + R(4, 4, 72, 1, 'var(--tq-crema-suave)') + R(4, 4, 1, 22, 'var(--tq-crema-suave)') +
      R(4, 25, 72, 1, 'var(--tq-sombra)') + R(75, 4, 1, 22, 'var(--tq-sombra)') + R(6, 6, 1, 1, 'var(--tq-gris)') + R(73, 6, 1, 1, 'var(--tq-gris)') +
      T(40, 12, 'PARADOS HOY', 3.8, 'var(--tq-crema-suave)') + '<text class="px" data-id="cuenta" x="40" y="22" font-size="6" fill="var(--tq-comal)" text-anchor="middle">0</text>');
    return s;
  }
  var PARADOS = [2, 9, 11, 18];                                   // uno por cada cinco, uno en cada carril
  /* Escena final común, con el encabezado del estudio clavado un momento (solo si su medio está listo). */
  var FINAL = C.final({
    codigo: '4.9',
    lineas: ['Desde 1986, estaciones de la ciudad miden el aire cada hora.', 'En 2008, la regla se amplió también a los sábados.', '¿Cómo sabrías si el aire de verdad cambió?']
  });
  var alCarpeta = FINAL.lineas[0].al;
  FINAL.lineas[0].al = function (g) { alCarpeta(g); g.espera(900, function () { g.archivo('encabezado-davis-2008', { lado: 'der', ms: 4200 }); }); };
  function comas(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  window.CASO = {
    id: '4.9',
    transiciones: { 1: 'humo', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'HOY NO CIRCULA',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas antes de ver las mediciones del aire.', 'Firmas tu recomendación antes de saber qué encontró el estudio.'],
    fuentes: [
      { t: 'Davis, L. W. (2008). The Effect of Driving Restrictions on Air Quality in Mexico City. Journal of Political Economy 116(1), 38-81', u: 'https://faculty.haas.berkeley.edu/ldavis/Davis%20JPE%202008.pdf',
        n: 'Inicio el 20 de noviembre de 1989, la regla por placa y horario, 2.3 millones de vehículos y 460,000 por día, y la red de monitoreo desde 1986.' },
      { t: 'Davis, L. W. (2017). Saturday Driving Restrictions Fail to Improve Air Quality in Mexico City. Scientific Reports 7, 41652 (CC BY 4.0)', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5289101',
        n: 'Los niveles récord de contaminación antes de la regla y su ampliación a los sábados en 2008.' }
    ],
    escenas: [
      { alt: 'Una avenida de la Ciudad de México bajo un cielo café de contaminación, con edificios y autos. En primer plano, la parte trasera de un auto con placa terminada en 5; al tocarla cae un sello: lunes, no circula.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: ciudad,
        montar: function (g) {
          g.vaiven(g.q('bruma1'), 10, 9000); g.vaiven(g.q('bruma2'), 6, 7000, 0.4);
          ['a1', 'a2', 'a3', 'a4'].forEach(function (id, i) { g.vaiven(g.q(id), 3 + i, 2600 + i * 500, i * 0.25); });
          var visto = false;
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.op(g.q('marcar'), 1);
            g.golpear(g.q('sello'), 280);
            g.decir('Placa terminada en 5: los lunes, ese auto no circula.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Ciudad de México, 1989. La contaminación del aire rompe récords.', al: function (g) { g.portada('1989', 'CIUDAD DE MEXICO'); } },
          { t: 'El gobierno decide que la mayoría de los autos descanse un día.', al: function (g) { g.camara(16, 9, 128, 1800); } },
          { t: 'El día lo marca el último dígito de la placa. Toca la placa.', al: function (g) { g.camara(64, 36, 96, 1200); g.sfx('pop'); } }
        ] },
      { alt: 'Una avenida con veinte autos en cuatro carriles y un semáforo. Al tocar el semáforo, cuatro autos, uno de cada cinco, se orillan y se apagan, y el marcador sube hasta 460,000 parados cada día.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: avenida,
        montar: function (g) {
          var rayas = g.q('rayas');
          if (!g.reducir) g.cada(90, function (n) { g.pos(rayas, -(n % 14), 0); });
          var visto = false;
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.op(g.q('luzroja'), 1); g.sfx('golpe');
            PARADOS.forEach(function (n, k) {
              var v = g.q('v' + n);
              g.espera(k * 220, function () {
                g.mover(v, v._x, 79, g.reducir ? 0 : 600, g.E.sal, function () { g.op(v, 0.55); });
              });
            });
            g.contar(g.q('cuenta'), 0, 460000, g.reducir ? 0 : 1600, comas);
            g.decir('460,000 autos parados cada día, de 5 a. m. a 10 p. m. En el papel, la cuenta es fácil.');
            g.listo();
          });
        },
        lineas: [
          { t: 'El lunes 20 de noviembre de 1989 empieza el Hoy No Circula.', al: function (g) { g.sfx('whoosh'); } },
          { t: 'La regla toca a 2.3 millones de vehículos: 460,000 cada día.', al: function (g) { g.pop(g.q('hud')); } },
          { t: 'Uno de cada cinco debe quedarse parado. Toca el semáforo.', al: function (g) { g.sfx('pop'); } }
        ] },
      FINAL
    ]
  };
})();
