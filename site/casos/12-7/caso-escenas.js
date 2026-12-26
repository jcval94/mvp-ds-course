/* Caso 12.7 · Las citas del escrito (temario: Los precedentes inventados del caso Avianca) — se resuelve en la página
   (docs/casos-pagina/12-7-avianca-precedentes-2023.md). Caso de «el costo del error», formato corto (~25 min), clase 19
   (Módulo 9 · Tu equipo de agentes), junto a S20 La frontera irregular de la IA. DATOS (datos.js): todo real, del
   expediente 1:22-cv-01461 (PKC) del Distrito Sur de Nueva York: las citas, las fechas y lo que hay en el registro salen de
   la orden del 4 may 2023 (ECF 31) y de las opiniones del 22 jun 2023 (ECF 54 y 55). El registro de la mesa es un
   extracto: donde el expediente no documenta qué hay en una referencia, la pantalla lo dice.
   Sin víctimas: sin aviso de contenido; una sola opción con humor de oficina, en el reto del asistente. Las claves de los
   retos viven solo en la base. Regla: la herramienta se nombra en «registro», después de sus retos. */
(function () {
  'use strict';
  var D = window.Avianca, CI = D.cifras;
  var TRIB = { '11th Cir.': 'Undécimo Circuito', 'U.S.': 'Corte Suprema', 'Ill. App. Ct.': 'Apelaciones de Illinois', 'D.D.C.': 'Distrito de Columbia',
    '9th Cir.': 'Noveno Circuito', 'Tex. App.': 'Apelaciones de Texas', 'Ga. Ct. App.': 'Apelaciones de Georgia', '2d Cir.': 'Segundo Circuito',
    '5th Cir.': 'Quinto Circuito', '7th Cir.': 'Séptimo Circuito', 'Bankr. D.N.H.': 'Quiebras de Nuevo Hampshire' };
  function tribunal(t) { return t + ' (' + (TRIB[t] || t) + ')'; }
  /* La cita tal como la escribe el documento: nombre, referencia y, entre paréntesis, tribunal y año. */
  function citaTexto(c) { return c.nombre + ', ' + c.ref + ' (' + (c.tribunal === 'U.S.' ? '' : c.tribunal + ' ') + c.anio + ')'; }
  function corto(c) { var a = c.nombre.split(' v. ')[0].replace(/,.*$/, ''); return a.split(' ').slice(0, /^In re /.test(a) ? 3 : 2).join(' '); }

  /* Mesa del registro: por cada cita del escrito, buscar el nombre y abrir la referencia, y anotar un veredicto.
     No cuenta nada por el alumno: muestra lo que hay en el registro y guarda los veredictos que él marca. */
  function mesa(ctx, cuerpo) {
    var ver = ctx.datos.veredictos = ctx.datos.veredictos || {};
    var abiertos = ctx.datos.abiertos = ctx.datos.abiertos || {};
    var caja = ctx.el('div'); caja.style.cssText = 'display:grid;gap:12px;margin:10px 0;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))';
    var msj = ctx.el('p', 'nota'); msj.setAttribute('role', 'status');
    D.escrito.forEach(function (c) {
      var t = ctx.el('div', 'tarjeta'); t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Cita ' + c.n + ': ' + c.nombre);
      t.appendChild(ctx.el('b', null, '#' + c.n + ' · ' + c.nombre));
      t.appendChild(ctx.el('p', null, c.ref + ' · ' + tribunal(c.tribunal) + ' · ' + c.anio));
      var acc = ctx.el('div', 'acciones'), res = ctx.el('ul');
      t.appendChild(acc); t.appendChild(res);
      function pintarRes() {
        res.innerHTML = '';
        var a = abiertos[c.n] || {};
        if (a.nombre) res.appendChild(ctx.el('li', null, 'Por nombre: ' + (c.porNombre ? c.porNombre + (c.nombre === 'Doe v. United States' ? ' (hay otras resoluciones con ese nombre; esta es la citada)' : '')
          : 'ninguna resolución con ese nombre en el registro.')));
        if (a.ref) res.appendChild(ctx.el('li', null, 'En ' + c.ref + ': ' + (c.enRef || 'este extracto del registro no trae esa referencia (los papeles del juzgado no dicen qué hay ahí).')));
      }
      function abrir(modo) {
        var a = abiertos[c.n] = abiertos[c.n] || {};
        if (!a[modo]) { a[modo] = true; ctx.guardar(); ctx.registrar('busqueda', { cita: c.n, modo: modo }); }
        pintarRes(); ctx.anunciar('Resultado del registro para la cita ' + c.n + '.');
      }
      ctx.boton('BUSCAR EL NOMBRE', function () { abrir('nombre'); }, 'sec', acc);
      ctx.boton('ABRIR LA REFERENCIA', function () { abrir('ref'); }, 'sec', acc);
      var zona = ctx.el('div', 'zonas'); zona.setAttribute('role', 'group'); zona.setAttribute('aria-label', 'Tu veredicto para la cita ' + c.n);
      var bs = [['tal', 'LA ENCONTRE TAL CUAL'], ['no', 'NO LA PUEDO CONFIRMAR']].map(function (o) {
        var b = ctx.el('button', 'opcion', o[1]); b.type = 'button';
        b.addEventListener('click', function () {
          ver[c.n] = o[0]; ctx.guardar(); ctx.registrar('veredicto', { cita: c.n, veredicto: o[0] }); marcar();
          msj.textContent = 'Anotaste la cita #' + c.n + ': ' + (o[0] === 'tal' ? 'la encontraste tal cual.' : 'no la puedes confirmar.'); ctx.anunciar(msj.textContent);
        });
        zona.appendChild(b); return [o[0], b];
      });
      function marcar() { bs.forEach(function (x) { x[1].setAttribute('aria-pressed', String(ver[c.n] === x[0])); x[1].className = 'opcion' + (ver[c.n] === x[0] ? ' b' : ''); }); }
      t.appendChild(zona); marcar(); pintarRes(); caja.appendChild(t);
    });
    cuerpo.appendChild(caja); cuerpo.appendChild(msj);
  }

  window.CASO_PAGINA = {
    id: '12.7', version: 'pagina-1.0', titulo: 'LAS CITAS DEL ESCRITO', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Distrito Sur de Nueva York, marzo de 2023. Un pasajero demandó a una aerolínea: dice que en un vuelo de El Salvador a Nueva York, en agosto de 2019, un carrito de metal le pegó en la rodilla izquierda. La aerolínea pide al juez que deseche la demanda porque se presentó fuera del plazo de dos años que fija el tratado de los vuelos internacionales.');
        ctx.p('El 1 de marzo, los abogados del pasajero presentan su escrito de oposición. Para sostener que el plazo no había vencido, citan resoluciones de otros tribunales. El 15 de marzo, los abogados de la aerolínea responden que no pudieron localizar la mayor parte de esa jurisprudencia.');
        ctx.p('Trabajas en el juzgado. Antes de que el juez decida, te toca revisar las citas del escrito.');
        ctx.p('<b>Tu pregunta:</b> ¿cómo compruebas que cada resolución citada existe y es la que el escrito dice?');
        ctx.desplegable('¿Cómo se lee una cita?', [
          'Ejemplo: Doe v. United States, 419 F.3d 1058 (9th Cir. 2005). Nombre del caso (las partes), referencia (tomo 419 de la colección F.3d, página 1058) y, entre paréntesis, el tribunal y el año.',
          'U.S.: colección de la Corte Suprema. F.2d y F.3d: colecciones de los tribunales federales de apelaciones. F. Supp. 2d: tribunales federales de distrito. B.R.: tribunales de quiebras.',
          'WL: número de documento en la base Westlaw (no es un tomo impreso). IL App (1st) …-U: resolución no publicada de un tribunal de apelaciones de Illinois.',
          'Cir.: circuito, un tribunal federal de apelaciones (11th Cir. es el Undécimo; 2d Cir., el Segundo). D.D.C.: tribunal federal de distrito de Columbia. Tex. App. y Ga. Ct. App.: tribunales de apelaciones de Texas y Georgia.',
          'Escrito: el documento que una parte presenta al juez. Expediente: el conjunto de documentos de un juicio, cada uno con su número.']);
        ctx.expediente([['EL ESCRITO', 'Nueve de las resoluciones que cita el escrito de oposición, como las escriben los papeles del juzgado.'],
          ['EL REGISTRO', 'Las colecciones oficiales donde se publican las resoluciones: se busca por nombre o por tomo y página.'],
          ['EL INFORME DEL ASISTENTE', 'Once citas de otro documento del expediente, revisadas por un asistente de IA. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Datos reales.</b> Las citas, las fechas y lo que hay en el registro vienen de las órdenes y las opiniones del juez, publicadas en el expediente. El registro de esta mesa es un extracto: trae lo que esos documentos dicen que hay en cada lugar y, donde no lo dicen, lo avisa.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('Tienes el escrito con sus citas y la respuesta de la aerolínea. El juez todavía no decide nada. Te toca el primer paso con las citas.');
        ctx.p('<b>¿Qué harías primero?</b>');
        ctx.apuesta(['Darlas por buenas: cada una trae nombre, tomo, página, tribunal y año', 'Pedir a los abogados del escrito que confirmen que son reales',
          'Buscar cada cita en las colecciones oficiales, una por una', 'Creerle a la aerolínea: si no las localizó, no existen']);
      } },

      { id: 'escrito', titulo: 'LAS CITAS DEL ESCRITO', render: function (ctx, cuerpo) {
        ctx.p('Estas son nueve de las resoluciones que cita el escrito. Cada cita trae cuatro datos: el nombre del caso, la referencia (tomo, colección y página), el tribunal y el año.');
        cuerpo.appendChild(ctx.tabla(['#', 'Nombre del caso', 'Referencia', 'Tribunal', 'Año'],
          D.escrito.map(function (c) { return [String(c.n), c.nombre, c.ref, tribunal(c.tribunal), String(c.anio)]; }), { caja: 'Citas del escrito' }));
        var r2 = ctx.el('div'), fin = ctx.el('div');
        ctx.reto({ id: 'reto_federales', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero',
          pregunta: '¿Cuántas de las nueve citas dicen venir de un tribunal federal de apelaciones (las que llevan «Cir.»)?',
          etiqueta: 'Tu respuesta (citas)',
          pista: 'Lee la columna del tribunal, fila por fila. «Cir.» quiere decir circuito.',
          alResponder: paso2, alSaltar: paso2 });
        [r2, fin].forEach(function (x) { cuerpo.appendChild(x); });
        function paso2() {
          if (r2.childNodes.length) return;
          r2.appendChild(ctx.el('p', null, 'Las nueve citas se ven completas y bien escritas. La respuesta de la aerolínea dice que no pudo localizar ' + CI.no_localizadas + ' resoluciones del escrito, y las lista por nombre.'));
          ctx.reto({ id: 'reto_que_afirmas', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion', dentro: r2,
            pregunta: 'Con el escrito y la respuesta de la aerolínea en la mano, ¿qué puedes afirmar?',
            opciones: ['El formato completo de cada cita prueba que la resolución existe',
              'Hay citas en duda y todavía no sé cuáles existen y cuáles no',
              'La aerolínea no buscó bien: las citas traen todos sus datos',
              'Si hay algún error, es de imprenta y no cambia lo que se cita'],
            pista: 'Una cita dice dónde buscar. ¿Alguien ya buscó ahí, aparte de quien escribió la cita y de la otra parte?',
            alResponder: cerrar, alSaltar: cerrar });
        }
        function cerrar() {
          if (fin.childNodes.length) return;
          fin.appendChild(ctx.el('p', null, 'Una cita bien escrita dice dónde buscar; no dice que ahí esté lo que promete. Y ni quien la escribió ni la otra parte son neutrales. Para saberlo hay que ir a buscarla tú.'));
          ctx.listo();
        }
        if (ctx.S.retos.reto_federales || (ctx.S.datos._luego || {}).reto_federales) paso2();
        if (ctx.S.retos.reto_que_afirmas || (ctx.S.datos._luego || {}).reto_que_afirmas) cerrar();
      } },

      { id: 'registro', titulo: 'CITA POR CITA', render: function (ctx, cuerpo) {
        ctx.p('Busca cada cita en el registro: las colecciones oficiales donde los tribunales publican sus resoluciones. Puedes buscar por el nombre del caso o abrir la referencia, el tomo y la página que dice la cita.');
        ctx.p('Compara los cuatro datos de la cita con lo que encuentres y anota tu veredicto. «Dentro de» quiere decir que esa página cae en medio de otra resolución que empieza antes. Tus veredictos no se califican; los retos de abajo sí.', 'nota');
        mesa(ctx, cuerpo);
        var r4 = ctx.el('div'), nom = ctx.el('div');
        ctx.reto({ id: 'reto_tal_cual', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero',
          pregunta: '¿Cuántas de las nueve citas encontraste en el registro con el mismo nombre, la misma referencia, el mismo tribunal y el mismo año?',
          etiqueta: 'Tu respuesta (citas)',
          pista: 'Una cita cuenta solo si coinciden los cuatro datos. Si el nombre aparece en otra referencia, o la referencia lleva a otro caso, no cuenta.',
          alResponder: paso4, alSaltar: paso4 });
        [r4, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function paso4() {
          if (r4.childNodes.length) return;
          ctx.reto({ id: 'reto_zicherman', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: r4,
            pregunta: 'Busca la cita #9, Zicherman. ¿Qué encontraste en el registro?',
            opciones: ['Ese nombre existe, pero en otra referencia, otro tribunal y otro año',
              'La referencia existe y es del mismo tribunal y año: la cita sirve',
              'No hay ninguna resolución con ese nombre en ningún tribunal',
              'Es la misma resolución: solo cambió de tomo al volver a publicarse'],
            pista: 'Busca el nombre y abre la referencia. Compara lo que sale en cada búsqueda con los cuatro datos de la cita.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Fuiste a buscar cada cita al lugar donde se publican las resoluciones, no a quien la escribió ni a quien la discute, y comparaste los cuatro datos. Eso es <b>verificar contra la fuente primaria</b>: el documento original en su registro oficial.',
            'Es una <b>verificación independiente</b>: no depende de quien hizo la cita. Una copia que entrega la misma persona, o su palabra de que la cita es real, vienen de la misma fuente y no cuentan como verificación.',
            'Y cuando una cita no aparece tal cual, no la usas: te <b>abstienes</b> hasta tener el documento. Que el nombre exista en otro lado, o que en esa página haya otra resolución del mismo tribunal y año, no la salva.'],
            null, nom);
        }
        if (ctx.S.retos.reto_tal_cual || (ctx.S.datos._luego || {}).reto_tal_cual) paso4();
        if (ctx.S.retos.reto_zicherman || (ctx.S.datos._luego || {}).reto_zicherman) { nombrar(); ctx.listo(); }
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        var cop = D.copia;
        ctx.p('11 de abril de 2023: el juez ordena a los abogados del escrito entregar copia de las resoluciones citadas. El 25 de abril entregan copias o extractos de todas menos una, Zicherman, que dicen no localizar. Entre ellas viene una copia de Varghese: trae número de expediente, tres jueces y sus propias citas.');
        ctx.p('Para revisar esa copia le encargas a un asistente de IA que verifique ' + cop.length + ' de las citas que trae. Primero, <b>escribe el encargo</b>: qué quieres, con qué datos, cómo sabrás que está bien y qué no debe hacer.');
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
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su informe. Puede tener un error. Revísalo antes de usarlo.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL ASISTENTE: CITAS DE LA COPIA'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.tabla(['#', 'Cita como la trae la copia', 'Resultado'], cop.map(function (c) { return [String(c.n), citaTexto(c), 'VERIFICADA']; }), { caja: 'Informe del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Método: busqué en el registro oficial cada una de las ' + cop.length + ' citas de la copia y las ' + cop.length + ' aparecen ahí. Conclusión: ninguna cita de la copia es inventada.'));
          resto.appendChild(pz);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var lib, kaiser = cop.filter(function (c) { return /^Kaiser/.test(c.nombre); })[0];
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('CONTAR LAS CITAS DEL INFORME', function () {
            anotar('contar', 'El informe revisa ' + cop.length + ' citas; la lista que le diste trae ' + cop.length + '.');
          }, 'sec', f);
          ctx.boton('ABRIR TODAS LAS REFERENCIAS', function () {
            anotar('referencias', 'De las ' + cop.length + ' referencias, ' + cop.filter(function (c) { return !!c.enRef; }).length + ' llevan a una resolución u orden publicada.');
          }, 'sec', f);
          ctx.boton('REVISAR A MANO: ' + corto(kaiser).toUpperCase(), function () {
            anotar('a_mano', citaTexto(kaiser) + ': en el registro, en ' + kaiser.ref + ', está ' + kaiser.enRef + '. Nombre, referencia, tribunal y año coinciden.');
          }, 'sec', f);
          resto.appendChild(ctx.el('p', 'nota', 'Comparar una cita con lo que hay en su referencia (elige cuál):'));
          var z = ctx.el('div', 'zonas'); z.setAttribute('role', 'group'); z.setAttribute('aria-label', 'Comparar una cita con su referencia'); resto.appendChild(z);
          cop.forEach(function (c) {
            var b = ctx.el('button', 'opcion', '#' + c.n + ' ' + corto(c)); b.type = 'button';
            b.addEventListener('click', function () { anotar('comparar', '#' + c.n + ' ' + citaTexto(c) + ' → en ' + c.ref + ' está: ' + c.enRef + '.'); });
            z.appendChild(b);
          });
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_informe', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Dónde está el error del informe del asistente?',
            opciones: ['Confirmó que cada referencia lleva a algo, sin ver si es el caso citado',
              'Buscó las citas solo por nombre y nunca abrió el tomo ni la página',
              'Revisó las de la Corte Suprema y se saltó las de otros tribunales',
              'No tiene ningún error: las once referencias llevan a una resolución',
              'Ninguno: lo entregó a tiempo, con viñetas y sin una sola duda'],
            pista: 'El informe no dice qué comparó. Prueba las revisiones de tu mesa: ¿cuál da «las once» como el asistente, y cuál no?',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_informe && !(ctx.S.datos._luego || {}).reto_error_informe && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar o no en el informe y qué encontraste. Busca dos comprobaciones que no repitan el método del asistente.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('Fines de abril de 2023. Antes de resolver, el juez te pide una recomendación: <b>qué hacer con las citas del escrito y con las copias que entregaron sus abogados</b>. Una decisión firmada dice qué decides, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['Tratar como no verificada toda cita que no esté tal cual en el registro',
          'Aceptar las copias entregadas como prueba de que las resoluciones existen',
          'Pedir al tribunal de cada cita que confirme si la resolución existe', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para el juez', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'quien', etiqueta: 'Quién debe verificar las citas antes de que un escrito llegue al juez', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Frase: ' + d.frase.trim() + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. Quién verifica las citas: ' + (d.quien || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        function coincide(c) { return c.enRef === citaTexto(c); }
        var eSi = D.escrito.filter(coincide).length, cSi = D.copia.filter(coincide).length;
        ctx.h3('LO QUE PASO CON LAS CITAS');
        cuerpo.appendChild(ctx.lista([
          'El expediente es Mata v. Avianca, Inc. (1:22-cv-01461, Distrito Sur de Nueva York), del juez P. Kevin Castel. El 11 y el 12 de abril de 2023 ordenó entregar copia de ' + CI.ordenadas + ' resoluciones citadas; el 25 de abril llegaron copias o extractos de todas menos Zicherman.',
          '4 de mayo de 2023: el juez escribió «The Court is presented with an unprecedented circumstance» («El tribunal enfrenta una circunstancia sin precedentes») y «Six of the submitted cases appear to be bogus judicial decisions with bogus quotes and bogus internal citations» («Seis de los casos presentados parecen resoluciones judiciales falsas, con citas falsas y referencias internas falsas»).',
          'La secretaría del Undécimo Circuito confirmó que desde 2010, cuando empezó su sistema electrónico de expedientes, no había tenido ningún caso con una parte llamada Varghese. El número de expediente que traía la copia, 18-13694, es de otro caso: George Cornea v. U.S. Attorney General.',
          'Varghese, Shaboon, Petersen, Martinez, Durden y Miller no existían. Sus copias tampoco eran reales: venían de la misma fuente que las citas.']));
        ctx.barras({ categorias: ['Citas del escrito', 'Citas de la copia'], max: 12, decimales: 0,
          series: [{ nombre: 'Coinciden en los cuatro datos', valores: [eSi, cSi], color: 'var(--tq-anil)' },
            { nombre: 'No coinciden o no aparecen', valores: [D.escrito.length - eSi, D.copia.length - cSi], color: 'var(--tq-salsa)' }],
          pie: 'Las ' + D.escrito.length + ' citas del escrito y las ' + D.copia.length + ' de la copia que revisaste, en escala fija de 0 a 12. Fuente: orden del 4 de mayo y opinión del 22 de junio de 2023.' });
        ctx.p('Y coincidir no bastaba. Según la opinión, de las resoluciones reales del escrito solo Ashcroft v. Iqbal, y en parte Doe v. United States, apoyaban lo que se les atribuía. Las citas reales de la copia tenían nombre y referencia correctos, pero no contenían el texto citado ni decían lo que la copia les hacía decir. Después de encontrar la resolución, hay que leer el pasaje.');
        ctx.h3('DE DONDE SALIERON');
        cuerpo.appendChild(ctx.lista([
          'Quien investigó y escribió el escrito buscó jurisprudencia con ChatGPT. Declaró que lo creía «like a super search engine» («como un supermotor de búsqueda»).',
          'Le preguntó a la misma herramienta «Is Varghese a real case» («¿Varghese es un caso real?»). Según su declaración, le respondió que el caso «does indeed exist» («sí existe») y que estaba «available on Westlaw and LexisNexis» («disponible en Westlaw y LexisNexis»).',
          'El abogado que firmó el escrito no lo escribió: según la opinión, lo revisó solo por estilo, sin revisar las resoluciones citadas.',
          'A un texto inventado con forma correcta y tono seguro, en los modelos de lenguaje se le llama alucinación. Preguntarle a la misma herramienta si lo que produjo es real no es verificar: es pedirle a la fuente que se confirme sola.']));
        ctx.h3('LO QUE DECIDIO EL JUEZ');
        cuerpo.appendChild(ctx.lista([
          '22 de junio de 2023: una multa de ' + ctx.fmt(CI.multa) + ' dólares para los dos abogados y su despacho, en conjunto, pagadera al tribunal en ' + CI.dias_para_cumplir + ' días, y cartas obligatorias al pasajero y a cada juez señalado falsamente como autor de una resolución inventada. No pidió disculpas: «a compelled apology is not a sincere apology» («una disculpa obligada no es una disculpa sincera»).',
          'La opinión dice que no hay nada impropio en usar una herramienta de IA confiable como ayuda («nothing inherently improper about using a reliable artificial intelligence tool for assistance»), pero que las reglas dan a los abogados «a gatekeeping role» («un papel de guardianes») de la exactitud de lo que presentan.',
          'El mismo día, en otra opinión, el juez desechó la demanda: se presentó después del plazo de ' + CI.plazo_convencion + ' años del Convenio de Montreal, que no se suspende. Eso no lo decidieron las citas inventadas.']));
        ctx.verificado('AVIANCA · VERIFICADO', [
          ['EL MECANISMO', 'Una herramienta que genera texto produjo citas con forma perfecta. En varias referencias había una resolución real del mismo tribunal y año, pero de otro caso. Solo comparar los cuatro datos en el registro lo mostraba.'],
          ['LA FIRMA', 'Quien firma un escrito responde por cada cita, aunque otra persona lo haya escrito o una herramienta la haya sugerido. La búsqueda se puede delegar; la firma no.'],
          ['EL COSTO', 'La multa, las cartas y el tiempo del tribunal y de la otra parte. La opinión enumera otros daños: la reputación de los jueces a quienes se atribuyeron resoluciones falsas y el cinismo hacia el sistema de justicia.'],
          ['LO QUE NO SE SABE', 'Cuándo exactamente se hicieron las consultas a la herramienta: la opinión dice que las capturas no tienen fecha. Y qué más citaba el escrito además de las nueve que revisaste aquí.']]);
        var m = /^Decido: (.+?)\. Frase/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Pedir copias a quien hizo las citas no las verificó: las copias venían de la misma fuente. Lo que las desmintió fue el registro, y la confirmación del tribunal que supuestamente las había dictado.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En Nueva York, 2023'], [
          ['El asistente le escribe a Don Juan la respuesta a una queja y cita un artículo de una ley', 'El escrito citaba resoluciones con tomo, página, tribunal y año'],
          ['La cita se ve perfecta: nombre de la ley, número de artículo y fecha', 'La forma completa no decía si las resoluciones existían'],
          ['Don Juan abre la ley en su publicación oficial y lee ese artículo antes de mandar la respuesta', 'Buscar cada cita en el registro oficial, comparar los cuatro datos y leer el pasaje antes de firmar']]));
        ctx.cierre({ codigo: '12.7', pregunta: 'Piensa en algo de tu trabajo que cite una fuente: un reporte con una cifra, una norma, un artículo, un resumen hecho con IA. <b>¿Dónde está su registro oficial y qué comprobarías ahí antes de firmar?</b>',
          etiqueta: 'Mi decisión: qué cita verificaría, en qué registro oficial y qué haría si no la encuentro tal cual',
          frase: '¿Cómo lo verifico? Antes de firmar con una cita, búscala en su registro oficial y no en quien la trajo: nombre, referencia, tribunal, año y lo que dice.' });
        ctx.desplegable('Glosario', [
          'Cita: la referencia a una resolución: nombre del caso, tomo, colección, página, tribunal y año.',
          'Referencia: el lugar exacto donde se publicó una resolución (tomo y página de una colección, o un número de base de datos).',
          'Registro oficial: la colección donde se publican las resoluciones o el expediente del tribunal que las dictó.',
          'Fuente primaria: el documento original en su registro oficial, no una copia ni un resumen de otra persona.',
          'Verificación independiente: la que no depende de quien hizo la afirmación; su copia o su palabra no cuentan.',
          'Abstenerse: no usar una cita (o no responder) mientras no se pueda confirmar.',
          'Alucinación: texto que un modelo de lenguaje inventa con forma correcta y tono seguro.',
          'Escrito: el documento que una parte presenta al juez. Expediente: los documentos de un juicio, cada uno con su número.']);
        ctx.desplegable('Fuentes', [
          ['https://law.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/54', 'Mata v. Avianca, Inc., 1:22-cv-01461 (PKC), S.D.N.Y., opinión y orden del 22 jun 2023 (ECF 54): el escrito, la respuesta de la aerolínea, las órdenes de abril, las copias, las citas de Varghese, las declaraciones, la multa y las cartas.'],
          ['https://docs.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/31', 'Orden del 4 may 2023 (ECF 31): seis resoluciones falsas, lo que hay en cada referencia y la confirmación del Undécimo Circuito.'],
          ['https://law.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/55/', 'Opinión y orden del 22 jun 2023 sobre la moción para desechar (ECF 55): el vuelo, la lesión y el plazo de dos años del Convenio de Montreal.']
        ]);
      } }
    ]
  };
})();
