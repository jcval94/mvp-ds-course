/* Caso 8.1 · El árbol del dolor de pecho — caso MIXTO (docs/PAGINA_O_COLAB.md, reglas 2d y 2e: primer modelo del curso).
   Esta página lleva el expediente, la apuesta, las fichas y las tres preguntas armadas a mano, y termina con UNA estafeta
   de ida a un cuaderno corto de Colab (15 a 25 min) donde el alumno encarga un modelo con las ocho medidas, revisa cómo lo
   midió el asistente, abre el sobre sellado, firma y ve la revelación (docs/casos-pagina/8-1-arbol-dolor-de-pecho.md).
   Caso principal de la clase 14, ancla del Nivel 6. Hábito: ¿alcanza con algo simple?
   DATOS REALES y anónimos (datos.js = casos/data/arbol-dolor-de-pecho, grupo «abierto»): base de Cleveland del conjunto
   Heart Disease de la UCI (CC BY 4.0). La situación de la unidad de cardiología es de práctica y se avisa al abrir el
   expediente. Caso de salud: no es consejo médico; sin fotos de pacientes; sin humor ni opciones irónicas.
   Regla: la herramienta del caso se usa y se nombra en Colab; su nombre no aparece en esta página. Las claves de los retos
   viven solo en la base. */
