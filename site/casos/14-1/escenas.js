/* Caso 14.1 · «Del 1 al 10» (condado de Broward, Florida, 2013–2016) — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. El caso se resuelve completo en la página (caso.html): los datos del repositorio de
   ProPublica no traen licencia, así que el caso no tiene cuaderno y trabaja con conteos publicados y agregados.
   Hechos verificados (casos/staging/compas-broward-2016.json): en Broward, el puntaje ayudaba a decidir quién salía
   bajo fianza antes del juicio; puntajes del 1 al 10 (1 a 4 bajo, 5 a 10 medio o alto) de un cuestionario de 137
   preguntas; ProPublica publicó «Machine Bias» el 23 de mayo de 2016 con los puntajes de más de 7,000 personas detenidas
   en 2013 y 2014 y dos años de seguimiento; concluyó que señalaba por error a las personas negras casi al doble que a las
   blancas; la empresa (Northpointe) respondió en julio de 2016 que el puntaje era igual de preciso para los dos grupos.
   Prueba de spoiler: la intro no dice que las dos conclusiones salen de la misma tabla ni por qué, no nombra la
   herramienta (herramientasOcultas) y del artículo solo muestra el titular, con el subtítulo tapado.
   Caso con personas afectadas reales (personas acusadas): aviso en la ficha, nadie con nombre ni cara reconocible,
   sin humor, sin monedas.
   Dirección de arte: cielo tramado, 4 o 5 capas con parallax, faroles con cono escalonado y parpadeo, una lámpara con
   penumbra por escena interior, personas de 6 cuadros con sombra, reposo y parpadeo, marcadores en marcos de HUD con
   cartucho, golpes con anticipación y una pantalla VS. Sin verde: los árboles en grises azulados. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* tramado ordenado 4 x 4 entre dos tonos: un <pattern> por nivel, un nodo por franja */
  function tramado(id, a, b, nivel) {
    var s = '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse">' + R(0, 0, 4, 4, a);
    for (var k = 0; k < 16; k++) if (BAYER[k] / 16 < nivel) s += R(k % 4, Math.floor(k / 4), 1, 1, b);
    return s + '</pattern>';
  }
  function cielo(pre, y0, y1, a, b) {
    var s = '<defs>', n = 5, h = (y1 - y0) / n;
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(-80, y0 + Math.round(i * h), 320, Math.min(Math.ceil(h) + 1, y1 - y0 - Math.round(i * h)), 'url(#' + pre + i + ')');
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
        g.sacudir(); g.destello('var(--tq-blanco)', 0.3);
        g.espera(100, function () {
          g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
        });
      });
    });
  }
  /* cono de luz de un farol: franjas escalonadas que se abren hacia el piso */
  function cono(id, x, y, pasos, piso) {
    var s = '';
    for (var k = 0; k < pasos; k++) s += R(x - 2 * k, y + 5 * k, 6 + 4 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.2 - 0.02 * k).toFixed(3) + '"');
    return P.g(id, 0, 0, s + R(x - 2 * pasos - 4, piso, 14 + 4 * pasos, 2, 'var(--tq-luz)', 'opacity=".2"'), 'pointer-events="none"');
  }
  function farol(x, y0, alto) {
    return R(x, y0, 2, alto, 'var(--tq-negro)') + R(x - 3, y0 - 2, 8, 3, 'var(--tq-negro)') + R(x - 2, y0 + 1, 6, 2, 'var(--tq-luz)');
  }
  function parpadeoCono(g, el) {
    if (g.reducir) return;
    g.cada(110, function () { if (Math.random() < 0.86) return; g.op(el, 0.7); g.espera(110, function () { g.op(el, 1); }); });
  }
  /* luz interior con penumbra: velo azulado con un hueco escalonado sobre la lámpara */
  function velo(pre, r) {
    r = r || 34;
    var hueco = P.disco(0, 0, r, 'var(--tq-gris)') + P.disco(0, 0, Math.round(r * 0.74), 'var(--tq-pared)') + P.disco(0, 0, Math.round(r * 0.5), 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".6" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function luz(g, pre, x, y, escala) {
    var hueco = g.q(pre + '-hueco'), esc = g.q(pre + '-esc');
    g.pos(hueco, x, y); esc.setAttribute('transform', 'scale(' + escala + ')');
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (escala * niv[n % niv.length]).toFixed(3) + ')'); });
  }
  /* cielo tramado dentro de una ventana: tres franjas entre dos tonos */
  function ventana(pre, x, y, w, h, a, b) {
    var s = '<defs>', n = 3, k = Math.ceil(h / n);
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(x, y + i * k, w, Math.min(k, h - i * k), 'url(#' + pre + i + ')');
    return s;
  }
  function miles(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------- una persona de 16 x 28 unidades, mira a la derecha, 6 cuadros de caminar ----------
     o = { saco, claro, oscuro, pelo, carga: 'carpeta' | 'hojas' } */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  function cuadro(k, o) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 7, o.oscuro, 'opacity=".9"');
    s += R(6 + p[0], 21, 2, 6, 'var(--tq-traje)') + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 21, 2, 6, 'var(--tq-traje)') + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(4, 10 + b, 8, 12, o.saco) + R(4, 10 + b, 1, 12, o.claro) + R(11, 10 + b, 1, 12, o.oscuro) + R(7, 10 + b, 1, 12, o.oscuro, 'opacity=".5"');
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, o.pelo) + R(4, 3 + b, 2, 5, o.pelo);
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, o.saco) + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');
    if (o.carga === 'carpeta') s += '<g data-s="1">' + R(11 + a, 13 + b, 6, 5, 'var(--tq-manila)') + R(11 + a, 13 + b, 6, 1, 'var(--tq-manila-clara)') + R(12 + a, 15 + b, 4, 1, 'var(--tq-papel-sombra)') + '</g>';
    if (o.carga === 'hojas') s += '<g data-s="1">' + R(12 + a, 14 + b, 5, 4, 'var(--tq-papel)') + R(12 + a, 14 + b, 5, 1, 'var(--tq-blanco)') + R(13 + a, 16 + b, 3, 1, 'var(--tq-papel-sombra)') + '</g>';
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function persona(id, x, y, o, extra) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k, o);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    return P.g(id, x, y, sombra + '<g data-id="' + id + '-cuerpo">' + c + '</g>', extra);
  }
  function verCuadro(g, id, k) { g.qa('[data-id="' + id + '-cuerpo"] [data-f]').forEach(function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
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
  /* caminar de x0 a x1: 3 unidades por cuadro (los pies no patinan); al llegar frena y descansa */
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
  function palma(x, base, alto) {                                     // palmera en grises azulados (sin verde)
    var s = '';
    for (var k = 0; k < alto; k += 3) s += R(x + Math.round(Math.sin(k / 9) * 2), base - k, 4, 3, k % 6 ? 'var(--tq-anil-gris)' : 'var(--tq-gris)');
    var cx = x + 2, cy = base - alto;
    [[-1, -1], [1, -1], [-1, 0], [1, 0], [0, -1]].forEach(function (d) {
      for (var j = 0; j < 7; j++) s += R(cx + d[0] * (j * 2) - 1, cy + d[1] * j + Math.round(j * j / 6), 3, 2, 'var(--tq-anil-gris)');
    });
    return s;
  }

  /* ---------- escena 1: el edificio del condado, de noche, con palmeras ---------- */
  function condado() {
    var s = P.capa(0.25, cielo('c141-e1-c', -16, 60, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [96, 8], [132, 4], [170, 9], [-24, 6], [206, 5], [118, 13]]) + P.luna(142, 10) +
      P.g('nube', 0, 0, R(14, 14, 30, 3, 'var(--tq-morado)') + R(20, 12, 16, 2, 'var(--tq-morado)') + R(108, 18, 26, 2, 'var(--tq-morado)')));
    var lejos = '';
    [[-70, 16, 14], [-52, 12, 24], [-36, 16, 12], [-16, 10, 28], [-4, 14, 16], [128, 12, 30], [142, 16, 18], [160, 12, 26], [176, 14, 14], [194, 16, 22]]
      .forEach(function (e, i) {
        lejos += R(e[0], 54 - e[2], e[1], e[2] + 8, 'var(--tq-gris)', 'opacity=".8"');
        if (i % 2) lejos += R(e[0] + 3, 58 - e[2], 2, 2, 'var(--tq-luz)', 'opacity=".4"');
      });
    s += P.capa(0.5, lejos);
    var m = '';                                                        // el edificio del condado: bloque de piedra con ventanas
    m += R(30, 14, 100, 46, 'var(--tq-piedra-oscura)') + R(30, 14, 100, 1, 'var(--tq-piedra)') + R(30, 14, 1, 46, 'var(--tq-piedra)') + R(129, 14, 1, 46, 'var(--tq-sombra)');
    m += R(28, 11, 104, 3, 'var(--tq-sombra)') + R(28, 11, 104, 1, 'var(--tq-gris)');
    for (var y = 18; y < 44; y += 7) for (var x = 35; x < 126; x += 8) if (!(x > 70 && x < 90 && y > 30)) m += R(x, y, 4, 4, 'var(--tq-ventana-noche)', 'data-v="1"');
    m += R(70, 40, 20, 20, 'var(--tq-sombra)') + R(72, 42, 16, 18, 'var(--tq-ventana-noche)') + R(79, 42, 2, 18, 'var(--tq-sombra)');
    m += P.g('puerta-luz', 0, 0, R(72, 42, 16, 18, 'var(--tq-ventana)', 'opacity=".75"') + R(79, 42, 2, 18, 'var(--tq-sombra)'), 'opacity="0"');
    m += R(53, 33, 54, 6, 'var(--tq-panel)') + T(80, 37.4, 'BROWARD COUNTY', 3.6, 'var(--tq-crema)');
    s += P.capa(0.8, m + R(-80, 60, 320, 2, 'var(--tq-anil-gris)'));
    var c = R(-80, 62, 320, 30, 'var(--tq-suelo)') + R(-80, 62, 320, 1, 'var(--tq-piedra)', 'opacity=".6"');
    for (x = -76; x < 240; x += 10) c += R(x, 70 + (x % 20 ? 0 : 8), 5, 1, 'var(--tq-papel-sombra)', 'opacity=".2"');
    c += farol(48, 34, 28) + cono('cono1', 47, 37, 5, 61) + farol(112, 34, 28) + cono('cono2', 111, 37, 5, 61);
    c += persona('oficial', -20, 34, { saco: 'var(--tq-anil)', claro: 'var(--tq-cielo)', oscuro: 'var(--tq-traje)', pelo: 'var(--tq-cafe-oscuro)', carga: 'carpeta' }, 'pointer-events="none"');
    s += P.capa(1, c);
    s += P.capa(1.35, palma(-40, 96, 64) + palma(-10, 98, 50) + palma(176, 96, 60));
    return s;
  }

  /* ---------- escena 2: la oficina, el cuestionario y el marcador del 1 al 10 ---------- */
  function oficina() {
    var s = P.capa(0.25, R(-40, -12, 260, 76, 'var(--tq-pared)') + ventana('c141-e2-c', -30, 4, 40, 26, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[-24, 9], [-12, 16], [0, 11]]) +
      R(-30, 4, 40, 1, 'var(--tq-piedra)') + R(-11, 4, 2, 26, 'var(--tq-pared)') + R(-30, 16, 40, 2, 'var(--tq-pared)'));
    var arch = '';
    for (var i = 0; i < 4; i++) arch += R(150 + i * 14, 20, 12, 42, 'var(--tq-gris)', 'opacity=".75"') + R(152 + i * 14, 28, 8, 1, 'var(--tq-piedra)') + R(152 + i * 14, 40, 8, 1, 'var(--tq-piedra)') + R(152 + i * 14, 52, 8, 1, 'var(--tq-piedra)');
    s += P.capa(0.5, arch);
    var reloj = P.disco(124, 12, 6, 'var(--tq-crema)') + P.disco(124, 12, 5, 'var(--tq-papel)') + R(124, 8, 1, 4, 'var(--tq-tinta)') +
      P.g('manecilla', 0, 0, '<g data-id="aguja">' + R(124, 12, 3, 1, 'var(--tq-salsa)') + '</g>');
    s += P.capa(0.8, R(-40, 62, 260, 3, 'var(--tq-madera)') + R(-40, 62, 260, 1, 'var(--tq-madera-clara)') + reloj);
    var d = R(-40, 65, 260, 30, 'var(--tq-suelo)') + R(-40, 65, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    for (var k = 0; k < 18; k++) d += R(-36 + k * 14, 72 + (k % 3) * 6, 8, 1, 'var(--tq-gris)', 'opacity=".4"');
    d += R(16, 54, 128, 5, 'var(--tq-madera)') + R(16, 54, 128, 1, 'var(--tq-madera-clara)') + R(20, 59, 4, 14, 'var(--tq-cafe-oscuro)') + R(136, 59, 4, 14, 'var(--tq-cafe-oscuro)');
    d += R(58, 40, 3, 14, 'var(--tq-negro)') + R(54, 38, 12, 3, 'var(--tq-negro)') + R(55, 41, 10, 1, 'var(--tq-luz)');      // lámpara
    /* el cuestionario: una pila de hojas sobre el escritorio */
    var hojas = '';
    for (var h = 0; h < 6; h++) hojas += R(28 + (h % 2), 52 - h * 1.5, 20, 2, h % 2 ? 'var(--tq-papel)' : 'var(--tq-crema)') + R(30, 52 - h * 1.5, 14, 0.5, 'var(--tq-papel-sombra)');
    d += P.hot('form', 'Tocar el cuestionario', 22, 34, 32, 22, hojas) + P.g('flf', 0, 0, P.flecha(38, 36, true));
    d += P.g('hud-q', 0, 0, marco(8, 10, 54, 22, 'CUESTIONARIO') + T(35, 22, '0', 7, 'var(--tq-luz)', 'middle', 'data-id="nq"') + T(35, 28.6, 'PREGUNTAS', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    /* el marcador del puntaje: diez casillas */
    var seg = '';
    for (var j = 0; j < 10; j++) seg += R(92 + j * 6, 26, 5, 9, 'var(--tq-vacio)', 'data-seg="' + j + '"');
    var dial = marco(88, 14, 66, 30, 'PUNTAJE') + seg + T(94.5, 41, '1', 3.6, 'var(--tq-crema)') + T(146.5, 41, '10', 3.6, 'var(--tq-crema)');
    d += P.hot('dial', 'Tocar el marcador del puntaje', 86, 8, 70, 38, dial) + P.g('fld', 0, 0, P.flecha(121, 47, true));
    d += P.g('etq', 0, 0, T(103, 21.4, 'BAJO', 3.6, 'var(--tq-cielo)') + T(125, 21.4, 'MEDIO', 3.6, 'var(--tq-oro)') + T(145, 21.4, 'ALTO', 3.6, 'var(--tq-salsa-clara)'), 'opacity="0" pointer-events="none"');
    d += persona('oficial2', -20, 37, { saco: 'var(--tq-anil)', claro: 'var(--tq-cielo)', oscuro: 'var(--tq-traje)', pelo: 'var(--tq-cafe-oscuro)', carga: 'hojas' }, 'pointer-events="none"');
    s += P.capa(1, d + velo('c141-e2-m', 40));
    var planta = '';
    for (var p = 0; p < 7; p++) planta += R(-36 + p * 3, 60 - p * 4 + (p % 2) * 2, 8, 2, 'var(--tq-anil-gris)') + R(180 - p * 3, 58 - p * 4 + (p % 2) * 2, 8, 2, 'var(--tq-anil-gris)');
    s += P.capa(1.35, planta + R(-34, 70, 14, 26, 'var(--tq-ladrillo-oscuro)') + R(172, 70, 14, 26, 'var(--tq-ladrillo-oscuro)'));
    return s;
  }

  /* ---------- escena 3: la redacción, la pila de expedientes y dos marcadores ---------- */
  function redaccion() {
    var s = P.capa(0.25, R(-40, -12, 260, 76, 'var(--tq-pared)') + ventana('c141-e3-c', 60, 2, 80, 30, 'var(--tq-noche)', 'var(--tq-morado)') +
      R(60, 2, 80, 1, 'var(--tq-piedra)') + R(99, 2, 2, 30, 'var(--tq-pared)') + R(60, 16, 80, 2, 'var(--tq-pared)'));
    var ciudad = '';
    [[62, 8, 10], [72, 6, 14], [80, 10, 8], [92, 6, 16], [104, 10, 10], [116, 8, 13], [126, 10, 9]].forEach(function (e) { ciudad += R(e[0], 32 - e[2], e[1], e[2], 'var(--tq-noche)', 'opacity=".8"'); });
    s += P.capa(0.5, ciudad);
    var med = '';
    [10, 120].forEach(function (x) { med += R(x, -12, 1, 16, 'var(--tq-negro)') + R(x - 5, 4, 11, 3, 'var(--tq-negro)') + R(x - 4, 7, 9, 1, 'var(--tq-luz)', 'opacity=".7"'); });
    med += R(-36, 20, 44, 26, 'var(--tq-crema-suave)', 'opacity=".9"') + R(-36, 20, 44, 1, 'var(--tq-blanco)');
    for (var l = 0; l < 4; l++) med += R(-32, 25 + l * 5, 30 - l * 5, 1, 'var(--tq-anil-gris)');
    s += P.capa(0.8, med + R(-40, 60, 260, 3, 'var(--tq-madera)') + R(-40, 60, 260, 1, 'var(--tq-madera-clara)'));
    var d = R(-40, 63, 260, 32, 'var(--tq-suelo)') + R(-40, 63, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += R(14, 52, 70, 5, 'var(--tq-madera)') + R(14, 52, 70, 1, 'var(--tq-madera-clara)') + R(18, 57, 3, 12, 'var(--tq-cafe-oscuro)') + R(78, 57, 3, 12, 'var(--tq-cafe-oscuro)');
    d += R(28, 36, 24, 15, 'var(--tq-negro)') + R(30, 38, 20, 11, 'var(--tq-vidrio)', 'opacity=".7"') + R(38, 51, 4, 1, 'var(--tq-negro)');
    d += P.g('lineas', 0, 0, R(32, 40, 14, 1, 'var(--tq-crema)') + R(32, 43, 10, 1, 'var(--tq-crema)') + R(32, 46, 12, 1, 'var(--tq-crema)'));
    /* la pila de expedientes (cajas de archivo) */
    var pila = '';
    for (var b = 0; b < 4; b++) pila += R(96 + (b % 2) * 2, 56 - b * 8, 26, 8, 'var(--tq-manila)') + R(96 + (b % 2) * 2, 56 - b * 8, 26, 1, 'var(--tq-manila-clara)') + R(106 + (b % 2) * 2, 59 - b * 8, 6, 2, 'var(--tq-cafe-oscuro)');
    d += P.hot('pila', 'Tocar la pila de expedientes', 92, 22, 36, 44, pila) + P.g('flp', 0, 0, P.flecha(110, 20, true));
    d += P.g('hud-p', 0, 0, marco(98, 4, 58, 14, 'PERSONAS') + T(127, 13.4, '0', 4.2, 'var(--tq-luz)', 'middle', 'data-id="np"'), 'opacity="0" pointer-events="none"');
    d += P.g('hud-m', 0, 0, marco(130, 26, 28, 16, 'TIEMPO') + T(144, 35.2, '24', 5, 'var(--tq-oro)', 'middle') + T(144, 40.2, 'MESES', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    d += persona('reportera', -20, 35, { saco: 'var(--tq-comal)', claro: 'var(--tq-comal-claro)', oscuro: 'var(--tq-naranja)', pelo: 'var(--tq-negro)', carga: 'hojas' }, 'pointer-events="none"');
    s += P.capa(1, d + velo('c141-e3-m', 40));
    var sillas = R(-38, 66, 18, 30, 'var(--tq-traje)') + R(-38, 66, 18, 1, 'var(--tq-anil-gris)') + R(178, 64, 18, 32, 'var(--tq-traje)') + R(178, 64, 18, 1, 'var(--tq-anil-gris)');
    s += P.capa(1.35, sillas);
    return s;
  }

  /* ---------- escena 4: dos veredictos, en pantalla VS ---------- */
  function versus() {
    var s = P.capa(0.25, cielo('c141-e4-c', -12, 96, 'var(--tq-noche)', 'var(--tq-morado)'));
    var vs = R(-40, -10, 120, 110, 'var(--tq-panel)', 'opacity=".55"');
    for (var y = -10; y < 100; y += 5) vs += R(78 + Math.round((45 - y) / 8), y, 5, 5, 'var(--tq-oro)', 'opacity=".45"');
    s += P.capa(0.5, vs);
    var m = R(-40, 84, 260, 20, 'var(--tq-vacio)') + R(-40, 84, 260, 1, 'var(--tq-blanco)', 'opacity=".5"');
    /* izquierda: el periódico */
    var izq = marco(8, 18, 62, 40, 'EL PERIODICO');
    izq += R(22, 26, 34, 22, 'var(--tq-papel)') + R(22, 26, 34, 1, 'var(--tq-blanco)') + R(25, 29, 22, 3, 'var(--tq-tinta)');
    for (var l = 0; l < 4; l++) izq += R(25, 35 + l * 3, 28 - (l % 2) * 6, 1, 'var(--tq-papel-sombra)');
    izq += P.g('sello-i', 0, 0, R(14, 44, 50, 11, 'var(--tq-salsa)') + R(14, 44, 50, 1, 'var(--tq-salsa-clara)') + T(39.6, 52.2, 'INJUSTO', 5, 'var(--tq-tinta)') + T(39, 51.6, 'INJUSTO', 5, 'var(--tq-crema)'), 'opacity="0"');
    m += P.hot('izq', 'Tocar el lado del periódico', 4, 10, 70, 56, izq) + P.g('fli', 0, 0, P.flecha(39, 8));
    /* derecha: la empresa */
    var der = marco(90, 18, 62, 40, 'LA EMPRESA');
    der += R(108, 28, 26, 18, 'var(--tq-cafe)') + R(108, 28, 26, 1, 'var(--tq-madera-clara)') + R(116, 24, 10, 4, 'var(--tq-cafe-oscuro)') + R(118, 25, 6, 2, 'var(--tq-panel)') + R(119, 35, 4, 3, 'var(--tq-oro)');
    der += P.g('sello-d', 0, 0, R(96, 44, 50, 11, 'var(--tq-anil)') + R(96, 44, 50, 1, 'var(--tq-cielo)') + T(121.6, 52.2, 'JUSTO', 5, 'var(--tq-tinta)') + T(121, 51.6, 'JUSTO', 5, 'var(--tq-crema)'), 'opacity="0"');
    m += P.hot('der', 'Tocar el lado de la empresa', 86, 10, 70, 56, der) + P.g('fld2', 0, 0, P.flecha(121, 8));
    m += P.g('vs', 0, 0, R(68, 28, 24, 14, 'var(--tq-salsa)') + R(68, 28, 24, 1, 'var(--tq-salsa-clara)') + R(69, 41, 24, 1, 'var(--tq-tinta)') +
      T(80.8, 38.4, 'VS', 6, 'var(--tq-tinta)') + T(80, 37.6, 'VS', 6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    m += P.g('mismos', 0, 0, marco(44, 64, 72, 14, '') + T(80, 72.6, 'EL MISMO ARCHIVO', 4, 'var(--tq-luz)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, m + velo('c141-e4-m', 50));
    s += P.capa(0, T(80, 5.4, 'BROWARD 2013-2014', 3.8, 'var(--tq-crema)'));
    return s;
  }

  window.CASO = {
    id: '14.1',
    transiciones: { 1: { tipo: 'iris', x: 80, y: 50 }, 2: 'periodico', 3: 'barrido', 4: 'titulo' }, /* motor.js, TRANS */
    titulo: 'DEL 1 AL 10',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'Este caso trata de personas reales, acusadas de delitos en un condado de Florida, y de un puntaje que pesaba en si esperaban su juicio en libertad. Habla de raza y de cárcel. No mostramos a ninguna persona acusada ni usamos nombres.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas qué tendría que ser igual entre dos grupos antes de ver las cuentas.', 'Firmas qué haría el condado con el puntaje antes de saber qué pasó.'],
    fuentes: [
      { t: 'Angwin, J., Larson, J., Mattu, S. y Kirchner, L. (23 de mayo de 2016). Machine Bias. ProPublica', u: 'https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing/',
        n: 'El titular de la tercera escena; más de 7,000 personas detenidas en Broward en 2013 y 2014; el uso del puntaje para decidir quién salía bajo fianza; las 137 preguntas; la conclusión del periódico y la respuesta de la empresa.' },
      { t: 'Larson, J., Mattu, S., Kirchner, L. y Angwin, J. (2016). How We Analyzed the COMPAS Recidivism Algorithm. ProPublica', u: 'https://www.propublica.org/article/how-we-analyzed-the-compas-recidivism-algorithm',
        n: 'Los puntajes del 1 al 10 (1 a 4 bajo; 5 a 7 medio; 8 a 10 alto) y los dos años de seguimiento.' }
    ],
    escenas: [
      { alt: 'Una calle de Florida de noche, con palmeras en grises azulados y dos faroles. Al fondo, un edificio de piedra con el letrero BROWARD COUNTY y muchas ventanas. Una persona con saco azul camina con una carpeta hacia la puerta, y las ventanas se encienden.',
        camara: { x: 0, y: 0, w: 160 },
        arte: condado,
        montar: function (g) {
          var nube = g.q('nube');
          parpadeoCono(g, g.q('cono1')); parpadeoCono(g, g.q('cono2'));
          if (!g.reducir) g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
        },
        lineas: [
          { t: 'Condado de Broward, Florida. 2013.', al: function (g) { g.portada('2013', 'BROWARD, FLORIDA'); } },
          { t: 'Llegan personas detenidas que todavía esperan su juicio.', al: function (g) {
            g.camara(24, 8, 112, 2600, g.E.sua);
            g.qa('[data-v]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 200 + i * 70, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            caminar(g, 'oficial', -20, 64, 34, function () { g.qa('[data-s]').forEach(function (x) { x.setAttribute('opacity', 0); }); g.sfx('puerta'); });
          } },
          { t: 'Alguien tiene que decidir quién lo espera en libertad.', al: function (g) { g.op(g.q('puerta-luz'), 1); g.pop(g.q('puerta-luz'), 260); } }
        ] },
      { alt: 'Una oficina de noche con una lámpara sobre el escritorio, un reloj y archiveros. Sobre el escritorio hay una pila de hojas y, arriba a la derecha, un marcador con diez casillas. Al tocar las hojas, un contador llega a 137 preguntas. Al tocar el marcador, las casillas del 1 al 4 se encienden en azul con la palabra BAJO, del 5 al 7 en dorado con MEDIO y del 8 al 10 en rojo con ALTO.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: oficina,
        montar: function (g) {
          var visto = {};
          luz(g, 'c141-e2-m', 60, 44, 1.8);
          caminar(g, 'oficial2', -20, 4, 37, null);
          var aguja = g.q('aguja');
          if (!g.reducir) g.cada(1000, function (n) { aguja.setAttribute('transform', 'rotate(' + (n * 30 % 360) + ' 124 12)'); });
          var DATO = {
            form: function (fin) {
              golpe(g, g.q('hud-q'), function () { g.contar(g.q('nq'), 0, 137, g.reducir ? 0 : 1000, null, g.E.sal); g.espera(g.reducir ? 0 : 1050, fin); });
              return 'El cuestionario: 137 preguntas.';
            },
            dial: function (fin) {
              var segs = g.qa('[data-seg]');
              g.op(g.q('etq'), 1);
              segs.forEach(function (sg, i) {
                g.espera(g.reducir ? 0 : i * 110, function () { sg.setAttribute('fill', i < 4 ? 'var(--tq-anil)' : i < 7 ? 'var(--tq-oro)' : 'var(--tq-salsa)'); if (i % 3 === 0) g.sfx('tic'); });
              });
              g.espera(g.reducir ? 0 : 1150, fin);
              return 'Del 1 al 4, riesgo bajo. Del 5 al 7, medio. Del 8 al 10, alto.';
            }
          };
          g.enTocar(function (id) {
            if (!DATO[id] || visto[id]) return; visto[id] = true;
            g.op(g.q(id === 'form' ? 'flf' : 'fld'), 0);
            var dicho = DATO[id](function () {
              if (visto.form && visto.dial) { g.decir(dicho + ' Cada persona sale con un número.'); g.listo(); }
              else g.decir(dicho + ' Falta lo otro.');
            });
          });
        },
        lineas: [
          { t: 'Para ayudarse, la oficina usa un programa comercial.', al: function () {} },
          { t: 'Un cuestionario largo le da a cada persona un puntaje.', al: function (g) { g.sfx('pop'); } },
          { t: 'Toca el cuestionario y el marcador.', al: function () {} }
        ] },
      { alt: 'Una redacción de noche, con una ventana a la ciudad, lámparas colgantes y una computadora encendida. Una reportera con saco naranja camina con hojas en la mano. A la derecha hay una pila de cajas de archivo; al tocarla, un marcador cuenta más de 7,000 personas y otro dice 24 meses de seguimiento. Aparece, clavado sobre la escena, el titular de ProPublica del 23 de mayo de 2016.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: redaccion,
        montar: function (g) {
          var visto = false;
          luz(g, 'c141-e3-m', 40, 40, 1.8);
          caminar(g, 'reportera', -20, 60, 35, null);
          if (!g.reducir) g.cada(500, function (n) { g.op(g.q('lineas'), n % 4 < 3 ? 1 : 0.3); });
          g.enTocar(function (id) {
            if (id !== 'pila' || visto) return; visto = true;
            g.quitarArchivo(); g.op(g.q('flp'), 0);
            golpe(g, g.q('hud-p'), function () {
              g.contar(g.q('np'), 0, 7000, g.reducir ? 0 : 1300, function (v) { return 'MAS DE ' + miles(v); }, g.E.sal);
              g.espera(g.reducir ? 0 : 1400, function () {
                golpe(g, g.q('hud-m'), function () { g.decir('Más de 7,000 personas, cada una con su puntaje y lo que pasó después.'); g.listo(); });
              });
            });
          });
        },
        lineas: [
          { t: 'Mayo de 2016. Una redacción consigue los puntajes del condado.', al: function (g) { g.archivo('titular-propublica-2016', { lado: 'der', ms: 4200 }); } },
          { t: 'Busca quién volvió a ser detenido en los dos años siguientes.', al: function () {} },
          { t: 'Toca la pila de expedientes.', al: function (g) { g.quitarArchivo(); g.sfx('pop'); } }
        ] },
      { alt: 'Pantalla de juego dividida en dos. A la izquierda, EL PERIODICO, con una hoja impresa; al tocarla cae un sello rojo: INJUSTO. A la derecha, LA EMPRESA, con un portafolio; al tocarlo cae un sello azul: JUSTO. Entre los dos golpea un letrero VS y abajo aparece EL MISMO ARCHIVO.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: versus,
        montar: function (g) {
          var hechos = {};
          luz(g, 'c141-e4-m', 80, 40, 2.4);
          function ambos() {
            if (!hechos.izq || !hechos.der || hechos.fin) return;
            hechos.fin = true;
            golpe(g, g.q('vs'), function () { g.op(g.q('mismos'), 1); g.pop(g.q('mismos'), 280); g.decir('Las dos conclusiones salen del mismo archivo de Broward.'); g.listo(); });
          }
          g.enTocar(function (id) {
            if ((id !== 'izq' && id !== 'der') || hechos[id]) return; hechos[id] = true;
            g.op(g.q(id === 'izq' ? 'fli' : 'fld2'), 0);
            golpe(g, g.q(id === 'izq' ? 'sello-i' : 'sello-d'), function () {
              if (id === 'izq') g.decir('El periódico: a las personas negras, el programa las señala por error casi al doble que a las blancas.');
              else g.decir('La empresa: el puntaje es igual de preciso con las personas negras y con las blancas.');
              g.espera(g.reducir ? 0 : 1600, ambos);
            });
          });
        },
        lineas: [
          { t: 'Julio de 2016. La empresa que hizo el programa responde.', al: function () {} },
          { t: 'Mismas personas, mismos puntajes, dos conclusiones opuestas.', al: function (g) { g.sfx('pop'); } },
          { t: 'Toca los dos lados de la pantalla.', al: function () {} }
        ] },
      C.final({
        codigo: '14.1',
        lineas: ['Un periódico y una empresa, con el mismo archivo en la mano.', 'Los dos dicen que los números les dan la razón.', '¿Quién tiene razón? ¿Y quién paga cuando el puntaje se equivoca?']
      })
    ]
  };
})();
