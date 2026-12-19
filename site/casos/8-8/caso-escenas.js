/* Caso 8.8 · Los subsidios en Países Bajos (kinderopvangtoeslag, 2012–2021) — se resuelve en la página
   (docs/casos-pagina/8-8-subsidios-paises-bajos.md). Caso de «el costo del error», formato corto (~25 min), clase 16
   (Módulo 7 · Predecir sin engañarte), ancla del Nivel 7. DATOS REALES (datos.js): composición de las personas afectadas
   y no afectadas por país de origen e ingreso (CBS, tablas 4.1 y 4.3) y cifras con fuente (Autoriteit Persoonsgegevens
   2020, informe «Ongekend onrecht» 2020, gobierno 2021, NOS 2021, CBS 2022). ILUSTRATIVO: las 200 solicitudes de la
   muestra (se avisa en cada sección donde aparecen).
   Caso con víctimas (familias e hijos): aviso al entrar, una sola mención de la cifra de personas afectadas, sin humor ni
   opción irónica, sin fotos. Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «grupos»,
   después de sus retos. */
(function () {
  'use strict';
  var D = window.Subsidios;
  var NOMBRE = { A: 'Grupo A', B: 'Grupo B' };
  function fmt1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function de(grupo) { return D.solicitudes.filter(function (s) { return !grupo || s.grupo === grupo; }); }
  /* cuántas solicitudes caen en cada casilla con un umbral: señalada = puntaje igual o mayor que el umbral */
  function casillas(lista, u) {
    var c = { sc: 0, ss: 0, nc: 0, ns: 0 };
    lista.forEach(function (s) { var sen = s.puntaje >= u - 1e-9; c[(sen ? 's' : 'n') + (s.derecho ? 'c' : 's')]++; });
    return c;
  }
  function cbs(car) { return D.cbs.filter(function (x) { return x.caracteristica === car; }); }
  var PAIS = { 'Nederland': 'Países Bajos', 'Europa (exclusief Nederland)': 'Europa sin Países Bajos', 'Turkije': 'Turquía', 'Marokko': 'Marruecos',
    'Suriname': 'Surinam', 'Indonesie': 'Indonesia', 'Overig buiten-Europa': 'Resto fuera de Europa' };
  var QUINTO = { 'Laagste 20 procent': 'Quinto más bajo', 'Tweede 20 procent': 'Segundo quinto', 'Derde 20 procent': 'Tercer quinto',
    'Vierde 20 procent': 'Cuarto quinto', 'Hoogste 20 procent': 'Quinto más alto', 'Onbekend': 'Sin dato' };

  /* La muestra en puntos: una fila (todas) o dos (grupo A y grupo B), en escala fija de 0 a 1, con la línea del umbral.
     Cuadro azul: familia con derecho. Cuadro rojo con centro claro: solicitud sin derecho. No calcula ninguna tasa. */
  function puntos(ctx, o) {
    var ns = 'http://www.w3.org/2000/svg', W = 320, x0 = 18, x1 = 302, PASO = 0.025, filas = o.separar ? ['A', 'B'] : [null];
    var alto = o.separar ? 80 : 86, top = 18, H = top + filas.length * alto + 30;
    var X = function (v) { return Math.round(x0 + v * (x1 - x0)); };
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    svg.style.width = '100%'; svg.style.maxWidth = '600px';
    var s = '<rect x="' + X(o.umbral) + '" y="' + (top - 4) + '" width="' + (X(1) - X(o.umbral) + 2) + '" height="' + (filas.length * alto + 4) + '" fill="var(--tq-salsa)" opacity=".12"/>';
    s += '<text x="' + (X(1) + 2) + '" y="' + (top - 6) + '" font-size="11" text-anchor="end" fill="var(--tinta-suave)">Revisión a mano</text>';
    var resumen = [];
    filas.forEach(function (g, fi) {
      var base = top + (fi + 1) * alto - 4, pilas = {}, lista = de(g);
      lista.slice().sort(function (a, b) { return (a.derecho === b.derecho) ? a.puntaje - b.puntaje : (a.derecho ? -1 : 1); }).forEach(function (sol) {
        var col = Math.min(Math.floor(sol.puntaje / PASO + 1e-9), 39), k = pilas[col] = (pilas[col] || 0) + 1;
        var x = X(col * PASO) + 1, y = base - k * 5;
        if (sol.derecho) s += '<rect x="' + x + '" y="' + y + '" width="5" height="4" fill="var(--tq-anil)"/>';
        else s += '<rect x="' + x + '" y="' + y + '" width="5" height="4" fill="var(--tq-salsa)"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="3" height="2" fill="var(--tq-crema)"/>';
      });
      s += '<line x1="' + x0 + '" y1="' + base + '" x2="' + x1 + '" y2="' + base + '" stroke="var(--tinta-suave)" stroke-width="1"/>';
      s += '<text x="' + x0 + '" y="' + (top + fi * alto + 11) + '" font-size="11" font-weight="700" fill="var(--tinta-suave)">' + (g ? NOMBRE[g] + ' (' + lista.length + ')' : 'Las 200 solicitudes') + '</text>';
      var c = casillas(lista, o.umbral);
      resumen.push((g ? NOMBRE[g] : 'Todas') + ': ' + (c.sc + c.ss) + ' en revisión a mano');
    });
    var yEje = top + filas.length * alto;
    s += '<line x1="' + X(o.umbral) + '" y1="' + (top - 4) + '" x2="' + X(o.umbral) + '" y2="' + (yEje + 4) + '" stroke="var(--tq-salsa)" stroke-width="2" stroke-dasharray="3 2"/>';
    [0, 0.5, 1].forEach(function (v, i) {
      s += '<line x1="' + X(v) + '" y1="' + yEje + '" x2="' + X(v) + '" y2="' + (yEje + 4) + '" stroke="var(--tinta-suave)" stroke-width="1"/>' +
        '<text x="' + X(v) + '" y="' + (yEje + 16) + '" font-size="11" text-anchor="' + (i === 0 ? 'start' : i === 2 ? 'end' : 'middle') + '" fill="var(--tinta-suave)">' + (v === 0.5 ? '0.5' : v) + '</text>';
    });
    s += '<text x="' + X(o.umbral) + '" y="' + (yEje + 28) + '" font-size="11" font-weight="700" text-anchor="middle" fill="var(--tinta-suave)">umbral ' + o.umbral.toFixed(2).replace(/0$/, '') + '</text>';
    svg.setAttribute('aria-label', 'Puntaje de riesgo de cada solicitud, de 0 a 1, con el umbral en ' + o.umbral.toFixed(2).replace(/0$/, '') + '. ' + resumen.join('. ') + '. Las cuentas exactas están en la tabla de abajo.');
    svg.innerHTML = s; return svg;
  }
  /* Tabla de cuatro casillas de un grupo (o de todas) con sus totales: solo cuenta, no divide. */
  function cuentas(ctx, g, u) {
    var c = casillas(de(g), u);
    return ctx.tabla([(g ? NOMBRE[g] : 'Las 200') + ', umbral ' + u.toFixed(2).replace(/0$/, ''), 'Con derecho', 'Sin derecho'],
      [['En revisión a mano', String(c.sc), String(c.ss)], ['Sin revisión', String(c.nc), String(c.ns)], ['Total', String(c.sc + c.nc), String(c.ss + c.ns)]]);
  }
  function leyenda(ctx, dentro) {
    var p = ctx.el('p', 'nota'); p.innerHTML = 'Cada cuadro es una solicitud. <b>Azul:</b> la familia tenía derecho al subsidio. <b>Rojo con centro claro:</b> la solicitud no tenía derecho. La zona sombreada, desde la línea del umbral, es lo que pasa a revisión a mano.';
    dentro.appendChild(p);
  }

  window.CASO_PAGINA = {
    id: '8.8', version: 'pagina-1.0', titulo: 'LA MARCA', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de miles de familias con hijos que perdieron un subsidio y quedaron con deudas por una decisión de su gobierno. En la revelación aparece, una sola vez, cuántas personas fueron reconocidas como afectadas. No mostramos a nadie: trabajamos con documentos públicos y con una muestra de ejemplo.');
        ctx.p('Países Bajos, 2018. El gobierno paga a las familias parte de la guardería de sus hijos con un subsidio. Lo administra la oficina de subsidios de la autoridad de impuestos, que recibe cientos de miles de solicitudes y quiere encontrar las que no tienen derecho.');
        ctx.p('Para eso usa un modelo. Con decenas de indicadores, el modelo da a cada solicitud un <b>puntaje de riesgo entre 0 y 1</b>. Las solicitudes con puntaje de <b>más de 0.8</b> pasan a revisión a mano; las demás siguen su curso. Quien revisa no sabe por qué el sistema eligió cada caso.');
        ctx.p('<b>Tu encargo:</b> la dirección quiere saber si el modelo se puede seguir usando. Tú revisas sus errores.');
        ctx.desplegable('¿Qué pasa con una solicitud en revisión?', ['Revisión a mano: un empleado revisa la solicitud y los papeles de la familia. Mientras tanto, el pago puede detenerse; si encuentra un error, la oficina puede reclamar lo ya pagado.',
          'Con derecho: la familia cumplía las reglas del subsidio. Sin derecho: la solicitud pedía algo que no le tocaba.']);
        ctx.expediente([['EL MODELO DE RIESGO', 'Cómo puntúa y desde qué puntaje manda a revisión. Ya lo leíste arriba.'],
          ['UNA MUESTRA DE 200 SOLICITUDES', 'Cada una con su puntaje y con lo que se supo después: si la familia tenía derecho o no. Todavía cerrada.'],
          ['LA AUDITORIA DEL ASISTENTE', 'Una revisión de los errores del modelo, con su conclusión. Todavía no la abres.', true]]);
        ctx.aviso('<b>Datos reales y una muestra ilustrativa.</b> Cómo puntuaba el modelo, el umbral de 0.8 y lo que pasó después vienen de documentos oficiales neerlandeses. Las 200 solicitudes son <b>ilustrativas</b>: los puntajes reales no son públicos. Lo verás avisado donde aparecen.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('La dirección dice que el modelo funciona: casi todas las solicitudes quedan bien clasificadas y muy pocas sin derecho se escapan. Antes de abrir la muestra, elige <b>lo primero que revisarías</b> para decidir si se puede seguir usando.');
        ctx.apuesta(['Cuántas solicitudes de cada 100 clasifica bien, contando todas juntas',
          'Cuántas familias con derecho manda a revisión, contando grupo por grupo',
          'Cuántas solicitudes sin derecho se le escapan, contando mes por mes',
          'Cuánto dinero le ahorra al Estado, contando revisión por revisión']);
      } },

      { id: 'muestra', titulo: 'LA MUESTRA', render: function (ctx, cuerpo) {
        ctx.aviso('<b>Ilustrativo.</b> Estas 200 solicitudes son inventadas para el ejercicio; los puntajes reales no son públicos. Lo que sí es real: el puntaje entre 0 y 1 y la revisión a mano desde 0.8.');
        ctx.p('Así quedan las 200 solicitudes de la muestra con el umbral en 0.8. Cada cuadro está en la columna de su puntaje; de la línea punteada a la derecha, revisión a mano.');
        cuerpo.appendChild(puntos(ctx, { umbral: 0.8, separar: false }));
        leyenda(ctx, cuerpo);
        cuerpo.appendChild(cuentas(ctx, null, 0.8));
        ctx.desplegable('¿Qué es una solicitud bien clasificada?', ['Bien clasificada: una solicitud sin derecho que fue a revisión, o una con derecho que siguió su curso sin revisión.',
          'Mal clasificada: una solicitud con derecho que fue a revisión, o una sin derecho que pasó sin revisión.']);
        ctx.calculadora();
        var despues = ctx.el('div');
        ctx.reto({ id: 'reto_bien_clasificadas', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero',
          pregunta: 'Con el umbral en 0.8, ¿cuántas de cada 100 solicitudes de la muestra clasificó bien el modelo?',
          etiqueta: 'Tu respuesta (por cada 100, con un decimal)',
          pista: 'Suma las dos casillas bien clasificadas de la tabla, divide entre 200 y multiplica por 100.',
          alResponder: seguir, alSaltar: seguir });
        cuerpo.appendChild(despues);
        function seguir() {
          if (despues.childNodes.length) return;
          despues.appendChild(ctx.el('p', null, 'Con ese número, el modelo parece muy bueno. Ahora mira solo la fila de revisión a mano: ahí están las familias que recibieron una carta, vieron su pago detenido y tuvieron que demostrar que no hacían trampa. ¿Cuántas de esas tenían derecho?'));
          despues.appendChild(ctx.el('p', null, 'En la siguiente sección vas a abrir la muestra por grupos.'));
          ctx.listo();
        }
        if (ctx.S.retos.reto_bien_clasificadas || (ctx.S.datos._luego || {}).reto_bien_clasificadas) seguir();
      } },

      { id: 'grupos', titulo: 'QUIEN CARGA EL ERROR', render: function (ctx, cuerpo) {
        ctx.aviso('<b>Ilustrativo.</b> La misma muestra inventada de la sección anterior. Cuántos puntos sumaba cada indicador del modelo real no es público.');
        ctx.p('Uno de los indicadores del modelo distingue entre dos grupos de solicitantes: <b>A</b> y <b>B</b>. En esta muestra, los dos grupos tienen la misma proporción de solicitudes sin derecho: 6 de 150 en el grupo A y 2 de 50 en el grupo B.');
        var vista = ctx.el('div'), tablas = ctx.el('div'), r2 = ctx.el('div'), r3 = ctx.el('div'), mover = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        tablas.style.display = 'grid'; tablas.style.gap = '10px';
        function pintar(u) {
          vista.innerHTML = ''; tablas.innerHTML = '';
          vista.appendChild(puntos(ctx, { umbral: u, separar: true }));
          leyenda(ctx, vista);
          tablas.appendChild(cuentas(ctx, 'A', u)); tablas.appendChild(cuentas(ctx, 'B', u));
        }
        var sep = ctx.boton('SEPARAR LA MUESTRA POR GRUPO', function () { ctx.datos.separado = true; ctx.guardar(); ctx.registrar('separar_grupos', {}); abrir(); });
        [vista, tablas, r2, r3, mover, r4, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function abrir() {
          if (r2.childNodes.length) return;
          sep.hidden = true;
          pintar(0.8);
          ctx.calculadora(r2);
          ctx.reto({ id: 'reto_senaladas_b', titulo: '★★ RETO 2', dificultad: 2, tipo: 'numero', dentro: r2,
            pregunta: 'Con el umbral en 0.8, de cada 100 familias con derecho del grupo B, ¿cuántas fueron a revisión a mano?',
            etiqueta: 'Tu respuesta (por cada 100, con un decimal)',
            pista: 'En la tabla del grupo B, divide las familias con derecho que fueron a revisión entre el total de familias con derecho de B, y multiplica por 100.',
            alResponder: paso3, alSaltar: paso3 });
        }
        function paso3() {
          if (r3.childNodes.length) return;
          ctx.reto({ id: 'reto_veces_mas', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', dentro: r3,
            pregunta: 'Haz la misma cuenta para el grupo A. Con el umbral en 0.8, ¿cuántas veces más alto es el número del grupo B que el del grupo A?',
            etiqueta: 'Tu respuesta (veces, con un decimal)',
            pista: 'Saca el número del grupo A igual que el del B (con derecho en revisión entre el total con derecho, por 100) y divide el de B entre el de A.',
            alResponder: paso4, alSaltar: paso4 });
        }
        function paso4() {
          if (mover.childNodes.length) return;
          mover.appendChild(ctx.el('h3', null, 'MUEVE EL UMBRAL'));
          mover.appendChild(ctx.el('p', null, 'La dirección propone mover el umbral. Pruébalo: los puntos y las dos tablas cambian con él.'));
          var et = ctx.el('label', 'campo'), r = ctx.el('input'), span = ctx.el('span');
          r.type = 'range'; r.min = 0.5; r.max = 0.95; r.step = 0.05; r.value = ctx.datos.umbral || 0.8; r.style.width = '100%'; r.style.minHeight = '44px';
          et.appendChild(span); et.appendChild(r); mover.appendChild(et);
          function cambiar() {
            var v = Math.round(+r.value * 100) / 100; ctx.datos.umbral = v; ctx.guardar();
            span.textContent = 'Umbral: ' + v.toFixed(2).replace(/0$/, '');
            r.setAttribute('aria-valuetext', 'umbral ' + v.toFixed(2).replace(/0$/, ''));
            pintar(v);
          }
          r.addEventListener('input', cambiar);
          r.addEventListener('change', function () { ctx.registrar('mover_umbral', { umbral: Math.round(+r.value * 100) / 100 }); });
          cambiar();
          ctx.reto({ id: 'reto_mover_umbral', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: r4,
            pregunta: 'Mueve el umbral de 0.5 a 0.95 y mira las dos tablas. ¿Qué pasa con las familias con derecho que van a revisión?',
            opciones: ['En cualquier umbral, el grupo B pone muchas más por cada 100 familias con derecho que el A',
              'Con un umbral alto, los dos grupos quedan parejos por cada 100 familias con derecho en revisión',
              'Con un umbral bajo, el grupo A pone más que el B por cada 100 familias con derecho en revisión',
              'El umbral no cambia cuántas familias con derecho van a revisión en ninguno de los dos grupos'],
            pista: 'Prueba al menos tres umbrales y, en cada uno, compara las familias con derecho en revisión con el total con derecho de cada grupo.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Separaste las solicitudes por grupo y contaste, en cada uno, cuántas familias con derecho fueron a revisión de cada 100 familias con derecho. Ese número es la <b>tasa de falsos positivos</b>: un <b>falso positivo</b> es una familia con derecho que el modelo manda a revisión como si no lo tuviera. Las cuatro casillas de cada tabla (en revisión o no, con derecho o no) forman la <b>matriz de confusión</b>.',
            'Comparar esa tasa entre grupos es revisar la <b>equidad de los errores</b>: quién carga con los errores del modelo. La exactitud de la sección anterior juntaba todo y lo escondía. Y el umbral decide cuántas familias van a revisión, no quién carga con los errores: si un indicador ya empuja hacia arriba a un grupo, ese grupo los carga en cualquier umbral.'],
            ['../../labs/level-7/matriz-confusion.html', 'Laboratorio: matriz de confusión'], nom);
        }
        function hecho(id) { return ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]; }
        if (ctx.datos.separado || hecho('reto_senaladas_b') || hecho('reto_veces_mas') || hecho('reto_mover_umbral')) abrir();
        if (hecho('reto_senaladas_b')) paso3();
        if (hecho('reto_veces_mas')) paso4();
        if (hecho('reto_mover_umbral')) { nombrar(); ctx.listo(); }
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('La dirección quiere una auditoría de los errores del modelo, con la muestra de 200 solicitudes y el umbral en 0.8. Se la vas a encargar al asistente.');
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
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su auditoría. Puede tener un error. Revísala antes de pasarla a la dirección.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'AUDITORIA DEL ASISTENTE: ERRORES DEL MODELO POR GRUPO'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          var filas = [], tot = 0;
          ['A', 'B'].forEach(function (gr) {
            var c = casillas(de(gr), 0.8), n = de(gr).length; tot += c.ns;
            filas.push([NOMBRE[gr], String(n), String(c.ns), fmt1(c.ns / n * 100)]);
          });
          filas.push(['Total', String(D.solicitudes.length), String(tot), fmt1(tot / D.solicitudes.length * 100)]);
          pz.appendChild(ctx.el('p', null, 'Umbral: 0.8. Muestra: 200 solicitudes. Error: una solicitud que el modelo clasificó mal.'));
          pz.appendChild(ctx.tabla(['Grupo', 'Solicitudes', 'Errores', 'Errores por cada 100'], filas, { caja: 'Auditoría del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: el modelo se equivoca muy poco, ' + filas[2][3] + ' de cada 100 solicitudes. Con el grupo B no se equivoca nunca, así que no lo perjudica. Recomiendo mantener el indicador y el umbral en 0.8.'));
          pz.appendChild(ctx.el('p', 'nota', 'Muestra ilustrativa.'));
          resto.appendChild(pz);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var lib, b = casillas(de('B'), 0.8), una = de('B').filter(function (s) { return s.derecho && s.puntaje >= 0.8; })[0];
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('SUMAR LAS SOLICITUDES DE LOS GRUPOS', function () { anotar('suma', 'Grupo A: 150 solicitudes y grupo B: 50. Suman 200, igual que el total de la auditoría.'); }, 'sec', f);
          ctx.boton('RECONTAR EL GRUPO B EN LA MUESTRA', function () {
            anotar('grupo_b', 'Grupo B con el umbral en 0.8: ' + (b.sc + b.ss) + ' en revisión a mano (' + b.ss + ' sin derecho y ' + b.sc + ' con derecho) y ' + (b.nc + b.ns) + ' sin revisión (' + b.ns + ' sin derecho).');
          }, 'sec', f);
          ctx.boton('REVISAR A MANO UNA SOLICITUD DEL GRUPO B', function () {
            anotar('caso_b', 'Solicitud ' + una.id + ', grupo B: puntaje ' + una.puntaje.toFixed(2) + ', fue a revisión a mano. Con lo que se supo después: la familia tenía derecho al subsidio.');
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_auditoria', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Dónde está el error de la auditoría del asistente?',
            opciones: ['Cuenta como error solo lo que se le escapa al Estado; deja fuera a las familias con derecho en revisión',
              'Divide los errores entre todas las solicitudes del grupo; debía dividirlos entre las que fueron a revisión',
              'Audita la muestra completa; debía auditar solo las solicitudes que llegaron a la revisión a mano',
              'No tiene ningún error: con menos errores en el grupo B, el modelo no perjudica a ese grupo'],
            pista: 'Compara la columna de errores con tu respuesta del reto 1 y con lo que anotaste del grupo B.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_auditoria && !(ctx.S.datos._luego || {}).reto_error_auditoria && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar, o no, en la auditoría y qué encontraste. Busca dos comprobaciones que no salgan de la misma tabla.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('La dirección te pide una decisión: <b>qué hacer con el modelo de riesgo</b> a partir de mañana. Una decisión firmada dice qué decides, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['Seguir usando el modelo tal como está, con el umbral en 0.8',
          'Quitar el indicador que separa a los grupos y medir los errores de cada grupo antes de volver a usarlo',
          'Subir el umbral a 0.9 para que el modelo mande menos familias a revisión',
          'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para la dirección', renglones: 2, max: 300 });
        ctx.campo({ id: 'proteccion', etiqueta: 'Qué protección pediría para una familia que va a revisión', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase para la dirección. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Para la dirección: ' + d.frase.trim() + '. Protección: ' + (d.proteccion || '') + '. Certeza: ' + (d.certeza || 'Media') +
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
        var F = D.cifras;
        ctx.h3('LO QUE PASO EN LOS PAISES BAJOS');
        cuerpo.appendChild(ctx.lista([
          'El subsidio se llama kinderopvangtoeslag. Desde 2013, la oficina de subsidios usó un modelo de riesgo que aprendía de solicitudes pasadas. Según la autoridad neerlandesa de protección de datos (Autoriteit Persoonsgegevens), daba a cada solicitud un puntaje de 0 a 1, revisaba a mano las de más de 0.8 y las 100 más altas de cada mes, y quien revisaba no sabía por qué el sistema la había elegido.',
          'Uno de sus indicadores era «nacionalidad neerlandesa: sí o no». Estuvo en el modelo al menos de marzo de 2016 a octubre de 2018. En julio de 2020, esa autoridad lo calificó de discriminatorio y concluyó que el uso de la nacionalidad fue ilegal; en diciembre de 2021 multó a la autoridad de impuestos con ' + ctx.fmt(+F.multa_ap) + ' euros.',
          'En 2014, una señal sobre ' + F.arena_senal_min + ' a ' + F.arena_senal_max + ' personas llevó a una consulta que sacó la lista de las ' + ctx.fmt(+F.arena_consulta) + ' personas con nacionalidad ghanesa que habían pedido el subsidio. La propia autoridad de impuestos dijo después que esa consulta, que seleccionaba solo por nacionalidad, era desproporcionada.',
          'Bastaba una falla pequeña, como una firma faltante o una parte del pago propio sin cubrir, para que la oficina reclamara todo lo pagado en el año. De 2012 a 2019, entre ' + ctx.fmt(+F.ogs_min) + ' y ' + ctx.fmt(+F.ogs_max) + ' personas recibieron la calificación de «intención o negligencia grave»; con ella, cerca de dos de cada tres solicitudes de un plan de pagos se rechazaban.',
          '17 de diciembre de 2020: la comisión de investigación del Parlamento concluyó que se violaron los principios básicos del Estado de derecho y que se marcó injustamente a padres como defraudadores intencionales.',
          '15 de enero de 2021: el gabinete completo renunció. El gobierno anunció un primer pago de ' + ctx.fmt(+F.primer_pago) + ' euros a cada familia afectada registrada. Al 1 de abril de 2022, la oficina de reparación tenía reconocidas a ' + ctx.fmt(+F.afectados_2022_04) + ' personas afectadas, con ' + ctx.fmt(+F.hijos_2022_04) + ' hijos registrados.']));
        ctx.h3('QUIEN CARGO CON EL DAÑO');
        ctx.p('La oficina de estadística de los Países Bajos (CBS) comparó a ' + ctx.fmt(+F.cbs_n_gedupeerd) + ' personas afectadas con ' + ctx.fmt(+F.cbs_n_niet_gedupeerd) + ' que recibieron el mismo subsidio en los mismos años sin ser afectadas. Porcentaje de cada grupo:');
        var orig = cbs('herkomstland');
        ctx.barras({ categorias: orig.map(function (x) { return PAIS[x.categoria]; }), max: 100, decimales: 0,
          series: [{ nombre: 'Afectadas', valores: orig.map(function (x) { return x.gedupeerd; }), color: 'var(--tq-salsa)' },
            { nombre: 'No afectadas', valores: orig.map(function (x) { return x.niet_gedupeerd; }), color: 'var(--tq-anil)' }],
          pie: 'País de origen de quien pidió el subsidio, en % de cada grupo. Escala fija de 0 a 100. CBS, tabla 4.1.' });
        var ing = cbs('inkomen');
        ctx.barras({ categorias: ing.map(function (x) { return QUINTO[x.categoria]; }), max: 100, decimales: 0,
          series: [{ nombre: 'Afectadas', valores: ing.map(function (x) { return x.gedupeerd; }), color: 'var(--tq-salsa)' },
            { nombre: 'No afectadas', valores: ing.map(function (x) { return x.niet_gedupeerd; }), color: 'var(--tq-anil)' }],
          pie: 'Ingreso del hogar, por quintos de todos los hogares, en % de cada grupo. Escala fija de 0 a 100. CBS, tabla 4.3.' });
        ctx.p('Origen surinamés: 21 de cada 100 personas afectadas y 3 de cada 100 no afectadas, siete veces su peso. Hogares del quinto más pobre: 44 contra 11. CBS advierte que son comparaciones descriptivas: el origen, el ingreso y vivir en una ciudad grande se traslapan. Además, CBS mide el país de origen, no la nacionalidad que usaba el modelo.', 'nota');
        ctx.verificado('SUBSIDIOS EN PAISES BAJOS · VERIFICADO', [
          ['EL MODELO', 'Puntaje de 0 a 1, revisión a mano desde 0.8, decenas de indicadores y un indicador de nacionalidad neerlandesa sí o no, según el informe de la Autoriteit Persoonsgegevens (julio de 2020) y Amnistía Internacional (2021). Cuántos puntos sumaba ese indicador no es público.'],
          ['MAS QUE UN MODELO', 'El modelo elegía qué solicitudes revisar. La calificación de intención o negligencia grave, la regla de todo o nada y las investigaciones a guarderías fueron otras partes del proceso. La oficina además había recibido ' + ctx.fmt(+F.capacidad_extra) + ' euros para más supervisión, que cada año debía recuperar con menos pagos indebidos. La comisión reparte la responsabilidad entre el gobierno y el Parlamento que hicieron las reglas, el ministerio que las aplicó y los tribunales que las confirmaron.'],
          ['LA MUESTRA DEL 94', 'La comisión cita una muestra revisada con los criterios de hoy: en 94 de cada 100 casos, la calificación de intención o negligencia grave era injusta. Es una muestra, no un conteo de todas.'],
          ['EL COSTO', 'Primer pago de ' + ctx.fmt(+F.primer_pago) + ' euros por familia registrada, un gabinete que renunció y una multa de ' + ctx.fmt(+F.multa_ap) + ' euros.'],
          ['LO QUE NO SE SABE', 'Los puntajes reales, cuántas familias con derecho mandó el modelo a revisión en cada grupo y qué parte del daño vino del modelo y qué parte del resto del proceso. Nada de eso es público.']]);
        var m = /^Decido: (.+?)\. Para la dirección/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'El modelo no se veía mal contado todo junto. El daño apareció al preguntar a quién mandaba a revisión sin razón, y al contar esas familias grupo por grupo.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En los Países Bajos'], [
          ['Don Juan revisa con lupa los billetes de 500 de quien no conoce', 'El modelo manda a revisión a mano las solicitudes con puntaje alto'],
          ['Casi nunca encuentra uno falso, y casi todos sus clientes pagan sin revisión', 'La exactitud total se ve alta'],
          ['Cada revisión apena y hace esperar a un cliente honesto, y siempre a los de fuera', 'Las familias con derecho en revisión se juntan en un grupo'],
          ['Cuenta cuántos clientes honestos revisa de cada grupo antes de seguir con la regla', 'Contar las familias con derecho en revisión, grupo por grupo']]));
        ctx.cierre({ codigo: '8.8', pregunta: 'Piensa en una regla o un sistema de tu trabajo que señala personas o casos: un filtro de crédito, una alerta de fraude, una revisión de gastos, una lista de clientes a vigilar. ¿<b>A quién señala sin razón</b>? ¿<b>Cómo contarías esos errores, grupo por grupo</b>, antes de seguir usándolo?',
          etiqueta: 'Mi decisión: qué errores contaría, en qué grupos y qué haría si no se reparten parejo',
          frase: '¿Quién paga el error? Antes de confiar en un sistema que señala personas, cuenta sus errores por separado y grupo por grupo: a quién señala sin razón y a quién deja pasar.' });
        ctx.desplegable('Glosario', [
          'Falso positivo: un caso que el modelo señala y no debía; aquí, una familia con derecho que va a revisión.',
          'Tasa de falsos positivos: de cada 100 casos que no debían señalarse, cuántos se señalaron.',
          'Matriz de confusión: la tabla de cuatro casillas que cruza lo que dijo el modelo con lo que era cierto.',
          'Equidad de los errores: comparar las tasas de error entre grupos para ver quién carga con ellos.',
          'Exactitud: de cada 100 casos, cuántos clasificó bien el modelo, todos juntos.',
          'Puntaje de riesgo: un número de 0 a 1 que da el modelo; más alto, más sospecha.',
          'Umbral: el puntaje desde el que un caso se señala; moverlo cambia cuántos se señalan.',
          'Indicador: un dato de la solicitud que suma o resta puntos al puntaje.']);
        ctx.desplegable('Fuentes', [
          ['https://zoek.officielebekendmakingen.nl/blg-945542.pdf', 'Autoriteit Persoonsgegevens (julio de 2020), De verwerking van de nationaliteit van aanvragers van kinderopvangtoeslag: el modelo, el umbral de 0.8, el indicador y la consulta de 2014.'],
          ['https://nos.nl/artikel/2340965-toezichthouder-werkwijze-belastingdienst-discriminerend-en-onrechtmatig', 'NOS (17 jul 2020): las conclusiones de la autoridad de protección de datos.'],
          ['https://www.officielebekendmakingen.nl/kst-35510-2.pdf', 'Tweede Kamer (17 dic 2020), Ongekend onrecht: la calificación de intención o negligencia grave, la muestra de 94 de cada 100 y la regla de todo o nada.'],
          ['https://www.rijksoverheid.nl/documenten/2021/01/15/letterlijke-tekst-persconferentie-na-ministerraad-15-januari-2021', 'Gobierno de los Países Bajos (15 ene 2021): la renuncia del gabinete y el primer pago.'],
          ['https://nos.nl/artikel/2408587-boete-voor-belastingdienst-van-2-7-miljoen-voor-discriminatie-toeslagenouders', 'NOS (7 dic 2021): la multa.'],
          ['https://www.amnesty.org/en/documents/eur35/4686/2021/en/', 'Amnistía Internacional (2021), Xenophobic machines: cómo funcionaba el modelo.'],
          ['https://www.cbs.nl/nl-nl/maatwerk/2022/26/kenmerken-van-gedupeerde-gezinnen-toeslagenaffaire', 'CBS (28 jun 2022): personas afectadas e hijos registrados.'],
          ['https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2022/jeugdbescherming-en-de-toeslagenaffaire/4-relevante-achtergrondkenmerken', 'CBS, tablas 4.1 y 4.3: origen e ingreso de personas afectadas y no afectadas (CC BY 4.0).']
        ]);
      } }
    ]
  };
})();
