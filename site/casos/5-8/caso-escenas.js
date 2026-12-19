/* Caso 5.8 (provisional; E15 de la estructura) · ¿Funciona el susto? «Scared Straight» (Nueva Jersey, 1978) — se resuelve en
   la página (docs/casos-pagina/5-8-scared-straight.md). Caso de «el costo del error», formato corto (~25 min). Hábito:
   ¿quién paga el error? Involucra a menores: sin rostros, sin nombres, sin testimonios, sin humor ni opciones irónicas.
   DATOS (datos.js): cifras reales publicadas y agregadas: los porcentajes del primer seguimiento de cada ensayo (Petrosino et
   al., 2013), los conteos de Nueva Jersey (Finckenauer, 1979) y la estimación de costos de WSIPP. Las tarjetas de los
   expedientes son una por joven, en un orden inventado: los registros reales son anónimos y solo se publican los totales.
   Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «El sobre cerrado», después de su reto. */
(function () {
  'use strict';
  var D = window.ScaredStraight, EST = D.estudios, NJ = D.nj, WS = D.wsipp;
  var NS = 'http://www.w3.org/2000/svg';
  function est(id) { for (var i = 0; i < EST.length; i++) if (EST[i].id === id) return EST[i]; return null; }
  function comas(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* Orden inventado y reproducible de las tarjetas (los registros reales no traen orden). */
  function orden(n, con, semilla) {
    var a = [], s = semilla;
    for (var i = 0; i < n; i++) a.push(i < con);
    for (var j = n - 1; j > 0; j--) { s = (s * 1103515245 + 12345) % 2147483648; var r = s % (j + 1), x = a[j]; a[j] = a[r]; a[r] = x; }
    return a;
  }

  /* Expedientes como tarjetas: cerradas (carpeta), abiertas (sin delito nuevo: círculo; con delito nuevo: X) y ordenadas.
     o = { n, con, semilla, quien } ; estado = 'cerrado' | 'abierto' | 'ordenado'. Diez por fila; caben en 390 px. */
  function tarjetas(o, estado) {
    var filas = Math.ceil(o.n / 10), W = 320, H = filas * 26 + 4;
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    svg.style.width = '100%'; svg.style.maxWidth = '560px';
    var lista = orden(o.n, o.con, o.semilla);
    if (estado === 'ordenado') lista = lista.slice().sort(function (a, b) { return a - b; });
    var s = '';
    lista.forEach(function (con, i) {
      var x = (i % 10) * 32 + 2, y = Math.floor(i / 10) * 26 + 2;
      if (estado === 'cerrado') {
        s += '<rect x="' + x + '" y="' + (y + 3) + '" width="28" height="19" fill="var(--tq-manila)"/><rect x="' + x + '" y="' + y + '" width="11" height="4" fill="var(--tq-manila)"/>' +
          '<rect x="' + (x + 3) + '" y="' + (y + 9) + '" width="16" height="2" fill="var(--tq-papel-sombra)"/>';
      } else if (con) {
        s += '<rect x="' + x + '" y="' + y + '" width="28" height="22" fill="var(--tq-salsa)"/>' +
          '<line x1="' + (x + 8) + '" y1="' + (y + 5) + '" x2="' + (x + 20) + '" y2="' + (y + 17) + '" stroke="var(--tq-papel)" stroke-width="3"/>' +
          '<line x1="' + (x + 20) + '" y1="' + (y + 5) + '" x2="' + (x + 8) + '" y2="' + (y + 17) + '" stroke="var(--tq-papel)" stroke-width="3"/>';
      } else {
        s += '<rect x="' + x + '" y="' + y + '" width="28" height="22" fill="var(--tq-anil)"/>' +
          '<circle cx="' + (x + 14) + '" cy="' + (y + 11) + '" r="6" fill="none" stroke="var(--tq-papel)" stroke-width="3"/>';
      }
    });
    svg.innerHTML = s;
    svg.setAttribute('aria-label', estado === 'cerrado' ? o.n + ' expedientes cerrados de jóvenes que ' + o.quien + '.'
      : o.n + ' expedientes de jóvenes que ' + o.quien + ': ' + (o.n - o.con) + ' sin delito nuevo registrado (tarjeta azul con círculo) y ' + o.con +
        ' con delito nuevo (tarjeta roja con una X)' + (estado === 'ordenado' ? ', ordenados por resultado, diez por fila.' : ', en desorden.'));
    return svg;
  }
  /* Pila de expedientes que el alumno abre y ordena. Devuelve { caja } y llama fin() cuando ya están abiertos. */
  function pila(ctx, cuerpo, o, fin) {
    var caja = ctx.el('div'); cuerpo.appendChild(caja);
    var est0 = ctx.datos.pila || 'cerrado';
    var acc = ctx.el('div', 'acciones'); acc.setAttribute('role', 'group'); acc.setAttribute('aria-label', 'Expedientes');
    function pintar(e, animar) {
      ctx.datos.pila = e; ctx.guardar();
      caja.innerHTML = ''; caja.appendChild(tarjetas(o, e));
      if (animar && !ctx.reducir && e === 'abierto') {
        [].forEach.call(caja.querySelectorAll('rect,line,circle'), function (r, i) {
          r.style.opacity = 0; setTimeout(function () { r.style.opacity = 1; }, 12 * Math.floor(i / 3));
        });
      }
    }
    var bAbrir = ctx.boton('ABRIR LOS ' + o.n + ' EXPEDIENTES', function () {
      pintar('abierto', true); bAbrir.hidden = true; bOrden.hidden = false; ctx.registrar('expedientes_' + o.grupo, { accion: 'abrir' });
      ctx.anunciar('Abiertos: ' + o.n + ' expedientes. Tarjeta azul con círculo: sin delito nuevo. Tarjeta roja con una X: con delito nuevo.'); fin();
    }, 'sec', acc);
    var bOrden = ctx.boton('ORDENAR POR RESULTADO', function () {
      var e = ctx.datos.pila === 'ordenado' ? 'abierto' : 'ordenado';
      pintar(e); bOrden.textContent = e === 'ordenado' ? 'VOLVER AL DESORDEN' : 'ORDENAR POR RESULTADO';
      ctx.registrar('expedientes_' + o.grupo, { accion: e });
    }, 'sec', acc);
    cuerpo.appendChild(acc);
    pintar(est0);
    bAbrir.hidden = est0 !== 'cerrado'; bOrden.hidden = est0 === 'cerrado';
    if (est0 === 'ordenado') bOrden.textContent = 'VOLVER AL DESORDEN';
    var ley = ctx.el('p', 'nota', 'Cada tarjeta es un joven. Azul con círculo: sin delito nuevo registrado. Roja con una X: con delito nuevo. El orden es inventado: los registros son anónimos y solo se publicaron los totales.');
    cuerpo.appendChild(ley);
    if (est0 !== 'cerrado') fin();
  }
  function piezaVisita(ctx, dentro) {
    var n = ctx.el('div', 'pieza'); n.appendChild(ctx.el('b', null, 'LA VISITA · PRISION DE RAHWAY, DESDE 1976'));
    n.appendChild(ctx.el('p', null, 'Un grupo de presos con condenas largas, los Lifers, recibe a jóvenes de 12 a 19 años que le mandan distintas agencias. En dos o tres horas les cuentan, de frente y con dureza, cómo es la vida en la prisión.'));
    n.appendChild(ctx.el('p', null, 'Un informe de 1979 cuenta 3,257 jóvenes al año en la visita. Sus promotores dicen que entre 80 y 90 % no vuelve a delinquir.'));
    dentro.appendChild(n);
  }

  window.CASO_PAGINA = {
    id: '5.8', version: 'pagina-1.0', titulo: '¿FUNCIONA EL SUSTO?', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx, cuerpo) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de un programa real con adolescentes de 12 a 19 años y de sus registros en tribunales de menores. Trabajamos con conteos publicados: sin rostros, sin nombres y sin testimonios.');
        ctx.p('Imagina que es 1979. El tribunal de menores de tu estado quiere copiar la visita de Rahway y mandar a los jóvenes que le llegan. Es barata y un documental ya la hizo famosa. Antes de decidir, te piden una recomendación. Llegó el expediente.');
        ctx.expediente([['LA VISITA', 'Qué es, a quién reciben y qué dicen sus promotores.'], ['46 EXPEDIENTES', 'Jóvenes de Nueva Jersey que fueron a la visita, revisados en el tribunal de menores al menos seis meses después.'],
          ['UN SOBRE CERRADO', 'Otros 35 expedientes del mismo estudio. Se abre más adelante.'], ['EL INFORME DEL ASISTENTE', 'Un resumen de lo que se ha medido en otros estados. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Datos reales.</b> Los conteos y porcentajes son los que publicaron los estudios. No hay datos inventados; lo único inventado es el orden de las tarjetas, porque los registros son anónimos.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        piezaVisita(ctx, cuerpo);
        ctx.p('<b>¿Qué le hace la visita a la conducta de los jóvenes en los meses siguientes?</b> Todavía no abres ningún expediente.');
        ctx.apuesta(['Los aleja mucho del delito: el susto funciona', 'Los aleja un poco: ayuda, pero menos de lo que dicen', 'No cambia nada: harían lo mismo sin la visita', 'Los acerca al delito: les va peor después del susto']);
      } },

      { id: 'fueron', titulo: 'LOS QUE FUERON', render: function (ctx, cuerpo) {
        ctx.p('Un equipo de la Universidad Rutgers siguió a jóvenes que las agencias mandaron a la visita. Al menos seis meses después, revisó si tenían un <b>delito nuevo registrado</b> en el tribunal de menores.');
        var r1 = ctx.el('div'), r2 = ctx.el('div');
        pila(ctx, cuerpo, { n: NJ.fueron.jovenes, con: NJ.fueron.con_delito_nuevo, semilla: 1978, quien: 'fueron a la visita', grupo: 'fueron' }, function () {
          if (r1.childNodes.length) return;
          r1.appendChild(ctx.el('p', null, 'Cuenta las tarjetas sin delito nuevo y conviértelas en porcentaje, como lo hacen los promotores.'));
          ctx.calculadora(r1);
          ctx.reto({ id: 'reto_sin_delito_fueron', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', dentro: r1,
            pregunta: 'De los ' + NJ.fueron.jovenes + ' jóvenes que fueron a la visita, ¿qué porcentaje no tuvo un delito nuevo registrado?',
            etiqueta: 'Tu respuesta (por ciento, con un decimal)',
            pista: 'Ordena las tarjetas, cuenta las azules, divide entre el total y multiplica por 100.',
            alResponder: paso2, alSaltar: paso2 });
        });
        cuerpo.appendChild(r1); cuerpo.appendChild(r2);
        function paso2() {
          if (r2.childNodes.length) return;
          r2.appendChild(ctx.el('p', null, 'Sus promotores hablaban de 80 a 90 %. Tu cuenta da menos, pero más de la mitad de los que fueron no volvió a aparecer en el tribunal. ¿Eso es un éxito?'));
          r2.appendChild(ctx.el('p', null, 'Otro dato del expediente: ' + NJ.fueron.sin_antecedentes + ' de los ' + NJ.fueron.jovenes + ' no tenían ningún antecedente de delincuencia antes de la visita.'));
          ctx.desplegable('¿Qué es un antecedente?', ['Antecedente: un registro previo en el tribunal de menores por un delito o una falta. Un joven sin antecedentes nunca había tenido un caso.'], r2);
          r2.appendChild(ctx.el('p', null, 'Antes de firmar nada: ¿qué les habría pasado a jóvenes parecidos si no hubieran ido?'));
          ctx.listo();
        }
        if (ctx.S.retos.reto_sin_delito_fueron || (ctx.S.datos._luego || {}).reto_sin_delito_fueron) paso2();
      } },

      { id: 'control', titulo: 'EL SOBRE CERRADO', render: function (ctx, cuerpo) {
        ctx.p('En el mismo estudio, las mismas agencias mandaron a otros <b>35 jóvenes que no fueron a la visita</b>. Se revisaron igual: los mismos registros del tribunal, el mismo plazo de al menos seis meses.');
        var r1 = ctx.el('div'), res = ctx.el('div'), nom = ctx.el('div');
        pila(ctx, cuerpo, { n: NJ.no_fueron.jovenes, con: NJ.no_fueron.con_delito_nuevo, semilla: 1979, quien: 'no fueron a la visita', grupo: 'no_fueron' }, function () {
          if (r1.childNodes.length) return;
          r1.appendChild(ctx.el('p', null, 'Haz la misma cuenta con este grupo y compara con la tuya de la sección anterior.'));
          ctx.calculadora(r1);
          ctx.reto({ id: 'reto_diferencia_control', titulo: '★★ RETO 2', dificultad: 2, tipo: 'numero', dentro: r1,
            pregunta: 'El porcentaje sin delito nuevo de los que no fueron, ¿cuántos puntos porcentuales está por encima del de los que sí fueron?',
            etiqueta: 'Tu respuesta (puntos porcentuales, con un decimal)',
            pista: 'Calcula el porcentaje sin delito nuevo de los 35 y réstale el de los 46.',
            alResponder: function () { comparar(); nombrar(); ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        });
        cuerpo.appendChild(r1); cuerpo.appendChild(res); cuerpo.appendChild(nom);
        function comparar() {
          if (res.childNodes.length) return;
          var a = NJ.fueron, b = NJ.no_fueron;
          res.appendChild(ctx.el('h3', null, 'LOS DOS GRUPOS, LADO A LADO'));
          ctx.barras({ categorias: ['Sin delito nuevo', 'Con delito nuevo'], max: 100, decimales: 1, series: [
            { nombre: 'Fueron (' + a.jovenes + ')', color: 'var(--tq-comal)', valores: [100 * a.sin_delito_nuevo / a.jovenes, 100 * a.con_delito_nuevo / a.jovenes] },
            { nombre: 'No fueron (' + b.jovenes + ')', color: 'var(--tq-anil)', valores: [100 * b.sin_delito_nuevo / b.jovenes, 100 * b.con_delito_nuevo / b.jovenes] }],
            pie: 'Porcentaje de cada grupo, de 0 a 100. Fueron: ' + a.con_delito_nuevo + ' de ' + a.jovenes + ' con delito nuevo; no fueron: ' + b.con_delito_nuevo + ' de ' + b.jovenes + '.' }, res);
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Los 35 que no fueron son un <b>grupo de control</b>: jóvenes parecidos, mandados por las mismas agencias, que no recibieron el programa. Sin ellos, «más de la mitad no volvió» suena a éxito. Con ellos se ve que, sin la visita, les fue mejor.',
            'La diferencia entre los dos grupos es el <b>efecto del programa</b>, en promedio por joven. La tasa de éxito de los que fueron, sola, no lo mide: también cuenta a quienes no habrían vuelto a delinquir de todos modos.',
            'Para que la comparación sea justa, quién va y quién no se decide por sorteo: <b>asignación al azar</b>. Así los dos grupos se parecen en todo lo demás, también en lo que no se ve.',
            '<b>Lo que no cuadra del todo:</b> el informe reconoce que el sorteo no se pudo hacer puramente al azar en todas las agencias, y los grupos no quedaron iguales (' + NJ.no_fueron.sin_antecedentes + ' de ' + NJ.no_fueron.jovenes + ' sin antecedentes entre los que no fueron, contra ' + NJ.fueron.sin_antecedentes + ' de ' + NJ.fueron.jovenes + ' entre los que fueron). Un solo estudio así no basta: hay que ver otros.'],
            ['../../labs/level-9/experimentacion.html', 'Laboratorio: experimentación'], nom);
        }
        if (ctx.S.retos.reto_diferencia_control) { comparar(); nombrar(); ctx.listo(); } else if ((ctx.S.datos._luego || {}).reto_diferencia_control) ctx.listo();
      } },

      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Nueva Jersey es un solo estudio. Le encargas al asistente reunir los otros ensayos que sortearon quién iba a una visita parecida y quién no.');
        ctx.p('Un buen encargo dice <b>qué quieres, con qué datos, cómo sabrás que está bien y qué no debe hacer</b>.', 'nota');
        ctx.campo({ id: 'encargo', etiqueta: 'Tu encargo al asistente', renglones: 4, max: 800, inicial: ctx.S.respuestas.encargo || '' });
        var g = ctx.guardado(), inf = ctx.el('div');
        ctx.boton('ENVIAR EL ENCARGO', function () {
          var t = (ctx.datos.encargo || '').trim();
          if (!t) { g.className = 'guardado mal'; g.textContent = 'Escribe tu encargo antes de enviarlo.'; return; }
          ctx.marcarGuardado(g, ctx.responder('encargo', t, 'delegar')); informe();
        });
        cuerpo.appendChild(inf);
        var FILAS = ['michigan_1967', 'illinois_1979', 'virginia_1981', 'texas_1981', 'nueva_jersey_1979', 'california_1983'];
        function nombreEst(e) { return e.estado + ', ' + e.anio; }
        function pct(v) { return ctx.fmt(v, v % 1 ? 1 : 0) + ' %'; }
        function informe() {
          if (inf.childNodes.length) return;
          var aviso = ctx.el('p'); aviso.innerHTML = 'El asistente entregó esto. <b>Puede tener un error.</b> Revisa antes de usarlo.'; inf.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME: SEIS ESTUDIOS CON SORTEO'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          // El asistente copia los porcentajes de cada estudio; en una fila, el de cada grupo va en la columna del otro.
          var filas = FILAS.map(function (id) {
            var e = est(id), f = e.pct_fueron, n = e.pct_no_fueron;
            if (id === 'california_1983') { var x = f; f = n; n = x; }
            return [nombreEst(e), e.que_se_conto, pct(f), pct(n)];
          });
          pz.appendChild(ctx.tabla(['Estudio', 'Qué contó', 'Fueron', 'No fueron'], filas, { caja: 'Tabla del informe' }));
          pz.appendChild(ctx.el('p', null, 'Porcentaje de cada grupo con el resultado de la columna «Qué contó», en el primer seguimiento. Michigan 1979 (JOLT) no da porcentajes; lo dejé fuera.'));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: en cinco de los seis estudios a los que fueron les fue peor, pero en California la visita bajó los arrestos 14 puntos. Los resultados son mixtos. Recomiendo una visita como la de California y revisar las demás.'));
          inf.appendChild(pz);
          inf.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          inf.appendChild(ctx.el('p', 'nota', 'Cada botón abre lo que dice la revisión de 2013 sobre un estudio. Elige cuáles revisar.'));
          var lib, f = ctx.el('div', 'acciones'); f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Notas de los estudios'); inf.appendChild(f);
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          FILAS.forEach(function (id) {
            var e = est(id);
            ctx.boton('NOTA: ' + e.estado.toUpperCase() + ' ' + e.anio, function () {
              var t = nombreEst(e) + ', ' + e.programa + ': ' + pct(e.pct_fueron) + ' de los que fueron contra ' + pct(e.pct_no_fueron) +
                ' de los que no fueron. Contó: ' + e.que_se_conto.toLowerCase() + (e.seguimiento ? ', ' + e.seguimiento : '') + '. ' + e.nota + '.';
              anotar(id, t);
            }, 'sec', f);
          });
          ctx.boton('CONTAR EN CUANTOS ESTUDIOS DEL INFORME LES FUE PEOR A LOS QUE FUERON', function () {
            var peor = filas.filter(function (r) { return parseFloat(r[2]) > parseFloat(r[3]); }).length;
            anotar('contar', 'Según la tabla del informe, a los que fueron les fue peor en ' + peor + ' de ' + filas.length + ' estudios.');
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), inf, 'Todavía no revisas nada.');
          var verif = ctx.el('div'); verif.hidden = !ctx.S.retos.reto_error_informe && !(ctx.S.datos._luego || {}).reto_error_informe && !ctx.S.respuestas.verificacion;
          ctx.reto({ id: 'reto_error_informe', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: inf,
            pregunta: '¿Dónde está el error del informe?',
            opciones: ['Volteó las columnas de California: allí también les fue peor a los que fueron', 'Copió al revés Michigan 1967: en ese estudio les fue mejor a los que fueron',
              'Usó mal Texas: para la visita sola, el estudio da 39 % y no el 36 % de la tabla', 'No tiene error: los estudios de verdad no se ponen de acuerdo entre ellos'],
            pista: 'Compara cada fila de la tabla con la nota de su estudio. Empieza por la que cambia la conclusión.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          inf.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar o desconfiar del informe y qué encontraste. Busca dos comprobaciones distintas.' });
        }
        if (ctx.S.respuestas.encargo) informe();
      } },

      { id: 'quien', titulo: 'QUIEN PAGA EL ERROR', render: function (ctx, cuerpo) {
        ctx.p('Ahora cambia la pregunta. Si un estado manda a sus jóvenes a la visita y la visita los empeora, <b>¿quién paga?</b>');
        var dec = ctx.el('div', 'pieza'); dec.appendChild(ctx.el('b', null, 'QUIEN DECIDE Y QUIEN VA'));
        dec.appendChild(ctx.el('p', null, 'Deciden: las agencias que mandan jóvenes, la prisión que recibe la visita y los estados que la copian (en 1979, unos 38 la tenían o la planeaban).'));
        dec.appendChild(ctx.el('p', null, 'Van: jóvenes de 12 a 19 años. En Nueva Jersey, ' + NJ.fueron.sin_antecedentes + ' de cada ' + NJ.fueron.jovenes + ' no tenían antecedentes.'));
        cuerpo.appendChild(dec);
        ctx.p('Si la diferencia de Nueva Jersey se repitiera, así se verían 100 jóvenes mandados a la visita (redondeado a enteros):');
        var a = NJ.fueron, b = NJ.no_fueron, igual = Math.round(100 * b.con_delito_nuevo / b.jovenes),
          extra = Math.round(100 * a.con_delito_nuevo / a.jovenes) - igual, nada = 100 - igual - extra;
        var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 320 84'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.maxWidth = '560px';
        var s = '';
        for (var i = 0; i < 100; i++) {
          var x = (i % 20) * 16 + 2, y = Math.floor(i / 20) * 16 + 2;
          if (i < igual) s += '<rect x="' + x + '" y="' + y + '" width="13" height="13" fill="var(--tq-gris)"/>';
          else if (i < igual + extra) s += '<rect x="' + x + '" y="' + y + '" width="13" height="13" fill="var(--tq-salsa)"/>' +
            '<line x1="' + (x + 3) + '" y1="' + (y + 3) + '" x2="' + (x + 10) + '" y2="' + (y + 10) + '" stroke="var(--tq-papel)" stroke-width="2"/>' +
            '<line x1="' + (x + 10) + '" y1="' + (y + 3) + '" x2="' + (x + 3) + '" y2="' + (y + 10) + '" stroke="var(--tq-papel)" stroke-width="2"/>';
          else s += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="11" height="11" fill="none" stroke="var(--tq-papel-sombra)" stroke-width="2"/>';
        }
        svg.innerHTML = s;
        svg.setAttribute('aria-label', 'Cien jóvenes: ' + igual + ' con un delito nuevo que habrían tenido aun sin la visita, ' + extra + ' con un delito nuevo de más y ' + nada + ' sin delito nuevo.');
        cuerpo.appendChild(svg);
        cuerpo.appendChild(ctx.lista(['Cuadro gris: ' + igual + ' con un delito nuevo que habrían tenido aun sin la visita.', 'Cuadro rojo con X: ' + extra + ' con un delito nuevo de más.', 'Cuadro vacío: ' + nada + ' sin delito nuevo.']));
        ctx.p('Es una cuenta de servilleta con un solo estudio: sirve para ver el tamaño del costo, no para predecirlo.', 'nota');
        var rr = ctx.el('div'), nom = ctx.el('div'); cuerpo.appendChild(rr); cuerpo.appendChild(nom);
        ctx.calculadora(rr);
        ctx.reto({ id: 'reto_cuantos_pagan', titulo: '★★ RETO 4', dificultad: 2, tipo: 'numero', dentro: rr,
          pregunta: 'En un año pasaban por la visita de Rahway 3,257 jóvenes. Si la diferencia de Nueva Jersey se repitiera, ¿cuántos de ellos tendrían un delito nuevo de más?',
          etiqueta: 'Tu respuesta (jóvenes, un número entero)',
          pista: 'Usa la diferencia de puntos del reto 2 como fracción: divídela entre 100 y multiplícala por los jóvenes del año.',
          alResponder: function () { habito(); ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        function habito() {
          if (nom.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, '¿QUIEN PAGA EL ERROR?'));
          t.appendChild(ctx.tabla(['Quién', 'Qué arriesga si la visita falla'], [
            ['Quien decide (agencia, prisión, estado)', 'Casi nada: la visita es barata y el éxito que se cuenta es el de su propia lista'],
            ['Los jóvenes que van', 'Un registro de más en el tribunal y lo que viene después'],
            ['Quienes sufren esos delitos', 'El daño de cada delito de más; nunca decidieron nada'],
            ['Quienes pagan impuestos', 'Tribunales, policía y encierro de cada caso nuevo']]));
          t.appendChild(ctx.el('p', null, 'Cuando quien decide no carga el costo del error, nadie tiene prisa por medirlo con un grupo que no fue. Por eso la pregunta va antes de decidir: si me equivoco, ¿quién paga?'));
          nom.appendChild(t);
        }
        if (ctx.S.retos.reto_cuantos_pagan) { habito(); ctx.listo(); } else if ((ctx.S.datos._luego || {}).reto_cuantos_pagan) ctx.listo();
      } },

      { id: 'firma', titulo: 'FIRMA TU RECOMENDACION', render: function (ctx, cuerpo) {
        piezaVisita(ctx, cuerpo);
        ctx.p('Recomienda y firma. Una decisión firmada dice <b>qué decides, con qué certeza, qué no sabes, quién paga si te equivocas y qué te haría cambiar</b>. Lo que encontraron los estudios viene después.');
        var OPC = ['Mandar a los jóvenes del estado a una visita como la de Rahway', 'Probarlo antes con un sorteo: unos van, otros no, y comparar', 'No mandar a nadie y buscar programas ya probados con un sorteo', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu recomendación' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para el tribunal', renglones: 2, max: 300 });
        ctx.campo({ id: 'paga', etiqueta: 'Si me equivoco, ¿quién paga y cómo?', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de recomendación', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI RECOMENDACION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una recomendación y escribe la frase para el tribunal. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Recomiendo: ' + dec + '. Para el tribunal: ' + d.frase.trim() + '. Si me equivoco, paga: ' + (d.paga || '') + '. Certeza: ' + (d.certeza || 'Media') +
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
        ctx.h3('LO QUE ENCONTRO NUEVA JERSEY');
        cuerpo.appendChild(ctx.lista([
          'James O. Finckenauer (Universidad Rutgers) entregó su informe el 18 de abril de 1979: ' + NJ.fueron.con_delito_nuevo + ' de ' + NJ.fueron.jovenes + ' jóvenes que fueron (' + ctx.fmt(100 * NJ.fueron.con_delito_nuevo / NJ.fueron.jovenes, 1) + ' %) tuvieron un delito nuevo registrado, contra ' + NJ.no_fueron.con_delito_nuevo + ' de ' + NJ.no_fueron.jovenes + ' que no fueron (' + ctx.fmt(100 * NJ.no_fueron.con_delito_nuevo / NJ.no_fueron.jovenes, 1) + ' %).',
          'El informe pidió repensar el programa, sobre todo porque varios estados planeaban copiarlo por anuncios de éxito prematuros. El 4 de junio de 1979, el Congreso de Estados Unidos celebró una audiencia sobre el programa.']));
        ctx.h3('LO QUE ENCONTRARON TODOS LOS SORTEOS');
        cuerpo.appendChild(ctx.lista([
          'Petrosino, Turpin-Petrosino, Hollis-Peel y Lavenberg (revisión Campbell y Cochrane, 2013) reunieron nueve ensayos aleatorizados de visitas a la prisión, de 1967 a 1992, en ocho estados. Siete traen datos para combinarlos.',
          'En California, el informe del asistente tenía las columnas al revés: la revisión da 81 % de los que fueron arrestados contra 67 % de los que no fueron. En los seis estudios con porcentajes, a los que fueron les fue peor; en Virginia la diferencia es de solo 2 puntos.',
          'Combinados, los momios de un delito nuevo entre los que fueron son 1.68 veces los del grupo de control (intervalo de 1.20 a 2.36; con otro método, 1.72). Sin Nueva Jersey, 1.47 (1.03 a 2.11): el resultado no depende del estudio que tú revisaste.',
          'Su conclusión: estos programas probablemente tienen un efecto dañino y aumentan la delincuencia, comparados con no hacer nada con los mismos jóvenes.']));
        ctx.h3('QUIEN PAGA, SEGUN UNA ESTIMACION DE HOY');
        var tot = -WS.total_beneficios;
        cuerpo.appendChild(ctx.tabla(['Quién', 'Daño esperado por joven (dólares de 2023)'], [
          ['Otras personas (en los delitos, sobre todo quienes los sufren)', comas(-WS.otras_personas)],
          ['Quienes pagan impuestos', comas(-WS.contribuyentes)],
          ['Efectos indirectos que calcula el modelo', comas(-WS.indirectos)],
          ['El propio joven', comas(-WS.participantes)],
          ['Total', comas(tot)]], { caja: 'Daño esperado por joven, según WSIPP' }));
        ctx.p('El Instituto de Políticas Públicas del Estado de Washington (WSIPP) estima que el programa cuesta unos ' + (-WS.costo_neto_del_programa) + ' dólares por joven y que su daño esperado es de ' + comas(tot) + ': más de la mitad recae en personas que nunca decidieron nada. Es un modelo, no una factura: le da solo 4 % de probabilidad a que los beneficios superen los costos.');
        ctx.verificado('SCARED STRAIGHT · VERIFICADO', [
          ['LO QUE SI PASO', 'El documental sobre la visita ganó el Óscar el 9 de abril de 1979 y ese mismo año se habló en el Congreso de unos 38 estados que tenían o planeaban programas parecidos. El estudio con grupo de control decía lo contrario que la tasa de éxito.'],
          ['DESPUES', 'En 2011, dos responsables federales de justicia de EE. UU. (Laurie O. Robinson, de la Oficina de Programas de Justicia, y Jeff Slowikowski, de la oficina de justicia juvenil) escribieron que estos programas son ineficaces y potencialmente dañinos, y que el Departamento de Justicia desalienta financiarlos.'],
          ['LO QUE SE DISCUTE', 'Nueva Jersey no fue un sorteo puro; cada estudio contó algo distinto (arrestos, tribunal, policía) en plazos de 5 a 15 meses. Los estudios miden el efecto, no por qué ocurre: las razones siguen sin probarse.']]);
        var m = /^Recomiendo: (.+?)\. Para el tribunal/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, '«80 a 90 % de éxito» contaba a los que no volvieron, no a los que la visita cambió. Y el costo del error no lo pagaban quienes lo contaban.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En 1979'], [
          ['Don Juan pone a los meseros nuevos a ver un video de clientes furiosos «para que no se equivoquen»', 'La visita a la prisión para que los jóvenes no vuelvan'],
          ['Presume que casi ninguno de los que lo vieron tuvo quejas', '«80 a 90 % de éxito»'],
          ['Lo justo: sortear quién ve el video y comparar las quejas de los dos grupos', 'Los ensayos que sortearon quién iba a la visita'],
          ['Si el video los pone nerviosos y se equivocan más, pagan los clientes y los meseros, no quien hizo el video', 'Si la visita falla, pagan los jóvenes y quienes sufren los delitos de más']]));
        ctx.cierre({ codigo: '5.8', pregunta: 'Piensa en un programa, una regla o una capacitación de tu trabajo que «funciona» según quien la promueve. ¿<b>Contra quién se compara</b> ese éxito? Y si resultara dañina, ¿<b>quién pagaría el error</b> y quién la decidió?',
          etiqueta: 'Mi decisión: contra quién comparo y quién paga si me equivoco',
          frase: '¿Quién paga el error? Antes de aplicar algo a personas, compáralo contra un grupo que no lo recibe y pregunta quién carga el costo si falla: casi nunca es quien decide.' });
        ctx.desplegable('Glosario', [
          'Antecedente: un registro previo en el tribunal de menores por un delito o una falta.',
          'Tasa de éxito: el porcentaje de los que recibieron un programa a quienes les fue bien. Sola, no dice qué hizo el programa.',
          'Grupo de control: personas parecidas que no reciben el programa y se miden igual, para saber qué habría pasado sin él.',
          'Asignación al azar: decidir por sorteo quién recibe el programa, para que los dos grupos se parezcan en todo lo demás.',
          'Efecto del programa: la diferencia entre el grupo que lo recibe y el grupo de control.',
          'Revisión sistemática: buscar y reunir todos los estudios que responden la misma pregunta, con reglas fijadas antes.',
          'Metaanálisis: combinar los resultados de varios estudios en una sola estimación.',
          'Momios: probabilidad de que algo pase entre probabilidad de que no pase. Una razón de momios de 1.68 quiere decir momios 1.68 veces más altos en un grupo que en el otro.',
          'Intervalo de confianza: el rango de valores compatibles con los datos; si no incluye el 1, la razón de momios se distingue de «sin efecto».']);
        ctx.desplegable('Fuentes', [
          ['https://www.ncjrs.gov/pdffiles1/Digitization/58618NCJRS.pdf', 'Finckenauer, J. O. (1979). Juvenile Awareness Project: Evaluation Report No. 2. NCJ 58618.'],
          ['https://www.ojp.gov/pdffiles1/Digitization/62934NCJRS.pdf', 'Berkman, D. J. y Smith, C. P. (1979). A Preliminary Comparative Analysis of Selected Juvenile Aversion Programs. NCJ 62934.'],
          ['https://publikationen.uni-tuebingen.de/xmlui/bitstream/10900/64695/1/Petrosino_Scared_Straight_Update.pdf', 'Petrosino, A., Turpin-Petrosino, C., Hollis-Peel, M. E. y Lavenberg, J. G. (2013). Scared Straight and Other Juvenile Awareness Programs for Preventing Juvenile Delinquency. Campbell Systematic Reviews 2013:5.'],
          ['https://wsipp.wa.gov/BenefitCost/Program/114', 'Washington State Institute for Public Policy: Juvenile awareness programs (such as Scared Straight), benefit-cost.'],
          ['https://www.oscars.org/oscars/ceremonies/1979', 'The Academy: 51.a ceremonia de los Óscar (1979).'],
          ['https://search.worldcat.org/oclc/6089806', 'Oversight on Scared Straight: hearing, House of Representatives, June 4, 1979.'],
          ['https://www.baltimoresun.com/2011/01/31/scary-and-ineffective/', 'Robinson, L. O. y Slowikowski, J. (2011). The Baltimore Sun.']
        ]);
      } }
    ]
  };
})();
