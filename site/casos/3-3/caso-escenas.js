/* Caso 3.3 · ¿Dónde buscar? (la búsqueda del vuelo 447 de Air France, 2009-2011) — se resuelve en la página
   (docs/casos-pagina/3-3-af447-busqueda.md). Caso principal de la clase 6, formato completo (~45 min).
   DATOS RECONSTRUIDOS (datos.js = casos/data/af447-busqueda): el mapa de partida de Stone et al. (2014) rehecho en 5 x 5
   celdas con sus pesos y sus probabilidades de detección; las celdas de cada búsqueda son una simplificación declarada.
   Componente propio: la cuadrícula que se toca (cuadricula(), más abajo): botones reales, flechas del teclado, texto
   real en cada celda, marcas con letra además de color y 390 px de ancho. Los estilos se inyectan con var(--tq-*).
   El mapa del asistente tiene un error plantado. Las claves de los retos viven solo en la base. Regla: la herramienta
   se nombra en «Lo que no se encontró», después del reto 2. Caso con víctimas: aviso de contenido, una sola mención de
   las personas a bordo, sin imágenes del accidente, sin humor en las opciones. */
(function () {
  'use strict';
  var D = window.DatosAF447, CEL = D.celdas, N = CEL.length, PD = D.pd, BAL = D.balizas;
  var PARTIDA = CEL.map(function (c) { return c.previo; });
  var CENTRO = 12;                                                     // C3, donde está el último punto conocido
  var num = function (t) { var x = parseFloat(String(t == null ? '' : t).replace(/,(?=\d{3}\b)/g, '').replace(',', '.')); return isFinite(x) ? x : null; };
  var suma = function (v) { return v.reduce(function (s, x) { return s + (x || 0); }, 0); };
  var idx = function (campo) { var r = []; CEL.forEach(function (c, i) { if (c[campo]) r.push(i); }); return r; };
  var ACUS = idx('acustica'), S09 = idx('sonar_2009'), S10 = idx('sonar_2010');
  var en = function (lista, i) { return lista.indexOf(i) >= 0; };
  var nombres = function (lista) { return lista.map(function (i) { return CEL[i].celda; }).join(', '); };

  /* Multiplica cada celda por lo que queda si la búsqueda que la cubrió falló (1 − detección) y, si se pide, reparte
     para que el mapa vuelva a sumar 100. pasos = [[celdas, detección], ...] */
  function tras(base, pasos, repartir) {
    var v = base.map(function (x, i) {
      pasos.forEach(function (p) { if (en(p[0], i)) x *= 1 - p[1]; });
      return x;
    });
    if (!repartir) return v;
    var t = suma(v); return v.map(function (x) { return 100 * x / t; });
  }
  function mezcla(pesos) {
    var t = pesos.uniforme + pesos.normal + pesos.deriva;
    return CEL.map(function (c) { return (pesos.uniforme * c.uniforme + pesos.normal * c.normal + pesos.deriva * c.deriva) / t; });
  }
  function marcasDe(listas) {
    return CEL.map(function (c, i) { return listas.map(function (l) { return en(l[0], i) ? l[1] : ''; }).join(''); });
  }

  /* ---------- la cuadrícula que se toca ---------- */
  function estilos() {
    if (document.getElementById('c33-estilos')) return;
    var st = document.createElement('style'); st.id = 'c33-estilos';
    st.textContent = [
      '.c33-mapa{display:grid;grid-template-columns:18px minmax(0,1fr);gap:3px;width:100%;max-width:380px;margin:0 auto}',
      '.c33-cols,.c33-celdas{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px}',
      '.c33-filas{display:grid;grid-template-rows:repeat(5,minmax(0,1fr));gap:3px}',
      '.c33-cols span,.c33-filas span{font-family:"Press Start 2P","Courier New",monospace;font-size:8px;line-height:1;color:var(--tq-crema-suave);display:flex;align-items:center;justify-content:center;min-height:14px}',
      '.c33-celdas{position:relative}',
      '.c33-c{position:relative;box-sizing:border-box;aspect-ratio:1/1;min-height:44px;min-width:0;margin:0;border:2px solid var(--tq-vacio);border-radius:0;background:var(--tq-noche);color:var(--tq-crema);padding:0;font:inherit;display:flex;align-items:center;justify-content:center;overflow:hidden}',
      'button.c33-c{cursor:pointer;box-shadow:none}',
      'button.c33-c:hover{border-color:var(--tq-crema-suave)}',
      'button.c33-c:focus-visible{outline:3px solid var(--tq-crema);outline-offset:1px;z-index:3}',
      '.c33-c[aria-pressed="true"]{border:3px dashed var(--tq-comal)}',
      '.c33-tinte{position:absolute;inset:0;background:var(--tq-anil);pointer-events:none}',
      '.c33-num{position:relative;z-index:1;background:var(--tq-noche);color:var(--tq-crema);padding:1px 3px;font-size:.84rem;line-height:1.25;font-variant-numeric:tabular-nums;white-space:nowrap}',
      '.c33-c.c33-cero .c33-num{color:var(--tq-crema-suave);text-decoration:line-through}',
      '.c33-marca{position:absolute;z-index:1;left:2px;top:2px;font-family:"Press Start 2P","Courier New",monospace;font-size:8px;line-height:1;color:var(--tq-comal);background:var(--tq-noche);padding:1px}',
      '.c33-lkp{position:absolute;z-index:1;right:2px;bottom:1px;font-size:.72rem;line-height:1;color:var(--tq-salsa-clara)}',
      '.c33-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}',
      '.c33-pie{font-size:.86rem;color:var(--tq-crema-suave);margin:6px auto 0;max-width:380px}',
      '.c33-lectura{font-size:.95rem;margin:4px auto 0;max-width:380px}',
      '.c33-ley{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:.86rem;color:var(--tq-crema-suave);max-width:380px;margin:4px auto 0}',
      '.c33-ley b{font-family:"Press Start 2P","Courier New",monospace;font-size:8px;color:var(--tq-comal);font-weight:400}'
    ].join('\n');
    document.head.appendChild(st);
  }
  var LETRA = { A: 'escucha de las balizas', S: 'sonar' };
  /* o = { valores, marcas, escala, decimales, seleccionable, sel, alCambiar, etiqueta, pie, punto: [x_nm, y_nm] } */
  function cuadricula(ctx, dentro, o) {
    estilos();
    var esc = o.escala || 20, dec = o.decimales == null ? 1 : o.decimales, valores = o.valores.slice(), marcas = (o.marcas || []).slice(), sel = (o.sel || []).slice();
    var marco = ctx.el('div', 'c33-mapa'), cols = ctx.el('div', 'c33-cols'), filas = ctx.el('div', 'c33-filas'), celdas = ctx.el('div', 'c33-celdas');
    marco.appendChild(ctx.el('span')); 'ABCDE'.split('').forEach(function (l) { cols.appendChild(ctx.el('span', null, l)); }); marco.appendChild(cols);
    [1, 2, 3, 4, 5].forEach(function (n) { filas.appendChild(ctx.el('span', null, String(n))); }); marco.appendChild(filas);
    celdas.setAttribute('role', 'group'); celdas.setAttribute('aria-label', o.etiqueta || 'Mapa de probabilidad de 5 por 5 celdas');
    var foco = 0, nodos = CEL.map(function (c, i) {
      var b = ctx.el(o.seleccionable ? 'button' : 'span', 'c33-c');
      if (o.seleccionable) { b.type = 'button'; b.tabIndex = i === 0 ? 0 : -1; } else b.setAttribute('role', 'img');
      var tinte = ctx.el('span', 'c33-tinte'), nume = ctx.el('span', 'c33-num'), marca = ctx.el('span', 'c33-marca');
      tinte.setAttribute('aria-hidden', 'true'); nume.setAttribute('aria-hidden', 'true'); marca.setAttribute('aria-hidden', 'true');
      b.appendChild(tinte); b.appendChild(nume); b.appendChild(marca);
      if (i === CENTRO) { var k = ctx.el('span', 'c33-lkp', '★'); k.setAttribute('aria-hidden', 'true'); b.appendChild(k); }
      if (o.seleccionable) {
        b.addEventListener('click', function () {
          var j = sel.indexOf(i); if (j >= 0) sel.splice(j, 1); else sel.push(i);
          foco = i; pintar(); if (o.alCambiar) o.alCambiar(sel.slice());
        });
        b.addEventListener('focus', function () { foco = i; nodos.forEach(function (x, m) { x.b.tabIndex = m === i ? 0 : -1; }); });
      }
      celdas.appendChild(b);
      return { b: b, tinte: tinte, num: nume, marca: marca };
    });
    if (o.seleccionable) celdas.addEventListener('keydown', function (e) {
      var m = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 5, ArrowUp: -5 }[e.key], f = foco;
      if (m == null && e.key !== 'Home' && e.key !== 'End') return;
      if (e.key === 'Home') f = 0; else if (e.key === 'End') f = N - 1;
      else if ((m === 1 && f % 5 === 4) || (m === -1 && f % 5 === 0)) return;
      else f = f + m;
      if (f < 0 || f >= N) return;
      e.preventDefault(); nodos[f].b.focus();
    });
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'c33-svg'); svg.setAttribute('viewBox', '0 0 80 80'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    function dibujarSvg() {
      var s = '<circle cx="40" cy="40" r="39.6" fill="none" stroke="var(--tq-comal)" stroke-width="1.5" stroke-dasharray="3 2.5" vector-effect="non-scaling-stroke" opacity=".85"/>';
      if (o.punto) {
        var x = 40 + o.punto[0], y = 40 - o.punto[1];
        s += '<circle cx="' + x + '" cy="' + y + '" r="3.2" fill="none" stroke="var(--tq-noche)" stroke-width="5" vector-effect="non-scaling-stroke"/>' +
          '<circle cx="' + x + '" cy="' + y + '" r="3.2" fill="none" stroke="var(--tq-salsa-clara)" stroke-width="3" vector-effect="non-scaling-stroke"/>';
      }
      svg.innerHTML = s;
    }
    dibujarSvg(); celdas.appendChild(svg); marco.appendChild(celdas);
    var cont = ctx.el('div'); cont.appendChild(marco);
    var ley = ctx.el('div', 'c33-ley'); cont.appendChild(ley);
    if (o.pie) cont.appendChild(ctx.el('p', 'c33-pie', o.pie));
    (dentro || ctx.cuerpo).appendChild(cont);
    function pintar() {
      var usadas = {};
      nodos.forEach(function (n, i) {
        var v = valores[i], m = marcas[i] || '', pres = en(sel, i);
        n.num.textContent = v == null ? '?' : ctx.fmt(v, dec);
        n.tinte.style.opacity = v == null ? 0 : (0.85 * Math.min(1, Math.max(0, v) / esc)).toFixed(3);
        n.b.classList.toggle('c33-cero', v === 0);
        n.marca.textContent = m;
        m.split('').forEach(function (l) { usadas[l] = true; });
        if (o.seleccionable) n.b.setAttribute('aria-pressed', String(pres));
        n.b.setAttribute('aria-label', 'Celda ' + CEL[i].celda + (i === CENTRO ? ', último punto conocido' : '') + ': ' +
          (v == null ? 'sin dato' : ctx.fmt(v, dec) + ' %') + (m ? ', ' + m.split('').map(function (l) { return LETRA[l]; }).join(' y ') : '') +
          (o.seleccionable ? (pres ? ', marcada' : ', sin marcar') : ''));
      });
      ley.innerHTML = '';
      var partes = ['<span>Valores en %. Más azul, más probable.</span>', '<span>★ último punto conocido</span>', '<span>Raya: círculo de 40 millas</span>'];
      Object.keys(usadas).forEach(function (l) { partes.push('<span><b>' + l + '</b> ' + LETRA[l] + '</span>'); });
      if (o.punto) partes.push('<span>Aro: dónde apareció</span>');
      ley.innerHTML = partes.join('');
    }
    pintar();
    return {
      poner: function (v, m) { valores = v.slice(); if (m) marcas = m.slice(); pintar(); },
      sel: function () { return sel.slice(); },
      nodo: cont
    };
  }
  /* Suma de toda la tabla, con un decimal: lo que el alumno ve si suma las 25 celdas mostradas. */
  var suma1 = function (v) { return Math.round(10 * suma(v)) / 10; };

  window.CASO_PAGINA = {
    id: '3.3', version: 'pagina-1.0', titulo: '¿DONDE BUSCAR?', intro: './', minutos: 45,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de un accidente real: el vuelo 447 de Air France cayó al Atlántico el 1 de junio de 2009 y murieron las 228 personas a bordo. Aquí no hay imágenes del accidente ni de las personas: trabajamos con el mapa de la búsqueda.');
        ctx.p('Julio de 2010. El BEA, la oficina francesa que investiga los accidentes aéreos, lleva más de un año sin encontrar el avión en el fondo del mar. Antes de volver a buscar en 2011, pide un análisis: un mapa que diga por dónde conviene empezar. Ese mapa lo armas tú.');
        ctx.expediente([['EL ULTIMO PUNTO', 'La posición de las 02:10 UTC (2.98 N, 30.59 W) y un círculo de 40 millas náuticas a la redonda, unos 74 km.'],
          ['LA BITACORA', 'Cuatro búsquedas: superficie, escucha de las balizas, sonar en 2009 y sonar en 2010. Ninguna encontró el avión en el fondo.'],
          ['EL MAPA DEL ASISTENTE', 'Un mapa actualizado que te entrega el asistente. Todavía no lo abres.', true]]);
        ctx.aviso('<b>Datos reconstruidos.</b> El mapa de este caso rehace en 25 celdas el que publicaron Stone, Keller, Kratzke y Strumpfer, con sus mismas cifras: cuánto peso le dieron a cada idea y qué tan bien busca cada aparato. El tamaño de las celdas y qué celdas cubrió cada búsqueda son una simplificación nuestra. Las fuentes están al final.');
      } },

      /* 2 · la apuesta, antes de ver el mapa */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Un barco de noche sobre el mar con un cable que baja hacia el fondo oscuro.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-noche)"/><rect y="22" width="160" height="38" fill="var(--tq-ventana-noche)"/><rect y="44" width="160" height="16" fill="var(--tq-sombra)" opacity=".7"/>';
        s += '<rect x="50" y="16" width="44" height="6" fill="var(--tq-gris)"/><rect x="50" y="16" width="44" height="1" fill="var(--tq-crema-suave)"/><rect x="60" y="9" width="16" height="7" fill="var(--tq-anil-gris)"/><rect x="83" y="4" width="1" height="12" fill="var(--tq-crema-suave)"/><rect x="83" y="3" width="1" height="1" fill="var(--tq-luz)"/>';
        for (var y = 22; y < 54; y += 2) s += '<rect x="' + Math.round(92 + (y - 22) * 0.6) + '" y="' + y + '" width="1" height="2" fill="var(--tq-crema-suave)" opacity=".6"/>';
        s += '<rect x="108" y="54" width="6" height="2" fill="var(--tq-piedra)"/>';
        [[20, 26], [130, 30], [40, 40], [140, 46]].forEach(function (p) { s += '<rect x="' + p[0] + '" y="' + p[1] + '" width="5" height="1" fill="var(--tq-vidrio)" opacity=".5"/>'; });
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Julio de 2010. Cuatro búsquedas no encontraron el avión en el fondo. Si en 2011 mandas vehículos submarinos, ¿por dónde empiezas?</b>');
        ctx.apuesta(['En el centro, junto al último punto conocido', 'Al norte, donde flotaron las primeras piezas',
          'En el borde del círculo, donde nadie ha revisado', 'Fuera del círculo: adentro ya se buscó todo']);
      } },

      /* 3 · el mapa de partida */
      { id: 'mapa', titulo: 'EL MAPA DE PARTIDA', render: function (ctx, cuerpo) {
        ctx.p('Antes de contar ninguna búsqueda, el equipo de Stone arma un mapa con lo que se sabía en junio de 2009. Cada celda mide 16 por 16 millas náuticas (unos 30 km por lado) y dice qué probabilidad tiene el avión de estar ahí, en %. Las 25 celdas suman 100.');
        ctx.p('El mapa junta tres ideas, cada una con su peso:');
        var ul = ctx.el('ul');
        ['<b>Todo el círculo (35 %).</b> El avión pudo terminar en cualquier punto del círculo de 40 millas.',
          '<b>Cerca del último punto (35 %).</b> Lo más probable es que no se alejara mucho de su última posición.',
          '<b>Las corrientes (30 %).</b> Seguir hacia atrás las corrientes desde las piezas que flotaron apunta al norte y al oeste del último punto.'].forEach(function (t) { var li = ctx.el('li'); li.innerHTML = t; ul.appendChild(li); });
        cuerpo.appendChild(ul);
        var CAPAS = { mezcla: [PARTIDA, 'las tres ideas juntas'], uniforme: [CEL.map(function (c) { return c.uniforme; }), 'solo todo el círculo'],
          normal: [CEL.map(function (c) { return c.normal; }), 'solo cerca del último punto'], deriva: [CEL.map(function (c) { return c.deriva; }), 'solo las corrientes'] };
        if (!ctx.datos.capa) ctx.datos.capa = 'mezcla';
        ctx.h3('QUE VER');
        var mapa;
        var perilla = ctx.opciones({ lista: [['mezcla', 'Las tres juntas'], ['uniforme', 'Todo el círculo'], ['normal', 'Cerca del último punto'], ['deriva', 'Las corrientes']],
          clave: 'capa', clase: 'zonas', etiqueta: 'Qué idea ver en el mapa', alCambiar: function (x) {
            if (!x[0]) { ctx.datos.capa = 'mezcla'; ctx.guardar(); perilla.poner(['mezcla']); }
            mapa.poner(CAPAS[ctx.datos.capa][0]); pie.textContent = 'Ahora ves: ' + CAPAS[ctx.datos.capa][1] + '. Cada vista suma 100.';
          } });
        mapa = cuadricula(ctx, cuerpo, { valores: CAPAS[ctx.datos.capa][0], escala: 50, marcas: marcasDe([[ACUS, 'A']]),
          etiqueta: 'Mapa de partida: probabilidad de cada celda, en %' });
        var pie = ctx.el('p', 'nota', 'Ahora ves: ' + CAPAS[ctx.datos.capa][1] + '. Cada vista suma 100.'); pie.setAttribute('role', 'status'); cuerpo.appendChild(pie);
        ctx.desplegable('¿Qué es una milla náutica?', ['Milla náutica: la unidad de distancia en el mar y en el aire; mide 1,852 metros. 40 millas náuticas son unos 74 km.']);
        ctx.calculadora();
        ctx.reto({ id: 'reto_mapa_centro', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (en %)',
          pregunta: 'Del 10 de junio al 10 de julio de 2009, unos barcos escucharon las balizas a lo largo de la ruta del avión. En este mapa esa escucha cubre las 9 celdas marcadas con A (de B2 a D4). Con las tres ideas juntas, ¿qué probabilidad había de que el avión estuviera en esas 9 celdas?',
          pista: 'Suma las 9 celdas con A: las filas 2, 3 y 4, de la columna B a la D.',
          alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
      } },

      /* 4 · lo que no se encontró: la herramienta, nombrada después del reto 2 */
      { id: 'nada', titulo: 'LO QUE NO SE ENCONTRO', render: function (ctx, cuerpo) {
        ctx.p('La escucha duró 31 días y no oyó ninguna baliza. <b>Marca en el mapa las 9 celdas que cubrió</b> (de B2 a D4): toca cada una o muévete con las flechas y pulsa Enter.');
        var d = ctx.datos, marcadas = d.marcadas || [], lectura = ctx.el('p', 'c33-lectura'); lectura.setAttribute('role', 'status');
        var friccion = ctx.el('div'), cuentas = ctx.el('div'), nom = ctx.el('div'), despues = ctx.el('div');
        friccion.style.display = cuentas.style.display = 'grid'; friccion.style.gap = cuentas.style.gap = '14px';
        var mapa = cuadricula(ctx, cuerpo, { valores: PARTIDA, escala: 20, seleccionable: true, sel: marcadas,
          marcas: CEL.map(function (c, i) { return en(marcadas, i) ? 'A' : ''; }), etiqueta: 'Mapa de partida: marca las celdas que cubrió la escucha',
          alCambiar: function (s) { d.marcadas = s; ctx.guardar(); mapa.poner(d.tachado ? tachar() : PARTIDA, CEL.map(function (c, i) { return en(s, i) ? 'A' : ''; })); revisar(); } });
        cuerpo.appendChild(lectura); cuerpo.appendChild(friccion); cuerpo.appendChild(cuentas);
        function bien() { var s = d.marcadas || []; return s.length === ACUS.length && ACUS.every(function (i) { return en(s, i); }); }
        function tachar() { return PARTIDA.map(function (x, i) { return en(ACUS, i) ? 0 : x; }); }
        function revisar() {
          var s = d.marcadas || [], dentroN = s.filter(function (i) { return en(ACUS, i); }).length;
          lectura.textContent = 'Marcaste ' + s.length + ' de 25 celdas; ' + dentroN + ' de las 9 que cubrió la escucha.' + (s.length > dentroN ? ' Hay alguna de más.' : '');
          if (bien()) { if (!friccion.childNodes.length) pasoTachar(); }
        }
        function pasoTachar() {
          ctx.registrar('marcar', { celdas: ACUS.length });
          var p = ctx.el('p'); p.innerHTML = 'Una idea rápida: si ahí ya buscaron y no hay nada, el avión no está ahí. Prueba a tachar esas celdas.'; friccion.appendChild(p);
          var res = ctx.el('p', 'nota'); res.setAttribute('role', 'status');
          ctx.boton('TACHAR LO BUSCADO', function () {
            d.tachado = true; ctx.guardar(); mapa.poner(tachar()); ctx.registrar('tachar', { hecho: true });
            res.innerHTML = 'Tachadas. Ahora el mapa suma ' + ctx.fmt(suma1(tachar()), 1) + ' %, no 100. Y hay algo más: ¿qué tan seguro era que la escucha lo oyera?';
            pasoBalizas();
          }, 'sec', friccion);
          friccion.appendChild(res);
          if (d.tachado) { mapa.poner(tachar()); res.innerHTML = 'Tachadas: el mapa suma ' + ctx.fmt(suma1(tachar()), 1) + ' %, no 100. Y hay algo más: ¿qué tan seguro era que la escucha lo oyera?'; pasoBalizas(); }
        }
        function pasoBalizas() {
          if (cuentas.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LAS BALIZAS PUEDEN FALLAR'));
          t.appendChild(ctx.el('p', null, 'Cada caja negra lleva una baliza. Stone y su equipo estimaron que cada baliza seguía funcionando después del impacto con probabilidad ' + BAL.sobrevive +
            ' y que, si funcionaba, los barcos la detectaban con probabilidad ' + BAL.detecta + '. Con las dos balizas, su cálculo da ' + PD.acustica +
            ': si el avión estaba en esas celdas, de cada 100 veces la escucha lo habría oído unas ' + Math.round(100 * PD.acustica) + ' y en unas ' + Math.round(100 * (1 - PD.acustica)) + ' no habría oído nada.'));
          t.appendChild(ctx.el('p', null, 'Entonces no oír nada no borra esas celdas: les deja la parte que corresponde a «la escucha falló», ' + ctx.fmt(1 - PD.acustica, 2) + ' de lo que tenían. Las demás celdas no cambian.'));
          cuentas.appendChild(t);
          var notas = ctx.controles('cuenta').map(function (x) { return x.texto; });
          var lib = ctx.libreta(notas, cuentas);
          ctx.calculadora(cuentas);
          var c3 = ctx.campo({ id: 'c3', etiqueta: 'Celda C3: ' + ctx.fmt(PARTIDA[CENTRO], 1) + ' × ' + ctx.fmt(1 - PD.acustica, 2) + ' = ?', renglones: 1, max: 12, dentro: cuentas }); c3.inputMode = 'decimal';
          var tot = ctx.campo({ id: 'total', etiqueta: 'Haz lo mismo con las otras 8 celdas con A y suma las 25: ¿cuánto suma ahora el mapa?', renglones: 1, max: 12, dentro: cuentas }); tot.inputMode = 'decimal';
          var nota = ctx.el('p', 'nota'); nota.setAttribute('role', 'status');
          var quedaC3 = PARTIDA[CENTRO] * (1 - PD.acustica), sumaNueva = suma(tras(PARTIDA, [[ACUS, PD.acustica]], false));
          ctx.boton('ANOTAR EN LA LIBRETA', function () {
            var a = num(d.c3), b = num(d.total), dice = [];
            if (a == null && b == null) { nota.textContent = 'Escribe al menos una de las dos cuentas.'; return; }
            if (a != null) { var ta = 'Lo que queda de C3 después de la escucha: ' + ctx.fmt(a, 3) + '.'; ctx.registrar('cuenta', { que: 'c3', valor: a, texto: ta }); lib.anotar(ta); dice.push(Math.abs(a - quedaC3) <= 0.05 ? 'C3 está bien.' : 'Revisa C3: es la celda por ' + ctx.fmt(1 - PD.acustica, 2) + '.'); }
            if (b != null) { var tb = 'Lo que suma el mapa después de la escucha: ' + ctx.fmt(b, 2) + '.'; ctx.registrar('cuenta', { que: 'total', valor: b, texto: tb }); lib.anotar(tb); dice.push(Math.abs(b - sumaNueva) <= 0.15 ? 'La suma está bien: el mapa ya no suma 100.' : 'Revisa la suma: las 16 celdas sin A no cambian; las 9 con A quedan en ' + ctx.fmt(1 - PD.acustica, 2) + ' de lo que tenían.'); }
            nota.textContent = dice.join(' ');
          }, 'sec', cuentas);
          cuentas.appendChild(nota);
          ctx.reto({ id: 'reto_centro_actualizado', titulo: '★★ RETO 2', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (en %)', dentro: cuentas,
            pregunta: 'El mapa ya no suma 100. Reparte para que vuelva a sumar 100 sin cambiar las proporciones entre las celdas. Después de la escucha sin éxito, ¿qué probabilidad tiene la celda del centro, C3?',
            pista: 'Divide lo que queda de C3 entre lo que suma ahora todo el mapa, y multiplica por 100.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
          cuentas.appendChild(nom); cuentas.appendChild(despues);
          if (ctx.S.retos.reto_centro_actualizado || (ctx.S.datos._luego || {}).reto_centro_actualizado) nombrar();
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Lo que hiciste tiene nombre: una <b>actualización bayesiana</b>. Empiezas con un mapa, la <b>probabilidad previa</b>. Pasa algo: buscaste y no encontraste nada. Multiplicas cada celda por la probabilidad de que eso pasara si el avión estaba ahí (' + ctx.fmt(1 - PD.acustica, 2) + ' en las celdas escuchadas, 1 en las demás) y vuelves a repartir para que todo sume 100, que se llama <b>renormalizar</b>. El mapa nuevo es la <b>probabilidad posterior</b>.',
            'Lo que no encontraste también es evidencia: baja la zona buscada sin borrarla y sube todas las demás. Cuánto la baja depende de qué tan bien busca tu detector. Tachar, como al principio, es suponer que el detector nunca falla.'],
            ['../../labs/level-3/probabilidad-basica.html?concept=conditional-probability', 'Laboratorio: probabilidad condicional'], nom);
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'EL MAPA DESPUES DE LA ESCUCHA'));
          var lista = ctx.el('div'); t.appendChild(lista);
          var nuevo = tras(PARTIDA, [[ACUS, PD.acustica]], true);
          var m2 = cuadricula(ctx, t, { valores: nuevo, escala: 20, marcas: marcasDe([[ACUS, 'A']]), etiqueta: 'Mapa después de la escucha sin éxito, en %' });
          var acc = ctx.el('div', 'acciones');
          ctx.boton('VER ANTES', function () { m2.poner(PARTIDA); ctx.registrar('comparar', { ver: 'antes' }); }, 'sec', acc);
          ctx.boton('VER DESPUES', function () { m2.poner(nuevo); ctx.registrar('comparar', { ver: 'despues' }); }, 'sec', acc);
          t.insertBefore(acc, lista);
          t.appendChild(ctx.el('p', null, 'Mira las celdas sin A: ninguna búsqueda pasó por ahí y todas subieron. Al repartir, lo que perdió el centro se reparte entre todo el mapa, en proporción a lo que cada celda ya tenía.'));
          despues.appendChild(t);
          ctx.listo();
        }
        revisar();
      } },

      /* 5 · el encargo y el mapa del asistente (error plantado) */
      { id: 'asistente', titulo: 'EL MAPA DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Faltan dos búsquedas sin éxito: el sonar de agosto de 2009 (celda C5) y el de abril y mayo de 2010 (' + nombres(S10) + '). Los dos sonares detectan con probabilidad ' + PD.sonar_2010 + '. Son muchas cuentas: se las encargas al asistente, a partir del mapa después de la escucha.');
        ctx.h3('TU ENCARGO');
        ctx.p('Escribe el encargo como se lo pasarías a alguien que no estuvo en la clase.', 'nota');
        var d = ctx.datos, salida = ctx.el('div'), g;
        [['quiero', 'Qué quiero'], ['datos', 'Con qué datos'], ['bien', 'Cómo sabré que está bien'], ['no', 'Qué no debe hacer']].forEach(function (c) {
          ctx.campo({ id: c[0], etiqueta: c[1], renglones: 2, max: 400 });
        });
        ctx.boton('ENVIAR EL ENCARGO', function () {
          var faltan = ['quiero', 'datos', 'bien', 'no'].filter(function (k) { return !(d[k] || '').trim(); });
          if (faltan.length) { g.className = 'guardado mal'; g.textContent = 'Llena las cuatro partes del encargo: un encargo vago devuelve un resultado vago.'; return; }
          var texto = 'Qué quiero: ' + d.quiero.trim() + ' · Con qué datos: ' + d.datos.trim() + ' · Cómo sabré que está bien: ' + d.bien.trim() + ' · Qué no debe hacer: ' + d.no.trim();
          ctx.marcarGuardado(g, ctx.responder('encargo', texto, 'delegar'));
          mostrar();
        });
        g = ctx.guardado(); cuerpo.appendChild(salida);
        var acustica = tras(PARTIDA, [[ACUS, PD.acustica]], true);
        var delAsistente = tras(acustica, [[S09, PD.sonar_2009], [S10, PD.sonar_2010]], false);
        function mostrar() {
          if (salida.childNodes.length) return;
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'MAPA DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          salida.appendChild(pz);
          var caja = ctx.el('div'); caja.style.background = 'var(--tq-panel)'; caja.style.padding = '8px'; caja.style.marginTop = '8px'; pz.appendChild(caja);
          cuadricula(ctx, caja, { valores: delAsistente, escala: 20, marcas: marcasDe([[ACUS, 'A'], [S09.concat(S10), 'S']]),
            etiqueta: 'Mapa del asistente después de los dos sonares, en %' });
          var s = suma1(delAsistente);
          pz.appendChild(ctx.el('p', null, '«Listo. Partí del mapa después de la escucha y multipliqué por ' + ctx.fmt(1 - PD.sonar_2010, 1) + ' las 7 celdas que barrieron los sonares. Las 25 celdas suman ahora ' + ctx.fmt(s, 1) +
            ' %: el ' + ctx.fmt(100 - s, 1) + ' % que falta es la probabilidad de que el avión esté fuera del círculo de 40 millas. Recomiendo buscar fuera del círculo en 2011.»'));
          ctx.p('<b>Puede tener un error.</b> Revísalo antes de usarlo.');
          ctx.h3('TU MESA DE VERIFICACION');
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); cuerpo.appendChild(acc);
          var lib = ctx.libreta(notas);
          function anotar(a, t) { if (notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          var C1 = 2;
          ctx.boton('SUMAR LAS 25 CELDAS', function () { anotar('suma', 'Las 25 celdas del asistente suman ' + ctx.fmt(s, 1) + ' %.'); }, 'sec', acc);
          ctx.boton('REVISAR UNA CELDA DEL SONAR', function () { anotar('celda', 'C1: después de la escucha tenía ' + ctx.fmt(acustica[C1], 1) + ' %; el asistente le dejó ' + ctx.fmt(delAsistente[C1], 1) + ' %, que es ' + ctx.fmt(acustica[C1], 1) + ' × ' + ctx.fmt(1 - PD.sonar_2010, 1) + '.'); }, 'sec', acc);
          ctx.boton('BUSCAR «FUERA» EN EL MAPA', function () { anotar('fuera', 'El mapa de partida pone todo dentro del círculo: ninguna celda dice «fuera», y ninguna búsqueda miró fuera.'); }, 'sec', acc);
          ctx.reto({ id: 'reto_error_no_reparte', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion',
            pregunta: 'Compara el mapa del asistente con lo que hiciste en la escucha. ¿Dónde está su error?',
            opciones: ['No volvió a repartir: lo que quitó no es probabilidad de estar fuera',
              'Multiplicó por 0.1 cuando debía multiplicar por 0.9 las celdas',
              'Usó el 0.77 de las balizas en las celdas que barrió el sonar',
              'No tiene ningún error: hay que buscar fuera del círculo'],
            pista: 'Suma las 25 celdas. ¿Puede una búsqueda sin hallazgos mandar probabilidad a un lugar donde el mapa de partida no tenía nada?',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (ctx.S.respuestas.encargo) mostrar();
      } },

      /* 6 · las dos balizas: de dónde sale el 0.77, el mapa corregido y la verificación */
      { id: 'balizas', titulo: 'LAS DOS BALIZAS', render: function (ctx, cuerpo) {
        ctx.p('Corregido el error, todo el mapa depende de un número: la probabilidad de que la escucha oyera las balizas. ¿De dónde sale el ' + PD.acustica + '?');
        ctx.p('Cada baliza funciona después del impacto con probabilidad ' + BAL.sobrevive + ' y, si funciona, los barcos la oyen con ' + BAL.detecta + '. Una sola baliza se oye con ' + BAL.sobrevive + ' × ' + BAL.detecta + ' = ' + BAL.dependientes + '.');
        ctx.calculadora();
        var zona = ctx.el('div'), verif = ctx.el('div'); verif.style.display = zona.style.display = 'grid'; verif.style.gap = zona.style.gap = '14px';
        ctx.reto({ id: 'reto_dos_balizas', titulo: '★★★ RETO 4', dificultad: 3, tipo: 'numero', etiqueta: 'Tu respuesta (en %)',
          pregunta: 'Supón que las dos balizas fallan cada una por su lado: lo que le pasa a una no cambia lo que le pasa a la otra. ¿Qué probabilidad hay de oír al menos una de las dos?',
          pista: 'Es más fácil contar al revés: ¿qué probabilidad hay de no oír ninguna de las dos?',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(zona); cuerpo.appendChild(verif);
        function mostrar() {
          if (zona.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'EL MISMO GOLPE'));
          t.appendChild(ctx.el('p', null, 'Las dos balizas pudieron sufrir el mismo golpe. Si lo que daña a una daña a la otra, oír al menos una vale lo mismo que oír una sola: ' + BAL.dependientes +
            '. Stone y su equipo no sabían cuál de los dos casos era el bueno y los mezclaron: ' + Math.round(100 * BAL.peso_independientes) + ' % como independientes y ' + Math.round(100 * BAL.peso_dependientes) + ' % como dependientes. De ahí sale el ' + PD.acustica + '. El ' + BAL.detecta + ' de los barcos ya es un tope: a ningún sensor le dieron más de ' + BAL.detecta + '.'));
          zona.appendChild(t);
          zona.appendChild(ctx.el('h3', null, '¿Y SI LAS BALIZAS FALLARON?'));
          var d = ctx.datos; if (!d.pd) d.pd = 'normal';
          var info = ctx.el('p', 'nota'); info.setAttribute('role', 'status');
          var mapa;
          function corregido(pdA) { return tras(PARTIDA, [[ACUS, pdA], [S09, PD.sonar_2009], [S10, PD.sonar_2010]], true); }
          function ver() {
            var v = corregido(d.pd === 'fallaron' ? 0 : PD.acustica);
            mapa.poner(v);
            info.textContent = d.pd === 'fallaron' ? 'Si las balizas no funcionaban, la escucha no podía oír nada: no cuenta como búsqueda. C3 queda en ' + ctx.fmt(v[CENTRO], 1) + ' %.'
              : 'Con la escucha a ' + PD.acustica + ' y los dos sonares, el mapa corregido deja C3 en ' + ctx.fmt(v[CENTRO], 1) + ' %.';
          }
          var perilla = ctx.opciones({ lista: [['normal', 'La escucha oye con ' + PD.acustica], ['fallaron', 'Las balizas fallaron (0)']], clave: 'pd', clase: 'zonas', dentro: zona,
            etiqueta: 'Qué tan bien oía la escucha', alCambiar: function (x) { if (!x[0]) { d.pd = 'normal'; ctx.guardar(); perilla.poner(['normal']); } ctx.registrar('balizas', { pd: d.pd }); ver(); } });
          mapa = cuadricula(ctx, zona, { valores: corregido(PD.acustica), escala: 35, marcas: marcasDe([[ACUS, 'A'], [S09.concat(S10), 'S']]),
            etiqueta: 'Mapa corregido después de las cuatro búsquedas, en %', pie: 'Mapa corregido: escucha y dos sonares, multiplicados y repartidos. Las 25 celdas suman 100.' });
          zona.appendChild(info); ver();
          ctx.verificacion({ texto: 'Escribe qué revisaste para confiar en el mapa corregido y qué encontraste. Busca dos comprobaciones que no salgan de la misma cuenta: que las 25 celdas sumen 100, una celda rehecha a mano, qué pasa si cambias el ' + PD.acustica + '…', dentro: verif });
        }
        if (ctx.S.retos.reto_dos_balizas || (ctx.S.datos._luego || {}).reto_dos_balizas) mostrar();
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA DONDE BUSCAR', render: function (ctx, cuerpo) {
        ctx.p('Enero de 2011. Los vehículos submarinos revisan una zona a la vez y cada semana en el mar cuesta. Firma por dónde empezar. Lo que pasó de verdad viene después.');
        var OPC = ['Empezar por el centro, aunque la escucha ya pasó por ahí',
          'Empezar al norte, en la zona hacia donde apuntan las corrientes',
          'Empezar por las celdas del borde que nadie ha revisado',
          'Buscar primero fuera del círculo de 40 millas náuticas'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Por dónde empiezo' });
        ctx.campo({ id: 'frase', etiqueta: 'Por qué, en una frase, con un número del mapa', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'costo', etiqueta: '¿Cuánto me puedo equivocar y qué cuesta equivocarme?', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige por dónde empezar y escribe tu frase. Nadie firma por ti.'; return; }
          var texto = 'Empiezo por: ' + o + '. Por qué: ' + d.frase.trim().replace(/\.+$/, '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. Cuánto me puedo equivocar y qué cuesta: ' + (d.costo || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', 'Con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('Lo que pasó se abre cuando firmes.', 'nota');
      } },

      /* 8 · la revelación */
      { id: 'revelacion', titulo: 'LO QUE PASO', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        var ang = 19 * Math.PI / 180, r = D.cifras.hallazgo_nm;
        ctx.h3('DONDE ESTABA');
        cuadricula(ctx, cuerpo, { valores: tras(PARTIDA, [[ACUS, PD.acustica], [S09, PD.sonar_2009], [S10, PD.sonar_2010]], true), escala: 35,
          marcas: marcasDe([[ACUS, 'A'], [S09.concat(S10), 'S']]), punto: [r * Math.sin(ang), r * Math.cos(ang)],
          etiqueta: 'Mapa corregido con el lugar del hallazgo: dentro de la celda C3, unas 6.5 millas náuticas al norte del último punto conocido',
          pie: 'El aro marca dónde apareció el avión: unas ' + ctx.fmt(r, 1) + ' millas náuticas al norte del último punto conocido, dentro de C3.' });
        ctx.verificado('AF 447 · VERIFICADO', [
          ['LO QUE SI PASO', 'La cuarta fase de búsqueda empezó a fines de marzo de 2011 y, con el análisis de Metron en la mano, arrancó por el centro del mapa. A principios de abril, después de una semana de búsqueda, tres vehículos submarinos REMUS encontraron el avión a ' + ctx.fmt(D.cifras.profundidad_m) + ' metros de profundidad, a unas ' + ctx.fmt(r, 1) + ' millas náuticas al norte del último punto conocido.'],
          ['LO QUE NO SE OYO', 'Ese lugar estaba en una zona que la escucha de 2009 había cubierto bien. Se recuperó una baliza unida a su registrador y no dio señal: según Stone y su equipo, las balizas se dañaron en el impacto y no funcionaron. Por eso la escucha no oyó nada.'],
          ['EL MAPA', 'El análisis de Metron estimó que las búsquedas hasta 2010 habían revisado con eficacia solo el 58 % del mapa, y el 29 % si las balizas habían fallado. Con las balizas fallando, el lugar del hallazgo caía en una zona de probabilidad alta.'],
          ['EL COSTO', 'Los registradores salieron del agua el 1 y el 2 de mayo de 2011. Stone y su equipo escriben que no haber usado un enfoque bayesiano para planear la búsqueda de 2010 retrasó el hallazgo hasta un año.'],
          ['LO QUE NO SE SABE', 'La fecha exacta del hallazgo: el informe final del BEA dice 2 de abril de 2011; la página del BEA y el artículo, 3 de abril. Cuánto se habría ahorrado en 2010 es una estimación de los autores. El mapa de 25 celdas de este caso es una reconstrucción simplificada, no el mapa de Metron.'],
          ['MITOS', 'Si buscaste ahí y no lo encontraste, no está ahí (estaba en una zona ya escuchada) · Las matemáticas encontraron el avión (lo encontraron barcos y vehículos submarinos; el mapa dijo por dónde empezar) · El mapa era seguro (daba probabilidades que dependían de supuestos, como el ' + PD.acustica + ').']]);
        var m = /^Empiezo por: (.+?)\. Por qué/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Durante más de un año, «ya buscamos ahí» pesó como si la zona estuviera descartada. El mapa dice otra cosa: una búsqueda sin hallazgos baja la probabilidad según qué tan bien busca el detector, y un detector que pudo fallar deja mucho en su lugar.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · laboratorio: cambia los supuestos */
      { id: 'laboratorio', titulo: 'LABORATORIO', render: function (ctx, cuerpo) {
        ctx.p('Tres perillas con los mismos datos reconstruidos: qué tan bien oía la escucha, qué tan bien veían los sonares y con qué mapa empiezas. Mira cuánto cambia el mapa final y dónde quedaría el primer lugar para buscar.');
        var d = ctx.datos; d.esc = d.esc || '0.77'; d.son = d.son || '0.9'; d.ini = d.ini || 'stone';
        var INI = { stone: D.pesos, sin: { uniforme: 0.5, normal: 0.5, deriva: 0 }, centro: { uniforme: 0, normal: 1, deriva: 0 } };
        var frase = ctx.el('p', 'frase'); frase.setAttribute('role', 'status');
        var mapa = null, ultimo = null, temp = null;
        function pintar() {
          var base = mezcla(INI[d.ini]), pa = +d.esc, ps = +d.son;
          var v = tras(base, [[ACUS, pa], [S09, ps], [S10, ps]], true);
          if (!mapa) mapa = cuadricula(ctx, zona, { valores: v, escala: 50, marcas: marcasDe([[ACUS, 'A'], [S09.concat(S10), 'S']]), etiqueta: 'Mapa del laboratorio después de las cuatro búsquedas, en %' });
          else mapa.poner(v);
          var mx = 0; v.forEach(function (x, i) { if (x > v[mx]) mx = i; });
          var t = 'La celda más alta es ' + CEL[mx].celda + ', con ' + ctx.fmt(v[mx], 1) + ' %.';
          if (pa === 1 || ps === 1) t += ' Con detección 1, lo buscado queda en 0: es tachar, como al principio.';
          if (pa === 0) t += ' Con detección 0, la escucha no cambia nada: es como si no se hubiera hecho.';
          if (d.ini === 'sin') t += ' Sin las corrientes, el norte pierde peso desde el principio.';
          frase.textContent = t;
          var clave = [d.esc, d.son, d.ini].join('·');
          if (clave !== ultimo) { ultimo = clave; clearTimeout(temp); temp = setTimeout(function () { ctx.registrar('laboratorio', { escucha: d.esc, sonar: d.son, inicio: d.ini }); }, 10000); }
        }
        var zona = ctx.el('div');
        [['esc', 'Qué tan bien oía la escucha', [['0', '0'], ['0.5', '0.5'], ['0.77', '0.77'], ['1', '1']]],
         ['son', 'Qué tan bien veían los sonares', [['0.5', '0.5'], ['0.9', '0.9'], ['1', '1']]],
         ['ini', 'Con qué mapa empiezas', [['stone', 'Las tres ideas'], ['sin', 'Sin las corrientes'], ['centro', 'Solo el último punto']]]].forEach(function (p) {
          ctx.h3(p[1].normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase());
          var perilla = ctx.opciones({ lista: p[2], clave: p[0], clase: 'zonas unidades', etiqueta: p[1], alCambiar: function (x) { if (!x[0]) { ctx.datos[p[0]] = p[2][0][0]; ctx.guardar(); perilla.poner([p[2][0][0]]); } pintar(); } });
        });
        cuerpo.appendChild(zona); cuerpo.appendChild(frase);
        pintar(); ctx.listo();
      } },

      /* 10 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('A Don Juan se le perdieron las llaves de la camioneta. Antes de buscar, calcula: 40 % en la cocina, 40 % en el mostrador y 20 % en la camioneta. Busca en la cocina, pero con prisa: si las llaves están ahí, las encuentra la mitad de las veces. No aparecen.');
        cuerpo.appendChild(ctx.tabla(['EN LA TAQUERIA', 'EN EL ATLANTICO'], [
          ['La cocina, el mostrador, la camioneta', 'Las 25 celdas del mapa'],
          ['Buscar con prisa: encuentra la mitad de las veces', 'La escucha: oye ' + PD.acustica + ' de las veces'],
          ['No aparecen', 'Ninguna baliza se oyó']], { caja: 'La misma idea en la taquería' }));
        ctx.calculadora();
        ctx.reto({ id: 'reto_taqueria_cocina', titulo: '★ RETO 5', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (en %)',
          pregunta: 'Después de esa búsqueda sin éxito, ¿qué probabilidad tiene la cocina?',
          pista: 'Multiplica la cocina por lo que queda si buscó y no las vio, y vuelve a repartir para que los tres lugares sumen 100.', alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '3.3', pregunta: 'En tu trabajo, <b>¿dónde ya buscaste y no encontraste nada?</b> Un error en un sistema, un cliente que se fue, una causa que descartaste. ¿Qué tan bien buscaste ahí? ¿Lo tachaste o solo debería bajar?',
          etiqueta: 'Mi decisión: qué descarté, qué tan bien lo busqué y cuánto debería bajar',
          frase: '¿Cuánto me puedo equivocar? Lo que buscaste y no encontraste baja esa zona, no la borra: cuánto la baja depende de qué tan bien busca tu detector.' });
        ctx.desplegable('Glosario', ['Mapa de probabilidad: cuadrícula donde cada celda dice qué tan probable es que lo buscado esté ahí; las celdas suman 100 %.',
          'Probabilidad de detección: si lo buscado está en la zona revisada, qué tan probable es encontrarlo.',
          'Probabilidad previa: el mapa antes de la nueva evidencia.',
          'Actualización bayesiana: multiplicar cada celda por qué tan probable era lo que pasó si lo buscado estaba ahí, y volver a repartir.',
          'Renormalizar: dividir todas las celdas entre lo que suman para que vuelvan a sumar 100.',
          'Probabilidad posterior: el mapa después de la evidencia.',
          'Independientes: lo que le pasa a una no cambia lo que le pasa a la otra.',
          'Milla náutica: 1,852 metros.']);
        ctx.desplegable('Fuentes', [
          ['https://arxiv.org/abs/1405.4720', 'Stone, L. D., Keller, C. M., Kratzke, T. M. y Strumpfer, J. P. (2014). Search for the Wreckage of Air France Flight AF 447. Statistical Science 29 (1). El mapa de partida, las probabilidades de detección, las balizas y el retraso de hasta un año.'],
          ['https://bea.aero/fileadmin/uploads/tx_elyextendttnews/metron.search.analysis_01.pdf', 'Stone, Keller, Kratzke y Strumpfer (Metron, 20 ene 2011). Search Analysis for the Location of the AF447 Underwater Wreckage. Informe para el BEA: el 58 % y el 29 %.'],
          ['https://bea.aero/en/investigation-reports/notified-events/detail/accident-to-the-airbus-a330-203-registered-f-gzcp-and-operated-by-air-france-occured-on-06-01-2009-in-the-atlantic-ocean/', 'BEA. Página de la investigación: el hallazgo a 3,900 m, unas 6.5 millas al norte del último punto, y las cinco fases de búsqueda.'],
          ['https://www.faa.gov/sites/faa.gov/files/f-cp090601.en_.pdf', 'BEA (2012). Informe final del accidente del AF 447 (copia de la FAA): la ruta, las fases de búsqueda y los registradores.'],
          ['https://www.whoi.edu/press-room/news-release/whoi-led-team-locates-air-france-wreckage', 'Woods Hole Oceanographic Institution (2011). El equipo de los tres vehículos REMUS.']
        ]);
      } }
    ]
  };
})();
