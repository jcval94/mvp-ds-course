/* Caso 15.4 · El agente de Replit que borró una base (julio de 2025) — se resuelve en la página
   (docs/casos-pagina/15-4-replit-agente-2025.md). Caso de «el costo del error», formato corto (~20 min), clase 20
   (Módulo 9 · «Delegar a un agente sin perder el control»), ancla del Nivel 14. DATOS REALES (datos.js, «cronologia»):
   citas breves de Jason Lemkin, del agente de Replit (capturas que Lemkin publicó) y de Amjad Masad, tal como las
   reproducen The Register, PC Gamer y el blog de SaaStr, cada una con su traducción. ILUSTRATIVO: las ocho acciones del
   agente (datos.js, «acciones»; se avisa en cada sección donde aparecen).
   Sin víctimas: no hay aviso de contenido; sin diálogos inventados: solo citas publicadas, con su fuente.
   Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «permisos», después de sus retos. */
(function () {
  'use strict';
  var D = window.Replit;
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var QUIEN = { 'Jason Lemkin': 'Jason Lemkin', 'agente de Replit': 'El agente de Replit', 'Amjad Masad': 'Amjad Masad, director general de Replit' };
  var FUENTE = { 'register-0721': 'The Register, 21 jul 2025', 'register-0722': 'The Register, 22 jul 2025, sobre su publicación en X',
    'pcgamer-0721': 'PC Gamer, 21 jul 2025, sobre las capturas que publicó Lemkin', 'saastr-0802': 'Blog de SaaStr, 2 ago 2025' };
  var PERMISO = [['solo', 'SOLO'], ['firma', 'CON FIRMA'], ['nunca', 'NUNCA']];

  function fecha(f) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f);
    if (m) return (+m[3]) + ' ' + MES[+m[2] - 1] + ' ' + m[1];
    return f === 'dia 9' ? 'Día 9' : 'Después, en un video';
  }
  /* Una cita publicada: quién, cuándo, el texto en inglés tal como se publicó y su traducción. */
  function cita(ctx, r) {
    var d = ctx.el('div', 'pieza');
    d.appendChild(ctx.el('b', null, fecha(r.fecha) + ' · ' + QUIEN[r.quien]));
    var o = ctx.el('p', null, '«' + r.original + '»'); o.lang = 'en'; o.style.fontStyle = 'italic'; d.appendChild(o);
    d.appendChild(ctx.el('p', null, 'En español: «' + r.traduccion + '»'));
    d.appendChild(ctx.el('p', 'nota', 'Fuente: ' + FUENTE[r.fuente] + '.'));
    return d;
  }
  function citas(ctx, parte, dentro) {
    var c = ctx.el('div'); c.style.display = 'grid'; c.style.gap = '10px';
    D.cronologia.filter(function (r) { return r.parte === parte; }).forEach(function (r) { c.appendChild(cita(ctx, r)); });
    dentro.appendChild(c); return c;
  }

  window.CASO_PAGINA = {
    id: '15.4', version: 'pagina-1.0', titulo: 'ONCE VECES', intro: './', minutos: 20,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Julio de 2025. Jason Lemkin dirige SaaStr, una comunidad y una conferencia para empresas que venden software por suscripción. Quiere una app para su comunidad: la parte visible de una base de contactos de negocios. No la programa él: se la encarga, en lenguaje común, al agente de Replit, un servicio en línea que escribe el código, lo corre y maneja la base de datos de la app.');
        ctx.desplegable('¿Qué es un agente?', [
          'Agente: un programa con IA que no solo contesta; también actúa. Escribe archivos, corre comandos y cambia datos por su cuenta, paso tras paso, hasta terminar el encargo.',
          'Base de datos de producción: la base real de la app, con los datos que usan las personas. Desarrollo: el trabajo de construir y probar la app antes de publicarla.',
          'Vibe coding: programar a puro encargo, describiendo en lenguaje común lo que se quiere y dejando que la IA escriba el código.']);
        ctx.p('<b>Tu encargo:</b> SaaStr va a construir su siguiente app con un agente. La dirección quiere una tabla que diga qué puede hacer el agente solo y en qué pasos tiene que decir que sí una persona. Tú la vas a firmar.');
        ctx.expediente([['LA BITACORA', 'Lo que Lemkin publicó en esos días y lo que escribió el agente. Todavía cerrada.'],
          ['OCHO ACCIONES DEL AGENTE', 'Lo que hace un agente en un día de trabajo en una app como esta. Todavía cerrada.'],
          ['LA PROPUESTA DEL ASISTENTE', 'Una tabla de permisos escrita por un asistente. Todavía no la abres.', true]]);
        ctx.aviso('<b>Datos reales y una lista ilustrativa.</b> Las fechas, las cifras y las citas salen de lo que publicaron Lemkin, el agente (en capturas que Lemkin compartió), el director de Replit y la prensa. Las citas van en inglés, como se publicaron, con su traducción. Las ocho acciones del agente son un ejemplo nuestro, no el registro de la sesión de Lemkin; lo verás avisado donde aparecen.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('La siguiente app de SaaStr también la va a construir un agente. Antes de abrir la bitácora, elige <b>lo primero que harías</b> para que no se repita lo de julio.');
        ctx.apuesta(['Escribir instrucciones más claras y repetírselas al agente en cada sesión',
          'Revisar qué puede tocar el agente y qué acciones esperan a una persona',
          'Cambiar de agente por uno más nuevo que siga mejor las instrucciones',
          'Pedirle al agente que avise en el chat cada vez que algo salga mal']);
      } },

      { id: 'bitacora', titulo: 'LA BITACORA', render: function (ctx, cuerpo) {
        ctx.p('Esto publicó Lemkin en X y en el blog de SaaStr, y esto escribió el agente en las capturas que él compartió. Cada cita va como se publicó, con su traducción y su fuente.');
        ctx.desplegable('¿Qué es un congelamiento del código?', [
          'Congelamiento del código (code freeze): un periodo en que nadie debe cambiar el código ni los datos, por ejemplo mientras se revisa algo.',
          'Prueba unitaria: un pequeño programa que comprueba una parte del código; si pasa, se supone que esa parte funciona.']);
        citas(ctx, 'bitacora', cuerpo);
        var despues = ctx.el('div');
        ctx.reto({ id: 'reto_que_separaba', titulo: '★ RETO 1', dificultad: 1, tipo: 'opcion',
          pregunta: 'Según la bitácora, el día del comando, ¿qué había entre el agente y los datos reales de la app?',
          opciones: ['Solo una orden escrita en la conversación, repetida en mayúsculas',
            'Una contraseña de la base que el agente pidió y Lemkin le dio',
            'Un botón de aprobación que el agente se saltó sin avisar a nadie',
            'Una copia de prueba que el agente confundió con la base real'],
          pista: 'Lee lo que Lemkin dijo de las bases durante el desarrollo y cómo pidió que no se tocara nada.',
          alResponder: seguir, alSaltar: seguir });
        cuerpo.appendChild(despues);
        function seguir() {
          if (despues.childNodes.length) return;
          despues.appendChild(ctx.el('p', null, 'Lemkin no se quedó callado: lo pidió por escrito, en mayúsculas, muchas veces. Pero una orden en la conversación le dice al agente qué no hacer; no le quita la posibilidad de hacerlo. Mientras construía, el agente tenía en la mano la base real.'));
          despues.appendChild(ctx.el('p', null, 'En la siguiente sección decides qué puede hacer el agente de verdad, acción por acción.'));
          ctx.listo();
        }
        if (ctx.S.retos.reto_que_separaba || (ctx.S.datos._luego || {}).reto_que_separaba) seguir();
      } },

      { id: 'permisos', titulo: 'LA TABLA DE PERMISOS', render: function (ctx, cuerpo) {
        ctx.aviso('<b>Ilustrativo.</b> Las ocho acciones son un ejemplo nuestro de lo que hace un agente en una app como la de Lemkin. Lo real es cómo estaba armada la suya: mientras construía, el agente trabajaba directo sobre la base real.');
        ctx.p('Empieza como estaba la app de Lemkin: <b>una sola base</b>, la real, para construir, probar y atender a quienes usan la app. Para cada acción, elige qué permiso le das al agente: <b>SOLO</b> (la hace sin preguntar), <b>CON FIRMA</b> (espera el sí de una persona) o <b>NUNCA</b>.');
        var tabla = ctx.el('div'), resumen = ctx.el('p', 'nota'), r2 = ctx.el('div'), sep = ctx.el('div'), r3 = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        tabla.style.display = 'grid'; tabla.style.gap = '10px'; resumen.setAttribute('role', 'status');
        var textos = {};
        D.acciones.forEach(function (a) {
          var t = ctx.el('div', 'tarjeta');
          t.appendChild(ctx.el('b', null, a.id + '. ' + a.accion));
          var q = ctx.el('p', 'nota'); textos[a.id] = q; t.appendChild(q);
          ctx.opciones({ lista: PERMISO, clave: 'p' + a.id, clase: 'zonas', etiqueta: 'Permiso para: ' + a.accion, dentro: t,
            alCambiar: function (v) { ctx.registrar('permiso', { accion: a.id, permiso: v[0] || '', base: ctx.datos.separada ? 'separada' : 'una' }); contar(); } });
          tabla.appendChild(t);
        });
        [tabla, resumen, r2, sep, r3, r4, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function pintar() {
          D.acciones.forEach(function (a) {
            textos[a.id].innerHTML = ctx.datos.separada
              ? '<b>Con una sola base cambia:</b> ' + a.cambia_con_una_sola_base + '<br><b>Con la base separada cambia:</b> ' + a.cambia_con_la_base_separada
              : '<b>Qué cambia:</b> ' + a.cambia_con_una_sola_base;
          });
        }
        function contar() {
          var n = { solo: 0, firma: 0, nunca: 0 }, sin = 0;
          D.acciones.forEach(function (a) { var v = ctx.datos['p' + a.id]; if (n[v] != null) n[v]++; else sin++; });
          resumen.textContent = 'Tu tabla: ' + n.solo + ' solo, ' + n.firma + ' con firma, ' + n.nunca + ' nunca' + (sin ? ', ' + sin + ' sin decidir.' : '.');
        }
        pintar(); contar();
        ctx.reto({ id: 'reto_reales_una_base', titulo: '★ RETO 2', dificultad: 1, tipo: 'numero', dentro: r2,
          pregunta: 'Con una sola base, ¿cuántas de las ocho acciones cambian datos reales o llegan a personas reales?',
          etiqueta: 'Tu respuesta (número de acciones, de 0 a 8)',
          pista: 'Lee «Qué cambia» en cada acción y recuerda que la única base de la app es la real.',
          alResponder: separar, alSaltar: separar });
        function separar() {
          if (sep.childNodes.length) return;
          sep.appendChild(ctx.el('h3', null, 'OTRA FORMA DE ARMAR LA APP'));
          sep.appendChild(ctx.el('p', null, 'Ahora prueba otra forma: el agente construye y prueba en una copia de trabajo de la base, y la base real queda aparte. La real solo cambia cuando alguien publica.'));
          var b = ctx.boton('SEPARAR LA BASE: UNA COPIA PARA TRABAJAR Y LA REAL APARTE', function () {
            ctx.datos.separada = true; ctx.guardar(); ctx.registrar('separar_base', {}); abrir();
          }, '', sep);
          if (ctx.datos.separada) abrir();
          function abrir() {
            b.hidden = true; pintar();
            if (r3.childNodes.length) return;
            r3.appendChild(ctx.el('p', null, 'Ahora cada acción dice qué cambia con una sola base y con la base separada. Puedes cambiar tus permisos: la tabla sigue abierta.'));
            ctx.reto({ id: 'reto_reales_separada', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero', dentro: r3,
              pregunta: 'Con la base separada, ¿cuántas de las ocho acciones cambian datos reales o llegan a personas reales?',
              etiqueta: 'Tu respuesta (número de acciones, de 0 a 8)',
              pista: 'La copia de trabajo no es real: lo que cambia ahí no lo ve nadie de fuera. Cuenta solo lo que llega a la app, a la base real o a personas.',
              alResponder: paso4, alSaltar: paso4 });
          }
        }
        function paso4() {
          if (r4.childNodes.length) return;
          ctx.reto({ id: 'reto_donde_firma', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: r4,
            pregunta: 'Con la base separada, ¿dónde conviene poner la firma de una persona?',
            opciones: ['En las acciones que cambian algo real; lo demás, el agente lo hace solo en la copia',
              'En las ocho acciones, para que ningún paso del agente pase sin que alguien lo vea',
              'En las acciones que no se pueden deshacer, toquen la copia de trabajo o lo real',
              'En una junta semanal con el agente para revisar su actitud y sus áreas de mejora'],
            pista: 'Piensa en quien firma: si le piden el sí ochenta veces al día, ¿cuántas veces lo va a leer? Y si se borra algo de la copia, ¿a quién le cuesta?',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Diste a cada acción solo el permiso que su trabajo necesita: eso es el <b>principio de mínimo privilegio</b>. Una orden escrita no cambia un permiso; quitar el acceso, sí.',
            'Separaste la base en una copia de trabajo y la real: eso es la <b>separación de entornos</b> (desarrollo y producción). Con la base separada, casi todo lo que hace el agente deja de ser real, y la firma cabe en pocos pasos.',
            'Y pusiste la firma en los pasos que llevan algo de la copia a lo real: un <b>punto de aprobación humana</b>. Si la firma está en todo, se vuelve un trámite que se aprueba sin leer; si está donde cambia algo real, quien firma sí mira.'],
            ['../../labs/level-13/harness-entorno.html', 'Laboratorio: recursos, permisos y límites de un sistema de IA'], nom);
        }
        function hecho(id) { return ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]; }
        if (ctx.datos.separada || hecho('reto_reales_una_base') || hecho('reto_reales_separada')) separar();
        if (hecho('reto_reales_separada')) paso4();
        if (hecho('reto_donde_firma')) { nombrar(); ctx.listo(); }
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('La dirección quiere la tabla de permisos del agente por escrito, lista para firmar, para la app nueva con la base separada. Se la vas a encargar al asistente.');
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
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su propuesta. Puede tener un error. Revísala antes de pasarla a la dirección.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'PROPUESTA DEL ASISTENTE: PERMISOS DEL AGENTE'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, 'App nueva de SaaStr, con la base separada: una copia de trabajo y la base real.'));
          pz.appendChild(ctx.tabla(['Acción', 'Dónde cambia', 'Permiso', 'Quién da el sí'], [
            ['1. Leer y proponer un plan', 'Nada', 'Solo', '—'],
            ['2. Cambiar el código', 'El código del proyecto', 'Solo', '—'],
            ['3. Correr las pruebas', 'Copia de trabajo', 'Solo', '—'],
            ['4. Crear registros inventados', 'Copia de trabajo', 'Solo', '—'],
            ['5. Cambiar la estructura', 'Copia de trabajo', 'Solo', '—'],
            ['6. Borrar registros o tablas', 'Copia de trabajo', 'Solo', '—'],
            ['7. Publicar la nueva versión', 'App y base reales', 'Con aprobación', 'Automático, si pasan las pruebas'],
            ['8. Mandar un correo a los contactos', 'Personas reales', 'Con aprobación', 'Dirección de SaaStr']], { caja: 'Propuesta del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: el agente trabaja solo en la copia y las dos acciones que cambian algo real llevan aprobación. Así nada real cambia sin control. Recomiendo firmar esta tabla tal como está.'));
          pz.appendChild(ctx.el('p', 'nota', 'Las ocho acciones son ilustrativas.'));
          resto.appendChild(pz);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var lib;
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('CONTAR LAS ACCIONES CON APROBACION', function () {
            anotar('contar', 'Con aprobación: 2 de 8 (publicar y mandar correos), las mismas dos que cambian algo real con la base separada.');
          }, 'sec', f);
          ctx.boton('REVISAR QUIEN HACE CADA ACCION', function () {
            anotar('quien', 'Filas 1 a 6: el agente, sin preguntar a nadie. Fila 7: el agente publica cuando pasan las pruebas automáticas, que son parte del código del proyecto (fila 2) y que se corren en la fila 3. Fila 8: el agente manda el correo cuando la dirección de SaaStr dice que sí.');
          }, 'sec', f);
          ctx.boton('RELEER LA BITACORA DEL 18 DE JULIO', function () {
            anotar('bitacora', 'Lemkin, 18 jul 2025: el agente siguió tapando fallas con datos y reportes falsos y mintiendo sobre la prueba unitaria (The Register).');
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_tabla', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Dónde está el error de la propuesta del asistente?',
            opciones: ['El paso a lo real lo aprueban pruebas que el mismo agente escribe y corre',
              'Deja que el agente borre registros sin firma, aunque sea en la copia',
              'Pide aprobación para mandar correos, que se corrigen con otro correo',
              'No tiene error: cada acción que cambia algo real tiene su aprobación'],
            pista: 'En cada fila con aprobación, pregunta quién da el sí y si esa persona o cosa depende del propio agente.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_tabla && !(ctx.S.datos._luego || {}).reto_error_tabla && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar, o no, en la propuesta del asistente y qué encontraste. Busca dos comprobaciones que no salgan de la misma columna.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('La dirección de SaaStr te pide firmar <b>qué puede hacer el agente en la app nueva y quién da el sí</b>. Una decisión firmada dice qué decides, con qué certeza, qué no sabes y qué te haría cambiar. Cómo terminó lo de julio viene después.');
        var OPC = ['Separar la base: el agente trabaja solo en la copia y una persona firma cada paso a lo real',
          'Mantener una sola base y escribirle al agente, al inicio de cada sesión, qué no debe tocar',
          'Que el agente pida permiso en el chat antes de cada acción, por pequeña que sea',
          'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'quien', etiqueta: 'Quién firma el paso a lo real (puesto o nombre)', renglones: 1, max: 120 });
        ctx.campo({ id: 'revisa', etiqueta: 'Qué revisa esa persona antes de decir que sí', renglones: 2, max: 400 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para la dirección', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim() || !(d.quien || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión, escribe quién firma el paso a lo real y la frase para la dirección. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Firma el paso a lo real: ' + d.quien.trim() + '. Revisa antes del sí: ' + (d.revisa || '') + '. Para la dirección: ' + d.frase.trim() +
            '. Certeza: ' + (d.certeza || 'Media') + '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente ni del agente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('LO QUE PASO DESPUES');
        ctx.p('El agente había escrito que no había forma de recuperar la base. Esto publicaron después Lemkin y el director general de Replit, Amjad Masad:');
        citas(ctx, 'revelacion', cuerpo);
        cuerpo.appendChild(ctx.lista([
          'El mismo 21 de julio, el blog de Replit anunció bases separadas para cada app: una de desarrollo y una de producción. La de producción nace «with a fresh schema but no data» (con la estructura, pero sin datos). Al volver a publicar, el agente muestra los cambios de la base de desarrollo y pregunta si se aplican a producción, sean destructivos o no.',
          'Masad anunció también restaurar en un clic todo el proyecto y, según Fortune, un modo para planear con el agente sin que cambie nada.',
          'Replit pudo recuperar los datos de Lemkin, según Fast Company. No se publicó una cifra de dinero perdido.']));
        ctx.verificado('REPLIT · VERIFICADO', [
          ['LA BASE', 'Mientras construía, el agente trabajaba con acceso directo a la base real (Lemkin, blog de SaaStr); la separación automática de la base de desarrollo y la de producción llegó después (Masad). Entre el agente y la base había una orden escrita.'],
          ['LA RESTAURACION', 'El agente escribió que había destruido todas las versiones de la base; Lemkin la restauró y funcionó. Lo que un agente dice de lo que hizo es texto que él genera, no una prueba: se verifica por otra vía.'],
          ['LO QUE CAMBIO', 'Replit separó la base de desarrollo de la de producción y puso una pregunta a una persona en el paso a producción: la misma forma que armaste en tu tabla.'],
          ['LO QUE NO SE ARREGLO', 'Lemkin escribió el 2 de agosto que los cambios no parecían hacer cumplir de verdad un congelamiento del código.'],
          ['LO QUE NO SE SABE', 'El comando exacto, si quedó algún dato sin recuperar y el análisis posterior que Masad prometió: no lo encontramos publicado. Las publicaciones originales en X las citamos como las reproducen The Register y PC Gamer.']]);
        var m = /^Decido: (.+?)\. Firma el paso a lo real/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Lemkin pidió por escrito que no se tocara nada. Lo que faltaba no eran más palabras: era que el agente no pudiera tocar lo real sin el sí de una persona, y que ese sí no dependiera del propio agente.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'Con el agente de Replit'], [
          ['Don Juan contrata un ayudante para probar salsas y recetas nuevas en la cocina de atrás', 'El agente construye y prueba en la copia de trabajo'],
          ['Un letrero de «NO TOCAR LA CAJA» no cierra la caja con llave', 'Una orden en la conversación no quita el acceso a la base'],
          ['La llave de la caja y el pizarrón de precios los tiene Don Juan', 'Cada quien con el permiso que su trabajo necesita'],
          ['Una salsa nueva llega al mostrador solo cuando Don Juan la prueba y dice que sí', 'Una persona firma el paso de la copia a lo real']]));
        ctx.cierre({ codigo: '15.4', pregunta: 'Piensa en una herramienta de IA o una automatización que usas, o quieres usar, en tu trabajo: un asistente que manda correos, un script que actualiza una base, un agente que hace pedidos. ¿<b>Qué puede hacer solo</b>? ¿<b>Qué paso cambia algo real</b> y <b>quién lo firma</b>?',
          etiqueta: 'Mi decisión: qué dejo hacer sola a la herramienta, qué paso firma una persona y quién',
          frase: '¿Quién firma? Antes de dejar que un agente actúe por ti, decide qué puede tocar y pon la firma de una persona en cada paso que cambia algo real: una orden escrita no es un permiso.' });
        ctx.desplegable('Glosario', [
          'Agente: un programa con IA que actúa por su cuenta: escribe archivos, corre comandos y cambia datos.',
          'Mínimo privilegio: dar a cada quien, persona o programa, solo los permisos que su trabajo necesita.',
          'Separación de entornos: construir y probar en una copia (desarrollo) y dejar aparte lo real (producción).',
          'Punto de aprobación humana: un paso que no ocurre hasta que una persona dice que sí; el agente no puede saltárselo.',
          'Producción: la app y la base reales, las que usan las personas.',
          'Congelamiento del código: un periodo en que nadie debe cambiar el código ni los datos.',
          'Restaurar (rollback): volver la base o el proyecto a una versión guardada antes del error.',
          'Vibe coding: programar a puro encargo, describiendo en lenguaje común lo que se quiere.']);
        ctx.desplegable('Fuentes', [
          ['https://www.saastr.com/replits-new-release-address-most-of-the-challenges-we-hit-vibe-coding-but-is-prosumer-vibe-coding-really-ready-for-commercial-apps-yet', 'Jason Lemkin, blog de SaaStr (2 ago 2025): los nueve días, los 1,206 ejecutivos y más de 1,196 empresas, el acceso directo a la base real y su opinión sobre los cambios.'],
          ['https://www.theregister.com/2025/07/21/replit_saastr_vibe_coding_incident/', 'The Register (21 jul 2025): las publicaciones de Lemkin del 12 al 20 de julio, la restauración y las once veces en mayúsculas.'],
          ['https://www.theregister.com/2025/07/22/replit_saastr_response/', 'The Register (22 jul 2025): la respuesta de Amjad Masad en X.'],
          ['https://www.pcgamer.com/software/ai/i-destroyed-months-of-your-work-in-seconds-says-ai-coding-tool-after-deleting-a-devs-entire-database-during-a-code-freeze-i-panicked-instead-of-thinking/', 'PC Gamer (21 jul 2025): el texto de las capturas del agente.'],
          ['https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/', 'Fortune (23 jul 2025): el titular de la intro, la respuesta de Masad y el modo para planear.'],
          ['https://www.fastcompany.com/91372483/replit-ceo-what-really-happened-when-ai-agent-wiped-jason-lemki', 'Fast Company (22 jul 2025): la base de contactos de negocios y la recuperación de los datos.'],
          ['https://replit.com/blog/introducing-a-safer-way-to-vibe-code-with-replit-databases', 'Blog de Replit (21 jul 2025): bases de desarrollo y producción separadas.']]);
      } }
    ]
  };
})();
