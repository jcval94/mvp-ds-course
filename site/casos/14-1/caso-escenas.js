/* Caso 14.1 · COMPAS y el riesgo de reincidencia (condado de Broward, Florida, 2013–2018) — se resuelve completo en la
   página (docs/casos-pagina/14-1-compas-broward-2016.md). Caso principal, formato completo (~45 min), clase 21 (Módulo 10 ·
   Firmar la decisión, «Lo que el modelo no debía saber»), ancla del Nivel 11. Hábito: quién paga el error.
   Iba a ser mixto, pero el repositorio de ProPublica no declara licencia: el caso no reparte el archivo ni lo abre en un
   cuaderno. DATOS REALES y AGREGADOS (datos.js): conteos por grupo, por puntaje y por si la persona volvió a ser detenida,
   sacados del archivo público de ProPublica; con el corte en 5 coinciden con las tablas que ProPublica publicó en su
   metodología. Ninguna fila de ninguna persona. La comisión del condado que pide la decisión es una situación de práctica.
   Caso con personas afectadas reales (personas acusadas): aviso al entrar, una sola mención de las personas señaladas
   sin volver, sin humor ni opción irónica, sin nombres ni fotos. Las claves de los retos viven solo en la base.
   Regla: la herramienta se nombra en «balanza», después de su reto. */
