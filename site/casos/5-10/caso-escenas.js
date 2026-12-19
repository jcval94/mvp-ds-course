/* Caso 5.10 (provisional; E19 de la estructura) · ¿Cuál medición creer? Tres autos diésel medidos en el laboratorio y en la
   carretera (California, 2014) — se resuelve en la página (diseño en docs/casos-pagina/, carpeta 5-10). Caso de «el costo
   del error», formato corto (~25 min). Hábito: ¿cómo lo verifico? Sin víctimas.
   DATOS (datos.js): cifras reales del informe de West Virginia University para el ICCT (2014), de fueleconomy.gov, de la EPA,
   de CARB, del fabricante y del Departamento de Justicia de EE. UU. Nada simulado. Los autos se llaman A, B y C, como en el
   informe; la marca y los modelos aparecen solo en la revelación. Las claves de los retos viven solo en la base.
   Regla: la herramienta se nombra en «Lo que se sabe de antemano», después de su reto. */
(function () {
  'use strict';
  var CIF = window.DosMediciones.cifras;
  function v(id) { return CIF[id].valor; }
  var NORMA = v('norma_g_km');
  /* Lo que midió cada auto: laboratorio en g/km y carretera en veces la norma (rango de las cinco rutas). */
  var AUTOS = [
    { id: 'A', ficha: '2.0 L, 4 cilindros · trampa de NOx', lab: v('lab_a'), min: v('ruta_a_min'), max: v('ruta_a_max'),
      texto: 'de ' + v('ruta_a_min') + ' a ' + v('ruta_a_max') + ' veces la norma' },
    { id: 'B', ficha: '2.0 L, 4 cilindros · catalizador con urea', lab: v('lab_b'), min: v('ruta_b_min'), max: v('ruta_b_max'),
      texto: 'de ' + v('ruta_b_min') + ' a ' + v('ruta_b_max') + ' veces la norma' },
    { id: 'C', ficha: '3.0 L, 6 cilindros · catalizador con urea', lab: null, min: 0, max: 1, rural: v('ruta_c_rural'),
      texto: 'en la norma o debajo; cerca de ' + v('ruta_c_rural') + ' veces solo en la ruta rural de subidas y bajadas' }];

  /* Una gráfica, una escala: gramos de NOx por km, de 0 a 1.6, con la norma marcada. o = { medidos: {A: true, …} } */
  function grafica(o) {
    var ns = 'http://www.w3.org/2000/svg', W = 320, x0 = 70, x1 = 312, top = 30, fila = 17, H = top + AUTOS.length * 2 * fila + 26, max = 1.6;
    var X = function (g) { return x0 + g / max * (x1 - x0); };
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    var s = '', desc = 'Óxido de nitrógeno en gramos por kilómetro, en una sola escala de 0 a 1.6, con la norma en 0.043.';
    [0, 0.5, 1, 1.5].forEach(function (t) {
      s += '<line x1="' + X(t).toFixed(1) + '" y1="' + (top - 4) + '" x2="' + X(t).toFixed(1) + '" y2="' + (H - 22) + '" stroke="var(--vacio)" stroke-width="0.6"/>' +
        '<text x="' + X(t).toFixed(1) + '" y="' + (H - 8) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">' + String(t) + '</text>';
    });
    s += '<text x="' + x1 + '" y="' + (H - 8) + '" font-size="11" text-anchor="end" fill="var(--tinta-suave)">g/km</text>';
    s += '<line x1="' + X(NORMA).toFixed(1) + '" y1="' + (top - 14) + '" x2="' + X(NORMA).toFixed(1) + '" y2="' + (H - 22) + '" stroke="var(--tq-salsa-clara)" stroke-width="1.5" stroke-dasharray="3 2"/>' +
      '<text x="' + (X(NORMA) + 3).toFixed(1) + '" y="' + (top - 16) + '" font-size="11" fill="var(--tq-salsa-clara)">la norma: 0.043</text>';
    AUTOS.forEach(function (a, i) {
      var yL = top + i * 2 * fila, yR = yL + fila;
      s += '<text x="4" y="' + (yL + 11) + '" font-size="11" fill="var(--tinta)">' + a.id + ' · lab</text>' +
        '<text x="4" y="' + (yR + 11) + '" font-size="11" fill="var(--tinta)">' + a.id + ' · ruta</text>';
      if (a.lab != null) {
        s += '<rect x="' + x0 + '" y="' + (yL + 3) + '" width="' + Math.max(1, X(a.lab) - x0).toFixed(1) + '" height="10" fill="var(--tq-anil)"/>';
        desc += ' Auto ' + a.id + ' en el laboratorio: ' + a.lab + ' g/km.';
      } else {
        s += '<text x="' + (x0 + 4) + '" y="' + (yL + 11) + '" font-size="11" fill="var(--tinta-suave)">no se probó</text>';
        desc += ' Auto C: sin prueba de laboratorio en el estudio.';
      }
      if (o.medidos[a.id]) {
        var a0 = X(a.min * NORMA), a1 = X(a.max * NORMA);
        s += '<rect x="' + a0.toFixed(1) + '" y="' + (yR + 3) + '" width="' + Math.max(2, a1 - a0).toFixed(1) + '" height="10" fill="var(--tq-comal)" opacity=".85"/>';
        if (a.rural) s += '<rect x="' + (X(a.rural * NORMA) - 1).toFixed(1) + '" y="' + (yR + 1) + '" width="3" height="14" fill="var(--tq-comal)"/>';
        desc += ' Auto ' + a.id + ' en carretera: ' + a.texto + '.';
      } else {
        s += '<text x="' + (x0 + 4) + '" y="' + (yR + 11) + '" font-size="11" fill="var(--tinta-suave)">sin medir todavía</text>';
      }
    });
    svg.setAttribute('aria-label', desc + ' Las cifras están en la tabla.');
    svg.style.width = '100%'; svg.style.maxWidth = '620px';
    svg.innerHTML = s; return svg;
  }
  function pieNorma(ctx, dentro) {
    var n = ctx.el('div', 'pieza'); n.appendChild(ctx.el('b', null, 'LA NORMA Y LA PRUEBA'));
    n.appendChild(ctx.el('p', null, 'La norma Tier 2 Bin 5 de EE. UU. permite 0.07 gramos de óxido de nitrógeno (NOx) por milla recorrida: unos 0.043 gramos por kilómetro.'));
    n.appendChild(ctx.el('p', null, 'Para certificarse, cada modelo pasa pruebas oficiales en un laboratorio. Los tres autos de este caso tenían su certificado.'));
    dentro.appendChild(n);
  }

  window.CASO_PAGINA = {
    id: '5.10', version: 'pagina-1.0', titulo: '¿CUAL MEDICION CREER?', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx, cuerpo) {
        ctx.p('Imagina que es octubre de 2014 y trabajas en el área de pruebas de un regulador de emisiones. Una universidad midió en la calle tres autos que ya estaban certificados, y te toca recomendar qué hacer. Llegó el expediente.');
        ctx.expediente([['LA NORMA', 'Cuánto óxido de nitrógeno puede echar un auto por cada kilómetro.'], ['EL LABORATORIO', 'Lo que midió la prueba oficial de ciudad en dos de los autos.'],
          ['LA CARRETERA', 'Lo que midió un medidor portátil en cinco rutas y en un viaje largo. Cerrada.'], ['EL INFORME DEL ASISTENTE', 'Un resumen para quien decide. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Cifras reales.</b> Las mediciones vienen de un informe publicado de West Virginia University (mayo de 2014) y de documentos oficiales. Los autos se llaman A, B y C, como en ese informe. El asistente y su informe son parte del ejercicio.');
        ctx.desplegable('¿Qué es el óxido de nitrógeno?', ['Óxido de nitrógeno (NOx): gases contaminantes que salen del escape, sobre todo de los motores diésel. La norma limita cuántos gramos puede echar un auto por cada milla o kilómetro recorrido.']);
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        pieNorma(ctx, cuerpo);
        ctx.p('<b>¿Qué crees que explica que el laboratorio y la carretera no coincidan?</b> Todavía no ves lo que midió cada auto.');
        ctx.apuesta(['Manejar de verdad exige más al motor que la prueba', 'El medidor portátil exagera lo que sale del escape', 'Los autos probados no eran iguales a los que se venden', 'No sé: necesito ver qué midió cada prueba']);
      } },

      { id: 'mediciones', titulo: 'DOS MEDICIONES', render: function (ctx, cuerpo) {
        ctx.p('Se abren las mediciones. En el laboratorio, el auto va sobre rodillos y sigue la prueba oficial de ciudad. En la carretera, un medidor portátil en la cajuela mide lo que sale del escape en cinco rutas de Los Ángeles, San Diego y San Francisco.');
        cuerpo.appendChild(ctx.tabla(['Auto', 'Motor y control de NOx'], AUTOS.map(function (a) { return [a.id, a.ficha]; })));
        ctx.p('Dos de los autos son modelo 2012 y uno es modelo 2013; los tres estaban certificados.', 'nota');
        var medidos = {}; ctx.controles('carretera').forEach(function (c) { medidos[c.auto] = true; });
        var graf = ctx.el('div'); cuerpo.appendChild(graf);
        var acc = ctx.el('div', 'acciones'); acc.setAttribute('role', 'group'); acc.setAttribute('aria-label', 'Medir cada auto en la carretera'); cuerpo.appendChild(acc);
        var tablaCaja = ctx.el('div'); cuerpo.appendChild(tablaCaja);
        var r1 = ctx.el('div'), r2 = ctx.el('div'); cuerpo.appendChild(r1); cuerpo.appendChild(r2);
        function pintar() {
          graf.innerHTML = ''; graf.appendChild(grafica({ medidos: medidos }));
          tablaCaja.innerHTML = '';
          tablaCaja.appendChild(ctx.tabla(['Auto', 'Laboratorio (g/km)', 'Carretera, cinco rutas'], AUTOS.map(function (a) {
            return [a.id, a.lab == null ? 'no se probó' : String(a.lab), medidos[a.id] ? a.texto : '?'];
          }), { caja: 'Lo que midió cada prueba' }));
        }
        AUTOS.forEach(function (a) {
          ctx.boton('MEDIR AL AUTO ' + a.id + ' EN CARRETERA', function () {
            medidos[a.id] = true; ctx.registrar('carretera', { auto: a.id }); pintar(); avanzar();
            ctx.anunciar('Auto ' + a.id + ' en la carretera: ' + a.texto + '.');
          }, 'sec', acc);
        });
        function avanzar() {
          if (!(medidos.A && medidos.B && medidos.C) || r1.childNodes.length) return;
          r1.appendChild(ctx.el('p', null, 'El auto B hizo además un viaje de casi 4,000 km, de Los Ángeles a Seattle, con el medidor encendido todo el camino: promedió 0.26 g/km. Compáralo con su laboratorio. Cuenta tú.'));
          ctx.calculadora(r1);
          ctx.reto({ id: 'reto_veces_carretera', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', dentro: r1,
            pregunta: 'En el laboratorio, el auto B echó 0.016 g/km; en el viaje largo, 0.26 g/km. ¿Cuántas veces cabe la medición del laboratorio en la de carretera?',
            etiqueta: 'Tu respuesta (veces, con un decimal)',
            pista: 'Divide lo de la carretera entre lo del laboratorio. Las dos cifras están en gramos por kilómetro.',
            alResponder: paso2, alSaltar: paso2 });
        }
        function paso2() {
          if (r2.childNodes.length) return;
          r2.appendChild(ctx.el('p', null, 'La explicación más a la mano: manejar de verdad exige más que una prueba de laboratorio (subidas, autopista, tráfico). Dos detalles antes de aceptarla.'));
          r2.appendChild(ctx.lista(['El auto C recorrió las mismas cinco rutas, con el mismo medidor y el mismo equipo.',
            'La prueba oficial empieza con el motor frío, y en frío un motor suele echar más NOx. En la carretera, la universidad midió con el motor y el escape ya calientes.']));
          ctx.reto({ id: 'reto_auto_c', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion', dentro: r2,
            pregunta: 'Con el auto C en las mismas rutas, ¿qué pasa con la explicación «manejar de verdad exige más»?',
            opciones: ['No alcanza: en esas rutas el auto C casi siempre cumplió la norma', 'Alcanza: el auto C también rebasó la norma en la ruta rural',
              'Alcanza: el auto C es más grande y por eso contamina distinto', 'No importa: un medidor portátil no sirve para comparar autos'],
            pista: 'Compara en cuántas rutas rebasó la norma cada auto, y por cuánto.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        pintar(); avanzar();
        if (ctx.S.retos.reto_veces_carretera || (ctx.S.datos._luego || {}).reto_veces_carretera) paso2();
        if (ctx.S.retos.reto_auto_c || (ctx.S.datos._luego || {}).reto_auto_c) ctx.listo();
      } },

      { id: 'ruta', titulo: 'LO QUE SE SABE DE ANTEMANO', render: function (ctx, cuerpo) {
        ctx.p('La prueba oficial de ciudad es la misma para todos los autos y está publicada (EPA, fueleconomy.gov). Al lado, un viaje de verdad. Para cada condición del laboratorio, marca si el fabricante puede conocerla antes de la prueba.');
        var COND = [['velocidad', 'Velocidad', 'Fijada para cada segundo de la prueba; la curva se puede descargar.', 'La que pidan el tráfico, la pendiente y quien maneja.'],
          ['duracion', 'Duración y paradas', '31.2 minutos, 11 millas simuladas, 23 paradas.', 'Lo que dure el viaje: de una vuelta a la cuadra a 4,000 km.'],
          ['temperatura', 'Temperatura', 'Un cuarto entre 20 y 30 °C (68 a 86 °F).', 'La del día: frío de montaña o calor de desierto.'],
          ['aire', 'Aire acondicionado', 'Apagado.', 'Como lo quiera quien maneja.'],
          ['volante', 'El volante', 'El auto va sobre rodillos: las ruedas giran, pero no avanza ni da vuelta.', 'Gira en cada esquina y en cada curva.'],
          ['cuando', 'Cuándo y dónde', 'En un laboratorio, con una rutina que se conoce desde antes.', 'Nadie avisa cuándo ni por dónde se medirá.']];
        var marcas = {}; ctx.controles('condicion').forEach(function (c) { marcas[c.condicion] = c.marca; });
        var resumen = ctx.el('div', 'tarjeta'); resumen.setAttribute('role', 'status');
        var rr = ctx.el('div'), nom = ctx.el('div');
        COND.forEach(function (c) {
          var pz = ctx.el('div', 'pieza'); pz.appendChild(ctx.el('b', null, c[1].toUpperCase().replace(/[ÁÉÍÓÚ]/g, function (x) { return 'AEIOU'['ÁÉÍÓÚ'.indexOf(x)]; })));
          pz.appendChild(ctx.el('p', null, 'Laboratorio: ' + c[2]));
          pz.appendChild(ctx.el('p', null, 'Carretera: ' + c[3]));
          cuerpo.appendChild(pz);
          if (marcas[c[0]] && !ctx.datos['c_' + c[0]]) ctx.datos['c_' + c[0]] = marcas[c[0]];
          ctx.opciones({ lista: [['si', 'Se sabe antes'], ['no', 'No se sabe antes']], clave: 'c_' + c[0], clase: 'zonas', dentro: pz,
            etiqueta: '¿El fabricante puede conocer antes esta condición del laboratorio? ' + c[1],
            alCambiar: function (sel) { if (!sel[0]) return; marcas[c[0]] = sel[0]; ctx.registrar('condicion', { condicion: c[0], marca: sel[0] }); pintar(); } });
        });
        cuerpo.appendChild(resumen); cuerpo.appendChild(rr); cuerpo.appendChild(nom);
        function pintar() {
          var hechas = COND.filter(function (c) { return marcas[c[0]]; }).length, si = COND.filter(function (c) { return marcas[c[0]] === 'si'; }).length;
          resumen.innerHTML = '';
          resumen.appendChild(ctx.el('h3', null, 'LA PRUEBA, VISTA DESDE EL FABRICANTE'));
          resumen.appendChild(ctx.el('p', null, 'Condiciones que marcaste: ' + hechas + ' de ' + COND.length + '. Las que el fabricante puede conocer antes: ' + si + '.'));
          if (hechas === COND.length) reto();
        }
        function reto() {
          if (rr.querySelector('.reto')) return;
          rr.appendChild(ctx.el('p', null, 'El fabricante ofrece una actualización de software y asegura que con ella sus autos cumplen la norma.'));
          ctx.reto({ id: 'reto_otra_ruta', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: rr,
            pregunta: '¿Con qué medición comprobarías lo que asegura el fabricante?',
            opciones: ['En carretera, en rutas y días que el fabricante no conozca', 'Con la prueba oficial de ciudad, repetida tres veces seguidas',
              'Con los resultados de las pruebas internas del propio fabricante', 'Con la prueba oficial de ciudad, en un laboratorio de otro país'],
            pista: 'Mira cuáles condiciones marcaste como conocidas de antemano. ¿Cuál medición no las comparte?',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Te preguntaste si la medición se podía conocer de antemano y buscaste otra que el medido no controle. Eso es <b>auditar una medición</b>: comprobarla por otra ruta, independiente de quien es medido, sin avisarle cuándo ni cómo.',
            'Detrás está la <b>ley de Goodhart</b>, que se suele resumir así: cuando una medida se convierte en objetivo, deja de ser una buena medida. Si la meta es aprobar la prueba, se puede aprender a aprobar la prueba sin cambiar lo que pasa en la calle.',
            '<b>Su límite:</b> la auditoría también es una medición, con su propio ruido (el medidor, la ruta, el clima). Por eso se compara contra un auto de referencia, como el C, y en varias rutas.'], null, nom);
        }
        pintar();
        if (ctx.S.retos.reto_otra_ruta || (ctx.S.datos._luego || {}).reto_otra_ruta) { nombrar(); ctx.listo(); }
      } },

      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Octubre de 2014. El fabricante atribuye la diferencia a la forma de manejar y a problemas técnicos, y ofrece su actualización. Te piden un informe de una página sobre el auto B para quien decide. Le encargas los números al asistente.');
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
          var aviso = ctx.el('p'); aviso.innerHTML = 'El asistente entregó esto. <b>Puede tener un error.</b> Revísalo antes de usarlo.'; inf.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME: AUTO B, LABORATORIO Y CARRETERA'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.tabla(['Medición', 'NOx (g/km)', 'Veces la norma'], [
            ['Norma Tier 2 Bin 5', '0.07', '1.0'], ['Auto B, laboratorio', '0.016', '0.2'], ['Auto B, viaje de casi 4,000 km', '0.26', '3.7']], { caja: 'Tabla del informe del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: en carretera, el auto B rebasa la norma unas 3.7 veces, un exceso moderado que cabe en lo que explican las subidas, la velocidad y la forma de manejar. El auto aprobó la prueba oficial. Recomiendo aceptar la explicación del fabricante y su actualización de software.'));
          inf.appendChild(pz);
          inf.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var lib, f = ctx.el('div', 'acciones'); inf.appendChild(f);
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('LEER LA FICHA DE LA NORMA', function () {
            anotar('norma', 'La norma Tier 2 Bin 5 permite 0.07 gramos de NOx por milla. Una milla son 1.609 km: unos 0.043 gramos por kilómetro.');
          }, 'sec', f);
          ctx.boton('BUSCAR EL VIAJE LARGO EN EL INFORME DE LA UNIVERSIDAD', function () {
            anotar('universidad', 'El informe de la universidad: en el viaje largo, el auto B promedió 0.26 g/km y rebasó la norma, en promedio, unas 6 veces.');
          }, 'sec', f);
          ctx.boton('COMPARAR CON EL AUTO C EN LAS MISMAS RUTAS', function () {
            anotar('auto_c', 'El auto C, en las mismas rutas y con el mismo medidor, quedó en la norma o debajo; solo la rebasó (cerca de 10 veces) en la ruta rural de subidas y bajadas.');
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean), inf, 'Todavía no compruebas nada.');
          ctx.calculadora(inf);
          var verif = ctx.el('div'); verif.hidden = !ctx.S.retos.reto_error_unidades && !(ctx.S.datos._luego || {}).reto_error_unidades && !ctx.S.respuestas.verificacion;
          ctx.reto({ id: 'reto_error_unidades', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: inf,
            pregunta: '¿Dónde está el error del informe?',
            opciones: ['Pone la norma en gramos por milla en la columna de gramos por km', 'Toma un viaje largo que la universidad nunca midió con el auto B',
              'Divide entre la norma cuando debía dividir entre el laboratorio', 'No tiene error: 0.26 entre 0.07 da 3.7 veces la norma, como dice',
              'Ninguno: trae tabla, sello de borrador y un decimal, es oficial'],
            pista: 'Revisa la unidad de cada número de la tabla y repite una cuenta a mano.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          inf.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar o desconfiar del informe y qué encontraste. Busca dos comprobaciones distintas.' });
        }
        if (ctx.S.respuestas.encargo) informe();
      } },

      { id: 'firma', titulo: 'FIRMA TU RECOMENDACION', render: function (ctx, cuerpo) {
        pieNorma(ctx, cuerpo);
        var pz = ctx.el('div', 'pieza'); pz.appendChild(ctx.el('b', null, 'LO QUE PIDE EL FABRICANTE · MEDIADOS DE 2015'));
        pz.appendChild(ctx.el('p', null, 'El fabricante pide certificar sus autos diésel del modelo siguiente (2016). Sus autos pasan la prueba oficial de laboratorio.'));
        cuerpo.appendChild(pz);
        ctx.p('Recomienda y firma. Una decisión firmada dice <b>qué decides, con qué certeza, qué no sabes y qué te haría cambiar</b>. Lo que pasó viene después.');
        var OPC = ['Certificar los modelos 2016: sus autos pasan la prueba oficial', 'Certificar y pedir que el fabricante repita la prueba oficial', 'No certificar hasta medir en carretera y explicar la diferencia', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu recomendación' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para quien decide', renglones: 2, max: 300 });
        ctx.campo({ id: 'medicion', etiqueta: 'Qué medición pedirías antes de firmar y quién la haría', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de recomendación', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI RECOMENDACION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una recomendación y escribe la frase para quien decide. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Recomiendo: ' + dec + '. Para quien decide: ' + d.frase.trim().replace(/[.\s]+$/, '') + '. Medición que pediría: ' + (d.medicion || '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('RECOMENDACION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('RECOMENDACION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('QUIENES ERAN LOS AUTOS');
        ctx.p('Auto A: Volkswagen Jetta. Auto B: Volkswagen Passat. Auto C: BMW X5. Lo dijo el ICCT, la organización que pagó el estudio, el 18 de septiembre de 2015.');
        ctx.h3('LO QUE PASO DESPUES DEL ESTUDIO');
        cuerpo.appendChild(ctx.lista([
          'Hacia marzo de 2014, empleados de Volkswagen conocieron los resultados. Un grupo dentro de la empresa decidió no revelar lo que pasaba y aparentar que cooperaba.',
          '1 de octubre de 2014: Volkswagen presentó los resultados a CARB, el regulador de California, y dio razones falsas: la forma de manejar y problemas técnicos.',
          'En 2014, una actualización de software se presentó como una mejora para los autos. También hacía otra cosa: que el auto reconociera mejor cuándo lo estaban probando.',
          'CARB y la EPA siguieron preguntando y midieron por su cuenta. A mediados de 2015 amenazaron con no certificar los modelos 2016.',
          '19 de agosto de 2015: un empleado, contra las instrucciones de sus jefes, dijo por primera vez a los reguladores que algunos autos trataban sus emisiones de un modo en el dinamómetro y de otro en carretera.',
          '3 de septiembre de 2015: ante CARB y la EPA, la empresa admitió que había instalado un dispositivo de desactivación.']));
        ctx.verificado('EL SOFTWARE QUE SABIA CUANDO LO MEDIAN · VERIFICADO', [
          ['COMO FUNCIONABA', 'Reconocía los ciclos de prueba de los reguladores con la posición del volante, la velocidad, el tiempo que llevaba encendido el motor y la presión del aire. En la prueba encendía todo el control de emisiones para cumplir; en carretera, ese control funcionaba menos. Desde 2013 se activó un reconocimiento del ángulo del volante para detectar el dinamómetro con más seguridad.'],
          ['EL AVISO', '18 de septiembre de 2015: la EPA acusó por escrito a Volkswagen de violar la Ley de Aire Limpio con unos 482,000 autos diésel de 2.0 L (años modelo 2009 a 2015) que en manejo normal echaban hasta 40 veces la norma.'],
          ['EN EL MUNDO', '22 de septiembre de 2015: la empresa dijo que el asunto involucraba unos 11 millones de vehículos con motor EA 189 y apartó unos 6,500 millones de euros.'],
          ['LO QUE COSTO EN EE. UU.', 'Junio de 2016: hasta 14,700 millones de dólares por los autos de 2.0 L (hasta 10,030 millones en recompras y arreglos, 2,700 millones para un fondo que compense el NOx de más y 2,000 millones en vehículos de cero emisiones). Enero de 2017: Volkswagen AG se declaró culpable y aceptó una multa penal de 2,800 millones de dólares y 1,500 millones en sanciones civiles; seis ejecutivos y empleados fueron acusados. En total, unos 590,000 autos de 2.0 y 3.0 L en EE. UU.'],
          ['LO QUE CAMBIO', '25 de septiembre de 2015: la EPA anunció que buscaría dispositivos de desactivación en su vigilancia de los autos.'],
          ['LO QUE SE DISCUTE', '«Hasta 40 veces» es el máximo: dependía de la ruta y de cómo se manejaba (el estudio de 2014 midió de 5 a 35 veces). El daño a la salud se ha estimado con modelos; este caso no usa esas cifras.']]);
        var m = /^Recomiendo: (.+?)\. Para quien decide/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'El laboratorio medía bien lo que pasaba en el laboratorio. El problema era que el auto sabía cuándo estaba ahí. Lo destapó una medición que el fabricante no controlaba, comparada con un auto que sí cumplía.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En 2014'], [
          ['Don Juan califica la limpieza de cada turno con una revisión que siempre es el lunes a las 9', 'La prueba oficial: siempre el mismo ciclo, publicado de antemano'],
          ['El turno limpia a fondo el domingo en la noche y la calificación sale perfecta', 'El auto aprueba en el laboratorio y en la calle echa muchas veces más'],
          ['Lo justo: revisar en días y horas que nadie sepa, y mirar otra señal (quejas, jabón gastado)', 'Medir en carretera sin avisar y comparar contra un auto que cumple']], { caja: 'La misma idea en la taquería' }));
        ctx.cierre({ codigo: '5.10', pregunta: 'Piensa en una medición de tu trabajo que el medido conoce de antemano: una revisión anunciada, una meta con bono, una prueba que siempre es igual. ¿<b>Cómo la verificarías</b> por una ruta que no se pueda preparar?',
          etiqueta: 'Mi decisión: qué medición verificaría y por qué ruta',
          frase: '¿Cómo lo verifico? Si quien es medido conoce la prueba, compruébala con otra medición que no pueda anticipar ni controlar.' });
        ctx.desplegable('Glosario', [
          'Óxido de nitrógeno (NOx): gases contaminantes que salen del escape, sobre todo de los motores diésel.',
          'Norma Tier 2 Bin 5: límite de emisiones de EE. UU. al que estaban certificados los tres autos; para el NOx, 0.07 gramos por milla.',
          'Gramos por kilómetro (g/km): cuánto echa el auto por cada kilómetro recorrido. Una milla son 1.609 km.',
          'Dinamómetro: aparato de laboratorio con rodillos donde el auto acelera y frena sin moverse de lugar.',
          'Ciclo de prueba: la rutina publicada de velocidades, segundo a segundo, que sigue el auto en el laboratorio.',
          'Medidor portátil (PEMS): equipo que va en el auto y mide lo que sale del escape mientras se maneja en la calle.',
          'Certificar: aprobar que un modelo cumple la norma para que se pueda vender.',
          'Auditar una medición: comprobarla por otra ruta, independiente de quien es medido y sin avisarle.',
          'Ley de Goodhart: cuando una medida se convierte en objetivo, deja de ser una buena medida.',
          'Dispositivo de desactivación: software o pieza que reduce el control de emisiones fuera de la prueba.']);
        ctx.desplegable('Fuentes', [
          ['https://theicct.org/wp-content/uploads/2021/06/WVU_LDDV_in-use_ICCT_Report_Final_may2014.pdf', 'Thompson, G. J. et al. (2014). In-Use Emissions Testing of Light-Duty Diesel Vehicles in the United States. West Virginia University, para el ICCT.'],
          ['https://theicct.org/news/epas-notice-violation-clean-air-act-volkswagen-press-statement', 'ICCT (18 de septiembre de 2015). Declaración de prensa: qué autos eran el A, el B y el C.'],
          ['https://fueleconomy.gov/Feg/fe_test_schedules.shtml', 'fueleconomy.gov (EPA y Departamento de Energía de EE. UU.). Detailed Test Information: la prueba de ciudad.'],
          ['https://epa.gov/vehicle-and-fuel-emissions-testing/dynamometer-drive-schedules', 'EPA. Dynamometer Drive Schedules: las curvas de velocidad publicadas.'],
          ['https://www.epa.gov/sites/production/files/2015-10/documents/epa-grundler-brooks-testimony-_oct_8_hec_oversight_hearing_-vw.pdf', 'EPA (8 de octubre de 2015). Testimonio ante el Congreso de EE. UU.'],
          ['https://ww2.arb.ca.gov/news/epa-california-notify-volkswagen-clean-air-act-violations', 'CARB (18 de septiembre de 2015). Comunicado sobre el aviso de violación.'],
          ['https://www.globenewswire.com/news-release/2015/09/22/769954/0/en/DGAP-Adhoc-VOLKSWAGEN-AG-Volkswagen-AG-has-issued-the-following-information.html', 'Volkswagen AG (22 de septiembre de 2015). Comunicado ad hoc.'],
          ['https://epa.gov/vw/learn-about-volkswagen-violations', 'EPA. Learn About Volkswagen Violations.'],
          ['https://www.justice.gov/opa/pr/volkswagen-spend-147-billion-settle-allegations-cheating-emissions-tests-and-deceiving', 'Departamento de Justicia de EE. UU. (28 de junio de 2016). Comunicado sobre los acuerdos de 14,700 millones.'],
          ['https://www.justice.gov/opa/pr/volkswagen-ag-agrees-plead-guilty-and-pay-43-billion-criminal-and-civil-penalties-six', 'Departamento de Justicia de EE. UU. (11 de enero de 2017). Comunicado sobre el acuerdo de culpabilidad.'],
          ['https://www.justice.gov/opa/press-release/file/924436/dl', 'Departamento de Justicia de EE. UU. (2017). Acuerdo de culpabilidad y anexo 2 de hechos, caso 16-CR-20394.']
        ]);
      } }
    ]
  };
})();
