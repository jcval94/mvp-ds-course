/* Caso 6.10 (S18 del temario; id provisional) · ¿Sigue siendo cliente? — caso MIXTO (docs/PAGINA_O_COLAB.md, regla 2c).
   Esta página lleva el expediente, la apuesta, la libreta y la fricción, y termina con UNA estafeta de ida a un cuaderno
   corto de Colab (15 a 25 min) donde el alumno encarga y verifica la consulta SQL, firma y ve la revelación
   (docs/casos-pagina/6-10-sigue-siendo-cliente.md). Caso principal de la clase 12. Hábito: ¿alcanza con algo simple?
   DATOS SIMULADOS (datos.js = casos/data/sigue-siendo-cliente): la taquería de Don Juan es inventada; se avisa al abrir el
   expediente. Los tres negocios de la intro y sus cifras son reales. Las claves de los retos viven solo en la base.
   Regla: la herramienta se usa aquí con las manos (mover un corte sobre la libreta) y se nombra en Colab, después del
   reto de la consulta; su nombre no aparece en esta página. Sin víctimas. */
(function () {
  'use strict';
  /* Enlace del cuaderno de Colab cuando el autor lo publique en Drive. Vacío: la estafeta dice «Cuaderno en preparación». */
  var CUADERNO_URL = '';
  var D = window.DatosLibreta, CL = D.clientes, LIB = D.libreta;
  var visitas = CL.reduce(function (s, c) { return s + c.dias.length; }, 0);
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };

  /* La libreta como línea de tiempo: una fila por cliente, una marca por visita, seis meses hacia atrás desde el corte.
     o.semanas: zona sombreada desde el corte hacia atrás (sin contar a nadie: contar lo hace el alumno). */
  function linea(o) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    var X0 = 92, X1 = 310, top = 30, fila = 16, H = top + CL.length * fila + 34;
    var x = function (d) { return Math.round(X1 - d * (X1 - X0) / D.ventana_dias); };
    svg.setAttribute('viewBox', '0 0 320 ' + H); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Libreta de Don Juan en los seis meses antes del corte: una fila por cliente y una marca por visita.' +
      (o.semanas ? ' Sombreadas, las últimas ' + o.semanas + ' semanas.' : '') + ' La misma información está en la tabla de abajo.');
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    var s = '<rect width="320" height="' + H + '" fill="var(--tq-papel)"/>';
    if (o.semanas) {
      var xc = x(7 * o.semanas);
      s += '<rect x="' + xc + '" y="' + (top - 6) + '" width="' + (X1 + 6 - xc) + '" height="' + (CL.length * fila + 6) + '" fill="var(--tq-comal)" opacity=".22"/>' +
        '<rect x="' + (xc - 1) + '" y="' + (top - 10) + '" width="2" height="' + (CL.length * fila + 10) + '" fill="var(--tq-salsa)"/>' +
        '<text x="' + Math.min(Math.max(xc, 150), 280) + '" y="' + (top - 13) + '" font-size="11" text-anchor="middle" fill="var(--tq-salsa)">' + o.semanas + (o.semanas === 1 ? ' semana' : ' semanas') + '</text>';
    }
    for (var w = 0; w * 7 <= D.ventana_dias; w += 4) {
      var gx = x(7 * w);
      s += '<rect x="' + gx + '" y="' + (top - 4) + '" width="1" height="' + (CL.length * fila + 4) + '" fill="var(--tq-papel-sombra)"/>' +
        '<text x="' + gx + '" y="' + (top + CL.length * fila + 14) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + (w ? w : 'hoy') + '</text>';
    }
    s += '<text x="200" y="' + (top + CL.length * fila + 29) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">semanas antes del corte (28 jun 2026)</text>';
    CL.forEach(function (c, i) {
      var y = top + i * fila;
      if (i % 2) s += '<rect x="0" y="' + (y - 2) + '" width="320" height="' + fila + '" fill="var(--tq-papel-sombra)" opacity=".18"/>';
      s += '<text x="' + (X0 - 6) + '" y="' + (y + 9) + '" font-size="11" text-anchor="end" fill="var(--tq-tinta)">' + c.nombre + '</text>';
      c.dias.forEach(function (d) { s += '<rect x="' + (x(d) - 1) + '" y="' + y + '" width="3" height="10" fill="var(--tq-anil)"/>'; });
    });
    svg.innerHTML = s; return svg;
  }
  function tablaLibreta(ctx, dentro) {
    var d = document.createElement('details'); d.className = 'mas';
    d.appendChild(ctx.el('summary', null, 'Ver la libreta como tabla'));
    d.appendChild(ctx.tabla(['Cliente', 'Visitas', 'Días antes del corte, de la más reciente a la más vieja'],
      CL.map(function (c) { return [c.nombre, String(c.dias.length), c.dias.join(', ')]; }), { caja: 'Visitas de los doce clientes' }));
    dentro.appendChild(d); return d;
  }

  window.CASO_PAGINA = {
    id: '6.10', version: 'pagina-1.0', titulo: '¿SIGUE SIENDO CLIENTE?', intro: './', minutos: 15,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Domingo 28 de junio de 2026, al cerrar. Don Juan, el de la taquería, te pasa su libreta de pedidos y un encargo. Tiene el mismo problema que los tres negocios de la intro, en chiquito.');
        ctx.expediente([['LA COMANDA DE DON JUAN', 'Quiere mandar un «te extrañamos, pásale por tu taco» a quienes dejaron de venir, sin molestar a quienes siguen viniendo. Necesita saber quiénes son unos y otros.'],
          ['LA LIBRETA', 'Cada pedido del último año: quién, qué día y cuánto pagó. Aquí ves a doce clientes; la libreta completa se abre en Colab.'],
          ['EL ENCARGO AL ASISTENTE', 'Lo escribirás en Colab, con la libreta completa enfrente. Todavía no.']]);
        ctx.desplegable('¿Qué quiere decir «cliente activo»?', ['Cliente activo: alguien que va a volver a comprar. Nadie lo sabe por adelantado y nadie avisa cuando se va: hay que decidirlo con lo que se ve en la libreta.']);
        ctx.aviso('<b>Datos simulados.</b> La taquería, sus clientes y sus pedidos son inventados para practicar: los generó una simulación. Los tres negocios de la intro y sus cifras sí son reales, pero sus datos cliente por cliente no son públicos. Qué pasó con ellos se cuenta al final, en Colab.');
        ctx.desplegable('Fuentes', [['https://www.researchgate.net/publication/228654100', 'Wübben, M. y von Wangenheim, F. (2008). Journal of Marketing 72(3): 82-93 (los tres negocios y sus clientes)'],
          ['https://brucehardie.com/notes/026', 'Hardie, B. Notes on the CDNOW Master Data Set (los 23,570 clientes de la tienda de discos)']]);
      } },

      /* 2 · la apuesta, antes de abrir la libreta */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'El mostrador de la taquería al cerrar: un comal apagado, la libreta de pedidos abierta y un teléfono con un mensaje sin enviar.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-pared)"/><rect y="38" width="160" height="22" fill="var(--tq-madera)"/><rect y="38" width="160" height="2" fill="var(--tq-madera-clara)"/>';
        s += '<rect x="12" y="30" width="34" height="8" fill="var(--tq-piedra-oscura)"/><rect x="12" y="30" width="34" height="1" fill="var(--tq-gris)"/>';
        s += '<rect x="62" y="28" width="40" height="10" fill="var(--tq-papel)"/><rect x="81" y="28" width="2" height="10" fill="var(--tq-papel-sombra)"/>';
        for (var l = 0; l < 4; l++) s += '<rect x="65" y="' + (30 + l * 2) + '" width="' + (12 + (l * 5) % 6) + '" height="1" fill="var(--tq-anil)"/><rect x="86" y="' + (30 + l * 2) + '" width="' + (10 + (l * 3) % 7) + '" height="1" fill="var(--tq-anil)"/>';
        s += '<rect x="122" y="20" width="16" height="18" fill="var(--tq-tinta)"/><rect x="124" y="22" width="12" height="12" fill="var(--tq-vidrio)"/>' +
          '<rect x="125" y="24" width="9" height="3" fill="var(--tq-crema)"/><rect x="125" y="28" width="6" height="1" fill="var(--tq-anil-gris)"/>';
        s += '<rect x="20" y="6" width="22" height="10" fill="var(--tq-crema)"/><text x="31" y="13.5" font-size="6" text-anchor="middle" fill="var(--tq-salsa)" font-family="Press Start 2P, monospace">CERRADO</text>';
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Antes de abrir la libreta: para decidir quién sigue siendo cliente de Don Juan, ¿qué necesitas?</b>');
        ctx.apuesta(['Contar a todos los que han comprado alguna vez', 'Ver quién no ha vuelto desde hace cierto tiempo',
          'Un modelo que estime el ritmo de cada cliente', 'Preguntarle a cada cliente si piensa volver']);
      } },

      /* 3 · mirar la libreta: la primera lectura */
      { id: 'libreta', titulo: 'LA LIBRETA', render: function (ctx, cuerpo) {
        ctx.p('Doce clientes de la libreta, en los seis meses antes del corte: cada marca es una visita (' + visitas + ' en total). A la derecha está el corte; a la izquierda, lo de hace medio año.');
        var zona = ctx.el('div'); cuerpo.appendChild(zona);
        var d = ctx.datos;
        function pintar() { zona.innerHTML = ''; zona.appendChild(linea({ semanas: d.marcar ? 4 : null })); }
        pintar();
        tablaLibreta(ctx, cuerpo);
        ctx.p('Don Juan propone su primera regla: <i>«Mi cliente es el que vino en el último mes»</i>.');
        var b = ctx.boton(d.marcar ? 'QUITAR LA MARCA' : 'MARCAR LAS ÚLTIMAS 4 SEMANAS', function () {
          d.marcar = !d.marcar; ctx.guardar(); pintar(); b.textContent = d.marcar ? 'QUITAR LA MARCA' : 'MARCAR LAS ÚLTIMAS 4 SEMANAS';
          if (d.marcar) ctx.registrar('marcar', { semanas: 4 });
        }, 'sec');
        ctx.reto({ id: 'reto_ultimo_mes', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (clientes)',
          pregunta: 'Con la regla de Don Juan, ¿cuántos de estos doce clientes siguen siendo clientes? Cuenta a quienes tienen al menos una visita en las últimas 4 semanas.',
          pista: 'Marca las últimas 4 semanas y cuenta las filas que tienen alguna marca dentro de la zona sombreada, no las marcas.',
          alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
      } },

      /* 4 · la fricción: la regla del mes falla, el corte se mueve con las manos y la libreta completa no cabe */
      { id: 'friccion', titulo: 'UN MES NO ALCANZA', render: function (ctx, cuerpo) {
        var d = ctx.datos; if (d.semanas == null) d.semanas = 4;
        var zona = ctx.el('div'), control = ctx.el('div'), r3 = ctx.el('div'), escala = ctx.el('div');
        ctx.p('Mira las filas que se quedaron fuera de la regla del mes. Algunas son de gente que ya no viene. Otras, no tanto.');
        cuerpo.appendChild(zona);
        function pintar() { zona.innerHTML = ''; zona.appendChild(linea({ semanas: d.semanas })); }
        pintar();
        tablaLibreta(ctx, cuerpo);
        ctx.reto({ id: 'reto_quien_sigue', titulo: '★ RETO 2', dificultad: 2, tipo: 'opcion',
          pregunta: 'La regla del último mes deja fuera a alguien que, por su ritmo, todo indica que sigue siendo cliente. ¿Quién?',
          opciones: ['Doña Mari', 'Don Beto', 'Lupita', 'Kike'],
          pista: 'No te fijes solo en la última marca: mira cada cuánto viene cada quien y si ese ritmo se rompió.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(control); cuerpo.appendChild(r3); cuerpo.appendChild(escala);
        function mostrar() {
          if (control.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LAS DOS LECTURAS FALLAN'));
          t.appendChild(ctx.el('p', null, 'Un mes es muy poco para quien viene cada seis semanas: la regla la daría por perdida y le mandaría el «te extrañamos» a una clienta fiel. Contar a todos los que alguna vez compraron falla al revés: incluye a quien dejó de venir hace meses.'));
          t.appendChild(ctx.el('p', null, 'Mueve el corte: hasta cuántas semanas sin venir sigues contando a alguien como cliente. La zona sombreada es lo que queda dentro.'));
          var l = ctx.el('label', 'campo'); l.appendChild(ctx.el('span', null, 'Semanas desde el corte'));
          var r = document.createElement('input'); r.type = 'range'; r.min = 1; r.max = 24; r.step = 1; r.value = d.semanas; l.appendChild(r);
          var lect = ctx.el('p', 'nota'); lect.setAttribute('role', 'status');
          var dibujo = function () { pintar(); lect.textContent = 'Corte en ' + d.semanas + (d.semanas === 1 ? ' semana.' : ' semanas.'); };
          r.addEventListener('input', function () { d.semanas = +r.value; ctx.guardar(); dibujo(); });
          r.addEventListener('change', function () { ctx.registrar('corte', { semanas: d.semanas }); });
          t.appendChild(l); t.appendChild(lect); dibujo();
          control.appendChild(t);
          ctx.reto({ id: 'reto_corte_ocho', titulo: '★ RETO 3', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (clientes)', dentro: r3,
            pregunta: 'Don Juan lo piensa mejor: «Si no ha venido en ocho semanas, ya se fue». Pon el corte en 8: ¿cuántos de los doce siguen siendo clientes?',
            pista: 'Cuenta las filas con al menos una marca dentro de la zona sombreada de 8 semanas.',
            alResponder: function () { aEscala(); }, alSaltar: function () { aEscala(); } });
        }
        function aEscala() {
          if (escala.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'AQUI YA NO SE CUENTA A OJO'));
          t.appendChild(ctx.el('p', null, 'Doce filas caben en la pantalla. La libreta completa de Don Juan, no: tiene ' + ctx.fmt(LIB.pedidos) + ' pedidos de ' + ctx.fmt(LIB.clientes) +
            ' clientes, del 30 de junio de 2025 al 28 de junio de 2026 (simulados). Contar a ojo, fila por fila, ya no se puede; revisar que la cuenta esté bien, tampoco.'));
          escala.appendChild(t);
          var e = ctx.el('div', 'tarjeta'); e.appendChild(ctx.el('h3', null, 'LA ESTAFETA: SIGUE EN COLAB'));
          e.appendChild(ctx.el('p', null, 'El caso termina en un cuaderno corto de Google Colab (unos 20 minutos). Ahí abres la libreta completa, le encargas a un asistente la consulta en SQL que hace esta cuenta con todos los pedidos, la verificas con las filas que entran y salen, firmas tu decisión para Don Juan y ves qué pasó de verdad.'));
          e.appendChild(ctx.el('p', null, 'Tu apuesta ya quedó anotada aquí: el cuaderno no te la vuelve a pedir.'));
          if (CUADERNO_URL) {
            var a = ctx.el('a', 'btn grande', 'ABRIR EL CUADERNO EN COLAB'); a.href = CUADERNO_URL; a.target = '_blank'; a.rel = 'noopener noreferrer';
            a.addEventListener('click', function () { ctx.registrar('estafeta', { abierto: true }); });
            e.appendChild(a);
            var g = ctx.el('p', 'nota'); g.innerHTML = 'Se abre en otra pestaña. <a href="../../colab.html" target="_blank" rel="noopener noreferrer">Guía para empezar en Colab</a>.'; e.appendChild(g);
          } else {
            var b = ctx.el('button', 'btn', 'CUADERNO EN PREPARACIÓN'); b.type = 'button'; b.disabled = true; e.appendChild(b);
            e.appendChild(ctx.el('p', 'nota', 'El enlace aparece aquí y en Mi avance cuando tu profesor publique el cuaderno.'));
          }
          escala.appendChild(e);
          ctx.desplegable('Glosario', ['Libreta de pedidos: el registro de cada compra, con quién la hizo y cuándo.',
            'Cliente activo: alguien que va a volver a comprar; nadie lo sabe por adelantado.',
            'Corte: la fecha hasta la que llega la libreta; lo de después todavía no se ve.',
            'Consulta: una pregunta escrita para que la computadora la conteste sobre una tabla. En Colab la escribirás (o la encargarás) en SQL.'], escala);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_quien_sigue')) mostrar();
        if (hecho(ctx, 'reto_corte_ocho')) aEscala();
      } }
    ]
  };
})();