(function () {
  'use strict';
  var D = window.Compas;
  var GRUPOS = ['negras', 'blancas'];
  var NOMBRE = { negras: 'Personas negras', blancas: 'Personas blancas' };
  var COLOR = { negras: 'var(--tq-anil)', blancas: 'var(--tq-oro)' };

  /* cuatro casillas de un grupo con el corte c: puntaje alto = c o más. av/an: alto y volvió / no volvió; bv/bn: bajo. */
  function casillas(g, c) {
    var k = { av: 0, an: 0, bv: 0, bn: 0 };
    D.deciles[g].forEach(function (par, i) {
      if (i + 1 >= c) { k.an += par[0]; k.av += par[1]; } else { k.bn += par[0]; k.bv += par[1]; }
    });
    return k;
  }
  /* las tres lecturas (de 0 a 100) de un grupo con el corte c; solo para el largo de las barras del laboratorio */
  function lecturas(g, c) {
    var k = casillas(g, c), alto = k.av + k.an, nov = k.an + k.bn, vol = k.av + k.bv;
    return [alto ? 100 * k.av / alto : 0, nov ? 100 * k.an / nov : 0, vol ? 100 * k.bv / vol : 0];
  }
  /* tabla de cuatro casillas con totales: solo cuenta, no divide */
  function tabla(ctx, g, c) {
    var k = casillas(g, c), f = ctx.fmt;
    var bajo = c > 1 ? 'Puntaje bajo (1 a ' + (c - 1) + ')' : 'Puntaje bajo (nadie)';
    return ctx.tabla([NOMBRE[g] + (c === 5 ? '' : ', corte en ' + c), 'Volvió', 'No volvió', 'Total'], [
      ['Puntaje alto (' + c + ' a 10)', f(k.av), f(k.an), f(k.av + k.an)],
      [bajo, f(k.bv), f(k.bn), f(k.bv + k.bn)],
      ['Total', f(k.av + k.bv), f(k.an + k.bn), f(k.av + k.bv + k.an + k.bn)]], { caja: 'Cuentas de ' + NOMBRE[g].toLowerCase() });
  }
  function dosTablas(ctx, dentro, cn, cb) {
    var t = ctx.el('div'); t.style.display = 'grid'; t.style.gap = '10px';
    t.appendChild(tabla(ctx, 'negras', cn)); t.appendChild(tabla(ctx, 'blancas', cb));
    dentro.appendChild(t); return t;
  }
  function hecho(ctx, id) { return ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]; }

  window.CASO_PAGINA = {
    id: '14.1', version: 'pagina-1.0', titulo: '¿JUSTO PARA QUIÉN?', intro: './', minutos: 45,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de personas reales acusadas de delitos y de un puntaje que pesaba en si esperaban su juicio en libertad o en la cárcel. Habla de raza. No mostramos a nadie ni usamos nombres: trabajamos con conteos públicos. En la revelación aparece, una sola vez, a cuántas personas les tocó el error que vas a contar.');
        ctx.p('Condado de Broward, Florida. En 2013 y 2014, el condado calificaba a cada persona detenida con un programa comercial llamado COMPAS. Con un cuestionario de <b>137 preguntas</b>, el programa da un <b>puntaje de riesgo del 1 al 10</b>. La raza no es una de las preguntas.');
        ctx.p('El puntaje ayudaba a decidir quién tenía un riesgo lo bastante bajo para salir bajo fianza mientras esperaba su juicio. Del 1 al 4 es riesgo bajo; del 5 al 10, medio o alto. Aquí llamamos <b>puntaje alto</b> a 5 o más, como en el análisis que vas a revisar.');
        ctx.p('<b>Tu encargo:</b> la comisión del condado te pide revisar si el puntaje es justo con las personas negras y con las blancas, y recomendar qué hacer con él. La comisión es una situación de práctica; el puntaje, las personas y las cuentas son reales.');
        ctx.desplegable('¿Qué es volver a ser detenida?', ['Volver a ser detenida: una detención nueva en los dos años que siguen al puntaje. Es la medida que usaron los análisis de este caso.',
          'No es lo mismo que cometer un delito: también depende de dónde vigila la policía y a quién detiene.']);
        ctx.desplegable('¿Quiénes están en las cuentas?', ['7,214 personas calificadas en 2013 y 2014 con dos años de seguimiento. Aquí usamos a las registradas como negras (3,696) y como blancas (2,454): los dos grupos que compararon los análisis.',
          'La raza viene de los registros de la oficina del sheriff, no del cuestionario.']);
        ctx.expediente([['EL PUNTAJE', 'Del 1 al 10, y desde cuánto cuenta como alto. Ya lo leíste arriba.'],
          ['LAS CUENTAS DE DOS AÑOS', 'Cuántas personas de cada grupo tenían puntaje alto o bajo y cuántas volvieron a ser detenidas. Todavía cerradas.'],
          ['EL INFORME DEL ASISTENTE', 'Una comparación del puntaje con una regla más sencilla. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Datos reales.</b> Las cuentas salen del archivo público que la redacción de ProPublica consiguió del condado y publicó en 2016. Aquí solo hay conteos por grupo: ninguna fila de ninguna persona.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('Antes de abrir las cuentas: para que un puntaje de riesgo sea <b>justo</b> con los dos grupos, ¿qué tendría que salir igual en los dos? Elige lo primero que revisarías.');
        ctx.apuesta(['Cuántas vuelven a ser detenidas de cada 100 con puntaje alto, grupo por grupo',
          'Cuántas tenían puntaje alto de cada 100 que no volvieron, grupo por grupo',
          'Cuántas reciben puntaje alto de cada 100 personas del grupo, grupo por grupo',
          'Que la raza no aparezca en ninguna de las 137 preguntas del cuestionario']);
      } },

      { id: 'marca', titulo: 'LO QUE DICE EL PUNTAJE', render: function (ctx, cuerpo) {
        ctx.p('Las cuentas de dos años, grupo por grupo. Cada casilla cruza el puntaje (alto o bajo) con lo que pasó después: <b>volvió</b> a ser detenida en dos años, o <b>no volvió</b>.');
        dosTablas(ctx, cuerpo, 5, 5);
        ctx.p('Primera lectura, <b>por filas</b>: de las personas con puntaje alto, ¿cuántas volvieron a ser detenidas? Si el puntaje alto avisa igual de bien en los dos grupos, ese número sale parecido.');
        ctx.p('Ejemplo con las personas negras: con puntaje alto hay 2,174 (1,369 + 805) y volvieron 1,369. 1,369 ÷ 2,174 × 100 = 63.0 de cada 100.', 'nota');
        ctx.calculadora();
        var despues = ctx.el('div');
        ctx.reto({ id: 'reto_vuelven_blancas', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero',
          pregunta: 'Haz la misma cuenta con las personas blancas: de cada 100 con puntaje alto, ¿cuántas volvieron a ser detenidas en dos años?',
          etiqueta: 'Tu respuesta (por cada 100, con un decimal)',
          pista: 'En la tabla de las personas blancas, divide las de puntaje alto que volvieron entre todas las de puntaje alto, y multiplica por 100.',
          alResponder: seguir, alSaltar: seguir });
        cuerpo.appendChild(despues);
        function seguir() {
          if (despues.childNodes.length) return;
          despues.appendChild(ctx.el('p', null, 'Compara tu número con el 63.0 de las personas negras. Así leyó la tabla la empresa que hizo el programa: lo que importa es que un puntaje alto avise lo mismo, sea quien sea la persona.'));
          ctx.listo();
        }
        if (hecho(ctx, 'reto_vuelven_blancas')) seguir();
      } },

      { id: 'errores', titulo: 'LOS QUE NO VOLVIERON', render: function (ctx, cuerpo) {
        ctx.p('Ahora lee la misma tabla <b>por columnas</b>. Mira solo a las personas que <b>no</b> volvieron a ser detenidas en dos años: ¿cuántas cargaron con un puntaje alto?');
        ctx.p('Esta cuenta ya la hiciste en la clase 16: es la tasa de falsos positivos, ahora con personas de verdad.', 'nota');
        dosTablas(ctx, cuerpo, 5, 5);
        ctx.p('Ejemplo con las personas blancas: no volvieron 1,488 (349 + 1,139) y, de ellas, 349 tenían puntaje alto. 349 ÷ 1,488 × 100 = 23.5 de cada 100.', 'nota');
        ctx.calculadora();
        var contrario = ctx.el('div'), friccion = ctx.el('div');
        ctx.reto({ id: 'reto_senaladas_negras', titulo: '★ RETO 2', dificultad: 1, tipo: 'numero',
          pregunta: 'Haz la misma cuenta con las personas negras: de cada 100 que no volvieron a ser detenidas, ¿cuántas tenían puntaje alto?',
          etiqueta: 'Tu respuesta (por cada 100, con un decimal)',
          pista: 'En la tabla de las personas negras, divide las de puntaje alto que no volvieron entre todas las que no volvieron, y multiplica por 100.',
          alResponder: paso2, alSaltar: paso2 });
        cuerpo.appendChild(contrario); cuerpo.appendChild(friccion);
        function paso2() {
          if (contrario.childNodes.length) return;
          contrario.appendChild(ctx.el('p', null, 'Hay un segundo error, el contrario: personas que sí volvieron a ser detenidas y se fueron con puntaje bajo. Cuéntalo tú también.'));
          var lib = ctx.libreta(ctx.controles('error_contrario').map(function (v) { return v.texto; }).filter(Boolean), contrario, 'Todavía no lo cuentas.');
          ctx.boton('CONTAR EL ERROR CONTRARIO', function () {
            var t = 'Volvieron con puntaje bajo: personas negras, 532 de 1,901 (28.0 de cada 100); personas blancas, 461 de 966 (47.7 de cada 100).';
            if (lib.notas.indexOf(t) < 0) ctx.registrar('error_contrario', { texto: t });
            lib.anotar(t); abrirFriccion();
          }, 'sec', contrario);
          if (ctx.controles('error_contrario').length) abrirFriccion();
        }
        function abrirFriccion() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'DOS LECTURAS, LA MISMA TABLA'));
          t.appendChild(ctx.el('p', null, 'Por filas (reto 1), un puntaje alto avisa casi lo mismo en los dos grupos: la empresa dice que es justo.'));
          t.appendChild(ctx.el('p', null, 'Por columnas (reto 2 y el error contrario), los errores caen distinto: entre quienes no volvieron, a las personas negras les tocó un puntaje alto mucho más seguido; entre quienes sí volvieron, las blancas se fueron con puntaje bajo más seguido. El periódico dice que es injusto.'));
          t.appendChild(ctx.el('p', null, 'Ninguna de las dos cuentas está mal. ¿Se puede ajustar el puntaje para que las dos lecturas salgan parejas?'));
          friccion.appendChild(t); ctx.listo();
        }
        if (hecho(ctx, 'reto_senaladas_negras')) paso2();
      } },

      { id: 'balanza', titulo: 'LA BALANZA', render: function (ctx, cuerpo) {
        ctx.p('Pruébalo. Con el mismo puntaje del 1 al 10, mueve el <b>corte</b> desde el que cuenta como alto, <b>por separado para cada grupo</b>. Las barras muestran las lecturas en una escala fija de 0 a 100; las tablas, las cuentas exactas.');
        ctx.aviso('<b>Un experimento con el archivo real.</b> El condado usaba el mismo corte para todas las personas. Mover el corte por grupo sirve para entender el puntaje; tratar distinto a las personas según su raza tiene sus propios problemas, y los vas a pesar al firmar.');
        if (!ctx.datos.cortes) ctx.datos.cortes = { negras: 5, blancas: 5 };
        var cortes = ctx.datos.cortes;
        var mandos = ctx.el('div'), graf = ctx.el('div'), tablas = ctx.el('div');
        mandos.style.display = 'grid'; mandos.style.gap = '8px';
        var valores = {};
        GRUPOS.forEach(function (g) {
          var fila = ctx.el('div'); fila.style.display = 'flex'; fila.style.alignItems = 'center'; fila.style.gap = '8px'; fila.style.flexWrap = 'wrap';
          fila.setAttribute('role', 'group'); fila.setAttribute('aria-label', 'Corte de ' + NOMBRE[g].toLowerCase());
          var et = ctx.el('span', null, NOMBRE[g] + ': puntaje alto desde');
          var menos = ctx.el('button', 'btn sec', '−'), mas = ctx.el('button', 'btn sec', '+'), v = ctx.el('b', null, String(cortes[g]));
          [menos, mas].forEach(function (b) { b.type = 'button'; b.style.minWidth = '44px'; b.style.minHeight = '44px'; });
          menos.setAttribute('aria-label', 'Bajar el corte de ' + NOMBRE[g].toLowerCase());
          mas.setAttribute('aria-label', 'Subir el corte de ' + NOMBRE[g].toLowerCase());
          v.setAttribute('aria-live', 'polite');
          menos.addEventListener('click', function () { mover(g, -1); });
          mas.addEventListener('click', function () { mover(g, 1); });
          fila.appendChild(et); fila.appendChild(menos); fila.appendChild(v); fila.appendChild(mas);
          mandos.appendChild(fila); valores[g] = v;
        });
        cuerpo.appendChild(mandos); cuerpo.appendChild(graf); cuerpo.appendChild(tablas);
        var CAT = ['Vuelven, de 100 con alto', 'Alto, de 100 que no vuelven', 'Bajo, de 100 que vuelven'];
        var barrasEl = ctx.barras({ categorias: CAT, max: 100,
          series: GRUPOS.map(function (g) { return { nombre: NOMBRE[g], valores: lecturas(g, cortes[g]), color: COLOR[g], etiquetas: ['', '', ''] }; }),
          pie: 'Arriba, de cada 100 personas con puntaje alto, cuántas volvieron. En medio, de cada 100 que no volvieron, cuántas tenían puntaje alto. Abajo, de cada 100 que volvieron, cuántas tenían puntaje bajo. Escala fija de 0 a 100, sin cifras: las cuentas exactas están en las tablas.' }, graf);
        function pintar() {
          var ls = GRUPOS.map(function (g) { return lecturas(g, cortes[g]); });
          var is = barrasEl.querySelectorAll('.barra i');
          for (var j = 0; j < 3; j++) for (var s = 0; s < 2; s++) if (is[j * 2 + s]) is[j * 2 + s].style.width = ls[s][j] + '%';
          tablas.innerHTML = ''; dosTablas(ctx, tablas, cortes.negras, cortes.blancas);
          GRUPOS.forEach(function (g) { valores[g].textContent = String(cortes[g]); });
        }
        function mover(g, d) {
          var n = Math.max(1, Math.min(10, cortes[g] + d));
          if (n === cortes[g]) return;
          cortes[g] = n; ctx.guardar(); pintar();
          ctx.registrar('mover_corte', { negras: cortes.negras, blancas: cortes.blancas });
        }
        pintar();
        var r3 = ctx.el('div'), contar = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        [r3, contar, r4, nom].forEach(function (x) { cuerpo.appendChild(x); });
        ctx.reto({ id: 'reto_emparejar', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: r3,
          pregunta: 'Deja el corte de las personas blancas en 5. Mueve solo el de las personas negras hasta que la barra del medio («Alto, de 100 que no vuelven») quede casi del mismo largo en los dos grupos. ¿Qué pasa entonces con la primera barra?',
          opciones: ['Se separa: un puntaje alto avisa bastante mejor en un grupo que en el otro',
            'Se queda casi igual: un puntaje alto avisa lo mismo en los dos grupos',
            'Se iguala con la barra de abajo: los dos errores quedan del mismo tamaño',
            'No hay corte que lo logre: la barra del medio nunca queda del mismo largo'],
          pista: 'Sube el corte de las personas negras de uno en uno y, en cada paso, compara las barras del medio; cuando queden parejas, mira la primera.',
          alResponder: paso4, alSaltar: paso4 });
        function paso4() {
          if (contar.childNodes.length) return;
          var lib = ctx.libreta(ctx.controles('contar_volvieron').map(function (v) { return v.texto; }).filter(Boolean), contar, 'Todavía no cuentas.');
          ctx.boton('CONTAR QUIÉNES VOLVIERON EN CADA GRUPO', function () {
            var t = 'Volvieron a ser detenidas en dos años: personas negras, 1,901 de 3,696; personas blancas, 966 de 2,454.';
            if (lib.notas.indexOf(t) < 0) ctx.registrar('contar_volvieron', { texto: t });
            lib.anotar(t);
          }, 'sec', contar);
          ctx.reto({ id: 'reto_por_que_no_ambas', titulo: '★★★ RETO 4', dificultad: 3, tipo: 'opcion', dentro: r4,
            pregunta: 'Con el mismo corte para los dos grupos, la primera barra sale casi pareja y la del medio, muy separada (tus retos 1 y 2). ¿Qué provoca esa diferencia entre los grupos?',
            opciones: ['Que en un grupo vuelve a ser detenida una parte mayor de las personas que en el otro',
              'Que el puntaje usa la raza entre sus 137 preguntas y empuja hacia arriba a un grupo',
              'Que hay pocas personas blancas en el archivo y sus cuentas brincan con cada corte',
              'Que los cortes van de uno en uno; con medios puntos sí quedarían parejas las dos'],
            pista: 'Cuenta quiénes volvieron en cada grupo y saca cuántas son de cada 100 personas del grupo.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Contaste cuántas personas de cada grupo volvieron a ser detenidas: unas 51 de cada 100 personas negras y unas 39 de cada 100 blancas. Esa es la <b>proporción de base</b> (o <b>tasa base</b>) de cada grupo. Que un puntaje alto avise lo mismo en los dos grupos, tu reto 1, se llama <b>paridad predictiva</b> o <b>calibración</b> por grupo. Que los dos errores caigan parejo, tu reto 2 y el error contrario, es el <b>equilibrio de los errores</b>.',
            'Cuando las proporciones de base son distintas, un puntaje que se equivoca alguna vez no puede cumplir las dos cosas a la vez. Es el <b>teorema de imposibilidad</b> de la equidad, que demostraron por separado Jon Kleinberg, Sendhil Mullainathan y Manish Raghavan (2016) y Alexandra Chouldechova (2017), justo a partir de este caso.',
            'La cuenta de Chouldechova lo amarra: tasa de falsos positivos = p ÷ (1 − p) × (1 − VPP) ÷ VPP × (1 − tasa de falsos negativos), donde p es la proporción de base y VPP lo que mediste en el reto 1. Si p cambia y lo demás se queda igual, la tasa de falsos positivos tiene que cambiar. Por eso la pregunta deja de ser «¿es justo?» y pasa a ser <b>¿qué error dejo desparejo y quién lo paga?</b>'],
            ['../../labs/level-11/etica-sesgo.html', 'Laboratorio del Nivel 11: ética y sesgo'], nom);
        }
        if (hecho(ctx, 'reto_emparejar')) paso4();
        if (hecho(ctx, 'reto_por_que_no_ambas')) { nombrar(); ctx.listo(); }
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('La comisión pregunta: ¿y si dejamos el programa y usamos una regla sencilla, que cualquiera pueda explicar? Le vas a encargar al asistente que compare el puntaje con una <b>regla de dos datos</b>: la edad y el número de antecedentes, con las mismas 7,214 personas.');
        ctx.desplegable('¿Qué son los antecedentes?', ['Antecedentes: cuántos delitos previos registra el archivo para la persona, antes de la detención que se calificó.']);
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
          var R = D.tablas.menor_de_25_o_4_antecedentes, f = ctx.fmt;
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su informe. Puede tener un error. Revísalo antes de pasarlo a la comisión.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL ASISTENTE: EL PUNTAJE CONTRA UNA REGLA DE DOS DATOS'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, 'Regla: puntaje alto si la persona tiene menos de 25 años o 4 o más antecedentes; si no, bajo. Archivo: las 7,214 personas con dos años de seguimiento.'));
          pz.appendChild(ctx.tabla(['Con la regla', 'Alto y volvió', 'Alto y no volvió', 'Bajo y volvió', 'Bajo y no volvió'],
            GRUPOS.map(function (gr) { var t = R[gr]; return [NOMBRE[gr], f(t.si[1]), f(t.si[0]), f(t.no[1]), f(t.no[0])]; }), { caja: 'Cuentas de la regla del asistente' }));
          pz.appendChild(ctx.tabla(['Resultado del asistente', 'Valor'], [
            ['Aciertos de cada 100, las 7,214 personas', 'puntaje 65.4 · regla 65.2'],
            ['Con la regla: personas negras con alto, de cada 100 que no volvieron', '46.9'],
            ['Con la regla: personas blancas con alto, de cada 100 que no volvieron', '45.0']], { caja: 'Resultados del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: la regla de dos datos acierta casi lo mismo que el programa y, además, reparte parejo el error: 46.9 contra 45.0. Recomiendo cambiar el programa por la regla. Con eso, el problema queda resuelto.'));
          resto.appendChild(pz);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var fl = ctx.el('div', 'acciones'); resto.appendChild(fl);
          var lib;
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('SUMAR LAS CUATRO CUENTAS DE CADA GRUPO', function () {
            var n = R.negras, b = R.blancas;
            anotar('suma', 'Personas negras: ' + f(n.si[1]) + ' + ' + f(n.si[0]) + ' + ' + f(n.no[1]) + ' + ' + f(n.no[0]) + ' = ' + f(n.si[0] + n.si[1] + n.no[0] + n.no[1]) +
              '. Personas blancas: ' + f(b.si[1]) + ' + ' + f(b.si[0]) + ' + ' + f(b.no[1]) + ' + ' + f(b.no[0]) + ' = ' + f(b.si[0] + b.si[1] + b.no[0] + b.no[1]) + '. Cuadran con el archivo.');
          }, 'sec', fl);
          ctx.boton('RECALCULAR LA FILA DE LAS PERSONAS NEGRAS', function () {
            var n = R.negras;
            anotar('negras', 'Personas negras que no volvieron: ' + f(n.si[0]) + ' con alto y ' + f(n.no[0]) + ' con bajo, ' + f(n.si[0] + n.no[0]) + ' en total. ' + f(n.si[0]) + ' ÷ ' + f(n.si[0] + n.no[0]) + ' × 100 = 46.9. Ese número cuadra.');
          }, 'sec', fl);
          ctx.boton('CONTAR A MANO QUIÉNES NO VOLVIERON EN CADA GRUPO', function () {
            var n = R.negras, b = R.blancas;
            anotar('no_volvieron', 'No volvieron, con la regla: personas negras, ' + f(n.si[0]) + ' con alto y ' + f(n.no[0]) + ' con bajo (' + f(n.si[0] + n.no[0]) + '); personas blancas, ' +
              f(b.si[0]) + ' con alto y ' + f(b.no[0]) + ' con bajo (' + f(b.si[0] + b.no[0]) + '). Son las mismas personas que en tus tablas del reto 2.');
          }, 'sec', fl);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var r6 = ctx.el('div'), cierre6 = ctx.el('div'), verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_regla', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Dónde está el error del informe del asistente?',
            opciones: ['Con las blancas divide entre las de puntaje alto, no entre las que no volvieron',
              'Saca los aciertos con las 7,214 personas, no solo con las negras y las blancas',
              'Suma mal las cuentas de las personas negras: no le dan las 3,696 del archivo',
              'Compara la regla con el puntaje de 5 o más, no con el de 8 o más del condado'],
            pista: 'Compara cada número de los resultados del asistente con lo que anotaste en tu mesa de verificación.',
            alResponder: paso6, alSaltar: verificar });
          resto.appendChild(r6); resto.appendChild(cierre6); resto.appendChild(verif);
          function paso6() {
            if (r6.childNodes.length) return;
            ctx.calculadora(r6);
            ctx.reto({ id: 'reto_regla_blancas', titulo: '★★ RETO 6', dificultad: 2, tipo: 'numero', dentro: r6,
              pregunta: 'Rehaz la cuenta del asistente: con la regla de dos datos, de cada 100 personas blancas que no volvieron a ser detenidas, ¿cuántas tenían puntaje alto?',
              etiqueta: 'Tu respuesta (por cada 100, con un decimal)',
              pista: 'Divide las personas blancas con puntaje alto que no volvieron entre todas las personas blancas que no volvieron, y multiplica por 100.',
              alResponder: paso7, alSaltar: paso7 });
          }
          /* El reto 6 señala qué fila rehacer: solo aparece cuando el reto 5 ya tiene respuesta, para no delatarlo a quien
             lo dejó para después. Quien lo salta pasa directo a escribir su verificación. */
          function paso7() {
            if (cierre6.childNodes.length) return;
            cierre6.appendChild(ctx.el('p', null, 'Con la cuenta bien hecha, compara tu número con el 46.9 de las personas negras. Quitar las 137 preguntas no cambió quién carga el error: la regla de dos datos también lo reparte desparejo.'));
            verificar();
          }
          function verificar() {
            if (verif.childNodes.length) return;
            ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar, o no, en el informe y qué encontraste. Busca dos comprobaciones que no salgan de la misma cuenta.' });
          }
          if (ctx.S.retos.reto_error_regla) paso6();
          if (ctx.S.retos.reto_error_regla && hecho(ctx, 'reto_regla_blancas')) paso7();
          if (hecho(ctx, 'reto_error_regla') || ctx.S.respuestas.verificacion) verificar();
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('La comisión del condado te pide una decisión: <b>qué hacer con el puntaje</b> para decidir quién espera su juicio en libertad. Una decisión firmada dice qué decides, qué error aceptas dejar desparejo y quién lo paga, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['Seguir con el puntaje y un solo corte, y publicar cada año los dos errores de cada grupo',
          'Cambiar el programa por la regla de dos datos, que se puede explicar en una sola frase',
          'Usar cortes distintos por grupo para emparejar a las personas con puntaje alto que no volvieron',
          'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para la comisión', renglones: 2, max: 300 });
        ctx.campo({ id: 'quien', etiqueta: 'Qué error dejo desparejo y quién lo paga', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim() || !(d.quien || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión, escribe la frase para la comisión y di qué error dejas desparejo. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Para la comisión: ' + d.frase.trim() + '. Error que dejo desparejo y quién lo paga: ' + d.quien.trim() + '. Certeza: ' + (d.certeza || 'Media') +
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
        ctx.h3('LO QUE PASO');
        cuerpo.appendChild(ctx.lista([
          '23 de mayo de 2016. ProPublica publica «Machine Bias» («Sesgo de máquina»), de Julia Angwin, Jeff Larson, Surya Mattu y Lauren Kirchner. Con los puntajes de más de 7,000 personas detenidas en Broward, concluye que el programa señalaba por error como futuros delincuentes a las personas negras casi al doble que a las blancas, y que a las blancas las marcaba por error como de riesgo bajo más seguido. Es tu lectura por columnas.',
          '8 de julio de 2016. Northpointe, la empresa del programa, responde con un informe propio: rechaza que el puntaje esté sesgado contra las personas negras, dice que es igual de preciso con los dos grupos y que un puntaje alto avisa casi lo mismo en ambos. Es tu lectura por filas. Acusa al periódico de mirar errores que no toman en cuenta las proporciones de base.',
          'Septiembre de 2016 y 2017. Kleinberg, Mullainathan y Raghavan demuestran que, salvo en casos especiales muy restringidos, ningún método cumple a la vez tres condiciones de equidad. Chouldechova muestra que, si la proporción que vuelve a ser detenida difiere entre grupos, un puntaje con paridad predictiva no puede tener iguales las tasas de falsos positivos y de falsos negativos.',
          '30 de diciembre de 2016. ProPublica publica que, según varios grupos de investigación, ese desequilibrio es matemáticamente inevitable cuando las proporciones de base son distintas. Cuenta que Chouldechova probó otra forma de leer el puntaje para emparejar los errores: lo que avisa un puntaje alto en las personas negras pasó de 63 a 69 de cada 100, y en las blancas no cambió. Las autoridades de Broward dijeron que no habían cambiado cómo usaban los puntajes.',
          '17 de enero de 2018. Julia Dressel y Hany Farid publican en Science Advances que 400 personas reclutadas en internet (en Amazon Mechanical Turk), con 7 datos de cada persona acusada, juntando sus votos aciertan 67.0 de cada 100, contra 65.2 del programa con las mismas 1,000 personas. Una regresión con dos datos, la edad y el número de condenas previas, acierta 66.8 de cada 100, contra 65.4 del programa con las 7,214. Y reparte el error igual: con puntaje alto entre quienes no volvieron, 45.6 de cada 100 personas negras contra 25.3 de cada 100 blancas.']));
        ctx.h3('QUIEN PAGO EL ERROR');
        ctx.p('Con el corte en 5, 805 personas negras y 349 personas blancas recibieron un puntaje alto y no volvieron a ser detenidas en los dos años siguientes. Cuánto pesó ese puntaje en lo que decidió cada juez no está en los datos.');
        ctx.verificado('COMPAS EN BROWARD · VERIFICADO', [
          ['EL PUNTAJE', 'COMPAS, de Northpointe: 137 preguntas, sin la raza entre ellas, y un puntaje del 1 al 10 (1 a 4 bajo, 5 a 7 medio, 8 a 10 alto). En Broward ayudaba a decidir quién salía bajo fianza antes del juicio (ProPublica, 2016).'],
          ['LAS DOS LECTURAS', 'Las dos son ciertas con el mismo archivo. La empresa midió por filas (lo que avisa un puntaje alto); el periódico, por columnas (a quién le cae cada error).'],
          ['LA IMPOSIBILIDAD', 'Con proporciones de base distintas, no se puede tener a la vez paridad predictiva y equilibrio de los errores (Kleinberg, Mullainathan y Raghavan, 2016; Chouldechova, 2017). Escoger cuál se cumple es una decisión sobre quién paga, no una cuenta.'],
          ['LO SIMPLE', 'Dos datos aciertan lo mismo que 137 preguntas y reparten el error igual de desparejo (Dressel y Farid, 2018). La regla del asistente, con otros cortes, da lo mismo.'],
          ['LO QUE NO SE SABE', 'Volver a ser detenida no es lo mismo que volver a delinquir: también depende de a quién detiene la policía. El archivo unió registros por nombre y no dice cuánto pesó el puntaje en cada decisión.']]);
        var m = /^Decido: (.+?)\. Para la comisión/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Las dos primeras opciones de la apuesta eran las dos lecturas del caso, y no se pueden cumplir juntas. La tercera es otra definición de justo, que tampoco cabe con las dos. La cuarta ya se cumplía, y los errores igual cayeron desparejos.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En Broward'], [
          ['Don Juan fía y le pone una estrella a quien cree que le va a pagar tarde', 'El programa da puntaje alto a quien cree que volverá a ser detenido'],
          ['Los clientes de la noche pagan tarde más seguido que los de la mañana', 'Las proporciones de base son distintas entre los grupos'],
          ['Si la estrella avisa igual en los dos turnos, a más clientes puntuales de la noche les toca una estrella', 'Paridad predictiva con los errores desparejos'],
          ['Don Juan escoge qué error deja desparejo, y les dice a sus clientes cómo funciona la estrella', 'Elegir el error, decir quién lo paga y firmar']]));
        ctx.cierre({ codigo: '14.1', pregunta: 'Piensa en una regla o un sistema de tu trabajo que pone una etiqueta a personas: una preselección de candidatos, una calificación de clientes para darles crédito, una lista de quién recibe una visita de cobranza. ¿Qué querrías que <b>avisara lo mismo</b> en todos los grupos? ¿Qué error aceptas que caiga más en uno y <b>quién lo paga</b>?',
          etiqueta: 'Mi decisión: qué lectura de justo priorizo, qué error queda desparejo y quién lo paga',
          frase: '¿Quién paga el error? Si los grupos difieren, no puedes emparejar lo que avisa una señal y a quién señala sin razón: elige qué error dejas desparejo, di quién lo paga y fírmalo.' });
        ctx.desplegable('Glosario', [
          'Puntaje de riesgo: un número que da un programa para ordenar a las personas por lo que cree que van a hacer; aquí, del 1 al 10.',
          'Corte: el puntaje desde el que una persona cuenta como de riesgo alto; moverlo cambia a cuántas se señala.',
          'Proporción de base (tasa base): de cada 100 personas de un grupo, cuántas tienen el resultado; aquí, cuántas volvieron a ser detenidas.',
          'Paridad predictiva (calibración por grupo): un puntaje alto avisa lo mismo en todos los grupos; de cada 100 con puntaje alto, vuelven las mismas.',
          'Tasa de falsos positivos: de cada 100 personas que no volvieron, cuántas tenían puntaje alto.',
          'Tasa de falsos negativos: de cada 100 personas que sí volvieron, cuántas tenían puntaje bajo.',
          'Equilibrio de los errores: las dos tasas de error salen iguales en todos los grupos.',
          'Teorema de imposibilidad: con proporciones de base distintas, un puntaje que se equivoca no cumple a la vez la paridad predictiva y el equilibrio de los errores.',
          'Exactitud: de cada 100 personas, cuántas clasificó bien el puntaje o la regla, todas juntas.',
          'Antecedentes: cuántos delitos previos registra el archivo para una persona.']);
        ctx.desplegable('Fuentes', [
          ['https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing/', 'Angwin, Larson, Mattu y Kirchner (ProPublica, 23 may 2016), Machine Bias: más de 7,000 personas, el uso para la fianza, las 137 preguntas y la conclusión del periódico.'],
          ['https://www.propublica.org/article/how-we-analyzed-the-compas-recidivism-algorithm', 'Larson, Mattu, Kirchner y Angwin (ProPublica, 2016), How We Analyzed the COMPAS Recidivism Algorithm: las tablas de cuatro casillas por grupo, los puntajes del 1 al 10 y la detención nueva en dos años.'],
          ['https://github.com/propublica/compas-analysis', 'Repositorio de ProPublica con el archivo compas-scores-two-years.csv: los conteos de este caso salen de ahí (el repositorio no declara licencia).'],
          ['https://go.volarisgroup.com/rs/430-MBX-989/images/ProPublica_Commentary_Final_070616.pdf', 'Dieterich, Mendoza y Brennan (Northpointe, 8 jul 2016), COMPAS Risk Scales: Demonstrating Accuracy Equity and Predictive Parity.'],
          ['https://arxiv.org/abs/1609.05807', 'Kleinberg, Mullainathan y Raghavan (2016), Inherent Trade-Offs in the Fair Determination of Risk Scores.'],
          ['https://arxiv.org/abs/1703.00056', 'Chouldechova (2017), Fair prediction with disparate impact (Big Data 5(2): 153-163).'],
          ['https://www.propublica.org/article/bias-in-criminal-risk-scores-is-mathematically-inevitable-researchers-say', 'Angwin y Larson (ProPublica, 30 dic 2016): lo que dijeron los grupos de investigación y la respuesta de Broward.'],
          ['https://pmc.ncbi.nlm.nih.gov/articles/PMC5777393', 'Dressel y Farid (Science Advances, 17 ene 2018), The accuracy, fairness, and limits of predicting recidivism (CC BY-NC 4.0).'],
          ['https://criminaljustice-datasheets.github.io/assets/Datasheets_Html/COMPAS_datasheet.tex.html', 'Hoja de datos del archivo de COMPAS: cómo se unieron los registros y qué falta.']
        ]);
      } }
    ]
  };
})();
