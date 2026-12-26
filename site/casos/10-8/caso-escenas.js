/* Caso 10.8 · ¿Quién firmó? (Boeing 737 MAX, 2012-2020) — se resuelve en la página (docs/casos-pagina/10-8-boeing-737-max.md).
   El ID 10.8 es provisional: es E61 del temario («Boeing 737 MAX: un solo sensor»), caso de «el costo del error» de la
   clase 22 (Módulo 10 · Firmar la decisión), formato corto (~25 min). DATOS REALES (datos.js): el registro de ocho
   decisiones de 2012 a 2018 y las cifras del caso, cada una con su fuente (Cámara de Representantes de EE. UU. 2020, JATR
   2019, KNKT 2019, AIB de Etiopía 2022 y FAA 2018 y 2020). El esquema del sistema es una simplificación del informe del KNKT
   (sección 1.6.5) y se avisa en pantalla. Caso con víctimas: aviso de contenido al entrar con la única mención de las
   muertes, sin imágenes de los accidentes, sin humor ni opción irónica. Las claves de los retos viven solo en la base.
   Regla: la herramienta se nombra en «La cadena de firmas», después de su reto. */
(function () {
  'use strict';
  var D = window.Boeing737, F = D.cifras;
  function miles(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* Esquema del sistema: dos sensores, dos computadoras, el MCAS y el estabilizador. o = { mando: 'izq'|'der', error: 'ninguno'|'izq'|'der'|'ambos' }.
     Solo dibuja el camino que describe el KNKT; no calcula la respuesta de ningún reto. */
  function esquema(o) {
    var ns = 'http://www.w3.org/2000/svg', W = 320, H = 236;
    var conError = function (lado) { return o.error === lado || o.error === 'ambos'; };
    var actua = conError(o.mando);
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    svg.style.width = '100%'; svg.style.maxWidth = '560px';
    var s = '';
    function caja(x, y, w, h, borde, fondo) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fondo + '" stroke="' + borde + '" stroke-width="2"/>'; }
    function texto(x, y, t, c, peso) { return '<text x="' + x + '" y="' + y + '" font-size="12" text-anchor="middle" fill="' + c + '"' + (peso ? ' font-weight="700"' : '') + '>' + t + '</text>'; }
    ['izq', 'der'].forEach(function (lado, i) {
      var x = i ? 180 : 12, cx = x + 64, mando = o.mando === lado, err = conError(lado);
      s += caja(x, 10, 128, 44, err ? 'var(--tq-salsa)' : 'var(--tinta-suave)', 'var(--tq-papel)');
      s += texto(cx, 28, 'Sensor ' + (i ? 'derecho' : 'izquierdo'), 'var(--tq-comal-texto)', true);
      s += texto(cx, 45, err ? '21° de más' : 'mide bien', err ? 'var(--tq-salsa)' : 'var(--tq-comal-texto)');
      s += '<line x1="' + cx + '" y1="54" x2="' + cx + '" y2="78" stroke="var(--tinta-suave)" stroke-width="2"/>';
      s += caja(x, 78, 128, 44, mando ? 'var(--tq-anil)' : 'var(--tinta-suave)', 'var(--tq-papel)');
      s += texto(cx, 96, 'Computadora ' + (i ? 'der.' : 'izq.'), 'var(--tq-comal-texto)', true);
      s += texto(cx, 113, mando ? 'al mando' : 'en espera', mando ? 'var(--tq-anil)' : 'var(--tq-comal-texto)');
      s += '<line x1="' + cx + '" y1="122" x2="160" y2="146" stroke="' + (mando ? 'var(--tq-anil)' : 'var(--tinta-suave)') + '" stroke-width="' + (mando ? 3 : 1.5) + '"' + (mando ? '' : ' stroke-dasharray="4 4"') + '/>';
    });
    s += caja(106, 146, 108, 34, 'var(--tq-anil)', 'var(--tq-papel)') + texto(160, 167, 'MCAS', 'var(--tq-comal-texto)', true);
    s += '<line x1="160" y1="180" x2="160" y2="194" stroke="var(--tinta-suave)" stroke-width="2"/>';
    s += caja(40, 194, 240, 34, actua ? 'var(--tq-salsa)' : 'var(--tinta-suave)', 'var(--tq-papel)');
    s += texto(160, 215, actua ? 'Estabilizador: baja la nariz' : 'Estabilizador: quieto', actua ? 'var(--tq-salsa)' : 'var(--tq-comal-texto)', true);
    svg.setAttribute('aria-label', 'Esquema: computadora ' + (o.mando === 'izq' ? 'izquierda' : 'derecha') + ' al mando; sensor con error: ' +
      { ninguno: 'ninguno', izq: 'el izquierdo', der: 'el derecho', ambos: 'los dos' }[o.error] + '. El MCAS ' + (actua ? 'mueve el estabilizador para bajar la nariz.' : 'no mueve el estabilizador.'));
    svg.innerHTML = s; return svg;
  }
  /* Registro de decisiones (cadena.csv). filtro: 'todas' | 'si' (llegó a la FAA) | 'no' (no llegó, no consta o delegada) */
  function registro(ctx, filtro) {
    var filas = D.cadena.filter(function (r) { var si = /^Sí/.test(r.faa); return filtro === 'todas' || (filtro === 'si' ? si : !si); });
    return ctx.tabla(['#', 'Cuándo', 'Qué se decidió', 'Quién lo decidió o lo supo', '¿Llegó a la FAA?', 'Fuente'],
      filas.map(function (r) { return [String(r.orden), r.cuando, r.que, r.quien, r.faa, r.fuente]; }), { caja: 'Registro de decisiones' });
  }

  window.CASO_PAGINA = {
    id: '10.8', version: 'pagina-1.0', titulo: '¿QUIEN FIRMO?', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata del Boeing 737 MAX. En dos accidentes, Lion Air 610 (Indonesia, 29 de octubre de 2018) y Ethiopian 302 (Etiopía, 10 de marzo de 2019), murieron ' + F.muertes_total + ' personas. Es la única vez que lo decimos: trabajamos con documentos de cómo se aprobó el avión, sin imágenes de los accidentes.');
        ctx.p('Es noviembre de 2018. El 737 MAX tiene un sistema nuevo, el MCAS, que puede mover la cola del avión para bajar la nariz sin que el piloto lo pida. Te sumas al equipo que revisa <b>cómo se aprobó</b>: quién decidió cada paso y quién firmó que era seguro.');
        ctx.desplegable('¿Qué es el ángulo de ataque? ¿Y el MCAS?', [
          'Ángulo de ataque: el ángulo entre el ala y el aire que le llega. Si crece demasiado, el ala deja de sostener al avión.',
          'MCAS: un sistema nuevo del 737 MAX que, en vuelo manual y con el ángulo de ataque alto, mueve el estabilizador para bajar la nariz (KNKT, 2019).',
          'Estabilizador: la parte horizontal de la cola. Moverlo sube o baja la nariz del avión.']);
        ctx.expediente([['EL ESQUEMA DEL SISTEMA', 'De dónde saca el MCAS el ángulo de ataque. Del informe de Indonesia.'],
          ['EL REGISTRO DE APROBACIONES', 'Ocho decisiones de 2012 a 2018: qué se decidió, quién y si llegó a la FAA. Cerrado.'],
          ['LAS CIFRAS DE LA SUPERVISION', 'Cuánta gente revisaba de cada lado. Cerradas.'],
          ['EL RESUMEN DEL ASISTENTE', 'Quién aprobó qué, según un asistente. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Documentos reales.</b> Todo sale de informes oficiales: el de Indonesia sobre el primer accidente (KNKT, 2019), la revisión técnica internacional que pidió la FAA (JATR, 2019), el de la Cámara de Representantes de EE. UU. (2020) y documentos de la FAA. No hay datos inventados.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('El MCAS puede bajar la nariz del avión por su cuenta y decide con el ángulo de ataque. Antes de abrir el registro: <b>¿quién debía revisar y firmar que eso era seguro?</b>');
        ctx.apuesta(['Boeing, porque diseñó el sistema y es quien mejor lo conoce',
          'La FAA, con sus propios ingenieros revisando el sistema',
          'Boeing y la FAA juntos, cada uno con su propia revisión',
          'No sé: primero necesito ver quién aprobó cada paso']);
      } },

      { id: 'sistema', titulo: 'EL SISTEMA NUEVO', render: function (ctx, cuerpo) {
        ctx.p('El avión tiene <b>dos sensores</b> de ángulo de ataque, uno a cada lado de la nariz, y <b>dos computadoras</b> de vuelo. Según el informe de Indonesia, cada computadora usa el sensor de su lado, y en cada vuelo una de las dos va al mando; se turnan de un vuelo a otro.');
        ctx.p('Prueba el sistema: elige qué computadora va al mando y qué sensor tiene un error de 21 grados de más, como el sensor que se instaló en Denpasar.');
        var dib = ctx.el('div'), est = ctx.el('p', 'nota'); est.setAttribute('role', 'status');
        if (!ctx.datos.mando) ctx.datos.mando = 'izq';
        if (!ctx.datos.error) ctx.datos.error = 'ninguno';
        function pintar() {
          dib.innerHTML = ''; dib.appendChild(esquema({ mando: ctx.datos.mando, error: ctx.datos.error }));
          var err = ctx.datos.error, actua = err === ctx.datos.mando || err === 'ambos';
          est.textContent = 'Al mando: computadora ' + (ctx.datos.mando === 'izq' ? 'izquierda' : 'derecha') + '. Error en: ' +
            { ninguno: 'ningún sensor', izq: 'el sensor izquierdo', der: 'el sensor derecho', ambos: 'los dos sensores' }[err] + '. ' +
            (actua ? 'El MCAS mueve el estabilizador para bajar la nariz.' : 'El MCAS no mueve el estabilizador.');
        }
        function probar() { pintar(); ctx.registrar('probar_sistema', { mando: ctx.datos.mando, error: ctx.datos.error }); ctx.anunciar(est.textContent); }
        ctx.h3('COMPUTADORA AL MANDO EN ESTE VUELO');
        /* siempre hay una opción elegida en cada grupo: tocar la que ya está elegida la deja como estaba */
        function grupo(clave, lista, etiqueta) {
          var previo = ctx.datos[clave], sel = ctx.opciones({ lista: lista, clave: clave, clase: 'zonas', etiqueta: etiqueta, alCambiar: function (v) {
            if (!v[0]) { sel.poner([previo]); ctx.datos[clave] = previo; ctx.guardar(); return; }
            previo = v[0]; probar();
          } });
        }
        grupo('mando', [['izq', 'Izquierda'], ['der', 'Derecha']], 'Computadora al mando');
        ctx.h3('SENSOR CON 21 GRADOS DE MAS');
        grupo('error', [['ninguno', 'Ninguno'], ['izq', 'El izquierdo'], ['der', 'El derecho'], ['ambos', 'Los dos']], 'Sensor con error');
        cuerpo.appendChild(dib); cuerpo.appendChild(est);
        ctx.p('Esquema simplificado de la sección 1.6.5 del informe del KNKT: no muestra los flaps, el piloto automático ni desde qué ángulo actúa el MCAS.', 'nota');
        pintar();
        ctx.reto({ id: 'reto_sensores_bastan', titulo: '★ RETO 1', dificultad: 1, tipo: 'opcion',
          pregunta: '¿Cuántos sensores con error bastaban para que el MCAS bajara la nariz sin motivo?',
          opciones: ['Dos: el izquierdo y el derecho, con el mismo error', 'Uno: el del lado de la computadora que iba al mando',
            'Uno cualquiera: el MCAS promediaba los dos sensores', 'Ninguno: el MCAS solo actuaba si el piloto lo pedía'],
          pista: 'Pon el error en un solo sensor y cambia qué computadora va al mando. Mira cuándo se mueve el estabilizador.',
          alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        if (ctx.S.retos.reto_sensores_bastan || (ctx.S.datos._luego || {}).reto_sensores_bastan) ctx.listo();
      } },

      { id: 'cadena', titulo: 'LA CADENA DE FIRMAS', render: function (ctx, cuerpo) {
        ctx.p('Se abre el registro: ocho decisiones sobre el MCAS y el 737-8, de 2012 a 2018, transcritas de los informes. Cada fila dice qué se decidió, quién lo decidió o lo supo y si llegó a la FAA, la autoridad que da el certificado.');
        ctx.desplegable('¿Qué es un representante autorizado? ¿Y la ODA?', [
          'Representante autorizado: un empleado de Boeing con permiso especial para representar a la FAA (Cámara de Representantes, 2020, p. 14).',
          'ODA: la organización de Boeing a la que la FAA delega aprobaciones; quienes la forman aprueban en nombre de la FAA.',
          'Certificado de tipo: la aprobación de la FAA de que un modelo de avión cumple las reglas para volar.']);
        var vista = ctx.el('div'), filtros = ctx.el('div', 'acciones');
        cuerpo.appendChild(filtros); cuerpo.appendChild(vista);
        function filtrar(f, registrar) {
          ctx.datos.filtro = f; ctx.guardar(); vista.innerHTML = ''; vista.appendChild(registro(ctx, f));
          if (registrar) { ctx.registrar('filtrar_cadena', { filtro: f }); ctx.anunciar('Registro filtrado: ' + vista.querySelectorAll('tbody tr').length + ' filas.'); }
        }
        ctx.boton('VER TODAS LAS FILAS', function () { filtrar('todas', true); }, 'sec', filtros);
        ctx.boton('VER SOLO LAS QUE LLEGARON A LA FAA', function () { filtrar('si', true); }, 'sec', filtros);
        ctx.boton('VER SOLO LAS QUE NO LLEGARON', function () { filtrar('no', true); }, 'sec', filtros);
        filtrar(ctx.datos.filtro || 'todas', false);

        ctx.h3('LAS CIFRAS DE LA SUPERVISION');
        var pz = ctx.el('div', 'pieza'); pz.appendChild(ctx.el('b', null, 'REVISION TECNICA INTERNACIONAL (JATR), OCTUBRE DE 2019'));
        pz.appendChild(ctx.el('p', null, 'La organización de Boeing que aprobaba en nombre de la FAA (ODA) tenía unas ' + miles(F.oda_personas) + ' personas. La oficina de la FAA que la supervisaba tenía ' + F.oficina_faa_personas + ' personas; de ellas, ' + F.oficina_faa_ingenieros + ' eran ingenieros.'));
        pz.appendChild(ctx.el('p', null, 'La FAA delegó en esa organización la aceptación de cerca de ' + F.planes_delegados + ' de cada 100 planes de certificación del 737 MAX.'));
        cuerpo.appendChild(pz);
        var r3 = ctx.el('div'), nom = ctx.el('div');
        ctx.calculadora();
        ctx.reto({ id: 'reto_personas_por_ingeniero', titulo: '★★ RETO 2', dificultad: 2, tipo: 'numero',
          pregunta: '¿Cuántas personas de la organización de Boeing que aprobaba por la FAA había por cada ingeniero de la oficina de la FAA que la supervisaba?',
          etiqueta: 'Tu respuesta (personas por ingeniero, con un decimal)',
          pista: 'Divide las personas de la organización de Boeing entre los ingenieros de la oficina de la FAA, no entre todo su personal.',
          alResponder: paso3, alSaltar: paso3 });
        cuerpo.appendChild(r3); cuerpo.appendChild(nom);
        function paso3() {
          if (r3.childNodes.length) return;
          r3.appendChild(ctx.el('p', null, 'El certificado del 737-8 lleva la firma de la FAA (fila 7). ¿Quiere decir que la FAA revisó el MCAS? Sigue la cadena del MCAS fila por fila, hasta el certificado.'));
          ctx.reto({ id: 'reto_donde_reviso_faa', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: r3,
            pregunta: '¿En qué fila del registro revisó la FAA, con su propia gente, la seguridad del MCAS?',
            opciones: ['En el certificado de 2017: ahí la FAA revisó el MCAS de principio a fin',
              'En el manual de 2016: ahí la FAA revisó el cambio a baja velocidad',
              'En ninguna: la FAA no sabía que el MCAS existía hasta el accidente',
              'En ninguna: la revisión de seguridad del MCAS se delegó en Boeing'],
            pista: 'Lee la columna «¿Llegó a la FAA?» de las filas que hablan del MCAS y busca quién hizo su revisión de seguridad.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['En el avión buscaste qué pieza, si falla sola, hace fallar todo: el sensor del lado de la computadora al mando. Eso es un <b>punto único de falla</b>: una pieza sin respaldo. Se quita con <b>redundancia</b>: dos sensores que se comparan; si no coinciden, el sistema no actúa.',
            'En la cadena hiciste lo mismo con las firmas. La revisión de seguridad del MCAS la hizo la empresa que lo diseñó, en nombre de la FAA, y quienes firmaron en la FAA no vieron el cambio de 2016. Una firma también puede ser un punto único de falla. Su respaldo es una <b>revisión independiente</b>: la hace alguien que no depende de quien diseñó y que ve el cambio completo antes de firmar.'], null, nom);
        }
        function hecho(id) { return ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]; }
        if (hecho('reto_personas_por_ingeniero')) paso3();
        if (hecho('reto_donde_reviso_faa')) { nombrar(); ctx.listo(); }
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('El equipo necesita un resumen de una página: quién aprobó qué en el MCAS y qué recomienda hacer con la firma de sus cambios. Se lo vas a encargar a un asistente.');
        ctx.p('Primero, <b>escribe el encargo</b>: qué quieres, con qué documentos, cómo sabrás que está bien y qué no debe hacer.');
        ctx.campo({ id: 'quiero', etiqueta: 'Qué quiero', renglones: 2, max: 300 });
        ctx.campo({ id: 'datos', etiqueta: 'Con qué documentos', renglones: 2, max: 300 });
        ctx.campo({ id: 'bien', etiqueta: 'Cómo sabré que está bien', renglones: 2, max: 300 });
        ctx.campo({ id: 'no', etiqueta: 'Qué no debe hacer', renglones: 2, max: 300 });
        var g, resto = ctx.el('div');
        ctx.boton('ENVIAR EL ENCARGO', function () {
          var d = ctx.datos;
          if (!(d.quiero || '').trim() || !(d.bien || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Escribe al menos qué quieres y cómo sabrás que está bien.'; return; }
          var texto = '1) Quiero: ' + d.quiero.trim() + ' 2) Documentos: ' + (d.datos || '').trim() + ' 3) Sabré que está bien si: ' + d.bien.trim() + ' 4) No debe: ' + (d.no || '').trim();
          ctx.marcarGuardado(g, ctx.responder('encargo', texto, 'delegar')); abrir();
        });
        g = ctx.guardado(); cuerpo.appendChild(resto);
        function abrir() {
          if (resto.childNodes.length) return;
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su resumen. Puede tener un error. Revísalo contra las fuentes antes de pasarlo al equipo.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'RESUMEN DEL ASISTENTE: QUIEN APROBO EL MCAS'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.lista(['1. El MCAS toma el ángulo de una sola computadora a la vez, la que va al mando, y esa usa el sensor de su lado.',
            '2. Si los dos sensores no coinciden, una alerta de desacuerdo avisa a los pilotos en todos los 737 MAX.',
            '3. La organización de Boeing que aprueba por la FAA tiene unas ' + miles(F.oda_personas) + ' personas; la oficina de la FAA que la supervisa, ' + F.oficina_faa_personas + '.',
            '4. La FAA dio el certificado del 737-8 el 8 de marzo de 2017.']));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: como los pilotos tienen una alerta si un sensor falla, el riesgo de decidir con un sensor está cubierto. Recomiendo que los cambios del MCAS los siga aprobando la organización de Boeing que firma por la FAA.'));
          resto.appendChild(pz);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var lib;
          function anotar(a, ts) { ts.forEach(function (t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }); }
          ctx.boton('LEER EL INFORME DEL KNKT (2019)', function () {
            anotar('knkt', ['KNKT, sección 1.6.5: cada computadora usa el sensor de su lado y el MCAS toma el ángulo de la que va al mando.',
              'KNKT: la alerta de desacuerdo solo se activaba si la aerolínea había elegido un indicador opcional; según Boeing, cerca de ' + F.aerolineas_con_indicador + ' de cada 100 aerolíneas lo tenían.']);
          }, 'sec', f);
          ctx.boton('LEER LA REVISION JATR (2019)', function () {
            anotar('jatr', ['JATR, O5.2-B: unas ' + miles(F.oda_personas) + ' personas en la organización de Boeing que aprueba por la FAA y ' + F.oficina_faa_personas + ' en la oficina de la FAA que la supervisa.']);
          }, 'sec', f);
          ctx.boton('LEER EL INFORME DE LA CAMARA (2020)', function () {
            anotar('camara', ['Cámara de Representantes, p. 5: la FAA dio el certificado del 737-8 el 8 de marzo de 2017.',
              'Cámara de Representantes, p. 22: la alerta de desacuerdo no funcionaba en más de ' + F.alerta_sin_funcionar + ' de cada 100 aviones MAX.']);
          }, 'sec', f);
          ctx.boton('BUSCAR EN EL REGISTRO DE APROBACIONES', function () {
            var r = D.cadena[7];
            anotar('registro', ['Registro, fila ' + r.orden + ' (' + r.cuando + '): ' + r.que.charAt(0).toLowerCase() + r.que.slice(1)]);
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_resumen', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Qué afirmación del resumen no coincide con las fuentes?',
            opciones: ['Dice que el MCAS usaba un sensor a la vez; en realidad promediaba los dos sensores',
              'Dice que la oficina de la FAA tenía 45 personas; en realidad eran 45 ingenieros',
              'Dice que la alerta avisaba en todos los MAX; en realidad no servía en la mayoría',
              'No tiene ningún error: las cuatro afirmaciones coinciden con las fuentes'],
            pista: 'Compara cada afirmación con lo que anotaste en tu libreta, una por una.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_resumen && !(ctx.S.datos._luego || {}).reto_error_resumen && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar, o no, en el resumen y qué encontraste. Busca dos comprobaciones que no salgan del mismo documento.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('Boeing prepara un cambio del software del MCAS para que el avión vuelva a volar. Antes de aprobarlo, el equipo te pide decidir <b>dónde va la firma de ese cambio</b> y qué tiene que ver quien firme. Una decisión firmada dice qué decides, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['Que lo apruebe la organización de Boeing que firma por la FAA, como hasta ahora',
          'Que lo apruebe la FAA, con sus ingenieros revisando todos los análisis del cambio',
          'Que lo apruebe Boeing y que la FAA solo revise el manual de los pilotos',
          'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'ver', etiqueta: 'Qué tiene que ver quien firma antes de firmar', renglones: 2, max: 400 });
        ctx.campo({ id: 'pieza', etiqueta: 'Qué pieza sola, un sensor o una firma, ya no debe decidir sin respaldo', renglones: 2, max: 300 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para quien decide', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase para quien decide. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Quien firma debe ver: ' + (d.ver || '') + '. Sin respaldo no debe decidir: ' + (d.pieza || '') +
            '. Para quien decide: ' + d.frase.trim() + '. Certeza: ' + (d.certeza || 'Media') + '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('LO QUE ENCONTRARON DESPUES');
        cuerpo.appendChild(ctx.lista([
          '13 de marzo de 2019: la FAA prohíbe volar el 737 MAX con una orden de emergencia.',
          'Octubre de 2019: el informe del KNKT de Indonesia considera que el diseño y la certificación del MCAS fueron inadecuados, y que el manual y el entrenamiento de los pilotos no lo incluían.',
          'Octubre de 2019: la revisión técnica internacional (JATR), presidida por Christopher A. Hart con la FAA, la NASA y ' + F.autoridades_jatr + ' autoridades de aviación de otros países, encuentra que la FAA delegó mucho en la organización de Boeing, que los documentos de seguridad del MCAS terminaron delegados y que el MCAS no se evaluó como una función completa. Concluye que si la FAA hubiera participado en certificarlo, probablemente se habrían hecho cambios de diseño que mejoraran la seguridad.',
          'Septiembre de 2020: el informe de la Cámara de Representantes encuentra que al menos ' + F.representantes_sabian_2012 + ' representantes autorizados sabían del resultado del simulador de 2012 y no lo reportaron a la FAA, y que en una encuesta interna de 2016, ' + F.presion_indebida + ' de cada 100 representantes que respondieron dijeron sentir «presión indebida».',
          '18 de noviembre de 2020: la FAA autoriza el regreso del avión con un MCAS nuevo. Compara los dos sensores y no usa uno que difiera del otro por más de ' + F.umbral_desacuerdo_2020 + ' grados; actúa una sola vez por evento, con ' + F.estabilizador_max_2020 + ' grados como máximo, y la alerta de desacuerdo queda siempre activa.',
          'Y la firma: la FAA se quedó con todas las aprobaciones de los cambios del MCAS. Esta vez no las delegó.']));
        ctx.verificado('737 MAX · VERIFICADO', [
          ['LO QUE SI SE SABE', 'El MCAS decidía con un sensor a la vez; su revisión de seguridad quedó delegada en Boeing; la FAA aprobó quitarlo del manual sin saber del cambio de 2016; y la alerta de desacuerdo no funcionaba en la mayoría de los aviones.'],
          ['MAS DE UNA CAUSA', 'Los informes reparten las causas: el diseño y la certificación del MCAS, el sensor reparado e instalado con un error que nadie detectó, la alerta que faltaba, el manual y el entrenamiento, y lo que hicieron o no las tripulaciones y el mantenimiento. No hay un solo culpable.'],
          ['LO QUE NO SE SABE', 'Si otra firma habría evitado los accidentes no se puede probar: la JATR dice «probablemente». Tampoco hay fecha pública de cuándo la FAA delegó la revisión de seguridad del MCAS.']]);
        var m = /^Decido: (.+?)\. Quien firma debe ver/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'El certificado llevaba la firma de la FAA, pero la revisión del MCAS la hizo Boeing en su nombre. Una firma vale lo que vio quien firmó.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Situación inventada, para ver la misma idea en otro lugar.', 'nota');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En el 737 MAX'], [
          ['El sistema de pedidos vuelve a pedir tortillas cuando una sola báscula marca poco', 'El MCAS movía la cola con el sensor de un solo lado'],
          ['Si esa báscula se descalibra, el pedido sale mal y nadie se entera', 'Un sensor con 21 grados de más bastaba'],
          ['Quien instaló el sistema aprueba sus propios cambios, y Don Juan firma sin verlos', 'La revisión del MCAS la hizo Boeing por la FAA, y la FAA no vio el cambio de 2016'],
          ['Don Juan pide una segunda báscula y ver cada cambio antes de firmarlo', 'Dos sensores que se comparan, y la FAA con las aprobaciones del cambio']]));
        ctx.cierre({ codigo: '10.8', pregunta: 'Es tu proyecto <b>Mi decisión</b>. ¿<b>Quién firma</b> tu decisión y qué tiene que ver antes de firmar? ¿Hay una <b>pieza sola</b> (un dato, una persona, un asistente) que decide sin que nadie más la revise? ¿Cómo le pondrías respaldo?',
          etiqueta: 'Mi decisión: quién la firma, qué debe ver antes y qué pieza sola le quito',
          frase: '¿Quién firma la decisión? Firma quien ve el cambio completo y no depende de quien lo diseñó; y ninguna pieza sola, ni un sensor ni una firma, decide sin respaldo.' });
        ctx.desplegable('Glosario', [
          'Punto único de falla: una pieza que, si falla sola, hace fallar todo el sistema, porque nada la respalda.',
          'Redundancia: poner una segunda pieza que se compara con la primera, para que una falla sola no decida.',
          'Revisión independiente: la revisión que hace alguien que no depende de quien diseñó, con el cambio completo a la vista.',
          'Ángulo de ataque: el ángulo entre el ala y el aire que le llega.',
          'MCAS: el sistema del 737 MAX que mueve el estabilizador para bajar la nariz con el ángulo de ataque alto.',
          'Estabilizador: la parte horizontal de la cola; moverlo sube o baja la nariz.',
          'Certificado de tipo: la aprobación de la FAA de que un modelo de avión cumple las reglas.',
          'Directiva de aeronavegabilidad: una orden de la autoridad para corregir un problema de seguridad de un avión.',
          'Representante autorizado: un empleado de Boeing con permiso especial para representar a la FAA.',
          'ODA: la organización de Boeing a la que la FAA delega aprobaciones.',
          'Delegar: encargar a otro una tarea; la responsabilidad de firmar no se va con ella.']);
        ctx.desplegable('Fuentes', [
          ['https://democrats-transportation.house.gov/imo/media/doc/final_boeing_737_max_report.pdf', 'Comité de Transporte e Infraestructura, Cámara de Representantes de EE. UU. (septiembre de 2020), informe final sobre el diseño, el desarrollo y la certificación del 737 MAX.'],
          ['https://www.faa.gov/sites/faa.gov/files/2021-08/Final_JATR_Submittal_to_FAA_Oct_2019.pdf', 'Joint Authorities Technical Review (11 de octubre de 2019), revisión del sistema de control de vuelo del 737 MAX.'],
          ['https://asianaviation.com/wp-content/uploads/2018-035-PK-LQP-Final-Report.pdf', 'KNKT, Indonesia (octubre de 2019), informe final KNKT.18.10.35.04 sobre el PK-LQP (copia del informe oficial).'],
          ['https://bea.aero/fileadmin/user_upload/ET_302__B737-8MAX_ACCIDENT_FINAL_REPORT.pdf', 'AIB de Etiopía (diciembre de 2022), informe AI-01/19 sobre el ET-AVJ.'],
          ['https://www.govinfo.gov/content/pkg/FR-2018-12-06/html/2018-26365.htm', 'FAA (2018), directiva AD 2018-23-51, Federal Register.'],
          ['https://www.faa.gov/sites/faa.gov/files/2022-08/737_RTS_Summary.pdf', 'FAA (18 de noviembre de 2020), resumen de su revisión del Boeing 737 MAX.']
        ]);
      } }
    ]
  };
})();
