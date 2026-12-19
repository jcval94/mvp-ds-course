/* Caso 8.6 (id del temario; clase 15, «el costo del error») · «La mantequilla y la bolsa» — intro corta de 3 escenas.
   Solo el gancho: la apuesta, la búsqueda entre series, los años nuevos, el asistente y la revelación viven en caso.html.
   Hechos verificados (ficha del caso en casos/staging/): David J. Leinweber (artículo escrito en 1995, publicado en The
   Journal of Investing, 2007) tomó el cierre anual del S&P 500 de 1983 a 1993 y buscó en un disco de la ONU, con series de
   140 países miembros, la que mejor lo siguiera: la producción de mantequilla de Bangladesh «explicaba» el 75 % de su
   variación (R² de 0.75); con lácteos de EE. UU., 95 %; con la población de ovejas de Bangladesh y EE. UU., 99 %. Llegó a
   la prensa (por ejemplo, CBS MoneyWatch, 2013) y a las aulas. Las barras de la bolsa son el S&P 500 de diciembre de cada
   año (Shiller, vía DataHub). De diciembre de 1999 a diciembre de 2002 el S&P 500 cayó 37 %: «más de un tercio».
   Prueba de spoiler: la intro no dice que la regla falla fuera de sus años, no nombra herramientas (están ocultas) y sus
   fuentes no llevan el título del artículo, que nombra la herramienta. Sin víctimas.
   Dirección de arte: oficina de noche con ventana a la ciudad (cielo tramado, 4 capas con parallax), una sola luz arriba a
   la izquierda con penumbra, un investigador que camina con 6 cuadros, respira y parpadea, marcos de HUD, pantalla VS y
   golpes con anticipación. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /* El S&P 500 de diciembre, 1983 a 1993 (puntos, redondeados): datos.js del caso, columna sp500_dic. */
  var BOLSA = [164, 165, 207, 249, 241, 277, 349, 329, 389, 436, 466];

  function tramado(id, a, b, nivel) {
    var s = '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse">' + R(0, 0, 4, 4, a);
    for (var k = 0; k < 16; k++) if (BAYER[k] / 16 < nivel) s += R(k % 4, Math.floor(k / 4), 1, 1, b);
    return s + '</pattern>';
  }
  function cielo(pre, y0, y1, a, b, x, w) {
    var s = '<defs>', n = 5, h = (y1 - y0) / n; x = x == null ? -80 : x; w = w || 320;
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(x, y0 + Math.round(i * h), w, Math.min(Math.ceil(h) + 1, y1 - y0 - Math.round(i * h)), 'url(#' + pre + i + ')');
    return s;
  }
  /* marco de HUD con bisel (luz arriba a la izquierda), remaches, scanlines y cartucho */
  function marco(x, y, w, h, cartucho) {
    var s = R(x, y, w, h, 'var(--tq-panel)') + R(x, y, w, 1, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-piedra)') +
      R(x, y + h - 1, w, 1, 'var(--tq-sombra)') + R(x + w - 1, y, 1, h, 'var(--tq-sombra)');
    [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].forEach(function (p) { s += R(p[0], p[1], 1, 1, 'var(--tq-oro)'); });
    for (var yy = y + 3; yy < y + h - 2; yy += 2) s += R(x + 2, yy, w - 4, 1, 'var(--tq-tinta)', 'opacity=".5"');
    if (cartucho) s += R(x + 3, y - 4, Math.round(cartucho.length * 3.6) + 6, 5, 'var(--tq-comal)') + T(x + 6, y - 0.6, cartucho, 3.6, 'var(--tq-comal-texto)', 'start');
    return s;
  }
  /* número grande con contorno claro y sombra dura de 1 unidad (texto duplicado y desplazado) */
  function cifra(x, y, t, tam, color, id) {
    return T(x + 1, y + 1, t, tam, 'var(--tq-sombra)', 'middle', 'data-id="' + id + '-s"') + T(x, y, t, tam, color, 'middle', 'data-id="' + id + '"');
  }
  /* golpe: anticipación (sube y se encoge), caída, congelar, aplastar y estirar, polvo, sacudida y rebote */
  function golpe(g, el, fin) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.sfx('golpe');
        g.chispas(cx, cy, { n: 10, color: 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir();
        g.espera(100, function () {
          g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
        });
      });
    });
  }
  /* luz de la lámpara del techo: velo de penumbra con un hueco escalonado que parpadea a pasos */
  function velo(pre, x0, w) {
    var hueco = P.disco(0, 0, 34, 'var(--tq-gris)') + P.disco(0, 0, 26, 'var(--tq-pared)') + P.disco(0, 0, 18, 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="' + x0 + '" y="-20" width="' + w + '" height="130">' +
      R(x0, -20, w, 130, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(x0, -20, w, 130, 'var(--tq-noche)', 'opacity=".55" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }

  /* ---------- el investigador: 16 x 28 unidades, suéter anil, lleva un disco, mira a la derecha, 6 cuadros ---------- */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  function cuadro(k) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 6, 'var(--tq-anil-gris)');                                                   // brazo de atrás
    s += R(6 + p[0], 20, 2, 7, 'var(--tq-traje)') + R(6 + p[0], 27, 3, 1, 'var(--tq-negro)');
    s += R(8 + p[1], 20, 2, 7, 'var(--tq-gris)') + R(8 + p[1], 27, 3, 1, 'var(--tq-negro)');
    s += R(5, 10 + b, 6, 11, 'var(--tq-anil)') + R(5, 10 + b, 1, 11, 'var(--tq-vidrio)', 'opacity=".6"') + R(10, 10 + b, 1, 11, 'var(--tq-anil-gris)');
    s += R(6, 10 + b, 4, 1, 'var(--tq-crema)');                                                             // cuello de la camisa
    s += R(5, 3 + b, 6, 7, 'var(--tq-piel)') + R(5, 2 + b, 6, 2, 'var(--tq-cafe-oscuro)') + R(4, 3 + b, 2, 3, 'var(--tq-cafe-oscuro)');   // cara y pelo
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"') + R(8, 5 + b, 3, 1, 'var(--tq-gris)', 'opacity=".5"');                    // ojo y lentes
    s += R(10 + a, 11 + b, 2, 6, 'var(--tq-anil)') + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');              // brazo de enfrente
    s += '<g data-s="1">' + P.disco(14 + a, 18 + b, 3, 'var(--tq-crema-suave)') + R(13 + a, 17 + b, 2, 2, 'var(--tq-gris)') + R(12 + a, 16 + b, 1, 1, 'var(--tq-blanco)') + '</g>';
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function persona(id, x, y) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    return P.g(id, x, y, sombra + '<g data-id="' + id + '-cuerpo">' + c + '</g>' +
      P.g(id + '-reac', 5, -9, R(0, 0, 6, 7, 'var(--tq-crema)') + T(3, 6, '!', 5, 'var(--tq-salsa)'), 'opacity="0"'));
  }
  function verCuadro(g, id, k) { g.qa('[data-id="' + id + '-cuerpo"] [data-f]').forEach(function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* caminar de x0 a x1: 3 unidades por cuadro, los pies no patinan; al llegar, frena y descansa */
  function caminar(g, id, x0, x1, y, fin) {
    var el = g.q(id), x = x0, dir = x1 > x0 ? 1 : -1;
    if (g.reducir) { g.pos(el, x1, y); verCuadro(g, id, 2); if (fin) fin(); return; }
    var t = g.cada(110, function (n) {
      x += 3 * dir;
      if ((x - x1) * dir >= 0) {
        x = x1; clearInterval(t); g.pos(el, Math.round(x), y); verCuadro(g, id, 5);
        g.espera(140, function () { verCuadro(g, id, 2); reposo(g, id); if (fin) fin(); });
        return;
      }
      g.pos(el, Math.round(x), y); verCuadro(g, id, n % 6); if (n % 3 === 0) g.sfx('paso');
    });
  }
  /* reposo: respira cada ~2 s y parpadea cada 3 a 5 s */
  function reposo(g, id) {
    if (g.reducir) return;
    var cuerpo = g.q(id + '-cuerpo');
    g.cada(2000, function () { g.pos(cuerpo, 0, -1); g.espera(500, function () { g.pos(cuerpo, 0, 0); }); });
    (function parpadear() {
      g.espera(3000 + Math.round(Math.random() * 2000), function () {
        var ojos = g.qa('[data-id="' + id + '-cuerpo"] [data-ojo]');
        ojos.forEach(function (o) { o.setAttribute('opacity', 0); });
        g.espera(120, function () { ojos.forEach(function (o) { o.setAttribute('opacity', 1); }); parpadear(); });
      });
    })();
  }

  /* barras de la bolsa dentro de un marco: x, y del marco; cada barra con su id para crecer */
  function barrasBolsa(pre, x, y, alto) {
    var s = '';
    BOLSA.forEach(function (v, k) {
      var h = Math.max(1, Math.round(v / 500 * alto));
      s += P.g(pre + '-b' + k, x + k * 6, y, R(0, -h, 4, h, 'var(--tq-comal)') + R(0, -h, 4, 1, 'var(--tq-comal-claro)') + R(3, -h + 1, 1, h - 1, 'var(--tq-ladrillo-oscuro)', 'opacity=".5"'), 'opacity="0"');
    });
    return s;
  }

  /* ---------- escena 1: una oficina de noche, el tablero de la bolsa y una computadora ---------- */
  function oficina() {
    var s = P.capa(0.25, cielo('c86-e1-c', -20, 60, 'var(--tq-noche)', 'var(--tq-ventana-noche)') +
      P.estrellas([[104, 4], [118, 10], [131, 3], [142, 12], [150, 6], [110, 16], [124, 19]]) +
      P.g('nube', 0, 0, R(96, 14, 22, 1, 'var(--tq-gris)') + R(130, 20, 18, 1, 'var(--tq-gris)')));
    var ciudad = '';                                                         // la ciudad: siluetas en un solo tono
    [[86, 22], [94, 30], [102, 18], [110, 26], [118, 34], [128, 20], [136, 28], [146, 24], [154, 32], [162, 22]].forEach(function (b, k) {
      ciudad += R(b[0], 58 - b[1], 8, b[1], 'var(--tq-morado)');
      for (var yy = 60 - b[1]; yy < 54; yy += 4) if ((yy + k) % 3) ciudad += R(b[0] + 2 + (k % 2) * 3, yy, 1, 1, 'var(--tq-ventana)', 'opacity=".6"');
    });
    s += P.capa(0.45, ciudad);
    // la pared con la ventana (el hueco deja ver la ciudad), el tablero de la bolsa y la lámpara del techo
    var pared = R(-60, -10, 156, 70, 'var(--tq-pared)') + R(150, -10, 80, 70, 'var(--tq-pared)') + R(96, -10, 54, 18, 'var(--tq-pared)') + R(96, 40, 54, 20, 'var(--tq-pared)');
    for (var y = -6; y < 58; y += 6) pared += R(-60, y, 156, 1, 'var(--tq-gris)', 'opacity=".35"');
    pared += R(95, 7, 56, 1, 'var(--tq-piedra-oscura)') + R(95, 40, 56, 2, 'var(--tq-piedra-oscura)') + R(95, 7, 1, 34, 'var(--tq-piedra-oscura)') + R(150, 7, 1, 34, 'var(--tq-piedra-oscura)') + R(122, 8, 1, 32, 'var(--tq-piedra-oscura)');
    pared += marco(8, 10, 76, 42, 'S&amp;P 500');
    pared += barrasBolsa('c86-e1', 14, 46, 30);
    pared += P.g('anios', 0, 0, T(16, 50, '1983', 3.6, 'var(--tq-crema-suave)', 'middle') + T(76, 50, '1993', 3.6, 'var(--tq-crema-suave)', 'middle'), 'opacity="0"');
    pared += R(30, -10, 1, 6, 'var(--tq-negro)') + R(26, -4, 9, 3, 'var(--tq-oro)') + R(27, -1, 7, 1, 'var(--tq-luz)');
    s += P.capa(0.8, pared + R(-60, 58, 290, 2, 'var(--tq-piedra-oscura)'));
    // el piso, el escritorio con la computadora y el investigador
    var c = R(-60, 60, 290, 40, 'var(--tq-suelo)') + R(-60, 60, 290, 1, 'var(--tq-gris)');
    for (var x = -60; x < 230; x += 12) c += R(x, 61, 1, 30, 'var(--tq-pared)', 'opacity=".4"');
    c += R(98, 56, 48, 3, 'var(--tq-madera-clara)') + R(98, 59, 48, 2, 'var(--tq-madera)') + R(100, 61, 2, 14, 'var(--tq-madera)') + R(142, 61, 2, 14, 'var(--tq-madera)');
    c += R(110, 38, 26, 18, 'var(--tq-crema-suave)') + R(110, 38, 26, 1, 'var(--tq-blanco)') + R(135, 38, 1, 18, 'var(--tq-papel-sombra)');
    c += R(112, 40, 22, 13, 'var(--tq-noche)') + P.g('pantalla', 0, 0, R(113, 41, 20, 11, 'var(--tq-panel)') + T(123, 45, 'ONU', 3.6, 'var(--tq-vidrio)') + T(123, 50, '140 PAISES', 3.6, 'var(--tq-vidrio)'), 'opacity="0"');
    c += P.g('filas', 0, 0, (function () { var r = ''; for (var k = 0; k < 4; k++) r += R(114, 42 + k * 3, 6 + (k * 5) % 12, 1, 'var(--tq-vidrio)', 'opacity=".7"'); return r; })(), 'opacity="0"');
    c += R(118, 56, 10, 1, 'var(--tq-gris)') + R(104, 54, 4, 2, 'var(--tq-crema-suave)');                      // teclado y ranura del disco
    c += persona('inv', -14, 32);
    s += P.capa(1, c + velo('c86-e1-m', -60, 290));
    // primer plano en los bordes: una planta y la orilla de un archivero, en grises azulados
    s += P.capa(1.35, R(-6, 64, 10, 30, 'var(--tq-gris)') + R(-6, 64, 10, 1, 'var(--tq-anil-gris)') + R(-2, 50, 2, 14, 'var(--tq-anil-gris)') + R(-6, 52, 4, 2, 'var(--tq-anil-gris)') + R(0, 46, 4, 2, 'var(--tq-anil-gris)') +
      R(156, 70, 14, 24, 'var(--tq-gris)') + R(156, 70, 14, 1, 'var(--tq-anil-gris)') + R(159, 78, 6, 1, 'var(--tq-anil-gris)'));
    return s;
  }

  /* ---------- escena 2: la bolsa contra la granja de Bangladesh (pantalla VS) ---------- */
  function granja() {
    var s = '';
    // mitad izquierda: el tablero de la bolsa
    var izq = R(-30, -10, 110, 110, 'var(--tq-panel)');
    for (var y = -6; y < 90; y += 4) izq += R(-30, y, 110, 1, 'var(--tq-tinta)', 'opacity=".6"');
    izq += marco(6, 12, 70, 40, 'LA BOLSA') + barrasBolsa('c86-e2', 10, 46, 28);
    s += P.capa(1, izq);
    // mitad derecha: amanecer en el campo, la mantequilla, el queso y la oveja
    var der = cielo('c86-e2-c', -10, 50, 'var(--tq-morado)', 'var(--tq-naranja)', 80, 110) + P.disco(140, 46, 7, 'var(--tq-comal-claro)', 'opacity=".5"') + P.disco(140, 46, 5, 'var(--tq-luz)');
    for (var x = 80; x < 190; x += 4) der += R(x, 44 - Math.round(4 * Math.sin(x / 9)), 4, 10, 'var(--tq-morado-claro)');
    der += R(80, 50, 110, 40, 'var(--tq-cafe)') + R(80, 50, 110, 1, 'var(--tq-madera-clara)');
    for (x = 82; x < 190; x += 6) der += R(x, 54 + (x % 4), 3, 1, 'var(--tq-madera)');
    der += P.g('mante', 0, 0, R(92, 30, 20, 12, 'var(--tq-ventana)') + R(92, 30, 20, 2, 'var(--tq-luz)') + R(110, 32, 2, 10, 'var(--tq-oro)') + R(92, 42, 20, 1, 'var(--tq-cafe-oscuro)', 'opacity=".5"') +
      R(84, 43, 38, 6, 'var(--tq-tinta)', 'opacity=".7"') + T(103, 47.5, 'BANGLADESH', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    der += P.g('queso', 0, 0, P.disco(124, 60, 7, 'var(--tq-oro)') + P.disco(123, 59, 5, 'var(--tq-manila)') + R(121, 57, 2, 2, 'var(--tq-oro)') + R(125, 61, 2, 1, 'var(--tq-oro)') +
      T(124, 72, 'EE. UU.', 3.6, 'var(--tq-crema)'), 'opacity="0"');
    der += P.g('oveja', 0, 0, R(140, 58, 14, 7, 'var(--tq-crema)') + R(141, 57, 12, 1, 'var(--tq-blanco)') + R(153, 56, 4, 5, 'var(--tq-tinta)') + R(155, 57, 1, 1, 'var(--tq-crema)') +
      R(142, 65, 2, 4, 'var(--tq-tinta)') + R(150, 65, 2, 4, 'var(--tq-tinta)') + R(140, 69, 14, 1, 'var(--tq-negro)', 'opacity=".35"'), 'opacity="0"');
    der += P.hot('h-queso', 'Tocar el queso para sumarlo a la cuenta', 114, 50, 20, 22, R(116, 52, 16, 16, 'var(--tq-oro)', 'opacity="0"'));
    der += P.hot('h-oveja', 'Tocar la oveja para sumarla a la cuenta', 136, 52, 24, 20, R(138, 54, 20, 16, 'var(--tq-crema)', 'opacity="0"'));
    der += P.g('fq', 0, 0, P.flecha(124, 44), 'opacity="0" pointer-events="none"') + P.g('fo', 0, 0, P.flecha(148, 46), 'opacity="0" pointer-events="none"');
    s += '<g clip-path="url(#c86-e2-der)"><defs><clipPath id="c86-e2-der"><rect x="80" y="-20" width="120" height="130"/></clipPath></defs>' + der + '</g>';
    // la franja central con el VS
    s += R(78, -10, 4, 110, 'var(--tq-tinta)') + R(78, -10, 1, 110, 'var(--tq-piedra-oscura)');
    s += P.g('vs', 0, 0, R(72, 57, 16, 11, 'var(--tq-salsa)') + R(72, 57, 16, 1, 'var(--tq-salsa-clara)') + R(72, 67, 16, 1, 'var(--tq-ladrillo-oscuro)') +
      T(81, 65.5, 'VS', 5, 'var(--tq-sombra)') + T(80, 64.5, 'VS', 5, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    // el marcador de abajo: cuánto «explica», en una escala fija de 0 a 100
    s += P.g('hud', 0, 0, marco(10, 74, 140, 13, 'EXPLICA') + R(14, 79, 100, 4, 'var(--tq-vacio)') + P.g('fill', 14, 79, R(0, 0, 0, 4, 'var(--tq-comal)'), 'data-w="0"') +
      R(14, 78, 1, 6, 'var(--tq-crema-suave)') + R(113, 78, 1, 6, 'var(--tq-crema-suave)') + cifra(126, 84.5, '0', 6, 'var(--tq-comal-claro)', 'num') + T(148, 84, '/100', 3.6, 'var(--tq-crema)', 'end'),
      'opacity="0" pointer-events="none"');
    return s;
  }
  /* la barra del marcador: escala fija de 0 a 100, se llena hasta n */
  function llenar(g, n, fin) {
    var fill = g.q('fill'), num = g.q('num'), ns = g.q('num-s'), de = +(fill.getAttribute('data-w') || 0);
    fill.setAttribute('data-w', n);
    var poner = function (k) { var w = Math.round(de + (n - de) * k); fill.firstChild.setAttribute('width', w); num.textContent = ns.textContent = String(w); };
    if (g.reducir) { poner(1); if (fin) fin(); return; }
    g.anim(900, poner, g.E.sal, function () { g.sfx('moneda'); if (fin) fin(); });
  }

  var FINAL = C.final({
    codigo: '8.6',
    alt: 'Un expediente cerrado sobre un escritorio, con la etiqueta Caso 8.6, un sello rojo que dice sin resolver y una lupa que lo recorre.',
    lineas: ['El hallazgo llegó a la prensa y a las aulas de negocios.', 'Después, de 1999 a 2002, la bolsa perdió más de un tercio de su valor.',
      '¿Le confiarías tus ahorros a la mantequilla de Bangladesh?']
  });

  window.CASO = {
    id: '8.6',
    transiciones: { 1: 'barrido', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'LA MANTEQUILLA Y LA BOLSA',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    despues: ['Abres el expediente aquí mismo, en esta página.', 'Apuestas antes de probar una sola serie.', 'Firmas tu decisión sobre una regla para invertir antes de saber qué pasó.'],
    fuentes: [
      { t: 'Leinweber, D. J. (2007). The Journal of Investing, 16, 15-22 (escrito en 1995)', u: 'https://doi.org/10.3905/joi.2007.681820',
        n: 'La bolsa de 1983 a 1993, el disco de la ONU con series de 140 países y el 75, 95 y 99 de cada 100.' },
      { t: 'Swedroe, L. (29 de abril de 2013). CBS MoneyWatch', u: 'https://www.cbsnews.com/news/what-butter-production-means-for-your-portfolio',
        n: 'El titular que se muestra en la intro.' },
      { t: 'S&P 500 mensual de Robert Shiller, empaquetado por DataHub', u: 'https://datahub.io/core/s-and-p-500',
        n: 'Las barras de la bolsa (diciembre de cada año) y la caída de diciembre de 1999 a diciembre de 2002.' }
    ],
    escenas: [
      { alt: 'Una oficina de noche. En la pared, un tablero de la bolsa con once barras que crecen de 1983 a 1993; por la ventana se ve una ciudad con estrellas. Un investigador de suéter azul entra caminando con un disco en la mano y lo lleva a una computadora, que se enciende con la leyenda ONU, 140 países.',
        camara: { x: 0, y: 0, w: 160 },
        arte: oficina,
        montar: function (g) {
          var nube = g.q('nube'), esc = g.q('c86-e1-m-esc');
          g.pos(g.q('c86-e1-m-hueco'), 46, 26); esc.setAttribute('transform', 'scale(1.5)');
          parpadeo(g, esc, 1.5);
          if (!g.reducir) g.cada(180, function (n) { g.pos(nube, Math.round((n / 4) % 30) - 15, 0); });
        },
        lineas: [
          { t: 'Este titular es de 2013. La historia empezó en los noventa.', al: function (g) {
            g.portada('1995', 'LA BOLSA', function () { g.archivo('titular-cbs-2013', { lado: 'centro' }); });
          } },
          { t: 'La bolsa de EE. UU., de 1983 a 1993: casi siempre hacia arriba.', al: function (g) {
            g.quitarArchivo();
            g.camara(0, 4, 112, 1600, g.E.sua);
            g.op(g.q('anios'), 1);
            BOLSA.forEach(function (v, k) {
              g.espera(g.reducir ? 0 : 200 + k * 150, function () {
                var b = g.q('c86-e1-b' + k); g.op(b, 1); g.pop(b); g.tono(220 + k * 30, 0.04);
              });
            });
          } },
          { t: 'Un investigador buscó en un disco de la ONU, con cifras de 140 países.', al: function (g) {
            g.camara(24, 12, 128, 1800, g.E.sua);
            caminar(g, 'inv', -14, 88, 32, function () {
              g.qa('[data-id="inv-cuerpo"] [data-s]').forEach(function (x) { x.setAttribute('opacity', 0); });
              g.sfx('pop'); g.op(g.q('pantalla'), 1); g.op(g.q('filas'), 1);
              g.pop(g.q('inv-reac'));
              g.espera(g.reducir ? 0 : 600, function () { g.op(g.q('inv-reac'), 0); });
              if (!g.reducir) g.cada(140, function (n) { g.pos(g.q('filas'), 0, -(n % 3)); });
            });
          } }
        ] },
      { alt: 'La pantalla partida en dos. A la izquierda, el tablero de la bolsa con sus once barras. A la derecha, un campo al amanecer con un bloque de mantequilla que dice Bangladesh. Abajo, un marcador que se llena hasta 75 de 100; al tocar el queso de EE. UU. sube a 95 y al tocar la oveja, a 99.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: granja,
        montar: function (g) {
          var hechos = {};
          BOLSA.forEach(function (v, k) { g.op(g.q('c86-e2-b' + k), 1); });
          g.enTocar(function (id) {
            var que = id === 'h-queso' ? 'queso' : id === 'h-oveja' ? 'oveja' : null;
            if (!que || hechos[que] || !g.q('hud').getAttribute('data-listo') || (que === 'oveja' && !hechos.queso)) return;
            hechos[que] = true;
            g.op(g.q(que === 'queso' ? 'fq' : 'fo'), 0);
            golpe(g, g.q(que));
            llenar(g, que === 'queso' ? 95 : 99, function () { g.sacudir(); });
            if (que === 'queso') { g.decir('Con lácteos de EE. UU., la cuenta sube a 95 de 100. Falta la oveja.'); g.op(g.q('oveja'), 1); g.op(g.q('fo'), 1); }
            else { g.decir('Con lácteos de EE. UU. y ovejas: 99 de cada 100.'); g.listo(); }
          });
        },
        lineas: [
          { t: 'Encontró una cifra que la seguía: la mantequilla de Bangladesh.', al: function (g) {
            golpe(g, g.q('mante'));
            g.espera(g.reducir ? 0 : 400, function () { g.pop(g.q('vs')); g.op(g.q('vs'), 1); });
          } },
          { t: 'Sola, «explicaba» 75 de cada 100 subidas y bajadas de la bolsa.', al: function (g) {
            var hud = g.q('hud'); g.op(hud, 1); g.sfx('pop');
            llenar(g, 75);
          } },
          { t: 'Toca el queso y luego la oveja para sumarlos a la cuenta.', al: function (g) {
            g.op(g.q('queso'), 1); g.op(g.q('fq'), 1); g.sfx('pop');
            g.q('hud').setAttribute('data-listo', '1');
          } }
        ] },
      FINAL
    ]
  };
})();
