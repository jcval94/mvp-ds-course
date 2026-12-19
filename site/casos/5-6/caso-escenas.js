/* Caso 5.6 · ¿Lanzas el botón B? (Optimizely y el problema de espiar las pruebas) — caso MIXTO de «el costo del error»
   (docs/PAGINA_O_COLAB.md, regla 2a; docs/casos-pagina/5-6-optimizely-espiar-pruebas.md). En la página: expediente,
   apuesta, mirar (el tablero del botón, días 1 a 4) y fricción (20 pruebas espejo). Después, una sola estafeta de ida al
   cuaderno corto de Colab, que termina el caso: la simulación de 500 pruebas (donde se nombra la herramienta), el análisis
   del asistente con su error, la firma, la revelación y la transferencia. Por eso esta página no tiene firma ni revelación.
   DATOS: el botón y las pruebas espejo son SIMULADOS (datos.js, copia de casos/data/optimizely-espiar-pruebas/) y se avisa
   en cada sección donde aparecen. Sin víctimas. Las claves de los retos viven solo en la base. */
(function () {
  'use strict';
  var D = window.OptimizelyDatos;
  var NS = 'http://www.w3.org/2000/svg';
  var mil = function (x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var UMBRAL = 95, DIAS = 14;
  /* Enlace del cuaderno de Colab en Drive. Vacío hasta que el autor lo suba: la estafeta dice «Cuaderno en preparación». */
  var CUADERNO_URL = '';

  function svgNuevo(w, h, etiqueta) {
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', etiqueta); svg.style.width = '100%'; svg.style.maxWidth = '560px'; return svg;
  }

  /* ---------- la confianza del botón, día por día (SVG 320 x 190). Muestra los días ya cerrados. ---------- */
  function grafica(dias) {
    var W = 320, H = 190, x0 = 40, x1 = 306, y0 = 18, y1 = 156;
    var X = function (d) { return Math.round(x0 + (d - 1) / (DIAS - 1) * (x1 - x0)); }, Y = function (c) { return Math.round(y1 - c / 100 * (y1 - y0)); };
    var s = '<rect x="' + x0 + '" y="' + Y(100) + '" width="' + (x1 - x0) + '" height="' + (Y(UMBRAL) - Y(100)) + '" fill="var(--tq-salsa)" opacity=".25"/>';
    s += '<line x1="' + x0 + '" y1="' + Y(UMBRAL) + '" x2="' + x1 + '" y2="' + Y(UMBRAL) + '" stroke="var(--tq-salsa)" stroke-width="1.5" stroke-dasharray="5 3"/>';
    s += '<text x="' + (x0 - 6) + '" y="' + (Y(UMBRAL) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-salsa)">95</text>';
    [0, 25, 50, 75].forEach(function (c) {
      s += '<line x1="' + x0 + '" y1="' + Y(c) + '" x2="' + x1 + '" y2="' + Y(c) + '" stroke="var(--vacio)" stroke-width="1"/>' +
        '<text x="' + (x0 - 6) + '" y="' + (Y(c) + 4) + '" font-size="11" text-anchor="end" fill="var(--tinta-suave)">' + c + '</text>';
    });
    for (var d = 1; d <= DIAS; d++) if (d === 1 || d % 2 === 0) s += '<text x="' + X(d) + '" y="' + (y1 + 16) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">' + d + '</text>';
    s += '<text x="' + ((x0 + x1) / 2) + '" y="' + (H - 4) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">día de la prueba (plan: 14 días)</text>';
    var pts = D.boton.slice(0, dias).map(function (f) { return X(f.dia) + ',' + Y(f.confianza); });
    if (pts.length > 1) s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="var(--tq-anil)" stroke-width="2.5"/>';
    D.boton.slice(0, dias).forEach(function (f) {
      s += '<rect x="' + (X(f.dia) - 3) + '" y="' + (Y(f.confianza) - 3) + '" width="6" height="6" fill="' + (f.confianza >= UMBRAL ? 'var(--tq-salsa)' : 'var(--tq-anil)') + '"/>';
    });
    if (dias) { var u = D.boton[dias - 1]; s += '<text x="' + Math.min(X(u.dia) + 8, x1 - 30) + '" y="' + (Y(u.confianza) + (u.confianza > 85 ? 16 : -8)) + '" font-size="11" fill="var(--tinta)">' + ctxFmt(u.confianza) + '</text>'; }
    var svg = svgNuevo(W, H, 'Confianza del tablero del botón, de 0 a 100, en los días cerrados hasta ahora (' + dias + ' de 14), con la línea de 95 marcada. Las cifras están en la tabla.');
    svg.innerHTML = s; return svg;
  }
  function ctxFmt(n) { return Number(n).toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }

  /* ---------- las 20 pruebas espejo (SVG 320 x 318): 4 columnas de 5. vista = 'cada' (cada día) o 'final' (solo el 14) ---------- */
  function espejo(vista) {
    var W = 320, cw = 77, ch = 60, gx = 4, gy = 3, s = '';
    D.espejo.forEach(function (serie, i) {
      var c = i % 4, r = Math.floor(i / 4), ox = c * (cw + gx), oy = r * (ch + gy);
      var px0 = ox + 6, px1 = ox + cw - 6, py0 = oy + 20, py1 = oy + ch - 6;
      var X = function (d) { return Math.round(px0 + (d - 1) / (DIAS - 1) * (px1 - px0)); }, Y = function (v) { return Math.round(py1 - v / 100 * (py1 - py0)); };
      s += '<rect x="' + ox + '" y="' + oy + '" width="' + cw + '" height="' + ch + '" fill="var(--tq-papel)" stroke="var(--tq-papel-sombra)" stroke-width="1.5"/>';
      s += '<text x="' + (ox + 5) + '" y="' + (oy + 13) + '" font-size="11" fill="var(--tq-tinta)">#' + (i + 1) + '</text>';
      s += '<rect x="' + px0 + '" y="' + Y(100) + '" width="' + (px1 - px0) + '" height="' + Math.max(2, Y(UMBRAL) - Y(100)) + '" fill="var(--tq-salsa)" opacity=".3"/>';
      s += '<line x1="' + px0 + '" y1="' + Y(UMBRAL) + '" x2="' + px1 + '" y2="' + Y(UMBRAL) + '" stroke="var(--tq-salsa)" stroke-width="1" stroke-dasharray="3 2"/>';
      if (vista === 'cada') {
        s += '<polyline points="' + serie.map(function (v, d) { return X(d + 1) + ',' + Y(v); }).join(' ') + '" fill="none" stroke="var(--tq-anil)" stroke-width="1.5"/>';
        serie.forEach(function (v, d) { if (v >= UMBRAL) s += '<rect x="' + (X(d + 1) - 2) + '" y="' + (Y(v) - 2) + '" width="4" height="4" fill="var(--tq-salsa)"/>'; });
      } else {
        var v = serie[DIAS - 1];
        s += '<line x1="' + px0 + '" y1="' + py1 + '" x2="' + px1 + '" y2="' + py1 + '" stroke="var(--tq-papel-sombra)" stroke-width="1"/>';
        s += '<rect x="' + (X(DIAS) - 3) + '" y="' + (Y(v) - 3) + '" width="6" height="6" fill="' + (v >= UMBRAL ? 'var(--tq-salsa)' : 'var(--tq-anil)') + '"/>';
      }
    });
    var svg = svgNuevo(W, 5 * ch + 4 * gy, vista === 'cada'
      ? 'Veinte pruebas espejo, cada una con su confianza día por día durante 14 días y la franja de 95 a 100 sombreada; los días que llegan a la franja van en rojo. Las cifras están en la tabla de abajo.'
      : 'Veinte pruebas espejo, cada una con solo su confianza del día 14 y la franja de 95 a 100 sombreada. Las cifras están en la tabla de abajo.');
    svg.innerHTML = s; return svg;
  }

  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var REGLA = 'Regla del equipo: mirar el tablero cada mañana y detener la prueba el primer día que marque 95 de confianza o más.';

  window.CASO_PAGINA = {
    id: '5.6', version: 'pagina-1.0', titulo: '¿LANZAS EL BOTON B?', intro: './', minutos: 10, niveles: 9,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx, cuerpo) {
        ctx.p('Es 2014. Trabajas en el equipo de datos de una tienda en línea. El equipo de producto quiere cambiar el texto del botón de compra y decidirlo con una prueba. Llegó el expediente.');
        ctx.desplegable('¿Qué es una prueba A/B?', [
          'Prueba A/B: a cada visita se le muestra al azar una de dos versiones de la página, A o B, y se compara cuál logra más compras.',
          'Conversión: una visita que termina en compra. La tasa de conversión es compras entre visitas.']);
        ctx.expediente([['EL PLAN', 'Botón «Comprar» (A) contra «Lo quiero» (B). 14 días, unas 800 visitas al día; una moneda decide quién ve cuál.'],
          ['EL TABLERO', 'Cada mañana suma visitas y compras desde el inicio y muestra una «confianza» de 0 a 100.'],
          ['EL CAJON DE PRUEBAS ESPEJO', 'Pruebas que el equipo corrió el mes pasado para probar el tablero. Cerrado.'],
          ['EL ASISTENTE', 'Su análisis del botón llega en el cuaderno, después de la estafeta.', true]]);
        ctx.aviso('<b>Datos simulados.</b> El botón y las pruebas espejo de este caso son simulaciones: no son datos de Optimizely ni de ninguna tienda. La receta exacta se abre en el cuaderno, al final del caso. Lo que contó la intro (Optimizely, 2015) sí es real y lleva su fuente.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var f = ctx.el('div', 'pieza'); f.appendChild(ctx.el('b', null, 'LA REGLA DEL EQUIPO')); f.appendChild(ctx.el('p', null, REGLA));
        cuerpo.appendChild(f);
        ctx.p('Imagina 100 pruebas en las que B es una copia exacta de A: no hay nada que ganar. Con la regla del equipo y 14 días de plan, ¿en cuántas de esas 100 el tablero terminaría declarando un ganador?');
        ctx.apuesta(['Menos de 5 de cada 100', 'Unas 5 de cada 100', 'Entre 10 y 40 de cada 100', 'Más de 40 de cada 100', 'No sé: necesito ver pruebas así']);
      } },

      { id: 'tablero', titulo: 'EL TABLERO', render: function (ctx, cuerpo) {
        ctx.aviso('<b>Prueba simulada.</b> Estos conteos salen de una simulación, no de una tienda real.');
        ctx.p('Cierra el tablero día por día. Cada día suma las visitas y las compras desde que empezó la prueba.');
        var dias = ctx.controles('dia').length, graf = ctx.el('div'), tabla = ctx.el('div'), bot = ctx.el('div', 'acciones'), dice = ctx.el('div');
        var r1 = ctx.el('div'), r2 = ctx.el('div');
        cuerpo.appendChild(graf); cuerpo.appendChild(bot); cuerpo.appendChild(tabla); cuerpo.appendChild(dice); cuerpo.appendChild(r1); cuerpo.appendChild(r2);
        function pintar() {
          graf.innerHTML = ''; graf.appendChild(grafica(dias));
          tabla.innerHTML = '';
          if (dias) tabla.appendChild(ctx.tabla(['Día', 'Visitas A', 'Compras A', 'Visitas B', 'Compras B', 'Confianza'], D.boton.slice(0, dias).map(function (f) {
            return [String(f.dia), mil(f.visitas_a), mil(f.conversiones_a), mil(f.visitas_b), mil(f.conversiones_b), ctxFmt(f.confianza)];
          }), { caja: 'Tablero del botón, acumulado por día' }));
          bot.innerHTML = '';
          if (dias < D.boton.length) {
            var b = ctx.boton('CERRAR EL DIA ' + (dias + 1), function () {
              dias++; ctx.registrar('dia', { d: dias }); pintar();
              var f = D.boton[dias - 1];
              ctx.anunciar('Día ' + dias + ': confianza ' + ctxFmt(f.confianza) + '. Compras: A ' + f.conversiones_a + ' de ' + mil(f.visitas_a) + ', B ' + f.conversiones_b + ' de ' + mil(f.visitas_b) + '.');
            }, 'sec', bot);
            b.disabled = false;
          } else hoy();
        }
        function hoy() {
          if (dice.childNodes.length) return;
          ctx.sello('EL TABLERO: B GANA', 'Hoy es el día 4. B va adelante y la confianza llega a ' + ctxFmt(D.boton[3].confianza) + '. Producto quiere lanzar B hoy y apagar la prueba.', 'comal', dice);
          ctx.reto({ id: 'reto_tasa_b', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', dentro: r1,
            pregunta: '¿Qué porcentaje de las visitas que vieron B terminó en compra, sumando los días 1 a 4?',
            etiqueta: 'Tu respuesta (en %, con un decimal)',
            pista: 'Usa la fila del día 4: compras de B entre visitas de B, y el resultado por 100.',
            alResponder: paso2, alSaltar: paso2 });
          ctx.calculadora(r1);
        }
        function paso2() {
          if (r2.childNodes.length) return;
          ctx.reto({ id: 'reto_que_dice_95', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion', dentro: r2,
            pregunta: 'El tablero marca ' + ctxFmt(D.boton[3].confianza) + ' de confianza el día 4. ¿Qué quiere decir ese número?',
            opciones: ['Si A y B fueran iguales, una brecha así saldría menos de 5 veces en 100',
              'Hay 95 de cada 100 probabilidades de que B venda más que A siempre',
              'Con B se vende un 95.5 % más que con A en estos primeros cuatro días',
              'De cada 100 visitas que vieron B, 95 terminaron comprando algo'],
            pista: 'Compara cada opción con la tabla: ¿cuántas visitas de B compraron? ¿B vende casi el doble que A?',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        pintar();
        if (hecho(ctx, 'reto_tasa_b')) paso2();
        if (hecho(ctx, 'reto_que_dice_95')) ctx.listo();
      } },

      { id: 'espejo', titulo: 'LAS PRUEBAS ESPEJO', render: function (ctx, cuerpo) {
        ctx.p('Abres el cajón. El mes pasado, para probar el tablero, el equipo corrió <b>20 pruebas espejo</b>: B era una copia exacta de A, mismo botón y misma página. Mismo plan: 14 días, unas 800 visitas al día.');
        ctx.aviso('<b>Pruebas simuladas.</b> Las 20 pruebas espejo salen de la misma simulación que el botón.');
        ctx.p('Cada cuadro es una prueba: su confianza de cada día. La franja roja de arriba va de 95 a 100. Cambia la vista para comparar dos formas de mirar.', 'nota');
        var vista = (ctx.controles('vista').map(function (x) { return x.v; }).pop()) || 'cada';
        if (!ctx.datos.vista) ctx.datos.vista = vista;
        var graf = ctx.el('div');
        ctx.opciones({ lista: [['cada', 'MIRAR CADA DIA'], ['final', 'MIRAR SOLO EL DIA 14']], clave: 'vista', clase: 'zonas', etiqueta: 'Cómo mirar las pruebas espejo',
          alCambiar: function (v) { if (!v[0]) return; ctx.registrar('vista', { v: v[0] }); graf.innerHTML = ''; graf.appendChild(espejo(v[0])); ctx.anunciar(v[0] === 'cada' ? 'Vista: cada día.' : 'Vista: solo el día 14.'); } });
        cuerpo.appendChild(graf); graf.appendChild(espejo(ctx.datos.vista || 'cada'));
        var det = document.createElement('details'); det.className = 'mas'; det.appendChild(ctx.el('summary', null, 'Ver las cifras de las 20 pruebas'));
        var cab = ['Prueba']; for (var d = 1; d <= DIAS; d++) cab.push('Día ' + d);
        det.appendChild(ctx.tabla(cab, D.espejo.map(function (serie, i) { return ['#' + (i + 1)].concat(serie.map(ctxFmt)); }), { caja: 'Confianza de cada día de las 20 pruebas espejo' }));
        cuerpo.appendChild(det);
        var r1 = ctx.el('div'), r2 = ctx.el('div'), fr = ctx.el('div');
        cuerpo.appendChild(r1); cuerpo.appendChild(r2); cuerpo.appendChild(fr);
        ctx.reto({ id: 'reto_aa_cada_dia', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', dentro: r1,
          pregunta: 'Con la regla del equipo (mirar cada mañana y detenerse el primer día que marque 95 o más), ¿en cuántas de las 20 pruebas espejo el tablero habría declarado un ganador?',
          etiqueta: 'Tu respuesta (cuántas pruebas, de 20)',
          pista: 'Vista «cada día»: cuenta las pruebas que tocan la franja roja al menos un día, aunque después bajen.',
          alResponder: paso2, alSaltar: paso2 });
        function paso2() {
          if (r2.childNodes.length) return;
          ctx.reto({ id: 'reto_aa_dia_14', titulo: '★ RETO 4', dificultad: 1, tipo: 'numero', dentro: r2,
            pregunta: 'Ahora mira las mismas 20 pruebas, pero solo el día 14, como si nadie hubiera abierto el tablero antes. ¿En cuántas el tablero declara un ganador?',
            etiqueta: 'Tu respuesta (cuántas pruebas, de 20)',
            pista: 'Vista «solo el día 14»: cuenta los cuadros rojos.',
            alResponder: friccion, alSaltar: friccion });
        }
        function friccion() {
          if (fr.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'ALGO NO CUADRA'));
          t.appendChild(ctx.el('p', null, 'En las 20 pruebas no había nada que ganar, y aun así el tablero cantó victoria. Compara tus dos cuentas con tu apuesta: ' +
            (ctx.S.hip ? '«' + ctx.S.hip.toLowerCase() + '».' : 'todavía no la anotas.')));
          t.appendChild(ctx.el('p', null, 'Y tu botón marcó ' + ctxFmt(D.boton[3].confianza) + ' el día 4. ¿Es un ganador de verdad o se parece a estas pruebas?'));
          t.appendChild(ctx.el('p', null, 'Con 20 pruebas no alcanza para saber si fue mala suerte o si es la regla. Hay que repetir cientos de pruebas espejo y cambiar cada cuánto se mira. Eso ya no se hace a mano: se hace con código.'));
          fr.appendChild(t);
          estafeta(fr);
          ctx.desplegable('Glosario', [
            'Prueba A/B: a cada visita le toca al azar una de dos versiones; se compara cuál logra más compras.',
            'Tasa de conversión: compras entre visitas. Por ejemplo, 50 compras en 1,000 visitas son 5 %.',
            'Confianza del tablero: un número de 0 a 100. Con 95, si A y B fueran iguales, una diferencia así o mayor saldría menos de 5 veces en 100 al revisar los datos.',
            'Prueba espejo: una prueba en la que B es una copia exacta de A. Sirve para ver qué hace el tablero cuando no hay nada que encontrar.',
            'Regla de parada: cuándo decides terminar una prueba. La del equipo es detenerse el primer día que el tablero marque 95.'], fr);
          ctx.listo();
        }
        function estafeta(dentro) {
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'EL CASO SIGUE EN COLAB'));
          t.appendChild(ctx.el('p', null, 'Tu apuesta y tus retos ya quedaron en tu avance; el cuaderno no te los vuelve a pedir. Ahí repites 500 pruebas espejo con código, cambias cada cuánto miras, revisas el análisis del asistente sobre tu botón, firmas tu decisión y ves qué pasó. Unos 20 minutos.'));
          var f = ctx.el('div', 'acciones'); t.appendChild(f);
          if (CUADERNO_URL) {
            var a = ctx.el('a', 'btn', 'ABRIR EL CUADERNO EN COLAB'); a.href = CUADERNO_URL; a.target = '_blank'; a.rel = 'noopener';
            a.addEventListener('click', function () { ctx.registrar('estafeta', { a: 'colab' }); });
            f.appendChild(a);
          } else t.appendChild(ctx.el('p', 'nota', 'Cuaderno en preparación: tu profesor te avisa cuándo se abre.'));
          var g = ctx.el('p', 'nota'); g.innerHTML = '¿Primera vez en Colab? <a href="../../colab.html" target="_blank" rel="noopener">Cómo usar Colab</a>: guarda tu copia, pon tus secretos y ejecuta la primera celda.';
          t.appendChild(g); dentro.appendChild(t);
        }
        if (hecho(ctx, 'reto_aa_cada_dia')) paso2();
        if (hecho(ctx, 'reto_aa_dia_14')) friccion();
      } }
    ]
  };
})();
