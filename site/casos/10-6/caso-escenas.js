/* Caso 10.6 · Sweeney y el expediente del gobernador (Massachusetts, 1997) — se resuelve en la página
   (docs/casos-pagina/10-6-sweeney-gobernador-1997.md). El ID 10.6 es PROVISIONAL: corresponde a E66 del temario.
   Caso de «el costo del error», formato corto (~25 min), clase 21 (vie 7 may 2027, Módulo 10, «Lo que el modelo no debía
   saber»), junto a 14.1 COMPAS. Hábito `verificar`.
   DATOS REALES (datos.js, cifras): Sweeney (1997, 2000, 2002), Golle (2006), Barth-Jones (2012) y HHS (regla de HIPAA).
   ILUSTRATIVO: la lista de 750 votantes nacidos en 1951 y los ocho registros sin nombre (se avisa donde aparecen). El
   registro R-0417 reproduce los conteos que Sweeney publicó para el caso real (6, 3 y 1).
   Datos de salud de una persona real: ningún dato médico se muestra ni se insinúa; sin humor ni opción irónica. Las claves
   de los retos viven solo en la base. Regla: la herramienta se nombra en «cruce», después de sus retos. */
(function () {
  'use strict';
  var D = window.Sweeney, F = D.cifras;
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MAX_FILAS = 12;
  function fecha(m, d) { return d + ' ' + MES[m - 1] + ' ' + D.anio; }
  function sexo(s) { return s === 'M' ? 'Mujer' : 'Hombre'; }
  function registro(id) { return D.registros.filter(function (r) { return r[0] === id; })[0]; }
  /* p: [votante, cp, mes, día, sexo]; r: [registro, cp, mes, día, sexo];
     f = { fecha: 'no' | 'dia' | 'mes' | 'anio', cp: 'no' | '5' | '3', sexo: 'no' | 'si' } */
  function pasa(p, r, f) {
    if (f.fecha === 'dia' && (p[2] !== r[2] || p[3] !== r[3])) return false;
    if (f.fecha === 'mes' && p[2] !== r[2]) return false;
    if (f.cp === '5' && p[1] !== r[1]) return false;
    if (f.cp === '3' && p[1].slice(0, 3) !== r[1].slice(0, 3)) return false;
    return !(f.sexo === 'si' && p[4] !== r[4]);
  }
  function quedan(r, f) { return D.padron.filter(function (p) { return pasa(p, r, f); }); }

  /* Ficha de un registro del archivo: tres datos y nada médico. */
  function ficha(ctx, r) {
    var pz = ctx.el('div', 'pieza');
    pz.appendChild(ctx.el('b', null, 'REGISTRO ' + r[0] + ' · ARCHIVO SIN NOMBRES'));
    pz.appendChild(ctx.tabla(['Dato', 'Valor'], [['Código postal', r[1]], ['Nacimiento', fecha(r[2], r[3])], ['Sexo', sexo(r[4])],
      ['Nombre', '(no viene en el archivo)'], ['Datos médicos', '(no se muestran)']]));
    return pz;
  }

  /* Mesa de cruce: el alumno enciende los filtros y ve las filas de la lista que quedan. No cuenta por él: muestra hasta
     12 filas y, si hay más, dice que no caben. o = { clave, niveles, ids, inicial } */
  function mesa(ctx, dentro, o) {
    var d = ctx.datos, k = o.clave;
    d[k] = d[k] || { reg: o.inicial, fecha: 'no', cp: 'no', sexo: 'no' };
    if (o.ids.indexOf(d[k].reg) < 0) d[k].reg = o.inicial;
    var caja = ctx.el('div'), sel = ctx.el('div'), ver = ctx.el('div'), ctrl = ctx.el('div'), lista = ctx.el('div');
    lista.setAttribute('aria-live', 'polite');
    [sel, ver, ctrl, lista].forEach(function (x) { caja.appendChild(x); });
    dentro.appendChild(caja);
    function grupo(titulo, campo, pares) {
      ctrl.appendChild(ctx.el('p', 'nota', titulo));
      var g = ctx.el('div', 'zonas unidades'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', titulo);
      pares.forEach(function (par) {
        var b = ctx.el('button', 'opcion', par[1]); b.type = 'button'; b.dataset.v = par[0];
        b.setAttribute('aria-pressed', String(d[k][campo] === par[0]));
        b.addEventListener('click', function () {
          d[k][campo] = par[0]; ctx.guardar();
          g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.v === par[0])); });
          pintar(true);
        });
        g.appendChild(b);
      });
      ctrl.appendChild(g);
    }
    function elegir() {
      sel.innerHTML = '';
      if (o.ids.length < 2) return;
      sel.appendChild(ctx.el('p', 'nota', 'Registro del archivo que cruzas:'));
      var g = ctx.el('div', 'zonas unidades'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Registro que cruzas');
      o.ids.forEach(function (id) {
        var b = ctx.el('button', 'opcion', id); b.type = 'button';
        b.setAttribute('aria-pressed', String(d[k].reg === id));
        b.addEventListener('click', function () {
          d[k].reg = id; ctx.guardar();
          g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.textContent === id)); });
          pintar(true);
        });
        g.appendChild(b);
      });
      sel.appendChild(g);
    }
    function pintar(registrar) {
      var r = registro(d[k].reg), f = d[k], filas = quedan(r, f);
      ver.innerHTML = ''; ver.appendChild(ficha(ctx, r));
      lista.innerHTML = '';
      var vistas = filas.slice(0, MAX_FILAS).map(function (p) { return ['V-' + ('000' + p[0]).slice(-4), p[1], fecha(p[2], p[3]), sexo(p[4])]; });
      lista.appendChild(ctx.tabla(['Votante', 'Código postal', 'Nacimiento', 'Sexo'], vistas, { caja: 'Personas de la lista que pasan los filtros' }));
      if (!filas.length) lista.appendChild(ctx.el('p', 'nota', 'Nadie de la lista pasa estos filtros.'));
      else if (filas.length > MAX_FILAS) lista.appendChild(ctx.el('p', 'nota', 'Y más personas que no caben aquí: la lista sigue. Enciende más filtros para acotarla.'));
      else lista.appendChild(ctx.el('p', 'nota', 'Esas son todas las personas de la lista que pasan los filtros.'));
      if (registrar) ctx.registrar('filtro', { reg: f.reg, fecha: f.fecha, cp: f.cp, sexo: f.sexo });
    }
    elegir();
    grupo('Fecha de nacimiento', 'fecha', o.niveles ? [['no', 'Sin filtro'], ['dia', 'Día, mes y año'], ['mes', 'Mes y año'], ['anio', 'Solo el año']]
      : [['no', 'Sin filtro'], ['dia', 'Fecha completa']]);
    grupo('Código postal', 'cp', o.niveles ? [['no', 'Sin filtro'], ['5', 'Cinco dígitos'], ['3', 'Tres dígitos']] : [['no', 'Sin filtro'], ['5', 'Código postal']]);
    grupo('Sexo', 'sexo', [['no', 'Sin filtro'], ['si', 'Sexo']]);
    pintar(false);
    return {
      abrir: function (ids) { o.ids = ids; elegir(); pintar(false); }
    };
  }

  window.CASO_PAGINA = {
    id: '10.6', version: 'pagina-1.0', titulo: 'SIN NOMBRE', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata del expediente médico de una persona real y de los datos de salud de miles de familias. No mostramos ni insinuamos ningún dato médico de nadie: trabajamos con documentos publicados y con una lista de ejemplo.');
        ctx.p('Massachusetts, 1997. La Group Insurance Commission (GIC) compra el seguro médico de los empleados del estado. Guarda datos de cada atención médica de unas ' + ctx.fmt(+F.gic_personas) + ' personas, empleados y sus familias, con casi cien datos por atención.');
        ctx.p('La comisión quiere compartir el archivo con investigadores. Le quitó los nombres; en cada registro quedan, entre otros datos, el <b>código postal</b>, la <b>fecha de nacimiento</b> y el <b>sexo</b>.');
        ctx.p('<b>Tu encargo:</b> antes de que el archivo salga, la comisión quiere saber si de verdad nadie puede saber de quién es cada registro. Tú lo verificas.');
        ctx.desplegable('¿Qué es una lista de votantes?', ['En Estados Unidos, cada ciudad lleva la lista de las personas registradas para votar, y la mayoría de las ciudades la vende.',
          'La de Cambridge, Massachusetts, traía el nombre, el domicilio, el código postal, la fecha de nacimiento y el sexo de cada votante.']);
        ctx.expediente([['EL ARCHIVO SIN NOMBRES', 'Un registro por atención médica, sin nombre. Del archivo vas a ver solo ocho registros, y ninguno de sus datos médicos.'],
          ['UNA LISTA DE VOTANTES', 'Nombre, domicilio, código postal, fecha de nacimiento y sexo. Todavía cerrada.'],
          ['LA REVISION DEL ASISTENTE', 'Una revisión de privacidad del archivo, con su conclusión. Todavía no la abres.', true]]);
        ctx.aviso('<b>Datos reales y una lista ilustrativa.</b> Lo que guardaba la comisión, la lista de Cambridge y sus cifras vienen de artículos publicados. La lista de 750 votantes y los ocho registros que vas a cruzar son <b>ilustrativos</b>: inventados, porque los reales son datos personales. Lo verás avisado donde aparecen.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('Toma un registro del archivo, sin nombre, y búscalo en la lista de votantes de su ciudad con sus tres datos: el código postal, la fecha de nacimiento y el sexo. Antes de abrir la lista, apuesta <b>cuántas personas vas a encontrar</b>.');
        ctx.apuesta(['Cientos de personas: el registro se pierde entre muchos vecinos',
          'Unas decenas de personas: habría que revisarlas una por una',
          'Un puñado, de dos a cinco: no se sabría cuál de todas es',
          'Una sola persona: con esos tres datos ya no queda nadie más']);
      } },

      { id: 'lista', titulo: 'LA LISTA DE VOTANTES', render: function (ctx, cuerpo) {
        ctx.aviso('<b>Ilustrativo.</b> Esta lista y estos registros son inventados: los reales son datos personales. La lista es un tramo de 750 votantes de una ciudad de ejemplo, todos nacidos en ' + D.anio + ', con los mismos datos que traía la lista de Cambridge (sin nombres ni domicilios: cada votante es un número).');
        ctx.p('Este es el registro <b>R-0417</b> del archivo de la comisión. Debajo está la lista de votantes. Enciende los filtros con los datos del registro y mira quién queda.');
        var zona = ctx.el('div'), r1 = ctx.el('div'), paso = ctx.el('div'), r2 = ctx.el('div');
        [zona, r1, paso, r2].forEach(function (x) { cuerpo.appendChild(x); });
        var m = mesa(ctx, zona, { clave: 'mesa1', niveles: false, ids: ['R-0417'], inicial: 'R-0417' });
        var ocho = D.registros.map(function (r) { return r[0]; });
        ctx.reto({ id: 'reto_solo_fecha', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', dentro: r1,
          pregunta: 'Deja encendido un solo filtro: la fecha de nacimiento del registro R-0417. ¿Cuántas personas de la lista quedan?',
          etiqueta: 'Tu respuesta (personas)',
          pista: 'Pon «Fecha completa» y deja el código postal y el sexo en «Sin filtro». Cuenta las filas.',
          alResponder: segundo, alSaltar: segundo });
        function segundo() {
          if (paso.childNodes.length) return;
          paso.appendChild(ctx.el('p', null, 'Prueba también el código postal solo y el sexo solo. Cada dato, por separado, deja a varias personas. Ahora enciende los tres filtros, uno después del otro, y mira qué pasa con la lista.'));
          paso.appendChild(ctx.el('p', null, 'La comisión tiene miles de registros. Aquí tienes ocho, todos de personas nacidas en ' + D.anio + '. Elige cada uno arriba y crúzalo con la lista con los tres filtros encendidos.'));
          m.abrir(ocho);
          ctx.reto({ id: 'reto_ocho_registros', titulo: '★★ RETO 2', dificultad: 2, tipo: 'numero', dentro: r2,
            pregunta: 'Con los tres filtros encendidos, ¿en cuántos de los ocho registros queda una sola persona en la lista?',
            etiqueta: 'Tu respuesta (registros, de 0 a 8)',
            pista: 'Para cada registro, con fecha, código postal y sexo encendidos, anota cuántas filas quedan. Cuenta los registros con una sola fila.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (ctx.S.retos.reto_solo_fecha || (ctx.S.datos._luego || {}).reto_solo_fecha) segundo();
      } },

      { id: 'cruce', titulo: 'OTRA VERSION DEL ARCHIVO', render: function (ctx, cuerpo) {
        ctx.p('¿Pasa solo en una lista de ejemplo? La investigadora Latanya Sweeney describió así la lista real de Cambridge: <b>' + F.sexos + '</b> valores para el sexo, <b>' + F.codigos_postales +
          '</b> códigos postales de cinco dígitos, fechas de nacimiento en un rango de <b>' + F.dias + ' días</b> por <b>' + F.anios + ' años</b>, y <b>' + ctx.fmt(+F.votantes_cambridge_1997) + '</b> votantes.');
        ctx.p('Piensa en cada combinación posible de los tres datos como una caja, y en cada votante como alguien que entra en la caja de sus datos.', 'nota');
        var calc = ctx.el('div'), r3 = ctx.el('div'), real = ctx.el('div'), zona = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        [calc, r3, real, zona, r4, nom].forEach(function (x) { cuerpo.appendChild(x); });
        ctx.calculadora(calc);
        ctx.reto({ id: 'reto_cajas_por_votante', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', dentro: r3,
          pregunta: '¿Cuántas cajas hay por cada votante de la lista de Cambridge?',
          etiqueta: 'Tu respuesta (cajas por votante, con un decimal)',
          pista: 'Primero cuenta las cajas: multiplica cuántos valores puede tomar cada dato. Después divide entre el número de votantes.',
          alResponder: medir, alSaltar: medir });
        function medir() {
          if (real.childNodes.length) return;
          real.appendChild(ctx.el('p', null, 'Con tantas cajas por persona, casi todas quedan vacías o con una sola persona dentro. En 1997, Sweeney lo midió en la lista real de Cambridge: de cada 100 votantes, cuántos quedaban solos en su caja con cada combinación de datos.'));
          ctx.barras({ categorias: ['Solo la fecha de nacimiento', 'Fecha y sexo', 'Fecha y código postal de 5 dígitos', 'Fecha y código postal completo'], max: 100, decimales: 0,
            series: [{ nombre: 'Votantes únicos', valores: [+F.unicos_fecha, +F.unicos_fecha_sexo, +F.unicos_fecha_cp5, +F.unicos_fecha_cp_completo], color: 'var(--tq-salsa)' }],
            pie: 'De cada 100 votantes de la lista de Cambridge de 1997 (' + ctx.fmt(+F.votantes_cambridge_1997) + '), cuántos quedan como la única persona con esos datos. Sweeney (1997), tabla 3. Escala fija de 0 a 100.' }, real);
          real.appendChild(ctx.el('p', null, 'La comisión puede publicar otra versión del archivo, con menos detalle. Abajo puedes elegir cuánto detalle deja cada dato y probar cada versión con los ocho registros.'));
          ctx.aviso('<b>Ilustrativo.</b> La misma lista inventada y los mismos ocho registros de la sección anterior.', real);
          mesa(ctx, zona, { clave: 'mesa2', niveles: true, ids: D.registros.map(function (r) { return r[0]; }), inicial: 'R-0417' });
          ctx.reto({ id: 'reto_version_archivo', titulo: '★★★ RETO 4', dificultad: 3, tipo: 'opcion', dentro: r4,
            pregunta: '¿Qué versión del archivo deja al menos cinco personas posibles en la lista para cada uno de los ocho registros?',
            opciones: ['Fecha de nacimiento completa y código postal de cinco dígitos, sin el sexo',
              'Mes y año de nacimiento, código postal de cinco dígitos y el sexo',
              'Solo el año de nacimiento, tres dígitos del código postal y el sexo',
              'Fecha de nacimiento completa y el sexo, sin ningún código postal'],
            pista: 'Pon cada versión con los filtros y revisa los ocho registros: basta uno con menos de cinco filas para descartarla.',
            alResponder: nombrar, alSaltar: nombrar });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Cruzaste un archivo sin nombres con una lista pública que sí los tiene, usando los datos que comparten. Eso es una <b>reidentificación</b> por cruce de bases, también llamada <b>ataque de enlace</b>. El código postal, la fecha de nacimiento y el sexo no señalan a nadie por separado, pero juntos sí: se llaman <b>cuasi-identificadores</b>.',
            'Contar cuántas personas caben en cada combinación es medir el <b>k-anonimato</b>: un archivo es k-anónimo si cada combinación de cuasi-identificadores aparece al menos k veces. Publicar un dato con menos detalle, por ejemplo una fecha sin el día, se llama <b>generalización</b>. Verificar que un archivo es anónimo es intentar cruzarlo antes de que lo haga otro.'], null, nom);
          ctx.listo();
        }
        function hecho(id) { return ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]; }
        if (hecho('reto_cajas_por_votante') || hecho('reto_version_archivo')) medir();
        if (hecho('reto_version_archivo')) nombrar();
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Antes de decidir, la comisión quiere una revisión de privacidad del archivo original (fecha completa, código postal de cinco dígitos y sexo), hecha con los ocho registros y la lista. Se la vas a encargar al asistente.');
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
          var orig = { fecha: 'dia', cp: '5', sexo: 'si' };
          function minimo(f) { return Math.min.apply(null, D.registros.map(function (r) { return quedan(r, f).length; })); }
          function maximo(f) { return Math.max.apply(null, D.registros.map(function (r) { return quedan(r, f).length; })); }
          var soloCp = minimo({ fecha: 'no', cp: '5', sexo: 'no' }), soloSexo = minimo({ fecha: 'no', cp: 'no', sexo: 'si' }), soloFecha = minimo({ fecha: 'dia', cp: 'no', sexo: 'no' });
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su revisión. Puede tener un error. Revísala antes de pasarla a la comisión.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'REVISION DE PRIVACIDAD DEL ASISTENTE'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, 'Archivo: versión original, con fecha de nacimiento completa, código postal de cinco dígitos y sexo. Prueba: los ocho registros contra la lista de ' + D.padron.length + ' votantes.'));
          pz.appendChild(ctx.tabla(['Dato revisado', 'Personas que deja el registro con menos'], [['Código postal', String(soloCp)], ['Sexo', String(soloSexo)], ['Fecha de nacimiento', String(soloFecha)]], { caja: 'Revisión del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: ningún dato deja a una sola persona; aun en el registro más difícil, cada dato deja al menos ' + soloFecha + ' personas posibles. El archivo es anónimo y se puede publicar tal como está.'));
          pz.appendChild(ctx.el('p', 'nota', 'Lista y registros ilustrativos.'));
          resto.appendChild(pz);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var lib, r417 = registro('R-0417');
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('RECONTAR LA FECHA SOLA EN LOS OCHO', function () {
            var fs = { fecha: 'dia', cp: 'no', sexo: 'no' };
            anotar('fecha', 'Con la fecha sola, los ocho registros dejan entre ' + minimo(fs) + ' y ' + maximo(fs) + ' personas cada uno.');
          }, 'sec', f);
          ctx.boton('SUMAR LAS PERSONAS DE LA LISTA', function () {
            anotar('suma', 'La lista tiene ' + D.padron.length + ' personas, todas nacidas en ' + D.anio + ': la misma que dice usar la revisión.');
          }, 'sec', f);
          ctx.boton('REVISAR A MANO EL REGISTRO R-0417', function () {
            var n = function (fl) { return quedan(r417, fl).length; };
            anotar('r0417', 'Registro R-0417: código postal solo, ' + n({ fecha: 'no', cp: '5', sexo: 'no' }) + '; sexo solo, ' + n({ fecha: 'no', cp: 'no', sexo: 'si' }) +
              '; fecha sola, ' + n({ fecha: 'dia', cp: 'no', sexo: 'no' }) + '; fecha y sexo, ' + n({ fecha: 'dia', cp: 'no', sexo: 'si' }) + '; los tres datos, ' + n(orig) + '.');
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_memo', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Qué error hace que la conclusión del asistente no se sostenga?',
            opciones: ['Prueba cada dato por separado; nunca cuenta cuántas personas quedan con los tres juntos',
              'Cuenta mal la fecha: con ese dato solo, uno de los ocho registros deja a una sola persona',
              'Usa el promedio de personas por dato; debía usar el registro que menos personas deja',
              'No tiene ningún error: si ningún dato deja a una sola persona, el archivo es anónimo'],
            pista: 'Compara lo que revisó el asistente con lo que hiciste en la lista con el registro R-0417.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_memo && !(ctx.S.datos._luego || {}).reto_error_memo && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar, o no, en la revisión del asistente y qué encontraste. Busca dos comprobaciones que no salgan de la misma tabla.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('La comisión te pide una decisión: <b>qué versión del archivo sale</b>, si sale alguna. Una decisión firmada dice qué decides, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['Publicar el archivo tal como está: fecha completa, código postal y sexo',
          'Publicar solo año, tres dígitos del código postal y sexo, tras contar grupos',
          'Publicar mes y año de nacimiento con el código postal completo y el sexo',
          'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para la comisión', renglones: 2, max: 300 });
        ctx.campo({ id: 'comprobar', etiqueta: 'Qué comprobaría antes de que salga cualquier versión', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase para la comisión. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Para la comisión: ' + d.frase.trim() + '. Comprobaría: ' + (d.comprobar || '') + '. Certeza: ' + (d.certeza || 'Media') +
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
        ctx.h3('LO QUE PASO EN MASSACHUSETTS');
        cuerpo.appendChild(ctx.lista([
          'La GIC guardaba datos de unas ' + ctx.fmt(+F.gic_personas) + ' personas, empleados del estado y sus familias. Como se creía que eran anónimos, dio una copia a investigadores y vendió otra a la industria.',
          'Latanya Sweeney compró por ' + F.precio_lista + ' dólares la lista de votantes de Cambridge, en dos disquetes: nombre, domicilio, código postal, fecha de nacimiento y sexo de cada votante. La lista de 1997 tenía ' + ctx.fmt(+F.votantes_cambridge_1997) + ' personas.',
          'William Weld era el gobernador de Massachusetts, vivía en Cambridge y su expediente médico estaba en los datos de la GIC. En la lista, ' + F.gobernador_misma_fecha + ' personas tenían su fecha de nacimiento; ' + F.gobernador_mismo_sexo + ' eran hombres, y solo ' + (+F.gobernador_mismo_cp === 1 ? 'uno' : F.gobernador_mismo_cp) + ' vivía en su código postal: él. Son las mismas cuentas que hiciste con el registro R-0417. Aquí no aparece ningún dato de su expediente.',
          'Con el censo de 1990, Sweeney estimó que ' + F.eeuu_unicos_pct + ' de cada 100 personas en Estados Unidos (216 millones de 248 millones) probablemente quedaban solas en su combinación de código postal de cinco dígitos, sexo y fecha de nacimiento; con el condado en lugar del código postal, ' + F.eeuu_unicos_condado_pct + ' de cada 100. Con el censo de 2000, Philippe Golle rehízo la cuenta y obtuvo ' + F.golle_unicos_pct + ' de cada 100.',
          'En 2002, Sweeney publicó un artículo que define el k-anonimato como una forma de proteger archivos así.',
          'Hoy, en Estados Unidos, una de las vías de la regla de privacidad de datos de salud (HIPAA, «safe harbor») pide quitar de las fechas todo menos el año y dejar del código postal solo los tres primeros dígitos, y eso solo si esa zona tiene más de 20,000 personas.']));
        ctx.h3('LA CRITICA');
        ctx.p('En 2012, Daniel Barth-Jones revisó el caso. La lista de votantes no era toda la ciudad: tenía ' + ctx.fmt(+F.votantes_cambridge_1997) + ' personas y Cambridge tenía unas ' + ctx.fmt(+F.bj_poblacion_cambridge) + ' en 1996-97; unas ' + ctx.fmt(+F.bj_fuera_de_la_lista) +
          ' no estaban en la lista. Ser el único en la lista no prueba ser el único en la ciudad: él estima entre ' + F.bj_prob_correcta_min + ' y ' + F.bj_prob_correcta_max + ' de cada 100 la probabilidad de que ese cruce, hecho solo con la lista, señalara a la persona correcta. Además, el gobernador era una figura pública y la prensa había publicado datos que ayudaban a buscarlo en el archivo.');
        ctx.p('Barth-Jones no dice que no haya riesgo: dice que el riesgo se mide contra la población completa, no contra una lista incompleta. Es otra verificación, hecha sobre la primera.', 'nota');
        ctx.verificado('SWEENEY Y EL GOBERNADOR · VERIFICADO', [
          ['EL ARCHIVO', 'Unas ' + ctx.fmt(+F.gic_personas) + ' personas, casi cien datos por atención, sin nombres, compartido con investigadores y vendido a la industria (Sweeney, 1997 y 2002).'],
          ['LA LISTA', ctx.fmt(+F.votantes_cambridge_1997) + ' votantes de Cambridge en 1997, comprada por ' + F.precio_lista + ' dólares. Solo con la fecha de nacimiento, ' + F.unicos_fecha + ' de cada 100 quedaban solos; con la fecha y el código postal de cinco dígitos, ' + F.unicos_fecha_cp5 + ' (Sweeney, 1997).'],
          ['EL CRUCE', F.gobernador_misma_fecha + ' personas con la fecha, ' + F.gobernador_mismo_sexo + ' hombres, ' + F.gobernador_mismo_cp + ' en el código postal (Sweeney, 2002).'],
          ['LA CUENTA NACIONAL', F.eeuu_unicos_pct + ' de cada 100 con el censo de 1990 (Sweeney, 2000); ' + F.golle_unicos_pct + ' con el de 2000 (Golle, 2006). Son estimaciones con datos del censo, no un cruce persona por persona.'],
          ['LA CRITICA', 'Una lista con poco más de la mitad de la ciudad; entre ' + F.bj_prob_correcta_min + ' y ' + F.bj_prob_correcta_max + ' de cada 100 de probabilidad de acertar el cruce (Barth-Jones, 2012).'],
          ['LO QUE NO SE SABE', 'Qué datos exactos traía cada registro de la GIC, quién más recibió copias y si alguien más cruzó el archivo. Del expediente del gobernador no publicamos nada.']]);
        var m = /^Decido: (.+?)\. Para la comisión/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Quitar el nombre no volvió anónimo el archivo. Lo que lo mostró fue intentar el cruce y contar cuántas personas quedaban con cada combinación.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En Massachusetts'], [
          ['Don Juan le pasa a un proveedor su lista del club de cumpleaños, sin nombres', 'La comisión comparte datos médicos sin nombres'],
          ['Deja la colonia, el día del cumpleaños y si es hombre o mujer', 'Deja el código postal, la fecha de nacimiento y el sexo'],
          ['En una colonia, pocos cumplen el mismo día: los vecinos saben quién es quién', 'Con una lista de votantes, casi todos quedan solos en su combinación'],
          ['Antes de compartir, cuenta cuántos clientes caben en cada combinación', 'Antes de publicar, cruzar con una lista pública y contar']]));
        ctx.cierre({ codigo: '10.6', pregunta: 'Piensa en un archivo de tu trabajo que se comparte «sin nombres»: una base de clientes, una encuesta, un reporte de ventas por persona. ¿<b>Con qué otra lista se podría cruzar</b>? ¿<b>Cómo verificarías cuántas personas quedan en cada combinación</b> antes de compartirlo?',
          etiqueta: 'Mi decisión: con qué lista lo cruzaría, qué combinación contaría y qué quitaría si alguien queda solo',
          frase: '¿Cómo lo verifico? Que un archivo no traiga nombres no lo vuelve anónimo: antes de compartirlo, intenta cruzarlo con una lista pública y cuenta cuántas personas quedan en cada combinación de datos.' });
        ctx.desplegable('Glosario', [
          'Cuasi-identificador: un dato que no señala a nadie solo, pero sí junto con otros (código postal, fecha de nacimiento, sexo).',
          'Reidentificación: saber de quién es un registro que venía sin nombre.',
          'Ataque de enlace o cruce de bases: unir dos archivos por los datos que comparten para pasar el nombre de uno al otro.',
          'k-anonimato: cada combinación de cuasi-identificadores aparece al menos k veces en el archivo.',
          'Generalización: publicar un dato con menos detalle (el año en vez de la fecha, tres dígitos del código postal).',
          'Lista de votantes: el registro de las personas inscritas para votar en una ciudad.',
          'Código postal (ZIP): en Estados Unidos, cinco dígitos que señalan una zona de reparto de correo.']);
        ctx.desplegable('Fuentes', [
          ['https://latanyasweeney.org/JLME.pdf', 'Sweeney, L. (1997). Weaving Technology and Policy Together to Maintain Confidentiality. Journal of Law, Medicine & Ethics, 25, 98-110: la comisión, las 135,000 personas, la copia para un investigador, la lista de Cambridge de 1997 y su tabla 3.'],
          ['https://dataprivacylab.org/projects/identifiability/paper1.pdf', 'Sweeney, L. (2000). Simple Demographics Often Identify People Uniquely. Carnegie Mellon University, Data Privacy Working Paper 3: la lista comprada por 20 dólares, las cajas (2 × 5 × 365 × 100) y el 87 de cada 100 con el censo de 1990.'],
          ['https://www.cs.ubc.ca/~laks/cpsc504/kanonymity.pdf', 'Sweeney, L. (2002). k-anonymity: a model for protecting privacy. International Journal of Uncertainty, Fuzziness and Knowledge-Based Systems, 10(5), 557-570: el archivo de la GIC, la copia vendida y el cruce del gobernador (6, 3 y 1).'],
          ['https://crypto.stanford.edu/~pgolle/papers/census.html', 'Golle, P. (2006). Revisiting the Uniqueness of Simple Demographics in the US Population. WPES 2006: 63 de cada 100 con el censo de 2000.'],
          ['https://fpf.org/wp-content/uploads/2025/05/DBJ_Weld_Re-Identification.pdf', 'Barth-Jones, D. (2012). The «Re-Identification» of Governor William Weld\'s Medical Information: A Critical Re-Examination of Health Data Identification Risks and Privacy Protections, Then and Now: la lista incompleta, la población de Cambridge y la probabilidad de acertar.'],
          ['https://www.hhs.gov/hipaa/for-professionals/special-topics/de-identification/index.html', 'Departamento de Salud de EE. UU. (HHS), guía de desidentificación de HIPAA: la vía «safe harbor» (año, tres dígitos del código postal, 20,000 personas).']
        ]);
      } }
    ]
  };
})();
