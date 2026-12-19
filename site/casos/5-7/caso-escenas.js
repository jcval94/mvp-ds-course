/* Caso 5.7 (S06, ID provisional) · ¿Quién entra primero? (Progresa, México, 1997-2000) — se resuelve en la página
   (docs/casos-pagina/5-7-progresa-evaluacion.md). Caso principal de la clase 9, formato completo (~45 min).
   Hábito: ¿contra qué lo comparo? DATOS: las cifras de la evaluación son reales (datos.js = casos/data/progresa-evaluacion,
   cifras.csv); las 506 comunidades que se ordenan y se sortean son ILUSTRATIVAS (comunidades_ilustrativas.csv) y cada
   sección donde aparecen lo avisa. El informe del asistente se arma al vuelo con esas comunidades y trae un error plantado.
   Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «El sorteo», después del reto 3; el
   efecto promedio, después del reto 5; tamaño de muestra y poder, después del reto 6. Sin víctimas; tema delicado
   (pobreza): el reto del informe lleva una opción con humor de oficina que apunta al asistente, nunca a las familias. */
(function () {
  'use strict';
  var D = window.DatosProgresa, CI = D.cifras, COM = D.comunidades, N = COM.length, NA = CI.comunidades_primero;
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var conSigno = function (ctx, v, d) { return (v > 0 ? '+' : v < 0 ? '−' : '') + ctx.fmt(Math.abs(v), d == null ? 1 : d); };
  function media(idx) { var s = 0; idx.forEach(function (i) { s += COM[i][1]; }); return idx.length ? s / idx.length : 0; }
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var TODAS = COM.map(function (_, i) { return i; });
  /* Las 320 más marginadas (desempate por número de comunidad) y las 186 restantes. */
  var MARG = TODAS.slice().sort(function (a, b) { return COM[b][0] - COM[a][0] || a - b; });
  var MARG_A = MARG.slice(0, NA), MARG_B = MARG.slice(NA);
  function sortear(n, na, rnd) {
    var idx = TODAS.slice();
    for (var i = 0; i < n; i++) { var j = i + Math.floor(rnd() * (N - i)), x = idx[i]; idx[i] = idx[j]; idx[j] = x; }
    return { a: idx.slice(0, na), b: idx.slice(na, n) };
  }
  function semilla(s) { return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
  var AVISO_SIM = '<b>Comunidades simuladas.</b> Estas 506 comunidades no son las de la evaluación: no hay datos públicos por comunidad con licencia abierta. Conservan el número de comunidades, el reparto de 320 y 186 y un paso a secundaria promedio parecido al real antes del programa (unos 58 de cada 100). La marginación es una escala inventada de 0 a 100.';

  /* Las 506 comunidades en un plano: marginación (x) contra paso a secundaria antes del programa (y). grupo: índice → 'a' | 'b' */
  function plano(grupo, alt) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 320 224'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', alt);
    svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    var X = function (m) { return Math.round(48 + m * 2.6); }, Y = function (p) { return Math.round(186 - (p - 15) * 2.1); };
    var s = '<rect width="320" height="224" fill="var(--tq-papel)"/>';
    [20, 40, 60, 80].forEach(function (v) { s += '<line x1="44" x2="312" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--tq-papel-sombra)" stroke-width="1"/><text x="38" y="' + (Y(v) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">' + v + '</text>'; });
    s += '<text x="8" y="14" font-size="11" fill="var(--tq-comal-texto)">Paso a secundaria (de cada 100)</text>';
    s += '<text x="312" y="214" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">Más marginada →</text>';
    COM.forEach(function (c, i) {
      var g = grupo ? grupo[i] : null, col = g === 'a' ? 'var(--tq-anil)' : g === 'b' ? 'var(--tq-salsa)' : 'var(--tq-piedra-oscura)';
      s += '<rect x="' + (X(c[0]) - 1) + '" y="' + (Y(c[1]) - 1) + '" width="3" height="3" fill="' + col + '"' + (g === 'b' ? ' opacity=".85"' : '') + '/>';
    });
    if (grupo) s += '<rect x="48" y="200" width="10" height="10" fill="var(--tq-anil)"/><text x="62" y="209" font-size="11" fill="var(--tq-comal-texto)">Entran primero</text>' +
      '<rect x="158" y="200" width="10" height="10" fill="var(--tq-salsa)"/><text x="172" y="209" font-size="11" fill="var(--tq-comal-texto)">Esperan</text>';
    svg.innerHTML = s; return svg;
  }
  function mapaGrupo(g) { var m = {}; g.a.forEach(function (i) { m[i] = 'a'; }); g.b.forEach(function (i) { m[i] = 'b'; }); return m; }
  function tablaGrupos(ctx, g, caja) {
    return ctx.tabla(['GRUPO', 'COMUNIDADES', 'PASO A SECUNDARIA'], [['Entran primero', String(g.a.length), ctx.fmt(r1(media(g.a)), 1)],
      ['Esperan', String(g.b.length), ctx.fmt(r1(media(g.b)), 1)]], { caja: caja });
  }

  window.CASO_PAGINA = {
    id: '5.7', version: 'pagina-1.0', titulo: '¿QUIEN ENTRA PRIMERO?', intro: './', minutos: 45,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Agosto de 1997. Trabajas en el equipo que pone en marcha el programa en el campo. Sobre tu mesa hay una lista y una pregunta que todavía nadie contesta. <i>Tu papel es inventado; el programa y las cifras de su evaluación, no.</i>');
        ctx.expediente([['LA LISTA', CI.comunidades + ' comunidades rurales de ' + CI.estados + ' estados, todas elegibles, con datos de una encuesta a todos sus hogares. Abierta.'],
          ['EL CALENDARIO', 'El programa entra por fases, por presupuesto y por logística: ' + CI.comunidades_primero + ' comunidades ahora y ' + CI.comunidades_despues + ' cerca de año y medio después. Abierta.'],
          ['EL INFORME DEL ASISTENTE', 'Una revisión de dos propuestas, con recomendación incluida. Todavía no lo abres.', true]]);
        ctx.desplegable('¿Qué es el paso a secundaria?', ['Paso a secundaria: de cada 100 niños que terminaron sexto de primaria, cuántos siguen inscritos en la escuela al año siguiente. Antes del programa, en las comunidades de la evaluación, eran unos ' + Math.round(CI.paso_secundaria_antes_pct) + '.']);
        ctx.aviso('<b>Datos reales y datos simulados.</b> Las cifras de la evaluación (cuántas comunidades, cuántas entran primero, qué pasó en las escuelas) son reales y publicadas; las fuentes van al final. Las comunidades que vas a ordenar y sortear en las secciones 3, 4, 5 y 7 son simuladas, y cada sección lo vuelve a decir.');
        ctx.aviso('<b>Personas reales.</b> Detrás de cada comunidad hay familias pobres de verdad. Aquí no se juzga a nadie: se pregunta cómo decidir un orden y cómo saber si un programa sirve.');
      } },

      /* 2 · la apuesta, antes de ver un solo dato */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Una mesa con una lista larga de comunidades y dos charolas: una dice ahora y otra dice después.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-pared)"/><rect y="40" width="160" height="20" fill="var(--tq-madera)"/><rect y="40" width="160" height="2" fill="var(--tq-madera-clara)"/>';
        s += '<rect x="62" y="6" width="36" height="34" fill="var(--tq-papel)"/><rect x="62" y="39" width="36" height="1" fill="var(--tq-papel-sombra)"/>';
        for (var k = 0; k < 8; k++) s += '<rect x="66" y="' + (10 + k * 3.5) + '" width="' + (18 + (k * 7) % 10) + '" height="1.5" fill="var(--tq-piedra-oscura)"/>';
        s += '<rect x="10" y="30" width="40" height="10" fill="var(--tq-anil)"/><text x="30" y="38" font-size="6" text-anchor="middle" fill="var(--tq-crema)" font-family="Press Start 2P, monospace">AHORA</text>';
        s += '<rect x="110" y="30" width="40" height="10" fill="var(--tq-comal)"/><text x="130" y="38" font-size="6" text-anchor="middle" fill="var(--tq-tinta)" font-family="Press Start 2P, monospace">DESPUES</text>';
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Antes de ver un solo dato: ¿cómo eliges las ' + CI.comunidades_primero + ' comunidades que entran primero?</b>');
        ctx.apuesta(['Las más pobres primero: es lo más justo con quien más lo necesita', 'Las mejor comunicadas primero: el programa llega más rápido y mejor',
          'Por sorteo: cada comunidad elegible tiene la misma oportunidad', 'Las que lo pidan primero: así entra quien de verdad lo quiere']);
      } },

      /* 3 · las más marginadas primero: mirar y la fricción */
      { id: 'necesidad', titulo: 'LAS MAS POBRES PRIMERO', render: function (ctx, cuerpo) {
        ctx.aviso(AVISO_SIM);
        ctx.p('Prueba la propuesta que más gente elige: que entren primero las ' + NA + ' comunidades más marginadas. Cada punto es una comunidad, con su paso a secundaria <b>antes</b> de que llegue un solo peso.');
        var d = ctx.datos, zona = ctx.el('div'), tabla = ctx.el('div');
        function pintar() {
          zona.innerHTML = ''; tabla.innerHTML = '';
          zona.appendChild(plano(d.ordenado ? mapaGrupo({ a: MARG_A, b: MARG_B }) : null, d.ordenado
            ? 'Las ' + NA + ' comunidades más marginadas, a la derecha, en añil; las otras, a la izquierda, en rojo. Las de la derecha tienden a estar más abajo.'
            : 'Las 506 comunidades: mientras más marginada, más a la derecha; mientras más niños pasan a secundaria, más arriba.'));
          if (d.ordenado) tabla.appendChild(tablaGrupos(ctx, { a: MARG_A, b: MARG_B }, 'Paso a secundaria antes del programa, si entran primero las más marginadas'));
        }
        cuerpo.appendChild(zona);
        var bOrd = ctx.boton('DAR EL PROGRAMA A LAS ' + NA + ' MAS MARGINADAS', function () {
          if (d.ordenado) return; d.ordenado = true; ctx.guardar(); ctx.registrar('ordenar', { criterio: 'marginacion' }); pintar(); bOrd.disabled = true; retos();
        }, 'sec');
        cuerpo.appendChild(tabla); pintar(); if (d.ordenado) bOrd.disabled = true;
        ctx.calculadora();
        var r1b = ctx.el('div'), friccion = ctx.el('div'), r2b = ctx.el('div');
        cuerpo.appendChild(r1b); cuerpo.appendChild(friccion); cuerpo.appendChild(r2b);
        function retos() {
          if (r1b.childNodes.length) return;
          ctx.reto({ id: 'reto_brecha_marginadas', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (puntos)', dentro: r1b,
            pregunta: 'Antes de que llegue el programa, ¿cuántos puntos más de paso a secundaria tienen las comunidades que esperan que las que entran primero? Las que esperan menos las que entran primero, con un decimal.',
            pista: 'Resta las dos cifras de la tabla: la de las que esperan menos la de las que entran primero.',
            alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        }
        function mostrar() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'TODAVIA NO LLEGA NADA'));
          t.appendChild(ctx.el('p', null, 'Nadie ha recibido un peso y los dos grupos ya son distintos: en las comunidades que esperan, más niños siguen estudiando. Tiene sentido: son las menos marginadas.'));
          t.appendChild(ctx.el('p', null, 'Dentro de un año, alguien comparará a los dos grupos para decir si el programa sirvió. Piensa qué va a medir esa comparación.'));
          friccion.appendChild(t);
          ctx.reto({ id: 'reto_por_que_no_sirve', titulo: '★ RETO 2', dificultad: 1, tipo: 'opcion', dentro: r2b,
            pregunta: 'Si entran primero las más marginadas, ¿por qué no sirve comparar a los dos grupos dentro de un año?',
            opciones: ['Porque ya eran distintos antes: el programa quedaría mezclado con eso', 'Porque un año es muy poco tiempo: la escuela tarda más en cambiar',
              'Porque 186 comunidades son pocas: no alcanzan para comparar con 320', 'Porque las familias más pobres contestan peor: la encuesta falla'],
            pista: 'Mira la tabla: ¿los grupos eran iguales el día en que empezó el programa?',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (d.ordenado) retos();
        if (hecho(ctx, 'reto_brecha_marginadas')) mostrar();
        if (hecho(ctx, 'reto_por_que_no_sirve')) ctx.listo();
      } },

      /* 4 · el sorteo: la herramienta, nombrada después del reto 3 */
      { id: 'sorteo', titulo: 'EL SORTEO', render: function (ctx, cuerpo) {
        ctx.aviso(AVISO_SIM);
        ctx.p('Otra forma de elegir: poner las ' + N + ' comunidades en una urna y sacar ' + NA + '. Hazlo tú. Después de cada sorteo, compara a los dos grupos <b>antes</b> del programa.');
        var d = ctx.datos, zona = ctx.el('div'), tabla = ctx.el('div');
        var notas = ctx.controles('sorteo').map(function (x) { return x.texto; });
        function pintar(g) {
          zona.innerHTML = ''; tabla.innerHTML = '';
          zona.appendChild(plano(g ? mapaGrupo(g) : null, g ? 'Resultado del último sorteo: los puntos añiles y rojos quedan revueltos en todo el plano.' : 'Las 506 comunidades antes de sortear.'));
          if (g) tabla.appendChild(tablaGrupos(ctx, g, 'Paso a secundaria antes del programa, en el último sorteo'));
        }
        cuerpo.appendChild(zona);
        var r3 = ctx.el('div'), nom = ctx.el('div');
        ctx.boton('SORTEAR ' + NA + ' DE ' + N, function () {
          var g = sortear(N, NA, Math.random), a = r1(media(g.a)), b = r1(media(g.b));
          d.ultimo = { a: a, b: b, sorteo: g.a }; ctx.guardar();
          var tx = 'Sorteo ' + (notas.length + 1) + ': entran primero ' + ctx.fmt(a, 1) + ', esperan ' + ctx.fmt(b, 1) + '; diferencia de ' + ctx.fmt(Math.abs(r1(b - a)), 1) + ' puntos.';
          notas.push(tx); ctx.registrar('sorteo', { primero: a, esperan: b, texto: tx }); lib.anotar(tx);
          pintar(g); if (notas.length >= 3) retar();
        }, 'sec');
        cuerpo.appendChild(tabla);
        var lib = ctx.libreta(notas, cuerpo, 'Todavía no sorteas.');
        pintar(d.ultimo && d.ultimo.sorteo ? (function () { var a = d.ultimo.sorteo, m = {}; a.forEach(function (i) { m[i] = 1; }); return { a: a, b: TODAS.filter(function (i) { return !m[i]; }) }; })() : null);
        cuerpo.appendChild(r3); cuerpo.appendChild(nom);
        function retar() {
          if (r3.childNodes.length) return;
          ctx.reto({ id: 'reto_que_deja_el_sorteo', titulo: '★ RETO 3', dificultad: 1, tipo: 'opcion', dentro: r3,
            pregunta: 'Mira tu libreta. ¿Qué pasa con la diferencia entre los dos grupos antes del programa cuando sorteas?',
            opciones: ['Es chica: casi siempre menos de 2 puntos, y cambia en cada sorteo', 'Es cero: en cada sorteo el azar reparte todo exactamente igual',
              'Es grande: tanto como la de las más marginadas, pero al revés', 'Es impredecible: a veces enorme, a veces chica, sin ningún patrón'],
            pista: 'Compara las diferencias de tu libreta con la de las más marginadas primero.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Lo que acabas de hacer se llama <b>asignación aleatoria</b>: el azar, y no una persona, decide qué comunidades entran primero. Como nadie elige, ningún rasgo de las comunidades (pobreza, caminos, ganas de entrar) puede separar a los grupos: las diferencias que quedan son chicas y vienen del puro azar.',
            'Comparar a los dos grupos antes del programa, como hiciste en cada sorteo, se llama <b>prueba de balance</b>. Es lo primero que se revisa: si los grupos ya eran distintos el primer día, la comparación de después no dice qué hizo el programa.',
            'Y como el programa no podía llegar a todas a la vez, sortear el orden no le quita nada a nadie: las que esperan reciben el programa después y, mientras esperan, son la comparación justa. A esto se le llama <b>entrada escalonada</b>. Un experimento así es un ensayo aleatorizado, como el de las hormonas de la clase 7, pero con comunidades enteras.'], null, nom);
          ctx.listo();
        }
        if (notas.length >= 3 || hecho(ctx, 'reto_que_deja_el_sorteo')) retar();
        if (hecho(ctx, 'reto_que_deja_el_sorteo')) nombrar();
        else ctx.p('Sortea al menos tres veces para abrir el reto.', 'nota');
      } },

      /* 5 · el encargo y el informe del asistente: compara contra el promedio general (error plantado) */
      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.aviso(AVISO_SIM);
        ctx.p('En la junta hay dos propuestas sobre la mesa: sortear, o que entren primero las más marginadas. Le pides al asistente que revise si cada una deja dos grupos comparables. Primero escribe el encargo: lo que no pidas, no lo va a cuidar.');
        var d = ctx.datos;
        ctx.campo({ id: 'quiero', etiqueta: 'Qué quiero (qué comparo y qué número espero)', renglones: 2, max: 400 });
        ctx.campo({ id: 'con', etiqueta: 'Con qué datos', renglones: 2, max: 400 });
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
          var ult = (ctx.S.datos.sorteo || {}).ultimo, ref = r1(media(TODAS));
          var sa = ult ? ult.a : r1(media(sortear(N, NA, semilla(1997)).a));
          var ma = r1(media(MARG_A)), mb = r1(media(MARG_B));
          var aviso = ctx.el('p'); aviso.innerHTML = 'Esto entregó el asistente. <b>Puede tener un error.</b> Revísalo antes de usarlo.'; informe.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.tabla(['PROPUESTA', 'ENTRAN PRIMERO', 'REFERENCIA', 'DIFERENCIA'], [
            ['Sorteo (' + (ult ? 'tu último' : 'uno de prueba') + ')', ctx.fmt(sa, 1), ctx.fmt(ref, 1), ctx.fmt(Math.abs(r1(ref - sa)), 1)],
            ['Las ' + NA + ' más marginadas', ctx.fmt(ma, 1), ctx.fmt(ref, 1), ctx.fmt(r1(ref - ma), 1)]], { caja: 'Tabla del informe del asistente' }));
          pz.appendChild(ctx.el('p', 'nota', 'Paso a secundaria antes del programa, de cada 100. Referencia: el promedio general de la lista.'));
          pz.appendChild(ctx.el('p', null, '«Conclusión: las dos propuestas dejan grupos parecidos; con las más marginadas, la diferencia es de apenas ' + ctx.fmt(r1(ref - ma), 1) + ' puntos. Recomendación: que entren primero las más marginadas, que es más justo, y evaluar después comparando a los dos grupos.»'));
          informe.appendChild(pz);
          informe.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); informe.appendChild(acc);
          var lib = ctx.libreta(notas, informe);
          function anotar(a, t) { if (notas.indexOf(t) < 0) { notas.push(t); ctx.registrar('comprobacion', { accion: a, texto: t }); } lib.anotar(t); }
          ctx.boton('CONTAR LAS COMUNIDADES', function () { anotar('contar', 'La referencia sale de las ' + N + ' comunidades de la lista: ' + NA + ' que entran primero y ' + (N - NA) + ' que esperan.'); }, 'sec', acc);
          ctx.boton('COMPARAR CON TU RETO 1', function () { anotar('reto1', 'En el reto 1 comparaste las ' + NA + ' más marginadas contra las ' + (N - NA) + ' que esperan: ' + ctx.fmt(ma, 1) + ' contra ' + ctx.fmt(mb, 1) + '. El informe usa ' + ctx.fmt(ref, 1) + ' como referencia.'); }, 'sec', acc);
          ctx.boton('PROBAR CON UN CASO INVENTADO', function () { var m = (NA * 50 + (N - NA) * 70) / N; anotar('prueba', 'Caso inventado: si las ' + NA + ' tuvieran 50 y las ' + (N - NA) + ' tuvieran 70, el promedio general sería ' + ctx.fmt(r1(m), 1) + ' y la diferencia de las ' + NA + ' contra él, de ' + ctx.fmt(r1(m - 50), 1) + ' puntos.'); }, 'sec', acc);
          ctx.boton('LEER LA RECOMENDACION', function () { anotar('alcance', 'La recomendación elige el orden de entrada con esta comparación: si la comparación está mal hecha, la recomendación hereda el error.'); }, 'sec', acc);
          ctx.reto({ id: 'reto_error_referencia', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: informe,
            pregunta: 'Compara el informe con tu reto 1. ¿Dónde está el error del asistente?',
            opciones: ['Compara a las elegidas contra las 506, que las incluyen: la brecha se encoge',
              'Compara antes del programa: así todavía no se puede ver ninguna diferencia',
              'Usa el paso a secundaria: el programa también cubre la salud de las familias',
              'No tiene ningún error: las cuentas y la recomendación están bien hechas',
              'Ninguno: si trae tabla, recomendación y sello de borrador, ya está revisado'],
            pista: 'Usa el caso inventado: ¿de cuánto debería salir la diferencia entre 50 y 70?',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); abrir(); }
        if (hecho(ctx, 'reto_error_referencia')) ctx.listo();
      } },

      /* 6 · las escuelas: los datos reales de la evaluación */
      { id: 'escuelas', titulo: 'EN LAS ESCUELAS', render: function (ctx, cuerpo) {
        ctx.aviso('<b>Datos reales.</b> Desde aquí, nada es simulado: son cifras publicadas de la evaluación de Progresa (Schultz, 2001, tabla 3), con ' + CI.schultz_comunidades + ' de las ' + CI.comunidades + ' comunidades (' + CI.schultz_primero + ' que entraron primero y ' + CI.schultz_despues + ' que esperaron). Cómo se eligió a las que entraron primero, lo sabrás en la revelación.');
        ctx.p('Niños de familias pobres que ya habían terminado sexto. Cada cifra es una <b>diferencia</b>: de cada 100, cuántos más seguían inscritos en las comunidades que entraron primero que en las que esperaron.');
        cuerpo.appendChild(ctx.tabla(['NIÑOS QUE TERMINARON SEXTO', 'ANTES (OCT 1997 Y MAR 1998)', 'DESPUES (OCT 1998 A NOV 1999)'], [
          ['Todos', conSigno(ctx, CI.dif_antes_todos), conSigno(ctx, CI.dif_despues_todos)],
          ['Niñas', conSigno(ctx, CI.dif_antes_ninas), conSigno(ctx, CI.dif_despues_ninas)],
          ['Niños', conSigno(ctx, CI.dif_antes_ninos), conSigno(ctx, CI.dif_despues_ninos)]], { caja: 'Diferencia en puntos entre las comunidades que entraron primero y las que esperaron' }));
        ctx.barras({ categorias: ['Antes del programa', 'Con el programa'], decimales: 1,
          series: [{ nombre: 'Todos', color: 'var(--tq-anil)', valores: [CI.dif_antes_todos, CI.dif_despues_todos] }],
          pie: 'Diferencia en puntos (todos los niños). La escala empieza en cero.' });
        ctx.desplegable('¿Qué es un punto porcentual?', ['Punto porcentual: la diferencia entre dos porcentajes. Si un grupo tiene 60 de cada 100 inscritos y otro 70, la diferencia es de 10 puntos porcentuales (no de 10 %).']);
        ctx.calculadora();
        var r5 = ctx.el('div'), tarjeta = ctx.el('div');
        ctx.reto({ id: 'reto_diferencia_neta', titulo: '★★ RETO 5', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (puntos)',
          pregunta: 'Antes del programa, los dos grupos ya diferían un poco. ¿Cuántos puntos quedan si a la diferencia de después le quitas la de antes? Usa la fila de todos los niños y escribe el resultado con un decimal.',
          pista: 'La cifra de después menos la cifra de antes, en la fila «Todos».',
          alResponder: function () { promedio(); }, alSaltar: function () { promedio(); } });
        cuerpo.appendChild(r5); cuerpo.appendChild(tarjeta);
        function promedio() {
          if (tarjeta.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'UN NUMERO PARA UN GRUPO'));
          var p = ctx.el('p'); p.innerHTML = 'El número que calculaste es un <b>efecto promedio</b>: dice cuántos niños más de cada 100 seguían en la escuela en el grupo con programa, no qué le pasó a cada niño. Detrás del promedio hay diferencias: mira las niñas y los niños.';
          t.appendChild(p);
          t.appendChild(ctx.el('p', null, 'La diferencia de antes es la prueba de balance de la evaluación real. ¿Es chica comparada con la de después? Guárdalo para tu firma.'));
          tarjeta.appendChild(t); ctx.listo();
        }
        if (hecho(ctx, 'reto_diferencia_neta')) promedio();
      } },

      /* 7 · cuántas comunidades: laboratorio de tamaño de muestra, con verificación */
      { id: 'muestra', titulo: 'CUANTAS COMUNIDADES', render: function (ctx, cuerpo) {
        ctx.aviso(AVISO_SIM);
        ctx.p('¿Hacían falta tantas comunidades? Imagina que la evaluación hubiera usado solo unas cuantas de la lista. Elige cuántas, sortéalas mil veces <b>sin ningún programa</b> y cuenta cuántas veces el puro azar deja entre los grupos 9 puntos o más de diferencia: del tamaño de lo que viste en las escuelas.');
        var d = ctx.datos; d.n = d.n || 10;
        var TAM = [[10, 6], [30, 18], [100, 60], [N, NA]];
        ctx.h3('CUANTAS COMUNIDADES');
        var perilla = ctx.opciones({ lista: TAM.map(function (t) { return [String(t[0]), t[0] + ' (' + t[1] + ' y ' + (t[0] - t[1]) + ')']; }), clave: 'nsel', clase: 'zonas', etiqueta: 'Cuántas comunidades',
          alCambiar: function (x) { if (x[0]) { d.n = +x[0]; ctx.guardar(); pintar(null); } else perilla.poner([String(d.n)]); } });
        if (!d.nsel) perilla.poner([String(d.n)]);
        var zona = ctx.el('div'), marc = ctx.el('dl', 'marcador'), frase = ctx.el('p', 'frase'); frase.setAttribute('role', 'status');
        var notas = ctx.controles('muestra').map(function (x) { return x.texto; });
        ctx.boton('SORTEAR MIL VECES', function () {
          var t = TAM.filter(function (x) { return x[0] === d.n; })[0], difs = [], n9 = 0;
          for (var k = 0; k < 1000; k++) { var g = sortear(t[0], t[1], Math.random), v = media(g.a) - media(g.b); difs.push(v); if (Math.abs(v) >= 9) n9++; }
          pintar(difs, n9);
          var tx = 'Con ' + t[0] + ' comunidades: ' + n9 + ' de 1,000 sorteos dejaron 9 puntos o más solo por azar.';
          if (notas.indexOf(tx) < 0) { notas.push(tx); ctx.registrar('muestra', { n: t[0], veces: n9, texto: tx }); lib.anotar(tx); }
        }, 'sec');
        cuerpo.appendChild(zona); cuerpo.appendChild(marc); cuerpo.appendChild(frase);
        var lib = ctx.libreta(notas, cuerpo, 'Todavía no sorteas.');
        function pintar(difs, n9) {
          zona.innerHTML = ''; marc.innerHTML = ''; frase.textContent = '';
          var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
          svg.setAttribute('viewBox', '0 0 320 170'); svg.setAttribute('role', 'img');
          svg.setAttribute('aria-label', difs ? 'Cuántos de los mil sorteos dejaron cada diferencia, de −20 a +20 puntos, con dos líneas en −9 y +9.' : 'Gráfica vacía: todavía no sorteas.');
          svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
          var X = function (v) { return Math.round(160 + v * 7); }, s = '<rect width="320" height="170" fill="var(--tq-papel)"/>';
          s += '<line x1="20" x2="300" y1="140" y2="140" stroke="var(--tq-comal-texto)" stroke-width="1"/>';
          [-20, -10, 0, 10, 20].forEach(function (v) { s += '<text x="' + X(v) + '" y="156" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + (v > 0 ? '+' : '') + v + '</text>'; });
          [-9, 9].forEach(function (v) { s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="18" y2="140" stroke="var(--tq-salsa)" stroke-width="2" stroke-dasharray="4 3"/>'; });
          s += '<text x="8" y="14" font-size="11" fill="var(--tq-comal-texto)">Sorteos por cada diferencia (puntos)</text>';
          if (difs) {
            var bins = {}, max = 1;
            difs.forEach(function (v) { var b = Math.max(-20, Math.min(20, Math.round(v))); bins[b] = (bins[b] || 0) + 1; max = Math.max(max, bins[b]); });
            Object.keys(bins).forEach(function (b) { var h = Math.max(1, Math.round(118 * bins[b] / max)); s += '<rect x="' + (X(+b) - 3) + '" y="' + (140 - h) + '" width="6" height="' + h + '" fill="' + (Math.abs(+b) >= 9 ? 'var(--tq-salsa)' : 'var(--tq-anil)') + '"/>'; });
            marc.innerHTML = '<div><dt>9 PUNTOS O MAS SOLO POR AZAR</dt><dd>' + n9 + ' de 1,000</dd></div>';
            frase.textContent = 'Con ' + d.n + ' comunidades, el azar solo produjo ' + n9 + ' veces de cada mil una diferencia tan grande como la de las escuelas.';
          }
          svg.innerHTML = s; zona.appendChild(svg);
        }
        pintar(null);
        ctx.calculadora();
        var r6 = ctx.el('div'), nom = ctx.el('div'), verif = ctx.el('div'); verif.style.display = 'grid'; verif.style.gap = '14px';
        ctx.reto({ id: 'reto_cuantas_comunidades', titulo: '★★★ RETO 6', dificultad: 3, tipo: 'opcion',
          pregunta: 'Prueba los cuatro tamaños. ¿Cuál es el número más chico de comunidades con el que el azar, solo, casi nunca (menos de 1 de cada 100 sorteos) deja 9 puntos o más de diferencia?',
          opciones: ['Con 10 comunidades: seis entran primero y cuatro esperan', 'Con 30 comunidades: dieciocho entran primero y doce esperan',
            'Con 100 comunidades: sesenta entran primero y cuarenta esperan', 'Con 506 comunidades: las mismas que usó la evaluación real'],
          pista: 'Menos de 1 de cada 100 son menos de 10 de cada 1,000. Revisa tu libreta tamaño por tamaño.',
          alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        cuerpo.appendChild(r6); cuerpo.appendChild(nom); cuerpo.appendChild(verif);
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Lo que mediste se llama <b>tamaño de muestra</b>: cuántas unidades hacen falta para que el azar no pueda fabricar, por sí solo, una diferencia del tamaño de la que buscas. Aquí la unidad que se sortea es la comunidad, no el niño: aunque haya miles de niños, si sorteas diez comunidades tienes diez fichas, no miles.',
            'La probabilidad de distinguir un efecto real del ruido del azar se llama <b>poder</b>. Con pocas comunidades, un programa que sí funciona puede no notarse, y uno que no hace nada puede parecer un éxito.'], null, nom);
          ctx.verificacion({ texto: 'Escribe dos comprobaciones de tus cuentas o del informe: qué revisaste y qué encontraste. Que no salgan de la misma resta.', dentro: verif });
        }
        if (hecho(ctx, 'reto_cuantas_comunidades')) nombrar();
      } },

      /* 8 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('Año 2000. Un gobierno nuevo revisa el programa y te pide una recomendación sobre la escuela: una frase y un número. Lo que pasó de verdad con esta evaluación viene después de que firmes.');
        var OPC = ['Seguir: frente a las que esperaron, más niños siguieron estudiando',
          'Cerrar: unos cuantos puntos de diferencia pueden ser puro azar',
          'No concluir: si unas esperaron, la prueba no fue pareja para todas',
          'Llevarlo a todo el mundo: ya se probó que funciona en cualquier lugar'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Tu recomendación' });
        ctx.campo({ id: 'frase', etiqueta: 'Qué número le enseñas al gobierno y qué dice, en una frase', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'contra', etiqueta: '¿Contra qué comparaste, y cómo sabes que la comparación es justa?', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una recomendación y escribe tu frase. Nadie firma por ti.'; return; }
          var texto = 'Le recomiendo al gobierno: ' + o + '. Mi número, en una frase: ' + d.frase.trim().replace(/\.+$/, '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. Contra qué comparé: ' + (d.contra || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', 'Con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      /* 9 · la revelación */
      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.verificado('PROGRESA · VERIFICADO', [
          ['COMO SE ELIGIO', 'Las ' + CI.comunidades + ' comunidades de la evaluación se repartieron al azar: cada una tuvo ' + CI.prob_primero_pct + ' % de probabilidad de entrar primero y ' + (100 - CI.prob_primero_pct) + ' % de esperar. Así salieron las ' + CI.comunidades_primero + ' y las ' + CI.comunidades_despues + '. Se sorteó por comunidad, no por familia, porque la escuela y la clínica son de la comunidad.'],
          ['EL BALANCE', 'Con los datos de 1997, Jere Behrman y Petra Todd revisaron si los grupos quedaron parecidos. Comparando comunidades, en general no encontraron diferencias. Comparando hogares, sí aparecieron algunas diferencias estadísticamente significativas, que atribuyeron en buena parte a que con tantos hogares hasta una diferencia chica sale significativa. En la escuela, la diferencia de antes que publicó Schultz (' + ctx.fmt(CI.dif_antes_todos, 1) + ' puntos) no se distinguía de cero.'],
          ['LO QUE MIDIERON', 'El Instituto Internacional de Investigación sobre Políticas Alimentarias (IFPRI) evaluó el programa entre 1998 y 2000. T. Paul Schultz encontró que el paso a secundaria subió más en las niñas que en los niños, y estimó que el programa sumaba unos ' + ctx.fmt(CI.anios_escolaridad, 2) + ' años de escolaridad acumulada por niño. Las comunidades que esperaron recibieron el programa cerca de año y medio después.'],
          ['LA PRESION', 'No fue fácil sostener el diseño: hubo presión política para meter al programa a las comunidades que esperaban y para quitar las condiciones. Santiago Levy, subsecretario de Hacienda, y José Gómez de León, primer coordinador del programa, son vistos como piezas clave de su diseño y su arranque.'],
          ['LO QUE PASO DESPUES', 'A fines de 1999 Progresa llegaba a unos ' + ctx.fmt(CI.familias_1999, 1) + ' millones de familias, una de cada nueve de México. Con el cambio de gobierno no se cerró: cambió de nombre a Oportunidades y, años después, a Prospera; llegó a ' + CI.familias_maximo + ' millones de familias y dejó de operar en ' + CI.fin_programa + '. El economista Alan Krueger escribió en 2002 que la evaluación dio argumentos poderosos a quienes pedían que siguiera. Programas parecidos se extendieron a más de ' + CI.paises_tct + ' países.'],
          ['LO QUE NO SE SABE', 'Si los resultados valen igual en la ciudad o en otro país; cuánto duran en la vida adulta (los estudios de largo plazo perdieron a muchos de los niños que seguían); y la parte del efecto que se escapa de un promedio.'],
          ['MITOS', 'Progresa acabó con la pobreza rural (midió escuela, salud y consumo, no el fin de la pobreza) · Las comunidades que esperaron se quedaron sin programa (entraron cerca de año y medio después) · Sortear fue negarle la ayuda a los más pobres (todas eran elegibles y el programa no podía llegar a todas a la vez) · Un sorteo deja grupos idénticos (los deja parecidos, con diferencias chicas del azar que hay que revisar)']]);
        var m = /^Le recomiendo al gobierno: (.+?)\. Mi número/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'La pregunta de la escuela solo tenía respuesta porque alguien había decidido bien, en 1997, contra qué se iba a comparar. Elegir a mano a las que entraban primero habría dejado un grupo de comparación distinto desde el primer día. El sorteo hizo justo el orden y dejó la comparación lista antes de saber el resultado.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 10 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Números inventados para practicar. Don Juan estrena una salsa y al principio no le alcanza para todos los días. En un mes de 20 días hábiles, sortea 10 días con la salsa nueva y 10 con la de siempre. El mes anterior, esos dos grupos de días vendían casi lo mismo: revisó el balance. Tacos vendidos al día, en promedio:');
        cuerpo.appendChild(ctx.tabla(['DIAS', 'CUANTOS', 'TACOS AL DIA'], [['Con salsa nueva (sorteados)', '10', '412'], ['Con la salsa de siempre', '10', '395']], { caja: 'Tacos al día en los días sorteados (números inventados)' }));
        ctx.reto({ id: 'reto_taqueria_salsa', titulo: '★ RETO 7', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (tacos al día)',
          pregunta: '¿Cuántos tacos al día suma, en promedio, la salsa nueva?',
          pista: 'Con días sorteados y parecidos antes, basta comparar los dos promedios.', alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '5.7', pregunta: 'Piensa en algo que en tu trabajo o en tu vida se estrena por partes: un curso, un horario, una herramienta, un cambio de precio. <b>¿Contra qué lo compararías?</b> ¿Podrías sortear quién va primero, y qué revisarías antes de empezar para saber que los grupos quedaron parecidos?',
          etiqueta: 'Mi decisión: qué estreno, quién va primero y contra qué lo comparo',
          frase: '¿Contra qué lo comparo? Si no puedes llegar a todos a la vez, sortea quién va primero, revisa que los grupos queden parecidos y deja que los que esperan sean tu comparación.',
          siguiente: ['../5-8/', 'Scared Straight, el caso del costo del error de esta clase'] });
        ctx.desplegable('Glosario', ['Asignación aleatoria: el azar, y no una persona, decide quién recibe el programa primero.',
          'Prueba de balance: comparar a los grupos antes del programa para ver si el sorteo los dejó parecidos.',
          'Entrada escalonada: el programa llega por turnos; los que esperan son, mientras tanto, el grupo de comparación.',
          'Grupo de control: el grupo que vive lo mismo sin el programa; aquí, las comunidades que esperaron.',
          'Efecto promedio: cuánto cambia un resultado en un grupo, en promedio; no lo que le pasa a cada persona.',
          'Tamaño de muestra: cuántas unidades sorteadas hacen falta para que el azar no fabrique la diferencia que buscas.',
          'Poder: la probabilidad de notar un efecto que sí existe.',
          'Punto porcentual: la diferencia entre dos porcentajes (de 60 a 70 son 10 puntos).',
          'Paso a secundaria: de cada 100 niños que terminaron sexto, cuántos siguen inscritos al año siguiente.']);
        ctx.desplegable('Fuentes', [
          ['https://ageconsearch.umn.edu/record/37891/files/rr139.pdf', 'Skoufias, E. (2005). PROGRESA and its impacts on the welfare of rural households in Mexico. IFPRI Research Report 139: el programa, las 506 comunidades, los siete estados, el reparto y la cobertura de 1999.'],
          ['https://cgspace.cgiar.org/server/api/core/bitstreams/40d1913a-87e7-40a0-b4c7-55d8538ada72/content', 'Behrman, J. R. y Todd, P. E. Aleatoriedad en las muestras experimentales del Programa de Educación, Salud y Alimentación (Progresa). IFPRI: cómo se repartieron las comunidades y la revisión del balance.'],
          ['https://ageconsearch.umn.edu/record/16406/files/fc020127.pdf', 'Coady, D. y Parker, S. (2002). IFPRI FCND Discussion Paper 127: la muestra de 506 comunidades y el reparto.'],
          ['https://www.econ.yale.edu/growth_pdf/cdp834.pdf', 'Schultz, T. P. (2001). School Subsidies for the Poor: Evaluating the Mexican Progresa Poverty Program. Yale Economic Growth Center Discussion Paper 834: tablas 2, 3 y 7.'],
          ['https://ideas.repec.org/a/eee/deveco/v74y2004i1p199-250.html', 'Schultz, T. P. (2004). Journal of Development Economics 74(1): 199-250 (versión publicada).'],
          ['https://www.povertyactionlab.org/es/evaluation/invirtiendo-en-transferencias-monetarias-para-mejorar-la-calidad-de-vida-en-el-largo', 'J-PAL: las comunidades que esperaron recibieron el programa 18 meses después.'],
          ['https://ageconsearch.umn.edu/record/56130/files/ia27.pdf', 'Behrman, J. R. (2007). IFPRI Impact Assessment Discussion Paper 27: quiénes lo diseñaron, la presión política y la cita de Alan Krueger (2002).'],
          ['https://www.nber.org/system/files/working_papers/w24303/w24303.pdf', 'Parker, S. W. y Vogl, T. (2018). NBER Working Paper 24303: Oportunidades, Prospera, la cobertura máxima, el fin del programa en 2019 y los más de 60 países.'],
          ['https://reshare.ukdataservice.ac.uk/852305/', 'UK Data Service ReShare, colección 852305: el cuestionario de la encuesta a los hogares de 1997 (CC BY 4.0).'],
          ['https://github.com/jcval94/mvp-ds-course/tree/main/casos/data/progresa-evaluacion', 'Las cifras reales y las comunidades simuladas de este caso, con su procedencia.']
        ]);
      } }
    ]
  };
})();