(function () {
  'use strict';
  /* Enlace del cuaderno de Colab cuando el autor lo publique en Drive. Vacío: la estafeta dice «Cuaderno en preparación». */
  var CUADERNO_URL = '';
  var D = window.DatosFichas, COL = D.columnas;
  var FICHAS = D.abiertos.map(function (f) { var o = {}; COL.forEach(function (c, i) { o[c] = f[i]; }); return o; });
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var DOLOR = [['angina_tipica', 'Angina típica'], ['angina_atipica', 'Angina atípica'], ['no_anginoso', 'Dolor no anginoso'],
    ['asintomatico', 'Sin dolor de pecho']];
  var NOMBRE_DOLOR = {}; DOLOR.forEach(function (d) { NOMBRE_DOLOR[d[0]] = d[1]; });
  /* Las preguntas de sí o no que se pueden probar. El texto es el mismo que el de las opciones del reto 2. */
  var PREGUNTAS = [
    { id: 'sin_dolor', t: '¿Llegó sin dolor de pecho?', f: function (r) { return r.dolor === 'asintomatico'; } },
    { id: 'angina', t: '¿Tuvo angina en el esfuerzo?', f: function (r) { return r.angina_esfuerzo === 'si'; } },
    { id: 'hombre', t: '¿Es un paciente hombre?', f: function (r) { return r.sexo === 'hombre'; } },
    { id: 'pulso', t: '¿Pulso máximo bajo 150?', f: function (r) { return r.fc_max < 150; } }
  ];
  var porId = {}; PREGUNTAS.forEach(function (q) { porId[q.id] = q; });
  function cuenta(filas) { return { n: filas.length, k: filas.filter(function (r) { return r.arteria_estrechada === 'si'; }).length }; }
  function svgBase(vb, etiqueta) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', vb); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', etiqueta);
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    return svg;
  }

  /* Cuadritos por tipo de dolor: uno por paciente; los de arteria estrechada en salsa y primero, para contarlos. */
  function cuadritos() {
    var fila = 25, paso = 8, x0 = 116, y = 10, s = '';
    var grupos = DOLOR.map(function (d) { return { d: d, c: cuenta(FICHAS.filter(function (r) { return r.dolor === d[0]; })) }; });
    var alto = grupos.reduce(function (a, g) { return a + Math.max(2, Math.ceil(g.c.n / fila)) * paso + 16; }, 10);
    var svg = svgBase('0 0 320 ' + alto, 'Las 203 fichas abiertas por tipo de dolor: un cuadro por paciente; en rojo, los que tenían una arteria estrechada. ' +
      grupos.map(function (g) { return g.d[1] + ': ' + g.c.n + ' pacientes, ' + g.c.k + ' con arteria estrechada'; }).join('; ') + '.');
    s += '<rect width="320" height="' + alto + '" fill="var(--tq-papel)"/>';
    grupos.forEach(function (g) {
      s += '<text x="4" y="' + (y + 9) + '" font-size="11" fill="var(--tq-tinta)">' + g.d[1] + '</text>' +
        '<text x="4" y="' + (y + 22) + '" font-size="11" fill="var(--tq-comal-texto)">' + g.c.n + ' pacientes</text>';
      for (var i = 0; i < g.c.n; i++) {
        var cx = x0 + (i % fila) * paso, cy = y + Math.floor(i / fila) * paso;
        s += '<rect x="' + cx + '" y="' + cy + '" width="6" height="6" fill="' + (i < g.c.k ? 'var(--tq-salsa)' : 'var(--tq-papel-sombra)') + '"/>';
      }
      y += Math.max(2, Math.ceil(g.c.n / fila)) * paso + 16;
    });
    svg.innerHTML = s; return svg;
  }

  /* Una pregunta parte las 203 fichas en dos grupos. Dibuja los dos lados con sus conteos, sin decir cuántos errores deja. */
  function partida(q) {
    var si = cuenta(FICHAS.filter(q.f)), no = cuenta(FICHAS.filter(function (r) { return !q.f(r); })), todos = cuenta(FICHAS);
    var svg = svgBase('0 0 320 150', 'La pregunta ' + q.t + ' parte las 203 fichas: sí, ' + si.n + ' pacientes, ' + si.k +
      ' con arteria estrechada; no, ' + no.n + ' pacientes, ' + no.k + ' con arteria estrechada.');
    function caja(x, titulo, c) {
      var w = 140, ancho = Math.round((w - 16) * c.k / Math.max(1, c.n));
      return '<rect x="' + x + '" y="72" width="' + w + '" height="70" fill="var(--tq-crema)" stroke="var(--tq-papel-sombra)" stroke-width="2"/>' +
        '<text x="' + (x + 8) + '" y="90" font-size="12" fill="var(--tq-tinta)" font-weight="700">' + titulo + '</text>' +
        '<text x="' + (x + 8) + '" y="106" font-size="11" fill="var(--tq-tinta)">' + c.n + ' pacientes</text>' +
        '<text x="' + (x + 8) + '" y="121" font-size="11" fill="var(--tq-comal-texto)">' + c.k + ' estrechadas</text>' +
        '<rect x="' + (x + 8) + '" y="128" width="' + (w - 16) + '" height="6" fill="var(--tq-papel-sombra)"/>' +
        '<rect x="' + (x + 8) + '" y="128" width="' + ancho + '" height="6" fill="var(--tq-salsa)"/>';
    }
    var s = '<rect width="320" height="150" fill="var(--tq-papel)"/>' +
      '<rect x="40" y="6" width="240" height="40" fill="var(--tq-tinta)"/>' +
      '<text x="160" y="22" font-size="12" text-anchor="middle" fill="var(--tq-crema)" font-weight="700">' + q.t + '</text>' +
      '<text x="160" y="38" font-size="11" text-anchor="middle" fill="var(--tq-crema)">' + todos.n + ' fichas · ' + todos.k + ' estrechadas</text>' +
      '<rect x="88" y="46" width="2" height="26" fill="var(--tq-tinta)"/><rect x="230" y="46" width="2" height="26" fill="var(--tq-tinta)"/>' +
      '<text x="96" y="64" font-size="11" fill="var(--tq-tinta)">sí</text><text x="238" y="64" font-size="11" fill="var(--tq-tinta)">no</text>' +
      caja(14, 'SÍ', si) + caja(166, 'NO', no);
    svg.innerHTML = s; return svg;
  }

  /* El árbol de tres preguntas de la tarjeta: la forma, con las hojas A a D. Los conteos van en la tabla de abajo. */
  var HOJAS = [
    { id: 'A', camino: 'Sin dolor de pecho · hombre', f: function (r) { return r.dolor === 'asintomatico' && r.sexo === 'hombre'; } },
    { id: 'B', camino: 'Sin dolor de pecho · mujer', f: function (r) { return r.dolor === 'asintomatico' && r.sexo !== 'hombre'; } },
    { id: 'C', camino: 'Con dolor de pecho · angina en el esfuerzo', f: function (r) { return r.dolor !== 'asintomatico' && r.angina_esfuerzo === 'si'; } },
    { id: 'D', camino: 'Con dolor de pecho · sin angina en el esfuerzo', f: function (r) { return r.dolor !== 'asintomatico' && r.angina_esfuerzo !== 'si'; } }
  ];
  function dibujoArbol() {
    var svg = svgBase('0 0 320 176', 'El árbol de tres preguntas. Primera: ¿llegó sin dolor de pecho? Si sí, segunda: ¿es un paciente hombre? (hoja A si sí, hoja B si no). ' +
      'Si no, tercera: ¿tuvo angina en el esfuerzo? (hoja C si sí, hoja D si no).');
    function nodo(x, y, w, l1, l2) {
      return '<rect x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="' + (l2 ? 36 : 24) + '" fill="var(--tq-tinta)"/>' +
        '<text x="' + x + '" y="' + (y + 16) + '" font-size="11" text-anchor="middle" fill="var(--tq-crema)">' + l1 + '</text>' +
        (l2 ? '<text x="' + x + '" y="' + (y + 30) + '" font-size="11" text-anchor="middle" fill="var(--tq-crema)">' + l2 + '</text>' : '');
    }
    function rama(x1, y1, x2, y2, t) {
      var xm = Math.round((x1 + x2) / 2);
      return '<rect x="' + Math.min(x1, x2) + '" y="' + y1 + '" width="' + (Math.abs(x2 - x1) + 2) + '" height="2" fill="var(--tq-tinta)"/>' +
        '<rect x="' + x2 + '" y="' + y1 + '" width="2" height="' + (y2 - y1) + '" fill="var(--tq-tinta)"/>' +
        '<text x="' + (xm + (x2 > x1 ? 4 : -4)) + '" y="' + (y1 - 4) + '" font-size="11" text-anchor="' + (x2 > x1 ? 'start' : 'end') + '" fill="var(--tq-comal-texto)">' + t + '</text>';
    }
    function hoja(x, id) {
      return '<rect x="' + (x - 26) + '" y="142" width="52" height="28" fill="var(--tq-crema)" stroke="var(--tq-salsa)" stroke-width="2"/>' +
        '<text x="' + x + '" y="161" font-size="12" text-anchor="middle" fill="var(--tq-tinta)" font-weight="700">HOJA ' + id + '</text>';
    }
    var s = '<rect width="320" height="176" fill="var(--tq-papel)"/>' +
      '<rect x="159" y="30" width="2" height="12" fill="var(--tq-tinta)"/>' +
      rama(160, 42, 80, 64, 'sí') + rama(160, 42, 240, 64, 'no') +
      nodo(160, 6, 200, '¿Llegó sin dolor de pecho?') +
      nodo(80, 64, 140, '¿Es un paciente', 'hombre?') + nodo(240, 64, 140, '¿Tuvo angina en', 'el esfuerzo?') +
      '<rect x="79" y="100" width="2" height="10" fill="var(--tq-tinta)"/><rect x="239" y="100" width="2" height="10" fill="var(--tq-tinta)"/>' +
      rama(80, 110, 40, 142, 'sí') + rama(80, 110, 120, 142, 'no') + rama(240, 110, 200, 142, 'sí') + rama(240, 110, 280, 142, 'no') +
      hoja(40, 'A') + hoja(120, 'B') + hoja(200, 'C') + hoja(280, 'D');
    svg.innerHTML = s; return svg;
  }

  /* Errores con las 203 fichas según cuántas preguntas se le agregan al árbol (datos.js, curva). */
  function grafica(n) {
    var C = D.curva, max = C.length - 1, X0 = 40, X1 = 310, Y0 = 18, Y1 = 128;
    var x = function (i) { return Math.round(X0 + (X1 - X0) * i / max); }, y = function (e) { return Math.round(Y1 - (Y1 - Y0) * e / C[0]); };
    var svg = svgBase('0 0 320 160', 'Errores con las 203 fichas según el número de preguntas del árbol: con 1 pregunta, ' + C[1] + '; con 3, ' + C[3] +
      '; con ' + max + ', ' + C[max] + '. Marcado: ' + n + ' preguntas, ' + C[n] + ' errores.');
    var s = '<rect width="320" height="160" fill="var(--tq-papel)"/>';
    [0, 25, 50, 75].forEach(function (e) {
      s += '<rect x="' + X0 + '" y="' + y(e) + '" width="' + (X1 - X0) + '" height="1" fill="var(--tq-papel-sombra)"/>' +
        '<text x="' + (X0 - 4) + '" y="' + (y(e) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">' + e + '</text>';
    });
    [1, 10, 20, 30, 40].forEach(function (i) {
      if (i > max) return;
      s += '<text x="' + x(i) + '" y="' + (Y1 + 14) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + i + '</text>';
    });
    s += '<text x="175" y="156" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">preguntas del árbol</text>';
    s += '<text x="' + X0 + '" y="11" font-size="11" fill="var(--tq-comal-texto)">errores con las 203 fichas</text>';
    for (var i = 1; i <= max; i++) s += '<rect x="' + (x(i) - 2) + '" y="' + (y(C[i]) - 2) + '" width="4" height="4" fill="' + (i === n ? 'var(--tq-salsa)' : 'var(--tq-anil)') + '"/>';
    s += '<rect x="' + x(n) + '" y="' + Y0 + '" width="1" height="' + (Y1 - Y0) + '" fill="var(--tq-salsa)"/>';
    svg.innerHTML = s; return svg;
  }

  function tablaFichas(ctx, dentro) {
    var d = document.createElement('details'); d.className = 'mas';
    d.appendChild(ctx.el('summary', null, 'Ver las 203 fichas abiertas'));
    d.appendChild(ctx.tabla(['N.º', 'Edad', 'Sexo', 'Dolor', 'Presión', 'Colesterol', 'Azúcar alta', 'Pulso máx.', 'Angina en esfuerzo', 'Arteria estrechada'],
      FICHAS.map(function (r) {
        return [String(r.paciente), String(r.edad), r.sexo, NOMBRE_DOLOR[r.dolor], String(r.presion), String(r.colesterol), r.azucar_alta === 'si' ? 'sí' : 'no',
          String(r.fc_max), r.angina_esfuerzo === 'si' ? 'sí' : 'no', r.arteria_estrechada === 'si' ? 'sí' : 'no'];
      }), { caja: 'Las 203 fichas abiertas' }));
    dentro.appendChild(d); return d;
  }

  window.CASO_PAGINA = {
    id: '8.1', version: 'pagina-1.0', titulo: '¿QUIEN PASA PRIMERO?', intro: './', minutos: 15,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Una unidad de cardiología tiene esta semana más pacientes que turnos para el cateterismo, el estudio que mira por dentro las arterias del corazón. Te piden una regla para decidir quién pasa primero, con lo que se sabe de cada paciente antes del estudio.');
        ctx.expediente([['LAS 303 FICHAS', 'Pacientes reales y anónimos de la base de Cleveland (Estados Unidos). A todos se les hizo el cateterismo. Cada ficha trae ocho datos de antes del estudio y el resultado: si alguna arteria del corazón estaba estrechada más de la mitad.'],
          ['EL SOBRE SELLADO', '100 de las 303 fichas vienen en un sobre cerrado, escogidas por sorteo. Aquí no se abren: se guardan para el final, en Colab.'],
          ['EL ENCARGO', 'Una regla que cualquiera en la unidad pueda seguir sin computadora, y saber qué tan bien funcionaría con los pacientes que siguen llegando.']]);
        ctx.aviso('<b>Datos reales, situación de práctica.</b> Los pacientes y sus resultados son reales: vienen de un archivo público, sin nombres. La unidad y su lista de espera son un ejercicio. <b>Nada de esto es consejo médico</b>: ante un dolor de pecho, lo que toca es pedir atención médica de inmediato.');
        ctx.desplegable('¿Qué es un cateterismo?', ['Cateterismo cardiaco (angiografía coronaria): un estudio en el que un tubo delgado llega hasta las arterias del corazón y un medio de contraste muestra si alguna está estrechada.',
          'Arteria estrechada: en estas fichas, que alguna arteria del corazón tenía cerrado más de la mitad de su diámetro.']);
        ctx.desplegable('Los ocho datos de cada ficha', ['Edad: en años.', 'Sexo: hombre o mujer.',
          'Dolor: el tipo de dolor de pecho con que llegó (angina típica, angina atípica, dolor no anginoso o sin dolor de pecho).',
          'Presión: presión arterial en reposo, al ingresar (mm Hg).', 'Colesterol: en la sangre (mg/dl).',
          'Azúcar alta: si su glucosa en ayunas pasaba de 120 mg/dl.', 'Pulso máximo: la frecuencia cardiaca más alta que alcanzó (latidos por minuto).',
          'Angina en el esfuerzo: si le dio dolor de pecho al hacer esfuerzo.']);
        ctx.desplegable('Fuentes', [['https://archive.ics.uci.edu/dataset/45/heart-disease', 'Janosi, A., Steinbrunn, W., Pfisterer, M. y Detrano, R. (1989). Heart Disease. UCI Machine Learning Repository. CC BY 4.0'],
          ['https://doi.org/10.1016/0002-9149(89)90524-9', 'Detrano, R. et al. (1989). American Journal of Cardiology 64(5): 304-310 (el estudio que reunió las fichas)']]);
      } },

      /* 2 · la apuesta, antes de abrir las fichas */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var svg = svgBase('0 0 160 60', 'Una tabla con la lista de espera del cateterismo, varias líneas escritas y un reloj en la pared.');
        svg.setAttribute('shape-rendering', 'crispEdges'); svg.style.maxWidth = '480px';
        var s = '<rect width="160" height="60" fill="var(--tq-pared)"/><rect y="46" width="160" height="14" fill="var(--tq-suelo)"/><rect y="46" width="160" height="1" fill="var(--tq-piedra)"/>';
        s += '<rect x="58" y="6" width="44" height="50" fill="var(--tq-madera)"/><rect x="62" y="10" width="36" height="44" fill="var(--tq-papel)"/><rect x="74" y="4" width="12" height="5" fill="var(--tq-gris)"/>';
        s += '<text x="80" y="17.5" font-size="5.5" text-anchor="middle" fill="var(--tq-salsa)" font-family="Press Start 2P, monospace">ESPERA</text>';
        for (var l = 0; l < 7; l++) s += '<rect x="65" y="' + (21 + l * 4) + '" width="3" height="2" fill="var(--tq-anil)"/><rect x="70" y="' + (21 + l * 4) + '" width="' + (14 + (l * 7) % 12) + '" height="2" fill="var(--tq-piedra-oscura)"/>';
        s += '<rect x="122" y="8" width="18" height="18" fill="var(--tq-crema)"/><rect x="124" y="10" width="14" height="14" fill="var(--tq-blanco)"/><rect x="130" y="12" width="2" height="6" fill="var(--tq-tinta)"/><rect x="130" y="17" width="5" height="2" fill="var(--tq-tinta)"/>';
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Antes de abrir las fichas: para decidir quién pasa primero, con pacientes que todavía no llegan, ¿qué crees que funcionará mejor?</b>');
        ctx.apuesta(['Una regla corta, de pocas preguntas', 'Un modelo que use las ocho medidas', 'El criterio de cada médico, caso a caso',
          'Ninguna: sin el estudio no se puede saber']);
      } },

      /* 3 · mirar las fichas */
      { id: 'fichas', titulo: 'LAS FICHAS', render: function (ctx, cuerpo) {
        var todos = cuenta(FICHAS), tarjeta = ctx.el('div');
        ctx.p('Estas son las ' + todos.n + ' fichas abiertas; las otras 100 siguen en el sobre. Cada ficha es un paciente con sus ocho datos de antes del cateterismo y el resultado.');
        tablaFichas(ctx, cuerpo);
        ctx.p('Empieza por el dato que cualquiera miraría primero: el tipo de dolor con que llegó cada paciente. Cada cuadro es una ficha; en rojo, las que tenían una arteria estrechada.');
        cuerpo.appendChild(cuadritos());
        cuerpo.appendChild(ctx.tabla(['Tipo de dolor', 'Pacientes', 'Con arteria estrechada'], DOLOR.map(function (d) {
          var c = cuenta(FICHAS.filter(function (r) { return r.dolor === d[0]; })); return [d[1], String(c.n), String(c.k)];
        }).concat([['Total', String(todos.n), String(todos.k)]])));
        ctx.desplegable('¿Qué es cada tipo de dolor?', ['Angina típica: dolor u opresión en el pecho con las señas clásicas de un problema del corazón.',
          'Angina atípica: dolor de pecho con solo algunas de esas señas.', 'Dolor no anginoso: dolor de pecho que no parece venir del corazón.',
          'Sin dolor de pecho: la ficha dice «asintomático»; el paciente no llegó por dolor de pecho.']);
        ctx.reto({ id: 'reto_dolor_mas_alto', titulo: '★ RETO 1', dificultad: 1, tipo: 'opcion',
          pregunta: '¿En qué tipo de dolor es más alta la proporción de pacientes con una arteria estrechada? Divide, en cada fila de la tabla, los que la tenían entre los pacientes.',
          opciones: ['Angina típica', 'Angina atípica', 'Dolor no anginoso', 'Sin dolor de pecho'],
          pista: 'No compares los conteos: un grupo grande tiene más de todo. Compara la proporción de cada fila.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(tarjeta);
        function mostrar() {
          if (tarjeta.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA PRIMERA INTUICION FALLA'));
          t.appendChild(ctx.el('p', null, 'En estas fichas, quienes llegaron sin dolor de pecho son el grupo con más arterias estrechadas, y la angina típica no es la primera. El archivo no dice por qué se mandó al estudio a cada paciente; solo que a todos se les hizo.'));
          t.appendChild(ctx.el('p', null, 'Una regla para decidir quién pasa primero no puede salir de la intuición: tiene que salir de las fichas.'));
          tarjeta.appendChild(t); ctx.listo();
        }
        if (hecho(ctx, 'reto_dolor_mas_alto')) mostrar();
      } },

      /* 4 · la fricción: tres preguntas a mano, más preguntas y el paciente que todavía no llega */
      { id: 'arbol', titulo: 'TRES PREGUNTAS', render: function (ctx, cuerpo) {
        var d = ctx.datos, zona = ctx.el('div'), arbol = ctx.el('div'), r3 = ctx.el('div'), mas = ctx.el('div'), estafeta = ctx.el('div');
        if (!d.decision) d.decision = {};
        ctx.p('La regla que pide la unidad es una serie de preguntas de sí o no. Cada pregunta parte las fichas en dos grupos, y en cada grupo la regla decide por la mayoría: si la mayoría tenía una arteria estrechada, ese grupo pasa primero; si no, espera.');
        ctx.p('<b>Cada grupo se equivoca con su minoría.</b> Prueba cada pregunta y cuenta cuántas fichas quedarían mal clasificadas con ella. En el dibujo, «estrechadas» son las fichas con una arteria estrechada.');
        var sel = ctx.opciones({ lista: PREGUNTAS.map(function (q) { return [q.id, q.t]; }), clave: 'pregunta', etiqueta: 'Pregunta que pruebas',
          alCambiar: function (v) { pintar(v[0]); if (v[0]) ctx.registrar('pregunta', { pregunta: v[0] }); } });
        cuerpo.appendChild(zona);
        function pintar(id) { zona.innerHTML = ''; if (id && porId[id]) zona.appendChild(partida(porId[id])); }
        pintar(sel.valor()[0]);
        ctx.reto({ id: 'reto_primera_pregunta', titulo: '★ RETO 2', dificultad: 2, tipo: 'opcion',
          pregunta: '¿Con qué pregunta conviene empezar: cuál deja menos fichas mal clasificadas?',
          opciones: PREGUNTAS.map(function (q) { return q.t; }),
          pista: 'En cada pregunta, suma la minoría del lado SÍ y la minoría del lado NO. Gana la que suma menos.',
          alResponder: function () { mostrarArbol(); }, alSaltar: function () { mostrarArbol(); } });
        cuerpo.appendChild(arbol); cuerpo.appendChild(r3); cuerpo.appendChild(mas); cuerpo.appendChild(estafeta);

        function mostrarArbol() {
          if (arbol.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'TRES PREGUNTAS'));
          t.appendChild(ctx.el('p', null, 'La primera pregunta abre dos ramas. Con una pregunta más en cada rama, la regla queda en tres preguntas y cuatro hojas: los grupos finales.'));
          t.appendChild(dibujoArbol());
          t.appendChild(ctx.el('p', null, 'Marca la decisión de cada hoja por su mayoría. La página no suma por ti.'));
          var filas = HOJAS.map(function (h) {
            var c = cuenta(FICHAS.filter(h.f)), b = ctx.el('button', 'btn sec', d.decision[h.id] || 'ELEGIR'); b.type = 'button';
            b.setAttribute('aria-label', 'Decisión de la hoja ' + h.id + ': ' + (d.decision[h.id] || 'sin elegir'));
            b.addEventListener('click', function () {
              d.decision[h.id] = d.decision[h.id] === 'PASA PRIMERO' ? 'ESPERA' : 'PASA PRIMERO'; ctx.guardar();
              b.textContent = d.decision[h.id]; b.setAttribute('aria-label', 'Decisión de la hoja ' + h.id + ': ' + d.decision[h.id]);
              ctx.registrar('hoja', { hoja: h.id, decision: d.decision[h.id] });
            });
            return ['Hoja ' + h.id, h.camino, String(c.n), String(c.k), b];
          });
          t.appendChild(ctx.tabla(['Hoja', 'Camino', 'Pacientes', 'Con arteria estrechada', 'Decisión'], filas, { caja: 'Las cuatro hojas del árbol' }));
          arbol.appendChild(t);
          ctx.reto({ id: 'reto_aciertos_arbol', titulo: '★ RETO 3', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (fichas)', dentro: r3,
            pregunta: 'Con la decisión de cada hoja por su mayoría, ¿cuántas de las 203 fichas clasifica bien el árbol de tres preguntas?',
            pista: 'En cada hoja, la regla acierta con su mayoría: si la hoja pasa primero, con los que tenían la arteria estrechada; si espera, con los demás. Suma las cuatro.',
            alResponder: function () { mostrarMas(); }, alSaltar: function () { mostrarMas(); } });
        }

        function mostrarMas() {
          if (mas.childNodes.length) return;
          var n = d.preguntas || 3, max = D.curva.length - 1;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'Y SI LE AGREGAS PREGUNTAS?'));
          t.appendChild(ctx.el('p', null, 'Tus tres preguntas todavía se equivocan con varias fichas. Mueve el control: es un árbol que sigue agregando preguntas con las ocho medidas, cada vez la que más ordena a las 203 fichas.'));
          var g = ctx.el('div'); t.appendChild(g);
          var l = ctx.el('label', 'campo'); l.appendChild(ctx.el('span', null, 'Preguntas del árbol'));
          var r = document.createElement('input'); r.type = 'range'; r.min = 1; r.max = max; r.step = 1; r.value = n; l.appendChild(r);
          var lect = ctx.el('p', 'nota'); lect.setAttribute('role', 'status');
          var dibujo = function () { g.innerHTML = ''; g.appendChild(grafica(n)); lect.textContent = 'Con ' + n + (n === 1 ? ' pregunta: ' : ' preguntas: ') + D.curva[n] + ' fichas mal clasificadas de 203.'; };
          r.addEventListener('input', function () { n = d.preguntas = +r.value; ctx.guardar(); dibujo(); });
          r.addEventListener('change', function () { ctx.registrar('preguntas', { preguntas: n }); });
          t.appendChild(l); t.appendChild(lect); dibujo();
          t.appendChild(ctx.el('p', null, 'Con ' + max + ' preguntas no queda ni una ficha mal clasificada. Pero esas preguntas se escogieron mirando estas mismas 203 fichas, igual que tus tres. El paciente que llegue mañana no está en ellas.'));
          t.appendChild(ctx.el('p', null, '¿Con cuál regla te quedas para la lista de espera? Con estas fichas no se puede saber: todas las reglas de esta página se armaron mirándolas. Hace falta abrir el sobre, y repetir la cuenta con código.'));
          mas.appendChild(t);
          mostrarEstafeta();
        }

        function mostrarEstafeta() {
          if (estafeta.childNodes.length) return;
          var e = ctx.el('div', 'tarjeta'); e.appendChild(ctx.el('h3', null, 'LA ESTAFETA: SIGUE EN COLAB'));
          e.appendChild(ctx.el('p', null, 'El caso termina en un cuaderno corto de Google Colab (unos 20 minutos). Ahí le encargas a un asistente un modelo con las ocho medidas, revisas lo que te entrega, abres el sobre sellado, firmas tu decisión para la unidad y ves qué pasó en los hospitales de verdad.'));
          e.appendChild(ctx.el('p', null, 'Tu apuesta ya quedó anotada aquí: el cuaderno no te la vuelve a pedir.'));
          if (CUADERNO_URL) {
            var a = ctx.el('a', 'btn grande', 'ABRIR EL CUADERNO EN COLAB'); a.href = CUADERNO_URL; a.target = '_blank'; a.rel = 'noopener noreferrer';
            a.addEventListener('click', function () { ctx.registrar('estafeta', { abierto: true }); });
            e.appendChild(a);
            var gu = ctx.el('p', 'nota'); gu.innerHTML = 'Se abre en otra pestaña. <a href="../../colab.html" target="_blank" rel="noopener noreferrer">Guía para empezar en Colab</a>.'; e.appendChild(gu);
          } else {
            var b = ctx.el('button', 'btn', 'CUADERNO EN PREPARACIÓN'); b.type = 'button'; b.disabled = true; e.appendChild(b);
            e.appendChild(ctx.el('p', 'nota', 'El enlace aparece aquí y en Mi avance cuando tu profesor publique el cuaderno.'));
          }
          estafeta.appendChild(e);
          ctx.desplegable('Glosario', ['Cateterismo: estudio que mira por dentro las arterias del corazón.',
            'Arteria estrechada: en estas fichas, una arteria del corazón cerrada en más de la mitad de su diámetro.',
            'Pregunta de sí o no: parte a los pacientes en dos grupos.',
            'Hoja: cada grupo final del árbol; ahí se decide quién pasa primero y quién espera.',
            'Árbol de preguntas: una regla que hace una pregunta, y según la respuesta, otra, hasta llegar a una hoja.',
            'Sobre sellado: 100 fichas escogidas por sorteo que ninguna regla de esta página ha visto.'], estafeta);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_primera_pregunta')) mostrarArbol();
        if (hecho(ctx, 'reto_aciertos_arbol')) mostrarMas();
      } }
    ]
  };
})();
