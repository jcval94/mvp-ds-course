/* Caso 6.11 · La sucursal que no cuadra (E56 del temario: Horizon, Reino Unido) — se resuelve en la página
   (docs/casos-pagina/6-11-horizon-post-office.md). Caso de «el costo del error», formato corto (~25 min), clase 13
   (Módulo 6 · Dónde viven los datos), junto a 13.8 Google y MapReduce. DATOS (datos.js): reales el monto de la bolsa de
   Dalmellington, lo que registró el sistema y el faltante (informe de Fujitsu de 2015) y las cifras de la revelación;
   ILUSTRATIVOS las referencias, las operaciones con clientes, el efectivo al abrir y al cierre y las remesas del
   asistente (se avisa en pantalla).
   Caso con víctimas: aviso al entrar, una sola mención de las muertes, sin nombres de personas afectadas, sin humor ni
   opción irónica. Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «lineas», después de
   sus retos. */
(function () {
  'use strict';
  var D = window.Horizon, CI = D.cifras;
  function suma(lista) { return lista.reduce(function (s, x) { return s + x.monto; }, 0); }
  function signo(ctx, v) { return (v < 0 ? '−' : '+') + ctx.fmt(Math.abs(v)); }

  /* Las dos columnas para emparejar: una línea del sistema con un comprobante de la persona, por su referencia.
     Cada comprobante sirve para una sola línea. No cuenta nada por el alumno: solo marca las parejas que él arma. */
  function tablero(ctx, cuerpo) {
    var pares = ctx.datos.pares = ctx.datos.pares || {};          // orden del sistema -> orden de la persona
    var elegida = null, nPar = {};
    var caja = ctx.el('div'); caja.style.cssText = 'display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));margin:10px 0';
    var colS = ctx.el('div', 'zonas'), colP = ctx.el('div', 'zonas');
    colS.setAttribute('role', 'group'); colS.setAttribute('aria-label', 'Líneas del sistema');
    colP.setAttribute('role', 'group'); colP.setAttribute('aria-label', 'Comprobantes de la responsable');
    var tS = ctx.el('h3', null, 'LO QUE DICE EL SISTEMA'), tP = ctx.el('h3', null, 'LO QUE DICE LA PERSONA');
    var bS = {}, bP = {};
    function boton(texto, dentro) {
      var b = ctx.el('button', 'opcion', texto); b.type = 'button'; b.style.cssText = 'flex:1 1 100%;text-align:left';
      b.setAttribute('aria-pressed', 'false'); dentro.appendChild(b); return b;
    }
    D.sistema.forEach(function (l) {
      bS[l.orden] = boton('', colS);
      bS[l.orden].addEventListener('click', function () { elegir(l.orden); });
    });
    D.persona.forEach(function (l) {
      bP[l.orden] = boton('', colP);
      bP[l.orden].addEventListener('click', function () { unir(l.orden); });
    });
    var a = ctx.el('div'), b = ctx.el('div');
    a.appendChild(tS); a.appendChild(colS); b.appendChild(tP); b.appendChild(colP); caja.appendChild(a); caja.appendChild(b);
    var msj = ctx.el('p', 'nota'); msj.setAttribute('role', 'status');
    cuerpo.appendChild(caja); cuerpo.appendChild(msj);
    var borrar = ctx.boton('BORRAR LAS PAREJAS', function () { Object.keys(pares).forEach(function (k) { delete pares[k]; }); elegida = null; ctx.guardar(); pintar('Sin parejas. Empieza de nuevo.'); }, 'sec');
    function pintar(texto) {
      var usados = {}; nPar = {}; var n = 0;
      D.sistema.forEach(function (l) { if (pares[l.orden] != null) { n += 1; nPar[l.orden] = n; usados[pares[l.orden]] = n; } });
      D.sistema.forEach(function (l) {
        var p = nPar[l.orden], el = bS[l.orden];
        el.textContent = '#' + l.orden + ' · ' + l.operacion + ' · ' + l.referencia + ' · ' + signo(ctx, l.monto) + (p ? '  ·  PAREJA ' + p : '');
        el.className = 'opcion' + (p ? ' b' : ''); el.setAttribute('aria-pressed', String(!!p || elegida === l.orden));
      });
      D.persona.forEach(function (l) {
        var p = usados[l.orden], el = bP[l.orden];
        el.textContent = l.documento + ' · ' + l.referencia + ' · ' + signo(ctx, l.monto) + (p ? '  ·  PAREJA ' + p : '');
        el.className = 'opcion' + (p ? ' b' : ''); el.setAttribute('aria-pressed', String(!!p));
      });
      if (texto) { msj.textContent = texto; ctx.anunciar(texto); }
    }
    function elegir(o) {
      if (pares[o] != null) { delete pares[o]; elegida = null; ctx.guardar(); pintar('Deshiciste la pareja de la línea #' + o + ' del sistema.'); return; }
      elegida = o; pintar('Elegiste la línea #' + o + ' del sistema. Ahora toca su comprobante.');
    }
    function unir(o) {
      if (elegida == null) { pintar('Primero toca una línea del sistema.'); return; }
      var s = D.sistema.filter(function (x) { return x.orden === elegida; })[0], p = D.persona.filter(function (x) { return x.orden === o; })[0];
      if (s.referencia !== p.referencia) { pintar('Esas dos líneas no tienen la misma referencia: no son la misma operación.'); return; }
      var ya = Object.keys(pares).some(function (k) { return pares[k] === o; });
      if (ya) { pintar('Ese comprobante ya tiene pareja: una operación real ocurre una sola vez.'); return; }
      pares[elegida] = o; ctx.guardar(); ctx.registrar('pareja', { sistema: elegida, persona: o });
      var hecha = elegida; elegida = null;
      pintar('Pareja: línea #' + hecha + ' del sistema con ' + p.referencia + '.');
    }
    pintar(); return borrar;
  }

  window.CASO_PAGINA = {
    id: '6.11', version: 'pagina-1.0', titulo: 'LA SUCURSAL QUE NO CUADRA', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de personas a las que se cobró, acusó y condenó con base en las cifras de un sistema de cuentas. En la revelación se dice, una sola vez, que hubo personas que se quitaron la vida. Trabajamos con sentencias, informes técnicos y cifras oficiales, sin fotos ni nombres de personas afectadas.');
        ctx.p('Reino Unido, octubre de 2015. Las oficinas de correos llevan su caja en un sistema central, Horizon: cada operación del mostrador queda registrada ahí y, al cerrar, el sistema dice cuánto efectivo debería haber. Los contratos decían que un faltante se debía reponer sin demora.');
        ctx.p('Trabajas en el equipo de la empresa que revisa los faltantes. Llega uno de Dalmellington, Escocia: la sucursal principal mandó una bolsa de efectivo a su servicio de extensión, que atiende la misma responsable. Al cierre, el sistema marca un faltante. La responsable dice que recibió una sola bolsa y que todo el efectivo está en la caja.');
        ctx.p('<b>Tu pregunta:</b> antes de cobrarle el faltante, ¿cómo sabes quién tiene razón?');
        ctx.desplegable('¿Qué es una remesa?', ['Remesa: efectivo que se manda de una sucursal a otra en una bolsa cerrada y numerada. Sale de una y entra en la otra.',
          'Servicio de extensión: un punto de atención pequeño que depende de una sucursal principal.']);
        ctx.expediente([['LO QUE DICE EL SISTEMA', 'Las operaciones que registró el sistema en el servicio de extensión ese día.'],
          ['LO QUE DICE LA PERSONA', 'Los comprobantes que guarda la responsable y el efectivo que contó al cierre.'],
          ['EL COTEJO DEL ASISTENTE', 'Las remesas de un mes de otra sucursal, revisadas por un asistente. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Datos reales y partes ilustrativas.</b> El monto de la bolsa, lo que registró el sistema y el faltante vienen de un informe técnico de 2015 que publicó la investigación pública del Reino Unido. Los números de bolsa y de recibo, las operaciones con clientes, el efectivo al abrir y al cierre y las remesas del asistente son <b>ilustrativos</b>. Se avisa donde aparecen.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('La regla general de la empresa en esos años: si el sistema muestra un faltante, lo causó quien atiende la sucursal, y le toca pagarlo. Te toca decidir el primer paso con este faltante, antes de ver los registros.');
        ctx.p('<b>¿Qué harías primero?</b>');
        ctx.apuesta(['Cobrar el faltante: el sistema registra todo y no inventa dinero', 'Pedir que la responsable vuelva a contar la caja ante un supervisor',
          'Poner lado a lado cada línea del sistema y cada comprobante', 'Revisar si la sucursal ya había tenido faltantes en otros meses']);
      } },

      { id: 'cuenta', titulo: 'LA CUENTA DEL DIA', render: function (ctx, cuerpo) {
        var abrir = D.caja.efectivo_al_abrir, contado = D.caja.efectivo_contado_al_cierre;
        ctx.aviso('<b>Reconstruido.</b> Las remesas y su monto son las del informe técnico de 2015. Las referencias, las operaciones con clientes y el efectivo al abrir y al cierre son ilustrativos.');
        ctx.p('Estas son las operaciones que registró el sistema en el servicio de extensión ese día. Las entradas de efectivo llevan signo más y las salidas, signo menos.');
        cuerpo.appendChild(ctx.tabla(['#', 'Operación', 'Referencia', 'Libras'],
          D.sistema.map(function (l) { return [String(l.orden), l.operacion, l.referencia, signo(ctx, l.monto)]; }), { caja: 'Registro del sistema' }));
        ctx.p('Efectivo en la caja al abrir: <b>' + ctx.fmt(abrir) + '</b> libras. Al cerrar, la responsable contó <b>' + ctx.fmt(contado) + '</b> libras.');
        ctx.calculadora();
        var r2 = ctx.el('div'), fin = ctx.el('div');
        ctx.reto({ id: 'reto_debe_haber', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero',
          pregunta: 'Según las líneas del sistema, ¿cuánto efectivo debería haber en la caja al cierre?',
          etiqueta: 'Tu respuesta (libras, sin comas)',
          pista: 'Empieza con el efectivo al abrir y suma cada línea: las entradas suman y las salidas restan.',
          alResponder: paso2, alSaltar: paso2 });
        [r2, fin].forEach(function (x) { cuerpo.appendChild(x); });
        function paso2() {
          if (r2.childNodes.length) return;
          var debe = abrir + suma(D.sistema);
          r2.appendChild(ctx.el('p', null, 'El sistema espera ' + ctx.fmt(debe) + ' libras y en la caja hay ' + ctx.fmt(contado) + ': la diferencia es el faltante de ' + ctx.fmt(debe - contado) + ' que marca la pantalla.'));
          r2.appendChild(ctx.el('p', null, 'La responsable insiste: recibió una sola bolsa, la que mandó la principal, y todo el efectivo está en la caja. El sistema dice otra cosa.'));
          ctx.reto({ id: 'reto_que_afirmas', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion', dentro: r2,
            pregunta: 'Con el efectivo esperado y el contado en la mano, ¿qué puedes afirmar?',
            opciones: ['Faltan 24,000 libras de la caja del servicio de extensión',
              'Hay 24,000 libras de diferencia y todavía no sé de qué lado',
              'La responsable contó mal el efectivo cuando cerró ese día',
              'El sistema sumó mal las operaciones que él mismo registró'],
            pista: 'Los dos números salen de lados distintos: uno de las líneas del sistema y otro de la caja. ¿Alguno de los dos te dice cuál está mal?',
            alResponder: cerrar, alSaltar: cerrar });
        }
        function cerrar() {
          if (fin.childNodes.length) return;
          fin.appendChild(ctx.el('p', null, 'Un total te dice que hay una diferencia. No te dice dónde está ni quién tiene razón. Para eso hay que bajar al detalle, operación por operación.'));
          ctx.listo();
        }
        if (ctx.S.retos.reto_debe_haber || (ctx.S.datos._luego || {}).reto_debe_haber) paso2();
        if (ctx.S.retos.reto_que_afirmas || (ctx.S.datos._luego || {}).reto_que_afirmas) cerrar();
      } },

      { id: 'lineas', titulo: 'LINEA POR LINEA', render: function (ctx, cuerpo) {
        ctx.p('Pon lado a lado los dos registros de ese día: las líneas del sistema y los comprobantes que guarda la responsable (la hoja de la remesa que salió de la principal y un comprobante por cada operación con clientes).');
        ctx.p('Toca una línea del sistema y luego el comprobante de la misma operación. Dos líneas forman pareja solo si tienen la misma referencia, y cada comprobante sirve para una sola línea: una operación real ocurre una vez. Toca una línea con pareja para deshacerla.', 'nota');
        tablero(ctx, cuerpo);
        var r4 = ctx.el('div'), nom = ctx.el('div');
        ctx.reto({ id: 'reto_sin_pareja', titulo: '★★ RETO 3', dificultad: 2, tipo: 'numero',
          pregunta: 'Cuando ya no puedas formar más parejas, ¿cuántas líneas del sistema se quedaron sin comprobante?',
          etiqueta: 'Tu respuesta (líneas)',
          pista: 'Forma todas las parejas que puedas. Después cuenta las líneas del sistema que no dicen PAREJA.',
          alResponder: paso4, alSaltar: paso4 });
        [r4, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function paso4() {
          if (r4.childNodes.length) return;
          ctx.reto({ id: 'reto_que_tienen', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: r4,
            pregunta: '¿Qué tienen en común las líneas del sistema que se quedaron sin comprobante?',
            opciones: ['Repiten la misma bolsa que la línea que sí encontró su comprobante',
              'Son pagos a clientes que la responsable olvidó anotar en su hoja',
              'Son bolsas distintas que llegaron de la principal ese mismo día',
              'Son correcciones del sistema que todavía no se habían aplicado'],
            pista: 'Lee la referencia y el monto de cada línea sin pareja y compáralos con la línea de remesa que sí la tiene.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          var rem = D.sistema.filter(function (l) { return l.referencia === D.persona.filter(function (p) { return p.monto === CI.remesa_bolsa; })[0].referencia; });
          var sobran = suma(rem.slice(1));
          ctx.nombre(['Pusiste lado a lado dos registros de lo mismo y emparejaste cada línea con su comprobante usando una <b>llave</b>: la referencia, que debe aparecer una sola vez por operación. Eso es una <b>conciliación línea por línea</b> (también se le dice <b>cotejo de registros</b>). Lo que importa son las líneas sin pareja: cada una se explica o se corrige antes de culpar a alguien.',
            'Las líneas sin pareja suman ' + ctx.fmt(sobran) + ' libras: exactamente el faltante. En el caso 13.3 contaste totales en la fuente y en el destino, y eso dice <i>que</i> hay una diferencia; la conciliación línea por línea dice <i>dónde</i> está.',
            'En SQL, buscar las filas de una tabla que no tienen pareja en la otra se llama <b>anti-join</b>. Y una llave que se repite donde debería ser única es la primera señal de alarma.'],
            ['../../labs/level-5/relaciones-joins.html', 'Laboratorio: relaciones y JOINs'], nom);
        }
        if (ctx.S.retos.reto_sin_pareja || (ctx.S.datos._luego || {}).reto_sin_pareja) paso4();
        if (ctx.S.retos.reto_que_tienen || (ctx.S.datos._luego || {}).reto_que_tienen) { nombrar(); ctx.listo(); }
      } },

      { id: 'asistente', titulo: 'EL ENCARGO Y EL ASISTENTE', render: function (ctx, cuerpo) {
        var sal = D.remesas.salidas_principal, ent = D.remesas.entradas_extension;
        ctx.aviso('<b>Ilustrativo.</b> Las bolsas de esta sección son inventadas: otra sucursal, otro mes. Sirven para practicar la revisión a mayor escala.');
        ctx.p('Un faltante no llega solo. Para revisar todas las remesas de un mes entre una sucursal principal y su extensión, le encargas el cotejo a un asistente que escribe consultas SQL. En ese mes, el sistema marca en la extensión un faltante de <b>' + ctx.fmt(suma(ent) - suma(sal)) + '</b> libras. Estas son las tablas:');
        cuerpo.appendChild(ctx.tabla(['Tabla', 'Qué guarda'], [['salidas_principal', 'Una fila por bolsa que salió de la principal: número de bolsa, día y monto'],
          ['entradas_extension', 'Una fila por remesa que el sistema registró como recibida en la extensión: número de bolsa, día y monto']], { caja: 'Tablas de la base' }));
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
          // Lo que devuelven las dos consultas del asistente: las bolsas de un lado que no existen en el otro.
          var sinSalida = ent.filter(function (e) { return !sal.some(function (s) { return s.bolsa === e.bolsa; }); }).length;
          var sinEntrada = sal.filter(function (s) { return !ent.some(function (e) { return e.bolsa === s.bolsa; }); }).length;
          resto.appendChild(ctx.el('p', null, 'El asistente devolvió su cotejo del mes. Puede tener un error. Revísalo antes de dar el faltante por bueno.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'COTEJO DEL ASISTENTE: REMESAS DEL MES'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, 'Las consultas que usó:'));
          var pre = ctx.el('pre'); pre.tabIndex = 0; pre.setAttribute('role', 'region'); pre.setAttribute('aria-label', 'Consultas del asistente, desplazable');
          pre.style.cssText = 'overflow-x:auto;white-space:pre;font-size:.82rem;line-height:1.45;padding:8px;margin:6px 0;border:1px solid var(--tq-papel-sombra)';
          pre.textContent = '-- entradas sin su salida\nSELECT e.bolsa FROM entradas_extension AS e\nWHERE NOT EXISTS (SELECT 1 FROM salidas_principal AS s\n                  WHERE s.bolsa = e.bolsa);\n\n-- salidas sin su entrada\nSELECT s.bolsa FROM salidas_principal AS s\nWHERE NOT EXISTS (SELECT 1 FROM entradas_extension AS e\n                  WHERE e.bolsa = s.bolsa);';
          pz.appendChild(pre);
          pz.appendChild(ctx.tabla(['Consulta', 'Bolsas encontradas'], [['Entradas sin su salida', String(sinSalida)], ['Salidas sin su entrada', String(sinEntrada)]], { caja: 'Cotejo del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: ninguna entrada se queda sin su salida y ninguna salida sin su entrada. Las remesas cuadran, así que el faltante de ' + ctx.fmt(suma(ent) - suma(sal)) + ' no viene de las remesas: está en la caja de la extensión.'));
          pz.appendChild(ctx.el('p', 'nota', 'Bolsas y cifras ilustrativas.'));
          resto.appendChild(pz);
          ctx.desplegable('¿Cómo se leen estas consultas?', ['SELECT e.bolsa FROM entradas_extension AS e: muestra el número de bolsa de cada entrada; «e» es el apodo de la tabla.',
            'WHERE NOT EXISTS (…): deja solo las filas que no tienen ninguna fila con el mismo número de bolsa en la otra tabla.',
            'Cada consulta es un anti-join, como el de la sección anterior: busca lo que no tiene pareja, en un sentido y en el otro.'], resto);
          resto.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var f = ctx.el('div', 'acciones'); resto.appendChild(f);
          var lib, uno = sal.filter(function (s) { return s.bolsa === 5102; })[0];
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('CONTAR LAS FILAS DE CADA TABLA', function () {
            anotar('filas', 'salidas_principal: ' + sal.length + ' filas · entradas_extension: ' + ent.length + ' filas.');
          }, 'sec', f);
          ctx.boton('CONTAR CADA BOLSA EN LAS ENTRADAS', function () {
            var cuenta = {}; ent.forEach(function (e) { cuenta[e.bolsa] = (cuenta[e.bolsa] || 0) + 1; });
            anotar('llaves', 'Veces que aparece cada número de bolsa en entradas_extension: ' + Object.keys(cuenta).map(function (k) { return k + ': ' + cuenta[k]; }).join(' · ') + '.');
          }, 'sec', f);
          ctx.boton('SUMAR LOS MONTOS DE LAS DOS TABLAS', function () { anotar('suma', 'Salidas de la principal: ' + ctx.fmt(suma(sal)) + ' libras · entradas en la extensión: ' + ctx.fmt(suma(ent)) + ' libras.'); }, 'sec', f);
          ctx.boton('REVISAR A MANO LA BOLSA ' + uno.bolsa, function () {
            var e = ent.filter(function (x) { return x.bolsa === uno.bolsa; });
            anotar('a_mano', 'Bolsa ' + uno.bolsa + ': salió ' + ctx.fmt(uno.monto) + ' de la principal el día ' + uno.dia + ' y entró ' + ctx.fmt(e[0].monto) + ' ' + (e.length === 1 ? 'una vez' : e.length + ' veces') + ' el día ' + e[0].dia + '. Cuadra.');
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), resto, 'Todavía no compruebas nada.');
          var verif = ctx.el('div');
          ctx.reto({ id: 'reto_error_cotejo', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: resto,
            pregunta: '¿Dónde está el error del cotejo del asistente?',
            opciones: ['Buscó solo bolsas sin pareja y no revisó si alguna se registró dos veces',
              'Comparó las bolsas por monto y confundió dos que tenían la misma cantidad',
              'Revisó las salidas de la principal pero se le olvidó revisar las entradas',
              'No tiene ningún error: ninguna bolsa queda sin pareja, como dice su conclusión'],
            pista: 'Recuerda qué pasaba en el tablero cuando un comprobante ya tenía pareja. ¿Las consultas revisan eso?',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          verif.hidden = !ctx.S.retos.reto_error_cotejo && !(ctx.S.datos._luego || {}).reto_error_cotejo && !ctx.S.respuestas.verificacion;
          resto.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar o no en el cotejo y qué encontraste. Busca dos comprobaciones que no salgan de la misma consulta.' });
        }
        if (ctx.S.respuestas.encargo) abrir();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('Octubre de 2015. Te piden una decisión para el faltante del servicio de extensión de Dalmellington y para los que vengan: <b>qué debe pasar antes de cobrarle un faltante a quien atiende una sucursal</b>. Una decisión firmada dice qué decides, con qué certeza, qué no sabes y qué te haría cambiar. Lo que pasó de verdad viene después.');
        var OPC = ['No cobrar hasta emparejar cada línea del sistema con sus comprobantes',
          'Cobrar ahora y devolver el dinero si después aparece un error del sistema',
          'Suspender a la responsable mientras se audita toda la sucursal', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para la responsable y para tu equipo', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'quien', etiqueta: 'Quién revisa al sistema cuando la persona dice que el error es del sistema', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Frase: ' + d.frase.trim() + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. Quién revisa al sistema: ' + (d.quien || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('LO QUE PASO EN DALMELLINGTON');
        cuerpo.appendChild(ctx.lista([
          'Octubre de 2015: la responsable mandó ' + ctx.fmt(CI.remesa_bolsa) + ' libras de la sucursal principal a su servicio de extensión. Al recibirlas, el sistema repitió la entrada tres veces: registró ' + ctx.fmt(CI.total_registrado) + ' libras, ' + ctx.fmt(CI.faltante_aparente) + ' más que el efectivo real.',
          'Fujitsu, la empresa que operaba el sistema, encontró la causa: una salida forzada de sesión dejaba un proceso a medias y cada vez que se pulsaba Enter se registraba otra remesa. La corrección se instaló en enero de 2016.',
          'Para buscar otros casos, su informe propuso buscar varias remesas con el mismo número de bolsa, porque esos números debían ser únicos. Una sucursal afectada podía corregirlo devolviendo el valor duplicado o pidiendo una corrección.',
          'En un correo de julio de 2016, Fujitsu contó ' + CI.bolsas_duplicadas_5_anios + ' bolsas duplicadas en cinco años de esa versión del sistema; ' + CI.bolsas_duplicadas_2010 + ' de ellas en 2010, la mayoría por otro problema de remesas.']));
        ctx.p('Ningún documento público dice si a la responsable de Dalmellington se le cobró ese faltante. Usamos su caso porque está documentado línea por línea.', 'nota');
        ctx.h3('LO QUE PASO CON LOS FALTANTES');
        cuerpo.appendChild(ctx.lista([
          'Durante años, la posición de Post Office fue que un faltante de Horizon lo había causado quien atendía la sucursal, y que a esa persona le tocaba probar lo contrario. Hubo quien lo pagó de su propio dinero y hubo personas condenadas por contabilidad falsa (sentencia Bates No 3, marzo de 2019).',
          '16 de diciembre de 2019: la sentencia cuyo encabezado viste en la intro (Bates No 6) concluyó que los errores, fallas y defectos del sistema podían causar faltantes aparentes, que su primera versión (2000 a 2010) «no era remotamente robusta» y que Fujitsu podía leer y acceder a los datos de las sucursales a distancia. Su apéndice resume ' + CI.apendice2_elementos + ' errores, fallas y defectos; el de Dalmellington es el número 4.',
          '23 de abril de 2021: la Corte de Apelación aceptó ' + CI.hamilton_anuladas + ' de ' + CI.hamilton_apelantes + ' apelaciones. Llamó «casos Horizon» a los que dependían de que los datos del sistema fueran confiables, sin evidencia independiente de una pérdida real, y dijo que Post Office sabía que había problemas serios con esa confiabilidad.',
          '24 de mayo de 2024: entró en vigor una ley que anuló de una vez las condenas de ese tipo en Inglaterra, Gales e Irlanda del Norte: delitos de 1996 a 2018 en oficinas que usaban Horizon.']));
        ctx.h3('CUENTA CON EL GRANO CORRECTO');
        ctx.barras({ categorias: ['Personas', 'Condenas'], max: 2500, decimales: 0,
          series: [{ nombre: 'Anuladas por la ley', valores: [CI.ley_personas, CI.ley_condenas], color: 'var(--tq-anil)' }],
          pie: 'Inglaterra y Gales, al 15 de septiembre de 2026, en escala fija de 0 a 2,500. Ministerio de Justicia, 24 de septiembre de 2026.' });
        ctx.p('Las dos barras hablan de lo mismo con distinto grano: ' + ctx.fmt(CI.ley_personas) + ' personas con al menos una condena anulada suman ' + ctx.fmt(CI.ley_condenas) + ' condenas, porque una persona puede tener varias. Otras ' + CI.tribunales_personas + ' personas ya tenían sus condenas anuladas por los tribunales. Si cuentas filas de una tabla de condenas creyendo que cada fila es una persona, las personas se multiplican.');
        ctx.verificado('HORIZON · VERIFICADO', [
          ['EL MECANISMO', 'En Dalmellington, una sola remesa quedó registrada cuatro veces. El total solo mostraba el faltante; emparejar cada línea con su comprobante lo explicaba.'],
          ['LA CARGA DE LA PRUEBA', 'La empresa trató el número del sistema como prueba de que faltaba dinero. La Corte de Apelación dijo que Post Office tenía el deber de investigar todas las líneas razonables y de revelar lo que debilitara su acusación.'],
          ['EL COSTO', 'Cientos de personas condenadas y otras que pagaron faltantes con su propio dinero. El volumen 1 del informe final de la investigación pública (julio de 2025) reunió evidencia sobre ' + CI.investigacion_personas_fallecidas + ' personas que se quitaron la vida; su presidente dice que no puede afirmar en todas que la causa fuera Horizon y que no lo descarta.'],
          ['LO QUE NO SE SABE', 'Cuántas condenas tuvieron detrás un error concreto como el de Dalmellington y cuánto dinero sumaron las bolsas duplicadas que contó Fujitsu. Las cifras de condenas anuladas cambian con cada publicación.']]);
        var m = /^Decido: (.+?)\. Frase/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'El sistema y la persona hablaban de la misma caja. La diferencia estaba en tres líneas: se ve al ponerlas lado a lado, no en el total.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En Dalmellington, 2015'], [
          ['La terminal registra dos veces el mismo cobro de 180, con el mismo folio', 'El sistema registró cuatro veces la misma bolsa, con el mismo número'],
          ['La caja parece corta 180 y la sospecha cae en quien cobró', 'El sistema marcó un faltante en la caja de la responsable'],
          ['Don Juan empareja ticket por ticket con el folio antes de culpar a nadie', 'Emparejar cada línea del sistema con su comprobante antes de cobrar o acusar']]));
        ctx.cierre({ codigo: '6.11', pregunta: 'Piensa en una diferencia que en tu trabajo se le atribuiría a una persona: un inventario, una caja, un reporte. <b>¿Qué dos registros pondrías lado a lado, con qué llave, antes de culpar a alguien?</b>',
          etiqueta: 'Mi decisión: qué dos registros cotejaría, con qué llave y qué haría con las líneas sin pareja',
          frase: '¿Cómo lo verifico? Antes de acusar con un número, pon lado a lado el registro del sistema y el de la persona, línea por línea, con una llave que no se repita.' });
        ctx.desplegable('Glosario', [
          'Conciliación línea por línea: emparejar cada registro de un lado con su registro del otro y explicar los que quedan sin pareja.',
          'Cotejo de registros: otro nombre de la conciliación línea por línea.',
          'Llave: la columna que identifica cada operación (aquí, el número de bolsa o de recibo). Debe aparecer una sola vez.',
          'Anti-join: en SQL, las filas de una tabla que no tienen pareja en la otra.',
          'NOT EXISTS: en SQL, la condición que deja solo las filas que no tienen pareja en otra tabla.',
          'Grano: qué representa una fila (una persona, una condena, una bolsa). Dos tablas con distinto grano no se comparan fila contra fila.',
          'Remesa: efectivo que se manda de una sucursal a otra en una bolsa cerrada y numerada.',
          'Faltante: la diferencia entre el efectivo que el sistema espera y el que hay en la caja.']);
        ctx.desplegable('Fuentes', [
          ['https://www.postofficehorizoninquiry.org.uk/evidence/fuj00085882-report-gareth-jenkins-duplicate-remittances', 'Fujitsu, informe del 19 nov 2015 (FUJ00085882): la bolsa de 8,000, los cuatro registros, el faltante, la causa y la búsqueda por número de bolsa.'],
          ['https://www.postofficehorizoninquiry.org.uk/evidence/fuj00085967-email-trail-newsome-pete-bansal-steve-bra01-bell-gavin-cc-dunford-carol', 'Fujitsu, correo del 11 jul 2016 (FUJ00085967): las 112 bolsas duplicadas y la corrección de enero de 2016.'],
          ['https://www.judiciary.uk/wp-content/uploads/2019/03/bates-v-post-office-judgment-no3-15-mar-19.pdf', 'Bates and Others v Post Office Ltd (No 3), [2019] EWHC 606 (QB): los contratos y la posición de la empresa sobre los faltantes.'],
          ['https://www.judiciary.uk/judgments/bates-others-v-post-office', 'Bates and Others v Post Office Ltd (No 6), [2019] EWHC 3408 (QB), y sus apéndices.'],
          ['https://www.postofficehorizoninquiry.org.uk/evidence/pol00460591-summary-horizon-issues-judgmentbates-and-others-v-post-office-ltd-2019-ewhc', 'Resumen oficial de la sentencia No 6 (POL00460591): sus conclusiones.'],
          ['https://www.judiciary.uk/wp-content/uploads/2022/07/Hamilton-Others-v-Post-Office-summary-230421.pdf', 'Hamilton & Others v Post Office Ltd, [2021] EWCA Crim 577, resumen de la Corte de Apelación (23 abr 2021).'],
          ['https://www.legislation.gov.uk/ukpga/2024/14/notes/division/3/index.htm', 'Post Office (Horizon System) Offences Act 2024, notas explicativas.'],
          ['https://www.gov.uk/government/publications/post-office-horizon-system-offences-act-2024-quashed-convictions-management-information/quashed-convictions-management-information-24-september-2026', 'Ministerio de Justicia, seguimiento del 24 sep 2026: 611 personas y 2,229 condenas.'],
          ['https://www.postofficehorizoninquiry.org.uk/volume-1-post-office-horizon-it-inquirys-final-report', 'Post Office Horizon IT Inquiry, informe final, volumen 1 (8 jul 2025).']
        ]);
      } }
    ]
  };
})();
