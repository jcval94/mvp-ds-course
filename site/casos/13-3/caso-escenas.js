/* Caso 13.3 · Los casos de COVID que no llegaron (Inglaterra, 2020) — se resuelve en la página
   (docs/casos-pagina/13-3-covid-excel-inglaterra-2020.md). Caso de «el costo del error», formato corto (~25 min), clase 12
   (Módulo 6 · Dónde viven los datos). DATOS REALES (datos.js): casos no incluidos por día (comunicado de Public Health
   England, 4 oct 2020), rastreo por semana (informe semanal de NHS Test and Trace, 8 oct 2020) y filas por hoja de cada
   formato (Microsoft). ILUSTRATIVO: los archivos de los laboratorios (se avisa en la sección «archivo»).
   Caso de salud pública con muertes estimadas: aviso al entrar, una sola mención de la estimación, sin humor ni opción
   irónica. Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «semanas», después de sus retos. */
(function () {
  'use strict';
  var D = window.CovidExcel;
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function dia(iso) { var p = iso.split('-'); return (+p[2]) + ' ' + MESES[+p[1] - 1]; }
  function semana(s) { return dia(s.semana_inicio).split(' ')[0] + ' a ' + dia(s.semana_fin); }
  function limite(f) { return D.limites.filter(function (x) { return x.formato === f; })[0].filas_por_hoja; }
  function lab(l) { return D.archivos.filter(function (x) { return x.laboratorio === l; })[0]; }

  /* Archivo contra plantilla: barras en escala fija de 0 a 100,000 filas. Muestra si cabe, nunca cuántas filas se quedan fuera. */
  function filas(ctx, n) {
    var ns = 'http://www.w3.org/2000/svg', W = 320, x0 = 12, x1 = 304, MAX = 100000, tope = limite('xls'), lineas = n + 1;
    var X = function (v) { return Math.round(x0 + Math.min(v, MAX) / MAX * (x1 - x0)); };
    var cabe = lineas <= tope;
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' 132'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Archivo de ' + ctx.fmt(n) + ' registros más su encabezado contra una plantilla .xls de ' + ctx.fmt(tope) +
      ' filas: ' + (cabe ? 'cabe completo.' : 'no cabe completo; lo que pasa de la línea se queda fuera.'));
    svg.style.width = '100%'; svg.style.maxWidth = '560px';
    var s = '<text x="' + x0 + '" y="16" font-size="11" fill="var(--tinta-suave)">Archivo: ' + ctx.fmt(lineas) + ' líneas</text>';
    s += '<rect x="' + x0 + '" y="22" width="' + (X(Math.min(lineas, tope)) - x0) + '" height="18" fill="var(--tq-anil)"/>';
    if (!cabe) s += '<rect x="' + X(tope) + '" y="22" width="' + (X(lineas) - X(tope)) + '" height="18" fill="var(--tq-salsa)"/>' +
      '<rect x="' + X(tope) + '" y="29" width="' + (X(lineas) - X(tope)) + '" height="4" fill="var(--tq-papel)" opacity=".5"/>';
    s += '<text x="' + x0 + '" y="62" font-size="11" fill="var(--tinta-suave)">Plantilla .xls: ' + ctx.fmt(tope) + ' filas por hoja</text>';
    s += '<rect x="' + x0 + '" y="68" width="' + (X(tope) - x0) + '" height="18" fill="var(--tq-papel-sombra)"/>';
    s += '<line x1="' + X(tope) + '" y1="18" x2="' + X(tope) + '" y2="92" stroke="var(--tq-salsa)" stroke-width="2" stroke-dasharray="3 2"/>';
    [0, 50000, 100000].forEach(function (v, i) {
      s += '<line x1="' + X(v) + '" y1="92" x2="' + X(v) + '" y2="96" stroke="var(--tinta-suave)" stroke-width="1"/>' +
        '<text x="' + X(v) + '" y="108" font-size="11" text-anchor="' + (i === 0 ? 'start' : i === 2 ? 'end' : 'middle') + '" fill="var(--tinta-suave)">' + ctx.fmt(v) + '</text>';
    });
    s += '<text x="' + x0 + '" y="126" font-size="11" font-weight="700" fill="var(--tinta-suave)">' + (cabe ? 'Cabe completo.' : 'No cabe: lo que pasa de la línea queda fuera.') + '</text>';
    svg.innerHTML = s; return svg;
  }

  window.CASO_PAGINA = {
    id: '13.3', version: 'pagina-1.0', titulo: 'LOS CASOS QUE NO LLEGARON', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de la pandemia de COVID-19 en Inglaterra. En la revelación aparece, una sola vez, una estimación de las muertes ligadas al error. Trabajamos con documentos públicos; no es consejo médico.');
        ctx.p('Inglaterra, fines de septiembre de 2020. Tu equipo cuida el proceso que, noche tras noche, toma los resultados positivos que envían los laboratorios y los carga al sistema central. De ese sistema salen dos cosas: <b>la cifra diaria que se publica</b> y <b>la lista de personas que el rastreo de contactos tiene que llamar</b>.');
        ctx.p('<b>Tu pregunta:</b> antes de publicar, ¿cómo sabes que en el camino no se quedó ningún positivo?');
        ctx.desplegable('¿Qué es el rastreo de contactos?', ['Rastreo de contactos: a cada persona con positivo se le llama para preguntarle con quién estuvo; a esas personas, sus contactos, se les avisa que se aíslen.']);
        ctx.expediente([['LAS CIFRAS DE DOS SEMANAS', 'El informe semanal oficial: cuántas personas dieron positivo y cuántas pasaron al rastreo.'],
          ['EL ARCHIVO DE UN LABORATORIO', 'Cómo viaja una noche de resultados y dónde se copia. Todavía cerrado.'],
          ['EL CONTEO DEL ASISTENTE', 'Los registros de una noche, laboratorio por laboratorio, con su conclusión. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Datos reales y una parte ilustrativa.</b> Las cifras por semana y por día vienen de documentos oficiales del gobierno británico de 2020. Los archivos de los laboratorios son <b>ilustrativos</b>: sus tamaños reales no son públicos. Lo verás avisado donde aparecen.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('El proceso corre solo y, hasta hoy, no ha marcado ningún error. Te piden <b>una sola revisión diaria</b> para saber que ningún positivo se perdió entre los laboratorios y la cifra publicada.');
        ctx.p('<b>¿Cuál pondrías primero?</b>');
        ctx.apuesta(['Que la cifra del día no se aleje mucho de la de los días anteriores', 'Que el proceso termine cada noche sin ningún mensaje de error',
          'Que los registros que mandó cada laboratorio sean los que se cargaron', 'Que una muestra de casos cargados tenga bien el nombre y la fecha']);
      } },

      { id: 'semanas', titulo: 'LAS CIFRAS DE DOS SEMANAS', render: function (ctx, cuerpo) {
        var a = D.semanas[0], b = D.semanas[1];
        ctx.p('Así quedaron las dos últimas semanas de septiembre en el informe semanal oficial de Inglaterra, publicado el 8 de octubre de 2020.');
        cuerpo.appendChild(ctx.tabla(['Semana', 'Positivos por primera vez', 'Pasaron al rastreo', 'Alcanzados'],
          D.semanas.map(function (s) { return [semana(s), ctx.fmt(s.positivos_primera_vez), ctx.fmt(s.pasaron_al_rastreo), ctx.fmt(s.alcanzados)]; }),
          { caja: 'Tabla del informe semanal' }));
        ctx.desplegable('¿Qué cuenta cada columna?', ['Positivos por primera vez: personas cuya prueba salió positiva por primera vez esa semana.',
          'Pasaron al rastreo: positivos que entraron al sistema de rastreo, donde esperan la llamada. Este paso es automático: nadie tiene que hacer nada para que un positivo entre.',
          'Alcanzados: de los que pasaron al rastreo, a cuántos se logró llamar y pedirles sus contactos.']);
        ctx.p('El informe advierte que las dos primeras columnas no siempre coinciden exactas: alguien puede contarse en una semana y entrar en la siguiente, entre otras razones.', 'nota');
        ctx.calculadora();
        var r2 = ctx.el('div'), r3 = ctx.el('div'), nom = ctx.el('div');
        ctx.reto({ id: 'reto_porcentaje_rastreo', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero',
          pregunta: 'Del 24 al 30 de septiembre, ¿cuántos de cada 100 positivos pasaron al rastreo esa misma semana?',
          etiqueta: 'Tu respuesta (por cada 100, con un decimal)',
          pista: 'Divide los que pasaron al rastreo entre los positivos de esa semana y multiplica por 100.',
          alResponder: paso2, alSaltar: paso2 });
        [r2, r3, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function paso2() {
          if (r2.childNodes.length) return;
          ctx.barras({ categorias: [semana(a), semana(b)], max: 100, decimales: 1,
            series: [{ nombre: 'Pasaron al rastreo por cada 100 positivos', valores: [a.pasaron_al_rastreo / a.positivos_primera_vez * 100, b.pasaron_al_rastreo / b.positivos_primera_vez * 100], color: 'var(--tq-anil)' },
              { nombre: 'Alcanzados por cada 100 que pasaron', valores: [a.alcanzados / a.pasaron_al_rastreo * 100, b.alcanzados / b.pasaron_al_rastreo * 100], color: 'var(--tq-comal)' }],
            pie: 'Escala fija de 0 a 100. Calculado con las cifras del informe.' }, r2);
          r2.appendChild(ctx.el('p', null, 'Los positivos crecieron más de la mitad de una semana a la otra. Los que pasaron al rastreo crecieron mucho menos.'));
          ctx.reto({ id: 'reto_por_que_cae', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion', dentro: r2,
            pregunta: 'En proporción, del 24 al 30 de septiembre pasaron al rastreo muchos menos positivos que la semana anterior. ¿Qué lo explica mejor?',
            opciones: ['Los rastreadores no se dieron abasto: con tantos positivos, llamaron a muchos menos',
              'Miles de positivos de esa semana nunca llegaron a tiempo al sistema de rastreo',
              'Mucha gente dio positivo dos veces y se contó doble entre los positivos de la semana',
              'Muchas personas con positivo no quisieron dar los nombres de sus contactos'],
            pista: 'Mira la barra de alcanzados por cada 100 que pasaron: ¿cambió de una semana a otra? Y relee qué cuenta cada columna.',
            alResponder: paso3, alSaltar: paso3 });
        }
        function paso3() {
          if (r3.childNodes.length) return;
          ctx.reto({ id: 'reto_faltan_semana', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', dentro: r3,
            pregunta: 'Si del 24 al 30 de septiembre hubiera pasado al rastreo la misma proporción de positivos que la semana anterior, ¿cuántas personas más habrían entrado?',
            etiqueta: 'Tu respuesta (personas, redondeada a la centena, sin comas)',
            pista: 'Saca la proporción de la semana del 17 al 23 (pasaron entre positivos), aplícala a los positivos del 24 al 30 y réstale los que sí pasaron.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Contaste lo que entró a un paso del proceso (los positivos) y lo que salió del siguiente (los que pasaron al rastreo), y usaste la semana anterior como lo esperado. Eso es un <b>total de control</b>: contar en la fuente, contar en el destino y explicar la diferencia antes de creerle al resultado. En los equipos de datos también se le dice <b>conciliación de conteos</b>, o «filas que entran contra filas que salen».',
            'La diferencia normal casi nunca es cero: la semana anterior faltaron ' + ctx.fmt(a.positivos_primera_vez - a.pasaron_al_rastreo) + ', unos 12 de cada 100. Por eso se compara contra lo esperado y no contra cero. Lo que detiene la publicación es la diferencia que nadie puede explicar.'],
            ['../../labs/level-5/calidad-procedencia.html', 'Laboratorio: calidad, contratos y procedencia'], nom);
        }
        if (ctx.S.retos.reto_porcentaje_rastreo || (ctx.S.datos._luego || {}).reto_porcentaje_rastreo) paso2();
        if (ctx.S.retos.reto_por_que_cae || (ctx.S.datos._luego || {}).reto_por_que_cae) paso3();
        if (ctx.S.retos.reto_faltan_semana || (ctx.S.datos._luego || {}).reto_faltan_semana) { nombrar(); ctx.listo(); }
      } },

      { id: 'archivo', titulo: 'EL ARCHIVO DE UNA NOCHE', render: function (ctx, cuerpo) {
        var c = lab('C');
        ctx.aviso('<b>Ilustrativo.</b> Los tamaños de los archivos de esta sección y de la siguiente son inventados: los reales no son públicos. Los límites de filas de cada formato sí son los que publica Microsoft.');
        ctx.p('Así viaja una noche de resultados. El laboratorio envía un archivo de texto: una línea de encabezado, con los nombres de las columnas, y una línea por registro. El proceso copia ese archivo a una plantilla de hoja de cálculo y desde la plantilla lo carga al sistema central.');
        ctx.desplegable('¿Qué es un archivo de texto con columnas?', ['Archivo CSV: texto plano en el que cada línea es un registro y las columnas se separan con comas. Puede tener tantas líneas como mande el laboratorio.',
          'Plantilla: un archivo de hoja de cálculo ya preparado, con sus columnas, al que se copian los datos.']);
        ctx.p('La plantilla está guardada en un formato antiguo. Cada formato tiene un máximo de filas por hoja:');
        cuerpo.appendChild(ctx.tabla(['Formato', 'Filas por hoja'], [['.xls (Excel 2003 y anteriores)', ctx.fmt(limite('xls'))], ['.xlsx (formato actual)', ctx.fmt(limite('xlsx'))]]));
        ctx.p('En la plantilla, la primera fila también es el encabezado.', 'nota');
        ctx.h3('MUEVE EL TAMAÑO DEL ARCHIVO');
        var et = ctx.el('label', 'campo'), r = ctx.el('input'), zona = ctx.el('div');
        r.type = 'range'; r.min = 10000; r.max = 100000; r.step = 5000; r.value = ctx.datos.prueba || 30000; r.style.width = '100%';
        var span = ctx.el('span'); et.appendChild(span); et.appendChild(r); cuerpo.appendChild(et); cuerpo.appendChild(zona);
        function mover() {
          var v = +r.value; ctx.datos.prueba = v; ctx.guardar();
          span.textContent = 'Registros en un archivo de prueba: ' + ctx.fmt(v);
          r.setAttribute('aria-valuetext', ctx.fmt(v) + ' registros');
          zona.innerHTML = ''; zona.appendChild(filas(ctx, v));
        }
        r.addEventListener('input', mover);
        r.addEventListener('change', function () { ctx.registrar('probar_tamano', { registros: +r.value }); });
        mover();
        ctx.h3('LA NOCHE DEL LABORATORIO C');
        ctx.p('Esta noche, el laboratorio C envió un archivo con <b>' + ctx.fmt(c.registros_en_archivo) + ' registros</b> más su encabezado. El proceso terminó como siempre y reportó la carga como completa.');
        ctx.calculadora();
        var despues = ctx.el('div');
        ctx.reto({ id: 'reto_filas_fuera', titulo: '★★ RETO 4', dificultad: 2, tipo: 'numero',
          pregunta: '¿Cuántos registros del archivo del laboratorio C quedaron fuera de la plantilla?',
          etiqueta: 'Tu respuesta (registros, sin comas)',
          pista: 'De las filas de una hoja .xls, una es el encabezado. Resta a los registros del archivo los que sí caben.',
          alResponder: seguir, alSaltar: seguir });
        cuerpo.appendChild(despues);
        function seguir() {
          if (despues.childNodes.length) return;
          despues.appendChild(ctx.el('p', null, 'En este ejercicio, el proceso no se queja: copia lo que cabe y sigue. Sumar lo que quedó cargado no lo delata, porque esa suma ya viene recortada. Lo delata el mismo total de control de la sección anterior, ahora archivo por archivo: contar en el archivo original y en la plantilla.'));
          ctx.listo();
        }
        if (ctx.S.retos.reto_filas_fuera || (ctx.S.datos._luego || {}).reto_filas_fuera) seguir();
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Cada mañana, alguien tiene que hacer ese conteo para todos los laboratorios. Se lo vas a encargar al asistente, que escribe consultas SQL. Estas son las tablas que tiene la base:');
        cuerpo.appendChild(ctx.tabla(['Tabla', 'Qué guarda'], [['archivos_recibidos', 'Una fila por registro de cada archivo, tal como lo envió el laboratorio'],
          ['plantilla_cargada', 'Una fila por registro que quedó en la plantilla'], ['sistema_central', 'Una fila por registro que entró al sistema central']], { caja: 'Tablas de la base' }));
        ctx.p('Primero, <b>escribe el encargo</b>: qué quieres, con qué datos, cómo sabrás que está bien y qué no debe hacer.');
        ctx.campo({ id: 'quiero', etiqueta: 'Qué quiero', renglones: 2, max: 300 });
        ctx.campo({ id: 'datos', etiqueta: 'Con qué datos', renglones: 2, max: 300 });
        ctx.campo({ id: 'bien', etiqueta: 'Cómo sabré que está bien', renglones: 2, max: 300 });
        ctx.campo({ id: 'no', etiqueta: 'Qué no debe hacer', renglones: 2, max: 300 });
        var g, resto = ctx.el('div');
        ctx.boton('ENVIAR EL ENCARGO', function () {
          var d = ctx.datos;
          if (!(d.quiero || '').trim() || !(d.bien || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Escribe al menos qué quieres y cómo sabrás que está bien.'; return; }
          var texto = '1) Quiero: ' + d.quiero.trim() + ' 2) Datos: ' + (d.datos || '').trim() + ' 3) Sabré que está bien si: ' + d.bien.trim() + ' 4) No debe: ' + (d.no || '').trim();
          ctx.marcarGuardado(g, ctx.responder('encargo', texto, 'delegar')); abrir();
        });
        g = ctx.guardado(); cuerpo.appendChild(resto);
        function abrir() {
          if (resto.childNodes.length) return;
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su conteo de la noche. Puede tener un error. Revísalo antes de dar la carga por buena.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'CONTEO DEL ASISTENTE: REGISTROS POR LABORATORIO'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, 'Las consultas que usó:'));
          var pre = ctx.el('pre'); pre.tabIndex = 0; pre.setAttribute('role', 'region'); pre.setAttribute('aria-label', 'Consultas del asistente, desplazable');
          pre.style.cssText = 'overflow-x:auto;white-space:pre;font-size:.82rem;line-height:1.45;padding:8px;margin:6px 0;border:1px solid var(--tq-papel-sombra)';
          pre.textContent = '-- lo que envió cada laboratorio\nSELECT laboratorio, COUNT(*) AS en_archivo\nFROM plantilla_cargada\nGROUP BY laboratorio;\n\n-- lo que entró al sistema\nSELECT laboratorio, COUNT(*) AS cargados\nFROM sistema_central\nGROUP BY laboratorio;';
          pz.appendChild(pre);
          var tot = 0;
          var filasT = D.archivos.map(function (x) { tot += x.registros_cargados; return [x.laboratorio, ctx.fmt(x.registros_cargados), ctx.fmt(x.registros_cargados), '0']; });
          filasT.push(['Total', ctx.fmt(tot), ctx.fmt(tot), '0']);
          pz.appendChild(ctx.tabla(['Laboratorio', 'En archivo', 'Cargados', 'Diferencia'], filasT, { caja: 'Conteo del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: los cinco laboratorios cuadran. ' + ctx.fmt(tot) + ' registros en los archivos y ' + ctx.fmt(tot) + ' en el sistema; diferencia total, 0. La carga de la noche está completa y la cifra se puede publicar.'));
          pz.appendChild(ctx.el('p', 'nota', 'Laboratorios y cifras ilustrativos.'));
          resto.appendChild(pz);
          ctx.desplegable('¿Cómo se lee una consulta SQL?', ['SELECT: qué columnas quiero ver.', 'COUNT(*): cuántas filas hay.', 'FROM: de qué tabla se cuentan.', 'GROUP BY laboratorio: un conteo por cada laboratorio.'], resto);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var lib, A = lab('A');
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('CONTAR LOS ARCHIVOS ORIGINALES', function () {
            anotar('originales', 'Tabla archivos_recibidos, registros por laboratorio: ' + D.archivos.map(function (x) { return x.laboratorio + ': ' + ctx.fmt(x.registros_en_archivo); }).join(' · ') + '.');
          }, 'sec', f);
          ctx.boton('SUMAR LA COLUMNA DE CARGADOS', function () { anotar('suma', 'Los cargados de los cinco laboratorios suman ' + ctx.fmt(tot) + ': igual que el total del asistente.'); }, 'sec', f);
          ctx.boton('REVISAR A MANO EL LABORATORIO A', function () { anotar('caso_a', 'Laboratorio A: ' + ctx.fmt(A.registros_en_archivo) + ' registros en su archivo original y ' + ctx.fmt(A.registros_cargados) + ' en el sistema. Cuadra.'); }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_consulta', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Dónde está el error del conteo del asistente?',
            opciones: ['Contó la columna «en archivo» en la plantilla: así el archivo de C ya llegaba recortado',
              'Sumó mal la columna de cargados: el total no coincide con la suma de los cinco laboratorios',
              'Agrupó por laboratorio cuando debía agrupar por noche: mezcló registros de varios días',
              'No tiene ningún error: cada laboratorio y el total cuadran, como dice su conclusión'],
            pista: 'Compara el conteo del laboratorio C con su archivo original, y lee de qué tabla sale cada columna.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_consulta && !(ctx.S.datos._luego || {}).reto_error_consulta && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar en el conteo de la noche y qué encontraste. Busca dos comprobaciones que no salgan de la misma tabla.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('La dirección del equipo te pide una decisión para el proceso de cada noche: <b>qué control se exige antes de publicar la cifra y pasar los positivos al rastreo</b>. Una decisión firmada dice qué decides, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['Publicar solo cuando los registros cargados cuadren con los que mandó cada laboratorio',
          'Cambiar la plantilla al formato nuevo, que admite más de un millón de filas por hoja',
          'Publicar como siempre y revisar cada semana los saltos raros de la cifra diaria', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para el equipo', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'nocuadra', etiqueta: 'Qué haría la noche en que el control no cuadre', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase para el equipo. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Para el equipo: ' + d.frase.trim() + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. Si no cuadra: ' + (d.nocuadra || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        var total = D.no_reportados.reduce(function (s, x) { return s + x.casos_no_incluidos; }, 0);
        ctx.h3('LO QUE PASO EN OCTUBRE DE 2020');
        cuerpo.appendChild(ctx.lista([
          'La noche del viernes 2 de octubre se detectó un problema técnico en la carga de los resultados positivos.',
          '4 de octubre: Public Health England informó que ' + ctx.fmt(total) + ' casos del 25 de septiembre al 2 de octubre habían quedado fuera de las cifras diarias. La causa que dio: algunos archivos de resultados positivos pasaron del tamaño máximo que admitía la carga.',
          'Todos los casos pendientes pasaron al rastreo antes de la 1 de la mañana del 3 de octubre. Las personas con positivo sí habían recibido su resultado de la forma normal.',
          '5 de octubre: el secretario de Salud dijo en la Cámara de los Comunes que la falla estaba en la transferencia automática de archivos de los laboratorios y que surgió en un sistema heredado de Public Health England.',
          'La solución inmediata: dividir los archivos grandes antes de cargarlos.']));
        ctx.h3('CASOS QUE NO ENTRARON, POR DIA');
        ctx.barras({ categorias: D.no_reportados.map(function (x) { return dia(x.fecha_reporte_esperada); }), max: 5000, decimales: 0,
          series: [{ nombre: 'Casos no incluidos', valores: D.no_reportados.map(function (x) { return x.casos_no_incluidos; }), color: 'var(--tq-salsa)' }],
          pie: 'Por día en que debieron publicarse, en escala fija de 0 a 5,000. Suman ' + ctx.fmt(total) + '. Comunicado de Public Health England, 4 de octubre de 2020.' });
        ctx.p('Compáralo con tu cuenta de las semanas: el informe semanal dice que unos 11,000 positivos que debían pasar al rastreo del 24 al 30 de septiembre no entraron hasta la semana siguiente.');
        ctx.verificado('COVID EN INGLATERRA · VERIFICADO', [
          ['EL FORMATO', 'Los comunicados oficiales hablaron de un «tamaño máximo de archivo» y de un sistema heredado; no nombraron el programa. Medios y analistas reportaron que los archivos de texto de los laboratorios se pasaban a plantillas de Excel en el formato antiguo .xls, de unas 65,000 filas, que alcanzaban para unos 1,400 casos. Un artículo de PNAS (2021) lo describe igual: los casos se truncaron al llegar a un límite de filas.'],
          ['EL COSTO', 'Fetzer y Graeber (PNAS, 2021) calculan que unos 48,000 contactos cercanos no se rastrearon a tiempo. Con el error como experimento natural, estiman entre 126,836 y 185,188 infecciones reportadas adicionales y entre 1,521 y 2,049 muertes adicionales por COVID-19 en las seis semanas siguientes. Es una estimación con supuestos, no un conteo.'],
          ['LAS COMPROBACIONES', 'Public Health England dijo que el proceso ya tenía comprobaciones automáticas y manuales. Aun así, el corte duró ocho días. Qué contaba cada comprobación no se hizo público.'],
          ['EL LIMITE', 'Las 65,536 filas por hoja del .xls estaban documentadas; el .xlsx admite 1,048,576. Un formato más grande mueve el límite, pero no avisa cuando un archivo se pierde por otra razón.'],
          ['LO QUE NO SE SABE', 'Cuántos registros traía cada archivo, cuántas filas ocupaba cada caso y cómo estaban hechas las comprobaciones. Ningún documento oficial consultado nombra el formato.']]);
        var m = /^Decido: (.+?)\. Para el equipo/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Cada pieza hizo lo que tenía programado: el laboratorio envió, la plantilla copió lo que cabía y el sistema cargó lo que recibió. El hueco quedó entre una pieza y otra, y solo un conteo en los dos lados lo hace visible.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En Inglaterra, 2020'], [
          ['La caja registra 120 órdenes en el día', 'Los laboratorios envían sus positivos cada noche'],
          ['La cocina dice que sacó 112: el total de la caja no avisa que faltan 8', 'El sistema cargó menos de los que llegaron, y la suma de lo cargado no lo delataba'],
          ['Don Juan cuenta en la caja y en la cocina antes de cerrar', 'Contar en el archivo original y en el sistema antes de publicar']]));
        ctx.cierre({ codigo: '13.3', pregunta: 'Piensa en un paso de tu trabajo donde los datos pasan de un lugar a otro: un archivo que se importa, un reporte que se copia, una consulta que alimenta un tablero. ¿<b>Qué contarías en los dos lados</b>? ¿<b>Qué diferencia te haría detenerte</b>?',
          etiqueta: 'Mi decisión: qué contaría en los dos lados y cuándo me detendría',
          frase: '¿Cómo lo verifico? Cuando los datos pasan de un lugar a otro, cuenta en la fuente y en el destino y explica la diferencia antes de publicar.' });
        ctx.desplegable('Glosario', [
          'Total de control: contar los registros en la fuente y en el destino y explicar la diferencia.',
          'Conciliación de conteos: otro nombre del total de control; se usa al comparar dos sistemas.',
          'Rastreo de contactos: llamar a cada persona con positivo para avisar a quienes estuvieron con ella.',
          'Archivo CSV: texto plano con una línea por registro y columnas separadas por comas.',
          'Encabezado: la primera fila, con los nombres de las columnas; no es un registro.',
          'Plantilla: archivo de hoja de cálculo ya preparado al que se copian los datos.',
          'Formatos .xls y .xlsx: el antiguo admite 65,536 filas por hoja; el actual, 1,048,576.',
          'Consulta SQL: una pregunta escrita para una base de datos; COUNT(*) cuenta filas.']);
        ctx.desplegable('Fuentes', [
          ['https://www.gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases', 'Public Health England (4 oct 2020): los 15,841 casos, la tabla por día y la causa que dio.'],
          ['https://www.gov.uk/government/publications/nhs-test-and-trace-england-and-coronavirus-testing-uk-statistics-24-september-to-30-september-2020/weekly-statistics-for-nhs-test-and-trace-england-and-coronavirus-testing-uk-24-september-to-30-september', 'NHS Test and Trace, informe semanal del 24 al 30 sep (8 oct 2020): las cifras de las dos semanas y los unos 11,000.'],
          ['https://hansard.parliament.uk/Commons/2020-10-05/debates/3DFBFED6-4B2E-4E70-9658-9D66EFB1E5DF/Covid-19Update', 'Hansard, Cámara de los Comunes (5 oct 2020): la declaración del secretario de Salud.'],
          ['https://support.microsoft.com/en-us/office/what-to-do-if-a-data-set-is-too-large-for-the-excel-grid-976e6a34-9756-48f4-828c-ca80b3d0e15c', 'Microsoft: filas por hoja de .xls y .xlsx.'],
          ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8380024', 'Fetzer y Graeber (2021), PNAS 118(33): el límite de filas, los contactos y la estimación del costo.'],
          ['https://theconversation.com/why-you-should-never-use-excel-to-count-coronavirus-cases-147681', 'Paul Clough, The Conversation (7 oct 2020): las plantillas .xls según lo reportado.']
        ]);
      } }
    ]
  };
})();
