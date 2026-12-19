/* Caso 7.9 (E23 del temario, id provisional) · La lista de ayuda extra (Estados Unidos, estudio de 2019) — se resuelve
   en la página (docs/casos-pagina/7-9-algoritmo-salud-obermeyer-2019.md). Caso de «el costo del error», formato corto
   (~25 min), clase 14 (Módulo 7 · Predecir sin engañarte). DATOS SINTÉTICOS (datos.js): agregados calculados por este
   curso sobre la copia sintética que publicaron los autores del estudio (los datos del hospital son privados); se avisa
   al abrir el expediente y en cada tabla. Las cifras del artículo de Science (2019) se marcan como tales.
   Caso con daño a pacientes por raza: aviso al entrar, sin humor ni opción irónica, sin pacientes en pantalla.
   Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «grafica», después de sus retos. */
(function () {
  'use strict';
  var D = window.SesgoSalud;
  var NEG = 'negros', BLA = 'blancos';
  function grupo(n, p) { return D.grupos.filter(function (x) { return x.grupo === n && x.pacientes === p; })[0]; }
  function entra(orden, p) { return D.entrada.filter(function (x) { return x.orden === orden && x.pacientes === p; })[0]; }
  function total(p) { return D.totales.filter(function (x) { return x.pacientes === p; })[0].registros; }
  var VISTAS = {
    gasto: { boton: 'GASTO DEL AÑO', eje: 'Gasto médico promedio del año', max: 35000, marcas: [0, 10000, 20000, 30000],
      rot: function (v) { return v === 0 ? '$0' : '$' + v / 1000 + ' mil'; }, campo: 'gasto' },
    enfermedades: { boton: 'ENFERMEDADES CRONICAS', eje: 'Enfermedades crónicas activas, en promedio', max: 6, marcas: [0, 2, 4, 6],
      rot: function (v) { return String(v); }, campo: 'enfermedades' }
  };
  function valor(ctx, vista, v) { return vista === 'gasto' ? '$' + ctx.fmt(v) : ctx.fmt(v, 2); }

  /* Gráfica de los diez grupos de puntaje: un punto por grupo para pacientes negros (círculo, comal, línea continua) y
     para pacientes blancos (cuadro, anil, línea punteada). Cada vista tiene su escala fija. Tocar un grupo lo lee en voz. */
  function grafica(ctx, cont, vista, alTocar) {
    var ns = 'http://www.w3.org/2000/svg', W = 320, x0 = 56, x1 = 306, y0 = 14, y1 = 160;
    var X = function (g) { return Math.round(x0 + (g - 1) * (x1 - x0) / 9); };
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' 206'); svg.setAttribute('role', 'img');
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block';
    cont.appendChild(svg);
    var actual = null;
    function puntos(v) {
      var V = VISTAS[v], Y = function (x) { return Math.round(y1 - Math.min(x, V.max) / V.max * (y1 - y0)); };
      return [NEG, BLA].map(function (p) { var out = []; for (var g = 1; g <= 10; g++) out.push([X(g), Y(grupo(g, p)[V.campo])]); return out; });
    }
    function pintar(v, pts) {
      var V = VISTAS[v], s = '';
      V.marcas.forEach(function (m) {
        var y = Math.round(y1 - m / V.max * (y1 - y0));
        s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="var(--tq-papel-sombra)" stroke-width="1"/>' +
          '<text x="' + (x0 - 6) + '" y="' + (y + 4) + '" font-size="11" text-anchor="end" fill="var(--tinta-suave)">' + V.rot(m) + '</text>';
      });
      for (var g = 1; g <= 10; g++) {
        s += '<text x="' + X(g) + '" y="' + (y1 + 16) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">' + g + '</text>';
      }
      s += '<text x="' + Math.round((x0 + x1) / 2) + '" y="' + (y1 + 36) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">Grupo de puntaje (1 = más bajo, 10 = más alto)</text>';
      s += '<polyline points="' + pts[1].map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="var(--tq-anil)" stroke-width="2" stroke-dasharray="5 3"/>';
      s += '<polyline points="' + pts[0].map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="var(--tq-comal)" stroke-width="2"/>';
      pts[1].forEach(function (p) { s += '<rect x="' + (p[0] - 4) + '" y="' + (p[1] - 4) + '" width="8" height="8" fill="var(--tq-anil)"/>'; });
      pts[0].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="var(--tq-comal)" stroke="var(--tq-tinta)" stroke-width="1"/>'; });
      for (g = 1; g <= 10; g++) {
        s += '<rect class="col-g" data-g="' + g + '" x="' + (X(g) - 13) + '" y="' + y0 + '" width="26" height="' + (y1 - y0 + 20) + '" fill="transparent" tabindex="0" role="button" aria-label="Leer el grupo ' + g + '"/>';
      }
      svg.innerHTML = s;
      svg.setAttribute('aria-label', 'Gráfica de ' + V.eje.toLowerCase() + ' en los diez grupos de puntaje: ' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (g) { return 'grupo ' + g + ', pacientes negros ' + valor(ctx, v, grupo(g, NEG)[V.campo]) + ' y blancos ' + valor(ctx, v, grupo(g, BLA)[V.campo]); }).join('; ') + '.');
      [].forEach.call(svg.querySelectorAll('.col-g'), function (r) {
        var leer = function () { alTocar(+r.getAttribute('data-g')); };
        r.addEventListener('click', leer);
        r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); leer(); } });
      });
    }
    function poner(v) {
      var fin = puntos(v);
      if (!actual || ctx.reducir) { pintar(v, fin); actual = fin; return; }
      var ini = actual, t0 = performance.now();
      (function paso(t) {
        var k = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - k, 3);
        pintar(v, fin.map(function (serie, i) { return serie.map(function (p, j) { return [p[0], Math.round(ini[i][j][1] + (p[1] - ini[i][j][1]) * e)]; }); }));
        if (k < 1) requestAnimationFrame(paso); else actual = fin;
      })(t0);
    }
    poner(vista);
    return { poner: poner };
  }

  window.CASO_PAGINA = {
    id: '7.9', version: 'pagina-1.0', titulo: 'LA LISTA DE AYUDA EXTRA', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de cómo un algoritmo usado por hospitales de Estados Unidos dejó en desventaja a pacientes negros que necesitaban atención. Hablamos de grupos de pacientes, no de personas con nombre. No es consejo médico.');
        ctx.p('Estados Unidos. Un hospital académico grande atiende a decenas de miles de pacientes en atención primaria. Cada año, un algoritmo comercial le da a cada paciente un <b>puntaje de riesgo</b>. Con ese puntaje se elige quién entra a un <b>programa para pacientes de alto riesgo</b>, que da más recursos y más atención de personal capacitado.');
        ctx.p('Los pacientes del percentil 97 al 100 del puntaje entran solos. Los del percentil 55 en adelante pasan a su médico, que decide si los propone.');
        ctx.desplegable('¿Qué es un percentil?', ['Percentil: se forman todos los pacientes del puntaje más bajo al más alto y se parten en 100 grupos iguales, numerados del 1 al 100. Del 97 al 100 son los cuatro grupos de puntaje más alto.']);
        ctx.desplegable('¿Qué es una enfermedad crónica activa?', ['Enfermedad crónica activa: una enfermedad de larga duración que el paciente tuvo activa ese año, como presión alta, diabetes o insuficiencia renal. El estudio las contó con los registros médicos del hospital.']);
        ctx.p('<b>Tu pregunta:</b> el comité del hospital quiere saber si puede seguir usando el puntaje para elegir quién recibe la ayuda extra.');
        ctx.expediente([['LA GRAFICA DEL PUNTAJE', 'Los pacientes en diez grupos de puntaje, del más bajo al más alto, con dos medidas por grupo.'],
          ['LA LISTA DEL PROGRAMA', 'Quiénes entran solos y quiénes se quedan bajo la línea. Todavía cerrada.'],
          ['LA REVISION DEL ASISTENTE', 'Un informe sobre si la lista es justa, con su conclusión. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Datos sintéticos y cifras reales.</b> Los datos del hospital son privados. Los autores del estudio publicaron una copia <b>sintética</b>: datos artificiales, hechos con un programa, que imitan los del hospital (' + ctx.fmt(total(NEG) + total(BLA)) + ' registros; cada registro es un paciente en un año). Las gráficas y tablas de este caso salen de esa copia: se parecen a las del estudio, pero no son las mismas cifras. Cuando una cifra viene del artículo publicado, lo decimos.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('El puntaje no usa la raza del paciente: la deja fuera a propósito. Aun así, antes de seguir usándolo, el comité te pide <b>una sola revisión</b>.');
        ctx.p('<b>¿Cuál harías primero?</b>');
        ctx.apuesta(['Que el puntaje no use la raza ni otros datos que la delaten', 'Que el puntaje acierte igual de bien en pacientes negros y blancos',
          'Que lo que predice el puntaje sea lo que el programa quiere atender', 'Que el programa tenga lugar para todos los pacientes que señala']);
      } },

      { id: 'grafica', titulo: 'LA GRAFICA DEL PUNTAJE', render: function (ctx, cuerpo) {
        ctx.p('Los ' + ctx.fmt(total(NEG) + total(BLA)) + ' registros, ordenados por su puntaje y partidos en <b>diez grupos</b> de casi el mismo tamaño: el grupo 1 es el 10 % de puntaje más bajo y el grupo 10, el 10 % más alto, de donde sale la lista del programa. En cada grupo hay un punto para los pacientes negros y otro para los blancos.');
        ctx.p('La gráfica abre con <b>el gasto médico</b>: cuánto se gastó, en promedio, en atender a cada paciente ese año, en dólares.');
        ctx.aviso('<b>Datos sintéticos.</b> Promedios calculados con la copia sintética de los autores.');
        var vista = ctx.datos.vista || 'gasto';
        var botones = ctx.el('div', 'acciones'); botones.setAttribute('role', 'group'); botones.setAttribute('aria-label', 'Lo que miras en la gráfica');
        var ley = ctx.el('p', 'nota'); ley.innerHTML = '<b>●</b> Pacientes negros (círculo, línea continua) · <b>■</b> Pacientes blancos (cuadro, línea punteada)';
        var zona = ctx.el('div'), lectura = ctx.el('p', 'nota'), tabla = ctx.el('div');
        lectura.setAttribute('aria-live', 'polite'); lectura.textContent = 'Toca un grupo de la gráfica para leerlo.';
        cuerpo.appendChild(botones); cuerpo.appendChild(ley); cuerpo.appendChild(zona); cuerpo.appendChild(lectura); cuerpo.appendChild(tabla);
        function leer(g) {
          var V = VISTAS[vista], n = grupo(g, NEG)[V.campo], b = grupo(g, BLA)[V.campo];
          lectura.textContent = 'Grupo ' + g + ' · ' + V.eje.toLowerCase() + ': pacientes negros ' + valor(ctx, vista, n) + ', pacientes blancos ' + valor(ctx, vista, b) + '.';
        }
        var g = grafica(ctx, zona, vista, leer);
        function pintarTabla() {
          var V = VISTAS[vista], filas = [];
          for (var n = 1; n <= 10; n++) filas.push([String(n), valor(ctx, vista, grupo(n, NEG)[V.campo]), valor(ctx, vista, grupo(n, BLA)[V.campo])]);
          tabla.innerHTML = '';
          tabla.appendChild(ctx.tabla(['Grupo', 'Pacientes negros', 'Pacientes blancos'], filas, { caja: 'Tabla de la gráfica: ' + V.eje.toLowerCase() }));
          tabla.appendChild(ctx.el('p', 'nota', V.eje + '. Escala fija: ' + (vista === 'gasto' ? 'de $0 a $35,000.' : 'de 0 a 6.') + ' Datos sintéticos.'));
        }
        var bs = {};
        Object.keys(VISTAS).forEach(function (k) {
          var b = ctx.boton(VISTAS[k].boton, function () {
            if (vista === k) return;
            vista = k; ctx.datos.vista = k; ctx.guardar(); marcar(); g.poner(k); pintarTabla();
            lectura.textContent = 'Ahora miras: ' + VISTAS[k].eje.toLowerCase() + '.';
            ctx.registrar('mirar', { que: k });
          }, 'sec', botones);
          bs[k] = b;
        });
        function marcar() { Object.keys(bs).forEach(function (k) { bs[k].setAttribute('aria-pressed', String(k === vista)); }); }
        bs.enfermedades.hidden = true;
        marcar(); pintarTabla();
        ctx.calculadora();
        var r2 = ctx.el('div'), r3 = ctx.el('div'), nom = ctx.el('div');
        ctx.reto({ id: 'reto_grupos_gasto', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero',
          pregunta: 'Mirando el gasto: ¿en cuántos de los 10 grupos se gastó más, en promedio, en los pacientes negros que en los blancos?',
          etiqueta: 'Tu respuesta (grupos, de 0 a 10)',
          pista: 'Recorre la tabla fila por fila y cuenta los grupos donde la columna de pacientes negros es mayor.',
          alResponder: paso2, alSaltar: paso2 });
        [r2, r3, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function paso2() {
          if (r2.childNodes.length) return;
          bs.enfermedades.hidden = false;
          r2.appendChild(ctx.el('p', null, 'A igual puntaje, ningún grupo de pacientes sale siempre arriba en el gasto: en unos grupos se gastó más en unos, y en otros, en los otros. Si el puntaje fuera injusto con un grupo, ¿no se notaría aquí?'));
          var p = ctx.el('p'); p.innerHTML = 'Ahora cambia lo que miras: toca <b>ENFERMEDADES CRONICAS</b>, arriba de la gráfica.'; r2.appendChild(p);
          ctx.reto({ id: 'reto_grupos_enfermedades', titulo: '★ RETO 2', dificultad: 1, tipo: 'numero', dentro: r2,
            pregunta: 'Mirando las enfermedades crónicas: ¿en cuántos de los 10 grupos tienen más, en promedio, los pacientes negros que los blancos?',
            etiqueta: 'Tu respuesta (grupos, de 0 a 10)',
            pista: 'Cambia la gráfica a ENFERMEDADES CRONICAS y cuenta en la tabla, fila por fila.',
            alResponder: paso3, alSaltar: paso3 });
        }
        function paso3() {
          if (r3.childNodes.length) return;
          r3.appendChild(ctx.el('p', null, 'Mismo puntaje, distinta salud. Y el gasto, en cambio, no se separa. Las dos vistas salen del mismo puntaje: solo cambiaste lo que pusiste junto a él.'));
          ctx.reto({ id: 'reto_que_predice', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: r3,
            pregunta: 'Con las dos vistas de la gráfica: ¿qué está prediciendo en realidad el puntaje?',
            opciones: ['Cuántas enfermedades crónicas tendrá el paciente el año siguiente',
              'Qué tan probable es que el paciente muera el año siguiente',
              'Cuánto se gastará en atender al paciente el año siguiente',
              'Qué tanto cumplirá el paciente con sus citas el año siguiente'],
            pista: 'Un puntaje que acierta lo que predice pone a los dos grupos juntos cuando tienen el mismo puntaje. ¿En cuál de las dos vistas van juntos?',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Cambiaste lo que ponías junto al puntaje para preguntar qué mide de verdad. En aprendizaje automático, lo que un modelo aprende a predecir se llama su <b>etiqueta</b>. Este puntaje tenía como etiqueta el gasto médico, y el hospital lo usaba en lugar de lo que de verdad quería atender: la necesidad de salud. Una etiqueta que hace las veces de otra cosa se llama <b>etiqueta proxy</b> (o variable sustituta).',
            'Si la etiqueta proxy se aleja de lo que importa más en un grupo que en otro, el modelo hereda esa diferencia aunque acierte su etiqueta y no use la raza. Es un <b>sesgo de la etiqueta</b>, y se revisa como lo hiciste: poner lo que el modelo predice y lo que de verdad importa lado a lado, grupo por grupo.'], null, nom);
        }
        if (ctx.S.retos.reto_grupos_gasto || (ctx.S.datos._luego || {}).reto_grupos_gasto) paso2();
        if (ctx.S.retos.reto_grupos_enfermedades || (ctx.S.datos._luego || {}).reto_grupos_enfermedades) paso3();
        if (ctx.S.retos.reto_que_predice || (ctx.S.datos._luego || {}).reto_que_predice) { nombrar(); ctx.listo(); }
      } },

      { id: 'lista', titulo: 'A QUIEN DEJA FUERA', render: function (ctx, cuerpo) {
        var en = entra('puntaje', NEG), eb = entra('puntaje', BLA);
        ctx.p('La línea del programa: los registros del percentil 97 al 100 del puntaje entran solos. En la copia sintética son <b>' + ctx.fmt(en.entran + eb.entran) + '</b>.');
        cuerpo.appendChild(ctx.tabla(['Pacientes', 'Entran solos', 'Enfermedades crónicas en promedio'], [
          ['Negros', ctx.fmt(en.entran), ctx.fmt(en.enfermedades, 2)], ['Blancos', ctx.fmt(eb.entran), ctx.fmt(eb.enfermedades, 2)]], { caja: 'Quiénes entran solos' }));
        ctx.p('Datos sintéticos.', 'nota');
        ctx.p('Los que entran no llegan igual de enfermos. Ahora mira a los que se quedaron <b>bajo la línea</b>.');
        ctx.h3('PACIENTES NEGROS BAJO LA LINEA');
        var bajo = D.bajo_la_linea.filter(function (x) { return x.pacientes === NEG; });
        ctx.barras({ categorias: bajo.map(function (x) { return x.enfermedades === '10 o mas' ? '10 o más' : x.enfermedades; }), max: 2000, decimales: 0,
          series: [{ nombre: 'Registros', valores: bajo.map(function (x) { return x.registros; }), color: 'var(--tq-comal)' }],
          pie: 'Registros de pacientes negros debajo del percentil 97, según cuántas enfermedades crónicas activas tenían. Escala fija de 0 a 2,000. Datos sintéticos.' });
        ctx.calculadora();
        var despues = ctx.el('div');
        ctx.reto({ id: 'reto_fuera_mas_enfermos', titulo: '★★ RETO 4', dificultad: 2, tipo: 'numero',
          pregunta: '¿Cuántos registros de pacientes negros se quedaron bajo la línea con más enfermedades crónicas que el promedio de los pacientes blancos que sí entraron solos?',
          etiqueta: 'Tu respuesta (registros, sin comas)',
          pista: 'El promedio de los blancos que entraron está en la tabla. ¿Desde cuántas enfermedades crónicas se pasa de ese promedio? Suma esas barras.',
          alResponder: seguir, alSaltar: seguir });
        cuerpo.appendChild(despues);
        function seguir() {
          if (despues.childNodes.length) return;
          despues.appendChild(ctx.el('p', null, 'Por su salud, esos pacientes se parecen más a los que sí recibieron la ayuda extra que a los que se quedaron abajo. No entraron porque su puntaje no alcanzó la línea. La lista no falló en lo que medía: medía otra cosa.'));
          ctx.listo();
        }
        if (ctx.S.retos.reto_fuera_mas_enfermos || (ctx.S.datos._luego || {}).reto_fuera_mas_enfermos) seguir();
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('El comité quiere una revisión por escrito antes de decidir. Se la vas a encargar al asistente, que puede contar y comparar en la copia sintética de los datos: el puntaje, el gasto, las enfermedades crónicas y si cada registro es de un paciente negro o blanco.');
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
          var en = entra('puntaje', NEG), eb = entra('puntaje', BLA), lista = en.entran + eb.entran, base = total(NEG) + total(BLA);
          var pEn = Math.round(en.entran / lista * 1000) / 10, pBase = Math.round(total(NEG) / base * 1000) / 10;
          var on = entra('enfermedades', NEG), pOn = Math.round(on.entran / lista * 1000) / 10;
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su revisión. Puede tener un error. Revísala antes de pasársela al comité.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'REVISION DEL ASISTENTE SOBRE LA LISTA'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.lista(['El puntaje no usa la raza del paciente.',
            'En los 10 grupos de puntaje, el gasto de pacientes negros y blancos no muestra un patrón: a veces es mayor en unos y a veces en otros.',
            'De los ' + ctx.fmt(lista) + ' registros que entran solos al programa, ' + ctx.fmt(en.entran) + ' son de pacientes negros: ' + ctx.fmt(pEn, 1) + ' de cada 100.',
            'En toda la base, los registros de pacientes negros son ' + ctx.fmt(total(NEG)) + ' de ' + ctx.fmt(base) + ': ' + ctx.fmt(pBase, 1) + ' de cada 100.']));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: los pacientes negros entran al programa en mayor proporción que la que tienen en la base. No hay sesgo en su contra. Recomiendo seguir usando el puntaje.'));
          pz.appendChild(ctx.el('p', 'nota', 'Cifras de la copia sintética.'));
          resto.appendChild(pz);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var lib, verif = ctx.el('div');
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('CONTAR EN TODA LA BASE', function () {
            anotar('base', 'Toda la base: ' + ctx.fmt(total(NEG)) + ' registros de pacientes negros de ' + ctx.fmt(base) + ' (' + ctx.fmt(pBase, 1) + ' de cada 100). Cuadra con el asistente.');
          }, 'sec', f);
          ctx.boton('CONTAR LOS QUE ENTRAN SOLOS', function () {
            anotar('lista', 'Entran solos ' + ctx.fmt(lista) + ' registros; ' + ctx.fmt(en.entran) + ' son de pacientes negros (' + ctx.fmt(pEn, 1) + ' de cada 100). Cuadra con el asistente.');
          }, 'sec', f);
          ctx.boton('DAR LOS LUGARES POR ENFERMEDADES', function () {
            anotar('enfermedades', 'Si los ' + ctx.fmt(lista) + ' lugares fueran para los registros con más enfermedades crónicas (a empate, decide el puntaje), ' + ctx.fmt(on.entran) + ' serían de pacientes negros: ' + ctx.fmt(pOn, 1) + ' de cada 100.');
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          ctx.reto({ id: 'reto_error_asistente', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Dónde está el error de la revisión del asistente?',
            opciones: ['Contó mal la lista: de los 1,950 registros que entran solos, no son 359 de pacientes negros',
              'Dividió al revés: 359 entre 1,950 no da 18.4 de cada 100, sino otra cifra distinta',
              'Comparó contra toda la base: debía comparar contra quienes más necesitan la ayuda',
              'No tiene ningún error: si el puntaje no usa la raza, la lista no puede dejar fuera a nadie'],
            pista: 'Comprueba sus cuentas en la mesa. Si todas cuadran, pregúntate contra qué comparó su cifra de cada 100.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_asistente && !(ctx.S.datos._luego || {}).reto_error_asistente && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar o no en la revisión del asistente y qué encontraste. Busca dos comprobaciones que no repitan la misma cuenta.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('El comité te pide una decisión sobre el puntaje y el programa. Una decisión firmada dice qué decides, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['Seguir con el puntaje y revisar cada año que acierte el gasto en los dos grupos',
          'Cambiar lo que predice el puntaje por una medida de salud y revisarla por grupo',
          'Quitar el puntaje y que cada médico decida a quién manda al programa', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para el comité', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'revisar', etiqueta: 'Qué revisaría, grupo por grupo, antes de usar el puntaje otra vez', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase para el comité. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Para el comité: ' + d.frase.trim() + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. Revisaría por grupo: ' + (d.revisar || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('LO QUE ENCONTRO EL ESTUDIO');
        cuerpo.appendChild(ctx.lista([
          'Octubre de 2019: Ziad Obermeyer, Brian Powers, Christine Vogeli y Sendhil Mullainathan publicaron en Science su revisión del puntaje, con los datos de un hospital académico grande: pacientes de atención primaria de 2013 a 2015, 6,079 pacientes negros y 43,539 blancos.',
          'El puntaje predecía el gasto médico total de cada paciente. La raza no era uno de sus datos, y acertaba el gasto igual en los dos grupos: en el puntaje del medio, $5,147 en pacientes negros y $4,995 en blancos.',
          'Pero con el mismo número de enfermedades crónicas, en los pacientes negros se gastaban en promedio $1,801 menos al año. El artículo lo atribuye al acceso desigual a la atención médica y propone, sin probarlas, otras causas posibles, como el sesgo de algunos médicos y una menor confianza en el sistema de salud.',
          'Por eso, en el percentil 97 del puntaje, los pacientes negros tenían 26.3 % más enfermedades crónicas que los blancos con su mismo puntaje.',
          'Con una simulación que cambia a los pacientes blancos más sanos de la lista por pacientes negros más enfermos que se quedaron fuera, los autores calcularon que los pacientes negros entre los que entran solos pasarían de 17.7 a 46.5 de cada 100.',
          'En 2022, los autores avisaron en su repositorio de un error en el código de esa simulación: corregida, la cifra debía ser 59 de cada 100, no 47. La señaló alguien de fuera que revisó su código.',
          'El fabricante repitió el análisis con sus datos nacionales (3,695,943 pacientes con seguro comercial) y encontró el mismo sesgo. Con los autores probó una etiqueta que combina salud y gasto: el exceso de enfermedades crónicas de los pacientes negros a igual puntaje bajó de 48,772 a 7,758, un 84 % menos.',
          'El artículo cita estimaciones de la industria: algoritmos de este tipo se aplican a unos 200 millones de personas al año en Estados Unidos.']));
        ctx.h3('PACIENTES NEGROS EN LA LISTA, DE CADA 100');
        ctx.barras({ categorias: ['Con el puntaje', 'Sin el sesgo (2019)', 'Sin el sesgo (corrección de 2022)'], max: 100, decimales: 1,
          series: [{ nombre: 'Pacientes negros de cada 100 que entran solos', valores: [17.7, 46.5, 59], color: 'var(--tq-comal)', etiquetas: ['17.7', '46.5', '59'] }],
          pie: 'Cifras del artículo de Science (2019) y de la nota de los autores en su repositorio (2022). Escala fija de 0 a 100.' });
        ctx.verificado('EL PUNTAJE DE SALUD · VERIFICADO', [
          ['LA ETIQUETA', 'El puntaje predecía el gasto, no la necesidad de salud. Acertaba lo que predecía en los dos grupos: el problema estaba en qué se le pidió predecir.'],
          ['EL COSTO', 'Pacientes negros más enfermos se quedaron fuera de una ayuda extra que sí recibieron pacientes blancos más sanos. El artículo no cuenta cuántas personas en total ni qué les pasó después.'],
          ['LA CORRECCION', 'El fabricante confirmó el sesgo con sus datos y probó con los autores una etiqueta nueva. Qué puntaje se usa hoy, y en qué hospitales, no se puede confirmar con lo publicado.'],
          ['TUS DATOS', 'Las gráficas y la lista de este caso salen de la copia sintética de los autores. Por eso tus cifras se parecen a las del artículo sin ser iguales: en la copia, 18.4 de cada 100 en la lista; en el artículo, 17.7.'],
          ['LO QUE NO SE SABE', 'El artículo no nombra al hospital ni al fabricante, y los datos originales son privados.']]);
        var m = /^Decido: (.+?)\. Para el comité/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Nadie metió la raza al puntaje, y el puntaje acertaba lo que le pidieron. El daño entró por la pregunta: predecir cuánto se gasta en alguien no es lo mismo que predecir cuánto necesita.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En el hospital'], [
          ['Don Juan quiere premiar a sus clientes más fieles', 'El hospital quería ayudar a los pacientes más enfermos'],
          ['Su lista ordena a los clientes por cuánto gastaron en el mes', 'El puntaje ordenaba por cuánto se gastaría en cada paciente'],
          ['El estudiante que viene diario por un taco queda fuera; la familia que vino una vez y pidió 30, adentro', 'Pacientes más enfermos, con menos gasto, quedaron fuera de la ayuda'],
          ['Don Juan cuenta visitas, no pesos', 'Predecir una medida de salud y revisarla por grupo']]));
        ctx.cierre({ codigo: '7.9', pregunta: 'Piensa en un número que uses para decidir a quién atender, premiar o revisar primero: una calificación, un puntaje, una meta de ventas. ¿Qué mide de verdad y qué querías medir? ¿A quién deja fuera la diferencia?',
          etiqueta: 'Mi decisión: qué mide mi número, qué quería medir y a quién deja fuera',
          frase: '¿Qué mide realmente este número? Antes de usar un puntaje para decidir, pregunta qué predice y compáralo, grupo por grupo, con lo que de verdad quieres atender.' });
        ctx.desplegable('Glosario', [
          'Puntaje de riesgo: número que un algoritmo da a cada paciente para ordenarlos.',
          'Percentil: lugar de un paciente cuando todos se parten en 100 grupos, del puntaje más bajo al más alto.',
          'Enfermedad crónica activa: enfermedad de larga duración que el paciente tuvo activa ese año.',
          'Etiqueta: lo que un modelo aprende a predecir.',
          'Etiqueta proxy: una etiqueta que se usa en lugar de lo que de verdad importa (aquí, gasto en lugar de necesidad).',
          'Sesgo de la etiqueta: el error que entra cuando la etiqueta proxy se aleja de lo que importa más en un grupo que en otro.',
          'Datos sintéticos: datos artificiales que imitan a los reales sin ser de personas reales.',
          'Registro: una fila de los datos; aquí, un paciente en un año.']);
        ctx.desplegable('Fuentes', [
          ['https://doi.org/10.1126/science.aax2342', 'Obermeyer, Powers, Vogeli y Mullainathan (2019), Science 366: 447-453: el puntaje, las cifras del hospital y del fabricante.'],
          ['https://www.ftc.gov/system/files/documents/public_events/1548288/privacycon-2020-ziad_obermeyer.pdf', 'El mismo artículo, en el sitio de la Comisión Federal de Comercio de EE. UU. (PrivacyCon 2020).'],
          ['https://pubmed.ncbi.nlm.nih.gov/31649194/', 'PubMed: ficha y resumen del artículo.'],
          ['https://gitlab.com/labsysmed/dissecting-bias', 'Repositorio de los autores: la copia sintética de los datos, su código y la nota de 2022 sobre el error de la simulación.']
        ]);
      } }
    ]
  };
})();
