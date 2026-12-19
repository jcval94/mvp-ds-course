/* Caso 7.10 (D04 del temario) · ¿Patear o ir por el touchdown? (NFL, temporadas 1998 a 2000) — se resuelve en la página
   (docs/casos-pagina/7-10-cuarta-oportunidad-nfl.md). Caso principal de la clase 16, formato completo (~45 min).
   Hábito: ¿qué decisión cambia con esto? CIFRAS REALES publicadas (casos/data/cuarta-oportunidad-nfl/cifras.csv, con
   fuente y página por renglón): Romer (2006) con las jugadas de 1998 a 2000 y la Associated Press (2025). Una sola cifra
   es cuenta propia con las de Romer (lo que vale fallar, cerca de 1.5) y el caso lo dice en pantalla. Las jugadas sueltas
   no se copian: sus datos no tienen licencia abierta. El informe del asistente trae un error plantado. Las claves de los
   retos viven solo en la base. Regla: la herramienta se nombra en «Cuánto vale cada opción», después del reto 4, y el
   último nombre en «Lo que sigue», después del reto 7. Sin víctimas: el reto del informe lleva una opción con humor de
   oficina. */
(function () {
  'use strict';
  /* Las cifras de la cuarta y gol desde la yarda 2 (Romer, 2006): probabilidad de anotar, puntos de cada opción y lo que
     vale lo que sigue. TD_JUGADA y GC_JUGADA son los puntos de la jugada; los NETO restan la patada de salida que recibe
     el rival (0.62); FALLA es lo que vale para ti que el rival arranque en su yarda 2 (cuenta propia con sus cifras). */
  var P45 = 0.45, TD_JUGADA = 7, GC_JUGADA = 3, SALIDA = 0.62, TD_NETO = 6.4, GC_NETO = 2.4, FALLA = 1.5;
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var dos = function (v) { return v.toFixed(2); };
  var NS = 'http://www.w3.org/2000/svg';

  /* Dos barras con la misma escala (patear e ir) y el letrero de lo que conviene. o = { max, alt } */
  function balanza(o) {
    var svg = document.createElementNS(NS, 'svg'), W = 320, H = 150, x0 = 78, x1 = 300;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    svg.setAttribute('shape-rendering', 'crispEdges');
    function pintar(v) {   // v = { patear, ir, ocultarIr }
      var X = function (p) { return Math.round(x0 + Math.max(0, Math.min(o.max, p)) / o.max * (x1 - x0)); };
      var s = '<rect width="' + W + '" height="' + H + '" fill="var(--tq-papel)"/>';
      for (var k = 0; k <= o.max; k++) {
        s += '<line x1="' + X(k) + '" x2="' + X(k) + '" y1="18" y2="104" stroke="var(--tq-papel-sombra)" stroke-width="1"/>' +
          '<text x="' + X(k) + '" y="116" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + k + '</text>';
      }
      s += '<line x1="' + x0 + '" x2="' + x0 + '" y1="18" y2="104" stroke="var(--tq-comal-texto)" stroke-width="2"/>';
      var filas = [['PATEAR', v.patear, 'var(--tq-comal)', 30], ['IR', v.ir, 'var(--tq-anil)', 70]];
      filas.forEach(function (f) {
        var oculta = f[0] === 'IR' && v.ocultarIr, neg = f[1] < 0 || oculta, w = Math.abs(X(f[1]) - x0);
        if (oculta) s += '<rect x="' + (x0 + 1) + '" y="' + (f[3] + 1) + '" width="' + (x1 - x0 - 2) + '" height="22" fill="none" stroke="var(--tq-papel-sombra)" stroke-width="2" stroke-dasharray="4 4"/>';
        s += '<text x="' + (x0 - 8) + '" y="' + (f[3] + 16) + '" font-size="12" text-anchor="end" fill="var(--tq-tinta)">' + f[0] + '</text>' +
          '<rect x="' + x0 + '" y="' + f[3] + '" width="' + (neg ? 0 : w) + '" height="24" fill="' + f[2] + '"/>' +
          '<rect x="' + x0 + '" y="' + f[3] + '" width="' + (neg ? 0 : w) + '" height="3" fill="var(--tq-blanco)" opacity=".35"/>';
        var txt = oculta ? '?' : dos(f[1]);
        var xt = Math.min(X(Math.max(0, f[1])) + 6, x1 - 2), fin = !oculta && X(Math.max(0, f[1])) + 6 > x1 - 40;
        if (oculta) xt = x0 + 8;
        s += '<text x="' + (fin ? X(Math.max(0, f[1])) - 6 : xt) + '" y="' + (f[3] + 17) + '" font-size="12" text-anchor="' + (fin ? 'end' : 'start') + '" fill="' + (fin ? 'var(--tq-crema)' : 'var(--tq-tinta)') + '">' + txt + '</text>';
      });
      var dif = v.ir - v.patear, gana = v.ocultarIr ? '¿?' : Math.abs(dif) < 0.005 ? 'DA IGUAL' : dif > 0 ? 'IR' : 'PATEAR';
      s += '<text x="' + (W / 2) + '" y="140" font-size="13" text-anchor="middle" fill="var(--tq-tinta)" font-weight="700">CONVIENE: ' + gana + '</text>';
      svg.innerHTML = s;
      svg.setAttribute('aria-label', o.alt + ' Patear: ' + dos(v.patear) + ' puntos por intento. Ir: ' + (v.ocultarIr ? 'se lee después de tu intento del reto 3' : dos(v.ir)) + '. Conviene: ' + gana.toLowerCase() + '.');
    }
    return { svg: svg, pintar: pintar };
  }

  /* Control deslizante de probabilidad (0 a 100), con su texto y su registro de control (pausa de 2 s). */
  function deslizador(ctx, dentro, o) {
    var d = ctx.datos, l = ctx.el('label', 'campo'), sp = ctx.el('span'); l.appendChild(sp);
    var r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 100; r.step = 1; r.value = d[o.clave] != null ? d[o.clave] : 45;
    r.style.minHeight = '44px'; r.style.width = '100%'; l.appendChild(r); dentro.appendChild(l);
    var temp = null, ultimo = null;
    function poner() {
      d[o.clave] = +r.value; sp.textContent = 'Probabilidad de anotar el touchdown: ' + r.value + ' de cada 100'; ctx.guardar(); o.alCambiar(+r.value / 100);
      if (o.control && +r.value !== ultimo) { clearTimeout(temp); temp = setTimeout(function () { ultimo = +r.value; ctx.registrar(o.control, { modo: o.modo ? o.modo() : 'jugada', p: +r.value }); }, 2000); }
    }
    r.addEventListener('input', poner); poner();
    return r;
  }

  /* La raya en todo el campo: las distancias críticas que publica Romer (p. 353), en una tira del campo. */
  var ZONAS = [['propia', 'Tu propia mitad', 'menos de unas 4 yardas'], ['45', 'Yarda 45 del rival', '6.5 yardas'], ['33', 'Yarda 33 del rival', '9.8 yardas'],
    ['21', 'Yarda 21 del rival', '4.0 yardas'], ['5', 'Yarda 5 del rival o más cerca', 'con cualquier distancia']];
  function campo(sel) {
    var svg = document.createElementNS(NS, 'svg'), W = 320, H = 170, x0 = 46, x1 = 304, y0 = 130, y1 = 20;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img'); svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    svg.setAttribute('aria-label', 'Una tira del campo, de tu yarda 1 a la zona de anotación del rival. Barras con las yardas por avanzar con las que conviene ir: menos de unas 4 en tu propia mitad, 6.5 en la yarda 45 del rival, 9.8 en la 33, 4.0 en la 21 y cualquier distancia desde la yarda 5.');
    var X = function (yardasAlGol) { return Math.round(x1 - yardasAlGol / 100 * (x1 - x0)); }, Y = function (yd) { return Math.round(y0 - yd / 10 * (y0 - y1)); };
    var s = '<rect width="' + W + '" height="' + H + '" fill="var(--tq-papel)"/>';
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="14" fill="var(--tq-vacio)"/>';
    for (var g = 10; g < 100; g += 10) s += '<rect x="' + X(g) + '" y="' + y0 + '" width="1" height="14" fill="var(--tq-blanco)" opacity=".6"/>';
    s += '<rect x="' + X(0) + '" y="' + y0 + '" width="2" height="14" fill="var(--tq-blanco)"/><rect x="' + X(50) + '" y="' + y0 + '" width="2" height="14" fill="var(--tq-crema)"/>';
    s += '<text x="' + X(50) + '" y="' + (y0 + 30) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">MITAD</text>' +
      '<text x="' + X(0) + '" y="' + (y0 + 30) + '" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">GOL</text>' +
      '<text x="' + x0 + '" y="' + (y0 + 30) + '" font-size="11" fill="var(--tq-comal-texto)">TU GOL</text>';
    for (var k = 0; k <= 10; k += 5) s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(k) + '" y2="' + Y(k) + '" stroke="var(--tq-papel-sombra)" stroke-width="1"/>' +
      '<text x="' + (x0 - 4) + '" y="' + (Y(k) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">' + k + ' yd</text>';
    var barras = [['propia', X(99), X(50), 4], ['45', X(45) - 5, X(45) + 5, 6.5], ['33', X(33) - 5, X(33) + 5, 9.8], ['21', X(21) - 5, X(21) + 5, 4.0], ['5', X(5), X(0), 10]];
    barras.forEach(function (b) {
      var on = b[0] === sel, x = Math.min(b[1], b[2]), w = Math.abs(b[2] - b[1]);
      s += '<rect x="' + x + '" y="' + Y(b[3]) + '" width="' + w + '" height="' + (y0 - Y(b[3])) + '" fill="' + (on ? 'var(--tq-anil)' : 'var(--tq-papel-sombra)') + '"' + (b[0] === 'propia' ? ' opacity=".8"' : '') + '/>';
      if (on) s += '<rect x="' + (x - 2) + '" y="' + (Y(b[3]) - 2) + '" width="' + (w + 4) + '" height="' + (y0 - Y(b[3]) + 2) + '" fill="none" stroke="var(--tq-tinta)" stroke-width="2"/>';
    });
    svg.innerHTML = s; return svg;
  }

  window.CASO_PAGINA = {
    id: '7.10', version: 'pagina-1.0', titulo: '¿PATEAR O IR POR EL TOUCHDOWN?', intro: './', minutos: 45,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Primer cuarto de un partido de la NFL, en alguna de las temporadas de 1998 a 2000. Trabajas en la cabina del equipo y el entrenador te pide por los audífonos una recomendación: es cuarta y gol en la yarda 2 del rival. <i>Tu papel es inventado; las cifras, no.</i>');
        ctx.expediente([['EL REGLAMENTO', 'Cuatro oportunidades para avanzar 10 yardas. Touchdown: 6 puntos y un intento de punto extra. Gol de campo: 3 puntos. Si en la cuarta no avanzas, el balón pasa al rival. Abierto.'],
          ['LAS CIFRAS DE ESAS TEMPORADAS', 'Lo que salió de revisar jugada por jugada tres temporadas completas: cuántos puntos da cada opción, qué tan seguido sale y qué pasa después. Cerrado.'],
          ['EL INFORME DEL ASISTENTE', 'Una tarjeta para la banca con recomendación incluida. Todavía no la abres.', true]]);
        ctx.desplegable('¿Cómo se juega el futbol americano?', ['Cada equipo ataca por turnos. Tiene cuatro oportunidades (downs) para avanzar 10 yardas; si lo logra, empieza otra serie de cuatro. Si no, el balón pasa al rival.',
          'Zona de anotación: el rectángulo detrás de la línea de gol. Llevar ahí el balón es un touchdown (6 puntos) y da derecho a un punto extra, una patada corta que casi siempre entra.',
          'Gol de campo: patear el balón entre los postes. Vale 3 puntos.',
          'Patada de salida: después de anotar, el equipo que anotó patea el balón al rival, que empieza su ataque desde donde lo atrapa.',
          'Cuarta y gol: cuarta oportunidad tan cerca de la zona de anotación que, para avanzar lo que falta, hay que anotar.']);
        ctx.aviso('<b>Cifras reales.</b> Salen de un estudio que revisó jugada por jugada las temporadas 1998, 1999 y 2000 de la NFL, en el primer cuarto de cada partido. Las jugadas sueltas no se pueden publicar aquí porque sus datos no tienen una licencia abierta. Las fuentes están al final del caso.');
      } },

      /* 2 · la apuesta, antes de ver las cifras */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'El balón quieto junto a la línea de gol, con los postes dorados al fondo y la zona de anotación vacía.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-noche)"/><rect y="30" width="160" height="30" fill="var(--tq-vacio)"/>';
        for (var x = 10; x < 110; x += 12) s += '<rect x="' + x + '" y="30" width="1" height="30" fill="var(--tq-blanco)" opacity=".5"/>';
        s += '<rect x="112" y="30" width="30" height="30" fill="var(--tq-anil-gris)" opacity=".6"/><rect x="112" y="30" width="2" height="30" fill="var(--tq-blanco)"/>';
        s += '<rect x="140" y="10" width="2" height="22" fill="var(--tq-oro)"/><rect x="130" y="10" width="22" height="2" fill="var(--tq-oro)"/><rect x="130" y="0" width="2" height="10" fill="var(--tq-oro)"/><rect x="150" y="0" width="2" height="10" fill="var(--tq-oro)"/>';
        s += '<rect x="103" y="42" width="6" height="3" fill="var(--tq-cafe)"/><rect x="104" y="41" width="4" height="1" fill="var(--tq-cafe)"/><rect x="105" y="43" width="2" height="1" fill="var(--tq-blanco)"/>';
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Antes de abrir las cifras: primer cuarto, cuarta y gol en la yarda 2 del rival. ¿Qué le recomiendas al entrenador?</b>');
        ctx.apuesta(['Patear el gol de campo: tres puntos casi seguros', 'Ir por el touchdown: siete puntos si sale la jugada',
          'Patear, salvo que el equipo esté perdiendo por mucho', 'Ir solo si el ataque viene avanzando con facilidad']);
      } },

      /* 3 · las cifras de la yarda 2: la lectura obvia y su fricción */
      { id: 'premios', titulo: 'LAS CIFRAS DE LA YARDA 2', render: function (ctx, cuerpo) {
        ctx.p('Se abre la segunda pieza del expediente. Para la cuarta y gol en la yarda 2, al principio del partido, esto es lo que salió de revisar esas tres temporadas:');
        cuerpo.appendChild(ctx.tabla(['OPCION', 'PUNTOS SI SALE', 'QUE TAN SEGUIDO SALE'], [
          ['Patear el gol de campo', '3', 'Casi siempre'],
          ['Ir por el touchdown', 'Cerca de 7: los 6 del touchdown y el punto extra, que entraba 98 de cada 100 veces', 'Cerca de 45 de cada 100 intentos']],
          { caja: 'Las dos opciones en la cuarta y gol desde la yarda 2' }));
        var friccion = ctx.el('div'), r2 = ctx.el('div');
        ctx.reto({ id: 'reto_sin_puntos', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (intentos de cada 100)',
          pregunta: 'Si el equipo intentara el touchdown 100 veces desde la yarda 2, ¿en cuántas se quedaría sin puntos en esa jugada?',
          pista: 'Los intentos que no salen son los que faltan para llegar a 100.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(friccion); cuerpo.appendChild(r2);
        function mostrar() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA QUE MENOS FALLA'));
          t.appendChild(ctx.el('p', null, 'Ir por el touchdown falla más veces de las que sale; el gol de campo casi nunca. Si la regla es elegir la opción que menos falla, el equipo patea siempre.'));
          t.appendChild(ctx.el('p', null, 'Antes de quedarte con esa regla, vuelve a leer la tabla completa, columna por columna.'));
          friccion.appendChild(t);
          ctx.reto({ id: 'reto_que_falta', titulo: '★ RETO 2', dificultad: 1, tipo: 'opcion', dentro: r2,
            pregunta: 'Para comparar las dos opciones, ¿qué deja fuera la regla de «elegir la que menos falla»?',
            opciones: ['Cuántos puntos da cada opción en las veces que sí sale', 'Cuántas veces sale cada opción en cien intentos iguales',
              'Qué tan lejos queda el poste para el pateador del equipo', 'Qué tan cansada llega la defensa del rival a esa jugada'],
            pista: 'Busca la columna de la tabla que esa regla nunca mira.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (hecho(ctx, 'reto_sin_puntos')) mostrar();
        if (hecho(ctx, 'reto_que_falta')) ctx.listo();
      } },

      /* 4 · cuánto vale cada opción: la herramienta, nombrada después del reto 4 */
      { id: 'valor', titulo: 'CUANTO VALE CADA OPCION', render: function (ctx, cuerpo) {
        ctx.p('Imagina que el equipo enfrenta esta misma jugada 100 veces y siempre hace lo mismo. Si siempre patea, suma 3 puntos casi cada vez: unos 300 puntos en los 100 intentos, 3 por intento.');
        ctx.p('Haz la misma cuenta para ir por el touchdown: cuántas veces anota en 100 intentos, cuántos puntos suma en total y cuántos le tocan a cada intento.');
        ctx.calculadora();
        var control = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        ctx.reto({ id: 'reto_puntos_ir', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (puntos por intento, con dos decimales)',
          pregunta: '¿Cuántos puntos por intento da ir por el touchdown? Usa 7 puntos por touchdown y escribe dos decimales.',
          pista: 'En 100 intentos anota 45 veces y cada vez suma 7. Divide ese total entre los 100 intentos.',
          alResponder: function () { mover(); }, alSaltar: function () { mover(); } });
        cuerpo.appendChild(control); cuerpo.appendChild(r4); cuerpo.appendChild(nom);
        function mover() {
          if (control.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'MUEVE LA PROBABILIDAD'));
          t.appendChild(ctx.el('p', null, 'Las cifras de la tabla son promedios de toda la liga. Tu equipo puede anotar desde la yarda 2 más o menos seguido que eso. Mueve la probabilidad y mira cómo cambia lo que vale cada opción por intento.'));
          var b = balanza({ max: 7, alt: 'Puntos por intento de cada opción, con la misma escala de 0 a 7.' });
          t.appendChild(b.svg);
          deslizador(ctx, t, { clave: 'p', control: 'umbral', modo: function () { return 'jugada'; }, alCambiar: function (p) {
            b.pintar({ patear: GC_JUGADA, ir: p * TD_JUGADA, ocultarIr: Math.round(p * 100) === 45 && !ctx.S.retos.reto_puntos_ir });
          } });
          control.appendChild(t);
          ctx.reto({ id: 'reto_desde_cuanto', titulo: '★★ RETO 4', dificultad: 2, tipo: 'numero', dentro: r4, etiqueta: 'Tu respuesta (por ciento, sin el signo)',
            pregunta: 'Mueve la probabilidad hasta que la decisión cambie. Con estos tres números (7, 3 y la probabilidad), ¿desde qué probabilidad de anotar conviene ir por el touchdown? Escríbela en por ciento, redondeada a entero.',
            pista: 'Busca dónde las dos barras miden lo mismo: probabilidad × 7 = 3.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Lo que calculaste se llama <b>valor esperado</b>: lo que vale una opción en promedio si la repitieras muchas veces. Se obtiene multiplicando cada resultado por su probabilidad y sumando: para ir, ' + dos(P45) + ' × 7 más ' + dos(1 - P45) + ' × 0; para patear, casi 1 × 3.',
            'La probabilidad donde las dos opciones valen lo mismo es el <b>punto de equilibrio</b>, o <b>umbral de decisión</b>: de un lado conviene una opción y del otro, la otra. Comparar tu probabilidad con el umbral dice qué decidir sin rehacer toda la cuenta.',
            'Mira qué tan lejos quedó el umbral de la probabilidad de la liga. Si están cerca, un error pequeño al estimar la probabilidad voltea la decisión; si están lejos, no. Guarda esa idea: vuelve en dos secciones.'], null, nom);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_puntos_ir')) mover();
        if (hecho(ctx, 'reto_desde_cuanto')) nombrar();
      } },

      /* 5 · el encargo y el informe del asistente (trae un error plantado; la clave vive en la base) */
      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('El entrenador quiere, para la banca, una tarjeta con lo que vale por intento cada opción en la cuarta y gol desde la yarda 2. Se la vas a pedir al asistente, pero primero escribe el encargo: lo que no pidas, no lo va a cuidar.');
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
          var suyoTD = 6, irSuyo = P45 * suyoTD;
          var aviso = ctx.el('p'); aviso.innerHTML = 'Esto entregó el asistente. <b>Puede tener un error.</b> Revísalo antes de usarlo.'; informe.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, '«Tarjeta para la banca: cuarta y gol en la yarda 2, al principio del partido.»'));
          pz.appendChild(ctx.tabla(['OPCION', 'PROBABILIDAD', 'PUNTOS SI SALE', 'POR INTENTO'],
            [['Patear', '1.00', String(GC_JUGADA), dos(GC_JUGADA)], ['Ir por el touchdown', dos(P45), String(suyoTD), dos(irSuyo)]],
            { caja: 'Tabla del informe del asistente' }));
          pz.appendChild(ctx.el('p', null, '«Recomendación: patear el gol de campo. Vale ' + dos(GC_JUGADA - irSuyo) + ' puntos más por intento y casi nunca falla.»'));
          informe.appendChild(pz);
          informe.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); informe.appendChild(acc);
          var lib = ctx.libreta(notas, informe);
          function anotar(a, t) { if (notas.indexOf(t) < 0) { notas.push(t); ctx.registrar('comprobacion', { accion: a, texto: t }); } lib.anotar(t); }
          ctx.boton('COMPARAR CON TU RETO 3', function () { anotar('reto', 'El informe dice ' + dos(irSuyo) + ' puntos por intento para ir. Lo comparo con mi cuenta del reto 3.'); }, 'sec', acc);
          ctx.boton('REVISAR LA PROBABILIDAD', function () { anotar('prob', 'El informe usa ' + dos(P45) + ' para el touchdown: la misma cifra de la tabla de la yarda 2.'); }, 'sec', acc);
          ctx.boton('REVISAR EL GOL DE CAMPO', function () { anotar('gol', 'El informe cuenta el gol de campo como ' + GC_JUGADA + ' puntos casi seguros, igual que la tabla.'); }, 'sec', acc);
          ctx.boton('PREGUNTAR COMO LO CALCULO', function () { anotar('como', 'El asistente responde: «Según el glosario de la liga, un touchdown vale 6 puntos: ' + dos(P45) + ' × 6 = ' + dos(irSuyo) + '. Gol de campo: 1 × 3 = 3.00».'); }, 'sec', acc);
          ctx.reto({ id: 'reto_error_punto_extra', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: informe,
            pregunta: 'Compara el informe con tus cuentas. ¿Dónde está el error del asistente?',
            opciones: ['Cuenta el touchdown como 6 puntos y deja fuera el punto extra, que casi siempre entra',
              'Toma 45 de cada 100 para el touchdown, y esa cifra es de la yarda 1 y no de la yarda 2',
              'Cuenta el gol de campo como seguro, y desde la yarda 2 falla una de cada cuatro veces',
              'No tiene ningún error: los puntos, la probabilidad y la recomendación cuadran',
              'Ninguno: trae dos decimales, una tabla y un sello, así que alguien ya lo revisó'],
            pista: 'Compara, renglón por renglón, la tabla del informe con la tabla de las cifras de la yarda 2.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); abrir(); }
        if (hecho(ctx, 'reto_error_punto_extra')) ctx.listo();
      } },

      /* 6 · lo que sigue después de la jugada: el número que faltaba, y la verificación */
      { id: 'despues', titulo: 'LO QUE SIGUE', render: function (ctx, cuerpo) {
        ctx.p('Hasta aquí contaste solo los puntos de esta jugada. Pero el partido sigue, y cada resultado deja al rival en un lugar distinto de la cancha.');
        ctx.p('Si anotas, con gol de campo o con touchdown, tu equipo hace la patada de salida y el rival empieza a atacar. Recibir esa patada vale para el rival, en promedio, cerca de 0.62 puntos: lo mismo que empezar en su propia yarda 27.');
        ctx.p('Si vas por el touchdown y fallas, el rival recibe el balón pegado a su portería, cerca de su yarda 2. Desde ahí suele terminar entregando puntos o buena posición: para ti, eso vale cerca de 1.5 puntos.');
        ctx.aviso('<b>De dónde salen.</b> El 0.62 lo estimó el mismo estudio con esas tres temporadas. El 1.5 es una cuenta nuestra con sus cifras: el estudio no lo publica solo. Las dos están en las fuentes del caso.');
        cuerpo.appendChild(ctx.tabla(['QUE PASA', 'PUNTOS DE LA JUGADA', 'LO QUE SIGUE', 'TOTAL PARA TI'], [
          ['Pateas y anotas', '3', '− 0.62 (el rival recibe la patada)', String(GC_NETO)],
          ['Vas y anotas', '6.98 (touchdown y punto extra)', '− 0.62 (el rival recibe la patada)', String(TD_NETO)],
          ['Vas y fallas', '0', '+ 1.5 (el rival arranca en su yarda 2)', String(FALLA)]],
          { caja: 'Lo que vale cada resultado contando lo que sigue' }));
        ctx.calculadora();
        var raya = ctx.el('div'), r7 = ctx.el('div'), nom = ctx.el('div'), verif = ctx.el('div'); verif.style.display = 'grid'; verif.style.gap = '14px';
        ctx.reto({ id: 'reto_diferencia_completa', titulo: '★★ RETO 6', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (puntos por intento, con un decimal)',
          pregunta: 'Con los totales de la tabla y 45 de cada 100, ¿cuántos puntos más por intento vale ir por el touchdown que patear? Escribe un decimal.',
          pista: 'Ir: la probabilidad de anotar por el total de anotar, más la probabilidad de fallar por el total de fallar. Patear: su total. Resta.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(raya); cuerpo.appendChild(r7); cuerpo.appendChild(nom); cuerpo.appendChild(verif);
        function mostrar() {
          if (raya.childNodes.length) return;
          var d = ctx.datos; d.modo = d.modo || 'sigue';
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA RAYA SE MUEVE'));
          t.appendChild(ctx.el('p', null, 'El mismo control de antes, ahora con dos formas de contar. Cambia de una a otra y busca dónde queda la raya entre patear e ir.'));
          var b = balanza({ max: 7, alt: 'Puntos por intento de cada opción, con la misma escala de 0 a 7.' }), lect = ctx.el('p', 'nota'), p = 0.45;
          lect.setAttribute('role', 'status');
          function pintar() {
            var sigue = d.modo === 'sigue', vP = sigue ? GC_NETO : GC_JUGADA, vT = sigue ? TD_NETO : TD_JUGADA, vF = sigue ? FALLA : 0;
            b.pintar({ patear: vP, ir: p * vT + (1 - p) * vF });
            var u = (vP - vF) / (vT - vF);
            lect.textContent = (sigue ? 'Contando lo que sigue' : 'Solo con los puntos de la jugada') + ', la raya entre patear e ir queda cerca de ' + Math.round(u * 100) + ' de cada 100 intentos.';
          }
          ctx.opciones({ lista: [['jugada', 'Solo los puntos de la jugada'], ['sigue', 'Contando lo que sigue']], clave: 'modo', clase: 'zonas', etiqueta: 'Cómo contar', dentro: t,
            alCambiar: function (v) { if (!v[0]) { d.modo = 'sigue'; ctx.guardar(); } pintar(); } });
          t.appendChild(b.svg);
          deslizador(ctx, t, { clave: 'p2', control: 'umbral', modo: function () { return d.modo; }, alCambiar: function (x) { p = x; pintar(); } });
          t.appendChild(lect);
          raya.appendChild(t);
          ctx.reto({ id: 'reto_que_cambia', titulo: '★★ RETO 7', dificultad: 2, tipo: 'opcion', dentro: r7,
            pregunta: 'Supón que tu equipo anota desde la yarda 2 solo 30 de cada 100 veces. Contando lo que sigue, ¿qué cambia en la decisión?',
            opciones: ['Nada: ir por el touchdown sigue valiendo más que patear', 'Cambia: con 30 de cada 100 ya conviene patear el gol',
              'Cambia: con 30 de cada 100 da exactamente igual cualquiera', 'Nada: con cualquier probabilidad conviene ir por el touchdown'],
            pista: 'Pon el control en 30 con «Contando lo que sigue» y lee de qué lado de la raya quedas.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta nombre'); t.appendChild(ctx.el('h3', null, 'EL NUMERO QUE CAMBIA LA DECISION'));
          var p1 = ctx.el('p'); p1.innerHTML = 'Mover un número para ver cuánto tiene que cambiar antes de que cambie la decisión se llama <b>análisis de sensibilidad</b>.'; t.appendChild(p1);
          t.appendChild(ctx.el('p', null, 'Con los puntos de la jugada, la raya quedaba tan cerca de 45 que afinar la probabilidad importaba mucho. Contando lo que sigue, la raya baja tanto que la decisión casi no depende de esa probabilidad: el número que cambiaba la decisión no estaba en la jugada, estaba en lo que pasa después.'));
          t.appendChild(ctx.el('p', null, 'Antes de pedir más datos, pregunta qué decisión cambiaría con ellos. Si ninguna, ese trabajo puede esperar.'));
          nom.appendChild(t);
          ctx.verificacion({ texto: 'Escribe dos comprobaciones de tus cuentas o del informe del asistente: qué revisaste y qué encontraste. Que no salgan de la misma cuenta.', dentro: verif });
        }
        if (hecho(ctx, 'reto_diferencia_completa')) mostrar();
        if (hecho(ctx, 'reto_que_cambia')) nombrar();
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('El entrenador espera tu respuesta por los audífonos. Lo que hacían de verdad los equipos en esta jugada viene después de que firmes.');
        var OPC = ['Ir por el touchdown: aunque falle, el rival arranca pegado a su portería',
          'Patear el gol de campo: tres puntos casi seguros no se dejan escapar',
          'Ir solo si mi equipo anota desde la 2 más seguido que el promedio',
          'Patear, porque fallar tan cerca desanima al equipo el resto del juego'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Lo que le dices al entrenador' });
        ctx.campo({ id: 'frase', etiqueta: 'Tu recomendación al entrenador, en una frase', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'umbral', etiqueta: '¿Qué número tendría que cambiar, y hasta dónde, para que cambiaras de decisión?', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige qué le dices al entrenador y escribe tu frase. Nadie firma por ti.'; return; }
          var texto = 'Mi decisión: ' + o + '. En una frase: ' + d.frase.trim().replace(/\.+$/, '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. El número que cambiaría mi decisión: ' + (d.umbral || '');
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
        ctx.verificado('LA CUARTA Y GOL · VERIFICADO', [
          ['EL ESTUDIO', 'David Romer, economista de la Universidad de California en Berkeley, publicó en 2006 «Do Firms Maximize? Evidence from Professional Football» («¿Las empresas maximizan? Evidencia del futbol profesional») en el Journal of Political Economy. Usó las jugadas de las temporadas regulares de 1998, 1999 y 2000 de la NFL, más de 700 partidos, y solo el primer cuarto, para que el marcador y el reloj no pesaran.'],
          ['LO QUE HACIAN', 'En la cuarta y gol desde la yarda 2, los equipos intentaron el gol de campo las nueve veces que estuvieron ahí en su muestra. Según sus cuentas, ir por el touchdown valía cerca de 3.7 puntos y patear cerca de 2.4; convenía ir desde 18 de cada 100, y la probabilidad real era cerca de 45. Ir subía cerca de tres puntos porcentuales la probabilidad de ganar.'],
          ['EN TODO EL CAMPO', 'No era solo esa jugada. En las 1,068 cuartas oportunidades en que convenía ir, los equipos patearon 959 veces. En las 1,604 en que convenía patear, fueron por la primera solo 9 veces: el error iba casi siempre hacia el mismo lado.'],
          ['CUANTO VALIA', 'Romer estimó que decidir bien en el primer cuarto valía cerca de 0.23 puntos por partido y, en el partido completo, unos 2.1 puntos porcentuales más de probabilidad de ganar: «un poco más de una victoria adicional cada tres temporadas». Lo llamó un efecto modesto, aunque no trivial.'],
          ['POR QUE', 'Probó explicaciones. La aversión al riesgo de siempre no alcanza para explicarlo y no encontró evidencia de que una jugada mala desanime al equipo después. Pueden pesar los incentivos de quien decide y la costumbre de decidir por experiencia e intuición en vez de hacer la cuenta. No lo resolvió: escribió que la evolución de la estrategia daría la evidencia.'],
          ['LO QUE PASO DESPUES', 'En 2025, con una semana por jugar, los equipos de la NFL ya habían ido por la cuarta oportunidad 837 veces, la cifra más alta de su historia, y la habían convertido 462 veces, más del doble que las 223 de 2017 (Associated Press). La AP dice que la analítica contribuyó; no fue la única causa.'],
          ['LO QUE NO SE SABE', 'Las cifras son promedios del primer cuarto, no de un equipo contra un rival concreto. Como casi nadie iba por la cuarta, la probabilidad de lograrlo se estimó con 4,733 terceras oportunidades. El 1.5 que vale fallar es una cuenta nuestra: lo despejamos de sus propias cifras (su raya de 18 y sus 3.7 y 2.4), así que tu raya cerca de 18 coincide con la suya por construcción, no como una prueba aparte.'],
          ['MITOS', 'Romer dijo que siempre hay que ir (en 1,604 casos convenía patear) · Si la jugada falló, la decisión fue mala (una decisión se juzga por lo que vale en promedio con lo que se sabía, no por un resultado) · Los entrenadores no sabían sumar (pesan incentivos y costumbre) · El artículo cambió la NFL de inmediato (los récords de intentos llegan casi dos décadas después y con varias causas)']]);
        ctx.h3('LO QUE CONVENIA Y LO QUE HICIERON');
        ctx.barras({ categorias: ['Convenía ir (1,068)', 'Convenía patear (1,604)'],
          series: [{ nombre: 'Patearon', color: 'var(--comal)', valores: [959, 1595] }, { nombre: 'Fueron por la primera', color: 'var(--anil)', valores: [109, 9] }],
          pie: 'Cuartas oportunidades del primer cuarto, temporadas 1998 a 2000, según lo que convenía en promedio (Romer, 2006, p. 354). La escala empieza en cero.' });
        ctx.h3('CUARTAS CONVERTIDAS EN TODA LA TEMPORADA');
        ctx.barras({ categorias: ['2017', '2025'], series: [{ nombre: 'Convertidas', color: 'var(--anil)', valores: [223, 462] }],
          pie: 'Toda la NFL. La de 2025 es con una semana por jugar (Associated Press, 31 de diciembre de 2025). La escala empieza en cero.' });
        var m = /^Mi decisión: (.+?)\. En una frase/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Con los tres números de la jugada, ir ganaba por poco y la decisión parecía un volado. El número que faltaba no estaba en la jugada: qué pasa después. Con él, la raya bajó tanto que patear dejó de tener sentido en esa jugada, y aun así los equipos pateaban siempre.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · laboratorio: tu propia cuarta y la raya en todo el campo */
      { id: 'laboratorio', titulo: 'LABORATORIO', render: function (ctx, cuerpo) {
        var d = ctx.datos;
        if (d.lp == null) { d.lp = 45; d.lt = TD_NETO; d.lg = GC_NETO; d.lf = FALLA; }
        ctx.h3('TU PROPIA CUARTA');
        ctx.p('Cambia los números y mira dónde queda la raya. Empieza con una de las dos formas de contar y después muévelos a tu gusto.');
        var zona = ctx.el('div'), marc = ctx.el('dl', 'marcador'), frase = ctx.el('p', 'frase'); frase.setAttribute('role', 'status');
        var b = balanza({ max: 8, alt: 'Laboratorio: puntos por intento de patear y de ir, con la misma escala de 0 a 8.' });
        var CTRL = [['lp', 'Probabilidad de anotar (de cada 100)', 0, 100, 1], ['lt', 'Puntos si anotas el touchdown', 0, 8, 0.1], ['lg', 'Puntos si pateas el gol de campo', 0, 4, 0.1], ['lf', 'Puntos si fallas el intento', -3, 3, 0.1]];
        var ins = {}, temp = null, ultimo = null;
        var pres = ctx.el('div', 'acciones'); cuerpo.appendChild(pres);
        ctx.boton('SOLO LA JUGADA', function () { d.lt = TD_JUGADA; d.lg = GC_JUGADA; d.lf = 0; sync(); }, 'sec', pres);
        ctx.boton('CONTANDO LO QUE SIGUE', function () { d.lt = TD_NETO; d.lg = GC_NETO; d.lf = FALLA; sync(); }, 'sec', pres);
        CTRL.forEach(function (c) {
          var l = ctx.el('label', 'campo'), sp = ctx.el('span'); l.appendChild(sp);
          var r = document.createElement('input'); r.type = 'range'; r.min = c[2]; r.max = c[3]; r.step = c[4]; r.value = d[c[0]]; r.style.minHeight = '44px'; r.style.width = '100%';
          r.addEventListener('input', function () { d[c[0]] = Math.round(+r.value * 10) / 10; ctx.guardar(); pintar(); });
          l.appendChild(r); cuerpo.appendChild(l); ins[c[0]] = [r, sp, c[1]];
        });
        zona.appendChild(b.svg); cuerpo.appendChild(zona); cuerpo.appendChild(marc); cuerpo.appendChild(frase);
        function sync() { CTRL.forEach(function (c) { ins[c[0]][0].value = d[c[0]]; }); ctx.guardar(); pintar(); }
        function pintar() {
          CTRL.forEach(function (c) { ins[c[0]][1].textContent = c[1] + ': ' + (c[0] === 'lp' ? d.lp : (+d[c[0]]).toFixed(1)); });
          var p = d.lp / 100, ir = p * d.lt + (1 - p) * d.lf;
          b.pintar({ patear: d.lg, ir: ir });
          var u = d.lt > d.lf ? (d.lg - d.lf) / (d.lt - d.lf) : null;
          var txt = u == null ? 'sin raya' : u <= 0 ? 'siempre conviene ir' : u >= 1 ? 'nunca conviene ir' : 'arriba de cerca de ' + Math.round(u * 100) + ' de cada 100';
          marc.innerHTML = '<div><dt>IR CONVIENE</dt><dd>' + txt + '</dd></div><div><dt>DIFERENCIA POR INTENTO</dt><dd>' + (ir - d.lg >= 0 ? '+' : '') + (ir - d.lg).toFixed(2) + '</dd></div>';
          frase.textContent = u != null && u > 0 && u < 1 ? (Math.abs(p - u) < 0.08 ? 'Tu probabilidad está pegada a la raya: un error pequeño al estimarla voltea la decisión.' : 'Tu probabilidad queda lejos de la raya: afinarla casi no cambia la decisión.') : 'Prueba otros números: con estos, la probabilidad no decide nada.';
          var clave = [d.lp, d.lt, d.lg, d.lf].join('·');
          if (clave !== ultimo) { ultimo = clave; clearTimeout(temp); temp = setTimeout(function () { ctx.registrar('laboratorio', { p: d.lp, anotar: d.lt, patear: d.lg, fallar: d.lf }); }, 10000); }
        }
        pintar();

        ctx.h3('LA RAYA EN TODO EL CAMPO');
        ctx.p('Romer hizo la misma cuenta, con lo que sigue, en cada zona del campo. Estas son las distancias por avanzar con las que, en promedio, convenía ir por la primera en vez de patear. Elige una zona.');
        var mapa = ctx.el('div'), lectura = ctx.el('p', 'nota'); lectura.setAttribute('role', 'status');
        d.zona = d.zona || 'propia';
        ctx.opciones({ lista: ZONAS.map(function (z) { return [z[0], z[1]]; }), clave: 'zona', clase: 'zonas', etiqueta: 'Zona del campo',
          alCambiar: function (v) { if (!v[0]) d.zona = 'propia'; ctx.guardar(); dibujar(); } });
        cuerpo.appendChild(mapa); cuerpo.appendChild(lectura);
        function dibujar() {
          var z = ZONAS.filter(function (x) { return x[0] === d.zona; })[0] || ZONAS[0];
          mapa.innerHTML = ''; mapa.appendChild(campo(z[0]));
          lectura.textContent = z[1] + ': ir convenía ' + (z[0] === '5' ? 'con cualquier distancia por avanzar.' : 'con ' + z[2] + ' por avanzar o menos.') + ' En esos años, con 1 yarda por avanzar, los equipos solían patear en casi todo el campo.';
        }
        dibujar();
        ctx.p('Solo se dibujan las zonas que el artículo publica; entre una y otra no inventamos valores.', 'nota');
        ctx.listo();
      } },

      /* 10 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Números inventados para practicar. Don Juan piensa poner un puesto los domingos en el tianguis. Montarlo cuesta 600 pesos, llueva o no. Si el domingo es bueno, el puesto deja 2,000 pesos ya descontada la comida; si llueve, deja 200.');
        cuerpo.appendChild(ctx.tabla(['DOMINGO', 'LO QUE DEJA EL PUESTO'], [['Bueno', '2,000 pesos'], ['Con lluvia', '200 pesos'], ['Montarlo, siempre', '600 pesos de costo']],
          { caja: 'El puesto del domingo (números inventados)' }));
        ctx.calculadora();
        ctx.reto({ id: 'reto_taqueria_domingo', titulo: '★ RETO 8', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (por ciento, sin el signo)',
          pregunta: '¿Desde qué probabilidad de domingo bueno le conviene a Don Juan poner el puesto? Escríbela en por ciento, redondeada a entero.',
          pista: 'Busca la probabilidad con la que lo que deja el puesto en promedio (bueno y con lluvia, cada uno por su probabilidad) da justo los 600 pesos que cuesta montarlo.',
          alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '7.10', pregunta: 'Piensa en una decisión de tu trabajo o tu negocio que se toma «porque así se hace». <b>¿Qué decisión cambiaría</b> si hicieras la cuenta? Escribe qué vale cada opción en promedio, desde qué probabilidad cambiaría y qué número falta en la cuenta de siempre.',
          etiqueta: 'Mi decisión: la costumbre, la cuenta y el número que la cambiaría',
          frase: '¿Qué decisión cambia con esto? Antes de seguir la costumbre, calcula cuánto vale cada opción y busca qué número, si cambiara, cambiaría tu decisión.',
          siguiente: ['../8-8/', 'La marca'] });
        ctx.desplegable('Glosario', ['Cuarta oportunidad: el último intento de una serie de cuatro para avanzar 10 yardas; si no se avanza, el balón pasa al rival.',
          'Gol de campo: patear el balón entre los postes; vale 3 puntos.',
          'Punto extra: la patada corta después de un touchdown; vale 1 punto.',
          'Patada de salida: la patada con la que el equipo que anotó entrega el balón al rival.',
          'Valor esperado: lo que vale una opción en promedio; cada resultado por su probabilidad, sumados.',
          'Punto de equilibrio o umbral de decisión: la probabilidad en la que dos opciones valen lo mismo.',
          'Análisis de sensibilidad: mover un número para ver cuánto tiene que cambiar antes de que cambie la decisión.',
          'Decisión y resultado: una buena decisión puede salir mal; se juzga por lo que valía con lo que se sabía.']);
        ctx.desplegable('Fuentes', [
          ['https://eml.berkeley.edu/~dromer/papers/JPE_April06.pdf', 'Romer, D. (2006). Do Firms Maximize? Evidence from Professional Football. Journal of Political Economy 114(2): 340-365 (versión del autor).'],
          ['https://ideas.repec.org/a/ucp/jpolec/v114y2006i2p340-365.html', 'Ficha del artículo de Romer en IDEAS/RePEc.'],
          ['https://operations.nfl.com/learn-the-game/nfl-basics/terms-glossary/', 'NFL Football Operations: glosario (cuatro oportunidades, touchdown, punto extra y gol de campo).'],
          ['https://www.foxsports.com/articles/nfl/nfls-fourthdown-revolution-and-new-rules-lead-to-recordlow-punts-in-2025', 'Associated Press (31 de diciembre de 2025): los intentos y las conversiones en cuarta oportunidad de 2025 y de 2017.'],
          ['https://github.com/nflverse/nflreadr/', 'nflreadr (nflverse): por qué el caso no copia jugadas sueltas (los datos no tienen licencia abierta).'],
          ['https://github.com/jcval94/mvp-ds-course/tree/main/casos/data/cuarta-oportunidad-nfl', 'Las cifras del caso con su fuente y su página, y la cuenta del valor de fallar.']
        ]);
      } }
    ]
  };
})();
