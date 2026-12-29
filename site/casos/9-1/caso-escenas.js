/* Caso 9.1 (id 9.1 del temario: Tesco Clubcard) · Lo que sabe la tarjeta — caso MIXTO (docs/PAGINA_O_COLAB.md, fila de
   9.1). Esta página lleva el expediente real de Tesco, la apuesta, la libreta de una taquería y la fricción, y termina con
   UNA estafeta de ida a un cuaderno corto de Colab (15 a 25 min) donde el alumno agrupa la tabla completa de clientes, ahí
   se nombra la herramienta, revisa los grupos que armó un asistente, firma y ve la revelación
   (docs/casos-pagina/9-1-tesco-clubcard-1995.md). Caso principal de la clase 17. Hábito: ¿qué decisión cambia con esto?
   DATOS: las cifras de Tesco son reales (casos/staging/tesco-clubcard-1995.json). Los 24 clientes de la tarjeta de Don Juan
   son SIMULADOS (datos.js = casos/data/tesco-clubcard-1995/clientes_tarjeta.csv) porque los datos de la tarjeta de Tesco
   son privados; se avisa en el expediente y en la libreta. Las claves de los retos viven solo en la base.
   Regla: la herramienta se usa aquí con las manos (mover los centros hasta que nadie cambie de color) y se nombra en Colab,
   después de su reto; su nombre no aparece en esta página. Componente propio: la nube de clientes con centros que se
   arrastran (o se mueven con botones y flechas), colores por el centro más cercano y una cruz en el medio de cada color.
   Sin víctimas. */
