/* Caso 3.1 · La cuenta del juicio (Chester, 1999) — se resuelve en la página (docs/casos-pagina/3-1-sally-clark.md).
   Costo del error de la clase 5, formato corto (~25 min). CIFRAS PUBLICADAS (datos.js = casos/data/sally-clark): la del
   estudio que usó el experto, las del juicio y dos cifras de ejemplo de Dawid, avisadas como tales. El informe del
   asistente es una reconstrucción con esas cifras y un error plantado. Las claves de los retos viven solo en la base.
   Regla: la herramienta se nombra en «Las dos explicaciones», después del reto 3. Caso con víctimas
   (docs/GUIA_CASOS.md): aviso de contenido, sin nombres de los bebés ni detalles de las muertes, sin fotos de la familia,
   una sola mención de las víctimas en la revelación y sin opciones con humor. */
(function () {
  'use strict';
  var CI = window.DatosClark.cifras;
  var N1 = CI.sids_familia_sin_factores, NT = CI.sids_todas_las_familias;
  var mill = function (x) { return Math.round(x / 1e5) / 10; };            // a millones, con un decimal
  var ns = 'http://www.w3.org/2000/svg';
  function lienzo(w, h, alt) {
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', alt);
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block';
    return svg;
  }
  var txt = function (x, y, t, anc, c, peso) { return '<text x="' + x + '" y="' + y + '" font-size="11" text-anchor="' + (anc || 'start') + '" fill="' + (c || 'var(--tq-comal-texto)') + '"' + (peso ? ' font-weight="700"' : '') + '>' + t + '</text>'; };

  /* Años de nacimientos (SVG): un cuadro por año, uno marcado. */
  function anios(ctx, n) {
    var por = 13, filas = Math.ceil(n / por), W = 320, H = 46 + filas * 16, s = '<rect width="' + W + '" height="' + H + '" fill="var(--tq-papel)"/>';
    var svg = lienzo(W, H, n + ' cuadros, uno por año de nacimientos en Gran Bretaña; solo el último está marcado.');
    s += txt(160, 16, 'Un cuadro = un año de nacimientos (unos ' + ctx.fmt(CI.nacimientos_al_anio) + ')', 'middle', null, true);
    for (var i = 0; i < n; i++) {
      var x = 18 + (i % por) * 22, y = 28 + Math.floor(i / por) * 16, ult = i === n - 1;
      s += '<rect x="' + x + '" y="' + y + '" width="18" height="12" fill="' + (ult ? 'var(--tq-salsa)' : 'var(--tq-anil-gris)') + '"' + (ult ? '' : ' opacity=".35"') + '/>';
      if (ult) s += '<rect x="' + (x + 6) + '" y="' + (y + 3) + '" width="6" height="6" fill="var(--tq-papel)"/>';
    }
    s += txt(160, H - 6, 'Marcado: el año con una familia así, según la cuenta', 'middle');
    svg.innerHTML = s; return svg;
  }

  /* Barras horizontales en millones con escala fija de 0 a 80 (SVG). filas = [[etiqueta, valor en millones, resaltar]] */
  function millones(ctx, filas, alt) {
    var W = 320, fila = 34, H = 30 + fila * filas.length, x0 = 12, k = 290 / 80, s = '<rect width="' + W + '" height="' + H + '" fill="var(--tq-papel)"/>';
    var svg = lienzo(W, H, alt);
    s += txt(x0, 14, 'Dos muertes súbitas en una familia: 1 en … millones', 'start', null, true);
    filas.forEach(function (f, i) {
      var y = 22 + i * fila, w = Math.max(2, f[1] * k);
      s += txt(x0, y + 10, f[0]);
      s += '<rect x="' + x0 + '" y="' + (y + 14) + '" width="' + (80 * k) + '" height="12" fill="var(--tq-papel-pliegue)"/>';
      s += '<rect x="' + x0 + '" y="' + (y + 14) + '" width="' + w.toFixed(1) + '" height="12" fill="' + (f[2] ? 'var(--tq-salsa)' : 'var(--tq-anil-gris)') + '"/>';
      var dentro = w > 70;
      s += txt(dentro ? x0 + w - 4 : x0 + w + 4, y + 24, ctx.fmt(f[1], 1), dentro ? 'end' : 'start', dentro ? 'var(--tq-papel)' : null, true);
    });
    svg.innerHTML = s; return svg;
  }

  /* Las dos explicaciones lado a lado (SVG): familias con dos muertes en 100 millones, un cuadro por familia. */
  function ladoALado(ctx, a, b, alt) {
    var W = 320, H = 196, s = '<rect width="' + W + '" height="' + H + '" fill="var(--tq-papel)"/>', svg = lienzo(W, H, alt);
    function bloque(x0, n, color, titulo) {
      var t = txt(x0 + 50, 16, titulo, 'middle', null, true) + txt(x0 + 50, 30, ctx.fmt(n, 1) + ' familias', 'middle');
      for (var i = 0; i < 100; i++) {
        var x = x0 + (i % 10) * 10, y = 38 + Math.floor(i / 10) * 10, lleno = Math.min(1, Math.max(0, n - i));
        t += '<rect x="' + x + '" y="' + y + '" width="9" height="9" fill="var(--tq-papel-pliegue)"/>';
        if (lleno > 0) t += '<rect x="' + x + '" y="' + y + '" width="' + (9 * lleno).toFixed(1) + '" height="9" fill="' + color + '"/>';
      }
      return t;
    }
    s += bloque(14, Math.min(100, a), 'var(--tq-anil-gris)', 'NATURALES') + bloque(206, Math.min(100, b), 'var(--tq-salsa)', 'ASESINATOS');
    s += '<text x="160" y="96" font-size="14" text-anchor="middle" fill="var(--tq-comal-texto)" font-weight="700">VS</text>';
    var p = a / (a + b);
    s += '<rect x="14" y="152" width="292" height="14" fill="var(--tq-salsa)"/><rect x="14" y="152" width="' + (292 * p).toFixed(1) + '" height="14" fill="var(--tq-anil-gris)"/>';
    s += txt(14, 182, '0 %') + txt(306, 182, '100 %', 'end') + txt(160, 182, ctx.fmt(100 * p, 0) + ' % naturales', 'middle', null, true);
    svg.innerHTML = s; return svg;
  }

  window.CASO_PAGINA = {
    id: '3.1', version: 'pagina-1.0', titulo: 'LA CUENTA DEL JUICIO', intro: './', minutos: 25,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de un juicio real por la muerte de dos bebés. Trabajamos con las cifras que oyó el jurado, sin nombres de los niños, sin detalles de las muertes y sin fotos de la familia.');
        ctx.p('Noviembre de 1999. El jurado escuchó semanas de evidencia médica, y también un número. Tú vas a revisar ese número antes de que el jurado delibere.');
        ctx.expediente([['LA CIFRA DEL EXPERTO', 'Qué tan rara es, según él, una familia con dos muertes súbitas de bebés.'],
          ['EL ESTUDIO', 'De dónde salió la frecuencia de una muerte súbita con la que hizo la cuenta.'],
          ['EL INFORME DEL ASISTENTE', 'Una revisión de la cifra. Todavía no la abres.', true]]);
        ctx.aviso('<b>Cifras reales.</b> Son las del juicio, según la sentencia de apelación de 2003, y las del estudio que usó el experto. Más adelante usarás dos cifras de ejemplo de un estadístico; se avisa cuando lleguen. Las fuentes están al final del caso.');
      } },

      /* 2 · la apuesta */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx) {
        ctx.p('Eres parte del jurado. Oíste que dos muertes súbitas de bebés en una familia como esta pasan <b>1 vez en 73 millones</b>.');
        ctx.p('<b>¿Qué te dice esa cifra?</b>');
        ctx.apuesta(['Que las dos muertes casi seguro no fueron naturales', 'Que es raro, pero primero quiero ver cómo se calculó',
          'Que importa poco hasta saber qué tan raro es lo otro', 'Nada: un número así no debería pesar en un juicio']);
      } },

      /* 3 · mirar: de dónde salió la cifra */
      { id: 'cuenta', titulo: 'LA CUENTA DEL JUICIO', render: function (ctx, cuerpo) {
        ctx.desplegable('¿Qué es una muerte súbita del lactante?', ['Muerte súbita del lactante: la muerte repentina de un bebé que, aun después de investigarla, no tiene una causa conocida. En inglés se abrevia SIDS.']);
        ctx.p('El experto partió de un estudio grande sobre muertes súbitas de bebés en Inglaterra. En todas las familias del estudio, una de cada <b>' + ctx.fmt(NT) + '</b>. En familias sin ninguno de tres factores de riesgo (la edad de la madre, alguien que fuma en casa, que nadie en casa tenga salario), una de cada <b>' + ctx.fmt(N1) + '</b>. Esta familia no tenía ninguno.');
        cuerpo.appendChild(ctx.tabla(['', 'UNA MUERTE SUBITA', 'DOS EN LA MISMA FAMILIA'], [
          ['Cuenta del experto', '1 en ' + ctx.fmt(N1), '1 en ' + ctx.fmt(N1) + ' × ' + ctx.fmt(N1) + ' ≈ 1 en ' + CI.cifra_del_juicio + ' millones']],
          { caja: 'La cuenta que oyó el jurado' }));
        ctx.p('Para dos muertes, multiplicó la frecuencia de una por sí misma. Así se presentó en la sala.', 'nota');
        ctx.p('Luego la llevó a una escala que todos entendieran: en Gran Bretaña nacen unos <b>' + ctx.fmt(CI.nacimientos_al_anio) + '</b> bebés vivos al año.');
        ctx.calculadora();
        var vis = ctx.el('div'); vis.style.display = 'grid'; vis.style.gap = '12px';
        ctx.reto({ id: 'reto_cada_cuantos_anios', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (años)',
          pregunta: 'Con 1 en ' + CI.cifra_del_juicio + ' millones y ' + ctx.fmt(CI.nacimientos_al_anio) + ' nacimientos al año, ¿cada cuántos años, en promedio, aparecería una familia con dos muertes súbitas?',
          pista: 'Cuántos nacimientos hacen falta, entre los nacimientos de un año.',
          alResponder: function () { ver(); ctx.listo(); }, alSaltar: function () { ver(); ctx.listo(); } });
        cuerpo.appendChild(vis);
        function ver() {
          if (vis.childNodes.length) return;
          vis.appendChild(anios(ctx, Math.round(N1 * N1 / CI.nacimientos_al_anio)));
          vis.appendChild(ctx.el('p', null, 'El experto se lo dijo así al jurado: algo que pasaría más o menos una vez cada cien años. La cuenta está bien hecha. La pregunta es si es la cuenta correcta.'));
        }
        if (ctx.S.retos.reto_cada_cuantos_anios || (ctx.S.datos._luego || {}).reto_cada_cuantos_anios) { ver(); ctx.listo(); }
      } },

      /* 4 · la fricción: la segunda muerte no es una moneda nueva */
      { id: 'segunda', titulo: 'LA SEGUNDA MUERTE', render: function (ctx, cuerpo) {
        ctx.p('Multiplicar así supone que lo que le pasó al primer bebé no dice nada sobre el segundo, como dos volados con monedas distintas. Pero dos hermanos comparten padres, casa y costumbres.');
        ctx.p('En 2001 la Royal Statistical Society lo escribió así: puede haber factores genéticos o del ambiente, todavía desconocidos, que hagan a unas familias más propensas a estas muertes.');
        cuerpo.appendChild(ctx.tabla(['QUIEN', 'QUE ESTIMO'], [
          ['El mismo estudio del experto', 'Para un hijo siguiente, el riesgo va de 1 en ' + CI.segunda_hijo_siguiente_alto + ' a 1 en ' + ctx.fmt(N1) + ', según la familia'],
          ['Ray Hill, con datos de hermanos', 'Después de una primera muerte súbita, un hermano tiene entre ' + CI.factor_hermanos_min + ' y ' + CI.factor_hermanos_max + ' veces más probabilidad que el promedio']],
          { caja: 'Qué tan probable es una segunda muerte súbita' }));
        ctx.aviso('<b>Ojo.</b> El factor de Hill se midió contra el promedio de todas las familias. Aplicarlo a una familia sin factores de riesgo es un supuesto para hacer la cuenta, no un dato del juicio.');
        ctx.calculadora();
        var vis = ctx.el('div'); vis.style.display = 'grid'; vis.style.gap = '12px';
        ctx.reto({ id: 'reto_segunda_muerte', titulo: '★★ RETO 2', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (millones)',
          pregunta: 'Supón que en una familia que ya perdió un bebé así, la segunda muerte súbita es ' + CI.factor_hermanos_min + ' veces más probable que la primera: 1 en ' + ctx.fmt(N1 / CI.factor_hermanos_min, 1) + '. ¿1 en cuántos millones queda la cuenta de las dos?',
          pista: 'La primera sigue siendo 1 en ' + ctx.fmt(N1) + '. Multiplica las dos y pásalo a millones.',
          alResponder: function () { ver(); ctx.listo(); }, alSaltar: function () { ver(); ctx.listo(); } });
        cuerpo.appendChild(vis);
        function ver() {
          if (vis.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, '¿CUANTO MAS PROBABLE ES LA SEGUNDA?'));
          t.appendChild(ctx.el('p', null, 'Mueve el factor y mira cómo cambia la cuenta. La escala va de 0 a 80 millones y no cambia.'));
          var r = ctx.el('input'); r.type = 'range'; r.min = 1; r.max = CI.factor_hermanos_max; r.step = 1; r.value = ctx.datos.factor || CI.factor_hermanos_min; r.style.width = '100%';
          r.setAttribute('aria-label', 'Cuántas veces más probable es la segunda muerte súbita');
          var zona = ctx.el('div'), sal = ctx.el('p', 'frase'); sal.setAttribute('role', 'status');
          function mover() {
            var f = +r.value; ctx.datos.factor = f; ctx.guardar();
            var juicio = mill(N1 * N1), con = mill(N1 * N1 / f), sig = mill(N1 * CI.segunda_hijo_siguiente_alto);
            zona.innerHTML = '';
            zona.appendChild(millones(ctx, [['La cuenta del juicio', juicio, false], ['Con la segunda ' + f + ' veces más probable', con, true],
              ['Hijo siguiente: 1 en ' + CI.segunda_hijo_siguiente_alto + ' (el estudio)', sig, false]],
              'Barras en millones: la cuenta del juicio, ' + ctx.fmt(juicio, 1) + '; con la segunda ' + f + ' veces más probable, ' + ctx.fmt(con, 1) + '; con el riesgo más alto del estudio para un hijo siguiente, ' + ctx.fmt(sig, 1) + '.'));
            sal.textContent = 'Con la segunda ' + f + ' veces más probable: 1 en ' + ctx.fmt(con, 1) + ' millones.';
          }
          r.addEventListener('input', mover);
          r.addEventListener('change', function () { ctx.registrar('factor', { valor: +r.value }); });
          t.appendChild(r); t.appendChild(zona); t.appendChild(sal);
          vis.appendChild(t); mover();
          vis.appendChild(ctx.el('p', null, 'La cifra baja mucho, y casi nadie lo notó en la sala: el error favorecía a la acusación. Pero aun corregida se ve aplastante, 1 en unos cuantos millones. ¿Basta eso para decir «culpable»?'));
        }
        if (ctx.S.retos.reto_segunda_muerte || (ctx.S.datos._luego || {}).reto_segunda_muerte) { ver(); ctx.listo(); }
      } },

      /* 5 · la herramienta: comparar las dos explicaciones; se nombra después del reto 3 */
      { id: 'explicaciones', titulo: 'LAS DOS EXPLICACIONES', render: function (ctx, cuerpo) {
        ctx.p('Fíjate qué mide la cifra: qué tan raro sería ver dos muertes así <b>si las dos fueron naturales</b>. En la sala había otra explicación: que la madre las causara. Dos asesinatos de bebés en una familia también son rarísimos. Y aun así, una de las dos cosas pasó.');
        ctx.aviso('<b>Cifras de ejemplo.</b> Para explicar el razonamiento, el estadístico Philip Dawid propuso estas dos cifras en un escrito para la apelación, y avisó que no son evidencia del caso: dos muertes súbitas en una familia, 1 en ' + ctx.fmt(mill(CI.ilustrativa_dos_muertes_subitas), 0) + ' millones; dos asesinatos de bebés en una familia, 1 en ' + ctx.fmt(mill(CI.ilustrativa_dos_asesinatos), 0) + ' millones.');
        cuerpo.appendChild(ctx.tabla(['EXPLICACION', 'QUE TAN RARA (EJEMPLO)'], [
          ['Dos muertes súbitas naturales', '1 en ' + ctx.fmt(mill(CI.ilustrativa_dos_muertes_subitas), 0) + ' millones de familias'],
          ['Dos asesinatos', '1 en ' + ctx.fmt(mill(CI.ilustrativa_dos_asesinatos), 0) + ' millones de familias']], { caja: 'Las dos explicaciones, lado a lado' }));
        ctx.calculadora();
        var nom = ctx.el('div'); nom.style.display = 'grid'; nom.style.gap = '14px';
        ctx.reto({ id: 'reto_dos_explicaciones', titulo: '★★★ RETO 3', dificultad: 3, tipo: 'numero', etiqueta: 'Tu respuesta (%)',
          pregunta: 'Imagina ' + ctx.fmt(mill(CI.ilustrativa_dos_asesinatos), 0) + ' millones de familias con dos bebés. Con estas cifras de ejemplo, de las familias que pierden a sus dos bebés por una de estas dos causas, ¿qué porcentaje los perdió por causas naturales?',
          pista: 'Cuenta cuántas familias habría de cada tipo en esos ' + ctx.fmt(mill(CI.ilustrativa_dos_asesinatos), 0) + ' millones. Luego compara una con el total de las dos.',
          alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { nombrar(); ctx.listo(); } });
        cuerpo.appendChild(nom);
        function nombrar() {
          if (nom.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LAS DOS EXPLICACIONES, LADO A LADO'));
          t.appendChild(ctx.el('p', null, 'Cambia qué tan rara es cada explicación y mira cuántas familias habría de cada tipo en 100 millones. Prueba también con la cifra del juicio, 1 en ' + CI.cifra_del_juicio + ' millones.'));
          var b = ctx.datos.balanza || { nat: mill(CI.ilustrativa_dos_muertes_subitas), ase: mill(CI.ilustrativa_dos_asesinatos) };
          function deslizador(et, v) {
            var l = ctx.el('label', 'campo'); var e = ctx.el('span'); l.appendChild(e);
            var r = ctx.el('input'); r.type = 'range'; r.min = 1; r.max = 80; r.step = 1; r.value = v; r.style.width = '100%'; r.setAttribute('aria-label', et);
            l.appendChild(r); t.appendChild(l); return [r, e];
          }
          var dn = deslizador('Dos muertes súbitas: 1 en cuántos millones', b.nat), da = deslizador('Dos asesinatos: 1 en cuántos millones', b.ase);
          var zona = ctx.el('div'), sal = ctx.el('p', 'frase'); sal.setAttribute('role', 'status');
          function mover() {
            var x = +dn[0].value, y = +da[0].value, a = 100 / x, c = 100 / y, p = 100 * a / (a + c);
            dn[1].textContent = 'Dos muertes súbitas: 1 en ' + x + ' millones'; da[1].textContent = 'Dos asesinatos: 1 en ' + y + ' millones';
            ctx.datos.balanza = { nat: x, ase: y }; ctx.guardar();
            zona.innerHTML = '';
            zona.appendChild(ladoALado(ctx, a, c, 'En 100 millones de familias: ' + ctx.fmt(a, 1) + ' con dos muertes súbitas contra ' + ctx.fmt(c, 1) + ' con dos asesinatos; ' + ctx.fmt(p, 0) + ' % de las familias con dos muertes las perdieron por causas naturales.'));
            sal.textContent = 'De cada 100 familias con dos muertes, unas ' + ctx.fmt(p, 0) + ' serían por causas naturales.';
          }
          [dn[0], da[0]].forEach(function (r) {
            r.addEventListener('input', mover);
            r.addEventListener('change', function () { ctx.registrar('balanza', { nat: +dn[0].value, ase: +da[0].value }); });
          });
          t.appendChild(zona); t.appendChild(sal);
          nom.appendChild(t); mover();
          ctx.nombre(['Multiplicar las frecuencias de dos sucesos para saber qué tan raro es que pasen los dos es calcular su <b>probabilidad conjunta</b>, y solo vale si uno no cambia al otro: eso se llama <b>independencia</b>. Si la primera muerte hace más probable la segunda, lo que cuenta es la <b>probabilidad condicional</b>: la de la segunda, dado que ya hubo una.',
            'Una evidencia rara no dice sola cuál explicación es la buena: se pregunta qué tan probable es esa evidencia con cada explicación y se comparan. Ese cociente es la <b>razón de verosimilitud</b>. Leer «qué tan raro es esto si es inocente» como «qué tan probable es que sea inocente» es la <b>falacia del fiscal</b>.'],
            ['../../labs/level-3/probabilidad-basica.html', 'Laboratorio: probabilidad básica'], nom);
          nom.appendChild(ctx.el('p', 'nota', 'La comparación no termina con las frecuencias: la evidencia médica de cada caso pesa a favor de una explicación o de la otra. Pero sin la otra explicación, ningún número dice qué tan probable es la culpa.'));
        }
        if (ctx.S.retos.reto_dos_explicaciones || (ctx.S.datos._luego || {}).reto_dos_explicaciones) { nombrar(); ctx.listo(); }
      } },

      /* 6 · delegar y verificar: el informe del asistente (error plantado) */
      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Le vas a pedir a un asistente de IA que revise la cifra antes de que llegue al jurado. Primero escribe tu encargo.');
        ctx.campo({ id: 'encargo', etiqueta: 'Tu encargo: qué quieres, con qué cifras, cómo sabrás que está bien y qué no debe hacer', renglones: 4, max: 800, inicial: ctx.S.respuestas.encargo || '' });
        var g = ctx.guardado(), zona = ctx.el('div'); zona.style.display = 'grid'; zona.style.gap = '14px';
        ctx.boton('ENVIAR EL ENCARGO', function () {
          var texto = (ctx.datos.encargo || '').trim();
          if (texto.length < 30) { g.className = 'guardado mal'; g.textContent = 'Tu encargo es muy corto: di qué quieres, con qué cifras, cómo sabrás que está bien y qué no debe hacer.'; return; }
          var ok = ctx.responder('encargo', texto, 'delegar');
          ctx.marcarGuardado(g, ok); informe();
        });
        cuerpo.appendChild(zona);
        function informe() {
          if (zona.childNodes.length) return;
          var f = CI.factor_hermanos_max, seg = Math.round(N1 / f * 10) / 10, dos = N1 * seg;
          zona.appendChild(ctx.el('p', null, 'Esto entregó. <b>Puede tener un error.</b> Revisa antes de usarlo.'));
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, '«Revisé la cifra del juicio. Como la segunda muerte súbita es más probable que la primera, usé el factor más alto publicado, ' + f + ', para darle a la defensa su mejor caso. La segunda queda en 1 en ' + ctx.fmt(seg, 1) + ' (' + ctx.fmt(N1) + ' ÷ ' + f + ') y las dos juntas en 1 en ' + ctx.fmt(mill(dos), 1) + ' millones (' + ctx.fmt(N1) + ' × ' + ctx.fmt(seg, 1) + ').»'));
          pz.appendChild(ctx.el('p', null, '«Conclusión: la probabilidad de que las dos muertes hayan sido naturales es de 1 en ' + ctx.fmt(mill(dos), 1) + ' millones. Aun con la corrección, la explicación natural queda descartada más allá de toda duda razonable.»'));
          zona.appendChild(pz);
          zona.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); zona.appendChild(acc);
          var lib = ctx.libreta(notas, zona);
          function anotar(a, t) { if (notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('REHACER LA MULTIPLICACION', function () { anotar('cuenta', ctx.fmt(N1) + ' × ' + ctx.fmt(seg, 1) + ' = ' + ctx.fmt(Math.round(dos)) + ': la multiplicación está bien.'); }, 'sec', acc);
          ctx.boton('REVISAR DE DONDE SALE EL ' + ctx.fmt(seg, 1), function () { anotar('factor', ctx.fmt(N1) + ' ÷ ' + f + ' = ' + ctx.fmt(seg, 1) + ': usa la frecuencia de familias como esta y el factor más alto de Hill.'); }, 'sec', acc);
          ctx.boton('BUSCAR LA OTRA EXPLICACION', function () { anotar('otra', 'El informe nunca dice qué tan raros son dos asesinatos de bebés en una familia: solo mira una explicación.'); }, 'sec', acc);
          var vz = ctx.el('div');
          ctx.reto({ id: 'reto_error_informe', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: zona,
            pregunta: 'Compara el informe con lo que ya sabes. ¿Dónde está el error del asistente?',
            opciones: ['Lee qué tan rara es la evidencia como si fuera la probabilidad de que sea inocente',
              'Se equivoca en la cuenta: 8,543 por 388.3 no da 1 en 3.3 millones',
              'Usa la frecuencia de todas las familias en lugar de la de familias como esta',
              'No tiene ningún error'],
            pista: 'La cuenta está bien. Lee la conclusión: ¿qué pregunta responde el número y qué pregunta dice que responde?',
            alResponder: function () { verificar(); ctx.listo(); }, alSaltar: function () { verificar(); ctx.listo(); } });
          zona.appendChild(vz);
          function verificar() {
            if (vz.childNodes.length) return;
            ctx.verificacion({ texto: 'Escribe qué revisaste del informe antes de usarlo y qué encontraste. Busca dos comprobaciones que no salgan de la misma cuenta.', dentro: vz });
          }
          if (ctx.S.retos.reto_error_informe || (ctx.S.datos._luego || {}).reto_error_informe) { verificar(); ctx.listo(); }
        }
        if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); informe(); }
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('Es noviembre de 1999 y el tribunal te consulta como estadístico antes de que el jurado delibere. Lo que pasó después viene en la revelación.');
        var OPC = ['Presentar el 1 en 73 millones tal como lo calculó el experto', 'Presentar una cifra corregida por la segunda muerte, sin compararla',
          'Presentar las dos explicaciones lado a lado, con su incertidumbre', 'Pedir que no llegue al jurado ninguna cifra de este tipo'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'jurado', etiqueta: 'Lo que le dirías al jurado sobre la cifra, en una o dos frases', renglones: 3, max: 500 });
        ctx.campo({ id: 'quien', etiqueta: 'Si la cifra que llega al jurado está mal, ¿quién paga el error?', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.jurado || '').trim() || !(d.quien || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige qué recomiendas, escribe qué le dirías al jurado y quién paga si la cifra está mal. Nadie firma por ti.'; return; }
          var texto = 'Recomiendo: ' + o + '. Al jurado le diría: ' + d.jurado.trim().replace(/\.+$/, '') + '. Si la cifra está mal, lo paga: ' + d.quien.trim().replace(/\.+$/, '') +
            '. Certeza: ' + (d.certeza || 'Media') + '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', 'Con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      /* 8 · la revelación */
      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('LO QUE PASO DESPUES');
        cuerpo.appendChild(ctx.tabla(['FECHA', 'QUE PASO'], [
          ['9 nov 1999', 'El jurado del tribunal de Chester la declara culpable, ' + CI.votos_culpable + ' votos contra ' + CI.votos_no + '.'],
          ['2 oct 2000', 'Una primera apelación es rechazada.'],
          ['23 oct 2001', 'La Royal Statistical Society declara que la cifra de 1 en 73 millones «no tiene base estadística».'],
          ['ene 2003', 'La Corte de Apelación anula las condenas. Publica sus razones el 11 de abril.'],
          ['mar 2007', 'Muere a los ' + CI.edad_al_morir + ' años.']], { caja: 'Lo que pasó después, de 1999 a 2007' }));
        ctx.verificado('SALLY CLARK · VERIFICADO', [
          ['LO QUE SI PASO', 'Sally Clark fue condenada por la muerte de sus dos hijos, de ' + CI.edad_primer_bebe + ' y de ' + CI.edad_segundo_bebe + ' semanas, y pasó unos ' + CI.anios_en_prision + ' años en prisión. En enero de 2003 la Corte de Apelación anuló las condenas. La razón principal fue médica: análisis microbiológicos del segundo bebé, que hallaron una bacteria (estafilococo dorado), no se dieron a conocer en el juicio.'],
          ['LO QUE DIJO LA CORTE DE LA CIFRA', 'Que la estadística nunca debió llegar al jurado como llegó, y que con toda probabilidad habría sido, por sí sola, otra razón para anular la condena.'],
          ['LO QUE DIJO LA ESTADISTICA', 'La Royal Statistical Society explicó en 2001 que elevar al cuadrado la frecuencia solo valdría si estas muertes ocurrieran de forma independiente dentro de las familias, que la cifra se leyó como la probabilidad de que las muertes fueran accidentales (la falacia del fiscal) y que el jurado debía comparar dos explicaciones. En 2002 pidió que la evidencia estadística la presentaran estadísticos calificados.'],
          ['DESPUES', 'El consejo médico británico (GMC) retiró del registro al médico experto, Roy Meadow; una apelación revocó esa decisión. Sally Clark murió de forma repentina en marzo de 2007, a los ' + CI.edad_al_morir + ' años.'],
          ['LO QUE NO SE SABE', 'Cuánto más probable es una segunda muerte súbita en una familia como esta: las estimaciones van de unas pocas veces a más de veinte. Las cifras de 5 y 15 millones de Dawid son de ejemplo. Una comparación completa también pesa la evidencia médica de cada caso.'],
          ['MITOS', 'La estadística sola la condenó y sola la liberó (la apelación se ganó sobre todo por la evidencia médica que no se reveló) · El experto inventó el 1 en ' + ctx.fmt(N1) + ' (salió de un estudio publicado; el error fue elevarlo al cuadrado y presentarlo así) · 1 en 73 millones era la probabilidad de que fuera inocente (eso es la falacia del fiscal).']]);
        var m = /^Recomiendo: (.+?)\. Al jurado/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu decisión: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'La cuenta tenía dos errores que empujaban hacia el mismo lado: trató como independientes dos muertes que no lo eran y no la comparó con la otra explicación. Quien hizo la cuenta no pagó el error. Lo pagó ella.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['EN LA TAQUERIA', 'EN EL JUICIO'], [
          ['Faltó dinero en la caja dos noches seguidas, en el turno de la misma cajera', 'Dos bebés de la misma familia murieron de repente'],
          ['«Falta 1 noche de cada 20; dos seguidas, 1 de cada 400: fue ella»', '«1 en ' + ctx.fmt(N1) + '; dos, 1 en 73 millones: fue ella»'],
          ['Las dos noches usaron la misma terminal, que ya fallaba: no son independientes', 'Los hermanos comparten padres y casa: la segunda no es independiente'],
          ['¿Qué tan raro sería que ella robara dos noches? Se compara', '¿Qué tan raros son dos asesinatos? Se compara'],
          ['Si se equivocan, lo paga la cajera con su trabajo', 'Si se equivocaron, lo pagó la madre con su libertad']], { caja: 'La misma idea en la taquería' }));
        ctx.cierre({ codigo: '3.1', pregunta: 'En tu trabajo, <b>¿quién paga el error</b> si un número tuyo está mal? Piensa en una cifra que multiplique cosas que no son independientes o que mire una sola explicación.',
          etiqueta: 'Mi decisión: qué número revisaría antes de usarlo y quién paga si me equivoco',
          frase: '¿Quién paga el error? Antes de multiplicar, pregunta si los sucesos son independientes; antes de concluir, compara con la otra explicación.',
          siguiente: ['../4-1/', 'Las dos salas'] });
        ctx.desplegable('Glosario', ['Muerte súbita del lactante: la muerte repentina de un bebé que, aun después de investigarla, no tiene una causa conocida.',
          'Probabilidad conjunta: la probabilidad de que pasen dos cosas a la vez.',
          'Independencia: dos sucesos son independientes si saber que pasó uno no cambia la probabilidad del otro. Solo entonces la probabilidad conjunta es el producto.',
          'Probabilidad condicional: la probabilidad de un suceso sabiendo que ya pasó otro.',
          'Razón de verosimilitud: qué tan probable es la evidencia con una explicación, dividido entre qué tan probable es con la otra.',
          'Falacia del fiscal: confundir qué tan rara es la evidencia si alguien es inocente con qué tan probable es que sea inocente.']);
        ctx.desplegable('Fuentes', [
          ['https://rss.org.uk/RSS/media/File-library/Membership/Sections/2020/Sally-Clark-RSS-statement-2001.pdf', 'Royal Statistical Society (23 oct 2001). Declaración sobre el caso: la cifra «no tiene base estadística», la falacia del fiscal y las dos explicaciones.'],
          ['https://www.rss.org.uk/RSS/media/File-library/Membership/Sections/2020/Sally-Clark-RSS-letter-2002.pdf', 'Royal Statistical Society (23 ene 2002). Carta al Lord Canciller sobre la evidencia estadística en los tribunales.'],
          ['https://www.marcellodibello.com/mathtrial/resources/SallyClarkSecondAppeal2003.pdf', 'R v Clark [2003] EWCA Crim 1020: el veredicto, la cifra del juicio, las razones de la apelación y lo que dijo la corte de la estadística.'],
          ['https://sta240-f25.github.io/readings/dawid-clark-statement.pdf', 'Dawid, A. P. Escrito para la apelación: el 1 en 8,543, su incertidumbre, el riesgo de un hijo siguiente y las cifras de ejemplo.'],
          ['https://plus.maths.org/comment/2808', 'Joyce, H. (2002). Beyond reasonable doubt. Plus Magazine: el 1 en 1,303 y las estimaciones de Ray Hill.'],
          ['https://pmc.ncbi.nlm.nih.gov/articles/PMC1832002', 'Dyer, C. (2007). Falsely convicted Sally Clark dies suddenly. BMJ 334: 602-603.'],
          ['https://www.stat.berkeley.edu/users/aldous/157/Papers/SIDS.pdf', 'Sesardic, N. (2007). Sudden infant death or murder? British Journal for the Philosophy of Science 58: 299-329 (una lectura crítica de las cifras de Hill).']
        ]);
      } }
    ]
  };
})();
