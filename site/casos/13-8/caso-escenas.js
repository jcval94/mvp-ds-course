/* Caso 13.8 (id 13.8 del temario: el caso de Google) · La pila que no cabe — caso MIXTO (docs/PAGINA_O_COLAB.md,
   reglas 2b y 2c). Esta página lleva el expediente, la apuesta, las tarjetas y la fricción, y termina con UNA estafeta de
   ida a un cuaderno corto de Colab (15 a 25 min) donde el alumno reparte y junta la libreta de una taquería con SQL, ahí se
   nombra la herramienta, verifica un cruce del asistente con las filas que entran y salen, firma y ve la revelación
   (docs/casos-pagina/13-8-google-contar-la-web-2004.md). Caso principal de la clase 13. Hábito: ¿alcanza con algo simple?
   DATOS REALES en la página (datos.js = casos/data/google-contar-la-web-2004): el primer párrafo del Quijote, de dominio
   público, en doce tarjetas. Las cifras de Google son las del artículo de 2004. La taquería del cuaderno es SIMULADA y se
   avisa en la estafeta y en el cuaderno. Las claves de los retos viven solo en la base.
   Regla: la herramienta se usa aquí con las manos (repartir las tarjetas y juntar las listas de los ayudantes) y se nombra
   en Colab, después del reto de las partes; su nombre no aparece en esta página. Sin víctimas. */
