/* Caso 5.9 · ¿Qué carta mandarías? (las cartas del fisco británico, 2011) — se resuelve en la página
   (docs/casos-pagina/5-9-hmrc-cartas-2011.md). ID PROVISIONAL: es el caso S09 del temario, caso principal de la clase 10,
   formato completo (~45 min). Hábito: ¿alcanza con algo simple? DATOS (datos.js = casos/data/hmrc-cartas-2011): cartas
   por versión, edad, sexo y deuda son publicados (tabla 1 de Hallsworth, List, Metcalfe y Vlaev, 2017); los pagadores por
   carta son una RECONSTRUCCIÓN a partir de la tasa de la carta de siempre y de los efectos publicados, y la página lo avisa
   donde aparecen. Las tasas y las diferencias las saca el alumno. El sorteo de «la misma carta dos veces» es una simulación
   del navegador y también se avisa. El informe del asistente se arma al vuelo con esas cifras y trae un error plantado.
   Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «La misma carta dos veces», después del
   reto 2. Sin víctimas: el reto del informe lleva una opción con humor de oficina. */
(function () {
  'use strict';
  var D = window.DatosCartas, G = D.grupos, CI = D.cifras;
  var CTRL = G[0], CARTAS = G.slice(1);
  var porLetra = function (l) { return G.filter(function (x) { return x.letra === l; })[0]; };
  var tasa = function (x) { return 100 * x.pagaron / x.cartas; };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var dif = function (x) { return r1(tasa(x)) - r1(tasa(CTRL)); };
  var total = G.reduce(function (s, x) { return s + x.cartas; }, 0);
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var conSigno = function (ctx, v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + ctx.fmt(Math.abs(v), 1); };
  var NOMBRE = { '': 'La de siempre', A: 'Carta A', B: 'Carta B', C: 'Carta C', D: 'Carta D', E: 'Carta E' };
  var ES = {
    A: '«Nueve de cada diez personas pagan su impuesto a tiempo.»',
    B: '«Nueve de cada diez personas en el Reino Unido pagan su impuesto a tiempo.»',
    C: '«Nueve de cada diez personas en el Reino Unido pagan su impuesto a tiempo. Usted está, por ahora, en la muy pequeña minoría de personas que todavía no nos han pagado.»',
    D: '«Pagar impuestos significa que todos ganamos servicios públicos vitales, como el NHS, las carreteras y las escuelas.»',
    E: '«No pagar impuestos significa que todos perdemos servicios públicos vitales, como el NHS, las carreteras y las escuelas.»'
  };

  /* Barras horizontales en SVG con una escala fija de 0 a 50 % (la escala no cambia cuando aparece una tasa). */
  function barrasTasa(ctx, filas, alt) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), h = 22 * filas.length + 30;
    svg.setAttribute('viewBox', '0 0 320 ' + h); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', alt);
    svg.style.width = '100%'; svg.style.maxWidth = '460px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    var x0 = 92, ancho = 200, s = '<rect width="320" height="' + h + '" fill="var(--tq-papel)"/>';
    for (var v = 0; v <= 50; v += 10) {
      var xv = x0 + ancho * v / 50;
      s += '<line x1="' + xv + '" x2="' + xv + '" y1="6" y2="' + (h - 22) + '" stroke="var(--tq-papel-sombra)" stroke-width="1"/>' +
        '<text x="' + xv + '" y="' + (h - 8) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + v + '</text>';
    }
    filas.forEach(function (f, i) {
      var y = 10 + i * 22;
      s += '<text x="8" y="' + (y + 11) + '" font-size="11" fill="var(--tq-comal-texto)">' + f.nombre + '</text>';
      if (f.valor == null) { s += '<text x="' + (x0 + 4) + '" y="' + (y + 11) + '" font-size="11" fill="var(--tq-comal-texto)">sin dividir</text>'; return; }
      var w = Math.round(ancho * f.valor / 50);
      s += '<rect x="' + x0 + '" y="' + y + '" width="' + w + '" height="14" fill="' + (f.letra ? 'var(--tq-anil)' : 'var(--tq-anil-gris)') + '"/>' +
        '<text x="' + (x0 + w + 4) + '" y="' + (y + 11) + '" font-size="11" fill="var(--tq-comal-texto)">' + ctx.fmt(f.valor, 1) + ' %</text>';
    });
    svg.innerHTML = s; return svg;
  }

  /* Sorteo de «la misma carta dos veces»: generador con semilla, para que cada sorteo se pueda repetir. */
  function semilla(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sortear(n, p, k) {
    var azar = semilla(9001 + k * 7919 + n), a = 0, b = 0, i;
    for (i = 0; i < n; i++) if (azar() < p) a++;
    for (i = 0; i < n; i++) if (azar() < p) b++;
    return 100 * (a - b) / n;
  }
  function puntos(ctx, difs, tam, marcas) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    var lim = tam >= 10000 ? 5 : tam >= 1000 ? 10 : 25, paso = tam >= 10000 ? 0.25 : tam >= 1000 ? 0.5 : 1.25;
    var x0 = 20, x1 = 300, base = 150, X = function (v) { return Math.round(x0 + (x1 - x0) * (Math.max(-lim, Math.min(lim, v)) + lim) / (2 * lim)); };
    svg.setAttribute('viewBox', '0 0 320 190'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', difs.length ? 'Cada punto es un sorteo: la diferencia entre dos montones de ' + ctx.fmt(tam) + ' personas con la misma carta. ' + difs.length + ' sorteos.' : 'Todavía no hay sorteos.');
    svg.style.width = '100%'; svg.style.maxWidth = '460px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    var s = '<rect width="320" height="190" fill="var(--tq-papel)"/><line x1="' + x0 + '" x2="' + x1 + '" y1="' + base + '" y2="' + base + '" stroke="var(--tq-comal-texto)" stroke-width="1"/>';
    var marcasEje = [-lim, -lim / 2, 0, lim / 2, lim];
    marcasEje.forEach(function (v) {
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + base + '" y2="' + (base + 4) + '" stroke="var(--tq-comal-texto)"/>' +
        '<text x="' + X(v) + '" y="' + (base + 16) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + (v > 0 ? '+' : v < 0 ? '−' : '') + ctx.fmt(Math.abs(v), v % 1 ? 1 : 0) + '</text>';
    });
    s += '<text x="160" y="184" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">Diferencia entre los dos montones (puntos)</text>';
    var pilas = {};
    difs.forEach(function (v) {
      var bin = Math.round(Math.max(-lim, Math.min(lim, v)) / paso), n = pilas[bin] = (pilas[bin] || 0) + 1;
      var y = base - 3 - (n - 1) * 3; if (y < 8) return;
      s += '<rect x="' + (X(bin * paso) - 1) + '" y="' + (y - 2) + '" width="3" height="3" fill="var(--tq-anil-gris)"/>';
    });
    (marcas || []).forEach(function (m, i) {
      var xm = X(m.v);
      s += '<line x1="' + xm + '" x2="' + xm + '" y1="' + (14 + i * 12) + '" y2="' + base + '" stroke="var(--tq-salsa)" stroke-width="1" stroke-dasharray="3 2"/>' +
        '<text x="' + (xm + (xm > 250 ? -3 : 3)) + '" y="' + (22 + i * 12) + '" font-size="11" text-anchor="' + (xm > 250 ? 'end' : 'start') + '" fill="var(--tq-salsa)">' + m.t + '</text>';
    });
    svg.innerHTML = s; return svg;
  }

  window.CASO_PAGINA = {
    id: '5.9', version: 'pagina-1.0', titulo: '¿QUE CARTA MANDARIAS?', intro: './', minutos: 45,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Septiembre de 2011, Londres. Trabajas en el área de cobranza del fisco británico. Tu jefa tiene que decidir qué carta de aviso se manda en agosto del año que viene y te pide una recomendación. <i>Tu papel es inventado; los datos, no.</i>');
        ctx.expediente([['LAS SEIS CARTAS', 'La carta de aviso de siempre y cinco versiones que solo le agregan una frase, después de la primera oración. Abierta.'],
          ['LOS PAGOS', 'Cuántas cartas salió de cada versión y cuántas personas pagaron en los 23 días siguientes. Cerrada.'],
          ['EL INFORME DEL ASISTENTE', 'Un análisis con recomendación incluida. Todavía no lo abres.', true]]);
        ctx.desplegable('¿Quiénes recibieron la carta?', ['Personas de Inglaterra, Gales e Irlanda del Norte que ya habían declarado sus ingresos por su cuenta (el sistema que allá se llama Self Assessment), pero que al 31 de julio de 2011 no habían pagado lo que les tocaba.',
          'NHS: el sistema público de salud del Reino Unido. Aparece en dos de las frases.']);
        ctx.aviso('<b>Datos de un estudio publicado.</b> Las cartas, cuántas salieron de cada versión y quién las recibió vienen de un artículo de 2017 (sus autores van en la revelación). Los registros de cada contribuyente son confidenciales: aquí trabajas con las cifras que se publicaron. Las fuentes están al final del caso.');
      } },

      /* 2 · la apuesta, antes de ver un solo pago */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        ctx.p('La carta de siempre dice cuánto debes y cómo pagar. Cada versión nueva le agrega <b>una sola frase</b>. Esta es la traducción; en la revelación verás las frases originales, en inglés.');
        cuerpo.appendChild(ctx.tabla(['CARTA', 'LA FRASE QUE SE AGREGA'], CARTAS.map(function (x) { return [x.letra, ES[x.letra]]; }), { caja: 'Las cinco frases de prueba' }));
        ctx.p('<b>Antes de ver un solo pago: ¿cuál de las cartas crees que hizo pagar a más gente en 23 días?</b>');
        ctx.apuesta(['A · Nueve de cada diez personas pagan a tiempo', 'B · Nueve de cada diez en el Reino Unido pagan a tiempo',
          'C · Usted es de la pequeña minoría que no ha pagado', 'D · Pagando, todos ganamos hospitales, calles y escuelas',
          'E · Sin pagar, todos perdemos hospitales, calles y escuelas', 'Ninguna: la carta de siempre funciona igual o mejor']);
      } },

      /* 3 · los pagos: dividir entre las cartas enviadas */
      { id: 'pagos', titulo: 'LOS PAGOS', render: function (ctx, cuerpo) {
        ctx.p('Se abre la segunda carpeta. Cada versión salió a un montón distinto de personas, elegidas por sorteo con su número de contribuyente. Estas son las cartas enviadas y cuántas personas pagaron (o empezaron a pagar) en los 23 días siguientes.');
        ctx.aviso('<b>Una columna reconstruida.</b> Las cartas enviadas son las publicadas. El artículo no publica cuántas personas pagaron con cada carta: publica la tasa de la carta de siempre y cuánto se apartó cada versión. La columna «pagaron» se reconstruyó con esas dos cifras y se redondeó; por eso lleva «≈». Sirve para hacer las cuentas, no es un conteo oficial.');
        var d = ctx.datos; d.div = d.div || {};
        var filas = G.map(function (x) {
          var celda = ctx.el('span');
          return { x: x, celda: celda, fila: [NOMBRE[x.letra], ctx.fmt(x.cartas), '≈ ' + ctx.fmt(x.pagaron), celda] };
        });
        cuerpo.appendChild(ctx.tabla(['CARTA', 'ENVIADAS', 'PAGARON', 'TASA'], filas.map(function (f) { return f.fila; }), { caja: 'Cartas enviadas y personas que pagaron en 23 días' }));
        var graf = ctx.el('div'); cuerpo.appendChild(graf);
        var acc = ctx.el('div', 'acciones'); cuerpo.appendChild(acc);
        function pintar() {
          filas.forEach(function (f) { f.celda.textContent = d.div[f.x.grupo] ? ctx.fmt(tasa(f.x), 1) + ' %' : '?'; });
          graf.innerHTML = '';
          graf.appendChild(barrasTasa(ctx, G.map(function (x) { return { nombre: NOMBRE[x.letra], letra: x.letra, valor: d.div[x.grupo] ? r1(tasa(x)) : null }; }),
            'Porcentaje de cada montón que pagó en 23 días, en una escala de 0 a 50 por ciento.'));
        }
        G.forEach(function (x) {
          ctx.boton('DIVIDIR: ' + NOMBRE[x.letra].toUpperCase(), function () {
            if (!d.div[x.grupo]) { d.div[x.grupo] = true; ctx.guardar(); ctx.registrar('dividir', { carta: x.grupo }); }
            pintar();
          }, 'sec', acc);
        });
        ctx.p('Cada botón divide los que pagaron entre las cartas enviadas de ese montón. La escala de la gráfica va de 0 a 50 % y no cambia.', 'nota');
        pintar();
        ctx.calculadora();
        var friccion = ctx.el('div');
        ctx.reto({ id: 'reto_puntos_carta_c', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (puntos porcentuales)',
          pregunta: '¿Cuántos puntos porcentuales más pagó el montón de la carta C que el de la carta de siempre? Usa las tasas con un decimal.',
          pista: 'Divide los dos montones y resta: tasa de la carta C menos tasa de la carta de siempre. Es una resta de porcentajes, no un porcentaje nuevo.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(friccion);
        function mostrar() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, '¿GANARON TODAS?'));
          t.appendChild(ctx.el('p', null, 'Las cinco frases quedaron arriba de la carta de siempre, unas por poco y otra por más. La lectura rápida dice: «todas funcionan; manda la que más ganó y listo».'));
          t.appendChild(ctx.el('p', null, 'Pero cada montón son unas 17,000 personas distintas. Si mandaras exactamente la misma carta a dos montones sorteados, ¿saldrían idénticos? Si no, ¿cuánto se separarían solo por quién cayó en cada montón?'));
          friccion.appendChild(t); ctx.listo();
        }
        if (hecho(ctx, 'reto_puntos_carta_c')) mostrar();
      } },

      /* 4 · la misma carta dos veces: el ruido del sorteo y la herramienta, nombrada después del reto 2 */
      { id: 'azar', titulo: 'LA MISMA CARTA DOS VECES', render: function (ctx, cuerpo) {
        ctx.p('Haz el experimento que nadie mandó: reparte <b>la misma carta</b> entre dos montones sorteados y mira cuánto se separan sus tasas. Cada punto de la gráfica es un sorteo.');
        ctx.aviso('<b>Simulación.</b> Estos sorteos los hace tu navegador: cada persona paga con probabilidad de ' + ctx.fmt(CI.tasa_control_23d, 1) + ' %, la tasa de la carta de siempre. No son pagos reales; sirven para ver cuánto mueve el azar.');
        var d = ctx.datos; d.tam = d.tam || 17000; d.n = d.n || {};
        var zona = ctx.el('div'), lectura = ctx.el('p', 'nota'); lectura.setAttribute('role', 'status');
        var memo = {};
        function difs() {
          var n = d.n[d.tam] || 0, out = memo[d.tam] = memo[d.tam] || [];
          for (var k = out.length; k < n; k++) out.push(sortear(d.tam, CI.tasa_control_23d / 100, k));
          return out.slice(0, n);
        }
        ctx.h3('PERSONAS EN CADA MONTON');
        var perilla = ctx.opciones({ lista: [['17000', '17,000'], ['1000', '1,000'], ['100', '100']], clave: 'tamTxt', clase: 'zonas', etiqueta: 'Personas en cada montón',
          alCambiar: function (v) { if (!v[0]) { perilla.poner([String(d.tam)]); return; } d.tam = +v[0]; ctx.guardar(); pintar(); } });
        if (!d.tamTxt) perilla.poner([String(d.tam)]);
        var acc = ctx.el('div', 'acciones'); cuerpo.appendChild(acc); cuerpo.appendChild(zona); cuerpo.appendChild(lectura);
        var temp = null;
        function sumar(cuantos) {
          d.n[d.tam] = Math.min(200, (d.n[d.tam] || 0) + cuantos); ctx.guardar(); pintar();
          clearTimeout(temp); temp = setTimeout(function () { ctx.registrar('sorteos', { tam: d.tam, n: d.n[d.tam] }); }, 4000);
        }
        ctx.boton('1 SORTEO', function () { sumar(1); }, 'sec', acc);
        ctx.boton('100 SORTEOS', function () { sumar(100); }, 'sec', acc);
        function pintar() {
          var v = difs(), marcas = d.tam === 17000 ? CARTAS.map(function (x) { return { v: dif(x), t: x.letra }; }).sort(function (a, b) { return a.v - b.v; }) : [];
          zona.innerHTML = ''; zona.appendChild(puntos(ctx, v, d.tam, marcas));
          if (!v.length) { lectura.textContent = 'Todavía no sorteas. Empieza con un sorteo y después con cien.'; return; }
          var abs = v.map(Math.abs).sort(function (a, b) { return a - b; }), p95 = abs[Math.max(0, Math.ceil(abs.length * 0.95) - 1)];
          lectura.textContent = ctx.fmt(v.length) + ' sorteos con montones de ' + ctx.fmt(d.tam) + ' personas. La diferencia más grande: ' + ctx.fmt(abs[abs.length - 1], 1) +
            ' puntos. ' + (v.length >= 40 ? '95 de cada 100 quedaron entre −' + ctx.fmt(p95, 1) + ' y +' + ctx.fmt(p95, 1) + ' puntos.' : 'Con más sorteos se ve mejor dónde caen casi todos.') +
            (d.tam === 17000 ? ' Las líneas punteadas marcan cuánto se apartó cada carta de la de siempre.' : ' Con montones de este tamaño, la escala de la gráfica es más ancha.');
        }
        pintar();
        var nom = ctx.el('div');
        ctx.reto({ id: 'reto_azar_carta_c', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion',
          pregunta: 'Con tus sorteos de montones de 17,000 a la vista, ¿qué dices de lo que se apartó la carta C?',
          opciones: ['El azar casi nunca separa tanto dos montones iguales', 'El azar separa así a uno de cada tres pares de montones',
            'Con 17,000 personas por montón el azar no mueve la tasa', 'No se puede saber sin un modelo que explique cada pago'],
          pista: 'Haz al menos 100 sorteos con montones de 17,000 y busca dónde cae la línea de la carta C comparada con los puntos.',
          alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        cuerpo.appendChild(nom);
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Lo que hizo el fisco se llama <b>prueba A/B</b>: repartir por sorteo versiones que solo difieren en una cosa y comparar cada una contra la de siempre, que hace de <b>grupo de control</b>. Como el sorteo decide quién recibe qué, la única diferencia sistemática entre los montones es la frase.',
            'Lo que acabas de hacer, mandar la misma carta a dos montones, se llama <b>prueba A/A</b>. Mide cuánto separa el puro azar a dos grupos iguales, y también sirve para revisar que el sorteo funciona: si dos montones con lo mismo salen muy distintos, algo está mal en el reparto.',
            'Ese ruido tiene medida: el <b>error estándar</b> de la diferencia. Con unas 17,000 personas por montón es de medio punto, y el azar casi nunca pasa de un punto. Con 100 personas por montón es de unos siete puntos: por eso un grupo chico engaña con facilidad.'],
            ['../../labs/level-9/ab-testing.html', 'Laboratorio: pruebas A/B'], nom);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_azar_carta_c')) nombrar();
      } },

      /* 5 · el encargo y el informe del asistente: multiplica por todas las cartas (error plantado) */
      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Tu jefa quiere un informe listo para leer. Se lo vas a pedir al asistente, pero primero escribe el encargo: lo que no pidas, no lo va a cuidar.');
        var d = ctx.datos;
        ctx.campo({ id: 'quiero', etiqueta: 'Qué quiero (el número y la pregunta que contesta)', renglones: 2, max: 400 });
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
          var C_ = porLetra('C'), mal = Math.round(dif(C_) / 100 * total);
          var aviso = ctx.el('p'); aviso.innerHTML = 'Esto entregó el asistente. <b>Puede tener un error.</b> Revísalo antes de usarlo.'; informe.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.tabla(['CARTA', 'PAGO EN 23 DIAS', 'CONTRA LA DE SIEMPRE'], G.map(function (x) {
            return [NOMBRE[x.letra], ctx.fmt(r1(tasa(x)), 1) + ' %', x.letra ? conSigno(ctx, dif(x)) + ' puntos' : '—'];
          }), { caja: 'Tabla del informe del asistente' }));
          pz.appendChild(ctx.el('p', null, '«Resultado: las cinco frases ganan y la C es la mejor. En el experimento, la frase C ya hizo pagar a ' + ctx.fmt(mal) + ' personas más que la carta de siempre en 23 días.»'));
          pz.appendChild(ctx.el('p', null, '«Cuidado: los montones pueden ser distintos en edad, sexo o deuda. Antes de decidir, recomiendo entrenar un modelo con esas variables que ajuste las tasas y elija la mejor carta para cada persona.»'));
          informe.appendChild(pz);
          informe.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); informe.appendChild(acc);
          var lib = ctx.libreta(notas, informe);
          function anotar(a, t) { if (notas.indexOf(t) < 0) { notas.push(t); ctx.registrar('comprobacion', { accion: a, texto: t }); } lib.anotar(t); }
          ctx.boton('CONTAR LAS CARTAS DE CADA MONTON', function () {
            anotar('conteos', 'Cartas por montón: ' + G.map(function (x) { return NOMBRE[x.letra].toLowerCase() + ' ' + ctx.fmt(x.cartas); }).join(' · ') + '. En total, ' + ctx.fmt(total) + '.');
          }, 'sec', acc);
          ctx.boton('COMPARAR CON TUS TASAS', function () { anotar('tasas', 'Las tasas y las diferencias de la tabla del informe son las mismas que sacaste dividiendo.'); }, 'sec', acc);
          ctx.boton('BUSCAR DE DONDE SALE LA CIFRA', function () { anotar('cifra', 'El informe no dice con qué número de cartas multiplicó para llegar a ' + ctx.fmt(mal) + ' personas.'); }, 'sec', acc);
          ctx.boton('LEER LA RECOMENDACION', function () { anotar('modelo', 'El informe pide un modelo con edad, sexo y deuda antes de decidir qué carta mandar.'); }, 'sec', acc);
          var corr = ctx.el('div'), corregido = false;
          ctx.reto({ id: 'reto_error_todas_las_cartas', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: informe,
            pregunta: 'Compara el informe con tus cuentas y con tu mesa de verificación. ¿Dónde está el error del asistente?',
            opciones: ['Cuenta todas las cartas como si todas hubieran sido la C',
              'Divide entre cartas enviadas y no entre personas que debían',
              'Compara contra la carta de siempre y no contra la carta A',
              'No tiene error: las tasas y la cuenta de personas cuadran',
              'Ninguno: dice «modelo» y «ajustar»; eso ya es rigor'],
            pista: '¿A cuántas personas les llegó la carta C? La diferencia de puntos solo se aplica a ellas.',
            alResponder: function () { corregir(); }, alSaltar: function () { corregir(); } });
          informe.appendChild(corr);
          function corregir() {
            if (corregido) return; corregido = true;
            ctx.calculadora(corr);
            ctx.reto({ id: 'reto_personas_mas', titulo: '★★ RETO 4', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (personas)', dentro: corr,
              pregunta: 'Corrige la cifra: en el experimento, ¿cuántas personas más pagaron en 23 días con la carta C que si ese mismo montón hubiera recibido la carta de siempre?',
              pista: 'Solo cuenta el montón de la carta C. Aplica a esas cartas la diferencia de puntos que sacaste en el reto 1. Restar los «pagaron» de las dos filas no sirve: los montones no tienen el mismo tamaño.',
              alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
          }
          if (hecho(ctx, 'reto_error_todas_las_cartas')) corregir();
        }
        if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); abrir(); }
        if (hecho(ctx, 'reto_personas_mas')) ctx.listo();
      } },

      /* 6 · ¿hace falta el modelo? los montones se parecen y el ajuste no cambia la decisión */
      { id: 'simple', titulo: 'CON O SIN MODELO', render: function (ctx, cuerpo) {
        ctx.p('Falta la recomendación del asistente: un modelo con edad, sexo y deuda «antes de decidir». ¿Lo necesitas? Primero mira si los montones de verdad son distintos. Estas cifras son publicadas, no reconstruidas.');
        cuerpo.appendChild(ctx.tabla(['CARTA', 'EDAD', 'HOMBRES', 'DEUDA'], G.map(function (x) {
          return [NOMBRE[x.letra], ctx.fmt(x.edad, 1), ctx.fmt(x.hombres, 1) + ' %', '£' + ctx.fmt(Math.round(x.deuda_media))];
        }), { caja: 'Edad promedio, porcentaje de hombres y deuda promedio de cada montón' }));
        ctx.p('Los autores del estudio sí hicieron el ajuste que pide el asistente: repitieron la comparación tomando en cuenta la edad, el sexo y la deuda de cada persona. Usaron ' + ctx.fmt(CI.n_columna_2) + ' personas, porque a algunas les falta la edad o el sexo. Puntos contra la carta de siempre, a 23 días:');
        cuerpo.appendChild(ctx.tabla(['CARTA', 'TU RESTA', 'AJUSTADA'], CARTAS.map(function (x) {
          return [NOMBRE[x.letra], conSigno(ctx, dif(x)), conSigno(ctx, x.ajustado)];
        }), { caja: 'La diferencia de cada carta sin ajustar y ajustada por edad, sexo y deuda' }));
        var tarjeta = ctx.el('div'), verif = ctx.el('div'); verif.style.display = 'grid'; verif.style.gap = '14px';
        ctx.reto({ id: 'reto_cambia_decision', titulo: '★★★ RETO 5', dificultad: 3, tipo: 'opcion',
          pregunta: 'Con el ajuste por edad, sexo y deuda, ¿cambia qué carta conviene mandar?',
          opciones: ['No: la C sigue en primer lugar y ninguna otra la alcanza', 'Sí: sin ajustar no se podía saber cuál carta era mejor',
            'Sí: con el ajuste, otra carta pasa al primer lugar', 'No se sabe: faltaría ajustar también por la región'],
          pista: 'Ordena las cinco cartas con cada columna. ¿Cambia la primera? Y mira la tabla de arriba: ¿qué tan distintos eran los montones antes de ajustar?',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(tarjeta); cuerpo.appendChild(verif);
        function mostrar() {
          if (tarjeta.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'ALCANZA CON LO SIMPLE'));
          t.appendChild(ctx.el('p', null, 'El sorteo ya hizo el trabajo que el asistente le pide al modelo: los seis montones tienen casi la misma edad, el mismo porcentaje de hombres y deudas parecidas. Por eso una resta de tasas es una comparación justa.'));
          t.appendChild(ctx.el('p', null, 'El ajuste mueve una cifra (la de la carta C sube) pero no mueve la decisión. El artículo no explica por qué sube tanto; la columna ajustada, además, usa menos personas. Un modelo que elija una carta para cada persona necesitaría otra prueba para saber si le gana a la regla simple: mandar la C a todos.'));
          tarjeta.appendChild(t);
          ctx.verificacion({ texto: 'Escribe dos comprobaciones de tus cuentas o del informe: qué revisaste y qué encontraste. Que no salgan de la misma cuenta.', dentro: verif });
        }
        if (hecho(ctx, 'reto_cambia_decision')) mostrar();
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('Tu jefa tiene cinco minutos. Lo que pasó de verdad viene después de que firmes.');
        var OPC = ['Mandar la carta C a todos y seguir probándola contra la de siempre',
          'Mandar la carta C a todos y dejar de probar: ya quedó demostrada',
          'No cambiar nada hasta tener un modelo que elija carta por persona',
          'Seguir con la carta de siempre: tan pocos puntos no valen el cambio'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Tu recomendación' });
        ctx.campo({ id: 'frase', etiqueta: 'Qué número le enseñas a tu jefa y qué dice, en una frase', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'siguiente', etiqueta: '¿Qué compararías el año que viene para seguir sabiendo si funciona?', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una recomendación y escribe tu frase. Nadie firma por ti.'; return; }
          var texto = 'Le recomiendo a mi jefa: ' + o + '. Mi número, en una frase: ' + d.frase.trim().replace(/\.+$/, '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. El año que viene compararía: ' + (d.siguiente || '');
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
        var C_ = porLetra('C');
        cuerpo.appendChild(ctx.tabla(['CARTA', 'LA FRASE ORIGINAL'], CARTAS.map(function (x) { return [x.letra, '«' + x.frase + '»']; }), { caja: 'Las frases originales, en inglés' }));
        ctx.p('Cuánto le ganó la carta C a la de siempre, según cuánto tiempo se espere (puntos porcentuales; tabla del artículo):');
        cuerpo.appendChild(ctx.tabla(['DIAS', 'PAGO CON LA DE SIEMPRE', 'VENTAJA DE LA C'], [
          ['23', ctx.fmt(CI.tasa_control_23d, 1) + ' %', conSigno(ctx, dif(C_))],
          ['48', ctx.fmt(CI.tasa_control_48d, 1) + ' %', conSigno(ctx, C_.d48)],
          ['70', ctx.fmt(CI.tasa_control_70d, 1) + ' %', conSigno(ctx, C_.d70)]], { caja: 'La ventaja de la carta C a 23, 48 y 70 días' }));
        ctx.p('La fila de 23 días es tu resta. Las de 48 y 70 días son del artículo, que las calculó con las ' + ctx.fmt(CI.n_columna_2) + ' personas que tienen edad y sexo.', 'nota');
        ctx.verificado('HALLSWORTH, LIST, METCALFE Y VLAEV · VERIFICADO', [
          ['LO QUE SI PASO', 'El fisco británico (HMRC) mandó las seis cartas en agosto de 2011, con el Behavioural Insights Team del gobierno británico y cuatro investigadores: Michael Hallsworth, John List, Robert Metcalfe e Ivo Vlaev, que lo publicaron en 2017. Las cinco frases juntas subieron el pago a 23 días en ' + ctx.fmt(CI.efecto_conjunto_23d, 1) + ' puntos, y la de la pequeña minoría fue la que más movió. En esos 23 días, las frases adelantaron unos ' + ctx.fmt(CI.adelantado_exp1, 1) + ' millones de libras. Cambiar una frase no costó casi nada.'],
          ['GANAR O PERDER', 'Las cartas D y E dicen lo mismo, una como ganancia y otra como pérdida. Movieron casi lo mismo: la idea de que una pérdida asusta más y por eso funciona mejor no se sostuvo aquí.'],
          ['UN AÑO DESPUES', 'En agosto de 2012 repitieron la prueba con ' + ctx.fmt(CI.personas_exp2) + ' personas, la carta de siempre y ' + CI.frases_exp2 + ' frases. Con la carta de siempre pagó el ' + ctx.fmt(CI.tasa_control_exp2, 1) + ' % en 23 días. La frase de la pequeña minoría volvió a ganar: +' + ctx.fmt(CI.efecto_exp2_minoria, 1) + ' puntos; una que habla de la gente de tu zona y de quienes deben lo mismo que tú, +' + ctx.fmt(CI.efecto_exp2_local_deuda, 1) + '. Esa vez adelantaron unos ' + ctx.fmt(CI.adelantado_exp2, 1) + ' millones de libras.'],
          ['CON EL TIEMPO', 'A los 70 días, ocho de cada diez ya habían pagado con la carta de siempre y la ventaja de la C bajó a ' + ctx.fmt(C_.d70, 1) + ' punto. Los autores escriben que no está claro cuánto fue dinero nuevo y cuánto fue dinero que llegó antes.'],
          ['EL NUMERO QUE CIRCULO', 'En febrero de 2012, un informe del gobierno británico contó que cartas de este tipo subieron el pago en unos ' + CI.bit_2012_puntos + ' puntos, en una prueba con ' + ctx.fmt(CI.bit_2012_contribuyentes) + ' contribuyentes; el informe no publica cuántas personas había en cada grupo. El artículo revisado, con más de 200,000 personas en dos pruebas, midió como mucho unos 5 puntos por frase.'],
          ['LO QUE NO SE SABE', 'Cuánto fue dinero nuevo y cuánto adelantado; si la frase funciona igual en otro país o si pierde fuerza cuando la gente la lee cada año; por qué el ajuste por edad, sexo y deuda sube tanto la cifra de la carta C (el artículo no lo explica).'],
          ['MITOS', 'Una frase hizo pagar 15 puntos más (la prueba publicada midió como mucho unos 5) · La pérdida mueve más que la ganancia (aquí movieron igual) · La carta convenció a quien nunca iba a pagar (sobre todo adelantó pagos) · Hizo falta un modelo para saberlo (bastaron un sorteo y una resta)']]);
        var m = /^Le recomiendo a mi jefa: (.+?)\. Mi número/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Para elegir carta no hizo falta un modelo: hicieron falta un sorteo, una carta de siempre para comparar y una resta con su margen de azar. El fisco lo volvió a probar al año siguiente, y la regla simple volvió a ganar.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Números inventados para practicar. Don Juan fía a sus clientes de siempre y a fin de mes les manda un recordatorio por WhatsApp. Este mes sorteó a 200 clientes con cuenta pendiente: 100 recibieron el mensaje de siempre y 100 uno que agrega «La mayoría de nuestros clientes ya liquidó su cuenta de este mes». Pagaron en una semana:');
        cuerpo.appendChild(ctx.tabla(['MENSAJE', 'CLIENTES', 'PAGARON'], [['El de siempre', '100', '38'], ['Con la frase nueva', '100', '45']], { caja: 'Recordatorios de la taquería (números inventados)' }));
        ctx.reto({ id: 'reto_taqueria_mensaje', titulo: '★ RETO 6', dificultad: 1, tipo: 'opcion',
          pregunta: 'Con 100 clientes en cada grupo, ¿qué le dices a Don Juan de esa diferencia?',
          opciones: ['Puede ser azar: con grupos tan chicos el azar mueve eso', 'Funciona seguro: le gana por más que la carta C del fisco',
            'No funciona: con 100 clientes no se puede comparar nada', 'Funciona: 45 es casi la mitad y 38 no llega ni a 40'],
          pista: 'Vuelve a los sorteos de la misma carta con montones de 100. ¿Cuánto se separaban dos grupos iguales?',
          alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '5.9', pregunta: 'Piensa en un cambio pequeño que podrías probar en tu trabajo o en tu vida: un mensaje, un botón, un horario, un letrero. <b>¿Alcanza con algo simple?</b> ¿Cómo lo repartirías por sorteo, contra qué lo compararías y cuántas personas necesitarías para que el azar no te engañe?',
          etiqueta: 'Mi decisión: el cambio, contra qué lo comparo y cuántas personas necesito',
          frase: '¿Alcanza con algo simple? Antes de pedir un modelo, prueba el cambio más barato contra la versión de siempre, repartido por sorteo, y mira si la diferencia es más grande que lo que mueve el azar.',
          siguiente: ['../5-6/', '36 contra 22'] });
        ctx.desplegable('Glosario', ['Prueba A/B: repartir por sorteo dos o más versiones que solo difieren en una cosa y comparar sus resultados.',
          'Grupo de control: el grupo que recibe la versión de siempre; contra él se mide cada cambio.',
          'Prueba A/A: dar lo mismo a dos grupos sorteados para ver cuánto los separa el azar y revisar que el reparto funciona.',
          'Error estándar: cuánto se mueve una cifra solo por el azar del sorteo. Baja cuando los grupos crecen.',
          'Punto porcentual: la diferencia entre dos porcentajes. De 35.8 % a 37.1 % hay 1.3 puntos.',
          'Norma social: lo que la mayoría hace (o cree que se debe hacer). Las cartas A, B y C la usan.']);
        ctx.desplegable('Fuentes', [
          ['https://doi.org/10.1016/j.jpubeco.2017.02.003', 'Hallsworth, M., List, J. A., Metcalfe, R. D. y Vlaev, I. (2017). The behavioralist as tax collector: Using natural field experiments to enhance tax compliance. Journal of Public Economics 148: 14-31.'],
          ['https://wrap.warwick.ac.uk/88777/', 'La versión aceptada del mismo artículo, en el repositorio de la Universidad de Warwick: tablas 1, 4 y 8 y las cifras de 2011 y 2012.'],
          ['https://www.nber.org/papers/w20007', 'NBER Working Paper 20007 (2014): la versión de trabajo, con cifras algo distintas; el caso usa la versión publicada.'],
          ['https://www.gov.uk/government/publications/fraud-error-and-debt-behavioural-insights-team-paper', 'Cabinet Office y Behavioural Insights Team (6 de febrero de 2012): el informe con la cifra de unos 15 puntos en una prueba con 140,000 contribuyentes.']
        ]);
      } }
    ]
  };
})();
