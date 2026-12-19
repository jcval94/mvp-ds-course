/* Caso 8.6 (id del temario: 8.6, clase 15) · ¿Qué predice la bolsa? Probar series una por una hasta encontrar una que
   «prediga» el S&P 500 y verla con años nuevos — se resuelve en la página (diseño en docs/casos-pagina/, carpeta 8-6).
   Caso de «el costo del error», formato corto (~25 min). Hábito: ¿funciona fuera de mis datos? Sin víctimas.
   DATOS (datos.js): el S&P 500 de diciembre (Shiller, vía DataHub) y ocho series anuales reales con licencia abierta
   (Banco Mundial, NOAA, NASA, EPA), de 1983 a 2003. Nada simulado. Las líneas se ajustan aquí, con mínimos cuadrados, solo
   con 1983 a 1993; harness/tests/test_caso_pagina.py comprueba que den las cifras de cifras.csv. Las claves de los retos
   viven solo en la base.
   Regla: la herramienta se nombra en «Lo que vino después», después de su reto. */
(function () {
  'use strict';
  var M = window.MantequillaBolsa, CIF = M.cifras;
  function v(id) { return CIF[id].valor; }
  var ANIOS = M.anios, SP = M.series.sp500_dic;
  var BUSQ = ANIOS.filter(function (a) { return a <= 1993; }), DESP = ANIOS.filter(function (a) { return a > 1993; });
  var SERIES = [
    { id: 'pob_bgd', nombre: 'Población de Bangladesh', unidad: 'millones de personas' },
    { id: 'pib_bgd', nombre: 'PIB de Bangladesh', unidad: 'miles de millones de dólares' },
    { id: 'pob_mex', nombre: 'Población de México', unidad: 'millones de personas' },
    { id: 'pob_usa', nombre: 'Población de EE. UU.', unidad: 'millones de personas' },
    { id: 'co2', nombre: 'CO₂ en Mauna Loa', unidad: 'partes por millón' },
    { id: 'temp', nombre: 'Temperatura del planeta', unidad: '°C sobre el promedio 1951–1980' },
    { id: 'oro', nombre: 'Precio del oro', unidad: 'dólares por onza' },
    { id: 'mar', nombre: 'Nivel del mar', unidad: 'mm sobre 1880' }];
  var CALENDARIO = { id: 'calendario', nombre: 'El calendario (solo el año)', unidad: 'el año' };
  function porId(id) { return id === 'calendario' ? CALENDARIO : SERIES.filter(function (s) { return s.id === id; })[0]; }
  function valores(id) { return id === 'calendario' ? ANIOS.slice() : M.series[id]; }
  function i(anio) { return ANIOS.indexOf(anio); }
  function entero(x) { return Math.round(x).toLocaleString('en-US'); }
  function uno(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  /* Rótulo de botón en letra pixel: mayúsculas sin acentos. */
  function px(t) { return t.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('₂', '2'); }

  /* La línea de una serie: mínimos cuadrados del S&P 500 contra la serie, solo con 1983 a 1993. */
  var LINEAS = {};
  function linea(id) {
    if (LINEAS[id]) return LINEAS[id];
    var x = valores(id), n = BUSQ.length, mx = 0, my = 0, sxx = 0, sxy = 0;
    BUSQ.forEach(function (a) { mx += x[i(a)] / n; my += SP[i(a)] / n; });
    BUSQ.forEach(function (a) { var dx = x[i(a)] - mx; sxx += dx * dx; sxy += dx * (SP[i(a)] - my); });
    var b = sxy / sxx, c = my - b * mx;
    return (LINEAS[id] = ANIOS.map(function (a) { return c + b * x[i(a)]; }));
  }
  function ingenua() { return ANIOS.map(function (a, k) { return k ? SP[k - 1] : null; }); }
  /* Error promedio: promedio de |predicción − real| ÷ real, en porcentaje. */
  function error(pred, anios) {
    var ys = anios.filter(function (a) { return pred[i(a)] != null; });
    return 100 * ys.reduce(function (s, a) { return s + Math.abs(pred[i(a)] - SP[i(a)]) / SP[i(a)]; }, 0) / ys.length;
  }

  /* Una gráfica, una escala: puntos del S&P 500 de 0 a o.max, años de 1983 a o.hasta.
     o = { hasta, max, linea: id|null, ingenua: bool } */
  function grafica(o) {
    var ns = 'http://www.w3.org/2000/svg', W = 320, H = 200, x0 = 40, x1 = 312, y0 = 168, y1 = 14;
    var X = function (a) { return x0 + (a - 1983) / (o.hasta - 1983) * (x1 - x0); };
    var Y = function (p) { return y0 - Math.max(0, Math.min(o.max, p)) / o.max * (y0 - y1); };
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    var s = '', anios = ANIOS.filter(function (a) { return a <= o.hasta; });
    var desc = 'El S&P 500 en diciembre de cada año, de 1983 a ' + o.hasta + ', en una escala de 0 a ' + entero(o.max) + ' puntos.';
    if (o.hasta > 1993) {
      s += '<rect x="' + X(1993.5).toFixed(1) + '" y="' + y1 + '" width="' + (x1 - X(1993.5) + 4).toFixed(1) + '" height="' + (y0 - y1) + '" fill="var(--vacio)" opacity=".45"/>' +
        '<text x="' + (X(1993.5) + 4).toFixed(1) + '" y="' + (y1 + 12) + '" font-size="11" fill="var(--tinta-suave)">años nuevos</text>';
      desc += ' La zona sombreada, de 1994 a 2003, son años que la búsqueda no vio.';
    }
    var paso = o.max / 3;
    [0, 1, 2, 3].forEach(function (k) {
      var p = k * paso;
      s += '<line x1="' + x0 + '" y1="' + Y(p).toFixed(1) + '" x2="' + x1 + '" y2="' + Y(p).toFixed(1) + '" stroke="var(--vacio)" stroke-width="0.6"/>' +
        '<text x="' + (x0 - 4) + '" y="' + (Y(p) + 4).toFixed(1) + '" font-size="11" text-anchor="end" fill="var(--tinta-suave)">' + entero(p) + '</text>';
    });
    (o.hasta > 1993 ? [1983, 1988, 1993, 1998, 2003] : [1983, 1988, 1993]).forEach(function (a) {
      s += '<text x="' + X(a).toFixed(1) + '" y="' + (H - 14) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">' + a + '</text>';
    });
    function poli(vals, color, ancho, punteo) {
      var pts = anios.filter(function (a) { return vals[i(a)] != null; }).map(function (a) { return X(a).toFixed(1) + ',' + Y(vals[i(a)]).toFixed(1); }).join(' ');
      return '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="' + ancho + '"' + (punteo ? ' stroke-dasharray="4 3"' : '') + '/>';
    }
    if (o.ingenua) { s += poli(ingenua(), 'var(--tq-salsa-clara)', 2, true); desc += ' La línea punteada roja repite el valor del año anterior.'; }
    if (o.linea) {
      var lin = linea(o.linea);
      s += poli(lin, 'var(--tq-anil)', 2.5, false);
      desc += ' La línea azul sale de ' + porId(o.linea).nombre + ', ajustada con 1983 a 1993.';
    }
    s += poli(SP, 'var(--tq-comal)', 2.5, false);
    anios.forEach(function (a) { s += '<rect x="' + (X(a) - 2).toFixed(1) + '" y="' + (Y(SP[i(a)]) - 2).toFixed(1) + '" width="4" height="4" fill="var(--tq-comal)"/>'; });
    s += '<rect x="' + x0 + '" y="' + (H - 8) + '" width="10" height="4" fill="var(--tq-comal)"/><text x="' + (x0 + 14) + '" y="' + (H - 3) + '" font-size="11" fill="var(--tinta)">la bolsa</text>';
    if (o.linea) s += '<rect x="' + (x0 + 84) + '" y="' + (H - 8) + '" width="10" height="4" fill="var(--tq-anil)"/><text x="' + (x0 + 98) + '" y="' + (H - 3) + '" font-size="11" fill="var(--tinta)">la línea</text>';
    if (o.ingenua) s += '<rect x="' + (x0 + 168) + '" y="' + (H - 8) + '" width="10" height="4" fill="var(--tq-salsa-clara)"/><text x="' + (x0 + 182) + '" y="' + (H - 3) + '" font-size="11" fill="var(--tinta)">año anterior</text>';
    svg.setAttribute('aria-label', desc + ' Las cifras están en la tabla.');
    svg.style.width = '100%'; svg.style.maxWidth = '620px';
    svg.innerHTML = s; return svg;
  }
  function pieBolsa(ctx, dentro) {
    var n = ctx.el('div', 'pieza'); n.appendChild(ctx.el('b', null, 'LA BOLSA'));
    n.appendChild(ctx.el('p', null, 'El S&P 500 reúne 500 empresas grandes de EE. UU. En diciembre de 1983 valía unos ' + entero(SP[0]) + ' puntos; en diciembre de 1993, unos ' + entero(SP[i(1993)]) + '.'));
    n.appendChild(ctx.el('p', null, 'Tu búsqueda usa solo esos once años, de 1983 a 1993.'));
    dentro.appendChild(n);
  }

  window.CASO_PAGINA = {
    id: '8.6', version: 'pagina-1.0', titulo: '¿QUE PREDICE LA BOLSA?', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx, cuerpo) {
        ctx.p('Trabajas en el área de análisis de un fondo de inversión. Tu jefa leyó la historia de la mantequilla de Bangladesh y te pide repetir la búsqueda con datos que hoy son públicos: once años de la bolsa y un estante de series que no tienen nada que ver con ella. Llegó el expediente.');
        ctx.expediente([['LA BOLSA', 'El S&P 500 en diciembre de cada año, de 1983 a 1993.'], ['EL ESTANTE', 'Ocho series anuales reales: poblaciones, dinero, clima y océano.'],
          ['UN SOBRE CERRADO', 'Lo que pasó con la bolsa de 1994 a 2003. Todavía no lo abres.'], ['EL INFORME DEL ASISTENTE', 'Una regla para invertir. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Cifras reales.</b> La bolsa es el promedio de los cierres diarios de diciembre (datos de Robert Shiller). Las ocho series son del Banco Mundial, la NOAA, la NASA y la EPA. La producción de mantequilla de Bangladesh no está en el estante: su serie no se pudo descargar para este caso. El asistente y su informe son parte del ejercicio.');
        ctx.desplegable('¿Qué es el S&P 500?', ['S&P 500: un índice que sigue el precio de las acciones de 500 empresas grandes de EE. UU. Cuando sube, en general las acciones de esas empresas valen más.']);
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        pieBolsa(ctx, cuerpo);
        ctx.p('<b>Si encuentras una serie que siguió a la bolsa casi sin error durante once años, ¿cuánto le crees para los años siguientes?</b> Todavía no pruebas ninguna.');
        ctx.apuesta(['Mucho: once años sin fallar no son casualidad', 'Algo: servirá unos años y luego habrá que ajustarla',
          'Poco: depende de cuántas series probé para hallarla', 'No sé: necesito ver cómo le va en años que no vio']);
      } },

      { id: 'busqueda', titulo: 'LA BUSQUEDA', render: function (ctx, cuerpo) {
        ctx.p('Prueba las series una por una. Con cada serie, la página traza la recta que mejor la convierte en puntos de la bolsa en 1983 a 1993 y calcula su <b>error promedio</b>: en promedio, por cuánto se equivoca la línea cada año, como porcentaje del valor real.');
        var probadas = {}; ctx.controles('serie').forEach(function (c) { probadas[c.serie] = true; });
        var actual = null;
        var graf = ctx.el('div'), acc = ctx.el('div', 'acciones'), resumen = ctx.el('div', 'tarjeta'), tablaCaja = ctx.el('div'), detalle = ctx.el('div');
        var r1 = ctx.el('div'), r2 = ctx.el('div');
        resumen.setAttribute('role', 'status');
        acc.setAttribute('role', 'group'); acc.setAttribute('aria-label', 'Probar cada serie contra la bolsa');
        [graf, acc, resumen, tablaCaja, detalle, r1, r2].forEach(function (x) { cuerpo.appendChild(x); });
        function pintar() {
          graf.innerHTML = ''; graf.appendChild(grafica({ hasta: 1993, max: 600, linea: actual }));
          var hechas = SERIES.filter(function (s) { return probadas[s.id]; });
          resumen.innerHTML = '';
          resumen.appendChild(ctx.el('h3', null, 'TU ESTANTE'));
          resumen.appendChild(ctx.el('p', null, 'Series probadas: ' + hechas.length + ' de ' + SERIES.length + '.'));
          tablaCaja.innerHTML = '';
          var filas = SERIES.concat(probadas.calendario ? [CALENDARIO] : []).filter(function (s) { return probadas[s.id]; })
            .map(function (s) { return [s.nombre, uno(error(linea(s.id), BUSQ)) + ' %']; });
          if (filas.length) tablaCaja.appendChild(ctx.tabla(['Serie', 'Error promedio, 1983 a 1993'], filas, { caja: 'Lo que se equivoca cada serie' }));
          detalle.innerHTML = '';
          if (actual) {
            var s = porId(actual), x = valores(actual), lin = linea(actual);
            var cal = actual === 'calendario';
            detalle.appendChild(ctx.tabla(['Año'].concat(cal ? [] : [s.nombre + ' (' + s.unidad + ')'], ['Bolsa', 'La línea']), BUSQ.map(function (a) {
              return [String(a)].concat(cal ? [] : [String(x[i(a)])], [entero(SP[i(a)]), entero(lin[i(a)])]);
            }), { caja: 'La serie, la bolsa y la línea, año por año' }));
          }
        }
        SERIES.forEach(function (s) {
          ctx.boton('PROBAR: ' + px(s.nombre), function () {
            actual = s.id; probadas[s.id] = true; ctx.registrar('serie', { serie: s.id }); pintar(); reto1();
            ctx.anunciar(s.nombre + ': error promedio de ' + uno(error(linea(s.id), BUSQ)) + ' % en 1983 a 1993.');
          }, 'sec', acc);
        });
        function reto1() {
          if (!SERIES.every(function (s) { return probadas[s.id]; }) || r1.childNodes.length) return;
          r1.appendChild(ctx.el('p', null, 'Ya probaste las ocho. Mira la tabla y cuenta tú.'));
          ctx.reto({ id: 'reto_menos_de_diez', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', dentro: r1,
            pregunta: '¿Cuántas de las ocho series se equivocan, en promedio, menos de 10 % en 1983 a 1993?',
            etiqueta: 'Tu respuesta (un número entero)',
            pista: 'Recorre la columna del error promedio y cuenta las filas con menos de 10 %.',
            alResponder: paso2, alSaltar: paso2 });
        }
        function paso2() {
          if (r2.childNodes.length) return;
          r2.appendChild(ctx.el('p', null, 'Antes de quedarte con la ganadora, prueba una serie más: el calendario. Es solo el año (1983, 1984, 1985…), sin nada de Bangladesh, de clima ni de dinero.'));
          var b = ctx.boton('PROBAR: EL CALENDARIO', function () { calendario(); }, 'sec', r2);
          function calendario() {
            if (b) { b.remove(); b = null; }
            if (!probadas.calendario) { probadas.calendario = true; ctx.registrar('serie', { serie: 'calendario' }); }
            actual = 'calendario'; pintar();
            if (r2.querySelector('.reto')) return;
            r2.appendChild(ctx.el('p', null, 'El calendario se equivoca en promedio ' + uno(error(linea('calendario'), BUSQ)) + ' %. La población de Bangladesh, ' + uno(error(linea('pob_bgd'), BUSQ)) + ' %.'));
            ctx.reto({ id: 'reto_calendario', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion', dentro: r2,
              pregunta: 'Una recta en el tiempo sigue a la bolsa casi igual que la población de Bangladesh. ¿Qué te dice eso de las series que encajaron?',
              opciones: ['Que esas series solo comparten que crecen con los años', 'Que Bangladesh y la bolsa crecen por una misma causa',
                'Que el calendario también sirve para invertir en bolsa', 'Que con más series el error bajaría hasta llegar a cero'],
              pista: 'Mira las columnas de la tabla año por año. ¿Qué hacen todas las series que encajaron?',
              alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
          }
          if (probadas.calendario) calendario();
        }
        pintar(); reto1();
        if (ctx.S.retos.reto_menos_de_diez || (ctx.S.datos._luego || {}).reto_menos_de_diez) paso2();
        if (ctx.S.retos.reto_calendario || (ctx.S.datos._luego || {}).reto_calendario) ctx.listo();
      } },

      { id: 'despues', titulo: 'LO QUE VINO DESPUES', render: function (ctx, cuerpo) {
        ctx.p('Abre el sobre: la bolsa de 1994 a 2003, diez años que tu búsqueda no vio. Las líneas no se vuelven a ajustar: cada una se queda como la dejaron 1983 a 1993 y solo sigue a su serie.');
        ctx.p('Empieza por la serie que menos se equivocó en tu búsqueda: la población de EE. UU. Luego lleva las que quieras.', 'nota');
        var llevadas = {}; ctx.controles('despues').forEach(function (c) { llevadas[c.serie] = true; });
        var actual = null, base = !!llevadas.ingenua;
        var graf = ctx.el('div'), acc = ctx.el('div', 'acciones'), tablaCaja = ctx.el('div'), detalle = ctx.el('div');
        var rr = ctx.el('div'), rb = ctx.el('div'), nom = ctx.el('div');
        acc.setAttribute('role', 'group'); acc.setAttribute('aria-label', 'Llevar cada serie a los años nuevos');
        [graf, acc, tablaCaja, detalle, rr, rb, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function pintar() {
          graf.innerHTML = ''; graf.appendChild(grafica({ hasta: 2003, max: 1500, linea: actual, ingenua: base }));
          tablaCaja.innerHTML = '';
          var filas = SERIES.filter(function (s) { return llevadas[s.id]; }).map(function (s) {
            return [s.nombre, uno(error(linea(s.id), BUSQ)) + ' %', uno(error(linea(s.id), DESP)) + ' %'];
          });
          if (base) filas.push(['Igual que el año anterior', uno(v('error_busqueda_ingenua')) + ' %', uno(error(ingenua(), DESP)) + ' %']);
          if (filas.length) tablaCaja.appendChild(ctx.tabla(['Serie', 'Error 1983 a 1993', 'Error 1994 a 2003'], filas, { caja: 'Error de cada línea antes y después' }));
          if (base) tablaCaja.appendChild(ctx.el('p', 'nota', 'La regla del año anterior se mide desde 1984: 1983 no tiene año anterior en la tabla.'));
          detalle.innerHTML = '';
          if (actual) {
            var lin = linea(actual);
            detalle.appendChild(ctx.tabla(['Año', 'Bolsa', 'La línea de ' + porId(actual).nombre], DESP.map(function (a) {
              return [String(a), entero(SP[i(a)]), entero(lin[i(a)])];
            }), { caja: 'La bolsa y la línea en los años nuevos' }));
          }
        }
        SERIES.forEach(function (s) {
          ctx.boton('LLEVAR A 1994-2003: ' + px(s.nombre), function () {
            actual = s.id; llevadas[s.id] = true; ctx.registrar('despues', { serie: s.id }); pintar(); reto();
            ctx.anunciar(s.nombre + ': error promedio de ' + uno(error(linea(s.id), DESP)) + ' % en 1994 a 2003.');
          }, 'sec', acc);
        });
        function reto() {
          if (!llevadas.pob_usa || rr.childNodes.length) return;
          rr.appendChild(ctx.el('p', null, 'Mira 1999 en la tabla de la población de EE. UU. Haz la cuenta tú, con la calculadora.'));
          ctx.calculadora(rr);
          ctx.reto({ id: 'reto_falla_1999', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', dentro: rr,
            pregunta: 'En diciembre de 1999 la bolsa valía ' + entero(SP[i(1999)]) + ' puntos y la línea de la población de EE. UU. dijo ' + entero(v('pred_1999_pob_usa')) + '. ¿Qué porcentaje del valor real fue el error de ese año? Escribe los números sin comas.',
            etiqueta: 'Tu respuesta (por ciento, con un decimal)',
            pista: 'Resta lo que dijo la línea a lo que valía la bolsa, divide entre lo que valía la bolsa y multiplica por 100.',
            alResponder: despues, alSaltar: despues });
        }
        function despues() {
          if (!rb.childNodes.length) {
            rb.appendChild(ctx.el('p', null, 'Ahora compara con la regla más simple que existe: «en diciembre, la bolsa vale lo mismo que el diciembre anterior». No usa ninguna serie.'));
            var b = ctx.boton('PROBAR LA REGLA DEL AÑO ANTERIOR', function () {
              if (!base) { base = true; ctx.registrar('despues', { serie: 'ingenua' }); }
              pintar(); b.disabled = true;
              ctx.anunciar('Igual que el año anterior: error promedio de ' + uno(error(ingenua(), DESP)) + ' % en 1994 a 2003.');
            }, 'sec', rb);
            if (base) b.disabled = true;
          }
          nombrar(); ctx.listo();
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Guardaste años que la búsqueda no vio y mediste ahí. Eso es <b>validación fuera de muestra</b>: medir el error con datos que no se usaron para elegir la serie ni para ajustar la línea.',
            'Lo que viste en la búsqueda también tiene nombre: <b>sobreajuste</b> (en inglés, <i>overfitting</i>), una regla que se acomoda a sus datos, casualidades incluidas, y falla con datos nuevos. Si además la encontraste probando muchas series hasta que una encajó, es <b>minería de datos a ciegas</b> (<i>data snooping</i>): con suficientes intentos, algo siempre encaja.',
            'Y toda regla se compara con una línea base simple, como «igual que el año anterior», con los mismos años nuevos.',
            '<b>Su límite:</b> los años nuevos sirven una sola vez. Si pruebas muchas series contra ellos y te quedas con la que mejor sale, vuelves a buscar a ciegas. Y que una regla pase diez años nuevos no garantiza los diez siguientes.'], null, nom);
        }
        pintar(); reto();
        if (ctx.S.retos.reto_falla_1999 || (ctx.S.datos._luego || {}).reto_falla_1999) despues();
      } },

      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Tu jefa quiere una regla para decidir cuánto invertir el año que viene. Antes de ver tu trabajo, le encargó lo mismo a un asistente de IA. Escribe cómo se lo habrías encargado tú.');
        ctx.p('Un buen encargo dice <b>qué quieres, con qué datos, cómo sabrás que está bien y qué no debe hacer</b>.', 'nota');
        ctx.campo({ id: 'encargo', etiqueta: 'Tu encargo al asistente', renglones: 4, max: 800, inicial: ctx.S.respuestas.encargo || '' });
        var g = ctx.guardado(), inf = ctx.el('div');
        ctx.boton('ENVIAR EL ENCARGO', function () {
          var t = (ctx.datos.encargo || '').trim();
          if (!t) { g.className = 'guardado mal'; g.textContent = 'Escribe tu encargo antes de enviarlo.'; return; }
          ctx.marcarGuardado(g, ctx.responder('encargo', t, 'delegar')); informe();
        });
        cuerpo.appendChild(inf);
        function informe() {
          if (inf.childNodes.length) return;
          var lib, verif = ctx.el('div');
          var aviso = ctx.el('p'); aviso.innerHTML = 'El asistente entregó esto. <b>Puede tener un error.</b> Revísalo antes de usarlo.'; inf.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME: UNA REGLA PARA INVERTIR'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, 'Probé las ' + v('series_probadas_asistente') + ' combinaciones de una, dos y tres series del estante. La que menos se equivoca junta la población de Bangladesh, la población de México y el nivel del mar. Su R² es de ' + v('asistente_r2') + ': explica el 98 % de las subidas y bajadas de la bolsa.'));
          pz.appendChild(ctx.tabla(['Año', 'Bolsa', 'La regla'], [1991, 1992, 1993].map(function (a) {
            return [String(a), entero(SP[i(a)]), entero(v('asistente_pred_' + a))];
          }), { caja: 'Tabla del informe del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Error promedio: ' + uno(v('asistente_error_busqueda')) + ' %. Error esperado para los próximos años: ' + uno(v('asistente_error_busqueda')) + ' %. Recomiendo usar la regla para decidir cuánto invertir.'));
          inf.appendChild(pz);
          inf.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); inf.appendChild(f);
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('PREGUNTAR CON QUE DATOS MIDIO', function () {
            anotar('anios', 'El asistente responde: «Probé las combinaciones, ajusté la regla y calculé su error con 1983 a 1993».');
          }, 'sec', f);
          ctx.boton('PEDIRLE LA PREDICCION DE 1999', function () {
            anotar('anio_1999', 'Para diciembre de 1999 la regla dice ' + entero(v('asistente_pred_1999')) + ' puntos. La bolsa valía ' + entero(SP[i(1999)]) + '.');
          }, 'sec', f);
          ctx.boton('COMPARAR CON LA REGLA DEL AÑO ANTERIOR', function () {
            anotar('base', 'En 1994 a 2003, la regla del asistente se equivoca en promedio ' + uno(v('asistente_error_despues')) + ' %; «igual que el año anterior», ' + uno(v('error_despues_ingenua')) + ' %.');
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean), inf, 'Todavía no compruebas nada.');
          ctx.calculadora(inf);
          verif.hidden = !ctx.S.retos.reto_error_informe && !(ctx.S.datos._luego || {}).reto_error_informe && !ctx.S.respuestas.verificacion;
          ctx.reto({ id: 'reto_error_informe', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: inf,
            pregunta: '¿Dónde está el error del informe?',
            opciones: ['Da como error futuro el que midió en los años que ya usó', 'Copia mal cuánto valía la bolsa en diciembre de 1993',
              'Suma series con unidades distintas y eso no se puede', 'No tiene error: tres series bajan el error a 4.4 %',
              'Ninguno: trae un 0.98, tres series y una tabla; es ciencia'],
            pista: 'Revisa con qué años se calculó cada número del informe y repite 1999 a mano.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          inf.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar o desconfiar del informe y qué encontraste. Busca dos comprobaciones distintas.' });
        }
        if (ctx.S.respuestas.encargo) informe();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        var pz = ctx.el('div', 'pieza'); pz.appendChild(ctx.el('b', null, 'LO QUE DECIDE TU JEFA'));
        pz.appendChild(ctx.el('p', null, 'Al fondo le llegan reglas como esta cada año: alguien buscó entre muchas series y encontró una que se parece a la bolsa. Tu jefa quiere una política: cuándo se puede invertir con una regla así.'));
        cuerpo.appendChild(pz);
        ctx.p('Decide y firma. Una decisión firmada dice <b>qué decides, con qué certeza, qué no sabes y qué te haría cambiar</b>. Lo que pasó de verdad viene después.');
        var OPC = ['Usarlas si se equivocan menos de 5 % en sus años', 'Usarlas si alguna acierta también en los años nuevos', 'No usarlas sin probarlas en años que nunca vieron', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para tu jefa', renglones: 2, max: 300 });
        ctx.campo({ id: 'prueba', etiqueta: 'Qué prueba pedirías antes de invertir con una regla así', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase para tu jefa. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Para mi jefa: ' + d.frase.trim().replace(/[.\s]+$/, '') + '. Prueba que pediría: ' + (d.prueba || '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('LO QUE HIZO LEINWEBER');
        cuerpo.appendChild(ctx.lista([
          'En 1995, David J. Leinweber armó la búsqueda a propósito, para mostrar una trampa. En la versión de 2000 de su artículo firma desde Caltech y agradece a la firma de inversión First Quadrant.',
          'Tomó el cierre anual del S&P 500 de ' + v('leinweber_inicio') + ' a ' + v('leinweber_fin') + ' y un disco de la ONU con series de sus ' + v('leinweber_paises') + ' países miembros, y buscó la que mejor siguiera a la bolsa.',
          'Sola, la producción de mantequilla de Bangladesh daba un R² de ' + v('leinweber_r2_uno') + '. Al sumarle lácteos de EE. UU., ' + v('leinweber_r2_dos') + '. Con la población de ovejas de Bangladesh y EE. UU., ' + v('leinweber_r2_tres') + '.',
          'Él mismo escribió que ese modelo de las ovejas era completamente inútil para cualquier cosa fuera del periodo ajustado, antes de 1983 o después de 1993 (traducción propia).',
          'Dejó una advertencia: cada vez que visitas los años fuera de la muestra para verificar, haces un poco más de minería de datos (traducción propia).',
          'El ejemplo llegó a la prensa y a las aulas: Leinweber cuenta que entró al plan de estudios de la escuela de negocios de Stanford, entre otras. Lo publicó en The Journal of Investing en 2007.']));
        ctx.verificado('LA MANTEQUILLA DE BANGLADESH · VERIFICADO', [
          ['LO QUE ENCONTRASTE', 'Con ocho series reales que no tienen que ver con la bolsa, varias se equivocaron menos de 10 % en 1983 a 1993, y el calendario solo también. En 1994 a 2003 todas fallaron más que la regla más simple: «igual que el año anterior» (' + uno(v('error_despues_ingenua')) + ' %). La que mejor salió en la búsqueda (' + uno(v('error_busqueda_pob_usa')) + ' %) no fue la que mejor salió después.'],
          ['POR QUE ENCAJABAN', 'De 1983 a 1993 la bolsa subió casi todos los años, igual que las poblaciones, el PIB y el CO₂. Cualquier serie que crece parejo se parece a una bolsa que crece parejo. Después la bolsa se disparó hasta 1999 y cayó; las series siguieron creciendo parejo.'],
          ['LO QUE COSTO', 'De diciembre de 1999 a diciembre de 2002, el S&P 500 cayó ' + Math.abs(v('caida_1999_2002')) + ' %. Una línea hecha con series que solo crecen dice «sube» todos los años: quien invirtiera con ella habría seguido dentro durante toda la caída.'],
          ['LO QUE NO SE SABE', 'No sabemos de nadie que haya invertido con la mantequilla de Bangladesh: Leinweber la publicó como advertencia. Este caso no usa la serie de mantequilla (no se pudo descargar) sino otras ocho, reales y con fuente.']]);
        var m = /^Decido: (.+?)\. Para mi jefa/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Encontrar una serie que encaja no dice nada si probaste muchas hasta que una encajó. Lo que dice algo es cómo le va en años que nunca vio, comparada con una regla simple.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En la bolsa'], [
          ['Don Juan revisa veinte cosas de sus ocho semanas de ventas: el clima, el futbol, la quincena, el tianguis', 'Leinweber revisa series de 140 países; tú, ocho series y el calendario'],
          ['Una encaja: los días de partido vendió más suadero', 'La mantequilla de Bangladesh y las ovejas «explican» la bolsa'],
          ['Lo justo: anotar la regla y probarla, sin cambiarla, en las semanas que vienen, contra «lo mismo que la semana pasada»', 'Probar la línea en años que la búsqueda no vio, contra «igual que el año anterior»']], { caja: 'La misma idea en la taquería' }));
        ctx.cierre({ codigo: '8.6', pregunta: 'Piensa en una regla de tu trabajo que salió de revisar muchos datos hasta que algo encajó: un día de la semana que «vende más», un anuncio que «funciona», un cliente que «siempre paga». ¿<b>Con qué datos que la regla no vio</b> la probarías antes de decidir con ella?',
          etiqueta: 'Mi decisión: qué regla probaría y con qué datos nuevos',
          frase: '¿Funciona fuera de mis datos? Si buscaste entre muchas opciones la que mejor encaja, pruébala en datos que la búsqueda nunca vio.' });
        ctx.desplegable('Glosario', [
          'S&P 500: índice del precio de las acciones de 500 empresas grandes de EE. UU. Aquí, el promedio de diciembre de cada año.',
          'Serie: una cifra medida año tras año, como la población de un país.',
          'Línea ajustada (regresión lineal): la recta que mejor convierte una serie en puntos de la bolsa en los años de la búsqueda.',
          'Error promedio: en promedio, por cuánto se equivoca la línea cada año, como porcentaje del valor real.',
          'R²: qué parte de las subidas y bajadas de los datos sigue una línea, de 0 a 1. Medido en los mismos datos, no dice nada de los años nuevos.',
          'Línea base: la regla más simple contra la que se compara cualquier otra; aquí, «igual que el año anterior».',
          'Validación fuera de muestra: medir el error de una regla con datos que no se usaron para elegirla ni para ajustarla.',
          'Sobreajuste (overfitting): una regla que se acomoda a sus datos, casualidades incluidas, y falla con datos nuevos.',
          'Minería de datos a ciegas (data snooping): probar muchas opciones contra los mismos datos hasta que una encaja por casualidad.']);
        ctx.desplegable('Fuentes', [
          ['https://www.marottaonmoney.com/wp-content/uploads/2023/01/Stupid-Data-Miner-Tricks-Overfitting-The-SP-500.pdf', 'Leinweber, D. J. Stupid Data Miner Tricks: Overfitting the S&P 500 (escrito en 1995; versión de 2000).'],
          ['https://doi.org/10.3905/joi.2007.681820', 'Leinweber, D. J. (2007). The Journal of Investing, 16, 15-22.'],
          ['https://www.cbsnews.com/news/what-butter-production-means-for-your-portfolio', 'Swedroe, L. (29 de abril de 2013). What butter production means for your portfolio. CBS MoneyWatch.'],
          ['https://datahub.io/core/s-and-p-500', 'S&P 500 mensual de Robert Shiller (shillerdata.com), empaquetado por DataHub.'],
          ['https://datahub.io/core/population', 'Banco Mundial, World Development Indicators: población total (SP.POP.TOTL), vía DataHub.'],
          ['https://datahub.io/core/gdp', 'Banco Mundial, World Development Indicators: PIB en dólares corrientes (NY.GDP.MKTP.CD), vía DataHub.'],
          ['https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.txt', 'NOAA Global Monitoring Laboratory: promedio anual de CO₂ en Mauna Loa.'],
          ['https://datahub.io/core/global-temp', 'NASA GISTEMP v4: anomalía de la temperatura global, vía DataHub.'],
          ['https://datahub.io/core/gold-prices', 'Banco Mundial (Pink Sheet): precio del oro, vía DataHub.'],
          ['https://datahub.io/core/sea-level-rise', 'EPA, con datos de CSIRO: nivel medio del mar, vía DataHub.']
        ]);
      } }
    ]
  };
})();
