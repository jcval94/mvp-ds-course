/* Caso 9.7 (S21 del temario; id provisional) · ¿Cuánto tiempo ahorra la IA? (METR, principios de 2025) — se resuelve
   en la página (docs/casos-pagina/9-7-metr-desarrolladores-ia-2025.md). Caso principal de la clase 20 («Delegar a un
   agente sin perder el control»), formato completo (~45 min). Hábito: ¿qué mide realmente este número?
   CIFRAS REALES (casos/data/metr-desarrolladores-ia-2025/cifras.csv, con fuente por renglón): las publicadas por METR
   (arXiv:2507.09089, CC BY 4.0, y sus publicaciones de 2025 y 2026) y los promedios por grupo calculados con su tabla
   pública (data_complete.csv), sin copiar sus filas: la tabla no declara licencia. El informe del agente trae un error
   plantado; las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «Contra su propia
   estimación», después del reto 4. Sin víctimas: el reto del informe lleva una opción con humor de oficina. */
(function () {
  'use strict';
  /* Promedios por grupo (minutos; tiempo total como en regression.py de METR) */
  var REAL_CON = 134.5, REAL_SIN = 100.6, EST_CON = 116.1, EST_SIN = 106.2, COL_CON = 85.2, COL_SIN = 111.6;
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var NS = 'http://www.w3.org/2000/svg';
  var signo = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' %'; };
  var palabras = function (v) { return v === 0 ? 'el mismo tiempo' : Math.abs(v) + ' % ' + (v < 0 ? 'menos' : 'más') + ' tiempo'; };

  /* Lo que el alumno anotó como su número en la apuesta (control «estimacion»), o null. */
  function miNumero(ctx) {
    var c = ctx.controles('estimacion'), ult = c.length ? c[c.length - 1] : null;
    if (ult && typeof ult.pct === 'number') return ult.pct;
    var a = ctx.S.datos.apuesta || {};
    return ctx.S.hip && typeof a.pct === 'number' ? a.pct : null;
  }
  /* Las cuatro franjas de la apuesta: la base cuenta la franja (hipótesis) y el número va como control. */
  var FRANJAS = ['Mucho menos tiempo con IA: 30 % menos o todavía menos', 'Algo menos tiempo con IA: entre 10 y 29 % menos',
    'Casi el mismo tiempo: menos de 10 % de diferencia', 'Más tiempo con IA: 10 % más o todavía más'];
  function franja(v) { return v <= -30 ? FRANJAS[0] : v <= -10 ? FRANJAS[1] : v < 10 ? FRANJAS[2] : FRANJAS[3]; }

  /* Línea de porcentajes de tiempo: una fila por cifra, con su punto (y su intervalo, si lo tiene), de −60 a +60.
     Cada fila mide 42 unidades de 320 (unos 44 px en un celular de 390 px) para que se pueda tocar.
     filas = [{ id, nombre, v, de, a, tipo: 'cree' | 'mide' | 'tuyo', texto }]. Tocar una fila la describe abajo. */
  function linea(ctx, filas, o) {
    var caja = ctx.el('div'), svg = document.createElementNS(NS, 'svg'), W = 320, top = 26, alto = 42;
    var H = top + filas.length * alto + 40, x0 = 132, x1 = 304, X = function (v) { return Math.round(x0 + (Math.max(-60, Math.min(60, v)) + 60) / 120 * (x1 - x0)); };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img'); svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    svg.setAttribute('aria-label', o.alt + ' ' + filas.map(function (f) { return f.nombre + ': ' + (f.v == null ? 'sin dato' : palabras(f.v)) + (f.de != null ? ' (intervalo de ' + signo(f.de) + ' a ' + signo(f.a) + ')' : ''); }).join('. ') + '.');
    var lect = ctx.el('p', 'nota'); lect.setAttribute('role', 'status');
    var sel = null;
    function pintar() {
      var s = '<rect width="' + W + '" height="' + H + '" fill="var(--tq-papel)"/>';
      [-60, -30, 0, 30, 60].forEach(function (v) {
        s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + filas.length * alto) + '" stroke="' + (v === 0 ? 'var(--tq-comal-texto)' : 'var(--tq-papel-sombra)') + '" stroke-width="' + (v === 0 ? 2 : 1) + '"/>' +
          '<text x="' + X(v) + '" y="' + (top + filas.length * alto + 14) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + (v > 0 ? '+' : '') + v + '</text>';
      });
      s += '<text x="' + X(0) + '" y="14" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">IGUAL</text>' +
        '<text x="' + X(-30) + '" y="14" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">MENOS</text>' +
        '<text x="' + X(30) + '" y="14" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">MAS</text>' +
        '<text x="' + ((x0 + x1) / 2) + '" y="' + (H - 6) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">% de tiempo con IA</text>';
      filas.forEach(function (f, i) {
        var y = top + i * alto, cy = y + alto / 2, color = f.tipo === 'mide' ? 'var(--tq-anil)' : f.tipo === 'tuyo' ? 'var(--tq-salsa)' : 'var(--tq-comal)';
        if (sel === i) s += '<rect x="0" y="' + y + '" width="' + W + '" height="' + alto + '" fill="var(--tq-papel-sombra)" opacity=".45"/>';
        s += '<text x="4" y="' + (cy + 4) + '" font-size="11" fill="var(--tq-tinta)">' + f.nombre + '</text>' +
          '<text x="124" y="' + (cy + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-tinta)" font-weight="700">' + (f.v == null ? '?' : signo(f.v)) + '</text>';
        if (f.de != null) s += '<rect x="' + X(f.de) + '" y="' + (cy - 1) + '" width="' + Math.max(1, X(f.a) - X(f.de)) + '" height="3" fill="' + color + '" opacity=".55"/>' +
          '<rect x="' + X(f.de) + '" y="' + (cy - 4) + '" width="2" height="9" fill="' + color + '"/><rect x="' + (X(f.a) - 1) + '" y="' + (cy - 4) + '" width="2" height="9" fill="' + color + '"/>';
        if (f.v != null) {
          var xv = X(f.v);
          if (f.tipo === 'cree') s += '<rect x="' + (xv - 5) + '" y="' + (cy - 5) + '" width="10" height="10" fill="var(--tq-papel)" stroke="' + color + '" stroke-width="3"/>';
          else if (f.tipo === 'tuyo') s += '<rect x="' + (xv - 5) + '" y="' + (cy - 5) + '" width="10" height="10" fill="' + color + '" transform="rotate(45 ' + xv + ' ' + cy + ')"/>';
          else s += '<rect x="' + (xv - 5) + '" y="' + (cy - 5) + '" width="10" height="10" fill="' + color + '"/>';
        }
        s += '<rect data-fila="' + i + '" x="0" y="' + y + '" width="' + W + '" height="' + alto + '" fill="transparent" style="cursor:pointer"/>';
      });
      svg.innerHTML = s;
    }
    svg.addEventListener('click', function (e) {
      var i = e.target && e.target.getAttribute && e.target.getAttribute('data-fila');
      if (i == null) return; sel = +i; pintar(); lect.textContent = filas[sel].nombre + ': ' + filas[sel].texto;
    });
    caja.appendChild(svg);
    var ley = ctx.el('p', 'nota'); ley.textContent = 'Cuadro hueco: lo que alguien esperaba o creía. Cuadro lleno: una medición (la raya es su intervalo). Rombo: lo tuyo. Toca una fila para leerla.';
    caja.appendChild(ley); caja.appendChild(lect);
    pintar();
    (o.dentro || ctx.el('div')).appendChild(caja);
    return { svg: svg, pintar: pintar, filas: filas };
  }

  window.CASO_PAGINA = {
    id: '9.7', version: 'pagina-1.0', titulo: '¿CUANTO TIEMPO AHORRA LA IA?', intro: './', minutos: 45,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Principios de 2025. METR, un grupo independiente que evalúa sistemas de inteligencia artificial, quiso medir cuánto cambia la IA el trabajo de programadores expertos en sus propios proyectos. Un comité te va a pedir una sola cifra para decidir. <i>Tu papel y el comité son inventados; los datos, no.</i>');
        ctx.expediente([['EL DISEÑO', 'Dieciséis programadores con unos cinco años, en promedio, en sus propios proyectos de código abierto. Cada quien trajo tareas reales; antes de empezar cada una, estimó cuántos minutos le tomaría con IA y sin IA, y luego un sorteo decidía con cuál de las dos la hacía. Abierto.'],
          ['EL REGISTRO DE MINUTOS', 'Cuánto tomó cada tarea, de principio a fin, en los dos grupos. Cerrado.'],
          ['EL INFORME DEL AGENTE', 'Una cifra lista para el comité, preparada por un agente de análisis. Todavía no la abres.', true]]);
        ctx.desplegable('¿Qué es una tarea de un proyecto de código abierto?', ['Código abierto: programas cuyo código cualquiera puede leer y mejorar; los mantienen personas de muchos lugares.',
          'Tarea (issue): un error por corregir o una mejora por hacer, anotada en la lista del proyecto.',
          'Solicitud de cambios (pull request): el paquete de cambios que alguien propone para resolver una tarea; otra persona lo revisa y, si hace falta, pide correcciones.',
          'Asistente de código con IA: un editor de programas que sugiere y escribe código con un modelo de lenguaje; en este estudio, sobre todo Cursor.']);
        ctx.aviso('<b>Cifras reales.</b> Salen del estudio de METR (artículo de julio de 2025). Los promedios por grupo los calculamos con la tabla pública del estudio, con su misma forma de medir el tiempo; sus 246 filas no se copian aquí porque no tienen una licencia abierta. Las fuentes están al final del caso.');
      } },

      /* 2 · la apuesta: un número, antes de ver el registro */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var d = ctx.datos;
        ctx.p('<b>Antes de abrir el registro: en las tareas con IA permitida, ¿cuánto cambió el tiempo comparado con las tareas sin IA?</b> Mueve el control hasta tu número: a la izquierda, menos tiempo con IA; a la derecha, más.');
        var l = ctx.el('label', 'campo'), sp = ctx.el('span'); l.appendChild(sp);
        var r = document.createElement('input'); r.type = 'range'; r.min = -60; r.max = 60; r.step = 1; r.value = typeof d.pct === 'number' ? d.pct : 0;
        r.style.minHeight = '44px'; r.style.width = '100%'; l.appendChild(r); cuerpo.appendChild(l);
        var fr = ctx.el('p', 'nota'); fr.setAttribute('role', 'status'); cuerpo.appendChild(fr);
        function poner() { d.pct = +r.value; ctx.guardar(); sp.textContent = 'Tu número: ' + palabras(d.pct) + ' con IA'; fr.textContent = 'Tu franja: ' + franja(d.pct) + '.'; }
        r.addEventListener('input', poner); poner();
        ctx.campo({ id: 'razon', etiqueta: '¿Por qué ese número? Una o dos frases.', renglones: 3, max: 600, inicial: ctx.S.respuestas.hipotesis_razon || '' });
        var res = ctx.el('div'), g;
        ctx.boton('ANOTAR MI APUESTA', function () {
          var v = +r.value, ok = ctx.hipotesis(franja(v), d.razon || '');
          ctx.registrar('estimacion', { pct: v });
          res.innerHTML = ''; ctx.sello('APUESTA ANOTADA', 'Tu número: ' + palabras(v) + ' con IA. Vuelve al final, junto a lo que se midió.', 'comal', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.hip) { var v0 = miNumero(ctx); ctx.sello('APUESTA ANOTADA', v0 == null ? 'Tu apuesta: ' + ctx.S.hip.toLowerCase() + '.' : 'Tu número: ' + palabras(v0) + ' con IA.', 'comal', res); ctx.listo(); }
      } },

      /* 3 · el registro: la lectura obvia y su fricción */
      { id: 'reloj', titulo: 'EL REGISTRO', render: function (ctx, cuerpo) {
        ctx.p('Se abre la segunda pieza. Cada programador anotaba los minutos de cada tarea: hasta entregar su solicitud de cambios y, después, las correcciones que pidió quien la revisó. METR además grabó sus pantallas. Estos son los promedios por grupo:');
        cuerpo.appendChild(ctx.tabla(['GRUPO', 'TAREAS', 'MINUTOS POR TAREA (PROMEDIO)'], [
          ['Con IA permitida', '136', String(REAL_CON)], ['Sin IA', '110', String(REAL_SIN)]], { caja: 'Tiempo promedio por tarea en cada grupo' }));
        ctx.barras({ categorias: ['Con IA permitida', 'Sin IA'], series: [{ nombre: 'Minutos', color: 'var(--anil)', valores: [REAL_CON, REAL_SIN] }], decimales: 1,
          pie: 'Minutos promedio por tarea, de principio a fin. En 16 tareas faltó el tiempo de correcciones y se usó el promedio de su grupo, como hizo METR. La escala empieza en cero.' });
        ctx.calculadora();
        var friccion = ctx.el('div'), r2 = ctx.el('div');
        ctx.reto({ id: 'reto_mas_tiempo', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (veces, con dos decimales)',
          pregunta: 'Con estos promedios, una tarea con IA permitida tomó ¿cuántas veces el tiempo de una tarea sin IA? Escribe dos decimales (1.00 sería el mismo tiempo).',
          pista: 'Divide el promedio con IA entre el promedio sin IA.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(friccion); cuerpo.appendChild(r2);
        function mostrar() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA MONEDA NO REPARTE IDENTICO'));
          t.appendChild(ctx.el('p', null, 'El sorteo reparte parejo en promedio, pero con 246 tareas no deja dos grupos idénticos. Antes del sorteo, cada programador había estimado cuántos minutos le tomaría cada tarea sin IA. Eso dice qué tan grande se veía cada tarea antes de saber en qué grupo caería:'));
          t.appendChild(ctx.tabla(['GRUPO', 'MINUTOS QUE ESTIMARON SIN IA (PROMEDIO)'], [['Con IA permitida', String(EST_CON)], ['Sin IA', String(EST_SIN)]],
            { caja: 'Estimación previa promedio de cada grupo' }));
          friccion.appendChild(t);
          ctx.reto({ id: 'reto_que_mide_crudo', titulo: '★ RETO 2', dificultad: 1, tipo: 'opcion', dentro: r2,
            pregunta: '¿Qué mide la razón que calculaste en el reto 1?',
            opciones: ['La IA y, además, que al grupo con IA le tocaron tareas más grandes', 'Solo la IA: el sorteo reparte las tareas y los grupos quedan iguales',
              'Solo el tamaño de las tareas: con IA o sin IA tardaron lo mismo', 'Lo que cada programador sintió que tardaba con IA en cada tarea'],
            pista: 'Compara las estimaciones de antes del sorteo en los dos grupos.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (hecho(ctx, 'reto_mas_tiempo')) mostrar();
        if (hecho(ctx, 'reto_que_mide_crudo')) ctx.listo();
      } },

      /* 4 · contra su propia estimación: la herramienta, nombrada después del reto 4 (y el reloj del alumno) */
      { id: 'esperado', titulo: 'CONTRA SU PROPIA ESTIMACION', render: function (ctx, cuerpo) {
        var d = ctx.datos;
        // Tu propio reloj: estimas, haces las cuentas, dices cuánto sentiste y miras el reloj.
        var rel = ctx.el('div', 'tarjeta'); rel.appendChild(ctx.el('h3', null, 'TU PROPIO RELOJ'));
        rel.appendChild(ctx.el('p', null, 'Antes de estas cuentas: ¿cuántos minutos crees que te tomarán los dos retos de esta sección? Escríbelo y pon en marcha tu reloj. No cuenta para la calificación.'));
        var est = ctx.campo({ id: 'min_est', etiqueta: 'Minutos que crees que te tomarán', renglones: 1, max: 4, dentro: rel }); est.inputMode = 'numeric';
        var estado = ctx.el('p', 'nota'); estado.setAttribute('role', 'status');
        var arranca = ctx.boton('EMPEZAR MI RELOJ', function () {
          if (!(+d.min_est > 0)) { estado.textContent = 'Escribe primero cuántos minutos crees que te tomarán.'; return; }
          d.t0 = Date.now(); ctx.guardar(); estado.textContent = 'Tu reloj corre. Haz las cuentas con calma.'; arranca.disabled = true;
        }, 'sec', rel);
        rel.appendChild(estado);
        if (d.t0) { arranca.disabled = true; estado.textContent = 'Tu reloj ya corre desde que lo pusiste en marcha.'; }
        cuerpo.appendChild(rel);

        ctx.p('Para separar la IA del tamaño de las tareas, compara cada grupo contra lo que sus propios programadores esperaban antes del sorteo: cuántos minutos reales hubo por cada minuto estimado sin IA.');
        cuerpo.appendChild(ctx.tabla(['GRUPO', 'MINUTOS REALES (PROMEDIO)', 'MINUTOS ESTIMADOS SIN IA (PROMEDIO)'], [
          ['Con IA permitida', String(REAL_CON), String(EST_CON)], ['Sin IA', String(REAL_SIN), String(EST_SIN)]], { caja: 'Minutos reales y estimados de cada grupo' }));
        ctx.calculadora();
        var r4 = ctx.el('div'), nom = ctx.el('div'), graf = ctx.el('div'), fin = ctx.el('div');
        ctx.reto({ id: 'reto_razon_con_ia', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (con dos decimales)',
          pregunta: 'En las tareas con IA permitida, ¿cuántos minutos reales hubo por cada minuto que estimaron sin IA? Escribe dos decimales.',
          pista: 'Divide los minutos reales del grupo con IA entre los minutos que ese mismo grupo estimó sin IA.',
          alResponder: function () { segundo(); }, alSaltar: function () { segundo(); } });
        cuerpo.appendChild(r4); cuerpo.appendChild(nom); cuerpo.appendChild(graf); cuerpo.appendChild(fin);
        function segundo() {
          if (r4.childNodes.length) return;
          ctx.reto({ id: 'reto_contra_estimacion', titulo: '★★ RETO 4', dificultad: 2, tipo: 'numero', dentro: r4, etiqueta: 'Tu respuesta (veces, con dos decimales)',
            pregunta: 'Haz la misma división para el grupo sin IA. Contra su propia estimación, el grupo con IA tomó ¿cuántas veces lo que tomó el grupo sin IA? Escribe dos decimales.',
            pista: 'Divide lo que te dio el grupo con IA entre lo que te dé el grupo sin IA.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Dividir lo que pasó entre lo que se esperaba se llama sacar una <b>razón observado entre esperado</b>: 1 quiere decir «salió como se esperaba»; más de 1, que tomó más; menos de 1, que tomó menos. Así cada grupo se compara contra su propia vara, no contra la suerte del sorteo.',
            'La estimación de antes del sorteo es una <b>covariable</b>: algo que se midió antes de repartir y que explica parte del resultado. Usarla para comparar los grupos se llama <b>ajustar por una covariable</b>. El reparto al azar evita que alguien elija qué tareas van con IA; el ajuste limpia lo que la suerte dejó desparejo.',
            'El estudio hizo la misma idea con una cuenta más fina (logaritmos y una regresión con los 246 tiempos). Su número lo verás después de firmar; el tuyo, hecho con promedios, apunta en la misma dirección.'], null, nom);
          // la gráfica: el mismo par de grupos en minutos o contra lo estimado (después del reto, para no dar hecha la cuenta)
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'DOS FORMAS DE MIRAR'));
          var zona = ctx.el('div'); d.vista = d.vista || 'minutos';
          function pintar() {
            zona.innerHTML = '';
            if (d.vista === 'minutos') ctx.barras({ categorias: ['Con IA permitida', 'Sin IA'], series: [{ nombre: 'Minutos reales', color: 'var(--anil)', valores: [REAL_CON, REAL_SIN] }, { nombre: 'Minutos estimados sin IA', color: 'var(--comal)', valores: [EST_CON, EST_SIN] }],
              decimales: 1, pie: 'Minutos promedio por tarea. La escala empieza en cero.' }, zona);
            else ctx.barras({ categorias: ['Con IA permitida', 'Sin IA'], series: [{ nombre: 'Minutos reales por minuto estimado', color: 'var(--anil)', valores: [REAL_CON / EST_CON, REAL_SIN / EST_SIN], etiquetas: ['más de 1', 'menos de 1'] }],
              max: 1.4, pie: 'Real entre estimado sin IA: tus retos 3 y 4 dan las cifras. La marca de 1 sería «salió como lo estimaron». La escala empieza en cero y llega a 1.4.' }, zona);
          }
          ctx.opciones({ lista: [['minutos', 'En minutos'], ['razon', 'Contra lo estimado']], clave: 'vista', clase: 'zonas', etiqueta: 'Cómo mirar', dentro: t,
            alCambiar: function (v) { if (!v[0]) d.vista = 'minutos'; ctx.guardar(); pintar(); } });
          t.appendChild(zona); pintar(); graf.appendChild(t);
          // cierre del reloj propio
          var c = ctx.el('div', 'tarjeta'); c.appendChild(ctx.el('h3', null, 'TU RELOJ'));
          var previos = ctx.controles('mi_reloj'), ya = previos.length ? previos[previos.length - 1] : null;
          var out = ctx.el('p'); out.setAttribute('role', 'status');
          function mostrar(x) { out.textContent = 'Estimaste ' + x.estimado + ' min. Sentiste ' + x.sentido + ' min. Tu reloj marcó ' + x.medido + ' min. Guárdalo: vuelve en la revelación.'; }
          if (ya) mostrar(ya);
          else if (!d.t0) out.textContent = 'No pusiste en marcha tu reloj en esta visita. No pasa nada: sigue con el caso.';
          else {
            c.appendChild(ctx.el('p', null, 'Sin mirar la hora: ¿cuántos minutos sientes que te tomaron los dos retos?'));
            var sen = ctx.campo({ id: 'min_sentido', etiqueta: 'Minutos que sientes que te tomaron', renglones: 1, max: 4, dentro: c }); sen.inputMode = 'numeric';
            var ver = ctx.boton('VER MI RELOJ', function () {
              if (!(+d.min_sentido > 0)) { out.textContent = 'Escribe primero cuántos minutos sientes que te tomaron.'; return; }
              var x = { estimado: +d.min_est, sentido: +d.min_sentido, medido: Math.round((Date.now() - d.t0) / 6000) / 10 };
              ctx.registrar('mi_reloj', x); mostrar(x); ver.disabled = true;
            }, 'sec', c);
          }
          c.appendChild(out); fin.appendChild(c);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_razon_con_ia')) segundo();
        if (hecho(ctx, 'reto_contra_estimacion')) nombrar();
      } },

      /* 5 · el encargo y el informe del agente (trae un error plantado; la clave vive en la base) */
      { id: 'asistente', titulo: 'EL INFORME DEL AGENTE', render: function (ctx, cuerpo) {
        ctx.p('El comité quiere una sola cifra: cuánto cambia la IA el tiempo de una tarea. Le vas a encargar el número a un agente de análisis que lee la tabla del estudio. Estas son sus columnas, tal como las publicó METR:');
        cuerpo.appendChild(ctx.tabla(['COLUMNA', 'QUE GUARDA'], [
          ['dev_id, issue_id', 'Quién hizo la tarea y cuál fue (números)'],
          ['predicted_time_no_ai', 'Minutos que estimó sin IA, antes del sorteo'],
          ['predicted_time_ai_allowed', 'Minutos que estimó con IA, antes del sorteo'],
          ['ai_treatment', '1 si el sorteo permitió la IA; 0 si no'],
          ['initial_implementation_time', 'Minutos hasta entregar la solicitud de cambios'],
          ['post_review_implementation_time', 'Minutos de correcciones después de la revisión']], { caja: 'Columnas de la tabla del estudio' }));
        ctx.p('Escribe el encargo antes de mandarlo: lo que no pidas, el agente no lo va a cuidar.');
        var d = ctx.datos;
        ctx.campo({ id: 'quiero', etiqueta: 'Qué quiero (el número y la pregunta que contesta)', renglones: 2, max: 400 });
        ctx.campo({ id: 'con', etiqueta: 'Con qué datos (qué columnas y qué filas)', renglones: 2, max: 400 });
        ctx.campo({ id: 'bien', etiqueta: 'Cómo sabré que está bien', renglones: 2, max: 400 });
        ctx.campo({ id: 'no', etiqueta: 'Qué no debe hacer', renglones: 2, max: 400 });
        var informe = ctx.el('div'), g;
        ctx.boton('MANDAR EL ENCARGO', function () {
          if (!['quiero', 'con', 'bien', 'no'].every(function (k) { return (d[k] || '').trim(); })) { g.className = 'guardado mal'; g.textContent = 'Llena las cuatro partes del encargo.'; return; }
          var tx = 'Quiero: ' + d.quiero.trim() + ' · Con: ' + d.con.trim() + ' · Sabré que está bien si: ' + d.bien.trim() + ' · No debe: ' + d.no.trim();
          ctx.marcarGuardado(g, ctx.responder('encargo', tx, 'delegar')); abrir();
        });
        g = ctx.guardado(); cuerpo.appendChild(informe);
        function abrir() {
          if (informe.childNodes.length) return;
          var aviso = ctx.el('p'); aviso.innerHTML = 'Esto entregó el agente. <b>Puede tener un error.</b> Revísalo antes de llevarlo al comité.'; informe.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL AGENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, '«Filas leídas: 246 (136 con ai_treatment = 1 y 110 con 0).»'));
          pz.appendChild(ctx.tabla(['', 'CON IA', 'SIN IA'], [['Minutos por tarea (promedio)', String(COL_CON), String(COL_SIN)]], { caja: 'Tabla del informe del agente' }));
          pz.appendChild(ctx.el('p', null, '«Resultado: con IA, cada tarea toma 24 % menos tiempo. Recomendación: comprar el asistente para todo el equipo.»'));
          informe.appendChild(pz);
          informe.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); informe.appendChild(acc);
          var lib = ctx.libreta(notas, informe);
          function anotar(a, t) { if (notas.indexOf(t) < 0) { notas.push(t); ctx.registrar('comprobacion', { accion: a, texto: t }); } lib.anotar(t); }
          ctx.boton('CONTAR LAS FILAS', function () { anotar('filas', 'El informe leyó 246 filas: 136 con IA y 110 sin IA. Cuadra con el registro.'); }, 'sec', acc);
          ctx.boton('COMPARAR CON EL REGISTRO', function () { anotar('registro', 'El registro dice ' + REAL_CON + ' minutos con IA y ' + REAL_SIN + ' sin IA; el informe, ' + COL_CON + ' y ' + COL_SIN + '.'); }, 'sec', acc);
          ctx.boton('REHACER SU DIVISION', function () { anotar('division', 'Con sus propios números, ' + COL_CON + ' ÷ ' + COL_SIN + ' = 0.76: su 24 % menos sí sale de su tabla.'); }, 'sec', acc);
          ctx.boton('PREGUNTAR QUE COLUMNAS USO', function () { anotar('columnas', 'El agente responde: «Promedié predicted_time_ai_allowed y predicted_time_no_ai en las 246 filas: son las columnas de tiempo con IA y sin IA».'); }, 'sec', acc);
          ctx.reto({ id: 'reto_error_informe', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: informe,
            pregunta: 'Compara el informe con el registro y con la tabla del estudio. ¿Dónde está el error del agente?',
            opciones: ['Promedia lo que estimaron antes del sorteo, no los minutos que anotaron',
              'Cuenta las 246 filas, pero debió usar solo las 136 tareas con IA permitida',
              'Saca bien los dos promedios, pero divide al revés y el signo sale cambiado',
              'No tiene ningún error: las filas, los minutos y el porcentaje cuadran',
              'Ninguno: el agente lo entregó en un minuto, así que fue muy eficiente'],
            pista: 'Busca en la tabla de columnas qué guarda cada una de las dos que usó el agente.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); abrir(); }
        if (hecho(ctx, 'reto_error_informe')) ctx.listo();
      } },

      /* 6 · lo que dijeron al terminar, y la verificación */
      { id: 'creyeron', titulo: 'LO QUE DIJERON AL TERMINAR', render: function (ctx, cuerpo) {
        var d = ctx.datos;
        ctx.p('Al final del estudio, METR les preguntó a los programadores cuánto creían que la IA había cambiado el tiempo de sus tareas. Juntas, sus respuestas dan esto: <b>con IA, 20 % menos tiempo</b>.');
        ctx.p('Pon junto a sus dos cifras la tuya: mueve el control hasta tu resultado del reto 4, en por ciento (por ejemplo, 1.30 veces el tiempo es 30 % más tiempo; 0.80 veces es 20 % menos).');
        var l = ctx.el('label', 'campo'), sp = ctx.el('span'); l.appendChild(sp);
        var r = document.createElement('input'); r.type = 'range'; r.min = -60; r.max = 60; r.step = 1; r.value = typeof d.mio === 'number' ? d.mio : 0;
        r.style.minHeight = '44px'; r.style.width = '100%'; l.appendChild(r); cuerpo.appendChild(l);
        var filas = [{ nombre: 'Antes', v: -24, tipo: 'cree', texto: 'antes de empezar, en conjunto, pronosticaron 24 % menos tiempo con IA.' },
          { nombre: 'Al terminar', v: -20, tipo: 'cree', texto: 'al terminar, en conjunto, creyeron que la IA les había quitado 20 % del tiempo.' },
          { nombre: 'Tu cuenta', v: d.mio, tipo: 'tuyo', texto: 'lo que tú calculaste en el reto 4 con los minutos anotados.' }];
        var gr = linea(ctx, filas, { alt: 'Línea de porcentajes de tiempo con IA, de menos 60 a más 60.', dentro: cuerpo });
        var temp = null;
        function poner() {
          d.mio = +r.value; ctx.guardar(); filas[2].v = d.mio; gr.pintar(); sp.textContent = 'Tu cuenta del reto 4: ' + palabras(d.mio) + ' con IA';
          clearTimeout(temp); temp = setTimeout(function () { ctx.registrar('linea', { pct: d.mio }); }, 2000);
        }
        r.addEventListener('input', poner); sp.textContent = typeof d.mio === 'number' ? 'Tu cuenta del reto 4: ' + palabras(d.mio) + ' con IA' : 'Mueve el control a tu resultado del reto 4';
        var despues = ctx.el('div'), verif = ctx.el('div'); verif.style.display = 'grid'; verif.style.gap = '14px';
        ctx.reto({ id: 'reto_que_mide_creencia', titulo: '★★ RETO 6', dificultad: 2, tipo: 'opcion',
          pregunta: '¿Qué mide ese «20 % menos tiempo» que dijeron al terminar?',
          opciones: ['Su impresión al terminar sobre cuánto les ayudó, no un tiempo anotado', 'Los minutos que anotaron en las tareas con IA, no los de sin IA',
            'La distancia entre lo estimado y lo tardado, no el tiempo total', 'El tiempo que la IA tardó en contestar, no el de toda la tarea'],
          pista: 'Piensa cómo se obtuvo: ¿salió de los minutos de cada tarea o de una pregunta al final?',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(despues); cuerpo.appendChild(verif);
        function mostrar() {
          if (despues.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'TRES NUMEROS QUE SE DICEN IGUAL'));
          t.appendChild(ctx.el('p', null, '«La IA me ahorra tiempo» puede venir de un pronóstico, de una impresión al terminar o de minutos anotados tarea por tarea y comparados con justicia. Las tres se dicen con las mismas palabras y no miden lo mismo: solo la tercera mide el tiempo.'));
          t.appendChild(ctx.el('p', null, 'Una impresión no es inútil: dice cómo se sintió el trabajo. Pero para decidir cuánto tiempo se gana, pregunta primero de dónde sale la cifra.'));
          despues.appendChild(t);
          ctx.verificacion({ texto: 'Escribe dos comprobaciones de tus cuentas o del informe del agente: qué revisaste y qué encontraste. Que no salgan de la misma cuenta.', dentro: verif });
        }
        if (hecho(ctx, 'reto_que_mide_creencia')) mostrar();
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('El comité de tu empresa decide si paga un asistente de código con IA para todo el equipo de datos. El equipo dice que le ahorra cerca de 20 % del tiempo. <i>La empresa y el comité son inventados.</i> Lo que encontró el estudio, con sus números, viene después de que firmes.');
        var OPC = ['Pagarlo ya para todos: el equipo dice que le ahorra cerca de 20 %',
          'Probarlo un mes: tareas al azar con y sin IA, y minutos anotados',
          'No pagarlo: el estudio ya probó que la IA vuelve lento a cualquiera',
          'Pagarlo a quien lo pida y preguntarles al mes cuánto les ayudó'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Lo que le recomiendas al comité' });
        ctx.campo({ id: 'frase', etiqueta: 'Tu recomendación al comité, en una frase', renglones: 2, max: 400 });
        ctx.campo({ id: 'numero', etiqueta: '¿Qué número le das al comité y qué mide?', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige qué le recomiendas al comité y escribe tu frase. Nadie firma por ti.'; return; }
          var texto = 'Mi decisión: ' + o + '. En una frase: ' + d.frase.trim().replace(/\.+$/, '') + '. El número y qué mide: ' + (d.numero || '') +
            '. Certeza: ' + (d.certeza || 'Media') + '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', 'Con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del agente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      /* 8 · la revelación */
      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.verificado('EL ESTUDIO DE METR · VERIFICADO', [
          ['EL ESTUDIO', 'Joel Becker, Nate Rush, Elizabeth Barnes y David Rein, de METR, publicaron en julio de 2025 «Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity» («Medir el impacto de la IA de principios de 2025 en la productividad de desarrolladores experimentados de código abierto»). Fue un ensayo aleatorizado: 16 programadores, 246 tareas, proyectos de cerca de 23,000 estrellas y 1,100,000 líneas en promedio, 150 dólares la hora. Con IA usaron sobre todo Cursor Pro con los modelos Claude 3.5 y 3.7 Sonnet, de punta entre febrero y junio de 2025.'],
          ['LO QUE MIDIERON', 'Con IA permitida, las tareas tomaron 19 % más tiempo. El intervalo de confianza de 95 % va de +2 % a +39 %: con esa confianza, el estudio descarta que la IA los haya acelerado, pero no fija cuánto los retrasó. Los promedios sin ajustar daban más, como en tu reto 1; contra su propia estimación, algo menos, como en tu reto 4; con la cuenta fina de los autores, 19 %.'],
          ['LO QUE CREIAN', 'Antes: 24 % menos tiempo. Al terminar: 20 % menos. 34 expertos en economía pronosticaron 39 % menos y 54 expertos en aprendizaje automático, 38 % menos. Ninguno de esos pronósticos acertó la dirección.'],
          ['DONDE SE FUE EL TIEMPO', 'Las grabaciones de pantalla muestran que con IA programaban y buscaban menos, y pasaban más tiempo escribiendo instrucciones, esperando a la IA, revisando lo que generó o sin actividad: cerca de 9 % del tiempo fue revisar y limpiar lo generado y cerca de 4 %, esperar. Aceptaron menos de 44 % de lo que generó la IA.'],
          ['NO A TODOS IGUAL', 'El estudio estima que 75 % de los programadores tardó más con IA. El único con más de 50 horas de experiencia con Cursor sí se aceleró; después, otra persona del estudio avisó que en realidad tenía más de 100 horas, y con sus tareas ese grupo pasa de cerca de 25 % de aceleración a cerca de 0 %, según los autores. Solo 44 % había usado Cursor antes.'],
          ['POR QUE, SEGUN LOS AUTORES', 'Proponen varias causas que pudieron sumar: exceso de optimismo sobre la IA, programadores que conocían su proyecto de memoria, proyectos grandes y complejos, una IA poco confiable para ese trabajo y mucho contexto del proyecto que nunca está escrito.'],
          ['LO QUE NO DICE', 'Los autores no dicen que la IA no sirva, ni que el resultado valga para todo el software, para programadores con menos experiencia o para herramientas más nuevas. Escriben que es plausible o probable que la IA sea útil en muchos otros contextos.'],
          ['LO QUE PASO DESPUES', 'Desde agosto de 2025, METR repitió la medición con 57 programadores, 143 repositorios y más de 800 tareas. Salió −18 % de tiempo para los 10 que repitieron (intervalo de −38 % a +9 %) y −4 % para los 47 nuevos (de −15 % a +9 %). Pero METR los llama evidencia muy débil: cada vez más programadores no quisieron trabajar sin IA, entre 30 % y 50 % dijo haber dejado fuera tareas que no quería hacer sin ella, y el pago bajó a 50 dólares la hora. Los que más ganan con la IA pudieron quedar fuera de la medición. METR cree probable que hoy la IA acelere más que a principios de 2025, pero dice que esos datos no sirven para saber cuánto, y está rediseñando el experimento.'],
          ['Y SI SE LO PREGUNTAS', 'En mayo de 2026, METR publicó una encuesta a 349 trabajadores técnicos: la respuesta mediana fue que la IA los hacía 3 veces más rápidos. METR advierte que eso es lo que reportan, no una medición, y que la velocidad que se siente probablemente exagera lo que de verdad se gana.'],
          ['MITOS', 'METR demostró que la IA vuelve lento a cualquier programador (16 expertos en sus propios proyectos, con herramientas de principios de 2025) · Si sientes que vas más rápido, vas más rápido (creían 20 % menos y anotaron 19 % más) · El estudio dice que la IA no sirve (los autores dicen lo contrario para otros contextos) · 19 % más tiempo es 19 % más lento (con 1.19 veces el tiempo se terminan cerca de 16 % menos tareas por hora; cuenta nuestra) · El seguimiento de 2026 ya probó que ahora acelera (METR lo llama evidencia muy débil)']]);
        ctx.h3('TODAS LAS CIFRAS EN UNA LINEA');
        var mio = miNumero(ctx), reloj = ctx.controles('mi_reloj'), r0 = reloj.length ? reloj[reloj.length - 1] : null;
        var cuenta = (ctx.S.datos.creyeron || {}).mio, tieneCuenta = typeof cuenta === 'number';
        var filas = [{ nombre: 'Tu apuesta', v: mio, tipo: 'tuyo', texto: mio == null ? 'no anotaste un número en la apuesta.' : 'tu número antes de ver el registro.' },
          { nombre: 'Ellos, antes', v: -24, tipo: 'cree', texto: 'el pronóstico de los 16 programadores antes de empezar.' },
          { nombre: 'Economistas', v: -39, tipo: 'cree', texto: 'el pronóstico de 34 expertos en economía.' },
          { nombre: 'Expertos IA', v: -38, tipo: 'cree', texto: 'el pronóstico de 54 expertos en aprendizaje automático.' },
          { nombre: 'Al terminar', v: -20, tipo: 'cree', texto: 'lo que los programadores creyeron al final del estudio.' },
          { nombre: 'Tu cuenta', v: tieneCuenta ? cuenta : null, tipo: 'tuyo', texto: tieneCuenta ? 'el resultado de tu reto 4 que pusiste en la línea: minutos reales entre minutos estimados, por grupo.' : 'no pusiste tu resultado del reto 4 en la línea de «Lo que dijeron al terminar».' },
          { nombre: 'Medido', v: 19, de: 2, a: 39, tipo: 'mide', texto: 'lo que midió METR con todas las tareas, con su intervalo de confianza de 95 %.' },
          { nombre: '2026: mismos', v: -18, de: -38, a: 9, tipo: 'mide', texto: 'el seguimiento con 10 de los programadores originales; METR lo llama evidencia muy débil.' },
          { nombre: '2026: nuevos', v: -4, de: -15, a: 9, tipo: 'mide', texto: 'el seguimiento con 47 programadores nuevos; METR lo llama evidencia muy débil.' }];
        linea(ctx, filas, { alt: 'Todas las cifras del caso en una línea de porcentajes de tiempo con IA, de menos 60 a más 60.', dentro: cuerpo });
        var m = /^Mi decisión: (.+?)\. En una frase/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA, TU RELOJ Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (mio == null ? (ctx.S.hip || '(no la anotaste)') : palabras(mio) + ' con IA') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, r0 ? 'Tu propio reloj: estimaste ' + r0.estimado + ' minutos, sentiste ' + r0.sentido + ' y marcó ' + r0.medido + '. Es tu pequeña versión del estudio: tu pronóstico, tu impresión y tu medición.'
          : 'No usaste tu propio reloj en «Contra su propia estimación». Si vuelves y lo usas, aquí aparecen tus tres números.'));
        tu.appendChild(ctx.el('p', null, 'El estudio midió con cuidado y aun así dejó un intervalo ancho. Un año después, la misma medición se volvió difícil porque quienes más usaban la IA ya no querían trabajar sin ella. Medir bien la productividad no se hace una vez: se diseña, se repite y se pregunta siempre qué mide cada número.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · laboratorio: tu propio experimento */
      { id: 'laboratorio', titulo: 'TU PROPIO EXPERIMENTO', render: function (ctx, cuerpo) {
        var d = ctx.datos; d.t = d.t || [{}, {}, {}, {}];
        ctx.p('Diseña una medición como la de METR para tu trabajo. Escribe cuatro tareas que vayas a hacer pronto y, antes del sorteo, cuántos minutos crees que te tomará cada una sin la herramienta. Luego sortea cuáles haces con ella.');
        var tabla = ctx.el('div'); cuerpo.appendChild(tabla);
        d.t.forEach(function (x, i) {
          var f = ctx.el('div', 'tarjeta');
          var a = ctx.campo({ id: 'tarea' + i, etiqueta: 'Tarea ' + (i + 1), renglones: 1, max: 80, dentro: f });
          var b = ctx.campo({ id: 'min' + i, etiqueta: 'Minutos que estimas sin la herramienta', renglones: 1, max: 4, dentro: f }); b.inputMode = 'numeric';
          a.addEventListener('input', function () { pintar(); }); b.addEventListener('input', function () { pintar(); });
          tabla.appendChild(f);
        });
        var salida = ctx.el('div'); salida.setAttribute('role', 'status');
        ctx.boton('SORTEAR', function () {
          var listas = d.t.map(function (x, i) { return (d['tarea' + i] || '').trim(); });
          if (listas.filter(Boolean).length < 2) { salida.innerHTML = ''; salida.appendChild(ctx.el('p', 'nota', 'Escribe al menos dos tareas para sortear.')); return; }
          d.sorteo = listas.map(function (t) { return t ? (Math.random() < 0.5 ? 'CON la herramienta' : 'SIN la herramienta') : null; });
          ctx.guardar(); pintar(); ctx.registrar('laboratorio', { tareas: listas.filter(Boolean).length });
        });
        cuerpo.appendChild(salida);
        function pintar() {
          salida.innerHTML = '';
          if (!d.sorteo) return;
          var filas = d.sorteo.map(function (s, i) { return s ? [(d['tarea' + i] || '').trim(), (d['min' + i] || '—') + ' min', s, '_____ min'] : null; }).filter(Boolean);
          salida.appendChild(ctx.tabla(['TAREA', 'ESTIMASTE SIN ELLA', 'EL SORTEO DICE', 'TU RELOJ'], filas, { caja: 'Tu plan de medición' }));
          salida.appendChild(ctx.el('p', 'nota', 'Copia la tabla y anota los minutos reales cuando hagas cada tarea. Con cuatro tareas el azar todavía pesa mucho: METR usó 246 y aun así su intervalo fue de +2 % a +39 %. Para decidir, junta más tareas y compara cada grupo contra lo que estimaste.'));
        }
        pintar();
        ctx.listo();
      } },

      /* 10 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Números inventados para practicar. La app de pedidos a domicilio de Tacos Don Juan presume en su pantalla: «Tiempo promedio de entrega: antes 38 minutos, ahora 26». En la letra chica de la última actualización dice: «El tiempo de entrega ahora se cuenta desde que la cocina acepta el pedido».');
        ctx.reto({ id: 'reto_taqueria_reloj', titulo: '★ RETO 7', dificultad: 1, tipo: 'opcion',
          pregunta: 'Antes de concluir que las entregas son más rápidas, ¿qué tiene que revisar Don Juan?',
          opciones: ['Que los dos números midan desde el mismo momento hasta la entrega', 'Que la app muestre el promedio con un decimal en lugar de entero',
            'Que el promedio nuevo use más pedidos que el promedio anterior', 'Que los clientes digan en una encuesta que ahora llega más rápido'],
          pista: 'Lee la letra chica: ¿desde cuándo empieza a correr el reloj de cada número?',
          alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '9.7', pregunta: 'Piensa en una herramienta, con IA o sin ella, que en tu trabajo «se siente» que ahorra tiempo. <b>¿Qué mide realmente</b> el número con el que hoy se defiende? Escribe de dónde sale (un pronóstico, una impresión o un reloj), cómo lo medirías tú (qué tareas, quién decide cuáles van con la herramienta y qué anotas) y qué resultado te haría dejar de usarla.',
          etiqueta: 'Mi decisión: lo que se siente, lo que se mide y cómo lo mediría',
          frase: '¿Qué mide realmente este número? Antes de decidir con una cifra de productividad, pregunta si sale de lo que la gente siente, de lo que esperaba o de un reloj con una comparación justa.',
          siguiente: ['../15-4/', 'Once veces'] });
        ctx.desplegable('Glosario', ['Tarea (issue): un error por corregir o una mejora por hacer en la lista de un proyecto.',
          'Solicitud de cambios (pull request): los cambios que alguien propone para resolver una tarea; otra persona los revisa.',
          'Ensayo aleatorizado: un estudio donde el azar, no las personas, decide qué casos reciben el tratamiento.',
          'Estimación previa: lo que alguien calcula antes de saber en qué grupo cae su caso.',
          'Razón observado entre esperado: lo que pasó dividido entre lo que se esperaba; 1 quiere decir «como se esperaba».',
          'Covariable: algo medido antes de repartir que ayuda a explicar el resultado; ajustar por ella limpia lo que la suerte dejó desparejo.',
          'Intervalo de confianza: el rango de valores que el estudio no puede descartar con sus datos.',
          'Sesgo de selección: cuando quienes entran a la medición no representan a todos (por ejemplo, porque los que más usan la IA no quieren trabajar sin ella).',
          'Autorreporte: lo que una persona dice de sí misma; mide su impresión, no necesariamente el hecho.',
          'Agente de análisis: un programa con IA que recibe un encargo, usa herramientas (leer tablas, calcular) y entrega un resultado que alguien debe revisar.']);
        ctx.desplegable('Fuentes', [
          ['https://arxiv.org/abs/2507.09089', 'Becker, Rush, Barnes y Rein (2025). Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity. arXiv:2507.09089 (CC BY 4.0).'],
          ['https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/', 'METR (10 de julio de 2025): publicación del estudio.'],
          ['https://metr.org/blog/2026-02-24-uplift-update/', 'METR (24 de febrero de 2026): el segundo estudio y el intervalo de confianza del primero.'],
          ['https://metr.org/blog/2026-05-11-ai-usage-survey/', 'METR (11 de mayo de 2026): encuesta de lo que reportan 349 trabajadores técnicos (no es una medición).'],
          ['https://github.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs', 'METR: la tabla de las 246 tareas y la regresión del estudio (sin licencia declarada).'],
          ['https://cmustatistics.github.io/data-repository/technology/metr-ai.html', 'Universidad Carnegie Mellon: descripción de las columnas de la tabla.'],
          ['https://github.com/jcval94/mvp-ds-course/tree/main/casos/data/metr-desarrolladores-ia-2025', 'Las cifras del caso con su fuente y el cálculo de los promedios por grupo.']
        ]);
      } }
    ]
  };
})();