(function () {
  'use strict';
  /* Enlace del cuaderno de Colab cuando el autor lo publique en Drive. Vacío: la estafeta dice «Cuaderno en preparación». */
  var CUADERNO_URL = '';
  var D = window.DatosTarjeta, CL = D.clientes;
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };

  /* ---------- la gráfica: visitas al mes (x) contra pesos por visita (y), en un lienzo de 320 x 272 ---------- */
  var X0 = 40, X1 = 310, Y0 = 236, Y1 = 16, VMAX = 24, GMAX = 500, NS = 'http://www.w3.org/2000/svg';
  var sx = function (v) { return X0 + (X1 - X0) * v / VMAX; };
  var sy = function (g) { return Y0 + (Y1 - Y0) * g / GMAX; };
  var dv = function (x) { return (x - X0) * VMAX / (X1 - X0); };
  var dg = function (y) { return (y - Y0) * GMAX / (Y1 - Y0); };
  var LETRAS = ['A', 'B', 'C', 'D'];
  var COLOR = { A: 'var(--tq-comal)', B: 'var(--tq-anil)', C: 'var(--tq-salsa)', D: 'var(--tq-rosa)' };
  var FORMA = { A: 'círculo', B: 'cuadro', C: 'triángulo', D: 'rombo' };
  var INICIO = { A: [8, 380], B: [8, 120], C: [16, 250], D: [12, 250] };
  var VOLANTES = [['V1', 'Tu décima visita: un taco gratis', 'Para quien viene muy seguido: premia que siga viniendo.'],
    ['V2', 'Agua de litro gratis en cuentas de más de $300', 'Para quien viene con más gente: premia la cuenta grande.'],
    ['V3', '2x1 si vuelves antes de 15 días', 'Para quien viene poco: le da una razón para volver.']];

  function marca(letra, x, y) {
    var c = letra ? COLOR[letra] : 'var(--tq-crema-suave)', k = Math.round(x), j = Math.round(y);
    if (letra === 'B') return '<rect x="' + (k - 4) + '" y="' + (j - 4) + '" width="8" height="8" fill="' + c + '"/>';
    if (letra === 'C') return '<polygon points="' + k + ',' + (j - 5) + ' ' + (k + 5) + ',' + (j + 4) + ' ' + (k - 5) + ',' + (j + 4) + '" fill="' + c + '"/>';
    if (letra === 'D') return '<polygon points="' + k + ',' + (j - 5) + ' ' + (k + 5) + ',' + j + ' ' + k + ',' + (j + 5) + ' ' + (k - 5) + ',' + j + '" fill="' + c + '"/>';
    return '<circle cx="' + k + '" cy="' + j + '" r="4.5" fill="' + c + '"/>';
  }
  /* El lienzo con ejes y rejilla. Devuelve el svg y las capas de puntos, cruces y centros. */
  function lienzo(aria) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 320 272'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', aria);
    svg.style.cssText = 'width:100%;max-width:560px;display:block;background:var(--tq-panel);border:3px solid var(--tq-vacio);user-select:none';
    var s = '';
    for (var g = 0; g <= GMAX; g += 100) {
      s += '<rect x="' + X0 + '" y="' + Math.round(sy(g)) + '" width="' + (X1 - X0) + '" height="1" fill="var(--tq-vacio)"/>';
      s += '<text x="' + (X0 - 4) + '" y="' + (Math.round(sy(g)) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-crema-suave)">' + g + '</text>';
    }
    for (var v = 0; v <= VMAX; v += 6) {
      s += '<rect x="' + Math.round(sx(v)) + '" y="' + Y1 + '" width="1" height="' + (Y0 - Y1) + '" fill="var(--tq-vacio)"/>';
      s += '<text x="' + Math.round(sx(v)) + '" y="' + (Y0 + 14) + '" font-size="11" text-anchor="middle" fill="var(--tq-crema-suave)">' + v + '</text>';
    }
    s += '<text x="' + ((X0 + X1) / 2) + '" y="268" font-size="11" text-anchor="middle" fill="var(--tq-crema)">visitas al mes</text>';
    s += '<text x="' + (X0 + 4) + '" y="12" font-size="11" fill="var(--tq-crema)">pesos por visita</text>';
    svg.innerHTML = s + '<g data-capa="extra"></g><g data-capa="puntos"></g><g data-capa="cruces"></g><g data-capa="centros"></g>';
    var capa = function (n) { return svg.querySelector('[data-capa="' + n + '"]'); };
    return { svg: svg, extra: capa('extra'), puntos: capa('puntos'), cruces: capa('cruces'), centros: capa('centros') };
  }

  /* ---------- la mesa de los centros (componente propio de este caso) ---------- */
  function cercano(cen, letras, v, g) {
    var mejor = null, dmin = Infinity;
    letras.forEach(function (L) {
      var a = sx(v) - sx(cen[L][0]), b = sy(g) - sy(cen[L][1]), d2 = a * a + b * b;
      if (d2 < dmin - 1e-9) { dmin = d2; mejor = L; }
    });
    return mejor;
  }
  function asignar(cen, letras) { return CL.map(function (c) { return cercano(cen, letras, c[1], c[2]); }); }
  function medios(asig, letras) {
    var m = {};
    letras.forEach(function (L) {
      var v = 0, g = 0, n = 0;
      CL.forEach(function (c, i) { if (asig[i] === L) { v += c[1]; g += c[2]; n++; } });
      m[L] = n ? [v / n, g / n, n] : null;
    });
    return m;
  }

  function mesa(ctx, dentro, o) {
    var d = ctx.datos, letras = o.letras;
    if (!d.cen) d.cen = {};
    letras.forEach(function (L) { if (!d.cen[L]) d.cen[L] = INICIO[L].slice(); });
    if (d.movs == null) d.movs = 0;
    var L0 = ctx.el('div'); L0.style.cssText = 'display:grid;gap:10px';
    var lz = lienzo('Gráfica de los 24 clientes de la tarjeta: visitas al mes contra pesos por visita. Cada cliente toma la forma y el color del centro más cercano. Centros: ' + letras.join(', ') + '.');
    L0.appendChild(lz.svg);
    var ley = ctx.el('p', 'nota'); ley.textContent = 'Clientes de cada centro: ' + letras.map(function (L) { return L + ', ' + FORMA[L]; }).join(' · ') + '.';
    L0.appendChild(ley);
    var sel = o.sel || letras[letras.length - 1], marcar = !!d.cruces;
    var fila = ctx.el('div', 'acciones'); fila.setAttribute('role', 'group'); fila.setAttribute('aria-label', 'Elige qué centro mover');
    var botonesL = letras.map(function (L) {
      var b = ctx.el('button', 'opcion', 'Mover ' + L); b.type = 'button'; b.style.cssText = 'min-height:44px;margin:0';
      b.addEventListener('click', function () { sel = L; pintarSel(); });
      fila.appendChild(b); return b;
    });
    var flechas = ctx.el('div', 'acciones'); flechas.setAttribute('role', 'group'); flechas.setAttribute('aria-label', 'Mover el centro elegido');
    [['←', 'Menos visitas', -1, 0], ['→', 'Más visitas', 1, 0], ['↑', 'Más pesos', 0, 20], ['↓', 'Menos pesos', 0, -20]].forEach(function (f) {
      var b = ctx.el('button', 'opcion', f[0]); b.type = 'button'; b.setAttribute('aria-label', f[1]); b.style.cssText = 'min-width:44px;min-height:44px;margin:0';
      b.addEventListener('click', function () { var antes = asignar(d.cen, letras); mover(sel, d.cen[sel][0] + f[2], d.cen[sel][1] + f[3]); soltar(antes); });
      flechas.appendChild(b);
    });
    var otras = ctx.el('div', 'acciones');
    var bCruz = ctx.boton(marcar ? 'OCULTAR EL MEDIO' : 'MARCAR EL MEDIO DE CADA COLOR', function () {
      marcar = !marcar; d.cruces = marcar; ctx.guardar(); bCruz.textContent = marcar ? 'OCULTAR EL MEDIO' : 'MARCAR EL MEDIO DE CADA COLOR';
      bCruz.setAttribute('aria-pressed', String(marcar)); pintar();
    }, 'sec', otras);
    bCruz.setAttribute('aria-pressed', String(marcar));
    ctx.boton('EMPEZAR DE NUEVO', function () {
      letras.forEach(function (L) { d.cen[L] = INICIO[L].slice(); }); d.ultimo = null; ctx.guardar(); pintar(); avisar();
    }, 'sec', otras);
    var estado = ctx.el('p', 'nota'); estado.setAttribute('role', 'status');
    [fila, flechas, otras, estado].forEach(function (x) { L0.appendChild(x); });
    dentro.appendChild(L0);

    function pintarSel() { botonesL.forEach(function (b, i) { b.setAttribute('aria-pressed', String(letras[i] === sel)); }); pintar(); }
    function mover(L, v, g) {
      d.cen[L] = [Math.max(0, Math.min(VMAX, v)), Math.max(0, Math.min(GMAX, g))];
      /* Se asienta en el medio de su color si queda muy cerca (7 unidades del lienzo): en el celular no hace falta puntería fina. */
      var m = medios(asignar(d.cen, letras), letras)[L];
      if (m && Math.abs(sx(m[0]) - sx(d.cen[L][0])) < 7 && Math.abs(sy(m[1]) - sy(d.cen[L][1])) < 7) d.cen[L] = [m[0], m[1]];
      pintar();
    }
    function pintar() {
      var asig = asignar(d.cen, letras), m = medios(asig, letras), s = '';
      CL.forEach(function (c, i) { s += marca(asig[i], sx(c[1]), sy(c[2])); });
      lz.puntos.innerHTML = s;
      s = '';
      if (marcar) letras.forEach(function (L) {
        if (!m[L]) return;
        var x = Math.round(sx(m[L][0])), y = Math.round(sy(m[L][1]));
        s += '<rect x="' + (x - 6) + '" y="' + (y - 1) + '" width="13" height="3" fill="' + COLOR[L] + '"/><rect x="' + (x - 1) + '" y="' + (y - 6) + '" width="3" height="13" fill="' + COLOR[L] + '"/>' +
          '<rect x="' + (x - 6) + '" y="' + y + '" width="13" height="1" fill="var(--tq-tinta)"/>';
      });
      lz.cruces.innerHTML = s;
      s = '';
      letras.forEach(function (L) {
        var x = Math.round(sx(d.cen[L][0])), y = Math.round(sy(d.cen[L][1])), act = L === sel;
        s += '<g data-centro="' + L + '" style="cursor:grab;touch-action:none">' +
          '<circle cx="' + x + '" cy="' + y + '" r="16" fill="var(--tq-blanco)" fill-opacity="0.001"/>' +
          '<rect x="' + (x - 9) + '" y="' + (y - 9) + '" width="18" height="18" fill="var(--tq-tinta)" stroke="' + COLOR[L] + '" stroke-width="' + (act ? 3 : 2) + '"/>' +
          '<text x="' + x + '" y="' + (y + 4) + '" font-size="12" text-anchor="middle" fill="' + COLOR[L] + '" pointer-events="none">' + L + '</text></g>';
      });
      lz.centros.innerHTML = s;
    }
    function quietos() {
      var asig = asignar(d.cen, letras), m = medios(asig, letras), vacios = [], fuera = 0;
      letras.forEach(function (L) {
        if (!m[L]) { vacios.push(L); return; }
        if (Math.abs(m[L][0] - d.cen[L][0]) > 1e-6 || Math.abs(m[L][1] - d.cen[L][1]) > 1e-6) fuera++;
      });
      return { vacios: vacios, fuera: fuera, listos: letras.length - vacios.length - fuera };
    }
    function avisar() {
      var q = quietos(), t = '';
      if (d.ultimo != null) t += 'En tu último movimiento cambiaron de color ' + d.ultimo + (d.ultimo === 1 ? ' cliente. ' : ' clientes. ');
      if (q.vacios.length) t += 'El centro ' + q.vacios.join(' y ') + ' no tiene clientes: acércalo a algunos puntos. ';
      t += 'Centros en el medio de su color: ' + q.listos + ' de ' + letras.length + '.';
      var listo = !q.vacios.length && !q.fuera;
      if (listo) t = 'Ningún cliente cambia de color y cada centro está en el medio de su color: los grupos quedaron. Antes de seguir, mira si cada color junta clientes que se parecen.';
      estado.textContent = t;
      if (listo && o.alQuedar) o.alQuedar();
      else if (d.movs >= 40 && o.alCansar) o.alCansar();
    }
    function soltar(antes) {
      var despues = asignar(d.cen, letras), n = 0;
      despues.forEach(function (L, i) { if (L !== antes[i]) n++; });
      d.ultimo = n; d.movs++; ctx.guardar(); avisar();
    }

    /* Arrastrar con el dedo o el ratón */
    var arrastre = null;
    function punto(ev) {
      var p = lz.svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
      var m = lz.svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : p;
    }
    lz.svg.addEventListener('pointerdown', function (ev) {
      var g = ev.target.closest ? ev.target.closest('[data-centro]') : null;
      if (!g) return;
      sel = g.getAttribute('data-centro'); botonesL.forEach(function (b, i) { b.setAttribute('aria-pressed', String(letras[i] === sel)); });
      arrastre = { antes: asignar(d.cen, letras), id: ev.pointerId };
      try { lz.svg.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura, igual funciona */ }
      ev.preventDefault();
    });
    lz.svg.addEventListener('pointermove', function (ev) {
      if (!arrastre || ev.pointerId !== arrastre.id) return;
      var p = punto(ev); d.cen[sel] = [Math.max(0, Math.min(VMAX, dv(p.x))), Math.max(0, Math.min(GMAX, dg(p.y)))]; pintar();
    });
    function fin(ev) {
      if (!arrastre || ev.pointerId !== arrastre.id) return;
      var antes = arrastre.antes; arrastre = null;
      mover(sel, d.cen[sel][0], d.cen[sel][1]); soltar(antes);
    }
    lz.svg.addEventListener('pointerup', fin);
    lz.svg.addEventListener('pointercancel', fin);

    pintarSel(); avisar();
    return { lienzo: lz, quietos: quietos };
  }

  function tablaVolantes(ctx) {
    return ctx.tabla(['Volante', 'Promoción', 'Para quién está pensado'], VOLANTES.map(function (v) { return [v[0], v[1], v[2]]; }), { caja: 'Los tres volantes de Don Juan' });
  }

  window.CASO_PAGINA = {
    id: '9.1', version: 'pagina-1.0', titulo: 'LO QUE SABE LA TARJETA', intro: './', minutos: 15,
    secciones: [

      /* 1 · el expediente: lo real de Tesco y la tarjeta de Don Juan */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Inglaterra, 1994. Tesco tiene una tarjeta a prueba y montones de compras con nombre y apellido. Antes de ver qué hizo con ellas, vas a hacer el mismo trabajo en chiquito, con la tarjeta de puntos de una taquería.');
        ctx.expediente([['LA PRUEBA', 'Tesco reparte una tarjeta de cliente en algunas tiendas. Las fuentes no coinciden en cuántas: tres, nueve o «un puñado».'],
          ['LOS DATOS', 'La empresa de Edwina Dunn y Clive Humby, dunnhumby, revisa unos ' + D.tesco.meses_prueba + ' meses de compras de 1994. Según su relato, la gente volvía más seguido y compraba más cuando recibía descuentos.'],
          ['LA DECISION', 'Cada vale que regala la tarjeta sale del margen de Tesco. En 1995 la tarjeta pasa a todas sus tiendas, y para febrero de 1999 los vales entregados suman ' + D.tesco.vales_1999 + ' millones de libras. Qué hizo Tesco con lo que sabía la tarjeta, lo ves al final, en Colab.'],
          ['TU TARJETA', 'Don Juan, el de la taquería, probó un mes una tarjeta de puntos con 24 clientes. Puede imprimir tres volantes con promociones distintas. ¿A quién le manda cuál?']]);
        ctx.aviso('<b>Datos reales y simulados.</b> Las cifras de Tesco son reales: su informe anual de 1999 y lo que contaron Dunn, Humby y la prensa especializada. Los clientes de Don Juan son <b>simulados</b>: los datos de compra de la tarjeta de Tesco son privados, así que practicas con una tarjeta inventada.');
        ctx.desplegable('¿Qué es una tarjeta de lealtad?', ['Tarjeta de lealtad: una tarjeta que el cliente presenta al pagar. A cambio de puntos o vales, la tienda anota qué compró, cuándo y cuánto gastó, con su nombre.',
          'Vale: un descuento que la tienda le manda al cliente para su siguiente compra.']);
        ctx.desplegable('Fuentes', [['https://www.tescoplc.com/media/1440/annual_review_1999.pdf', 'Tesco PLC (1999). Annual Review and Summary Financial Statement 1999 (los vales entregados desde 1995)'],
          ['https://www.computerweekly.com/feature/Clubcard-at-30-the-evolution-of-retail-loyalty', 'Davis, G. (2025). Computer Weekly, 22 de enero (la prueba, los tres meses de compras y 1995)'],
          ['https://www.oreilly.com/library/view/scoring-points-2nd/9780749453381/Text/ScoringPoints_chap-3.xhtml', 'Humby, C., Hunt, T. y Phillips, T. (2008). Scoring Points, 2.ª ed. Kogan Page, cap. 3 (la nota de 1993 sobre tres tiendas)']]);
      } },

      /* 2 · la apuesta, antes de mirar la libreta */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'Una tarjeta de puntos y tres volantes sobre el mostrador de una taquería.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-pared)"/><rect y="44" width="160" height="16" fill="var(--tq-madera)"/><rect y="44" width="160" height="1" fill="var(--tq-madera-clara)"/>';
        s += '<rect x="14" y="30" width="26" height="16" fill="var(--tq-anil)"/><rect x="14" y="33" width="26" height="2" fill="var(--tq-tinta)"/><rect x="17" y="39" width="10" height="2" fill="var(--tq-crema)"/>';
        [[60, 'var(--tq-comal)'], [90, 'var(--tq-crema)'], [120, 'var(--tq-salsa-clara)']].forEach(function (v, i) {
          s += '<rect x="' + v[0] + '" y="' + (18 + i * 2) + '" width="22" height="28" fill="var(--tq-papel)"/><rect x="' + v[0] + '" y="' + (18 + i * 2) + '" width="22" height="6" fill="' + v[1] + '"/>' +
            '<rect x="' + (v[0] + 3) + '" y="' + (28 + i * 2) + '" width="16" height="2" fill="var(--tq-papel-sombra)"/><rect x="' + (v[0] + 3) + '" y="' + (33 + i * 2) + '" width="12" height="2" fill="var(--tq-papel-sombra)"/>' +
            '<text x="' + (v[0] + 11) + '" y="' + (23 + i * 2) + '" font-size="6" text-anchor="middle" fill="var(--tq-tinta)" font-family="Press Start 2P, monospace">V' + (i + 1) + '</text>';
        });
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('Los tres volantes que Don Juan puede imprimir:');
        cuerpo.appendChild(tablaVolantes(ctx));
        ctx.p('<b>Antes de mirar la libreta de la tarjeta: ¿cómo decidirías qué volante mandarle a cada cliente?</b>');
        ctx.apuesta(['El volante que le quede al cliente promedio', 'Un volante para cada grupo que compra parecido',
          'El volante más barato de imprimir, a todos', 'Los tres volantes juntos a cada uno de ellos']);
      } },

      /* 3 · mirar: la libreta y el cliente promedio */
      { id: 'libreta', titulo: 'LA LIBRETA DE LA TARJETA', render: function (ctx, cuerpo) {
        var promedio = ctx.el('div');
        ctx.aviso('<b>Simulado.</b> Estos 24 clientes son inventados para practicar; las compras de la tarjeta de Tesco no son públicas.');
        ctx.p('Un mes de tarjeta: cuántas veces vino cada cliente y cuánto gastó, en promedio, cada vez. Cada punto es un cliente.');
        var lz = lienzo('Gráfica de los 24 clientes de la tarjeta: visitas al mes contra pesos por visita.');
        lz.puntos.innerHTML = CL.map(function (c) { return marca(null, sx(c[1]), sy(c[2])); }).join('');
        cuerpo.appendChild(lz.svg);
        var m = document.createElement('details'); m.className = 'mas';
        m.appendChild(ctx.el('summary', null, 'Ver la libreta: los 24 clientes'));
        m.appendChild(ctx.tabla(['Cliente', 'Visitas al mes', 'Pesos por visita'], CL.map(function (c) { return [c[0], String(c[1]), '$' + c[2]]; }), { caja: 'Libreta de la tarjeta de Don Juan' }));
        cuerpo.appendChild(m);
        ctx.reto({ id: 'reto_promedio_visitas', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (visitas, con un decimal)',
          pregunta: 'El cliente promedio de la tarjeta: ¿cuántas visitas al mes hace, en promedio? Suma la columna de visitas de la libreta y divide entre 24. Escribe el resultado con un decimal.',
          pista: 'Abre «Ver la libreta» y suma las 24 visitas con la calculadora; luego divide entre 24.',
          alResponder: function () { verPromedio(); }, alSaltar: function () { sinPromedio(); } });
        ctx.calculadora();
        cuerpo.appendChild(promedio);
        /* Quien deja el reto 1 para después sigue sin ver la cifra del promedio, que es la respuesta del reto. */
        function sinPromedio() {
          if (promedio.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.setAttribute('data-sin-promedio', '1'); t.appendChild(ctx.el('h3', null, 'EL CLIENTE PROMEDIO'));
          t.appendChild(ctx.el('p', null, 'Cuando contestes el reto 1, el cliente promedio aparece marcado en la gráfica. Mientras, mira los huecos: nadie viene entre 7 y 14 veces al mes, y nadie gasta entre 151 y 329 pesos por visita.'));
          promedio.appendChild(t);
          ctx.listo();
        }
        function verPromedio() {
          if (promedio.querySelector('[data-sin-promedio]')) promedio.innerHTML = '';
          if (promedio.childNodes.length) return;
          var pv = CL.reduce(function (s, c) { return s + c[1]; }, 0) / CL.length, pg = CL.reduce(function (s, c) { return s + c[2]; }, 0) / CL.length;
          var x = Math.round(sx(pv)), y = Math.round(sy(pg));
          lz.extra.innerHTML = '<rect x="' + (x - 8) + '" y="' + (y - 1) + '" width="17" height="3" fill="var(--tq-luz)"/><rect x="' + (x - 1) + '" y="' + (y - 8) + '" width="3" height="17" fill="var(--tq-luz)"/>' +
            '<text x="' + (x + 12) + '" y="' + (y + 4) + '" font-size="11" fill="var(--tq-luz)">PROMEDIO</text>';
          lz.svg.setAttribute('aria-label', 'Gráfica de los 24 clientes con el cliente promedio marcado: ' + ctx.fmt(pv, 1) + ' visitas y unos ' + Math.round(pg) + ' pesos por visita, en un hueco donde no hay ningún cliente.');
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'EL CLIENTE PROMEDIO'));
          t.appendChild(ctx.el('p', null, 'Viene ' + ctx.fmt(pv, 1) + ' veces al mes y gasta unos ' + Math.round(pg) + ' pesos por visita. Ya está marcado en la gráfica. Búscale un parecido: nadie viene entre 7 y 14 veces al mes, y nadie gasta entre 151 y 329 pesos por visita.'));
          t.appendChild(ctx.el('p', null, 'Un volante pensado para él no le queda a ninguno de los 24. El promedio mezcla a gente que no se parece.'));
          promedio.appendChild(t);
          ctx.listo();
        }
        if (ctx.S.retos.reto_promedio_visitas) verPromedio();
        else if (hecho(ctx, 'reto_promedio_visitas')) sinPromedio();
      } },

      /* 4 · la fricción: mover los centros, contar un grupo y un cuarto centro */
      { id: 'centros', titulo: 'MOVER LOS CENTROS', render: function (ctx, cuerpo) {
        var d = ctx.datos;
        var zona3 = ctx.el('div'), r2 = ctx.el('div'), cuarto = ctx.el('div'), zona4 = ctx.el('div'), volantes = ctx.el('div'), r3 = ctx.el('div'), escala = ctx.el('div');
        ctx.p('Si el promedio no le queda a nadie, busca a los que se parecen. En la gráfica hay tres centros, A, B y C, uno por volante. Cada cliente toma el color (y la forma) del centro que tiene más cerca.');
        var pasos = ctx.el('ol');
        ['Mira de qué color quedó cada cliente.', 'Lleva cada centro al medio de los clientes de su color: arrástralo, o elígelo con «Mover» y usa las flechas. «Marcar el medio» pone una cruz donde queda el medio de cada color; si sueltas el centro cerca de su cruz, se acomoda solo.',
          'Al mover un centro, algunos clientes cambian de color. Repite hasta que ninguno cambie y cada centro esté en el medio de su color.'].forEach(function (t) { pasos.appendChild(ctx.el('li', null, t)); });
        cuerpo.appendChild(pasos);
        [zona3, r2, cuarto, zona4, volantes, r3, escala].forEach(function (x) { cuerpo.appendChild(x); });

        mesa(ctx, zona3, { letras: ['A', 'B', 'C'], sel: 'A',
          alQuedar: function () { if (!d.quedo3) { d.quedo3 = true; ctx.guardar(); ctx.registrar('centros', { centros: 3, movimientos: d.movs }); } verReto2(); },
          alCansar: function () { verReto2(); } });

        function verReto2() {
          if (r2.childNodes.length) return;
          ctx.reto({ id: 'reto_grupo_diario', titulo: '★ RETO 2', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (clientes)', dentro: r2,
            pregunta: 'Cuando ya nadie cambia de color: ¿cuántos clientes quedaron en el grupo que viene más seguido?',
            pista: 'Es el color que quedó a la derecha de la gráfica. Cuenta sus puntos uno por uno; si un color junta clientes que no se parecen, empieza de nuevo.',
            alResponder: function () { verCuarto(); }, alSaltar: function () { verCuarto(); } });
        }

        function verCuarto() {
          if (cuarto.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'UN CUARTO CENTRO'));
          t.appendChild(ctx.el('p', null, 'Don Juan pregunta: «¿Y si armo cuatro grupos en lugar de tres? Más grupos, más fino, ¿no?». Aquí abajo está la misma libreta con un cuarto centro, D. Arrástralo dentro del grupo que quieras partir y repite hasta que nadie cambie de color.'));
          t.appendChild(ctx.el('p', 'nota', 'A, B y C empiezan donde los dejaste arriba. Si arriba algún color quedó juntando clientes que no se parecen, pulsa EMPEZAR DE NUEVO en esta gráfica antes de poner D: así comparas cuatro grupos contra tres grupos bien hechos.'));
          cuarto.appendChild(t);
          var d4 = d.cuarto = d.cuarto || {};
          if (!d4.cen) { d4.cen = {}; ['A', 'B', 'C'].forEach(function (L) { d4.cen[L] = (d.cen && d.cen[L] ? d.cen[L] : INICIO[L]).slice(); }); ctx.guardar(); }
          var ctx4 = Object.create(ctx); ctx4.datos = d4;
          mesa(ctx4, zona4, { letras: ['A', 'B', 'C', 'D'], sel: 'D',
            alQuedar: function () { if (!d4.quedo4) { d4.quedo4 = true; ctx.guardar(); ctx.registrar('cuarto', { centros: 4, movimientos: d4.movs }); } verReto3(); },
            alCansar: function () { verReto3(); } });
        }

        function verReto3() {
          if (volantes.childNodes.length) return;
          volantes.appendChild(ctx.el('p', null, 'Los volantes de Don Juan, otra vez:'));
          volantes.appendChild(tablaVolantes(ctx));
          ctx.reto({ id: 'reto_cuarto_centro', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: r3,
            pregunta: 'Con cuatro grupos en lugar de tres, ¿cambia algún volante de Don Juan?',
            opciones: ['No: los dos grupos nuevos se llevan el mismo volante', 'Sí: cada grupo nuevo necesita su propio volante',
              'Sí: el grupo de cuentas grandes cambia de volante', 'No se sabe hasta probar también con cinco centros'],
            pista: 'Mira los dos grupos que salieron del grupo que partiste. ¿Qué volante le mandarías a cada uno?',
            alResponder: function () { aEscala(); }, alSaltar: function () { aEscala(); } });
        }

        function aEscala() {
          if (escala.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'CUANTOS GRUPOS'));
          t.appendChild(ctx.el('p', null, 'Partir un grupo en dos siempre se puede: con más centros, cada cliente queda más cerca de alguno. Pero un grupo nuevo solo sirve si a Don Juan le hace hacer algo distinto. Si los dos se llevan el mismo volante, para esta decisión siguen siendo uno.'));
          escala.appendChild(t);
          var s = ctx.el('div', 'tarjeta'); s.appendChild(ctx.el('h3', null, 'AQUI YA NO SE MUEVE CON EL DEDO'));
          s.appendChild(ctx.el('p', null, 'Don Juan ya le dio la tarjeta a todos: ' + ctx.fmt(D.taqueria.clientes) + ' clientes (simulados), y de cada uno anota ' + D.taqueria.columnas +
            ' cosas: visitas al mes, pesos por visita, qué parte de sus visitas cae en fin de semana y cuántos días lleva sin venir. Cuatro columnas no caben en una gráfica de dos ejes, y mil puntos no se arrastran a mano.'));
          escala.appendChild(s);
          var e = ctx.el('div', 'tarjeta'); e.appendChild(ctx.el('h3', null, 'LA ESTAFETA: SIGUE EN COLAB'));
          e.appendChild(ctx.el('p', null, 'El caso termina en un cuaderno corto de Google Colab (unos 20 minutos). Ahí agrupas a todos los clientes con la misma receta de los centros, le encargas a un asistente sus propios grupos, los revisas antes de creerle, firmas qué volante va a cada grupo y ves qué hizo Tesco con lo que sabía su tarjeta.'));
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
          ctx.desplegable('Glosario', ['Cliente promedio: el que tendría el promedio de cada columna. Puede no parecerse a ningún cliente real.',
            'Centro: un punto de la gráfica que representa a un grupo. Cada cliente se va con el centro que tiene más cerca.',
            'Medio de un grupo: el promedio de las visitas y el promedio de los pesos de los clientes de ese grupo.',
            'Tarjeta de lealtad: tarjeta que el cliente presenta al pagar; a cambio de puntos o vales, la tienda anota qué compró y cuándo.',
            'Volante: una promoción impresa que se le entrega a un cliente.'], escala);
          ctx.listo();
        }

        if (d.quedo3 || d.movs >= 40) verReto2();
        if (hecho(ctx, 'reto_grupo_diario')) verCuarto();
        var d4 = d.cuarto || {};
        if (d4.quedo4 || d4.movs >= 40) verReto3();
        if (hecho(ctx, 'reto_cuarto_centro')) { verReto3(); aEscala(); }
      } }
    ]
  };
})();
