/* Caso 9.2 · La tabla de 87 meses (SEC, 2001) — se resuelve en la página (diseño en docs/casos-pagina/, caso 9.2).
   Caso de «el costo del error», formato corto (~20 min), clase 17 (Módulo 8 · Patrones y futuro, «Encontrar lo raro»).
   DATOS REALES (datos.js): rendimiento neto mensual del fondo y cambio del índice de precios del S&P 500, enero de 1993 a
   marzo de 2000, de la tabla que llegó a la SEC el 1 de marzo de 2001 (anexo 137 del informe OIG-509). Cuatro celdas
   completadas con la propia tabla, marcadas con asterisco. ILUSTRATIVO: el reporte del asistente (se dice que es un
   borrador para revisar).
   Caso con víctimas (inversionistas): aviso al entrar, una sola mención del daño, sin humor ni opción irónica, sin fotos.
   El fondo y las personas no se nombran hasta la revelación. Las claves de los retos viven solo en la base. Regla: la
   herramienta se nombra en «contraste», después de sus retos. */
(function () {
  'use strict';
  var D = window.Fondo87;
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MES_LARGO = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function nombreMes(m, largo) { var a = m.split('-'); return (largo ? MES_LARGO : MES)[+a[1] - 1] + ' ' + a[0]; }
  function num(v) { return v == null ? '—' : (v < 0 ? '-' : '') + Math.abs(v).toFixed(2); }
  function celda(x, serie) {
    var v = serie === 'fondo' ? x.fondo : x.sp500, e = serie === 'fondo' ? x.estado_fondo : x.estado_sp500;
    return num(v) + (e !== 'impreso' && e !== 'sin_dato' ? '*' : '');
  }
  function buscar(m) { return D.meses.filter(function (x) { return x.mes === m; })[0]; }

  /* Las 87 filas como calendario: un renglón por año, una columna por mes. Solo muestra los números. */
  function calendario(ctx, serie, titulo) {
    var filas = [];
    for (var a = 1993; a <= 2000; a++) {
      var f = [String(a)];
      for (var k = 1; k <= 12; k++) { var x = buscar(a + '-' + (k < 10 ? '0' : '') + k); f.push(x ? celda(x, serie) : ''); }
      filas.push(f);
    }
    return ctx.tabla([titulo].concat(MES), filas, { caja: titulo + ', rendimiento de cada mes en %' });
  }

  /* Barras de los 87 meses: dos renglones (S&P 500 arriba, fondo abajo) con la misma escala de -15 a +10 %.
     o.orden: lista de índices en el orden en que se dibujan; o.marca: índice resaltado. */
  var ESC = 2.4, ARR = 10, ABA = 15;
  function barras87(o) {
    var ns = 'http://www.w3.org/2000/svg', W = 320, x0 = 34, paso = 3.2, alto = Math.round((ARR + ABA) * ESC), top = 18, sep = 30;
    var H = top + 2 * alto + sep + 22;
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    svg.style.width = '100%'; svg.style.maxWidth = '640px';
    var s = '', orden = o.orden;
    [['S&P 500', 'sp500', 'var(--tq-comal)', top], ['Fondo', 'fondo', 'var(--tq-anil)', top + alto + sep]].forEach(function (r) {
      var y0 = r[3], cero = y0 + Math.round(ARR * ESC);
      s += '<text x="' + x0 + '" y="' + (y0 - 5) + '" font-size="11" font-weight="700" fill="var(--tinta-suave)">' + r[0] + '</text>';
      [[ARR, '+10'], [0, '0'], [-ABA, '-15']].forEach(function (t) {
        var y = cero - t[0] * ESC;
        s += '<line x1="' + (x0 - 3) + '" y1="' + y + '" x2="' + (x0 + 87 * paso) + '" y2="' + y + '" stroke="var(--tinta-suave)" stroke-width="' + (t[0] === 0 ? 1 : 0.4) + '" opacity="' + (t[0] === 0 ? 1 : 0.5) + '"/>' +
          '<text x="' + (x0 - 5) + '" y="' + (y + 4) + '" font-size="11" text-anchor="end" fill="var(--tinta-suave)">' + t[1] + '</text>';
      });
      orden.forEach(function (i, j) {
        var v = D.meses[i][r[1]]; if (v == null) return;
        var h = Math.max(1, Math.abs(v) * ESC), x = x0 + j * paso;
        s += '<rect x="' + x.toFixed(1) + '" y="' + (v >= 0 ? cero - h : cero).toFixed(1) + '" width="2.6" height="' + h.toFixed(1) + '" fill="' + r[2] + '"/>';
      });
    });
    if (o.marca != null) {
      var xm = x0 + o.orden.indexOf(o.marca) * paso - 0.8;
      s += '<rect x="' + xm.toFixed(1) + '" y="' + (top - 2) + '" width="4.2" height="' + (2 * alto + sep + 4) + '" fill="none" stroke="var(--tinta)" stroke-width="1"/>';
    }
    s += '<text x="' + x0 + '" y="' + (H - 6) + '" font-size="11" fill="var(--tinta-suave)">' + (o.pie || '') + '</text>';
    svg.setAttribute('aria-label', o.aria);
    svg.innerHTML = s; return svg;
  }
  function todos() { return D.meses.map(function (x, i) { return i; }); }

  /* Contador de mano: el alumno suma uno por cada mes que encuentra. No cuenta nada por su cuenta. */
  function contadorDeMano(ctx, dentro, clave) {
    var caja = ctx.el('div', 'calc'), n = +(ctx.datos[clave] || 0);
    caja.appendChild(ctx.el('b', null, 'CONTADOR DE MANO'));
    var vis = ctx.el('p', 'nota'); vis.setAttribute('role', 'status'); caja.appendChild(vis);
    var f = ctx.el('div', 'acciones'); caja.appendChild(f);
    function poner(v) { n = Math.max(0, v); ctx.datos[clave] = n; ctx.guardar(); vis.textContent = 'Llevas ' + n + '.'; }
    ctx.boton('+1', function () { poner(n + 1); }, 'sec', f);
    ctx.boton('-1', function () { poner(n - 1); }, 'sec', f);
    ctx.boton('EMPEZAR DE NUEVO', function () { poner(0); }, 'sec', f);
    poner(n);
    dentro.appendChild(caja);
  }

  window.CASO_PAGINA = {
    id: '9.2', version: 'pagina-1.0', titulo: '87 MESES', intro: './', minutos: 20,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de un fondo de inversión real en el que miles de personas perdieron dinero. En la revelación se dice, una sola vez, qué les pasó. No mostramos a nadie: trabajamos con documentos públicos.');
        ctx.p('Estados Unidos, marzo de 2001. La SEC es la comisión del gobierno que vigila la bolsa y a quienes manejan el dinero de otros. A su oficina de Boston llega una queja de un analista de inversiones, con una tabla: el rendimiento de un fondo mes por mes, junto al del mercado.');
        ctx.p('<b>Tu encargo:</b> trabajas en esa oficina. Tienes que recomendar si se abre una investigación del fondo o se cierra el expediente.');
        ctx.desplegable('¿Qué es el S&P 500?', ['S&P 500: un índice que sigue el precio de 500 empresas grandes de la bolsa de Estados Unidos. Cuando sube, se dice que «el mercado» subió.',
          'S&P 100: las cien empresas más grandes de ese grupo.',
          'Rendimiento del mes: cuánto ganó o perdió el dinero invertido en ese mes, por cada 100. Un rendimiento de -2.00 quiere decir que de cada 100 dólares quedaron 98.']);
        ctx.desplegable('¿Qué es una opción?', ['Opción de compra: un contrato que da el derecho de comprar algo a un precio fijado. Quien la vende cobra una prima y renuncia a lo que el precio suba de más.',
          'Opción de venta: el derecho de vender a un precio fijado. Quien la compra se protege de una caída fuerte, pero no de las pequeñas.']);
        ctx.expediente([['LA TABLA DE 87 MESES', 'El rendimiento de cada mes del fondo y del S&P 500, de enero de 1993 a marzo de 2000. Todavía cerrada.'],
          ['LO QUE EL FONDO DICE HACER', 'Compra de 30 a 35 acciones grandes del S&P 100. Vende opciones de compra sobre el índice y con esa prima compra opciones de venta, para limitar sus subidas y sus bajadas.'],
          ['EL REPORTE DEL ASISTENTE', 'Una revisión de si los números del fondo son creíbles, con su recomendación. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Datos reales.</b> Los 87 meses vienen de la tabla que llegó a la SEC en 2001, publicada por la propia SEC en 2009. El S&P 500 de la tabla es el cambio de su precio, sin dividendos. Cuatro celdas que el escaneo no deja leer se completaron con la misma tabla y llevan un asterisco.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('La oficina tiene poco tiempo y muchas quejas. Antes de abrir la tabla, elige <b>lo primero que revisarías</b> para decidir si se investiga al fondo.');
        ctx.apuesta(['Cuánto ganó el fondo en promedio cada año, comparado con el mercado',
          'Qué hizo el fondo en los meses en que el mercado de la bolsa bajó',
          'Cuántos inversionistas grandes ya tenían su dinero en ese fondo',
          'Qué tan conocido y respetado era quien dirigía el fondo de inversión']);
      } },

      { id: 'serie', titulo: 'LOS 87 MESES', render: function (ctx, cuerpo) {
        ctx.p('Así se ven los 87 meses, con la <b>misma escala</b> para las dos series. Cada barra es un mes: hacia arriba, ganó; hacia abajo, perdió.');
        cuerpo.appendChild(barras87({ orden: todos(), pie: 'Enero de 1993 a marzo de 2000, en orden. Escala fija de -15 a +10 %.',
          aria: 'Barras de los 87 meses, de enero de 1993 a marzo de 2000, con la misma escala de -15 a más 10 por ciento. El S&P 500 sube y baja mucho; las barras del fondo son cortas. Los números exactos están en las tablas de abajo.' }));
        ctx.p('Algunas barras son tan cortas que casi no se ven. Para contar con exactitud, usa las tablas: cada número es el rendimiento del mes, en %.', 'nota');
        cuerpo.appendChild(calendario(ctx, 'fondo', 'Fondo'));
        cuerpo.appendChild(calendario(ctx, 'sp500', 'S&P 500'));
        ctx.desplegable('¿Qué quiere decir el asterisco?', ['Octubre de 1995, S&P 500: el escaneo corta el número; sale del nivel del índice que trae la misma tabla (de 584.41 a 581.50).',
          'Enero de 1998, S&P 500: el escaneo no deja ver el signo; el índice sube de 970.43 a 980.28.',
          'Agosto de 1998: la fila no se lee en el escaneo. Los dos números salen del texto de las mismas notas, que citan ese mes; el del fondo cuadra además con el total de 1998 que imprime la tabla.',
          'Enero de 1993, S&P 500: la tabla no trae ese dato (es su primer mes).']);
        contadorDeMano(ctx, cuerpo, 'tally');
        var r2 = ctx.el('div'), despues = ctx.el('div');
        ctx.reto({ id: 'reto_meses_fondo', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero',
          pregunta: 'En los 87 meses, ¿en cuántos perdió dinero el fondo (un rendimiento menor que cero)?',
          etiqueta: 'Tu respuesta (meses)',
          pista: 'Busca en la tabla del fondo los números con signo menos. Hay uno que casi es cero.',
          alResponder: paso2, alSaltar: paso2 });
        cuerpo.appendChild(r2); cuerpo.appendChild(despues);
        function paso2() {
          if (r2.childNodes.length) return;
          ctx.reto({ id: 'reto_meses_mercado', titulo: '★ RETO 2', dificultad: 1, tipo: 'numero', dentro: r2,
            pregunta: '¿Y el mercado? ¿En cuántos de esos meses bajó el S&P 500? (Enero de 1993 no tiene dato.)',
            etiqueta: 'Tu respuesta (meses)',
            pista: 'Recorre la tabla del S&P 500 año por año y suma los números con signo menos; usa el contador de mano.',
            alResponder: seguir, alSaltar: seguir });
        }
        function seguir() {
          if (despues.childNodes.length) return;
          despues.appendChild(ctx.el('p', null, 'Según el resumen que imprime la misma tabla, el fondo ganó en promedio 15.62 % al año y el S&P 500, 19.58 %. El fondo ganó menos que el mercado: no parece demasiado bueno para ser cierto. Y casi nunca pierde, ¿no es eso lo que uno quiere de un fondo prudente?'));
          despues.appendChild(ctx.el('p', null, 'Antes de decidir, falta una pregunta: qué hacía el fondo justo en los meses en que el mercado bajaba.'));
          ctx.listo();
        }
        function hecho(id) { return ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]; }
        if (hecho('reto_meses_fondo')) paso2();
        if (hecho('reto_meses_mercado')) seguir();
      } },

      { id: 'contraste', titulo: 'CUANDO EL MERCADO BAJA', render: function (ctx, cuerpo) {
        ctx.p('El fondo dice que compra 30 a 35 acciones grandes del S&P 100: cien de las empresas más grandes del S&P 500. Sus acciones son, en buena parte, las mismas del mercado. Ponlo a prueba mes por mes.');
        var vista = ctx.el('div'), control = ctx.el('div'), tabla = ctx.el('div'), r3 = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        var orden = todos().filter(function (i) { return D.meses[i].sp500 != null; }).sort(function (a, b) { return D.meses[a].sp500 - D.meses[b].sp500; });
        function pintar(marca) {
          vista.innerHTML = '';
          var x = D.meses[marca];
          vista.appendChild(barras87({ orden: orden, marca: marca, pie: 'Del peor al mejor mes del S&P 500 (86 meses con dato).',
            aria: 'Los meses ordenados del peor al mejor mes del S&P 500. Arriba, el S&P 500 sube de izquierda a derecha; abajo, el fondo en el mismo orden. Mes resaltado: ' + nombreMes(x.mes, true) + ', S&P 500 ' + num(x.sp500) + ' %, fondo ' + num(x.fondo) + ' %.' }));
        }
        var b = ctx.boton('ORDENAR LOS MESES DEL PEOR AL MEJOR DEL S&P 500', function () { ctx.datos.ordenado = true; ctx.guardar(); ctx.registrar('ordenar_meses', {}); abrir(); });
        [vista, control, tabla, r3, r4, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function abrir() {
          if (r3.childNodes.length) return;
          b.hidden = true;
          var pos = +(ctx.datos.pos || 0);
          pintar(orden[pos]);
          var et = ctx.el('label', 'campo'), r = ctx.el('input'), span = ctx.el('span');
          r.type = 'range'; r.min = 0; r.max = orden.length - 1; r.step = 1; r.value = pos; r.style.width = '100%'; r.style.minHeight = '44px';
          et.appendChild(span); et.appendChild(r); control.appendChild(et);
          function mover() {
            var k = +r.value, x = D.meses[orden[k]]; ctx.datos.pos = k; ctx.guardar();
            var t = 'Mes ' + (k + 1) + ' de ' + orden.length + ': ' + nombreMes(x.mes, true) + '. S&P 500: ' + celda(x, 'sp500') + ' %. Fondo: ' + celda(x, 'fondo') + ' %.';
            span.textContent = t; r.setAttribute('aria-valuetext', t); pintar(orden[k]);
          }
          r.addEventListener('input', mover); mover();
          tabla.appendChild(ctx.el('p', 'nota', 'Los mismos meses en tabla, en el mismo orden:'));
          var t = ctx.tabla(['Mes', 'S&P 500', 'Fondo'], orden.map(function (i) { var x = D.meses[i]; return [nombreMes(x.mes), celda(x, 'sp500'), celda(x, 'fondo')]; }), { caja: 'Meses ordenados del peor al mejor del S&P 500' });
          t.style.maxHeight = '340px'; t.style.overflowY = 'auto';
          tabla.appendChild(t);
          contadorDeMano(ctx, tabla, 'tally2');
          ctx.reto({ id: 'reto_gano_en_caidas', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', dentro: r3,
            pregunta: 'De los meses en que el S&P 500 bajó, ¿en cuántos ganó el fondo (un rendimiento mayor que cero)?',
            etiqueta: 'Tu respuesta (meses)',
            pista: 'En la tabla ordenada, los meses en que el S&P 500 bajó están arriba, hasta que su número deja de tener signo menos. Cuenta en esas filas los del fondo sin signo menos.',
            alResponder: paso4, alSaltar: paso4 });
        }
        function paso4() {
          if (r4.childNodes.length) return;
          ctx.reto({ id: 'reto_que_esperar', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: r4,
            pregunta: 'Si el fondo de verdad tuviera esas acciones cubiertas con opciones, ¿qué esperarías ver en los meses en que el mercado baja?',
            opciones: ['Que el fondo pierda en buena parte de ellos, aunque menos que el mercado',
              'Que el fondo gane en casi todos, porque las opciones lo protegen de bajar',
              'Que el fondo gane justo lo que pierde el mercado, como un espejo exacto',
              'Que el fondo no se mueva nada en ellos: ni ganancias ni pérdidas al mes'],
            pista: 'Repasa en el expediente qué hace cada opción: la de venta protege de una caída fuerte, pero no de las pequeñas.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Pusiste la serie del fondo junto a la serie contra la que debía moverse y revisaste, mes a mes, si se comportaba como su estrategia permite. Esa serie de comparación es un <b>punto de referencia</b> (en finanzas, el <b>benchmark</b>). Buscar lo que no se comporta como su referencia es <b>detección de anomalías</b>.',
            'Lo raro no siempre es un valor extremo. Aquí lo raro era lo que faltaba: meses malos cuando el mercado caía. Con más datos, qué tanto se mueven juntas dos series se mide con la <b>correlación</b>. Y una anomalía no prueba nada sola: dice dónde hay que ir a verificar.'],
            ['../../labs/level-8/deteccion-anomalias.html', 'Laboratorio: detección de anomalías'], nom);
        }
        function hecho(id) { return ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]; }
        if (ctx.datos.ordenado || hecho('reto_gano_en_caidas') || hecho('reto_que_esperar')) abrir();
        if (hecho('reto_gano_en_caidas')) paso4();
        if (hecho('reto_que_esperar')) { nombrar(); ctx.listo(); }
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('La oficina quiere un reporte corto antes de decidir: si los números del fondo son creíbles. Se lo vas a encargar al asistente, con la misma tabla.');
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
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su reporte. Puede tener un error. Revísalo antes de pasarlo a la oficina.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'REPORTE DEL ASISTENTE: ¿SON CREIBLES LOS NUMEROS DEL FONDO?'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, 'Datos: la tabla de 87 meses, de enero de 1993 a marzo de 2000, con el rendimiento de cada mes del fondo y del S&P 500.'));
          pz.appendChild(ctx.tabla(['Medida', 'Fondo', 'S&P 500'], [
            ['Rendimiento anual promedio (resumen de la tabla)', '15.62 %', '19.58 %'],
            ['Peor mes', '-1.44 %', '-14.58 %'],
            ['Promedio de los meses en que el S&P 500 bajó', '-0.64 %', '-3.08 %']], { caja: 'Reporte del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: cuando el mercado baja, el fondo también pierde, pero mucho menos, justo lo que promete una cartera de acciones cubierta con opciones. Gana menos que el mercado en promedio, así que no es demasiado bueno para ser cierto. No encuentro nada raro: recomiendo cerrar el expediente.'));
          pz.appendChild(ctx.el('p', 'nota', 'Reporte ilustrativo: las cifras salen de la tabla real; el asistente y su conclusión son parte del ejercicio.'));
          resto.appendChild(pz);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var lib;
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          var aviso = ctx.el('p', 'nota'); aviso.setAttribute('role', 'status');
          ctx.boton('CONTAR LOS MESES QUE PROMEDIO EL ASISTENTE', function () {
            /* Esta comprobación nombra los meses en que perdió el fondo: quien dejó los retos 1 a 3 para después la ve
               solo cuando ya los intentó. */
            var faltan = ['reto_meses_fondo', 'reto_meses_mercado', 'reto_gano_en_caidas'].filter(function (id) { return !ctx.S.retos[id]; });
            if (faltan.length) { aviso.textContent = 'Esta comprobación usa los conteos de los retos 1 a 3. Contéstalos primero (siguen abiertos en LOS 87 MESES y CUANDO EL MERCADO BAJA) y vuelve a esta mesa.'; return; }
            aviso.textContent = '';
            anotar('meses_promedio', 'Para el promedio del fondo en los meses malos, el asistente usó 3 meses: abril de 1993, febrero de 1994 y noviembre de 1994. Para el del S&P 500 usó la lista completa de meses en que el S&P 500 bajó.');
          }, 'sec', f);
          ctx.boton('REVISAR A MANO UN MES: AGOSTO DE 1997', function () {
            var x = buscar('1997-08');
            anotar('un_mes', 'Agosto de 1997: el S&P 500 cambió ' + num(x.sp500) + ' %; el fondo, ' + num(x.fondo) + ' %.');
          }, 'sec', f);
          ctx.boton('COMPROBAR EL TOTAL DE 1997 DEL FONDO', function () {
            var p = 1; D.meses.forEach(function (x) { if (x.mes.slice(0, 4) === '1997') p *= 1 + x.fondo / 100; });
            anotar('total_1997', 'Los 12 meses de 1997 del fondo, uno tras otro, dan ' + ((p - 1) * 100).toFixed(2) + ' %: igual que el total que imprime la tabla. La tabla está bien copiada.');
          }, 'sec', f);
          resto.appendChild(aviso);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_reporte', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Dónde está el error del reporte del asistente?',
            opciones: ['El promedio de los meses malos no es parejo: el del fondo usa solo los que perdió',
              'El promedio anual está invertido: el fondo es el que ganó más que el mercado',
              'El peor mes del mercado está mal copiado: la tabla dice que fue mucho menor',
              'No tiene error: un fondo cubierto con opciones pierde poco cuando el mercado cae'],
            pista: 'Compara cuántos meses entran en cada promedio con lo que encontraste en el reto 3.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_reporte && !(ctx.S.datos._luego || {}).reto_error_reporte && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar, o no, en el reporte y qué encontraste. Busca dos comprobaciones que no salgan del mismo cálculo.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('La oficina te pide una decisión: <b>qué hace con la queja y con el fondo</b>. Una decisión firmada dice qué decides, qué comprobarías primero, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['Cerrar el expediente: el fondo gana menos que el mercado y casi nunca pierde',
          'Abrir una investigación y confirmar con terceros que las operaciones existen',
          'Pedir al fondo una explicación por escrito y archivarla junto con la tabla',
          'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para la oficina', renglones: 2, max: 300 });
        ctx.campo({ id: 'comprobar', etiqueta: 'Qué comprobarías primero, y con quién fuera del fondo', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase para la oficina. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Para la oficina: ' + d.frase.trim() + '. Comprobaría: ' + (d.comprobar || '') + '. Certeza: ' + (d.certeza || 'Media') +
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
          'El fondo era el de Bernard Madoff: las notas lo llaman «Madoff Hedge Fund». Quien mandó la tabla fue Harry Markopolos, un analista que había presentado su primera queja ante la oficina de Boston en mayo de 2000.',
          'Sus notas de 2001 concluían: «returns cannot be coming from the market\'s action» (los rendimientos no pueden venir del movimiento del mercado). La oficina de Boston pasó la queja a la oficina regional del noreste, que decidió no investigar un día después de recibirla.',
          'Octubre de 2005: Markopolos mandó otra queja, «The World\'s Largest Hedge Fund is a Fraud» (el fondo de cobertura más grande del mundo es un fraude), con unas 30 señales de alerta. De Fairfield Sentry, un fondo que invertía su dinero con Madoff, escribió: «Only 7 months or 4% of the months saw negative returns» (solo 7 meses, un 4 %, tuvieron rendimiento negativo).',
          'De junio de 1992 a diciembre de 2008, la SEC recibió seis quejas sustantivas sobre Madoff e hizo tres exámenes y dos investigaciones. Nunca verificó sus operaciones con un tercero independiente.',
          'Al 31 de enero de 2005, el estado de cuenta de un fondo alimentador decía tener unos 2,500 millones de dólares en acciones del S&P 100. En la cuenta de Madoff en la Depository Trust Company, donde se registran esas acciones, había menos de 18 millones. El informe de la SEC dice que una consulta simple a un tercero lo habría revelado de inmediato.',
          'En diciembre de 2008, Madoff confesó. El 12 de marzo de 2009 se declaró culpable de 11 cargos y el 29 de junio fue sentenciado a 150 años de prisión. Miles de inversionistas perdieron miles de millones de dólares. Al 23 de diciembre de 2026, el fideicomisario de la liquidación había recuperado, o acordado recuperar, unos 15,543 millones de dólares.']));
        ctx.verificado('EL FONDO DE MADOFF · VERIFICADO', [
          ['LA TABLA', 'Real: los 87 meses, de enero de 1993 a marzo de 2000, tal como los imprime la tabla de 2001 que publicó la SEC. Cuatro celdas que el escaneo no deja leer se completaron con la misma tabla.'],
          ['LO RARO', 'No era cuánto ganaba: ganaba menos que el S&P 500. Era lo que faltaba: meses malos cuando el mercado caía. Una cartera de acciones cubierta con opciones pierde cuando sus acciones caen, aunque pierda menos.'],
          ['LA VERIFICACION QUE FALTO', 'Confirmar con un tercero independiente que las operaciones existían. El informe del Inspector General de la SEC la llama quizá la falla más grave de la investigación de 2006.'],
          ['EL COSTO', 'Después de la tabla de 2001, el fondo siguió abierto hasta diciembre de 2008.'],
          ['LO QUE NO SE SABE', 'De qué cuenta salió exactamente la serie de la tabla y si alguien en la oficina rehízo la comparación mes a mes en 2001. El informe no lo dice.']]);
        var m = /^Decido: (.+?)\. Para la oficina/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'En promedio, el fondo no se veía mal. Lo raro apareció al ponerlo mes a mes junto al mercado, y la prueba que faltaba no estaba en la tabla: estaba en un tercero.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'Con el fondo'], [
          ['La caja del turno de noche cuadra al peso todos los días durante tres meses', 'El fondo casi nunca reporta un mes malo'],
          ['Las ventas del puesto suben y bajan con la lluvia y la quincena', 'El mercado del que el fondo dice tomar sus acciones sube y baja'],
          ['Don Juan compara cada noche con las comandas y con la terminal de tarjetas', 'Comparar mes a mes contra la referencia'],
          ['Si no cuadra con un tercero, pregunta antes de felicitar al cajero', 'Confirmar con un tercero independiente que las operaciones existen']]));
        ctx.cierre({ codigo: '9.2', pregunta: 'Piensa en un número de tu trabajo que siempre se ve bien: un reporte de ventas, un indicador de calidad, un proveedor que nunca falla, un pronóstico que siempre atina. ¿<b>Contra qué referencia</b> lo compararías mes a mes y <b>qué tercero</b> podría confirmar que es real?',
          etiqueta: 'Mi decisión: qué número revisaría, contra qué referencia y con quién lo confirmaría',
          frase: '¿Cómo lo verifico? Cuando una serie se ve demasiado pareja, compárala mes a mes con su referencia y confirma con un tercero que los números existen.' });
        ctx.desplegable('Glosario', [
          'Rendimiento del mes: cuánto ganó o perdió una inversión en un mes, por cada 100.',
          'S&P 500: índice de 500 empresas grandes de la bolsa de Estados Unidos; se usa como «el mercado».',
          'Opción: contrato que da el derecho de comprar (opción de compra) o vender (opción de venta) a un precio fijado.',
          'Punto de referencia (benchmark): la serie contra la que se compara otra.',
          'Detección de anomalías: buscar lo que no se comporta como se espera según su referencia.',
          'Correlación: qué tanto se mueven juntas dos series.',
          'Fondo alimentador: un fondo que junta el dinero de muchos inversionistas y se lo entrega a otro administrador.',
          'Verificación con un tercero: confirmar un dato con alguien independiente de quien lo reporta.']);
        ctx.desplegable('Fuentes', [
          ['https://sec.gov/news/studies/2009/oig-509/exhibit-0137.pdf', 'Notas para una reunión con la SEC y tabla de rendimientos mensuales (1 de marzo de 2001), anexo 137 del informe OIG-509: los 87 meses, los totales de cada año, la estrategia y la conclusión de las notas.'],
          ['https://SEC.gov/files/oig-509-exec-summary.pdf', 'Oficina del Inspector General de la SEC (2009), Investigation of Failure of the SEC to Uncover Bernard Madoff\'s Ponzi Scheme (investigación de por qué la SEC no descubrió el esquema Ponzi de Bernard Madoff), informe OIG-509, resumen ejecutivo: las quejas, la decisión de 2001, la cuenta de DTC y la verificación que faltó.'],
          ['https://www.sec.gov/news/studies/2009/oig-509/exhibit-0293.pdf', 'Queja de octubre de 2005, «The World\'s Largest Hedge Fund is a Fraud» (el fondo de cobertura más grande del mundo es un fraude), anexo 293 del informe OIG-509: Fairfield Sentry y la estrategia.'],
          ['https://archives.fbi.gov/archives/newyork/press-releases/2009/nyfo062909.htm', 'FBI, Nueva York (29 de junio de 2009): la declaración de culpabilidad y la sentencia.'],
          ['https://madofftrustee.com/recoveries-04.html', 'Fideicomisario de la liquidación de la firma de Madoff: lo recuperado.']
        ]);
      } }
    ]
  };
})();
