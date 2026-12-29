/* Caso 9.6 (S20 del temario; id provisional) · «Dos tareas, un asistente» (Boston Consulting Group, 2023) — intro de
   5 escenas (formato completo). Solo la intro: gancho público. La apuesta, las cifras, la prueba en otra pestaña, el plan
   del asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/consultores-gpt4-bcg-2023.json; Dell'Acqua, McFowland, Mollick y otros, HBS Working
   Paper 24-013, 2023, y Organization Science 37(2), 2026): primavera de 2023; 758 consultores de la firma asignados al
   azar a trabajar con o sin un asistente de IA (GPT-4); dos tareas realistas de consultoría: concebir un calzado para un
   nicho y planear su lanzamiento (18 tareas) y recomendar en cuál de tres marcas invertir con una hoja de cifras y notas
   de entrevistas; en la del calzado, con el asistente, 12.2 % más tareas y 25.1 % más rápido (resumen de las dos
   versiones).
   Prueba de spoiler: la intro no dice qué pasó en la tarea de las marcas (su marcador queda cerrado), no muestra el
   título del documento (la portada va con el título tapado) y no nombra las herramientas del caso
   (herramientasOcultas). Sin víctimas.
   Dirección de arte: cielo tramado, cuatro o cinco capas con parallax, personas de 6 cuadros con sombra y reposo, una
   fuente de luz con penumbra por escena, marcos de HUD, golpes con anticipación y una pantalla VS. */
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
    for (i = 0; i < n; i++) s += R(-40, y0 + Math.round(i * h), 240, Math.ceil(h) + 1, 'url(#' + pre + i + ')');
    return s;
  }
  /* marco de HUD con bisel (luz arriba a la izquierda), remaches, scanlines y cartucho */
  function marco(x, y, w, h, cartucho) {
    var s = R(x, y, w, h, 'var(--tq-panel)') + R(x, y, w, 1, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-piedra)') +
      R(x, y + h - 1, w, 1, 'var(--tq-sombra)') + R(x + w - 1, y, 1, h, 'var(--tq-sombra)');
    [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].forEach(function (p) { s += R(p[0], p[1], 1, 1, 'var(--tq-oro)'); });
    for (var yy = y + 3; yy < y + h - 2; yy += 2) s += R(x + 2, yy, w - 4, 1, 'var(--tq-tinta)', 'opacity=".5"');
    if (cartucho) s += R(x + 3, y - 4, cartucho.length * 3 + 6, 5, 'var(--tq-comal)') + T(x + 6, y - 0.6, cartucho, 3.6, 'var(--tq-comal-texto)', 'start');
    return s;
  }

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  var EL = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)' };
  var EL2 = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-traje)', pelo: 'var(--tq-negro)', lentes: true };
  var ELLA = { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', largo: true };
  var ELLA2 = { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', pantalon: 'var(--tq-traje)', pelo: 'var(--tq-cafe)', largo: true };
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(3, 9 + b, 10, 10, p.camisa) + R(3, 9 + b, 1, 9, p.luz) + R(12, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(7, 9 + b, 2, 3, 'var(--tq-crema)', 'opacity=".8"');
    s += R(3, 17 + b, 10, 1, 'var(--tq-tinta)', 'opacity=".5"');
    s += R(2, 10 + b, 1, 7, p.luz);
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 3, p.pelo) + R(11, 3 + b, 1, 2, p.pelo);
    if (p.largo) s += R(4, 2 + b, 1, 7, p.pelo) + R(11, 2 + b, 1, 7, p.pelo);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    if (p.lentes) s += R(6, 5 + b, 5, 1, 'var(--tq-gris)', 'opacity=".7"');
    s += R(13 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(13 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');
    return '<g data-f="' + k + '"' + (k ? ' visibility="hidden"' : '') + '>' + s + '</g>';
  }
  function persona(id, x, y, p, espejo) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    var c = ''; for (var k = 0; k < 6; k++) c += cuadro(k, p);
    s += espejo ? '<g transform="translate(16 0) scale(-1 1)">' + c + '</g>' : c;
    return P.g(id, x, y, s);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* camina hasta x2 a 3 unidades por cuadro (los pies no patinan), frena y queda en reposo */
  function caminar(g, el, x2, fin, fase) {
    var x = el._x, y = el._y, k = 0, dir = x2 >= x ? 1 : -1;
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    var id = g.cada(110, function () {
      x += 3 * dir; k = (k + 1) % 6;
      if ((x - x2) * dir >= 0) { clearInterval(id); g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { verCuadro(el, 0); reposo(g, el, fase); if (fin) fin(); }); return; }
      g.pos(el, x, y); verCuadro(el, k);
    });
  }
  /* reposo: respira cada 2 s y parpadea cada 3 a 5 s, con fase propia */
  function reposo(g, el, fase) {
    if (g.reducir) return;
    var n = fase || 0, ojos = el.querySelectorAll('[data-ojos]'), sig = 3 + (n % 3);
    g.cada(1000, function () {
      n++;
      verCuadro(el, n % 2 ? 1 : 0);
      if (--sig <= 0) {
        sig = 3 + Math.floor(Math.random() * 3);
        [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 0); });
        g.espera(130, function () { [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 1); }); });
      }
    });
  }
  /* golpe: anticipación, caída, congelar, aplastar y estirar, polvo, sacudida y rebote */
  function golpe(g, el, fin, polvo) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.chispas(cx, cy, { n: 10, color: polvo || 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir(); g.destello('var(--tq-blanco)', 0.35); g.sfx('golpe');
        g.anim(100, function () {}, g.E.lin, function () {
          g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
        });
      });
    });
  }
  /* luz con penumbra: velo azulado con un hueco escalonado sobre la fuente de luz */
  function velo(pre, r) {
    r = r || 34;
    var hueco = P.disco(0, 0, r, 'var(--tq-gris)') + P.disco(0, 0, Math.round(r * 0.74), 'var(--tq-pared)') + P.disco(0, 0, Math.round(r * 0.5), 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".55" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }
  function luz(g, pre, x, y, escala) {
    var hueco = g.q(pre + '-hueco'), esc = g.q(pre + '-esc');
    g.pos(hueco, x, y); esc.setAttribute('transform', 'scale(' + escala + ')'); parpadeo(g, esc, escala);
  }
  /* un decimal para los contadores (el motor cuenta enteros: se cuenta en décimas) */
  var decima = function (v) { return '+' + (v / 10).toFixed(1) + '%'; };

  /* ---------- escena 1: la ciudad de noche y la torre de la firma ---------- */
  function ciudad() {
    var s = P.capa(0.25, cielo('c96-e1-c', -14, 40, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[6, 4], [30, 9], [52, 3], [88, 6], [118, 2], [150, 8], [176, 5], [-14, 6], [132, 14]]) + P.luna(140, 10));
    // siluetas lejanas en un solo tono
    var lejos = '';
    [[-40, 30, 18], [-20, 22, 14], [-4, 34, 12], [10, 26, 16], [30, 38, 10], [112, 28, 16], [130, 20, 14], [146, 32, 18], [166, 24, 16], [184, 36, 14]].forEach(function (t) {
      lejos += R(t[0], t[1], t[2], 70, 'var(--tq-ventana-noche)');
    });
    s += P.capa(0.5, lejos);
    // plano medio: edificios con algunas ventanas encendidas
    var medio = '', sd = 5;
    [[-30, 42, 22], [-6, 48, 20], [104, 46, 24], [132, 40, 22], [158, 50, 26]].forEach(function (t) {
      medio += R(t[0], t[1], t[2], 60, 'var(--tq-pared)') + R(t[0], t[1], 1, 60, 'var(--tq-piedra)', 'opacity=".4"');
      for (var y = t[1] + 3; y < 84; y += 5) for (var x = t[0] + 3; x < t[0] + t[2] - 3; x += 4) {
        sd = (sd * 1103515245 + 12345) >>> 0;
        medio += R(x, y, 2, 2, (sd >>> 16) % 5 === 0 ? 'var(--tq-oro)' : 'var(--tq-vidrio)', (sd >>> 16) % 5 === 0 ? 'opacity=".8"' : 'opacity=".25"');
      }
    });
    s += P.capa(0.8, medio);
    // la torre de la firma: el sujeto
    var torre = R(56, 6, 44, 80, 'var(--tq-tinta)') + R(56, 6, 2, 80, 'var(--tq-piedra)', 'opacity=".6"') + R(98, 6, 2, 80, 'var(--tq-sombra)') +
      R(54, 4, 48, 3, 'var(--tq-piedra)') + R(76, -2, 2, 6, 'var(--tq-gris)') + R(76, -3, 2, 1, 'var(--tq-salsa)');
    var apagadas = '', prendidas = '', n = 0;
    for (var fy = 10; fy < 78; fy += 6) for (var fx = 60; fx < 96; fx += 6) {
      apagadas += R(fx, fy, 4, 3, 'var(--tq-vidrio)', 'opacity=".22"');
      prendidas += R(fx, fy, 4, 3, 'var(--tq-luz)', 'data-v="' + n + '" opacity="0"') + R(fx, fy, 4, 1, 'var(--tq-blanco)', 'data-v="' + n + '" opacity="0"');
      n++;
    }
    var calle = R(-40, 84, 260, 12, 'var(--tq-suelo)') + R(-40, 84, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    for (var c = -36; c < 210; c += 16) calle += R(c, 90, 8, 1, 'var(--tq-papel-sombra)', 'opacity=".5"');
    s += P.capa(1, calle + P.hot('torre', 'Tocar el edificio de la firma', 52, 0, 52, 86, torre + apagadas + prendidas) + P.flecha(78, 10) +
      P.g('rotulo', 0, 0, marco(54, 46, 48, 10, '') + T(78, 53, 'CONSULTORIA', 3.6, 'var(--tq-luz)'), 'opacity="0" pointer-events="none"') + velo('c96-e1-m', 36));
    // primer plano: farol y árbol en grises azulados, en los bordes
    var frente = R(-40, 40, 3, 56, 'var(--tq-anil-gris)') + R(-44, 38, 11, 3, 'var(--tq-gris)') + R(-42, 41, 7, 2, 'var(--tq-luz)', 'opacity=".8"');
    frente += P.disco(192, 62, 12, 'var(--tq-anil-gris)') + P.disco(188, 58, 6, 'var(--tq-gris)', 'opacity=".6"') + R(190, 70, 3, 26, 'var(--tq-piedra-oscura)');
    s += P.capa(1.35, frente);
    return s;
  }

  /* ---------- escena 2: el piso de la oficina, de madrugada ---------- */
  function escritorio(id, x, y, conPantalla) {
    var d = R(x, y, 30, 4, 'var(--tq-madera)') + R(x, y, 30, 1, 'var(--tq-madera-clara)') + R(x + 2, y + 4, 2, 10, 'var(--tq-cafe-oscuro)') + R(x + 26, y + 4, 2, 10, 'var(--tq-cafe-oscuro)');
    d += R(x + 2, y - 11, 14, 10, 'var(--tq-panel)') + R(x + 8, y - 1, 2, 1, 'var(--tq-piedra-oscura)');
    d += R(x + 3, y - 10, 12, 8, 'var(--tq-noche)');
    if (conPantalla) d += P.g(id, 0, 0, R(x + 3, y - 10, 12, 8, 'var(--tq-cielo)') + R(x + 4, y - 9, 7, 1, 'var(--tq-blanco)') + R(x + 4, y - 7, 9, 1, 'var(--tq-blanco)', 'opacity=".7"') +
      R(x + 4, y - 5, 5, 1, 'var(--tq-blanco)', 'opacity=".7"') + R(x, y - 16, 18, 6, 'var(--tq-cielo)', 'opacity=".18"'), 'opacity="0"');
    return d;
  }
  function oficina() {
    var s = P.capa(0.25, cielo('c96-e2-c', -10, 36, 'var(--tq-morado)', 'var(--tq-naranja)') + R(-40, 26, 260, 12, 'var(--tq-ventana-noche)', 'opacity=".9"'));
    var pared = R(-40, -10, 260, 8, 'var(--tq-pared)') + R(-40, 36, 260, 10, 'var(--tq-pared)');
    for (var c = -40; c < 220; c += 32) pared += R(c, -2, 4, 40, 'var(--tq-pared)') + R(c, -2, 1, 40, 'var(--tq-piedra)', 'opacity=".5"');
    s += P.capa(0.5, pared);
    var fondo = R(-40, 44, 260, 8, 'var(--tq-tinta)');
    for (var x = -34; x < 200; x += 26) fondo += R(x, 40, 18, 3, 'var(--tq-madera)', 'opacity=".6"') + R(x + 5, 34, 8, 6, 'var(--tq-panel)', 'opacity=".7"');
    s += P.capa(0.8, fondo);
    var d = R(-40, 52, 260, 44, 'var(--tq-suelo)') + R(-40, 52, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    for (var y = 60; y < 96; y += 9) d += R(-40, y, 260, 1, 'var(--tq-vacio)', 'opacity=".5"');
    var gente = persona('p0', 17, 50, EL, true) + persona('p1', 55, 50, ELLA, true) + persona('p2', 93, 50, EL2, true) + persona('p3', 131, 50, ELLA2, true);
    var mesas = escritorio('s0', 2, 66, true) + escritorio('s1', 40, 66, false) + escritorio('s2', 78, 66, true) + escritorio('s3', 116, 66, false);
    d += P.hot('mesas', 'Tocar los escritorios', 0, 40, 150, 44, gente + mesas) + P.flecha(76, 40);
    d += persona('cam', -30, 62, ELLA);
    s += P.capa(1, d + velo('c96-e2-m', 46));
    s += P.capa(1.35, R(-40, 80, 16, 16, 'var(--tq-piedra-oscura)') + P.disco(-32, 76, 8, 'var(--tq-anil-gris)') + R(184, 76, 14, 20, 'var(--tq-piedra-oscura)') + P.disco(191, 72, 9, 'var(--tq-anil-gris)'));
    s += P.capa(0, P.g('hud', 0, 0, marco(112, 8, 42, 15, 'PRUEBA') + T(133, 19, '0', 5.5, 'var(--tq-luz)', 'middle', 'data-id="n758"'), 'opacity="0"'));
    return s;
  }

  /* ---------- escena 3: las dos tareas, en pantalla VS ---------- */
  function zapato(x, y) {
    return R(x + 2, y, 10, 5, 'var(--tq-comal)') + R(x + 2, y, 10, 1, 'var(--tq-comal-claro)') + R(x + 10, y + 2, 10, 4, 'var(--tq-comal)') +
      R(x, y + 6, 22, 3, 'var(--tq-crema)') + R(x, y + 8, 22, 1, 'var(--tq-papel-sombra)') + R(x + 5, y + 2, 4, 1, 'var(--tq-crema)') + R(x + 6, y + 4, 4, 1, 'var(--tq-crema)');
  }
  function versus() {
    var s = P.capa(0.25, cielo('c96-e3-c', -10, 96, 'var(--tq-noche)', 'var(--tq-morado)'));
    var vs = R(-40, -10, 120, 110, 'var(--tq-panel)', 'opacity=".55"');
    for (var y = -10; y < 100; y += 5) vs += R(78 + Math.round((45 - y) / 8), y, 5, 5, 'var(--tq-oro)', 'opacity=".45"');
    s += P.capa(0.5, vs);
    var m = R(-40, 86, 260, 20, 'var(--tq-vacio)') + R(-40, 86, 260, 1, 'var(--tq-blanco)', 'opacity=".5"');
    var izq = marco(8, 22, 60, 40, 'TAREA 1') + T(38, 32, 'CALZADO', 4.2, 'var(--tq-luz)') + zapato(27, 38) +
      P.g('d-izq', 0, 0, T(38, 56, '18 PASOS', 4, 'var(--tq-crema)'), 'opacity="0"');
    m += P.hot('t1', 'Tocar la tarea del calzado', 4, 14, 68, 56, izq) + P.flecha(38, 12);
    var barras = R(106, 44, 6, 8, 'var(--tq-anil)') + R(116, 38, 6, 14, 'var(--tq-comal)') + R(126, 41, 6, 11, 'var(--tq-salsa)') + R(104, 52, 30, 1, 'var(--tq-crema)');
    var nota = R(136, 36, 12, 16, 'var(--tq-papel)') + R(138, 39, 8, 1, 'var(--tq-piedra-oscura)') + R(138, 42, 7, 1, 'var(--tq-piedra-oscura)') + R(138, 45, 8, 1, 'var(--tq-piedra-oscura)');
    var der = marco(92, 22, 60, 40, 'TAREA 2') + T(122, 32, '3 MARCAS', 4.2, 'var(--tq-luz)') + barras + nota +
      P.g('d-der', 0, 0, T(122, 59, 'CIFRAS Y NOTAS', 3.6, 'var(--tq-crema)'), 'opacity="0"');
    m += P.hot('t2', 'Tocar la tarea de las marcas', 88, 14, 68, 58, der) + P.flecha(122, 12);
    m += P.g('vs', 0, 0, R(68, 30, 24, 14, 'var(--tq-salsa)') + R(68, 30, 24, 1, 'var(--tq-salsa-clara)') + R(69, 43, 24, 1, 'var(--tq-tinta)') +
      T(80.8, 40.4, 'VS', 6, 'var(--tq-tinta)') + T(80, 39.6, 'VS', 6, 'var(--tq-crema)'), 'opacity="0"');
    s += P.capa(1, m + velo('c96-e3-m', 50));
    s += P.capa(0, T(80, 8, 'MISMO ASISTENTE', 3.8, 'var(--tq-crema)'));
    return s;
  }

  /* ---------- escena 4: la sala donde se califican las entregas ---------- */
  function sala() {
    var s = P.capa(0.25, R(-40, -10, 260, 70, 'var(--tq-noche)') + R(-30, 4, 40, 26, 'var(--tq-ventana-noche)') + P.estrellas([[-24, 10], [-10, 18], [2, 8]]) +
      R(-10, 4, 2, 26, 'var(--tq-noche)'));
    s += P.capa(0.5, R(-40, -10, 260, 56, 'var(--tq-pared)', 'opacity=".85"') + R(20, -10, 2, 56, 'var(--tq-piedra)', 'opacity=".3"'));
    // marcador en la pared: tarea 1 y tarea 2
    var tablero = marco(30, 4, 52, 34, 'TAREA 1') + T(34, 12, 'MAS TAREAS', 3.6, 'var(--tq-papel-sombra)', 'start') +
      T(78, 19, '+0.0%', 4.6, 'var(--tq-luz)', 'end', 'data-id="mt"') + T(34, 26, 'MAS RAPIDO', 3.6, 'var(--tq-papel-sombra)', 'start') +
      T(78, 33, '+0.0%', 4.6, 'var(--tq-luz)', 'end', 'data-id="mr"');
    tablero += marco(90, 4, 52, 34, 'TAREA 2') + P.g('q2', 0, 0, T(116, 24, '? ? ?', 6, 'var(--tq-salsa-clara)'));
    s += P.capa(0.8, tablero);
    var d = R(-40, 70, 260, 26, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += R(14, 58, 124, 5, 'var(--tq-madera)') + R(14, 58, 124, 1, 'var(--tq-madera-clara)') + R(18, 63, 4, 9, 'var(--tq-cafe-oscuro)') + R(130, 63, 4, 9, 'var(--tq-cafe-oscuro)');
    d += R(30, 46, 2, 12, 'var(--tq-piedra-oscura)') + R(26, 43, 10, 4, 'var(--tq-oro)') + R(28, 47, 6, 1, 'var(--tq-luz)');
    var pila = '';
    for (var h = 0; h < 8; h++) pila += R(64 + (h % 2), 54 - h * 2, 22, 2, h % 2 ? 'var(--tq-papel)' : 'var(--tq-papel-sombra)');
    d += P.hot('pila', 'Tocar la pila de entregas', 58, 36, 34, 24, pila) + P.flecha(75, 32);
    for (var f = 0; f < 6; f++) d += P.g('hoja' + f, 0, 0, R(70, 50, 10, 6, 'var(--tq-papel)') + R(71, 52, 6, 1, 'var(--tq-piedra-oscura)'), 'opacity="0"');
    d += persona('cal0', 100, 42, ELLA2) + persona('cal1', 116, 42, EL, true);
    s += P.capa(1, d + velo('c96-e4-m', 34));
    s += P.capa(1.35, R(-40, 78, 30, 18, 'var(--tq-cafe-oscuro)') + R(-40, 78, 30, 1, 'var(--tq-madera-clara)') + R(186, 30, 6, 66, 'var(--tq-cafe-oscuro)'));
    return s;
  }

  window.CASO = {
    id: '9.6',
    transiciones: { 1: 'mosaico', 2: 'barrido', 3: { tipo: 'iris', x: 75, y: 50 }, 4: 'titulo' },
    titulo: 'DOS TAREAS, UN ASISTENTE',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    despues: ['Abres el expediente aquí mismo, en la página.', 'Apuestas qué regla le das a tu equipo antes de ver los marcadores.', 'Firmas qué delegas y qué no antes de saber qué pasó.'],
    fuentes: [
      { t: 'Dell\'Acqua, McFowland, Mollick y otros (2023). Harvard Business School, documento de trabajo 24-013', u: 'https://papers.ssrn.com/abstract=4573321',
        n: 'Primavera de 2023: 758 consultores de la firma asignados al azar a trabajar con o sin GPT-4, las dos tareas y, en la del calzado, 12.2 % más tareas y 25.1 % más rápido con el asistente.' },
      { t: 'La misma investigación, publicada en Organization Science 37(2): 403-423 (2026)', u: 'https://pubsonline.informs.org/doi/fpi/10.1287/orsc.2025.21838',
        n: 'Las mismas cifras de la intro en la versión revisada por pares.' }
    ],
    escenas: [
      { alt: 'De noche, una ciudad con edificios altos bajo un cielo con estrellas y luna. Al centro, la torre de una firma de consultoría con las ventanas apagadas. Al tocarla, las ventanas se encienden una a una y aparece el letrero CONSULTORIA.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: ciudad,
        montar: function (g) {
          var visto = false;
          luz(g, 'c96-e1-m', 78, 40, 2.2);
          g.enTocar(function (id) {
            if (id !== 'torre' || visto) return; visto = true;
            g.quitarArchivo();
            var vs = g.qa('[data-v]'), orden = [], k = 0;
            for (var i = 0; i < vs.length; i += 2) orden.push(i);
            function fin() { golpe(g, g.q('rotulo'), function () { g.decir('Aquí se arman informes, cifras y recomendaciones para clientes.'); g.listo(); }); }
            if (g.reducir) { [].forEach.call(vs, function (v) { v.setAttribute('opacity', 1); }); fin(); return; }
            var id2 = g.cada(28, function () {
              if (k >= orden.length) { clearInterval(id2); fin(); return; }
              vs[orden[k]].setAttribute('opacity', 1); vs[orden[k] + 1].setAttribute('opacity', 0.6); k++; if (k % 8 === 0) g.sfx('tic');
            });
          });
        },
        lineas: [
          { t: 'Primavera de 2023. Una firma de consultoría, de noche.', al: function (g) {
            g.portada('2023', 'CONSULTORIA', function () { g.archivo('portada-documento-2023', { lado: 'der', ms: 4200 }); });
          } },
          { t: 'Con unos investigadores, la firma prueba un asistente de IA.', al: function (g) { g.camara(30, 6, 112, 2800, g.E.sua); } },
          { t: 'Toca el edificio.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Un piso de oficina al amanecer, con ventanales. Cuatro consultores, dos hombres y dos mujeres, esperan junto a sus escritorios; una consultora camina entre las mesas. Al tocar los escritorios, dos pantallas se encienden y el marcador de la prueba cuenta hasta 758 consultores.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: oficina,
        montar: function (g) {
          var visto = false;
          luz(g, 'c96-e2-m', 76, 0, 2.6);
          ['p0', 'p1', 'p2', 'p3'].forEach(function (p, i) { reposo(g, g.q(p), i); });
          caminar(g, g.q('cam'), 152, null, 2);
          g.enTocar(function (id) {
            if (id !== 'mesas' || visto) return; visto = true;
            g.op(g.q('s0'), 1); g.sfx('revela');
            g.espera(g.reducir ? 0 : 300, function () { g.op(g.q('s2'), 1); });
            g.op(g.q('hud'), 1);
            g.contar(g.q('n758'), 0, 758, g.reducir ? 0 : 1300);
            g.espera(g.reducir ? 0 : 1350, function () { golpe(g, g.q('hud'), function () { g.decir('758 consultores. Las pantallas encendidas tienen el asistente; las otras, no.'); g.listo(); }); });
          });
        },
        lineas: [
          { t: 'En la prueba participan 758 consultores de la firma.', al: function (g) { g.camara(8, 18, 128, 2400, g.E.sua); } },
          { t: 'Al azar, a unos les toca trabajar con el asistente y a otros no.', al: function () {} },
          { t: 'Toca los escritorios.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Pantalla de juego dividida en dos. A la izquierda, TAREA 1: un tenis dibujado y el letrero CALZADO; al tocarlo aparece 18 PASOS. A la derecha, TAREA 2: tres barras de colores, una hoja de notas y el letrero 3 MARCAS; al tocarlo aparece CIFRAS Y NOTAS. Entre las dos cae un letrero VS.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: versus,
        montar: function (g) {
          var hechos = {};
          luz(g, 'c96-e3-m', 80, 40, 2.4);
          function ambos() {
            if (!hechos.t1 || !hechos.t2 || hechos.fin) return;
            hechos.fin = true;
            golpe(g, g.q('vs'), function () { g.decir('Dos encargos de oficina, cada uno con su entrega.'); g.listo(); });
          }
          g.enTocar(function (id) {
            if ((id !== 't1' && id !== 't2') || hechos[id]) return; hechos[id] = true;
            golpe(g, g.q(id === 't1' ? 'd-izq' : 'd-der'), function () {
              if (id === 't1' && !hechos.t2) g.decir('Ideas, un prototipo, el nombre, el mercado, lemas y un comunicado de prensa. Falta la otra.');
              if (id === 't2' && !hechos.t1) g.decir('Una hoja de cifras por marca y notas de entrevistas con su gente. Falta la otra.');
              ambos();
            });
          });
        },
        lineas: [
          { t: 'Les dan dos tareas realistas de consultoría.', al: function () {} },
          { t: 'Una: inventar un calzado nuevo y planear su lanzamiento.', al: function () {} },
          { t: 'Otra: recomendarle a un director en cuál de tres marcas invertir.', al: function () {} },
          { t: 'Toca cada tarea.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una sala de noche con una ventana, una lámpara y una mesa con una pila de entregas; dos personas esperan junto a la mesa. En la pared, dos marcadores: TAREA 1, con más tareas y más rápido, y TAREA 2, con signos de interrogación. Al tocar la pila, las hojas se reparten y el marcador de la tarea 1 sube a 12.2 y 25.1 por ciento.',
        interactiva: true,
        camara: { x: 8, y: 6, w: 144 },
        arte: sala,
        montar: function (g) {
          var visto = false;
          luz(g, 'c96-e4-m', 31, 46, 2);
          reposo(g, g.q('cal0'), 1); reposo(g, g.q('cal1'), 3);
          if (!g.reducir) g.cada(700, function (n) { g.op(g.q('q2'), n % 2 ? 0.55 : 1); });
          g.enTocar(function (id) {
            if (id !== 'pila' || visto) return; visto = true;
            var f = 0;
            function fin() {
              g.contar(g.q('mt'), 0, 122, g.reducir ? 0 : 1100, decima);
              g.contar(g.q('mr'), 0, 251, g.reducir ? 0 : 1300, decima);
              g.espera(g.reducir ? 0 : 1350, function () { g.decir('Tarea del calzado, con el asistente: 12.2 % más tareas y 25.1 % más rápido. La otra sigue sin marcador.'); g.listo(); });
            }
            if (g.reducir) { for (var k = 0; k < 6; k++) { g.op(g.q('hoja' + k), 1); g.pos(g.q('hoja' + k), -50 + k * 12, 14 + (k % 2) * 4); } fin(); return; }
            var id2 = g.cada(130, function () {
              if (f >= 6) { clearInterval(id2); fin(); return; }
              var h = g.q('hoja' + f); g.op(h, 1); g.mover(h, -50 + f * 12, 14 + (f % 2) * 4, 420, g.E.sal); g.sfx('tic'); f++;
            });
          });
        },
        lineas: [
          { t: 'Al final, cada entrega se mide y se califica.', al: function (g) { g.camara(12, 4, 136, 2600, g.E.sua); } },
          { t: 'Toca la pila de entregas.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '9.6',
        lineas: ['Mismo asistente, mismas personas, dos tareas.', 'El marcador de la tarea de las marcas sigue cerrado.', '¿A qué tareas le darías el asistente a tu equipo, y cómo lo sabrías?']
      })
    ]
  };
})();
