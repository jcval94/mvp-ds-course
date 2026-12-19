/* Caso 5.6 · «36 contra 22» (Optimizely, 2015) — intro corta de 3 escenas (formato del costo del error). Solo el gancho
   público: la apuesta, el tablero del botón y las pruebas espejo viven en caso.html; la simulación, el asistente, la firma y
   la revelación, en el cuaderno corto de Colab (caso mixto, docs/PAGINA_O_COLAB.md, regla 2a).
   Hechos verificados (casos/staging/optimizely-espiar-pruebas.json): el 20 de enero de 2015 Leonid Pekelis publica en el
   blog de Optimizely «The story behind our Stats Engine»; desde el 21 de enero Stats Engine calcula los resultados de
   todos los clientes; Optimizely volvió a calcular 48,000 experimentos históricos: con la estadística de antes, 36 de cada
   100 tenían ganador o perdedor y con Stats Engine, en el mismo conjunto, 22 de cada 100.
   Prueba de spoiler: la intro no dice por qué cambiaron las cuentas, no menciona cómo se miraban los tableros ni nombra
   herramientas (herramientasOcultas: 2). El encabezado del blog se muestra redibujado, sin su texto (cita breve).
   Sin víctimas. Dirección de arte: cielo tramado, 4 capas con parallax, una luz de escritorio con cono escalonado,
   persona que respira y parpadea, marcos de HUD con cartucho, rejillas de 100 y golpe con anticipación. */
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
    var s = '<defs>', n = 5, h = (y1 - y0) / n;
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(x, y0 + Math.round(i * h), w, Math.ceil(h) + 1, 'url(#' + pre + i + ')');
    return s;
  }
  /* marco de HUD con bisel (luz arriba a la izquierda), remaches, scanlines y cartucho */
  function marco(x, y, w, h, cartucho) {
    var s = R(x, y, w, h, 'var(--tq-panel)') + R(x, y, w, 1, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-piedra)') +
      R(x, y + h - 1, w, 1, 'var(--tq-sombra)') + R(x + w - 1, y, 1, h, 'var(--tq-sombra)');
    [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].forEach(function (p) { s += R(p[0], p[1], 1, 1, 'var(--tq-oro)'); });
    for (var yy = y + 3; yy < y + h - 2; yy += 2) s += R(x + 2, yy, w - 4, 1, 'var(--tq-tinta)', 'opacity=".45"');
    if (cartucho) s += R(x + 3, y - 4, Math.round(cartucho.length * 3.6) + 6, 5, 'var(--tq-comal)') + T(x + 6, y - 0.6, cartucho, 3.6, 'var(--tq-comal-texto)', 'start');
    return s;
  }
  /* golpe: anticipación, caída, aplastar y estirar, polvo y rebote; restaura el transform base al terminar */
  function golpe(g, el, fin) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.chispas(cx, cy, { n: 10, color: 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir(); g.sfx('golpe');
        g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
      });
    });
  }
  function edificios(xs, base, color, ventana) {
    return xs.map(function (e) {
      var s = R(e[0], base - e[2], e[1], e[2], color);
      if (ventana) for (var y = base - e[2] + 3; y < base - 3; y += 5) for (var x = e[0] + 2; x < e[0] + e[1] - 2; x += 4) s += R(x, y, 2, 2, ventana, 'data-v="1"');
      return s;
    }).join('');
  }
  /* una versión de la página en el monitor: barra, foto, renglones y el botón */
  function version(x, letra, boton) {
    return R(x, 0, 20, 22, 'var(--tq-papel)') + R(x, 0, 20, 3, 'var(--tq-anil-gris)') + R(x + 2, 5, 16, 6, 'var(--tq-arena)') +
      R(x + 2, 12, 12, 1, 'var(--tq-papel-sombra)') + R(x + 2, 14, 9, 1, 'var(--tq-papel-sombra)') + R(x + 4, 17, 12, 3, boton) +
      T(x + 10, -1.5, letra, 4, 'var(--tq-crema)');
  }

  /* ---------- escena 1: la oficina de noche ---------- */
  function oficina() {
    var s = P.capa(0.25, cielo('c56-e1-c', -12, 56, 'var(--tq-noche)', 'var(--tq-morado)', -60, 280) +
      P.estrellas([[8, 4], [30, 9], [52, 3], [78, 7], [112, 4], [136, 10], [150, 5], [-20, 6], [176, 8]]) + P.luna(124, 12));
    s += P.capa(0.5, edificios([[-40, 16, 22], [-22, 12, 30], [-8, 18, 18], [12, 10, 34], [24, 16, 24], [42, 12, 38], [56, 18, 20],
      [76, 10, 32], [88, 16, 26], [106, 12, 36], [120, 18, 22], [140, 12, 30], [154, 16, 24], [172, 14, 28]], 56, 'var(--tq-morado)'));
    s += P.capa(0.8, edificios([[-30, 22, 18], [-4, 18, 24], [20, 24, 16], [48, 16, 22], [70, 24, 14], [100, 18, 20], [124, 22, 16], [150, 24, 20]],
      56, 'var(--tq-pared)', 'var(--tq-ventana-noche)'));
    // la pared de la oficina con su ventanal (el marco tapa todo menos la ventana)
    var c = R(-40, -20, 46, 120, 'var(--tq-ladrillo-oscuro)') + R(154, -20, 46, 120, 'var(--tq-ladrillo-oscuro)') + R(-40, -20, 240, 24, 'var(--tq-ladrillo-oscuro)') +
      R(-40, 52, 240, 40, 'var(--tq-ladrillo-oscuro)') + R(6, 4, 148, 2, 'var(--tq-piedra)') + R(6, 4, 2, 48, 'var(--tq-piedra)') +
      R(78, 4, 3, 48, 'var(--tq-piedra-oscura)') + R(6, 50, 148, 2, 'var(--tq-sombra)');
    for (var y = 56; y < 66; y += 4) c += R(-40, y, 240, 1, 'var(--tq-sombra)', 'opacity=".35"');
    c += R(-40, 66, 240, 30, 'var(--tq-suelo)') + R(-40, 66, 240, 1, 'var(--tq-piedra)');
    // escritorio con canto de luz y patas
    c += R(36, 60, 92, 3, 'var(--tq-madera-clara)') + R(36, 63, 92, 2, 'var(--tq-madera)') + R(40, 65, 3, 16, 'var(--tq-madera)') + R(121, 65, 3, 16, 'var(--tq-madera)') +
      R(40, 81, 3, 1, 'var(--tq-sombra)');
    // monitor (tocable) con las dos versiones de la página
    var monitor = R(52, 26, 58, 32, 'var(--tq-negro)') + R(52, 26, 58, 1, 'var(--tq-gris)') + R(78, 58, 6, 2, 'var(--tq-gris)') + R(72, 59, 18, 1, 'var(--tq-gris)') +
      R(55, 29, 52, 26, 'var(--tq-tinta)') + P.g('verA', 56, 31, version(0, 'A', 'var(--tq-comal)')) + P.g('verB', 86, 31, version(0, 'B', 'var(--tq-salsa)'));
    c += P.hot('pantalla', 'Tocar la pantalla para ver la prueba', 50, 22, 62, 40, monitor);
    c += P.g('flecha1', 0, 0, P.flecha(81, 16), 'opacity="0"');
    // visitas que se reparten (aparecen al tocar)
    c += P.g('cuentas', 0, 0, T(66, 51, '0', 3.6, 'var(--tq-crema)', 'middle', 'data-id="nA"') + T(96, 51, '0', 3.6, 'var(--tq-crema)', 'middle', 'data-id="nB"') +
      R(80, 34, 2, 2, 'var(--tq-oro)', 'data-id="moneda"'), 'opacity="0" pointer-events="none"');
    // lámpara de escritorio: cono escalonado y charco de luz
    c += R(118, 46, 1, 14, 'var(--tq-gris)') + R(114, 44, 8, 3, 'var(--tq-oro)') + R(116, 59, 6, 1, 'var(--tq-gris)');
    var cono = '';
    for (var k = 0; k < 4; k++) cono += R(115 - 3 * k, 47 + 3 * k, 6 + 6 * k, 3, 'var(--tq-luz)', 'opacity="' + (0.2 - 0.03 * k).toFixed(2) + '"');
    c += P.g('cono', 0, 0, cono + R(100, 60, 30, 1, 'var(--tq-luz)', 'opacity=".35"'), 'pointer-events="none"');
    // la persona que mira la prueba, sentada de perfil (respira y parpadea)
    var pal = { h: 'var(--tq-cafe-oscuro)', p: 'var(--tq-piel)', c: 'var(--tq-anil)', s: 'var(--tq-anil-gris)', n: 'var(--tq-traje)' };
    var cuerpo = P.sprite(['..hhhh..', '.hhhhhh.', '.pphhhh.', '.pphhhh.', '..pphh..', '...pp...', '.cccccc.', 'pccccccs', 'pccccccs',
      '..ccccs.', '..nnnnnn', 'nnnnnnnn', 'nn....nn'], pal, 0, 0, 1);
    c += R(124, 58, 12, 3, 'var(--tq-negro)') + R(133, 44, 3, 16, 'var(--tq-negro)') + R(129, 61, 2, 20, 'var(--tq-negro)') + R(124, 81, 12, 1, 'var(--tq-negro)');
    c += P.g('persona', 124, 45, '<g data-id="torso">' + cuerpo + '</g>' + R(2, 3, 1, 1, 'var(--tq-tinta)', 'data-id="ojo"'));
    c += '<ellipse cx="130" cy="82" rx="9" ry="1.5" fill="var(--tq-sombra)" opacity=".5"/>';
    s += P.capa(1, c);
    // primer plano en los bordes: una planta en gris azulado
    s += P.capa(1.35, R(-12, 66, 14, 26, 'var(--tq-anil-gris)') + R(-18, 54, 6, 14, 'var(--tq-anil-gris)') + R(-8, 50, 5, 18, 'var(--tq-anil-gris)') +
      R(0, 58, 6, 10, 'var(--tq-anil-gris)') + R(-12, 66, 14, 1, 'var(--tq-gris)'));
    return s;
  }

  /* ---------- escena 2: los mismos experimentos, dos cuentas ---------- */
  function tableros() {
    var s = cielo('c56-e2-c', -4, 96, 'var(--tq-sombra)', 'var(--tq-noche)', -10, 180);
    for (var y = 0; y < 90; y += 3) s += R(-10, y, 180, 1, 'var(--tq-tinta)', 'opacity=".35"');
    s += marco(40, 4, 80, 11, 'MISMOS DATOS') + T(80, 12.5, '48,000 EXPERIMENTOS', 4.2, 'var(--tq-crema)');
    function panel(id, x, titulo, etiqueta) {
      return P.hot(id, etiqueta, x - 3, 21, 62, 66,
        marco(x, 24, 56, 62, titulo) + P.rejilla(x + 3, 27, id, { n: id === 'izq' ? 36 : 22, parcial: 0, base: 'var(--tq-vacio)', marca: 'var(--tq-comal)', conMarca: true, semilla: id === 'izq' ? 7 : 11 }) +
        T(x + 28, 82.5, '?', 4.6, 'var(--tq-crema)', 'middle', 'data-id="cuenta-' + id + '"'));
    }
    s += panel('izq', 6, 'ANTES', 'Tocar el tablero de las cuentas de antes') + panel('der', 98, 'NUEVAS', 'Tocar el tablero de las cuentas nuevas');
    s += P.g('vs', 0, 0, R(68, 44, 24, 14, 'var(--tq-salsa)') + R(68, 44, 24, 1, 'var(--tq-salsa-clara)') + R(68, 57, 24, 1, 'var(--tq-sombra)') +
      T(80.5, 54.5, 'VS', 6, 'var(--tq-sombra)') + T(80, 54, 'VS', 6, 'var(--tq-papel)'), 'opacity="0" pointer-events="none"');
    s += P.g('fizq', 0, 0, P.flecha(34, 17), 'opacity="0"') + P.g('fder', 0, 0, P.flecha(126, 17), 'opacity="0"');
    return s;
  }
  function encender(g, id, n, fin) {
    var cs = g.qa('[data-r="' + id + '"]'), cuenta = g.q('cuenta-' + id);
    cs.forEach(function (c, i) { g.espera(g.reducir ? 0 : i * 28, function () { c.style.opacity = 1; }); });
    g.contar(cuenta, 0, n, g.reducir ? 0 : cs.length * 28, function (v) { return Math.round(v) + ' DE 100'; });
    if (fin) g.espera(g.reducir ? 0 : cs.length * 28 + 60, fin);
  }

  window.CASO = {
    id: '5.6',
    transiciones: { 1: 'mosaico', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: '36 CONTRA 22',
    volver: '../../index.html',
    resolver: 'caso.html', mixto: true,
    duracionIntro: '~40 s',
    duracionCaso: '~10 min aquí y ~20 min en Colab',
    medios: 'medios.json',
    herramientasOcultas: 2,
    despues: ['Abres el expediente aquí mismo y apuestas antes de ver el tablero.',
      { t: 'Después sigues en un cuaderno corto de Google Colab, unos 20 minutos.', u: '../../colab.html', n: 'Cómo usar Colab' },
      'Firmas tu decisión antes de saber qué pasó.'],
    fuentes: [
      { t: 'Pekelis, L. (20 ene 2015). The story behind our Stats Engine. Blog de Optimizely', u: 'https://www.optimizely.com/insights/blog/statistics-for-the-internet-age-the-story-behind-optimizelys-new-stats-engine/',
        n: 'El estreno del 21 de enero de 2015 y los 48,000 experimentos recalculados: 36 y 22 de cada 100 con ganador o perdedor.' }
    ],
    escenas: [
      { alt: 'De noche, en una oficina con un ventanal a la ciudad, una persona sentada mira un monitor con dos versiones de la misma página, A y B, que solo cambian el color del botón. Una lámpara ilumina el escritorio.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: oficina,
        montar: function (g) {
          var cono = g.q('cono'), torso = g.q('torso'), ojo = g.q('ojo'), visto = false;
          g.qa('[data-v]').forEach(function (v, i) { if (i % 3) return; g.espera(g.reducir ? 0 : 400 + i * 90, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
          if (!g.reducir) {
            g.cada(110, function () { if (Math.random() < 0.85) return; g.op(cono, Math.random() < 0.5 ? 0.6 : 0.85); g.espera(110, function () { g.op(cono, 1); }); });
            g.cada(1000, function (n) { g.pos(torso, 0, n % 2 ? -1 : 0); });
            (function parpadeo() { g.espera(3000 + Math.round(Math.random() * 2000), function () { ojo.setAttribute('fill', 'var(--tq-piel)'); g.espera(140, function () { ojo.setAttribute('fill', 'var(--tq-tinta)'); parpadeo(); }); }); })();
          }
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.op(g.q('flecha1'), 0); g.op(g.q('cuentas'), 1);
            var nA = g.q('nA'), nB = g.q('nB'), moneda = g.q('moneda'), a = 0, b = 0;
            if (g.reducir) { nA.textContent = '400'; nB.textContent = '400'; }
            else g.cada(70, function (k) {
              if (k > 40) return;
              if (k % 2) { a += 10; nA.textContent = String(a); g.pos(moneda, -14, 0); } else { b += 10; nB.textContent = String(b); g.pos(moneda, 14, 0); }
              if (k === 40) { nA.textContent = '400'; nB.textContent = '400'; g.pos(moneda, 0, 0); }
            });
            g.pop(g.q('verA')); g.espera(g.reducir ? 0 : 200, function () { g.pop(g.q('verB')); });
            g.decir('Una moneda decide: unas visitas ven A y otras ven B.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Enero de 2015. Optimizely estrena una forma nueva de calcular.', al: function (g) { g.portada('2015', 'OPTIMIZELY', function () { g.archivo('titular-stats-engine', { lado: 'centro' }); }); } },
          { t: 'Con ella, las empresas comparan dos versiones de una misma página.', al: function (g) { g.quitarArchivo(); g.camara(40, 16, 96, 2200, g.E.sua); } },
          { t: 'Toca la pantalla para ver cómo se reparten las visitas.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.op(g.q('flecha1'), 1); g.sfx('pop'); } }
        ] },
      { alt: 'Pantalla de arcade: arriba, 48,000 experimentos. Abajo, dos tableros de 100 cuadros, cuentas de antes y cuentas nuevas. Al tocar cada uno se encienden sus cuadros: 36 de 100 en las cuentas de antes y 22 de 100 en las nuevas, con un VS entre los dos.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: tableros,
        montar: function (g) {
          var hechos = {};
          g.enTocar(function (id) {
            if (hechos[id]) return; hechos[id] = true;
            g.op(g.q(id === 'izq' ? 'fizq' : 'fder'), 0);
            encender(g, id, id === 'izq' ? 36 : 22, function () {
              if (hechos.izq && hechos.der) {
                golpe(g, g.q('vs'));
                g.decir('Los mismos experimentos: 36 contra 22 de cada 100.');
                g.listo();
              } else g.decir(id === 'izq' ? 'Cuentas de antes: 36 de cada 100 con ganador o perdedor. Falta el otro tablero.'
                : 'Cuentas nuevas: 22 de cada 100 con ganador o perdedor. Falta el otro tablero.');
            });
          });
        },
        lineas: [
          { t: 'Optimizely recalcula 48,000 experimentos que ya habían terminado.', al: function (g) { g.sfx('revela'); } },
          { t: 'Toca cada tablero: ¿cuántos de cada 100 dieron un veredicto?', al: function (g) { g.op(g.q('fizq'), 1); g.op(g.q('fder'), 1); g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '5.6',
        lineas: ['Cada veredicto era una decisión: qué versión lanzar a todos.', 'Mismos datos, dos cuentas y una diferencia de 14 de cada 100.', 'Si un tablero te dice que ganaste, ¿cómo lo verificas?']
      })
    ]
  };
})();
