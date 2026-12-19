/* Caso 8.4 · El premio de Netflix — caso MIXTO (docs/PAGINA_O_COLAB.md, regla 2d: entrenar y validar un modelo).
   Esta página lleva el expediente, la apuesta, las primeras calificaciones de una película y las que no había visto, y
   termina con UNA estafeta de ida a un cuaderno corto de Colab (~25 min) donde el alumno entrena una línea base y un
   modelo complejo con 921,398 calificaciones, revisa la cuenta de un asistente, firma y ve la revelación
   (docs/casos-pagina/8-4-netflix-prize.md). Caso principal de la clase 15. Hábito: ¿alcanza con algo simple?
   DATOS REALES (datos.js = casos/data/netflix-prize/): las 12 primeras calificaciones de The Martian (2015) en
   MovieTweetings (Simon Dooms, licencia MIT) y las cifras del concurso de Netflix, con fuente. Las claves de los retos
   viven solo en la base. Regla: la herramienta se usa aquí con las manos (medir la regla con las cuatro calificaciones que
   no había visto) y se nombra en Colab, después de su reto; su nombre no aparece en esta página. Sin víctimas. */
(function () {
  'use strict';
  /* Enlace del cuaderno de Colab cuando el autor lo publique en Drive. Vacío: la estafeta dice «Cuaderno en preparación». */
  var CUADERNO_URL = '';
  var D = window.DatosNetflix, CAL = D.calificaciones, K = D.cifras;
  /* La regla de la página: el promedio de las ocho primeras (lo calcula la página para dibujarla después del reto 1). */
  var PRIMERAS = CAL.filter(function (c) { return c.tramo === 'primeras_8'; });
  var REGLA = PRIMERAS.reduce(function (s, c) { return s + c.c; }, 0) / PRIMERAS.length;
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var pct = function (e) { return (100 * (K.cinematch_test - e) / K.cinematch_test).toFixed(1); };

  /* Las calificaciones como barras (escala fija de 0 a 10). o.ver: cuántas se ven (8 o 12); o.regla: el valor que predice
     la regla (línea punteada y, en las que se ven, lo que se aleja cada una); o.cifras: rotular el error de las primeras 8. */
  function grafica(o) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    var X0 = 40, PASO = 22, Y0 = 136, U = 11, H = 172;
    var y = function (v) { return Y0 - v * U; };
    svg.setAttribute('viewBox', '0 0 320 ' + H); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Calificaciones de The Martian, en orden de llegada: ' +
      CAL.slice(0, o.ver).map(function (c) { return c.c; }).join(', ') + (o.ver < CAL.length ? ', y ' + (CAL.length - o.ver) + ' tapadas' : '') +
      (o.regla != null ? '. Línea punteada: tu regla predice ' + o.regla + ' para todas.' : '.') + ' La misma información está en la tabla.');
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    var s = '<rect width="320" height="' + H + '" fill="var(--tq-papel)"/>';
    [0, 5, 10].forEach(function (v) {
      s += '<rect x="' + (X0 - 6) + '" y="' + y(v) + '" width="' + (12 * PASO + 8) + '" height="1" fill="var(--tq-papel-sombra)"/>' +
        '<text x="' + (X0 - 10) + '" y="' + (y(v) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">' + v + '</text>';
    });
    var corte = X0 + 8 * PASO - 4;
    s += '<rect x="' + corte + '" y="14" width="1" height="' + (Y0 - 10) + '" fill="var(--tq-salsa)"/>' +
      '<text x="' + (corte + 4) + '" y="12" font-size="11" fill="var(--tq-salsa)">despues</text>';
    CAL.forEach(function (c, i) {
      var x = X0 + i * PASO, ve = i < o.ver;
      if (ve) {
        s += '<rect x="' + x + '" y="' + y(c.c) + '" width="14" height="' + (c.c * U) + '" fill="var(--tq-anil)"/>' +
          '<text x="' + (x + 7) + '" y="' + (y(c.c) - 3) + '" font-size="11" text-anchor="middle" fill="var(--tq-tinta)">' + c.c + '</text>';
      } else {
        s += '<rect x="' + x + '" y="' + y(10) + '" width="14" height="' + (10 * U) + '" fill="var(--tq-papel-sombra)" opacity=".6"/>' +
          '<text x="' + (x + 7) + '" y="' + y(5) + '" font-size="13" text-anchor="middle" fill="var(--tq-tinta)">?</text>';
      }
      s += '<text x="' + (x + 7) + '" y="' + (Y0 + 14) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + c.orden + '</text>';
      if (ve && o.regla != null && c.c !== o.regla) {
        var a = Math.min(y(c.c), y(o.regla)), b = Math.max(y(c.c), y(o.regla));
        s += '<rect x="' + (x + 15) + '" y="' + a + '" width="3" height="' + (b - a) + '" fill="var(--tq-salsa)"/>';
      }
      if (ve && o.cifras && i < 8 && o.regla != null) {
        s += '<text x="' + (x + 7) + '" y="' + (Y0 - 3) + '" font-size="11" text-anchor="middle" fill="var(--tq-crema)">' + Math.abs(c.c - o.regla) + '</text>';
      }
    });
    if (o.regla != null) {
      for (var k = X0 - 4; k < X0 + 12 * PASO; k += 6) s += '<rect x="' + k + '" y="' + (y(o.regla) - 1) + '" width="4" height="2" fill="var(--tq-comal)"/>';
    }
    s += '<text x="' + (X0 + 6 * PASO) + '" y="' + (Y0 + 30) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">orden de llegada (12 sep a 2 oct de 2015)</text>';
    svg.innerHTML = s; return svg;
  }
  function tablaCal(ctx, dentro, n) {
    var d = document.createElement('details'); d.className = 'mas';
    d.appendChild(ctx.el('summary', null, 'Ver las calificaciones como tabla'));
    d.appendChild(ctx.tabla(['#', 'Fecha y hora (UTC)', 'Calificación (0 a 10)'],
      CAL.slice(0, n).map(function (c) { return [String(c.orden), c.fecha, String(c.c)]; }), { caja: 'Calificaciones de The Martian' }));
    dentro.appendChild(d); return d;
  }

  window.CASO_PAGINA = {
    id: '8.4', version: 'pagina-1.0', titulo: 'EL PREMIO DE NETFLIX', intro: './', minutos: 15,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx, cuerpo) {
        ctx.p('Septiembre de 2009. El cheque ya se entregó, y en Netflix queda una pregunta práctica: qué hacer con el sistema que ganó. Vas a decidir lo mismo, con calificaciones reales que sí se pueden abrir.');
        ctx.expediente([['LA TABLA DE POSICIONES', 'El error con el que se decidía el premio: menos es mejor. Cinematch, el sistema de Netflix, empezó en ' +
            K.cinematch_test + '; el ganador llegó a ' + K.ganador_test + '. La tabla completa está abajo.'],
          ['LAS CALIFICACIONES QUE SÍ PUEDES ABRIR', 'Las del concurso no se pueden repartir: sus reglas lo prohibían sin permiso de Netflix. Usarás MovieTweetings: ' +
            ctx.fmt(K.mt_calificaciones) + ' calificaciones reales, de 0 a 10, que ' + ctx.fmt(K.mt_personas) + ' personas publicaron en tuits sobre ' +
            ctx.fmt(K.mt_peliculas) + ' películas, de 2013 a 2021.'],
          ['LA DECISIÓN', 'Un sistema que ya funciona y otro que se equivoca menos. Cuál pondrías a funcionar lo firmas al final, después de medirlos.']]);
        ctx.p('<b>La tabla de posiciones del concurso</b> (error en las calificaciones con las que Netflix decidía el premio):');
        cuerpo.appendChild(ctx.tabla(['Año', 'Sistema', 'Error', 'Menos error que Cinematch'], [
          ['2006', 'Cinematch (Netflix)', String(K.cinematch_test), '—'],
          ['2007', 'Primer premio de avance', String(K.avance_2007_test), pct(K.avance_2007_test) + ' %'],
          ['2008', 'Segundo premio de avance', String(K.avance_2008_test), pct(K.avance_2008_test) + ' %'],
          ['2009', 'Gran premio (meta: ' + K.meta_test + ')', String(K.ganador_test), K.mejora_ganador + ' %']], { caja: 'Tabla de posiciones del concurso' }));
        ctx.desplegable('¿Qué mide el error del concurso?', ['Error del concurso: para cada calificación que un sistema intenta adivinar, la diferencia entre lo que predijo y lo que la persona puso. El concurso elevaba esas diferencias al cuadrado, las promediaba y sacaba raíz. Un error de 0.95 quiere decir que, típicamente, el sistema fallaba por casi una estrella de cinco.']);
        ctx.aviso('<b>Datos reales.</b> Las calificaciones del caso son de MovieTweetings (Simon Dooms, Universidad de Gante, licencia MIT): tuits que la app de IMDb publicaba cuando alguien calificaba una película. No son clientes de Netflix y la escala es otra (de 0 a 10), pero el problema es el mismo: adivinar qué calificación le pondrá alguien a una película.');
        ctx.desplegable('Fuentes', [['https://www.cs.uic.edu/~liub/KDD-cup-2007/proceedings/The-Netflix-Prize-Bennett.pdf', 'Bennett, J. y Lanning, S. (2007). The Netflix Prize. KDD Cup 2007 (el servicio, el concurso y la regla del promedio de cada película)'],
          ['https://code.jsoftware.com/wiki/NYCJUG/2006-11-14/NetflixPrizeRules.txt', 'Reglas del Netflix Prize, 2006 (premio, error de Cinematch, meta, uso de los datos)'],
          ['https://www.asc.ohio-state.edu/statistics/dmsl/Feuerverger_2012.pdf', 'Feuerverger, A., He, Y. y Khatri, S. (2012). Statistical Science 27(2) (la tabla de posiciones)'],
          ['https://github.com/sidooms/MovieTweetings', 'Dooms, S. MovieTweetings, licencia MIT (las calificaciones del caso)']]);
      } },

      /* 2 · la apuesta, antes de ver datos */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'Dos máquinas sobre una mesa: la del sistema de hoy, con una luz encendida, y la del sistema ganador, con un moño. Entre las dos, un signo de interrogación.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-pared)"/><rect y="44" width="160" height="16" fill="var(--tq-madera)"/><rect y="44" width="160" height="2" fill="var(--tq-madera-clara)"/>';
        [[18, 'HOY', 'var(--tq-anil-gris)'], [104, 'GANADOR', 'var(--tq-anil)']].forEach(function (m) {
          s += '<rect x="' + m[0] + '" y="14" width="38" height="30" fill="' + m[2] + '"/><rect x="' + m[0] + '" y="14" width="38" height="2" fill="var(--tq-cielo)"/>';
          for (var l = 0; l < 4; l++) s += '<rect x="' + (m[0] + 4) + '" y="' + (20 + l * 5) + '" width="22" height="2" fill="var(--tq-tinta)"/><rect x="' + (m[0] + 30) + '" y="' + (20 + l * 5) + '" width="3" height="2" fill="var(--tq-luz)"/>';
          s += '<text x="' + (m[0] + 19) + '" y="11" font-size="5.5" text-anchor="middle" fill="var(--tq-crema)" font-family="Press Start 2P, monospace">' + m[1] + '</text>';
        });
        /* El moño va sobre el borde de arriba de la máquina ganadora, debajo del rótulo, para no tapar sus letras. */
        s += '<rect x="117" y="13" width="12" height="3" fill="var(--tq-salsa)"/><rect x="121" y="12" width="4" height="5" fill="var(--tq-salsa)"/>';
        s += '<text x="80" y="36" font-size="14" text-anchor="middle" fill="var(--tq-comal)" font-family="Press Start 2P, monospace">?</text>';
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Antes de ver datos: el ganador se equivoca 10 % menos que el sistema que ya funciona. Si la decisión fuera tuya, ¿qué harías con él?</b>');
        ctx.apuesta(['Lo pongo a funcionar: se equivoca menos que todos', 'Lo comparo con algo simple, en datos que no vio',
          'Me quedo con las piezas más sencillas del ganador', 'Sigo con el sistema que ya tengo: ya funciona']);
      } },

      /* 3 · mirar: ocho calificaciones y una regla simple */
      { id: 'calificaciones', titulo: 'LAS PRIMERAS CALIFICACIONES', render: function (ctx, cuerpo) {
        var d = ctx.datos, zona = ctx.el('div'), prueba = ctx.el('div');
        ctx.p('Septiembre de 2015. En MovieTweetings aparecen las primeras calificaciones de <i>The Martian</i>. Estas son las ocho primeras, del 12 de septiembre al 1 de octubre; las que llegaron después están tapadas.');
        cuerpo.appendChild(zona);
        function pintar() { zona.innerHTML = ''; zona.appendChild(grafica({ ver: 8, regla: d.regla ? REGLA : null, cifras: d.regla })); }
        pintar();
        tablaCal(ctx, cuerpo, 8);
        ctx.p('Tu regla para adivinar la siguiente calificación: el promedio de la película hasta ese momento. Es la regla más sencilla que hay; Netflix la usaba de vara para medir a Cinematch, que le ganaba por 9.6 %.');
        ctx.reto({ id: 'reto_promedio_ocho', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (el promedio)',
          pregunta: '¿Cuál es el promedio de estas ocho calificaciones?',
          pista: 'Súmalas y divide entre 8.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(prueba);
        function mostrar() {
          if (prueba.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'TU REGLA, CON LAS MISMAS OCHO'));
          t.appendChild(ctx.el('p', null, 'Las ocho promedian ' + REGLA + ', así que tu regla dice ' + REGLA + ' para cada una. Dibuja la regla sobre las barras: lo rojo es lo que se aleja cada calificación.'));
          var res = ctx.el('p');
          var b = ctx.boton(d.regla ? 'QUITAR LA REGLA' : 'DIBUJAR LA REGLA', function () {
            d.regla = !d.regla; ctx.guardar(); pintar(); b.textContent = d.regla ? 'QUITAR LA REGLA' : 'DIBUJAR LA REGLA'; escribir();
            if (d.regla) ctx.registrar('predecir', { regla: REGLA });
          }, 'sec', t);
          function escribir() { res.textContent = d.regla ? 'En estas ocho, tu regla se equivoca en promedio medio punto: la mitad de las calificaciones cae justo en el promedio y la otra mitad, a un punto. Parece buenísima.' : ''; }
          t.appendChild(res); escribir();
          prueba.appendChild(t);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_promedio_ocho')) mostrar();
      } },

      /* 4 · la fricción: las cuatro que el promedio no vio, y la escala */
      { id: 'tapadas', titulo: 'LAS QUE NO HABIA VISTO', render: function (ctx, cuerpo) {
        var d = ctx.datos, zona = ctx.el('div'), tabla = ctx.el('div'), r2 = ctx.el('div'), calc = ctx.el('div'), r3 = ctx.el('div'), escala = ctx.el('div');
        ctx.p('Llegan cuatro calificaciones más, del 1 al 2 de octubre. Tu regla ya había dicho cuánto les tocaría a cada una: ' + REGLA + ', la línea punteada.');
        cuerpo.appendChild(zona); cuerpo.appendChild(tabla);
        function pintar() { zona.innerHTML = ''; zona.appendChild(grafica({ ver: d.destapadas ? 12 : 8, regla: REGLA })); tabla.innerHTML = ''; tablaCal(ctx, tabla, d.destapadas ? 12 : 8); }
        pintar();
        var b = d.destapadas ? null : ctx.boton('DESTAPAR LAS CUATRO', function () {
          d.destapadas = true; ctx.guardar(); pintar(); b.remove(); ctx.registrar('destapar', { cuantas: 4 }); retar();
        });
        cuerpo.appendChild(r2); cuerpo.appendChild(calc); cuerpo.appendChild(r3); cuerpo.appendChild(escala);
        function retar() {
          if (r2.childNodes.length) return;
          ctx.reto({ id: 'reto_error_cuatro', titulo: '★★ RETO 2', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (con dos decimales)', dentro: r2,
            pregunta: '¿De cuánto es el error promedio de tu regla en estas cuatro? Para cada una, cuánto se aleja de lo que dijo tu regla (sin signo); luego promedia esas cuatro distancias.',
            pista: 'Mira las barras 9 a 12. Cada distancia está entre 0 y 3 puntos. Súmalas y divide entre 4.',
            alResponder: function () { reportar(); }, alSaltar: function () { reportar(); } });
          ctx.calculadora(calc);
        }
        function reportar() {
          if (r3.childNodes.length) return;
          ctx.reto({ id: 'reto_que_reportas', titulo: '★ RETO 3', dificultad: 1, tipo: 'opcion', dentro: r3,
            pregunta: 'Te preguntan cuánto se va a equivocar tu regla con las calificaciones que todavía no llegan. ¿Qué número das?',
            opciones: ['El error en las 8 que formaron el promedio', 'El error en las 4 que el promedio no había visto',
              'El error de las 12 calificaciones juntas', 'El promedio de los dos errores, redondeado'],
            pista: 'Las calificaciones que todavía no llegan, ¿se parecen más a las que ya estaban dentro del promedio o a las que no?',
            alResponder: function () { aEscala(); }, alSaltar: function () { aEscala(); } });
        }
        function aEscala() {
          if (escala.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA REGLA SE VE MEJOR DE LO QUE ES'));
          t.appendChild(ctx.el('p', null, 'Medida con las ocho que ya estaban dentro del promedio, tu regla se califica a sí misma: ya conocía esas respuestas. Con las cuatro que no había visto, falla por más del doble. Y con las ' +
            ctx.fmt(K.martian_calificaciones) + ' calificaciones que The Martian llegó a tener en MovieTweetings, su promedio no quedó en ' + REGLA + ', sino en ' + K.martian_promedio + ': las primeras personas en calificar no eran como las demás.'));
          escala.appendChild(t);
          var e = ctx.el('div', 'tarjeta'); e.appendChild(ctx.el('h3', null, 'AQUI YA NO SE CUENTA A MANO'));
          e.appendChild(ctx.el('p', null, 'Una película y doce calificaciones caben en la pantalla. MovieTweetings completo tiene ' + ctx.fmt(K.mt_calificaciones) +
            ' calificaciones de ' + ctx.fmt(K.mt_peliculas) + ' películas, y lo que toca comparar ya no es una regla: son dos sistemas, uno simple y otro con más de un millón de números que ajustar. Eso se entrena y se mide con código.'));
          escala.appendChild(e);
          var f = ctx.el('div', 'tarjeta'); f.appendChild(ctx.el('h3', null, 'LA ESTAFETA: SIGUE EN COLAB'));
          f.appendChild(ctx.el('p', null, 'El caso termina en un cuaderno corto de Google Colab (unos 25 minutos). Ahí entrenas los dos sistemas con todas las calificaciones, los mides, revisas la cuenta que hace un asistente, firmas cuál pondrías a funcionar y ves qué hizo Netflix con su ganador.'));
          f.appendChild(ctx.el('p', null, 'Tu apuesta ya quedó anotada aquí: el cuaderno no te la vuelve a pedir.'));
          if (CUADERNO_URL) {
            var a = ctx.el('a', 'btn grande', 'ABRIR EL CUADERNO EN COLAB'); a.href = CUADERNO_URL; a.target = '_blank'; a.rel = 'noopener noreferrer';
            a.addEventListener('click', function () { ctx.registrar('estafeta', { abierto: true }); });
            f.appendChild(a);
            var g = ctx.el('p', 'nota'); g.innerHTML = 'Se abre en otra pestaña. <a href="../../colab.html" target="_blank" rel="noopener noreferrer">Guía para empezar en Colab</a>.'; f.appendChild(g);
          } else {
            var bb = ctx.el('button', 'btn', 'CUADERNO EN PREPARACIÓN'); bb.type = 'button'; bb.disabled = true; f.appendChild(bb);
            f.appendChild(ctx.el('p', 'nota', 'El enlace aparece aquí y en Mi avance cuando tu profesor publique el cuaderno.'));
          }
          escala.appendChild(f);
          ctx.desplegable('Glosario', ['Calificación: el número que una persona le pone a una película (en Netflix, de 1 a 5 estrellas; en MovieTweetings, de 0 a 10).',
            'Promedio de la película: la suma de sus calificaciones entre cuántas son; la regla más simple para adivinar la siguiente.',
            'Error promedio: cuánto se aleja, en promedio y sin signo, lo que dijo la regla de lo que de verdad pasó.',
            'Línea base: el sistema más simple que se puede defender; todo modelo se compara contra ella.',
            'Cinematch: el sistema con el que Netflix predecía calificaciones en 2006.'], escala);
          ctx.listo();
        }
        if (d.destapadas) retar();
        if (hecho(ctx, 'reto_error_cuatro')) reportar();
        if (hecho(ctx, 'reto_que_reportas')) aEscala();
      } }
    ]
  };
})();
