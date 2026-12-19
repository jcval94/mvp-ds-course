/* Caso 5.8 (provisional; E15 de docs/ESTRUCTURA_GENERACION_1.md) · «Scared Straight» — intro corta de 3 escenas
   (formato del costo del error). Solo el gancho: la apuesta, los expedientes, el informe del asistente, quién paga y la
   revelación viven en caso.html. Involucra a menores: sin rostros, sin personas dibujadas, sin testimonios ni humor.
   Hechos verificados (casos/staging/scared-straight.json): Finckenauer (1979, NCJ 58618) da el proyecto de los Lifers de
   Rahway desde 1976 y las tasas de éxito de 80 a 90 % que reclamaban sus promotores; Berkman y Smith (1979, NCJ 62934) dan
   el inicio en septiembre de 1976, 3,257 jóvenes al año, edades de 12 a 19, sesiones de dos a tres horas y unos 38 estados
   con programas parecidos o en planeación; oscars.org da el Óscar al documental el 9 de abril de 1979; WorldCat da la
   audiencia del Congreso del 4 de junio de 1979. Sin herramientas ni resultados de estudios. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;

  /* Degradado tramado entre dos tokens (un patrón por franja; ids con prefijo del caso). */
  function tramado(id, a, b, denso) {
    var pts = denso ? [[0, 0], [2, 0], [1, 1], [3, 1], [0, 2], [2, 2], [1, 3], [3, 3]] : [[0, 0], [2, 2]];
    return '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse">' + R(0, 0, 4, 4, a) +
      pts.map(function (p) { return R(p[0], p[1], 1, 1, b); }).join('') + '</pattern>';
  }
  /* Muro de piedra aparejado: hiladas de 4 unidades con juntas alternas y canto de luz arriba. */
  function muro(x, y, w, h) {
    var s = R(x, y, w, h, 'var(--tq-piedra)') + R(x, y, w, 1, 'var(--tq-gris)');
    for (var f = 0, yy = y + 4; yy < y + h; yy += 4, f++) {
      s += R(x, yy, w, 1, 'var(--tq-piedra-oscura)');
      for (var xx = x + (f % 2 ? 3 : 9); xx < x + w; xx += 12) s += R(xx, yy - 3, 1, 3, 'var(--tq-piedra-oscura)');
    }
    return s;
  }
  /* El autobús escolar, visto de lado: 34 x 13 unidades, luz arriba a la izquierda. */
  function autobus() {
    var s = R(1, 12, 33, 1, 'var(--tq-sombra)') + R(0, 2, 34, 9, 'var(--tq-comal)') + R(0, 2, 34, 1, 'var(--tq-comal-claro)') +
      R(0, 9, 34, 2, 'var(--tq-naranja)') + R(29, 5, 5, 6, 'var(--tq-comal)');
    for (var i = 0; i < 5; i++) s += R(2 + i * 5, 3, 4, 3, 'var(--tq-vidrio)');
    s += R(27, 3, 2, 7, 'var(--tq-negro)') + R(30, 6, 3, 2, 'var(--tq-vidrio)') + R(33, 8, 1, 1, 'var(--tq-oro)') +
      R(4, 10, 4, 3, 'var(--tq-negro)') + R(24, 10, 4, 3, 'var(--tq-negro)');
    return s;
  }

  function prision() {
    var s = '<defs>' + tramado('c58-e1-alto', 'var(--tq-noche)', 'var(--tq-morado)', false) +
      tramado('c58-e1-medio', 'var(--tq-morado)', 'var(--tq-noche)', true) +
      tramado('c58-e1-bajo', 'var(--tq-morado)', 'var(--tq-rosa-oscuro)', false) + '</defs>';
    // cielo de atardecer y estrellas (lejos)
    s += P.capa(0.25, R(-20, -12, 200, 30, 'url(#c58-e1-alto)') + R(-20, 18, 200, 16, 'url(#c58-e1-medio)') +
      R(-20, 34, 200, 20, 'url(#c58-e1-bajo)') + P.estrellas([[12, 6], [30, 2], [58, 9], [96, 4], [122, 11], [146, 3], [170, 8]]) +
      P.luna(24, 12));
    // siluetas lejanas de la ciudad, en un solo tono
    var sil = '';
    [[-14, 12, 8], [-2, 10, 12], [10, 16, 6], [28, 8, 14], [38, 14, 9], [56, 10, 11], [70, 18, 7], [90, 12, 13], [104, 9, 8],
      [116, 14, 12], [132, 10, 9], [144, 16, 13], [162, 12, 7]].forEach(function (e) { sil += R(e[0], 52 - e[2], e[1], e[2], 'var(--tq-tinta)'); });
    s += P.capa(0.5, sil + R(-20, 52, 200, 4, 'var(--tq-tinta)'));
    // plano medio: el muro, la cúpula, la torre de vigilancia y su reflector
    var med = muro(-30, 40, 220, 22);
    med += R(64, 20, 32, 20, 'var(--tq-piedra)') + R(64, 20, 32, 1, 'var(--tq-gris)') + R(95, 20, 1, 20, 'var(--tq-piedra-oscura)') +
      R(68, 16, 24, 4, 'var(--tq-piedra)') + R(72, 12, 16, 4, 'var(--tq-piedra)') + R(76, 9, 8, 3, 'var(--tq-gris)') +
      R(79, 5, 2, 4, 'var(--tq-piedra-oscura)');
    for (var v = 0; v < 4; v++) med += R(68 + v * 7, 26, 3, 6, 'var(--tq-ventana-noche)');
    med += R(132, 14, 10, 28, 'var(--tq-piedra-oscura)') + R(130, 10, 14, 5, 'var(--tq-piedra)') + R(130, 10, 14, 1, 'var(--tq-gris)') +
      R(135, 12, 4, 2, 'var(--tq-luz)');
    s += P.capa(0.8, med + P.g('haz', 0, 0, '<g data-haz="1"><polygon points="137,13 96,62 118,62" fill="var(--tq-luz)" opacity="0.16"/>' +
      '<polygon points="137,13 102,62 112,62" fill="var(--tq-luz)" opacity="0.14"/></g>', 'pointer-events="none"'));
    // suelo y camino
    s += R(-30, 62, 220, 34, 'var(--tq-suelo)') + R(-30, 62, 220, 1, 'var(--tq-piedra-oscura)') + R(-30, 70, 220, 6, 'var(--tq-piedra-oscura)');
    for (var x = -26; x < 190; x += 14) s += R(x, 72, 6, 1, 'var(--tq-crema-suave)');
    // la reja (zona tocable); la luz que sale al abrirse va encima y no recibe toques
    var barras = R(70, 44, 20, 1, 'var(--tq-gris)');
    for (var b = 0; b < 6; b++) barras += R(71 + b * 3, 44, 1, 18, 'var(--tq-gris)');
    s += R(68, 42, 24, 2, 'var(--tq-piedra-oscura)');
    s += P.hot('reja', 'Tocar la reja de la prisión', 66, 40, 28, 24, R(70, 44, 20, 18, 'var(--tq-tinta)') + P.g('barras', 0, 0, barras) + P.flecha(80, 35));
    s += P.g('luzreja', 0, 0, R(70, 44, 20, 18, 'var(--tq-luz)', 'opacity="0.85"') + R(66, 62, 28, 3, 'var(--tq-luz)', 'opacity="0.5"') +
      R(62, 65, 36, 3, 'var(--tq-luz)', 'opacity="0.25"'), 'opacity="0" pointer-events="none"');
    // el autobús (entra desde la izquierda)
    s += P.g('bus', -44, 58, autobus());
    // primer plano: postes de una cerca en los bordes
    s += P.capa(1.35, R(-6, 50, 3, 46, 'var(--tq-anil-gris)') + R(-12, 58, 30, 1, 'var(--tq-anil-gris)') +
      R(160, 50, 3, 46, 'var(--tq-anil-gris)') + R(146, 58, 30, 1, 'var(--tq-anil-gris)'));
    // viñeta tramada arriba y abajo
    s += P.capa(0, R(-20, -12, 200, 4, 'var(--tq-noche)', 'opacity="0.5"') + R(-20, 86, 200, 6, 'var(--tq-noche)', 'opacity="0.5"'));
    return s;
  }

  /* Un televisor de 1978 en una sala a oscuras; la pantalla es tocable y guarda una rejilla de 100. */
  function sala() {
    var s = '<defs>' + tramado('c58-e2-pared', 'var(--tq-noche)', 'var(--tq-panel)', true) + '</defs>';
    s += P.capa(0.3, R(-20, -12, 200, 76, 'url(#c58-e2-pared)') + R(14, 10, 22, 16, 'var(--tq-ventana-noche)') +
      R(24, 10, 1, 16, 'var(--tq-panel)') + R(14, 18, 22, 1, 'var(--tq-panel)') + P.estrellas([[18, 13], [31, 21]]));
    s += P.capa(0.6, R(118, 8, 28, 18, 'var(--tq-madera)') + R(120, 10, 24, 14, 'var(--tq-manila)') +
      R(124, 13, 16, 1, 'var(--tq-papel-sombra)') + R(124, 16, 12, 1, 'var(--tq-papel-sombra)') + R(124, 19, 14, 1, 'var(--tq-papel-sombra)'));
    s += R(-20, 64, 200, 32, 'var(--tq-madera)') + R(-20, 64, 200, 1, 'var(--tq-madera-clara)') + R(-20, 72, 200, 1, 'var(--tq-cafe-oscuro)');
    // mueble y televisor
    s += R(36, 58, 88, 8, 'var(--tq-cafe)') + R(36, 58, 88, 1, 'var(--tq-madera-clara)') + R(40, 66, 4, 10, 'var(--tq-cafe-oscuro)') + R(116, 66, 4, 10, 'var(--tq-cafe-oscuro)');
    s += R(48, 14, 64, 44, 'var(--tq-cafe)') + R(48, 14, 64, 1, 'var(--tq-madera-clara)') + R(111, 14, 1, 44, 'var(--tq-cafe-oscuro)') +
      R(100, 22, 8, 3, 'var(--tq-negro)') + R(102, 30, 4, 4, 'var(--tq-gris)') + R(102, 38, 4, 4, 'var(--tq-gris)') + R(66, 6, 1, 8, 'var(--tq-gris)') + R(92, 4, 1, 10, 'var(--tq-gris)');
    var pant = R(52, 18, 46, 36, 'var(--tq-negro)');
    pant += P.g('estatica', 0, 0, R(54, 22, 10, 1, 'var(--tq-gris)') + R(70, 30, 14, 1, 'var(--tq-gris)') + R(60, 40, 8, 1, 'var(--tq-gris)') +
      R(80, 46, 12, 1, 'var(--tq-gris)'), 'opacity="0.6"');
    // rejilla de 100: 10 x 10 cuadros de 3 x 2 con hueco de 1 (cada cuadro, un joven); se enciende al tocar
    var cel = '';
    for (var i = 0; i < 100; i++) {
      var fila = Math.floor(i / 10), col = i % 10;
      cel += R(56 + col * 4, 47 - fila * 3, 3, 2, 'var(--tq-panel)', 'data-c="' + i + '"');
    }
    pant += P.g('rejilla', 0, 0, cel, 'opacity="0"');
    s += P.hot('pantalla', 'Tocar la pantalla del televisor para poner el número', 50, 16, 50, 40, pant + P.flecha(75, 10));
    // marcador tipo HUD con bisel, a la izquierda del televisor
    s += P.g('hud', 0, 0, R(6, 30, 40, 28, 'var(--tq-panel)') + R(6, 30, 40, 1, 'var(--tq-crema-suave)') + R(6, 30, 1, 28, 'var(--tq-crema-suave)') +
      R(6, 57, 40, 1, 'var(--tq-sombra)') + R(45, 30, 1, 28, 'var(--tq-sombra)') + R(8, 32, 1, 1, 'var(--tq-gris)') + R(43, 32, 1, 1, 'var(--tq-gris)') +
      T(26, 37, 'EXITO', 3.8, 'var(--tq-comal)') + T(26, 42, 'SEGUN SUS', 3.6, 'var(--tq-crema-suave)') + T(26, 46.5, 'PROMOTORES', 3.6, 'var(--tq-crema-suave)') +
      '<text class="px" data-id="cifra" x="26" y="54.5" font-size="5" fill="var(--tq-comal)" text-anchor="middle">? ?</text>', 'opacity="0"');
    // el premio, a la derecha: una estrella dorada (no es la estatuilla)
    var est = R(11, 36, 2, 2, 'var(--tq-oro)') + R(9, 38, 6, 2, 'var(--tq-oro)') + R(7, 40, 10, 2, 'var(--tq-oro)') + R(10, 42, 4, 2, 'var(--tq-oro)') +
      R(8, 44, 2, 2, 'var(--tq-oro)') + R(14, 44, 2, 2, 'var(--tq-oro)') + R(11, 36, 1, 1, 'var(--tq-luz)');
    s += P.g('premio', 116, 0, est + R(0, 48, 24, 12, 'var(--tq-panel)') + R(0, 48, 24, 1, 'var(--tq-crema-suave)') +
      T(12, 53, 'PREMIO', 3.6, 'var(--tq-oro)') + T(12, 58, '1979', 3.6, 'var(--tq-crema-suave)'), 'opacity="0"');
    // luz azulada de la pantalla sobre el piso
    s += P.g('brillo', 0, 0, R(40, 76, 80, 4, 'var(--tq-vidrio)', 'opacity="0.18"') + R(30, 80, 100, 4, 'var(--tq-vidrio)', 'opacity="0.10"'), 'opacity="0" pointer-events="none"');
    return s;
  }

  /* Escena final común, con la portada de la audiencia clavada un momento (solo si su medio está listo). */
  var FINAL = C.final({
    codigo: '5.8',
    lineas: ['En junio de 1979, el Congreso de Estados Unidos revisa el programa.', 'Unos 38 estados tienen o planean visitas parecidas.',
      '¿Cómo sabrías si funciona, y quién pagaría si no?']
  });
  var alCarpeta = FINAL.lineas[0].al;
  FINAL.lineas[0].al = function (g) { alCarpeta(g); g.espera(900, function () { g.archivo('audiencia-congreso-1979', { lado: 'der', ms: 5200 }); }); };

  window.CASO = {
    id: '5.8',
    transiciones: { 1: { tipo: 'iris', x: 80, y: 52 }, 2: 'titulo' }, /* iris sobre la reja que se abrió; título al expediente */
    titulo: 'SCARED STRAIGHT',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    aviso: 'El caso trata de un programa real con adolescentes. No mostramos rostros, nombres ni testimonios.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas antes de abrir los expedientes de los jóvenes.',
      'Firmas tu recomendación antes de saber qué encontraron los estudios.'],
    fuentes: [
      { t: 'Finckenauer, J. O. (1979). Juvenile Awareness Project: Evaluation Report No. 2 (NCJ 58618)', u: 'https://www.ncjrs.gov/pdffiles1/Digitization/58618NCJRS.pdf',
        n: 'El proyecto de los Lifers de Rahway desde 1976 y las tasas de éxito de 80 a 90 % que reclamaban sus promotores.' },
      { t: 'Berkman, D. J. y Smith, C. P. (1979). A Preliminary Comparative Analysis of Selected Juvenile Aversion Programs (NCJ 62934)', u: 'https://www.ojp.gov/pdffiles1/Digitization/62934NCJRS.pdf',
        n: 'Inicio en septiembre de 1976, más de 3,000 jóvenes al año, sesiones de dos a tres horas y unos 38 estados con programas parecidos.' },
      { t: 'The Academy: 51.a ceremonia de los Óscar (9 de abril de 1979)', u: 'https://www.oscars.org/oscars/ceremonies/1979', n: 'El documental sobre la visita gana el Óscar a mejor documental largo.' },
      { t: 'Oversight on Scared Straight: hearing, House of Representatives, June 4, 1979 (registro de WorldCat)', u: 'https://search.worldcat.org/oclc/6089806',
        n: 'La audiencia del Congreso de Estados Unidos sobre el programa.' }
    ],
    escenas: [
      { alt: 'Una prisión de piedra al atardecer, con una cúpula, una torre de vigilancia y su reflector. Un autobús escolar llega por el camino y se detiene frente a la reja; al tocarla, la reja sube y sale luz de adentro.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: prision,
        montar: function (g) {
          var haz = g.qa('[data-haz]')[0], bus = g.q('bus');
          if (!g.reducir) g.cada(60, function (n) {
            var a = Math.round(Math.sin(n / 40) * 18);
            haz.setAttribute('transform', 'rotate(' + a + ' 137 13)');
          });
          g.mover(bus, 20, 58, g.reducir ? 0 : 2600, g.E.sal, function () { g.sfx('paso'); });
          var visto = false;
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.mover(g.q('barras'), 0, -18, g.reducir ? 0 : 700, g.E.sua);
            g.aparecer(g.q('luzreja'), g.reducir ? 0 : 700); g.sfx('puerta');
            g.chispas(80, 60, { n: 10, color: 'var(--tq-luz)', v: 14, vida: 700, g: -6 });
            g.decir('La reja sube. Adentro, la vida en la prisión contada sin suavizar nada.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Nueva Jersey, 1978. Un autobús con adolescentes llega a una prisión.', al: function (g) { g.portada('1978', 'RAHWAY, NUEVA JERSEY'); } },
          { t: 'Adentro esperan presos con condenas largas: el grupo de los Lifers.', al: function (g) { g.camara(24, 14, 112, 1800); } },
          { t: 'Dos o tres horas para asustarlos y que no vuelvan. Toca la reja.', al: function (g) { g.camara(40, 26, 80, 1200); g.sfx('pop'); } }
        ] },
      { alt: 'Una sala a oscuras con un televisor de 1978. Aparece una estrella dorada de premio de 1979. Al tocar la pantalla se enciende una rejilla de 100 cuadros y un marcador dice que, según sus promotores, el éxito es de 80 a 90 de cada 100.',
        interactiva: true,
        camara: { x: 16, y: 8, w: 128 },
        arte: sala,
        montar: function (g) {
          var est = g.q('estatica');
          if (!g.reducir) g.cada(140, function (n) { g.pos(est, (n * 7) % 5 - 2, (n * 3) % 4 - 2); });
          var visto = false;
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.op(est, 0); g.op(g.q('rejilla'), 1); g.aparecer(g.q('brillo'), g.reducir ? 0 : 500); g.sfx('revela');
            var cel = g.qa('[data-c]'), cifra = g.q('cifra'), hud = g.q('hud');
            g.op(hud, 1); g.pop(hud);
            g.anim(1600, function (t) {
              var n = Math.round(t * 90);
              cel.forEach(function (c) {
                var k = +c.getAttribute('data-c');
                if (k < Math.min(n, 80)) { c.setAttribute('fill', 'var(--tq-anil)'); c.removeAttribute('opacity'); }
                else if (k < n) { c.setAttribute('fill', 'var(--tq-anil)'); c.setAttribute('opacity', '0.45'); }
              });
              cifra.textContent = n < 80 ? String(n) : '80-' + n;
            }, g.E.sua, function () { cifra.textContent = '80-90'; g.sfx('ok'); });
            g.decir('80 a 90 de cada 100 jóvenes, según quienes promueven la visita.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Para 1979 pasan por esa visita más de 3,000 jóvenes al año.', al: function (g) { g.sfx('whoosh'); g.camara(0, 0, 160, 1600); } },
          { t: 'Un documental sobre la visita gana el Óscar en abril de 1979.', al: function (g) { g.op(g.q('premio'), 1); g.pop(g.q('premio')); } },
          { t: 'Sus promotores tienen un número de éxito. Toca la pantalla.', al: function (g) { g.camara(4, 4, 144, 1200); g.sfx('pop'); } }
        ] },
      FINAL
    ]
  };
})();
