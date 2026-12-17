/* Caso 6.2 · La terapia hormonal en la menopausia — se resuelve en la página (docs/casos-pagina/6-2-terapia-hormonal-whi.md).
   Caso de «el costo del error», formato corto (~22 min), clase 7 (Módulo 4 · Comparaciones justas). DATOS REALES (datos.js):
   el estudio de las enfermeras (Grodstein et al. 1996; Hernán et al. 2008, tabla 2) y el ensayo WHI (JAMA 2002, tablas 1 a 3).
   Caso de salud: no es una recomendación sobre tratamientos; sin humor sobre las pacientes. Las claves de los retos viven
   solo en la base. Regla: la herramienta se nombra en «Quién estaba en cada grupo», después de su reto. */
(function () {
  'use strict';
  var D = window.TerapiaHormonal;
  var RASGOS = { edad: 'Edad (años, media)', fumaban: 'Fumaban (%)', presion_alta: 'Presión alta (%)', diabetes: 'Diabetes (%)', imc_30_o_mas: 'IMC de 30 o más (%)' };
  var COLS = { nhs: ['Empezaron la terapia', 'No la empezaron'], whi: ['Terapia', 'Placebo'] };
  var NOMBRE = { nhs: 'ESTUDIO DE LAS ENFERMERAS', whi: 'ENSAYO WHI' };
  function filas(estudio) { return D.grupos.filter(function (g) { return g.estudio === estudio; }); }
  function f1(v) { return v.toFixed(1); }
  function coronaria() { return D.whi.filter(function (x) { return x.desenlace === 'enfermedad_coronaria'; })[0]; }

  /* Gráfica de mancuernas: los rasgos en porcentaje, con terapia contra sin terapia, en escala fija de 0 a 40 %. */
  function mancuernas(estudio) {
    var ns = 'http://www.w3.org/2000/svg', W = 320, x0 = 112, x1 = 306, y0 = 40, paso = 40;
    var rs = filas(estudio).filter(function (g) { return g.unidad === '%'; }), H = y0 + rs.length * paso + 6;
    var X = function (v) { return x0 + v / 40 * (x1 - x0); };
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', NOMBRE[estudio].toLowerCase() + ': ' + rs.map(function (g) {
      return RASGOS[g.rasgo] + ', ' + COLS[estudio][0].toLowerCase() + ' ' + f1(g.con_terapia) + ', ' + COLS[estudio][1].toLowerCase() + ' ' + f1(g.sin_terapia);
    }).join('; ') + '.');
    svg.style.width = '100%'; svg.style.maxWidth = '560px';
    var s = '<rect x="4" y="6" width="11" height="11" fill="var(--tq-comal)"/><text x="20" y="15" font-size="11" fill="var(--tinta-suave)">' + COLS[estudio][0] + '</text>' +
      '<circle cx="186" cy="11.5" r="6" fill="var(--tq-anil)"/><text x="197" y="15" font-size="11" fill="var(--tinta-suave)">' + COLS[estudio][1] + '</text>';
    [0, 10, 20, 30, 40].forEach(function (v) {
      s += '<line x1="' + X(v) + '" y1="' + (y0 - 10) + '" x2="' + X(v) + '" y2="' + (H - 6) + '" stroke="var(--tq-papel-sombra)" stroke-width="1"/>' +
        '<text x="' + X(v) + '" y="' + (y0 - 13) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">' + v + '%</text>';
    });
    rs.forEach(function (g, i) {
      var y = y0 + 12 + i * paso, a = X(g.con_terapia), b = X(g.sin_terapia);
      s += '<text x="4" y="' + (y + 4) + '" font-size="11" fill="var(--tinta-suave)">' + RASGOS[g.rasgo].replace(' (%)', '') + '</text>';
      s += '<line x1="' + a + '" y1="' + y + '" x2="' + b + '" y2="' + y + '" stroke="var(--tinta-suave)" stroke-width="3"/>';
      s += '<rect x="' + (a - 6) + '" y="' + (y - 6) + '" width="12" height="12" fill="var(--tq-comal)"/>';
      s += '<circle cx="' + b + '" cy="' + y + '" r="6" fill="var(--tq-anil)"/>';
      s += '<text x="' + a + '" y="' + (y - 10) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">' + f1(g.con_terapia) + '</text>';
      s += '<text x="' + b + '" y="' + (y + 19) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">' + f1(g.sin_terapia) + '</text>';
    });
    svg.innerHTML = s; return svg;
  }
  /* Tabla de un estudio: rasgo, las dos columnas y (si hay fn) un botón por fila para marcarla. */
  function tablaGrupos(ctx, estudio, invertir, fn) {
    var c = COLS[estudio], cab = ['Rasgo', invertir ? c[1] : c[0], invertir ? c[0] : c[1]];
    if (fn) cab.push('¿Parecidos?');
    return ctx.tabla(cab, filas(estudio).map(function (g) {
      var a = f1(g.con_terapia), b = f1(g.sin_terapia), f = [RASGOS[g.rasgo], invertir ? b : a, invertir ? a : b];
      if (fn) f.push(fn(g));
      return f;
    }), { caja: NOMBRE[estudio] === 'ENSAYO WHI' ? 'Tabla del ensayo WHI' : 'Tabla del estudio de las enfermeras' });
  }

  window.CASO_PAGINA = {
    id: '6.2', version: 'pagina-1.0', titulo: 'LA TERAPIA HORMONAL', intro: './', minutos: 22,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Caso de salud.</b> Trabajamos con estudios publicados sobre la terapia hormonal después de la menopausia. <b>No es una recomendación sobre tratamientos:</b> cada decisión de salud se toma con un médico, y la evidencia se ha seguido matizando desde 2002.');
        ctx.p('Un comité tiene que responder una pregunta: <b>¿la terapia con estrógeno y progestina previene enfermedades del corazón en mujeres sanas después de la menopausia?</b> Sobre la mesa hay dos estudios.');
        ctx.expediente([['EL ESTUDIO DE LAS ENFERMERAS', 'Decenas de miles de enfermeras de EE. UU. seguidas por cuestionario durante años.'],
          ['EL SEGUNDO ESTUDIO', 'Otro estudio con la misma terapia, en mujeres de 50 a 79 años. Cerrado.'],
          ['LAS TABLAS DE CADA GRUPO', 'Quién estaba en cada grupo, rasgo por rasgo. Todavía cerradas.'],
          ['LA COMPARACION DEL ASISTENTE', 'Los dos estudios lado a lado, con una conclusión. Todavía no la abres.', true]]);
        ctx.aviso('<b>Datos reales.</b> Las cifras vienen de los artículos publicados: Grodstein y colegas (NEJM, 1996), el ensayo WHI (JAMA, 2002) y un reanálisis de Hernán y colegas (Epidemiology, 2008). Ninguna está simulada.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('En el estudio de las enfermeras, las que usaban estrógeno con progestina tuvieron menos de la mitad de eventos coronarios (infartos y muertes por enfermedad coronaria) que las que no usaban hormonas.');
        ctx.p('Un segundo estudio probó la misma terapia en 16,608 mujeres. <b>¿Qué crees que encontró?</b>');
        ctx.apuesta(['Menos enfermedad coronaria con la terapia, como en las enfermeras', 'Ninguna diferencia clara entre la terapia y el placebo',
          'Más enfermedad coronaria con la terapia que con el placebo', 'No sé: necesito ver cómo se formó cada grupo']);
      } },

      { id: 'resultados', titulo: 'LOS DOS ESTUDIOS', render: function (ctx, cuerpo) {
        var nhs = D.estudios[0], whi = D.estudios[1], c = coronaria();
        ctx.p('Se abren los dos estudios. Míralos lado a lado.');
        cuerpo.appendChild(ctx.tabla(['', 'Estudio de las enfermeras', 'Ensayo WHI'], [
          ['Publicado', 'NEJM, agosto de 1996', 'JAMA, julio de 2002'],
          ['Mujeres', ctx.fmt(nhs.mujeres) + ' enfermeras de 30 a 55 años al empezar', ctx.fmt(whi.mujeres) + ' mujeres de 50 a 79 años'],
          ['Cómo se formaron los grupos', 'El estudio no daba hormonas: solo registraba en el cuestionario quién las usaba', 'Un sorteo decidía quién recibía la terapia y quién un placebo, una pastilla sin hormonas'],
          ['Seguimiento', 'Hasta 16 años', '5.2 años en promedio'],
          ['Resultado coronario', 'RR ' + nhs.valor + ' (IC 95%: ' + nhs.ic95_inf + ' a ' + nhs.ic95_sup + ')', 'HR ' + whi.valor + ' (IC 95%: ' + whi.ic95_inf + ' a ' + whi.ic95_sup + ')'],
          ['Cómo se lee', 'Menos de la mitad del riesgo de las que no usaban hormonas', 'Un 29% más de riesgo que con el placebo']], { caja: 'Los dos estudios lado a lado' }));
        ctx.p('El 0.39 de las enfermeras ya está ajustado por otros factores de riesgo que el estudio medía.', 'nota');
        ctx.desplegable('¿Qué son RR, HR e IC?', ['RR (riesgo relativo) y HR (razón de riesgos): cuántas veces más o menos eventos hay en un grupo que en otro. 1 es igual; 0.39 es menos de la mitad; 1.29 es 29% más.',
          'IC 95% (intervalo de confianza): el rango de valores compatibles con los datos. Si no incluye el 1, la diferencia difícilmente es puro azar.']);
        ctx.h3('LOS EVENTOS DEL ENSAYO');
        cuerpo.appendChild(ctx.tabla(['Grupo', 'Mujeres', 'Eventos coronarios'], [
          ['Con terapia', ctx.fmt(8506), String(c.eventos_terapia)], ['Con placebo', ctx.fmt(8102), String(c.eventos_placebo)]]));
        ctx.calculadora();
        var desp = ctx.el('div');
        ctx.reto({ id: 'reto_eventos_por_mil', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero',
          pregunta: 'En el ensayo, ¿cuántos eventos coronarios hubo por cada 1,000 mujeres del grupo con terapia, en todo el seguimiento?',
          etiqueta: 'Tu respuesta (un número con un decimal)',
          pista: 'Divide los eventos del grupo con terapia entre las mujeres de ese grupo y multiplica por 1,000.',
          alResponder: despues, alSaltar: despues });
        cuerpo.appendChild(desp);
        function despues() {
          if (desp.childNodes.length) return;
          ctx.barras({ categorias: ['Con terapia', 'Con placebo'], max: 0.4, decimales: 2,
            series: [{ nombre: 'Mujeres con un evento coronario al año (%)', valores: [c.pct_anual_terapia, c.pct_anual_placebo], color: 'var(--tq-comal)' }],
            pie: 'Porcentaje anual publicado en el artículo (tabla 2), en escala de 0 a 0.4%.' }, desp);
          desp.appendChild(ctx.el('p', null, 'La misma terapia, dos resultados opuestos. Antes de elegir uno, falta ver quién estaba en cada grupo.'));
          ctx.listo();
        }
        if (ctx.S.retos.reto_eventos_por_mil || (ctx.S.datos._luego || {}).reto_eventos_por_mil) despues();
      } },

      { id: 'grupos', titulo: 'QUIEN ESTABA EN CADA GRUPO', render: function (ctx, cuerpo) {
        ctx.p('Los dos estudios hablan de la misma terapia y dicen lo contrario. Antes de creerle a uno, mira <b>quién estaba en cada grupo</b> antes de empezar.');
        if (!ctx.datos.ver) ctx.datos.ver = 'nhs';
        var ver = ctx.datos.ver, graf = ctx.el('div');
        ctx.opciones({ lista: [['nhs', 'Estudio de las enfermeras'], ['whi', 'Ensayo WHI']], clave: 'ver', clase: 'zonas', etiqueta: 'Qué estudio ver en la gráfica',
          alCambiar: function (v) { if (v[0]) { ver = v[0]; pintar(); ctx.anunciar('Gráfica: ' + NOMBRE[ver].toLowerCase() + '.'); } } });
        cuerpo.appendChild(graf);
        function pintar() { graf.innerHTML = ''; graf.appendChild(mancuernas(ver)); }
        pintar();
        ctx.p('Cuadro: con terapia. Círculo: sin terapia. Mientras más lejos están, más distintos eran los grupos en ese rasgo.', 'nota');
        ctx.h3('MARCA CADA FILA');
        ctx.p('En cada tabla, marca si los dos grupos se parecen o son distintos en ese rasgo. No hay respuesta guardada: es tu lectura.');
        var marcas = ctx.datos.marcas = ctx.datos.marcas || {};
        function boton(estudio) {
          return function (g) {
            var k = estudio + ':' + g.rasgo, b = ctx.el('button', 'btn sec', marcas[k] || 'MARCAR'); b.type = 'button';
            b.setAttribute('aria-label', 'Marcar ' + RASGOS[g.rasgo] + ' en ' + NOMBRE[estudio].toLowerCase() + ': ' + (marcas[k] || 'sin marcar'));
            b.addEventListener('click', function () {
              marcas[k] = marcas[k] === 'PARECIDOS' ? 'DISTINTOS' : 'PARECIDOS'; ctx.guardar();
              b.textContent = marcas[k]; b.setAttribute('aria-label', 'Marcar ' + RASGOS[g.rasgo] + ' en ' + NOMBRE[estudio].toLowerCase() + ': ' + marcas[k]);
              ctx.registrar('marcar_fila', { estudio: estudio, rasgo: g.rasgo, marca: marcas[k] }); paso2();
            });
            return b;
          };
        }
        ctx.h3('ESTUDIO DE LAS ENFERMERAS');
        cuerpo.appendChild(tablaGrupos(ctx, 'nhs', false, boton('nhs')));
        ctx.p('Reanálisis de Hernán y colegas (2008, tabla 2): las enfermeras que empezaban la terapia contra las que no, ciclo por ciclo del cuestionario, de 1982 a 2000.', 'nota');
        ctx.h3('ENSAYO WHI');
        cuerpo.appendChild(tablaGrupos(ctx, 'whi', false, boton('whi')));
        ctx.p('Tabla 1 del artículo de 2002: cómo eran los dos grupos antes de empezar la terapia o el placebo.', 'nota');
        ctx.desplegable('¿Qué es el IMC?', ['IMC (índice de masa corporal): el peso en kilos entre la estatura en metros al cuadrado. Un IMC de 30 o más se considera obesidad.']);
        var cont = ctx.el('p', 'nota'); cont.setAttribute('role', 'status'); cuerpo.appendChild(cont);
        var r2 = ctx.el('div'), r3 = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        [r2, r3, r4, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function paso2() {
          var n = Object.keys(marcas).length;
          cont.textContent = n < 10 ? 'Llevas ' + n + ' de 10 filas marcadas.' : 'Marcaste las 10 filas.';
          if (n < 10 || r2.childNodes.length) return;
          r2.appendChild(ctx.el('p', null, 'Ahora mide las diferencias tú.'));
          ctx.calculadora(r2);
          ctx.reto({ id: 'reto_fumadoras_puntos', titulo: '★ RETO 2', dificultad: 1, tipo: 'numero', dentro: r2,
            pregunta: 'Entre las enfermeras, ¿cuántos puntos porcentuales más fumaban las que no empezaron la terapia que las que sí?',
            etiqueta: 'Tu respuesta (puntos porcentuales, con un decimal)',
            pista: 'Busca la fila «Fumaban» de la tabla de las enfermeras y resta las dos columnas.',
            alResponder: paso3, alSaltar: paso3 });
        }
        function paso3() {
          if (r3.childNodes.length) return;
          ctx.reto({ id: 'reto_ensayo_diferencia', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', dentro: r3,
            pregunta: 'En el ensayo, de las cuatro filas en porcentaje, ¿cuál es la diferencia más grande entre terapia y placebo, en puntos porcentuales?',
            etiqueta: 'Tu respuesta (puntos porcentuales, con un decimal)',
            pista: 'Resta las dos columnas en cada fila en porcentaje del ensayo (sin el signo) y quédate con la mayor.',
            alResponder: paso4, alSaltar: paso4 });
        }
        function paso4() {
          if (r4.childNodes.length) return;
          ctx.reto({ id: 'reto_por_que_difieren', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: r4,
            pregunta: '¿Qué explica mejor que el estudio de las enfermeras y el ensayo no coincidan?',
            opciones: ['Las que empezaban la terapia ya eran distintas antes de tomarla: más jóvenes y con menos riesgo',
              'Con tantas mujeres en el estudio, cualquier diferencia que aparezca tiene que deberse a la terapia',
              'Los dos tienen razón: la terapia protege a unas mujeres y daña a otras, repartidas al azar',
              'El ensayo se detuvo antes de lo planeado, así que su resultado no debería contar todavía'],
            pista: 'Compara cuánto se separan los dos grupos en la tabla de las enfermeras y en la del ensayo, antes de que nadie tomara la terapia.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Pusiste lado a lado quién estaba en cada grupo <b>antes</b> de comparar resultados. Entre las enfermeras, las que empezaban la terapia eran más jóvenes y fumaban menos, con menos presión alta, diabetes y obesidad: factores de riesgo del corazón. Un rasgo que influye a la vez en quién recibe algo y en el resultado es una <b>variable de confusión</b> (un <b>confusor</b>), como el departamento en Berkeley.',
            'Que quienes eligen un tratamiento para prevenir algo sean, desde antes, personas con menos riesgo tiene nombre: <b>sesgo de la usuaria sana</b> (en inglés, <i>healthy user bias</i>). Ajustar por lo que se midió ayuda, pero no corrige lo que nadie midió.',
            'En el ensayo, el sorteo dejó los dos grupos casi iguales, también en lo que nadie midió. Eso es un <b>ensayo aleatorizado</b>: la forma más directa de hacer una comparación justa.'],
            ['../../labs/level-4/confusion.html', 'Laboratorio: confusión'], nom);
        }
        paso2();
        if (ctx.S.retos.reto_fumadoras_puntos || (ctx.S.datos._luego || {}).reto_fumadoras_puntos) paso3();
        if (ctx.S.retos.reto_ensayo_diferencia || (ctx.S.datos._luego || {}).reto_ensayo_diferencia) paso4();
        if (ctx.S.retos.reto_por_que_difieren) { nombrar(); ctx.listo(); } else if ((ctx.S.datos._luego || {}).reto_por_que_difieren) ctx.listo();
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('El comité quiere un resumen de las dos tablas para su reunión. Se lo vas a encargar al asistente. Primero, <b>escribe el encargo</b>: qué quieres, con qué datos, cómo sabrás que está bien y qué no debe hacer.');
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
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió esta comparación. Puede tener un error. Revísala antes de llevarla al comité.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'COMPARACION DEL ASISTENTE: QUIEN ESTABA EN CADA GRUPO'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, 'Estudio de las enfermeras'));
          pz.appendChild(tablaGrupos(ctx, 'nhs', true));
          pz.appendChild(ctx.el('p', null, 'Ensayo WHI'));
          pz.appendChild(tablaGrupos(ctx, 'whi', false));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: entre las enfermeras, las que empezaron la terapia eran mayores y tenían más factores de riesgo. Si aun así tuvieron menos eventos coronarios, la terapia protege todavía más de lo que parece. Recomiendo usar el estudio de las enfermeras: es más grande y siguió a las mujeres durante más años.'));
          resto.appendChild(pz);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var nhs = filas('nhs'), whi = filas('whi'), lib;
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('BUSCAR LA EDAD EN LA TABLA ORIGINAL', function () { anotar('edad', 'Tabla original de las enfermeras: las que empezaron tenían ' + f1(nhs[0].con_terapia) + ' años en promedio; las que no, ' + f1(nhs[0].sin_terapia) + '.'); }, 'sec', f);
          ctx.boton('BUSCAR CUANTAS FUMABAN EN CADA GRUPO', function () { anotar('fumaban', 'Fumaban ' + f1(nhs[1].con_terapia) + '% de las enfermeras que empezaron y ' + f1(nhs[1].sin_terapia) + '% de las que no; en el ensayo, ' + f1(whi[1].con_terapia) + '% en cada grupo.'); }, 'sec', f);
          ctx.boton('REVISAR DE DONDE SALE CADA COLUMNA', function () { anotar('fuente', 'Hernán y colegas, tabla 2: primera columna, 7,258 registros de enfermeras que empezaron; segunda, 141,002 de las que no.'); }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_columnas', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Dónde está el error de la comparación del asistente?',
            opciones: ['Invirtió las columnas de las enfermeras: lo de las que no empezaron quedó como de las que sí',
              'Copió mal los porcentajes del ensayo: en el grupo con terapia fumaban muchas más mujeres',
              'Comparó bien las tablas, pero las enfermeras eran muy pocas para concluir algo sobre ellas',
              'No tiene ningún error: las cifras y la conclusión coinciden con las dos tablas originales'],
            pista: 'Compara la edad y el tabaco de la tabla del asistente con los de la tabla original, columna por columna.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_columnas && !(ctx.S.datos._luego || {}).reto_error_columnas && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar en la comparación y qué encontraste. Busca dos comprobaciones distintas.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('El comité te pide una decisión: <b>qué evidencia usar para responder si la terapia previene enfermedades del corazón</b>. Una decisión firmada dice qué decides, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['Usar el ensayo para decidir sobre prevenir infartos; el estudio de las enfermeras, solo como pista',
          'Usar el estudio de las enfermeras: siguió a más mujeres durante más años',
          'Promediar los dos estudios y recomendar la terapia con cautela', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para el comité', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'pedir', etiqueta: 'Qué dato pediría antes de usar un estudio donde cada quien eligió', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase para el comité. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Para el comité: ' + d.frase.trim() + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. Dato que pediría: ' + (d.pedir || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('LO QUE PASO EN 2002');
        cuerpo.appendChild(ctx.lista([
          '31 de mayo de 2002: el comité que vigilaba la seguridad del ensayo recomendó detener la parte de estrógeno con progestina. Llevaba 5.2 años en promedio de los 8.5 planeados.',
          'La razón: el cáncer de mama invasivo cruzó el límite fijado de antemano y el balance de riesgos y beneficios salía desfavorable.',
          '9 de julio de 2002: el Instituto Nacional del Corazón, los Pulmones y la Sangre de EE. UU. anunció que detenía el ensayo.',
          'JAMA publicó los resultados ese mes. Los autores concluyeron que esta terapia no debía empezarse ni continuarse para prevenir enfermedad coronaria.']));
        ctx.h3('POR CADA 10,000 MUJERES AL AÑO');
        cuerpo.appendChild(ctx.tabla(['Con terapia frente a placebo', 'Diferencia', 'HR (IC 95%)'], D.whi.map(function (x) {
          var nom = { enfermedad_coronaria: 'Eventos coronarios', cancer_mama_invasivo: 'Cáncer de mama invasivo', acv: 'Accidentes cerebrovasculares',
            embolia_pulmonar: 'Embolias pulmonares', cancer_colorrectal: 'Cáncer colorrectal', fractura_cadera: 'Fracturas de cadera' }[x.desenlace];
          var dif = x.diferencia_por_10000_mujeres_anio;
          return [nom, (dif > 0 ? dif + ' más' : -dif + ' menos'), ctx.fmt(x.hr, 2) + ' (' + ctx.fmt(x.ic95_inf, 2) + ' a ' + ctx.fmt(x.ic95_sup, 2) + ')'];
        }), { caja: 'Resultados del ensayo WHI por cada 10,000 mujeres al año' }));
        ctx.p('Son riesgos pequeños para cada mujer y grandes para un país: en EE. UU., las recetas de terapia hormonal pasaron de 58 millones en 1995 a 90 millones en 1999, unos 15 millones de mujeres al año. En el primer semestre de 2003, las recetas de la combinación del ensayo bajaron 66% frente al mismo periodo de 2002.');
        ctx.verificado('TERAPIA HORMONAL · VERIFICADO', [
          ['ANTES DE EMPEZAR', 'Matthews y colegas (1996) siguieron a 541 mujeres desde antes de la menopausia: las que después eligieron la terapia ya tenían, antes de tomarla, más estudios, más actividad física y menor presión arterial.'],
          ['EL MOMENTO', 'Hernán y colegas (2008) analizaron el estudio de las enfermeras como un ensayo, comparando a las que empezaban con las que no. En los primeros 2 años el HR fue 1.42 (más riesgo con la terapia, en la misma dirección que el ensayo); en todo el seguimiento, 0.96. Concluyen que la diferencia se explica sobre todo por los años desde la menopausia y por cuánto se siguió a las mujeres, y que lo que quedaba sin ajustar pesaba poco.'],
          ['LA EDAD', 'En los ensayos WHI, el riesgo coronario tendió a ser menor en las mujeres que empezaron a menos de 10 años de la menopausia (HR 0.76) que en las que empezaron 20 años o más después (HR 1.28). Los autores lo presentan como una tendencia, no como una prueba.'],
          ['HOY', 'En 2024, una revisión de los investigadores del WHI difundida por los NIH concluye que la evidencia no respalda usar estas terapias para prevenir enfermedades crónicas; para los síntomas de la menopausia, la decisión se toma con el médico. Esto no es una recomendación sobre tratamientos.'],
          ['LO QUE SE DISCUTE', 'En 2000, los autores del estudio de las enfermeras escribieron que la confusión por estilo de vida probablemente no explicaba lo que veían. Cuánto pesó cada razón sigue discutiéndose; la pregunta de si la terapia previene se respondió con el ensayo.']]);
        var m = /^Decido: (.+?)\. Para el comité/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Las enfermeras que empezaban la terapia ya eran distintas antes de tomarla. Por eso el estudio grande y largo no bastaba para responder si la terapia prevenía.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En la terapia hormonal'], [
          ['Don Juan nota que los clientes que piden la salsa nueva vuelven más seguido', 'Las enfermeras que usaban la terapia tenían menos eventos coronarios'],
          ['Pero la piden sobre todo los clientes de siempre, que ya venían seguido', 'Las que empezaban la terapia ya eran más jóvenes y fumaban menos'],
          ['Para saberlo, regala la salsa por sorteo a la mitad de las mesas', 'El ensayo sorteó quién recibía la terapia']]));
        ctx.cierre({ codigo: '6.2', pregunta: 'Piensa en algo de tu trabajo que «funciona» porque a quienes lo usan les va mejor: un curso, una promoción, una herramienta. ¿<b>En qué eran distintos desde antes</b>? ¿<b>Cómo lo verificarías</b>?',
          etiqueta: 'Mi decisión: en qué eran distintos desde antes y cómo lo verificaría',
          frase: '¿Cómo lo verifico? Antes de creer que algo funciona porque a quienes lo usan les va mejor, revisa en qué eran distintos desde antes y si alguien sorteó quién lo recibía.' });
        ctx.desplegable('Glosario', [
          'Estudio observacional: registra lo que la gente ya hace, sin decidir quién recibe qué.',
          'Ensayo aleatorizado: un sorteo decide quién recibe el tratamiento y quién no (o un placebo).',
          'Placebo: una pastilla igual a la del tratamiento, pero sin la sustancia que se prueba.',
          'Variable de confusión (confusor): un rasgo que influye en quién recibe algo y también en el resultado.',
          'Sesgo de la usuaria sana: quienes eligen un tratamiento preventivo suelen tener menos riesgo desde antes.',
          'RR y HR: cuántas veces más o menos eventos hay en un grupo que en otro; 1 es igual.',
          'Mujeres-año: una mujer seguida un año; 10,000 mujeres-año pueden ser 2,000 mujeres durante 5 años.']);
        ctx.desplegable('Fuentes', [
          ['https://doi.org/10.1056/NEJM199608153350701', 'Grodstein et al. (1996), N Engl J Med 335:453-461: el estudio de las enfermeras.'],
          ['https://pubmed.ncbi.nlm.nih.gov/12117397/', 'Writing Group for the WHI Investigators (2002), JAMA 288:321-333: el ensayo.'],
          ['https://www.fredhutch.org/en/news/releases/2002/07/whi.html', 'Fred Hutch (9 jul 2002): el NHLBI detiene el ensayo.'],
          ['https://pmc.ncbi.nlm.nih.gov/articles/PMC3731075/', 'Hernán et al. (2008), Epidemiology 19:766-779: el reanálisis y la tabla de las enfermeras.'],
          ['https://pubmed.ncbi.nlm.nih.gov/8629615/', 'Matthews et al. (1996), Am J Epidemiol 143:971-978: cómo eran antes de la terapia.'],
          ['https://pubmed.ncbi.nlm.nih.gov/14709575/', 'Hersh, Stefanick y Stafford (2004), JAMA 291: las recetas en EE. UU.'],
          ['https://doi.org/10.1001/jama.297.13.1465', 'Rossouw et al. (2007), JAMA 297(13): la edad y los años desde la menopausia.'],
          ['https://www.nih.gov/news-events/news-releases/researchers-review-findings-clinical-messages-women-s-health-initiative-30-years-after-launch', 'NIH (2024): la revisión de 30 años del WHI.']
        ]);
      } }
    ]
  };
})();