(function () {
  'use strict';
  /* Enlace del cuaderno de Colab cuando el autor lo publique en Drive. Vacío: la estafeta dice «Cuaderno en preparación». */
  var CUADERNO_URL = '';
  var D = window.DatosTarjetas, TJ = D.tarjetas, AYUDANTES = ['A', 'B', 'C'];
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var palabras = function (t) { return t.toLowerCase().match(/[a-záéíóúüñ]+/g) || []; };
  var total = TJ.reduce(function (s, t) { return s + palabras(t).length; }, 0);

  /* La lista de un ayudante: cada palabra de sus tarjetas con sus veces (esto lo hace la máquina; juntar lo hace el alumno). */
  function lista(indices) {
    var c = {};
    indices.forEach(function (i) { palabras(TJ[i]).forEach(function (w) { c[w] = (c[w] || 0) + 1; }); });
    return Object.keys(c).map(function (w) { return [w, c[w]]; }).sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0], 'es'); });
  }
  function tarjetaPapel(ctx, i, extra) {
    var t = ctx.el('div');
    t.style.cssText = 'background:var(--tq-papel);color:var(--tq-tinta);border:2px solid var(--tq-papel-sombra);box-shadow:3px 3px 0 var(--tq-papel-sombra);padding:8px 10px;font-size:15px;line-height:1.45';
    var n = ctx.el('b', null, 'T' + (i + 1) + ' '); n.style.color = 'var(--tq-comal-texto)'; t.appendChild(n);
    t.appendChild(document.createTextNode(TJ[i]));
    if (extra) t.appendChild(extra);
    return t;
  }
  function rejilla(ctx) {
    var g = ctx.el('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:12px 0';
    g.setAttribute('role', 'list'); g.setAttribute('aria-label', 'Las doce tarjetas con el texto');
    TJ.forEach(function (_, i) { var t = tarjetaPapel(ctx, i); t.setAttribute('role', 'listitem'); g.appendChild(t); });
    return g;
  }
  /* Botones A, B, C (o los que se pidan) para darle una tarjeta a un ayudante. */
  function selector(ctx, opciones, actual, alElegir, bloqueado) {
    var f = ctx.el('div'); f.style.cssText = 'display:flex;gap:6px;margin-top:8px;flex-wrap:wrap';
    opciones.forEach(function (a) {
      var b = ctx.el('button', 'opcion', a); b.type = 'button'; b.style.cssText = 'min-width:44px;min-height:44px;margin:0';
      b.setAttribute('aria-pressed', String(actual === a)); b.setAttribute('aria-label', 'Dar la tarjeta al ayudante ' + a);
      b.disabled = !!bloqueado;
      b.addEventListener('click', function () { alElegir(a); });
      f.appendChild(b);
    });
    return f;
  }

  window.CASO_PAGINA = {
    id: '13.8', version: 'pagina-1.0', titulo: 'LA PILA QUE NO CABE', intro: './', minutos: 15,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Google, 2003. Cada vez que alguien quiere sacar algo nuevo de la pila de páginas, alguien más tiene que escribir un programa para repartir el trabajo entre muchas máquinas. Antes de ver cómo lo resolvieron, vas a sentir el problema en chiquito.');
        ctx.expediente([['LA PILA', 'Las páginas que descargó el buscador. Solo las del índice pasan de 20 terabytes, y la memoria de cada máquina se mide en unos pocos gigabytes: la pila es miles de veces más grande.'],
          ['LA PREGUNTA', 'La más básica de un buscador: cuántas veces aparece cada palabra. Contar es fácil; el tamaño de la pila, no.'],
          ['TUS TARJETAS', 'Un ensayo que sí cabe en la mesa: el primer párrafo del Quijote cortado en doce tarjetas, como si cada una fuera una página web.']]);
        ctx.desplegable('¿Qué es un terabyte?', ['Byte: lo que ocupa más o menos una letra en un archivo de texto simple.',
          'Gigabyte (GB): mil millones de bytes. Terabyte (TB): mil gigabytes, es decir, un millón de millones de bytes.']);
        ctx.aviso('<b>Datos reales.</b> El texto de las tarjetas es real: el primer párrafo de <i>Don Quijote</i> (Cervantes, 1605), de dominio público, en la edición del Proyecto Gutenberg. Las cifras de Google son las que publicaron sus ingenieros en 2004. Al final, en Colab, trabajarás con la libreta de una taquería: esa sí es simulada.');
        ctx.desplegable('Fuentes', [['https://static.usenix.org/events/osdi04/tech/full_papers/dean/dean.pdf', 'Dean, J. y Ghemawat, S. (2004). OSDI \'04, USENIX, pp. 137-150 (la pila del índice, las máquinas y sus fallas)'],
          ['https://www.gutenberg.org/ebooks/2000', 'Cervantes, M. de (1605). Don Quijote. Proyecto Gutenberg, libro 2000 (dominio público)']]);
      } },

      /* 2 · la apuesta, antes de tocar las tarjetas */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'Una pila de hojas mucho más alta que una computadora de escritorio, sobre una mesa.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-pared)"/><rect y="50" width="160" height="10" fill="var(--tq-madera)"/><rect y="50" width="160" height="1" fill="var(--tq-madera-clara)"/>';
        for (var h = 0; h < 15; h++) s += '<rect x="' + (24 + (h % 3)) + '" y="' + (47 - h * 3) + '" width="' + (40 - (h % 2) * 3) + '" height="3" fill="' + (h % 2 ? 'var(--tq-papel)' : 'var(--tq-papel-pliegue)') + '"/>';
        s += '<rect x="104" y="34" width="26" height="16" fill="var(--tq-piedra)"/><rect x="107" y="37" width="20" height="10" fill="var(--tq-tinta)"/><rect x="112" y="41" width="3" height="1" fill="var(--tq-anil)"/>';
        s += '<text x="117" y="28" font-size="6" text-anchor="middle" fill="var(--tq-crema)" font-family="Press Start 2P, monospace">?</text>';
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Antes de tocar las tarjetas: si la pila no cabe en ninguna computadora, ¿cómo cuentas cuántas veces aparece cada palabra?</b>');
        ctx.apuesta(['Conseguir una sola computadora mucho más grande', 'Partir la pila entre muchas y juntar las cuentas',
          'Contar solo una muestra de páginas y estimar', 'Escribir un programa especial para cada palabra']);
      } },

      /* 3 · mirar: contar tú solo */
      { id: 'tarjetas', titulo: 'LAS TARJETAS', render: function (ctx, cuerpo) {
        var d = ctx.datos, escala = ctx.el('div');
        ctx.p('Doce tarjetas, como doce páginas. Primero, tú solo y sin ayuda: lee tarjeta por tarjeta y cuenta.');
        var crono = ctx.el('p', 'nota'); crono.setAttribute('role', 'status');
        var empezar = ctx.boton(d.t0 ? 'YA ESTÁS CONTANDO' : 'EMPEZAR A CONTAR (CRONÓMETRO)', function () {
          if (d.t0) return;
          d.t0 = Date.now(); ctx.guardar(); empezar.textContent = 'YA ESTÁS CONTANDO'; crono.textContent = 'Corre el tiempo. Cuando tengas tu número, escríbelo en el reto.';
        }, 'sec');
        cuerpo.appendChild(crono);
        cuerpo.appendChild(rejilla(ctx));
        ctx.reto({ id: 'reto_contar_solo', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (veces)',
          pregunta: 'Tú solo, tarjeta por tarjeta: ¿cuántas veces aparece la palabra «y» en las doce tarjetas?',
          pista: 'Cuenta solo la «y» suelta, como palabra. La letra dentro de otra palabra, como en «hay», no cuenta.',
          alResponder: function () { aEscala(); }, alSaltar: function () { aEscala(); } });
        cuerpo.appendChild(escala);
        function aEscala() {
          if (escala.childNodes.length) return;
          if (d.t0 && d.segundos == null) { d.segundos = Math.round((Date.now() - d.t0) / 1000); ctx.guardar(); ctx.registrar('cronometro', { segundos: d.segundos }); }
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'AHORA IMAGINA LA PILA'));
          t.appendChild(ctx.el('p', null, (d.segundos != null ? 'Te tomó ' + d.segundos + ' segundos revisar ' + total + ' palabras. ' : 'Son ' + total + ' palabras en doce tarjetas. ') +
            'El párrafo ocupa unos 1,200 bytes. Si cada letra ocupa un byte, las páginas del índice de Google equivalen a más de 16 mil millones de párrafos como este (cuenta aproximada: 20 terabytes entre el tamaño del párrafo).'));
          t.appendChild(ctx.el('p', null, 'El artículo de 2004 lo dice sin rodeos: con datos así, el cálculo tiene que repartirse entre cientos o miles de máquinas para terminar en un tiempo razonable.'));
          escala.appendChild(t);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_contar_solo')) aEscala();
      } },

      /* 4 · la fricción: tres ayudantes, un reporte que no se puede juntar y una máquina que se apaga */
      { id: 'friccion', titulo: 'TRES AYUDANTES', render: function (ctx, cuerpo) {
        var d = ctx.datos;
        if (!d.reparto) d.reparto = TJ.map(function () { return null; });
        if (!d.re) d.re = {};
        var mesa = ctx.el('div'), cuenta = ctx.el('p', 'nota'), boton = ctx.el('div'), reportes = ctx.el('div'), r2 = ctx.el('div'),
          falla = ctx.el('div'), listas = ctx.el('div'), r3 = ctx.el('div'), escala = ctx.el('div');
        cuenta.setAttribute('role', 'status');
        ctx.p('Ahora tienes tres ayudantes, A, B y C: cada uno es una máquina que lee sus tarjetas al mismo tiempo que las otras. Reparte las doce como quieras, pero que cada ayudante tenga al menos una.');
        [mesa, cuenta, boton, reportes, r2, falla, listas, r3, escala].forEach(function (x) { cuerpo.appendChild(x); });
        var de = function (a) { var r = []; d.reparto.forEach(function (x, i) { if (x === a) r.push(i); }); return r; };
        var finales = function (a) { var r = de(a); Object.keys(d.re).forEach(function (i) { if (d.re[i] === a) r.push(+i); }); return r.sort(function (x, y) { return x - y; }); };

        function pintarMesa() {
          mesa.innerHTML = '';
          var g = ctx.el('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:12px 0';
          TJ.forEach(function (_, i) {
            g.appendChild(tarjetaPapel(ctx, i, selector(ctx, AYUDANTES, d.reparto[i], function (a) {
              d.reparto[i] = a; ctx.guardar(); pintarMesa();
            }, d.contaron)));
          });
          mesa.appendChild(g);
          var n = AYUDANTES.map(function (a) { return de(a).length; }), libres = d.reparto.filter(function (x) { return !x; }).length;
          cuenta.textContent = 'A: ' + n[0] + ' tarjetas · B: ' + n[1] + ' · C: ' + n[2] + (libres ? ' · sin repartir: ' + libres : ' · todas repartidas');
          boton.innerHTML = '';
          if (d.contaron) return;
          var b = ctx.boton('QUE CUENTEN', function () {
            d.contaron = true; ctx.guardar(); ctx.registrar('reparto', { A: n[0], B: n[1], C: n[2] }); pintarMesa(); mostrarReportes();
          }, '', boton);
          b.disabled = !!libres || n.some(function (x) { return !x; });
        }
        pintarMesa();

        function mostrarReportes() {
          if (reportes.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'EL PRIMER REPORTE'));
          t.appendChild(ctx.el('p', null, 'Le pides a cada ayudante un número: cuántas palabras distintas encontró en sus tarjetas.'));
          t.appendChild(ctx.tabla(['Ayudante', 'Tarjetas', 'Palabras distintas que vio'], AYUDANTES.map(function (a) {
            return [a, de(a).map(function (i) { return 'T' + (i + 1); }).join(', '), String(lista(de(a)).length)];
          }), { caja: 'Reporte de palabras distintas por ayudante' }));
          reportes.appendChild(t);
          ctx.reto({ id: 'reto_juntar_distintas', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion', dentro: r2,
            pregunta: 'Quieres saber cuántas palabras distintas tiene el párrafo completo. Si sumas los tres números del reporte, ¿qué obtienes?',
            opciones: ['Justo las que hay: cada uno vio lo suyo', 'Más de las que hay: varias las vieron dos',
              'Menos de las que hay: a cada uno le faltan', 'Depende: a veces más y a veces menos'],
            pista: 'Busca una palabra que esté en las tarjetas de dos ayudantes distintos. ¿Cuántas veces entra en la suma?',
            alResponder: function () { mostrarFalla(); }, alSaltar: function () { mostrarFalla(); } });
        }

        function mostrarFalla() {
          if (falla.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'OTRO REPORTE, Y UNA FALLA'));
          t.appendChild(ctx.el('p', null, 'Cambias el pedido: que cada ayudante te entregue su lista completa, cada palabra con sus veces. Pero a media cuenta la máquina de B se apaga. En un grupo de cientos o miles de máquinas eso pasa seguido.'));
          t.appendChild(ctx.el('p', null, 'Las tarjetas de B vuelven a la mesa. Dale cada una a A o a C.'));
          var zona = ctx.el('div'); t.appendChild(zona);
          falla.appendChild(t);
          function pintarFalla() {
            zona.innerHTML = '';
            var g = ctx.el('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:12px 0';
            de('B').forEach(function (i) {
              g.appendChild(tarjetaPapel(ctx, i, selector(ctx, ['A', 'C'], d.re[i], function (a) {
                d.re[i] = a; ctx.guardar(); pintarFalla();
                if (de('B').every(function (k) { return d.re[k]; })) { ctx.registrar('falla', { reasignadas: de('B').length }); mostrarListas(); }
              }, d.listas)));
            });
            zona.appendChild(g);
          }
          pintarFalla();
          if (de('B').every(function (k) { return d.re[k]; })) mostrarListas();
        }

        function mostrarListas() {
          if (listas.childNodes.length) return;
          d.listas = true; ctx.guardar();
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LAS LISTAS DE A Y DE C'));
          t.appendChild(ctx.el('p', null, 'Cada ayudante entrega su lista, de la palabra más repetida a la menos. Juntarlas te toca a ti.'));
          ['A', 'C'].forEach(function (a) {
            var l = lista(finales(a));
            t.appendChild(ctx.el('p', null, 'Ayudante ' + a + ' · tarjetas ' + finales(a).map(function (i) { return 'T' + (i + 1); }).join(', ') + ' · ' + l.length + ' palabras distintas'));
            t.appendChild(ctx.tabla(['Palabra', 'Veces'], l.slice(0, 6).map(function (x) { return [x[0], String(x[1])]; }), { caja: 'Primeras palabras de la lista de ' + a }));
            var m = document.createElement('details'); m.className = 'mas';
            m.appendChild(ctx.el('summary', null, 'Ver la lista completa de ' + a));
            m.appendChild(ctx.tabla(['Palabra', 'Veces'], l.map(function (x) { return [x[0], String(x[1])]; }), { caja: 'Lista completa de ' + a }));
            t.appendChild(m);
          });
          listas.appendChild(t);
          ctx.reto({ id: 'reto_juntar_listas', titulo: '★ RETO 3', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (veces)', dentro: r3,
            pregunta: 'Junta las dos listas: ¿cuántas veces aparece la palabra «que» en el párrafo completo?',
            pista: 'Busca «que» en la lista de A y en la de C, y suma sus veces.',
            alResponder: function () { aEscala(); }, alSaltar: function () { aEscala(); } });
        }

        function aEscala() {
          if (escala.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'REPARTISTE A TU MODO'));
          t.appendChild(ctx.el('p', null, 'Nadie más repartió las tarjetas igual que tú, y una máquina se cayó a media cuenta. Aun así, la suma por palabra de las listas da lo mismo que habrías contado tú solo con las doce tarjetas en la mano. Los números del primer reporte no se dejan juntar así.'));
          escala.appendChild(t);
          var s = ctx.el('div', 'tarjeta'); s.appendChild(ctx.el('h3', null, 'AQUI YA NO SE REPARTE A MANO'));
          s.appendChild(ctx.el('p', null, 'Don Juan, el de la taquería, exportó las comandas de ' + D.taqueria.anio + ' de su punto de venta: ' + ctx.fmt(D.taqueria.renglones) +
            ' renglones (simulados), en ' + D.taqueria.archivos + ' archivos, uno por trimestre. Quiere saber qué taco deja menos dinero para sacarlo del menú. Doce tarjetas se reparten con los dedos; cien mil renglones, no.'));
          escala.appendChild(s);
          var e = ctx.el('div', 'tarjeta'); e.appendChild(ctx.el('h3', null, 'LA ESTAFETA: SIGUE EN COLAB'));
          e.appendChild(ctx.el('p', null, 'El caso termina en un cuaderno corto de Google Colab (unos 20 minutos). Ahí cuentas la libreta de Don Juan por partes con SQL y juntas las cuentas, le encargas a un asistente el cruce con los precios, lo verificas con las filas que entran y salen, firmas tu decisión y ves qué pasó en Google.'));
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
          ctx.desplegable('Glosario', ['Palabra distinta: cada palabra cuenta una sola vez, aunque aparezca muchas.',
            'Reporte que se puede juntar: el que, sumado por palabra, da lo mismo que contar todo junto (como las veces de cada palabra).',
            'Terabyte: un millón de millones de bytes; un byte es más o menos una letra.',
            'Renglón de comanda: una línea de un pedido (qué taco y cuántos).',
            'Consulta: una pregunta escrita para que la computadora la conteste sobre una tabla. En Colab la escribirás (o la encargarás) en SQL.'], escala);
          ctx.listo();
        }

        if (d.contaron) mostrarReportes();
        if (hecho(ctx, 'reto_juntar_distintas')) mostrarFalla();
        if (hecho(ctx, 'reto_juntar_listas')) aEscala();
      } }
    ]
  };
})();
