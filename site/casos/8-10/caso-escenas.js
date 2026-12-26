/* Caso 8.10 (D08 del temario; id provisional) · ¿Cerrar o esperar? La influenza A(H1N1) en México, abril y mayo de
   2009 — se resuelve en la página (docs/casos-pagina/8-10-influenza-mexico-2009.md). Caso principal de la clase 18,
   formato completo (~45 min). Hábito: ¿qué decisión cambia con esto?
   CIFRAS REALES: los partes de cada día tal como se publicaron (OMS, OPS y MMWR de los CDC; datos.js copia
   casos/data/influenza-mexico-2009/partes.csv, con fuente por renglón) y los hechos de casos/data/influenza-mexico-2009/
   hechos.csv. Nada se interpola: los días sin parte quedan sin barra.
   CASO CON VÍCTIMAS: aviso de contenido al abrir, sin humor y sin opción irónica; el daño se menciona una sola vez, en la
   revelación (las muertes no se muestran día por día).
   El informe del asistente trae un error plantado. Las claves de los retos viven solo en la base. La herramienta se nombra
   en «Dos fechas para cada caso», después del reto 4. Ningún botón calcula la respuesta de un reto. */
(function () {
  'use strict';
  var PARTES = window.D08_PARTES || [];
  var NS = 'http://www.w3.org/2000/svg';
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo'], DSEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var mil = function (n) { return Number(n).toLocaleString('es-MX'); };
  function fecha(f) { var d = new Date(f + 'T12:00:00'); return DSEM[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }
  function corto(f) { var d = new Date(f + 'T12:00:00'); return d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3); }
  function diaDe(f) { return Math.round((new Date(f + 'T12:00:00') - new Date('2009-04-23T12:00:00')) / 86400000); }
  function indice(f) { for (var i = 0; i < PARTES.length; i++) if (PARTES[i].f === f) return i; return -1; }

  /* Notas de algunos partes: lo que la fuente dijo ese día (sin cifras de muertes). */
  var NOTAS = {
    '2009-04-23': 'La OMS lo publicó al día siguiente, con corte a este día. Las 18 muestras se confirmaron en un laboratorio de Canadá.',
    '2009-04-26': 'Ese mismo día, la OPS daba 25 confirmados. El caso sigue la serie de la OMS, que tiene casi todos los días.',
    '2009-04-28': 'La OPS aclara que estas cifras son menores que las de su informe anterior por el trabajo de investigación y limpieza de datos.',
    '2009-05-06': 'Parte de las 06:00 GMT: trae la misma cifra que el del día anterior.'
  };
  var DECIS = [['cerrar', 'Cerrar más'], ['igual', 'Dejar como está'], ['abrir', 'Reabrir']];

  /* Estado de la ventana, compartido entre secciones: hasta qué parte llegó y qué decidió con cada uno. */
  function estado(ctx) {
    var V = ctx.S.datos._ventana;
    if (!V) {
      V = ctx.S.datos._ventana = { hoy: 0, dec: {} };
      ctx.controles('dia').forEach(function (x) { var i = indice(x.parte); if (i >= 0) { V.dec[i] = x.decision; V.hoy = Math.max(V.hoy, i); } });
    }
    return V;
  }

  /* La gráfica de los partes: confirmados acumulados por día del parte, con la misma escala en toda la sección.
     o = { max, hoy, marcas } — los partes después de «hoy» no se dibujan (AUN NO LLEGA). */
  function grafica(o) {
    var svg = document.createElementNS(NS, 'svg'), W = 320, H = 182, x0 = 44, x1 = 308, y0 = 146, y1 = 22;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img'); svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    var X = function (d) { return Math.round(x0 + d * (x1 - x0) / 19); }, Y = function (v) { return Math.round(y0 - Math.min(v, o.max) / o.max * (y0 - y1)); };
    var s = '<rect width="' + W + '" height="' + H + '" fill="var(--tq-papel)"/>';
    [0, o.max / 2, o.max].forEach(function (v) {
      s += '<line x1="' + x0 + '" x2="' + (x1 + 6) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--tq-papel-sombra)" stroke-width="1"/>' +
        '<text x="' + (x0 - 6) + '" y="' + (Y(v) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">' + mil(v) + '</text>';
    });
    s += '<line x1="' + x0 + '" x2="' + (x1 + 6) + '" y1="' + y0 + '" y2="' + y0 + '" stroke="var(--tq-comal-texto)" stroke-width="2"/>';
    (o.marcas || []).forEach(function (m) {
      s += '<line x1="' + X(m[0]) + '" x2="' + X(m[0]) + '" y1="' + (y1 - 6) + '" y2="' + y0 + '" stroke="var(--tq-salsa)" stroke-width="1" stroke-dasharray="3 3"/>' +
        '<text x="' + X(m[0]) + '" y="' + (y1 - 8) + '" font-size="11" text-anchor="middle" fill="var(--tq-salsa)">' + m[1] + '</text>';
    });
    var ultimo = PARTES[o.hoy];
    PARTES.forEach(function (p, i) {
      if (i > o.hoy) return;
      var x = X(diaDe(p.f)) - 4, y = Y(p.c), cur = i === o.hoy;
      s += '<rect x="' + x + '" y="' + y + '" width="9" height="' + Math.max(1, y0 - y) + '" fill="' + (cur ? 'var(--tq-comal)' : 'var(--tq-anil)') + '"/>';
    });
    if (ultimo && !o.sinNiebla) {
      var xn = X(diaDe(ultimo.f)) + 8;
      if (xn < x1) {
        s += '<rect x="' + xn + '" y="' + y1 + '" width="' + (x1 + 6 - xn) + '" height="' + (y0 - y1) + '" fill="var(--tq-papel-sombra)" opacity=".45"/>';
        if (x1 + 6 - xn > 74) s += '<text x="' + Math.round((xn + x1 + 6) / 2) + '" y="' + Math.round((y0 + y1) / 2) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">AUN NO LLEGA</text>';
      }
      var xv = X(diaDe(ultimo.f)), yv = Math.max(14, Y(ultimo.c) - 5), anc = xv > x1 - 30 ? 'end' : xv < x0 + 30 ? 'start' : 'middle';
      s += '<text x="' + xv + '" y="' + yv + '" font-size="12" font-weight="700" text-anchor="' + anc + '" fill="var(--tq-tinta)">' + mil(ultimo.c) + '</text>';
    }
    [[0, '23 abr', 'start'], [7, '30 abr', 'middle'], [14, '7 may', 'middle'], [19, '12 may', 'end']].forEach(function (e) {
      s += '<text x="' + (e[2] === 'start' ? X(e[0]) - 4 : e[2] === 'end' ? X(e[0]) + 6 : X(e[0])) + '" y="' + (y0 + 16) + '" font-size="11" text-anchor="' + e[2] + '" fill="var(--tq-comal-texto)">' + e[1] + '</text>';
    });
    s += '<text x="' + x0 + '" y="' + (y0 + 30) + '" font-size="11" fill="var(--tq-comal-texto)">Fecha del parte (sin parte: sin barra)</text>';
    svg.innerHTML = s;
    var vistos = PARTES.slice(0, o.hoy + 1).map(function (p) { return corto(p.f) + ', ' + mil(p.c); }).join('; ');
    svg.setAttribute('aria-label', 'Confirmados por laboratorio que publicó la OMS en cada parte, acumulados, con escala de 0 a ' + mil(o.max) + '. Partes que ya llegaron: ' + vistos + '.');
    return svg;
  }

  /* La ventana: los partes llegan de uno en uno. Con cada parte, el alumno decide antes de ver el siguiente.
     o = { desde, hasta, max, alLlegar, solo (sin decisiones) } */
  function ventana(ctx, dentro, o) {
    var V = estado(ctx), caja = ctx.el('div', 'tarjeta'), llego = false;
    if (!o.solo && V.hoy < o.desde) { V.hoy = o.desde; ctx.guardar(); }
    dentro.appendChild(caja);
    function pintar() {
      var hoy = o.solo ? o.hasta : Math.min(V.hoy, o.hasta), p = PARTES[hoy];
      caja.innerHTML = '';
      caja.appendChild(ctx.el('h3', null, o.solo ? 'LOS PARTES HASTA EL ' + corto(p.f).toUpperCase() : 'PARTE DEL ' + fecha(p.f).toUpperCase()));
      caja.appendChild(grafica({ max: o.max, hoy: hoy, marcas: o.marcas, sinNiebla: o.solo }));
      if (!o.solo) {
        var lin = ctx.el('p'); lin.innerHTML = 'Confirmados por laboratorio, acumulados (OMS): <b>' + mil(p.c) + '</b>.'; caja.appendChild(lin);
        caja.appendChild(ctx.el('p', null, p.s ? 'Sospechosos: ' + mil(p.s) + ' (' + p.def + ').' : 'Ese día el caso no tiene una cifra de sospechosos.'));
        if (NOTAS[p.f]) caja.appendChild(ctx.el('p', 'nota', NOTAS[p.f]));
      }
      var filas = PARTES.slice(0, hoy + 1).map(function (x) { return [fecha(x.f), mil(x.c), x.s ? mil(x.s) + ' (' + x.def + ')' : '—']; });
      caja.appendChild(ctx.tabla(['PARTE', 'CONFIRMADOS', 'SOSPECHOSOS'], filas, { caja: 'Partes que ya llegaron' }));
      if (o.solo) return;
      var pide = hoy > 0 && !V.dec[hoy];
      if (hoy > 0) {
        caja.appendChild(ctx.el('p', null, 'Con este parte, ¿qué haces hoy con las escuelas y las actividades?'));
        ctx.opciones({ lista: DECIS, clave: 'dia' + hoy, clase: 'zonas', etiqueta: 'Tu decisión del ' + fecha(p.f), dentro: caja,
          alCambiar: function (v) {
            if (!v[0]) return;
            V.dec[hoy] = v[0]; ctx.guardar(); ctx.registrar('dia', { parte: p.f, decision: v[0] });
            sig.disabled = hoy >= o.hasta; revisar();
          } }).poner(V.dec[hoy] ? [V.dec[hoy]] : []);
      } else caja.appendChild(ctx.el('p', 'nota', 'Con este parte hiciste tu apuesta.'));
      var sig = ctx.boton('VER EL PARTE SIGUIENTE', function () {
        if (V.hoy >= o.hasta || (V.hoy > 0 && !V.dec[V.hoy])) return;
        V.hoy++; ctx.guardar(); pintar(); ctx.anunciar('Llegó el parte del ' + fecha(PARTES[V.hoy].f) + '.');
      }, 'sec', caja);
      sig.disabled = pide || hoy >= o.hasta;
      if (hoy >= o.hasta) caja.appendChild(ctx.el('p', 'nota', o.finTexto || 'Aquí se detiene la ventana de esta sección.'));
      revisar();
    }
    function revisar() {
      var hoy = o.solo ? o.hasta : Math.min(V.hoy, o.hasta);
      if (!llego && hoy >= o.hasta && (o.solo || hoy === 0 || V.dec[hoy])) { llego = true; if (o.alLlegar) o.alLlegar(); }
    }
    pintar();
    return caja;
  }

  window.CASO_PAGINA = {
    id: '8.10', version: 'pagina-1.0', titulo: '¿CERRAR O ESPERAR?', intro: './', minutos: 45,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de una epidemia real en la que murieron personas. Se cuenta la decisión y los datos que había, no el sufrimiento.');
        ctx.p('Jueves 23 de abril de 2009, en la Ciudad de México. Trabajas en el equipo que asesora a la Secretaría de Salud y te piden una recomendación para mañana. <i>Tu papel es inventado; los partes y las cifras, no.</i>');
        ctx.expediente([['LOS PARTES', 'Lo que la OMS, la OPS y los CDC publicaron cada día de abril y mayo de 2009, tal como salió ese día, sin las correcciones de después. Llegan de uno en uno.'],
          ['LAS DEFINICIONES', 'Qué cuenta como caso sospechoso, probable o confirmado. Abierto.'],
          ['EL INFORME DEL ASISTENTE', 'Una tarjeta para una reunión de mayo, con recomendación incluida. Todavía no la abres.', true]]);
        ctx.desplegable('¿Sospechoso, probable o confirmado?', ['Caso sospechoso: enfermedad respiratoria grave con fiebre, tos y dificultad para respirar (definición del informe de los CDC de mayo de 2009; cada fuente usó la suya).',
          'Caso probable: un caso sospechoso al que le tomaron una muestra y salió positiva a influenza A.',
          'Caso confirmado: un caso probable en el que el laboratorio encontró el virus nuevo con una prueba de RT-PCR en tiempo real.',
          'Parte: el informe con las cifras de un día. Cada parte suma lo que llegó hasta ese momento.']);
        ctx.aviso('<b>Cifras reales.</b> Cada parte es el que se publicó ese día. Algunos días no tienen parte en el caso (el 24 y el 25 de abril, el 9 y el 11 de mayo): no se inventan. Las fuentes están al final del caso.');
      } },

      /* 2 · la apuesta, con lo que se sabía el jueves 23 */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        ctx.p('Esto es lo que se sabe este jueves:');
        cuerpo.appendChild(ctx.lista(['En el Distrito Federal hay más de 854 casos de neumonía desde el 18 de marzo, la mayoría en adultos jóvenes antes sanos (OMS).',
          'Hoy, un laboratorio de Canadá encontró un virus de influenza nuevo en 18 casos enviados desde México (OMS; Chowell y colegas).',
          'Las escuelas volvieron a clases después de las vacaciones de primavera, que acabaron el 18 de abril (Chowell y colegas).']));
        ctx.p('<b>Antes de ver el siguiente parte: ¿qué recomiendas para mañana viernes?</b>');
        ctx.apuesta(['Cerrar desde mañana las escuelas del valle de México, de todos los niveles', 'Esperar a que el laboratorio confirme al menos cien casos del virus nuevo',
          'Cerrar solo las escuelas de las zonas con más neumonías en la capital', 'Esperar una semana para ver hacia dónde va la curva de los casos']);
      } },

      /* 3 · los partes del 23 al 29 de abril: mirar, y la fricción de los confirmados que no se mueven */
      { id: 'partes', titulo: 'LOS PARTES DEL DIA', render: function (ctx, cuerpo) {
        ctx.p('Tu apuesta quedó anotada. Desde aquí, los partes llegan de uno en uno: con cada uno decides qué haces ese día, y solo después puedes ver el siguiente.');
        var fin = ctx.el('div'), r1 = ctx.el('div'), friccion = ctx.el('div'), r2 = ctx.el('div');
        ventana(ctx, cuerpo, { desde: 0, hasta: 4, max: 30, finTexto: 'Es miércoles 29 en la noche. Antes del siguiente parte, mira lo que ya tienes.', alLlegar: function () { abrir(); } });
        cuerpo.appendChild(fin); cuerpo.appendChild(r1); cuerpo.appendChild(friccion); cuerpo.appendChild(r2);
        function abrir() {
          if (fin.childNodes.length) return;
          fin.appendChild(ctx.el('p', null, 'Mira el parte del miércoles 29: los sospechosos de la OPS y los confirmados de la OMS. Usa la calculadora.'));
          ctx.calculadora(fin);
          ctx.reto({ id: 'reto_sospechosos_por_confirmado', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', dentro: r1, etiqueta: 'Tu respuesta (un entero, sin comas)',
            pregunta: 'En el parte del miércoles 29, ¿cuántos casos sospechosos había por cada caso confirmado? Redondea a entero.',
            pista: 'Divide los sospechosos de ese parte entre sus confirmados.',
            alResponder: function () { trabar(); }, alSaltar: function () { trabar(); } });
        }
        function trabar() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'TRES DIAS EN 26'));
          t.appendChild(ctx.el('p', null, 'Los confirmados se quedaron en 26 el lunes, el martes y el miércoles, mientras los sospechosos seguían llegando. Si decidieras solo con los confirmados, dirías que el contagio se detuvo el lunes.'));
          t.appendChild(ctx.el('p', null, 'Antes de quedarte con esa lectura, piensa de dónde sale cada cifra y qué tiene que pasar para que un caso cuente como confirmado.'));
          friccion.appendChild(t);
          ctx.reto({ id: 'reto_tres_dias', titulo: '★ RETO 2', dificultad: 1, tipo: 'opcion', dentro: r2,
            pregunta: 'Los confirmados no pasaron de 26 de lunes a miércoles. ¿Cuánto te dice ese dato sobre el contagio?',
            opciones: ['Poco: cuenta las muestras que el laboratorio alcanzó a analizar', 'Mucho: el contagio se frenó en cuanto cerraron las escuelas',
              'Mucho: los sospechosos eran otra enfermedad, no el virus nuevo', 'Poco: los confirmados solo cuentan a las personas hospitalizadas'],
            pista: 'Relee la definición de caso confirmado: ¿qué paso hace falta para que un enfermo entre a esa cifra?',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (hecho(ctx, 'reto_sospechosos_por_confirmado')) trabar();
        if (hecho(ctx, 'reto_tres_dias')) ctx.listo();
      } },

      /* 4 · del 30 de abril al 5 de mayo: la regla que espera y la curva que parecía bajar. La herramienta, al final. */
      { id: 'fechas', titulo: 'LA SEGUNDA SEMANA', render: function (ctx, cuerpo) {
        ctx.p('Sigue la semana. Cambia la escala de la gráfica, porque los números crecen: decide con cada parte antes de ver el siguiente.');
        var regla = ctx.el('div'), r3 = ctx.el('div'), curva = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        ventana(ctx, cuerpo, { desde: 5, hasta: 10, max: 900, finTexto: 'Es martes 5 de mayo. Hoy termina la suspensión de labores y hay que decidir qué sigue.', alLlegar: function () { abrir(); } });
        cuerpo.appendChild(regla); cuerpo.appendChild(r3); cuerpo.appendChild(curva); cuerpo.appendChild(r4); cuerpo.appendChild(nom);
        function abrir() {
          if (regla.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA REGLA DE ESPERAR'));
          t.appendChild(ctx.el('p', null, 'Una postura posible era esperar a tener datos seguros. Imagina esta regla, escrita el jueves 23: «cierro las escuelas cuando el parte de la OMS llegue a 100 confirmados o más». La decisión real se tomó con el parte del jueves 23: las escuelas del valle de México cerraron al día siguiente, el viernes 24 de abril.'));
          regla.appendChild(t);
          ctx.reto({ id: 'reto_regla_cien', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', dentro: r3, etiqueta: 'Tu respuesta (días)',
            pregunta: 'Con los partes que ya viste, ¿cuántos días después del parte del jueves 23 de abril llega el primer parte que habría disparado esa regla?',
            pista: 'Busca el primer parte que llega a 100 confirmados y cuenta los días desde el 23 de abril. Abril tiene 30 días.',
            alResponder: function () { mirar(); }, alSaltar: function () { mirar(); } });
        }
        function mirar() {
          if (curva.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA CURVA DEL 30 DE ABRIL'));
          t.appendChild(ctx.el('p', null, 'Los partes cuentan cada caso el día en que el laboratorio lo confirmó. El 30 de abril, los CDC publicaron otra cuenta de los mismos enfermos: por el día en que cada uno empezó a sentirse mal. Juntaba 97 confirmados y 260 probables. Esto decía:'));
          t.appendChild(ctx.tabla(['DIAS EN QUE EMPEZARON LOS SINTOMAS', 'CASOS POR DIA'], [
            ['Del 15 de marzo al 17 de abril', '5 o menos'], ['18 de abril', 'Empieza una subida fuerte'],
            ['22 y 23 de abril', 'Unos 55: lo más alto de la curva'], ['26 de abril', 'Menos de 10']],
            { caja: 'La curva del informe de los CDC con datos al 30 de abril' }));
          t.appendChild(ctx.el('p', null, 'Un dato del mismo informe: la confirmación de 73 de esos 97 casos se informó la tarde del 29 de abril. Y uno de un informe posterior de los CDC: desde mediados de abril, con la vigilancia reforzada, el Laboratorio Nacional pasó de analizar unas 30 muestras al día a 900.'));
          t.appendChild(ctx.el('p', 'nota', 'El informe trae una gráfica; aquí están solo las cifras que dice su texto. Los demás días no se inventan.'));
          curva.appendChild(t);
          ctx.reto({ id: 'reto_cola_baja', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: r4,
            pregunta: 'Con esa curva, el 30 de abril parecía que lo peor había sido el 22 y 23 y que los casos ya iban de bajada. ¿Por qué se veían tan pocos casos los últimos días?',
            opciones: ['A los enfermos de esos días todavía no les llegaba su resultado', 'El cierre de escuelas del 24 ya había frenado los contagios',
              'La gente dejó de ir al médico cuando cerraron las escuelas', 'El virus nuevo enfermaba menos a quien ya había tenido gripe'],
            pista: 'Junta los dos datos de la tarjeta: cuándo se confirmaron casi todos los casos y cuántas muestras podía analizar el laboratorio.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Cada caso tiene dos fechas: cuándo empezó a enfermar (<b>fecha de inicio de síntomas</b>) y cuándo aparece en el parte (<b>fecha de reporte</b>). Lo que pasa entre una y otra se llama <b>retraso de notificación</b>: la muestra viaja, espera su turno en el laboratorio y se informa días después.',
            'Contar por fecha de reporte sigue al laboratorio: los confirmados se quedan quietos cuando el laboratorio se atrasa y saltan cuando se pone al día. Contar por fecha de inicio sigue al contagio, pero sus últimos días siempre están incompletos: a esos enfermos todavía no les llega su resultado. Por eso la curva parece bajar justo al final, aunque quizá no baje.',
            'Estimar cuántos casos faltan en esos últimos días, con lo que se sabe de cuánto tarda el reporte, se llama <b>nowcasting</b>: pronosticar el presente. Antes de decidir con una serie que llega tarde, pregunta qué parte de la cifra de hoy todavía no llega.'], null, nom);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_regla_cien')) mirar();
        if (hecho(ctx, 'reto_cola_baja')) nombrar();
      } },

      /* 5 · el encargo y el informe del asistente (trae un error plantado; la clave vive en la base) */
      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Martes 5 de mayo. Para la reunión de la tarde, la Secretaría quiere una tarjeta: cómo va la epidemia con los partes de la última semana y si conviene reabrir. Se la vas a pedir al asistente, pero primero escribe el encargo: lo que no pidas, no lo va a cuidar.');
        var d = ctx.datos;
        ctx.campo({ id: 'quiero', etiqueta: 'Qué quiero (la tabla, el número y la pregunta que contesta)', renglones: 2, max: 400 });
        ctx.campo({ id: 'con', etiqueta: 'Con qué datos (qué partes y qué fechas)', renglones: 2, max: 400 });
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
          var ult = ['2009-04-29', '2009-04-30', '2009-05-01', '2009-05-02', '2009-05-03', '2009-05-04', '2009-05-05'].map(function (f) { return PARTES[indice(f)]; });
          var aviso = ctx.el('p'); aviso.innerHTML = 'Esto entregó el asistente. <b>Puede tener un error.</b> Revísalo antes de llevarlo a la reunión.'; informe.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, '«Tarjeta para la reunión del martes 5 de mayo: cómo va la epidemia, con los partes de la OMS.»'));
          pz.appendChild(ctx.tabla(['DIA', 'CONFIRMADOS (OMS)', 'CONTAGIOS NUEVOS ESE DIA'],
            ult.slice(1).map(function (p, i) { return [fecha(p.f), mil(p.c), mil(p.c - ult[i].c)]; }), { caja: 'Tabla del informe del asistente' }));
          pz.appendChild(ctx.el('p', null, '«La epidemia se acelera: el martes hubo 232 contagios nuevos, casi el triple que el lunes (84). Recomiendo mantener todo cerrado hasta que haya tres días seguidos con menos contagios nuevos que el día anterior.»'));
          informe.appendChild(pz);
          informe.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); informe.appendChild(acc);
          var lib = ctx.libreta(notas, informe);
          function anotar(a, t) { if (notas.indexOf(t) < 0) { notas.push(t); ctx.registrar('comprobacion', { accion: a, texto: t }); } lib.anotar(t); }
          ctx.boton('COMPARAR CON LOS PARTES', function () { anotar('partes', 'Los totales del informe (97, 156, 397, 506, 590 y 822) son los de los partes de la OMS que ya vi.'); }, 'sec', acc);
          ctx.boton('LEER LA NOTA DE LA OMS DEL 4 DE MAYO', function () { anotar('oms', 'La OMS escribió el 4 de mayo: «The higher number of cases from Mexico reflects ongoing testing of previously collected specimens» (la cifra más alta de México refleja que se siguen analizando muestras tomadas antes).'); }, 'sec', acc);
          ctx.boton('PREGUNTAR QUE MIDE CADA RENGLON', function () { anotar('mide', 'El asistente responde: «Cada renglón son los contagios nuevos de ese día: el total del parte menos el del parte anterior».'); }, 'sec', acc);
          ctx.boton('REVISAR QUE FECHAS USA', function () { anotar('fechas', 'Todas las fechas del informe son días de parte: el día en que la OMS publicó cada cifra.'); }, 'sec', acc);
          ctx.calculadora(informe);
          ctx.reto({ id: 'reto_error_informe', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: informe,
            pregunta: 'Compara el informe con los partes y con lo que viste de las dos fechas. ¿Dónde está el error del asistente?',
            opciones: ['Lee los confirmados nuevos de cada parte como contagios de ese día', 'Resta mal el parte del martes: 822 menos 590 no da 232 casos',
              'Mezcla en la misma tabla los partes de México con los de otro país', 'No tiene error: las restas, las fechas y la recomendación cuadran'],
            pista: 'Rehaz una resta con la calculadora y lee qué dice la OMS de las muestras del 4 de mayo.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); abrir(); }
        if (hecho(ctx, 'reto_error_informe')) ctx.listo();
      } },

      /* 6 · con qué dato reabrir: la decisión y la verificación */
      { id: 'reabrir', titulo: 'CON QUE DATO REABRES', render: function (ctx, cuerpo) {
        ctx.p('La reunión es en una hora. Para decidir cuándo reabrir necesitas un dato que, si cambiara, cambiaría tu decisión. Esto es lo que hay sobre la mesa el martes 5 de mayo:');
        cuerpo.appendChild(ctx.tabla(['DATO', 'LO QUE DICE HOY'], [
          ['Confirmados nuevos de cada parte de la OMS', 'Suben y bajan: 241, 109, 84 y 232 en los últimos cuatro partes'],
          ['Sospechosos acumulados de la OPS desde el 17 de abril', 'El último que tiene el caso: 2,387 al 30 de abril; una suma que solo puede crecer'],
          ['Muestras que analiza el laboratorio', 'Pasó de unas 30 a 900 al día en abril, y sigue con muestras pendientes'],
          ['Casos por fecha de inicio de síntomas', 'La curva del 30 de abril llega al 26 de abril; sus últimos días están incompletos']],
          { caja: 'Lo que hay sobre la mesa el martes 5 de mayo' }));
        var verif = ctx.el('div'); verif.style.display = 'grid'; verif.style.gap = '14px';
        ctx.reto({ id: 'reto_dato_reabrir', titulo: '★★ RETO 6', dificultad: 2, tipo: 'opcion',
          pregunta: 'El martes 5, ¿cuál de estos datos te diría mejor si el contagio va de bajada?',
          opciones: ['Los casos por fecha de inicio de síntomas, sin contar los últimos días', 'Los confirmados nuevos de cada parte de la OMS, comparados día con día',
            'Los sospechosos acumulados desde el 17 de abril, semana contra semana', 'Las muestras analizadas por el laboratorio, comparadas día con día'],
          pista: 'Busca el dato que sigue al contagio y no al laboratorio, y piensa qué parte de él todavía no llega.',
          alResponder: function () { verificar(); }, alSaltar: function () { verificar(); } });
        cuerpo.appendChild(verif);
        function verificar() {
          if (verif.childNodes.length) return;
          ctx.verificacion({ texto: 'Escribe dos comprobaciones de tus cuentas o del informe del asistente: qué revisaste y qué encontraste. Que no salgan de la misma fuente.', dentro: verif });
        }
        if (hecho(ctx, 'reto_dato_reabrir')) verificar();
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('Martes 5 de mayo, en la reunión. Firma lo que recomiendas para las escuelas. Lo que pasó de verdad, con la curva y los costos, viene después de que firmes.');
        var OPC = ['Reabrir la próxima semana, con revisión de síntomas en la entrada', 'Mantener cerrado hasta que los confirmados nuevos bajen tres días',
          'Reabrir mañana mismo: el contagio ya bajó desde el 23 de abril', 'Mantener cerrado dos semanas más y volver a decidir con la curva'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Lo que recomiendas' });
        ctx.campo({ id: 'frase', etiqueta: 'Tu recomendación a la Secretaría, en una frase', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'umbral', etiqueta: '¿Qué dato, y con qué valor, te haría cambiar de decisión? Escríbelo antes de verlo.', renglones: 2, max: 400 });
        ctx.campo({ id: 'jueves', etiqueta: 'Lo que piensas del cierre del 24 de abril, con lo que se sabía ese día', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige qué recomiendas y escribe tu frase. Nadie firma por ti.'; return; }
          var texto = 'Mi decisión: ' + o + '. En una frase: ' + d.frase.trim().replace(/\.+$/, '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. El dato que cambiaría mi decisión: ' + (d.umbral || '') +
            '. Sobre el cierre del 24 de abril: ' + (d.jueves || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', 'Con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      /* 8 · la revelación */
      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.verificado('ABRIL Y MAYO DE 2009 · VERIFICADO', [
          ['LO QUE SE DECIDIO', 'El 24 de abril se cancelaron las clases de todos los niveles en el Distrito Federal y su área metropolitana; el 27, en todo el país. En la capital también cerraron por un tiempo cines, restaurantes, estadios e iglesias. Del 1 al 5 de mayo se suspendieron las labores de la administración pública federal y del sector productivo. Las escuelas reabrieron el 11 de mayo, con revisión de síntomas en la entrada.'],
          ['LA CURVA COMPLETA', 'Con los datos al 29 de mayo, los CDC contaron 5,305 confirmados por fecha de inicio de síntomas. El día con más casos fue el 27 de abril, con 375: no el 22 o el 23, como parecía el 30 de abril. Escribieron que el brote probablemente llegó a su pico nacional a finales de abril y que su curva seguía incompleta por las muestras sin analizar.'],
          ['CUANTOS ERAN', 'Un equipo internacional (Fraser y colegas, Science, 2009) estimó, con datos hasta el 30 de abril, unos 23,000 infectados en México a finales de abril, entre 6,000 y 32,000. Ese día, los confirmados del parte eran 97.'],
          ['CUANTO AYUDO', 'Chowell y colegas (PLoS Medicine, 2011), con las consultas del IMSS, estimaron que durante el periodo de las medidas la transmisión bajó 29.6 por ciento, y de 29 a 37 por ciento según el análisis. Es una estimación con un modelo, no un experimento: no separa el cierre de escuelas de las demás medidas ni de lo que la gente hizo por su cuenta.'],
          ['CUANTO COSTO', 'El 5 de mayo, el secretario de Hacienda dijo que el brote le restaría de 0.3 a 0.5 puntos al crecimiento de la economía en 2009, y la Presidencia habló de una pérdida de 30 mil millones de pesos. Un estudio posterior (Rassy y Smith, 2013) estimó que el turismo perdió unos 2,800 millones de dólares en cinco meses, con casi un millón de visitantes menos. Esos costos mezclan el cierre, el miedo y las restricciones de otros países.'],
          ['EL DAÑO', 'Al 29 de mayo, 97 personas con infección confirmada por laboratorio habían muerto en México (CDC).'],
          ['LA SIGUIENTE OLA', 'No fue la única. Hubo una ola en verano en el sureste y otra en otoño en todo el país, que empezó a crecer de 2 a 5 semanas después del inicio de clases de agosto (Chowell y colegas).'],
          ['LO QUE NO SE SABE', 'Cuántos contagios evitó el cierre por sí solo; cuántas personas se infectaron de verdad (el rango de Fraser va de 6,000 a 32,000); cuánto del costo fue por el cierre y cuánto por el miedo y las restricciones de otros países; y qué habría pasado si se esperaba una semana. El caso no inventa ese escenario.'],
          ['MITOS', '«El cierre fue exagerado porque al final no fue tan grave» (una decisión se juzga con lo que se sabía ese día) · «Los confirmados del parte decían cómo iba el contagio» (decían cuántas muestras alcanzó a analizar el laboratorio) · «El cierre acabó con la epidemia» (se estima que redujo la transmisión; hubo dos olas más) · «La curva del 30 de abril ya iba de bajada» (sus últimos días estaban incompletos)']]);
        ctx.h3('EL DIA CON MAS CASOS, SEGUN CUANDO SE MIRO');
        ctx.barras({ categorias: ['Curva al 30 de abril: 22 y 23 de abril', 'Curva al 29 de mayo: 27 de abril'],
          series: [{ nombre: 'Casos por día', color: 'var(--anil)', valores: [55, 375], etiquetas: ['unos 55', '375'] }],
          pie: 'Casos por día de inicio de síntomas en el día más alto de cada curva (CDC, MMWR del 8 de mayo y del 5 de junio de 2009). La primera junta confirmados y probables; la segunda, solo confirmados. La escala empieza en cero.' });
        ctx.h3('LOS PARTES HASTA EL 12 DE MAYO');
        ventana(ctx, cuerpo, { desde: 0, hasta: PARTES.length - 1, max: 2100, solo: true,
          marcas: [[1, '1'], [4, '2'], [8, '3'], [18, '4']] });
        ctx.p('Marcas: 1, cierran las escuelas del valle de México (24 de abril) · 2, cierran en todo el país (27 de abril) · 3, empieza la suspensión de labores (1 al 5 de mayo) · 4, reabren las escuelas (11 de mayo).', 'nota');
        var V = estado(ctx), REAL = { 1: 'Escuelas del valle cerradas desde el 24', 2: 'Cierre de escuelas en todo el país', 3: 'Sin cambio', 4: 'Sin cambio',
          5: 'Se publica la suspensión de labores', 6: 'Suspensión de labores', 7: 'Suspensión de labores', 8: 'Suspensión de labores', 9: 'Suspensión de labores', 10: 'Último día de la suspensión' };
        var nombreDe = function (v) { var x = DECIS.filter(function (d) { return d[0] === v; })[0]; return x ? x[1] : '(sin decidir)'; };
        ctx.h3('TUS DECISIONES Y LAS DE ENTONCES');
        cuerpo.appendChild(ctx.tabla(['PARTE', 'TU DECISION', 'LO QUE SE HIZO'], Object.keys(REAL).map(function (k) { return [fecha(PARTES[k].f), nombreDe(V.dec[k]), REAL[k]]; }),
          { caja: 'Tus decisiones día por día y lo que se hizo' }));
        var m = /^Mi decisión: (.+?)\. En una frase/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta del jueves 23: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma del martes 5: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'El 23 de abril, una regla que esperara confirmados habría llegado tarde, y el 5 de mayo, una que esperara tres partes seguidos con menos confirmados nuevos no se habría cumplido ni con el parte del 12 de mayo, más de dos semanas después del día con más casos. Ninguno de esos números seguía al contagio: seguía al laboratorio.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · laboratorio: tu regla de disparo contra los partes reales */
      { id: 'laboratorio', titulo: 'LABORATORIO', render: function (ctx, cuerpo) {
        var d = ctx.datos; if (d.n == null) d.n = 200;
        ctx.h3('TU REGLA DE DISPARO');
        /* El laboratorio cuenta los días de cualquier regla: con N = 100 daría hecha la respuesta del reto 3. */
        if (!ctx.S.retos.reto_regla_cien) {
          ctx.p('El laboratorio se abre cuando intentes el reto 3, en «La segunda semana»: aquí se ve cuántos días tarda cada regla. Vuelve a esa sección, contéstalo y regresa.', 'nota');
          ctx.listo(); return;
        }
        ctx.p('Escribe una regla con un número: «cierro cuando el parte de la OMS llegue a N confirmados». Mueve N y mira qué día se habría disparado con los partes reales, comparado con el parte del 23 de abril (con el que se decidió el cierre del 24) y con el día que, al final, tuvo más casos (27 de abril).');
        var l = ctx.el('label', 'campo'), sp = ctx.el('span'); l.appendChild(sp);
        var r = document.createElement('input'); r.type = 'range'; r.min = 10; r.max = 2000; r.step = 1; r.value = d.n; r.style.minHeight = '44px'; r.style.width = '100%';
        l.appendChild(r); cuerpo.appendChild(l);
        var marc = ctx.el('dl', 'marcador'), frase = ctx.el('p', 'frase'); frase.setAttribute('role', 'status');
        cuerpo.appendChild(marc); cuerpo.appendChild(frase);
        var temp = null, ultimo = null;
        function dias(n) { return n === 0 ? 'el mismo día' : Math.abs(n) + (Math.abs(n) === 1 ? ' día ' : ' días ') + (n > 0 ? 'después' : 'antes'); }
        function pintar() {
          sp.textContent = 'N = ' + mil(d.n) + ' confirmados';
          var p = PARTES.filter(function (x) { return x.c >= d.n; })[0];
          if (!p) {
            marc.innerHTML = '<div><dt>SE DISPARA</dt><dd>no antes del 12 de mayo</dd></div>';
            frase.textContent = 'Con los partes del caso, esa regla no se habría disparado antes del 12 de mayo.';
          } else {
            var tarde = diaDe(p.f), pico = diaDe(p.f) - 4;
            marc.innerHTML = '<div><dt>SE DISPARA</dt><dd>' + fecha(p.f) + '</dd></div><div><dt>CONTRA EL PARTE DEL 23</dt><dd>' + dias(tarde) +
              '</dd></div><div><dt>CONTRA EL 27 DE ABRIL</dt><dd>' + dias(pico) + '</dd></div>';
            frase.textContent = pico > 0 ? 'Tu regla llega después del día con más casos: decide cuando lo peor del contagio ya pasó.' : pico === 0 ? 'Tu regla se dispara el mismo día que, al final, tuvo más casos: no queda margen para adelantarse al contagio.' : 'Tu regla llega antes del día con más casos, pero con muy pocos confirmados: casi todo lo decide el laboratorio, no el contagio.';
          }
          if (d.n !== ultimo) { ultimo = d.n; clearTimeout(temp); temp = setTimeout(function () { ctx.registrar('laboratorio', { n: d.n }); }, 10000); }
        }
        r.addEventListener('input', function () { d.n = +r.value; ctx.guardar(); pintar(); });
        pintar();
        ctx.p('Solo hay partes reales: entre uno y otro no inventamos días. Prueba con N = 26 y con N = 27: un confirmado más en la regla mueve el disparo tres días. ¿Por qué?', 'nota');
        ctx.listo();
      } },

      /* 10 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Números inventados para practicar. Don Juan vende comida a oficinas por una aplicación que registra cada pedido cuando la oficina lo paga, y las oficinas pagan tarde: de cada 10 pedidos, 4 quedan registrados el mismo día, 8 al día siguiente y los 10 a los dos días.');
        ctx.p('El sábado en la noche, la aplicación dice: jueves 50 pedidos, viernes 40, sábado 18. Don Juan quiere bajar el pedido de tortillas porque «las ventas se están cayendo».');
        cuerpo.appendChild(ctx.tabla(['DIA', 'PEDIDOS REGISTRADOS', 'DE CADA 10, YA REGISTRADOS'], [['Jueves', '50', '10'], ['Viernes', '40', '8'], ['Sábado', '18', '4']],
          { caja: 'Los pedidos de la semana (números inventados)' }));
        ctx.calculadora();
        ctx.reto({ id: 'reto_taqueria_pedidos', titulo: '★ RETO 7', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (pedidos)',
          pregunta: '¿Cuántos pedidos esperas que tenga el sábado cuando terminen de registrarse todos?',
          pista: 'Si 18 son 4 de cada 10, ¿cuántos son los 10 de cada 10?',
          alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '8.10', pregunta: 'Piensa en un número de tu trabajo que llega tarde o se corrige después: ventas por cobrar, quejas, inventario, reportes de campo. <b>¿Qué decisión cambia</b> si cuentas lo que todavía no llega? Escribe qué decides hoy con ese número, qué parte de él falta y qué dato, con qué valor, te haría cambiar.',
          etiqueta: 'Mi decisión: el número que llega tarde y el dato que me haría cambiar',
          frase: '¿Qué decisión cambia con esto? Cuando los datos llegan tarde, decide antes qué dato te haría cambiar y no confundas lo que todavía no llega con lo que bajó.',
          siguiente: ['../10-3/', 'Google Flu Trends'] });
        ctx.desplegable('Glosario', ['Caso sospechoso: enfermedad respiratoria grave con fiebre, tos y dificultad para respirar; cada fuente usó su propia definición.',
          'Caso probable: un sospechoso con prueba positiva a influenza A.',
          'Caso confirmado: un probable en el que el laboratorio encontró el virus nuevo.',
          'Parte: el informe con las cifras de un día; suma lo que llegó hasta ese momento.',
          'Fecha de inicio de síntomas: el día en que la persona empezó a sentirse mal.',
          'Fecha de reporte: el día en que el caso aparece en el parte.',
          'Retraso de notificación: el tiempo entre que alguien enferma y su caso aparece en el parte.',
          'Nowcasting (pronosticar el presente): estimar cuántos casos de los últimos días todavía no llegan al parte.',
          'Regla de disparo: el dato y el valor que, escritos antes de verlos, cambian la decisión.']);
        ctx.desplegable('Fuentes', [
          ['https://www.who.int/emergencies/disease-outbreak-news/item/2009_04_24-en', 'OMS, Disease Outbreak News del 24 de abril de 2009 (y los partes de cada día hasta el 12 de mayo, listados en los datos del caso).'],
          ['https://www.paho.org/hq/dmdocuments/2009/Flu-Boletin26abril2009.pdf', 'OPS, boletín del 26 de abril de 2009 (y alertas del 28 y 29 de abril y del 1 de mayo).'],
          ['https://cdc.gov/mmwr/preview/mmwrhtml/mm5817a5.htm', 'CDC, MMWR 58(17), 8 de mayo de 2009: el brote en México de marzo y abril, con la curva al 30 de abril.'],
          ['https://cdc.gov/mmwR/preview/mmwrhtml/mm58d0430a2ensp.htm', 'CDC, MMWR del 30 de abril de 2009, versión en español (encabezado de la intro).'],
          ['https://www.cdc.gov/mmwr/preview/mmwrhtml/mm5821a2.htm', 'CDC, MMWR 58(21), 5 de junio de 2009: la curva al 29 de mayo, el laboratorio y la reapertura.'],
          ['https://pmc.ncbi.nlm.nih.gov/articles/PMC3101203', 'Chowell G. y colegas (2011), PLoS Medicine 8(5): e1000436: medidas, efecto estimado y las tres olas.'],
          ['https://pmc.ncbi.nlm.nih.gov/articles/3735127/', 'Fraser C. y colegas (2009), Science: infectados estimados a finales de abril.'],
          ['https://ideas.repec.org/a/wly/hlthec/v22y2013i7p824-834.html', 'Rassy D. y Smith R. D. (2013), Health Economics 22(7): 824-834: el costo para el turismo.'],
          ['https://www.cefp.gob.mx/notas/2009/notacefp0242009.pdf', 'CEFP, Cámara de Diputados, nota 024/2009: la estimación de la Presidencia del 5 de mayo.'],
          ['https://www.indiaenvironmentportal.org.in/news-clippings/mexico-says-flu-outbreak-to-dent-2009-growth', 'Reuters (6 de mayo de 2009): la estimación del secretario de Hacienda.'],
          ['https://expansion.mx/economia/2009/04/30/empresarios-analizan-cierre-temporal', 'Expansión (30 de abril de 2009): el decreto de suspensión de labores del 1 al 5 de mayo.'],
          ['https://github.com/jcval94/mvp-ds-course/tree/main/casos/data/influenza-mexico-2009', 'Los partes del caso, día por día, con su fuente.']
        ]);
      } }
    ]
  };
})();
