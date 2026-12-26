/* Caso 10.3 · Google Flu Trends — caso MIXTO (docs/PAGINA_O_COLAB.md: comparar un pronóstico contra una regla simple en
   cientos de semanas). Caso de «el costo del error» de la clase 18. Hábito: ¿funciona fuera de mis datos?
   Esta página lleva el expediente, la apuesta, dos inviernos de la curva del CDC y la regla de hace dos semanas, y termina
   con UNA estafeta de ida a un cuaderno corto de Colab (~20 min) donde el alumno encarga la comparación semana por semana
   (522 semanas), revisa la cuenta del asistente, firma y ve la revelación (docs/casos-pagina/10-3-google-flu-trends.md).
   DATOS REALES (datos.js = casos/data/google-flu-trends/): CDC ILINet nacional, 2007-08 y 2012-13 (dominio público), y
   cifras publicadas con fuente. La serie semanal de Google no está en la página: sus condiciones de uso no permiten
   repartirla; el cuaderno la descarga. Las claves de los retos viven solo en la base. La herramienta se usa aquí con las
   manos (la regla de hace dos semanas en el pico) y se nombra en Colab, después de su reto. Sin víctimas. */
(function () {
  'use strict';
  /* Enlace del cuaderno de Colab cuando el autor lo publique en Drive. Vacío: la estafeta dice «Cuaderno en preparación». */
  var CUADERNO_URL = '';
  var D = window.DatosFlu, K = D.cifras;
  var INV = { '2007-08': [], '2012-13': [] };
  D.inviernos.forEach(function (w) { INV[w.temporada].push(w); });
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var dia = function (iso) { var p = iso.split('-'); return (+p[2]) + ' ' + MESES[+p[1] - 1]; };
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var NS = 'http://www.w3.org/2000/svg';

  /* Curvas semanales sobre una escala fija (semana 1 a 52; 0 a 7 % de las consultas). series: [{v: [52 valores o null],
     color, forma: 'linea'|'puntos'|'raya', nombre}]. o.brecha: [a, b] índices de dos series para marcar la distancia de
     cada semana. Sin cifras sobre los puntos: las cifras van en la tabla. */
  function grafica(series, o) {
    o = o || {};
    var X0 = 36, X1 = 308, Y0 = 150, U = 18, H = 196;
    var x = function (k) { return X0 + (X1 - X0) * k / 51; };
    var y = function (v) { return Y0 - v * U; };
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 320 ' + H); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', o.alt + ' La misma información está en la tabla.');
    svg.style.width = '100%'; svg.style.maxWidth = '600px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    var s = '<rect width="320" height="' + H + '" fill="var(--tq-papel)"/>';
    [0, 2, 4, 6].forEach(function (v) {
      s += '<rect x="' + (X0 - 4) + '" y="' + y(v) + '" width="' + (X1 - X0 + 8) + '" height="1" fill="var(--tq-papel-sombra)"/>' +
        '<text x="' + (X0 - 8) + '" y="' + (y(v) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">' + v + '</text>';
    });
    s += '<text x="6" y="14" font-size="11" fill="var(--tq-comal-texto)">de cada 100 consultas</text>';
    [[1, 'oct'], [14, 'ene'], [27, 'abr'], [40, 'jul'], [52, 'sep']].forEach(function (m) {
      s += '<rect x="' + x(m[0] - 1) + '" y="' + Y0 + '" width="1" height="4" fill="var(--tq-comal-texto)"/>' +
        '<text x="' + x(m[0] - 1) + '" y="' + (Y0 + 16) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + m[0] + '</text>' +
        '<text x="' + x(m[0] - 1) + '" y="' + (Y0 + 28) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + m[1] + '</text>';
    });
    s += '<text x="' + ((X0 + X1) / 2) + '" y="' + (H - 2) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">semana de la temporada</text>';
    if (o.brecha) {
      var a = series[o.brecha[0]].v, b = series[o.brecha[1]].v;
      a.forEach(function (va, k) {
        if (va == null || b[k] == null || va === b[k]) return;
        var t = Math.min(y(va), y(b[k])), u = Math.max(y(va), y(b[k]));
        s += '<rect x="' + (x(k) - 1) + '" y="' + t + '" width="2" height="' + (u - t) + '" fill="var(--tq-salsa)" opacity=".7"/>';
      });
    }
    series.forEach(function (se) {
      var pts = [];
      se.v.forEach(function (v, k) { if (v != null) pts.push(x(k).toFixed(1) + ',' + y(v).toFixed(1)); });
      var raya = se.forma === 'raya' ? ' stroke-dasharray="5 3"' : '';
      s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + se.color + '" stroke-width="' + (se.forma === 'puntos' ? 1.5 : 2.5) + '"' + raya + '/>';
      if (se.forma === 'puntos') se.v.forEach(function (v, k) { if (v != null) s += '<rect x="' + (x(k) - 2) + '" y="' + (y(v) - 2) + '" width="4" height="4" fill="' + se.color + '"/>'; });
    });
    var lx = X0 + 4;
    series.forEach(function (se) {
      s += '<rect x="' + lx + '" y="22" width="14" height="' + (se.forma === 'puntos' ? 4 : 3) + '" fill="' + se.color + '"/>' +
        '<text x="' + (lx + 18) + '" y="27" font-size="11" fill="var(--tq-tinta)">' + se.nombre + '</text>';
      lx += 26 + se.nombre.length * 6;
    });
    svg.innerHTML = s; return svg;
  }
  var valores = function (t) { return INV[t].map(function (w) { return w.v; }); };
  /* La regla: cada semana vale lo que valía el dato del CDC dos semanas antes (las dos primeras quedan sin dato). */
  var regla = function (t) { return INV[t].map(function (w, k) { return k < 2 ? null : INV[t][k - 2].v; }); };

  window.CASO_PAGINA = {
    id: '10.3', version: 'pagina-1.0', titulo: 'GOOGLE FLU TRENDS', intro: './', minutos: 15,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx, cuerpo) {
        ctx.p('Septiembre de 2013. Tu oficina de salud planea el invierno que viene: cuántas vacunas mover y en qué semanas reforzar urgencias. Para saber cuánta gripe hay cada semana tienes dos señales.');
        ctx.expediente([['LA SEÑAL DE GOOGLE', 'Un estimado semanal hecho con búsquedas. Para armarlo, Google revisó ' + ctx.fmt(K.ginsberg_busquedas) +
            ' de las búsquedas más comunes en Estados Unidos y se quedó con las ' + K.ginsberg_elegidas + ' que mejor seguían al CDC (nunca dijo cuáles). Lo ajustó con datos de ' +
            K.ginsberg_anio_ajuste_inicio + ' a ' + K.ginsberg_anio_ajuste_fin + ' y lo probó con ' + K.ginsberg_semanas_prueba + ' semanas de 2007-08 que no había usado: su curva y la del CDC subieron y bajaron casi igual (correlación de ' +
            K.ginsberg_correlacion_prueba + ').'],
          ['LA SEÑAL DEL CDC', 'El porcentaje de consultas por enfermedad tipo influenza que reporta su red de unos ' + ctx.fmt(K.butler_centros) +
            ' centros de salud, con unos ' + ctx.fmt(K.butler_consultas_anio) + ' de consultas al año. Es la medida oficial, pero cada semana se publica con ' +
            K.cdc_atraso_min_semanas + ' o ' + K.cdc_atraso_max_semanas + ' semanas de atraso.'],
          ['LA DECISIÓN', 'Con qué señal planeas el invierno de 2013-14. La firmas al final, en el cuaderno, después de medir.']]);
        ctx.desplegable('¿Qué es una enfermedad tipo influenza?', ['Enfermedad tipo influenza: así cuenta el CDC una consulta con fiebre de 37.8 °C (100 °F) o más y tos o dolor de garganta. Mide síntomas, no gripes confirmadas en laboratorio. El porcentaje nacional junta el de cada estado, pesado por su población.']);
        ctx.desplegable('¿Qué quiere decir una correlación de 0.97?', ['Correlación: un número entre −1 y 1 que dice qué tan juntas suben y bajan dos curvas. Con 1 se mueven igual; con 0.97, casi igual. Ojo: dos curvas pueden subir y bajar juntas aunque una vaya siempre más arriba que la otra.']);
        ctx.aviso('<b>Datos reales.</b> La curva del caso es la del CDC (ILINet), con los valores de hoy: el CDC corrige algunas semanas cuando llegan reportes tarde. La serie semanal de Google no se puede repartir en esta página, porque sus condiciones de uso son las de Google; en el cuaderno la descargas de una copia de su archivo original.');
        ctx.desplegable('Fuentes', [['https://doi.org/10.1038/nature07634', 'Ginsberg, J. y otros (2009). Detecting influenza epidemics using search engine query data. Nature 457 (cómo se armó y se probó la señal de Google; el atraso de cada señal)'],
          ['https://doi.org/10.1038/494155a', 'Butler, D. (2013). When Google got flu wrong. Nature 494 (la red del CDC y el invierno 2012-13)'],
          ['https://www.cdc.gov/fluview/overview/index.html', 'CDC: cómo funciona la vigilancia de la gripe en EE. UU. (definición de enfermedad tipo influenza)'],
          ['https://github.com/datasets/us-flu-activity', 'CDC ILINet, vía el paquete público us-flu-activity de DataHub (la curva del caso)']]);
      } },

      /* 2 · la apuesta, antes de ver datos */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'Dos tableros sobre un escritorio: el de Google, con una lupa y un reloj que marca un día, y el del CDC, con una hoja y un calendario que marca una o dos semanas. Entre los dos, un signo de interrogación.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-pared)"/><rect y="46" width="160" height="14" fill="var(--tq-madera)"/><rect y="46" width="160" height="2" fill="var(--tq-madera-clara)"/>';
        [[14, 'GOOGLE', '1 DIA', 'var(--tq-salsa)'], [106, 'CDC', '1-2 SEM', 'var(--tq-anil)']].forEach(function (m) {
          s += '<rect x="' + m[0] + '" y="14" width="40" height="32" fill="var(--tq-panel)"/><rect x="' + m[0] + '" y="14" width="40" height="2" fill="var(--tq-piedra)"/>' +
            '<rect x="' + (m[0] + 4) + '" y="20" width="32" height="10" fill="' + m[3] + '"/>' +
            '<text x="' + (m[0] + 20) + '" y="40" font-size="5.5" text-anchor="middle" fill="var(--tq-luz)" font-family="Press Start 2P, monospace">' + m[2] + '</text>' +
            '<text x="' + (m[0] + 20) + '" y="10" font-size="5.5" text-anchor="middle" fill="var(--tq-crema)" font-family="Press Start 2P, monospace">' + m[1] + '</text>';
        });
        s += '<text x="80" y="36" font-size="14" text-anchor="middle" fill="var(--tq-comal)" font-family="Press Start 2P, monospace">?</text>';
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Antes de ver datos: es septiembre de 2013. ¿Con qué señal planearías el invierno que viene?</b>');
        ctx.apuesta(['Con Google: sale antes y su prueba salió casi perfecta', 'Con el CDC de hace dos semanas: tarde, pero es la oficial',
          'Con Google, pero solo si sigue ganando en los últimos años', 'Con el promedio de las dos señales, semana por semana']);
      } },

      /* 3 · mirar: el invierno de la prueba contra el de 2012-13 */
      { id: 'curva', titulo: 'DOS INVIERNOS', render: function (ctx, cuerpo) {
        var d = ctx.datos, zona = ctx.el('div'), botones = ctx.el('div', 'acciones'), r1 = ctx.el('div'), nota = ctx.el('div'), r2 = ctx.el('div'), nature = ctx.el('div');
        if (!d.ver) d.ver = { '2007-08': true, '2012-13': false };
        ctx.p('Esta es la curva del CDC en dos inviernos: 2007-08, el de las 42 semanas con que se probó la señal de Google, y 2012-13. Cada temporada empieza a principios de octubre; la gráfica las pone una encima de la otra, semana por semana.');
        cuerpo.appendChild(zona); cuerpo.appendChild(botones);
        function pintar() {
          var series = [];
          if (d.ver['2007-08']) series.push({ v: valores('2007-08'), color: 'var(--tq-anil)', forma: 'puntos', nombre: '2007-08' });
          if (d.ver['2012-13']) series.push({ v: valores('2012-13'), color: 'var(--tq-salsa)', forma: 'linea', nombre: '2012-13' });
          zona.innerHTML = '';
          zona.appendChild(grafica(series, { alt: 'Porcentaje semanal de consultas por enfermedad tipo influenza en EE. UU., según el CDC, en ' +
            (series.length ? series.map(function (x) { return x.nombre; }).join(' y ') : 'ningún invierno (los dos están ocultos)') + '.' }));
        }
        ['2007-08', '2012-13'].forEach(function (t) {
          var b = ctx.boton((d.ver[t] ? 'QUITAR ' : 'VER ') + t, function () {
            d.ver[t] = !d.ver[t]; ctx.guardar(); pintar(); b.textContent = (d.ver[t] ? 'QUITAR ' : 'VER ') + t;
            if (d.ver[t]) ctx.registrar('ver', { temporada: t });
          }, 'sec', botones);
        });
        pintar();
        var det = document.createElement('details'); det.className = 'mas';
        det.appendChild(ctx.el('summary', null, 'Ver los dos inviernos como tabla'));
        det.appendChild(ctx.tabla(['Semana', 'Inicio 2007-08', '%', 'Inicio 2012-13', '%'], INV['2007-08'].map(function (w, k) {
          var z = INV['2012-13'][k];
          return [String(w.semana), dia(w.inicio), w.v.toFixed(2), dia(z.inicio), z.v.toFixed(2)];
        }), { caja: 'Dos inviernos del CDC, semana por semana' }));
        cuerpo.appendChild(det);
        cuerpo.appendChild(r1); cuerpo.appendChild(nota); cuerpo.appendChild(r2); cuerpo.appendChild(nature);
        ctx.reto({ id: 'reto_semanas_antes', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (semanas)', dentro: r1,
          pregunta: 'Busca la semana más alta de cada invierno. ¿Cuántas semanas antes que en 2007-08 llegó el pico en 2012-13?',
          pista: 'En la tabla, la columna «Semana» cuenta desde principios de octubre. Encuentra el porcentaje más alto de cada invierno y resta sus semanas.',
          alResponder: function () { comparar(); }, alSaltar: function () { comparar(); } });
        function comparar() {
          if (nota.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'DOS INVIERNOS QUE NO SE PARECEN'));
          t.appendChild(ctx.el('p', null, 'Los dos picos son casi de la misma altura, pero el de 2007-08 llegó a mediados de febrero, después de una subida lenta, y el de 2012-13 subió desde noviembre y llegó antes de fin de año.'));
          nota.appendChild(t);
          ctx.reto({ id: 'reto_que_dice_prueba', titulo: '★ RETO 2', dificultad: 1, tipo: 'opcion', dentro: r2,
            pregunta: 'La señal de Google se probó con ' + K.ginsberg_semanas_prueba + ' semanas de 2007-08 que no usó para ajustarse, y coincidió casi por completo con el CDC. ¿Qué te dice eso del invierno de 2012-13?',
            opciones: ['Que también coincidirá: ya se probó con semanas nuevas', 'Poco: funcionó ese invierno; hay que volver a medirla',
              'Nada: 42 semanas son muy pocas para probar algo así', 'Que fallará: todo modelo se echa a perder con los años'],
            pista: 'La prueba fue con semanas que el modelo no vio, sí; pero ¿de qué invierno eran, y se parece a este?',
            alResponder: function () { publicado(); }, alSaltar: function () { publicado(); } });
        }
        function publicado() {
          if (nature.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LO QUE PUBLICÓ NATURE EN 2013'));
          t.appendChild(ctx.el('p', null, 'En el invierno de 2012-13, la señal de Google estimó para el pico nacional casi el doble de lo que reportó el CDC (Butler, Nature, 2013). La prueba de 2007-08 seguía siendo cierta; lo que había cambiado era el invierno, y quizá también lo que la gente buscaba.'));
          nature.appendChild(t);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_semanas_antes')) comparar();
        if (hecho(ctx, 'reto_que_dice_prueba')) publicado();
      } },

      /* 4 · la fricción: la regla de hace dos semanas, a mano, en el pico */
      { id: 'regla', titulo: 'LA REGLA DE HACE DOS SEMANAS', render: function (ctx, cuerpo) {
        var d = ctx.datos, zona = ctx.el('div'), tabla = ctx.el('div'), r3 = ctx.el('div'), calc = ctx.el('div'), friccion = ctx.el('div');
        ctx.p('Hay una tercera forma de decir cuánta gripe hay esta semana, sin búsquedas y sin esperar: suponer que es igual al último dato del CDC que ya salió, el de hace dos semanas. Pruébala en el invierno de 2012-13: mueve la curva del CDC dos semanas a la derecha y mira dónde se separa de la real.');
        cuerpo.appendChild(zona); cuerpo.appendChild(tabla);
        function pintar() {
          var series = [{ v: valores('2012-13'), color: 'var(--tq-anil)', forma: 'linea', nombre: 'CDC' }];
          if (d.corrida) series.push({ v: regla('2012-13'), color: 'var(--tq-comal)', forma: 'raya', nombre: 'la regla' });
          zona.innerHTML = '';
          zona.appendChild(grafica(series, { brecha: d.corrida ? [0, 1] : null,
            alt: 'El invierno 2012-13 según el CDC' + (d.corrida ? ' y, en raya, la regla: el valor del CDC de dos semanas antes; las barras rojas marcan cuánto se separan cada semana.' : '.') }));
          tabla.innerHTML = '';
          var det = document.createElement('details'); det.className = 'mas';
          det.appendChild(ctx.el('summary', null, 'Ver el invierno 2012-13 como tabla'));
          det.appendChild(ctx.tabla(d.corrida ? ['Semana', 'Inicio', 'CDC (%)', 'La regla (%)'] : ['Semana', 'Inicio', 'CDC (%)'], INV['2012-13'].map(function (w, k) {
            var f = [String(w.semana), dia(w.inicio), w.v.toFixed(2)];
            if (d.corrida) f.push(k < 2 ? '—' : INV['2012-13'][k - 2].v.toFixed(2));
            return f;
          }), { caja: 'El invierno 2012-13, semana por semana' }));
          tabla.appendChild(det);
        }
        pintar();
        var b = d.corrida ? null : ctx.boton('MOVER LA CURVA DOS SEMANAS', function () {
          d.corrida = true; ctx.guardar(); pintar(); b.remove(); ctx.registrar('correr', { semanas: 2 }); retar();
        });
        cuerpo.appendChild(r3); cuerpo.appendChild(calc); cuerpo.appendChild(friccion);
        function retar() {
          if (r3.childNodes.length) return;
          ctx.reto({ id: 'reto_error_pico', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (puntos, con dos decimales)', dentro: r3,
            pregunta: 'La semana más alta del CDC en 2012-13 empezó el 23 de diciembre. Esa semana, ¿por cuántos puntos se quedó corta la regla?',
            pista: 'En la tabla, busca la semana del 23 de diciembre: resta lo que dijo la regla a lo que reportó el CDC.',
            alResponder: function () { friccionar(); }, alSaltar: function () { friccionar(); } });
          ctx.calculadora(calc);
        }
        function friccionar() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'CADA SEÑAL FALLA EN SU MOMENTO'));
          t.appendChild(ctx.el('p', null, 'En el pico, la regla llegó tarde: dijo lo que había pasado dos semanas antes y se quedó corta por más de dos puntos. En las semanas tranquilas, en cambio, casi no se equivoca. Google, ese mismo invierno, marcó casi el doble en el pico. Con unas cuantas semanas sueltas puedes defender cualquiera de las dos.'));
          friccion.appendChild(t);
          var e = ctx.el('div', 'tarjeta'); e.appendChild(ctx.el('h3', null, 'AQUI YA NO SE CUENTA A MANO'));
          e.appendChild(ctx.el('p', null, 'Para saber cuál falla menos hay que ponerlas frente al CDC semana por semana, en todos los inviernos: de septiembre de 2003 a septiembre de 2013 son 522 semanas, cada una con la señal de Google, la regla y el dato real. Además, la serie de Google solo se puede abrir en el cuaderno. Eso se hace con código.'));
          friccion.appendChild(e);
          var f = ctx.el('div', 'tarjeta'); f.appendChild(ctx.el('h3', null, 'LA ESTAFETA: SIGUE EN COLAB'));
          f.appendChild(ctx.el('p', null, 'El caso termina en un cuaderno corto de Google Colab (unos 20 minutos). Ahí le encargas la comparación a un asistente, revisas cómo la hizo, firmas con qué señal planearías el invierno de 2013-14 y ves qué pasó después.'));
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
          friccion.appendChild(f);
          ctx.desplegable('Glosario', ['Enfermedad tipo influenza: una consulta con fiebre de 37.8 °C o más y tos o dolor de garganta; así cuenta el CDC la gripe sin confirmarla en laboratorio.',
            'ILINet: la red de consultorios y centros de salud que le reporta al CDC, cada semana, cuántas consultas fueron por enfermedad tipo influenza.',
            'Temporada de gripe: de principios de octubre a finales de septiembre del año siguiente (semanas 40 a 39).',
            'Pico: la semana más alta de una temporada.',
            'Correlación: qué tan juntas suben y bajan dos curvas, de −1 a 1; no dice si una va más arriba que la otra.',
            'La regla de hace dos semanas: decir que esta semana hay tanta gripe como en el último dato publicado del CDC.'], friccion);
          ctx.listo();
        }
        if (d.corrida) retar();
        if (hecho(ctx, 'reto_error_pico')) friccionar();
      } }
    ]
  };
})();
