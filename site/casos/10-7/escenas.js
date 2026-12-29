/* Caso 10.7 (S01 del temario; el id es provisional) · «El Modelo 299» (Seattle y Wright Field, 1935) — intro de 5
   escenas (formato completo). Solo la intro: gancho público. La apuesta, el informe de la junta, el trabajo con el
   asistente, la firma y la revelación viven en caso.html.
   Hechos verificados (casos/staging/boeing-299-wright-field-1935.json): comunicado del Departamento de Guerra del 5 de
   julio de 1935 (cuatro motores Hornet, tren que se guarda, hélices de velocidad constante, piloto automático; Museo
   Nacional de la USAF); el rival de Douglas era bimotor (B-18; Museo Nacional de la USAF); vuelo sin escalas Seattle-Dayton
   del 20 de agosto de 1935, unas 2,100 millas en unas 9 horas (Air & Space Forces Magazine, 2004 y 2013; HistoryLink);
   el jefe de pruebas en vuelo había volado casi todos los aviones del Air Corps desde 1918 (Base Aérea Hill); el 30 de
   octubre de 1935 el 299 se estrelló al despegar en Wright Field y una junta de oficiales descartó fallas de estructura,
   motores, hélices y piloto automático (Museo Nacional de la USAF; Air & Space Forces Magazine, 2013).
   Caso con víctimas (docs/GUIA_CASOS.md): la intro no muestra el accidente, ni humo, ni restos, ni a las personas que
   murieron; el aviso de la ficha lo dice una vez. Prueba de spoiler: la intro no dice qué encontró la junta (solo lo que
   descartó), no marca en la cabina la pieza que importa y no nombra las herramientas (herramientasOcultas).
   Dirección de arte: cielo tramado, cuatro o cinco capas con parallax, personas de 6 cuadros con sombra y reposo, una
   fuente de luz con penumbra por escena, marcos de HUD, golpes con anticipación. Sin verde. */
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
  var MECANICO = { camisa: 'var(--tq-cafe)', luz: 'var(--tq-madera-clara)', pantalon: 'var(--tq-cafe-oscuro)', pelo: 'var(--tq-negro)', gorra: 'var(--tq-traje)' };
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(3, 9 + b, 10, 10, p.camisa) + R(3, 9 + b, 1, 9, p.luz) + R(12, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(3, 17 + b, 10, 1, 'var(--tq-tinta)', 'opacity=".5"') + R(2, 10 + b, 1, 7, p.luz);
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 3, p.pelo);
    if (p.gorra) s += R(4, 0 + b, 8, 2, p.gorra) + R(11, 1 + b, 3, 1, p.gorra);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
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
  function luz(g, pre, x, y, escala) {
    var hueco = g.q(pre + '-hueco'), esc = g.q(pre + '-esc');
    g.pos(hueco, x, y); esc.setAttribute('transform', 'scale(' + escala + ')');
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (escala * niv[n % niv.length]).toFixed(3) + ')'); });
  }

  /* ---------- el Modelo 299 de lado: fuselaje de metal, cuatro motores (dos al frente, dos detrás) ---------- */
  function avion() {
    var M = 'var(--tq-piedra)', L = 'var(--tq-papel)', S = 'var(--tq-piedra-oscura)', O = 'var(--tq-gris)';
    var s = '';
    // motores del lado lejano (más oscuros)
    s += R(13, 7, 7, 3, S, 'opacity=".8"') + R(26, 7, 7, 3, S, 'opacity=".8"');
    // cola: deriva alta y escalonada, estabilizador
    s += R(44, 2, 8, 5, M) + R(46, -2, 6, 4, M) + R(47, -5, 4, 3, M) + R(48, -6, 2, 1, M) + R(46, -2, 1, 9, L, 'opacity=".6"');
    s += R(43, 8, 14, 2, S) + R(43, 8, 14, 1, M);
    // fuselaje
    s += R(0, 6, 52, 6, M) + R(0, 6, 52, 1, L) + R(0, 11, 52, 1, S) + R(-3, 7, 3, 4, M) + R(-4, 8, 1, 2, 'var(--tq-vidrio)');
    s += R(-2, 7, 2, 1, 'var(--tq-vidrio)') + R(6, 5, 9, 2, 'var(--tq-vidrio)') + R(6, 5, 9, 1, L, 'opacity=".5"') + R(9, 5, 1, 2, O) + R(12, 5, 1, 2, O);
    for (var x = 18; x < 44; x += 4) s += R(x, 8, 2, 1, 'var(--tq-anil-gris)', 'opacity=".55"');
    // ala vista de canto
    s += R(12, 9, 24, 2, S) + R(12, 9, 24, 1, M);
    // motores del lado cercano, con hélice (raya vertical)
    [[9, 8], [23, 8]].forEach(function (m) {
      s += R(m[0], m[1], 9, 4, M) + R(m[0], m[1], 9, 1, L) + R(m[0], m[1] + 3, 9, 1, S) + R(m[0] - 1, m[1], 1, 4, 'var(--tq-cafe-oscuro)');
      s += '<g data-helice="1">' + R(m[0] - 2, m[1] - 4, 1, 12, O, 'opacity=".9"') + '</g>';
    });
    // tren de aterrizaje y rueda de cola
    s += R(14, 12, 2, 5, 'var(--tq-cafe-oscuro)') + R(12, 16, 6, 5, 'var(--tq-negro)') + R(14, 17, 2, 2, 'var(--tq-traje)');
    s += R(48, 12, 1, 3, 'var(--tq-cafe-oscuro)') + R(47, 15, 3, 2, 'var(--tq-negro)');
    return s;
  }

  /* ---------- escena 1: Seattle, el avión sale del hangar ---------- */
  function seattle() {
    var s = P.capa(0.25, cielo('c107-e1-c', -14, 40, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[8, 3], [34, 8], [60, 2], [92, 6], [124, 3], [152, 9], [178, 4], [-16, 7]]) + P.luna(140, 10));
    // montañas lejanas en un solo tono (una cumbre nevada)
    var mont = '';
    for (var i = 0; i < 260; i += 2) {
      var x = -40 + i, h = Math.max(1, Math.round(6 + 5 * Math.sin(i / 17) + 3 * Math.sin(i / 7)));
      if (x > 96 && x < 134) h += Math.round(18 - Math.abs(x - 115));
      mont += R(x, 40 - h, 2, h, 'var(--tq-morado-claro)', 'opacity=".55"');
      if (x > 108 && x < 122) mont += R(x, 40 - h, 2, 2, 'var(--tq-crema-suave)', 'opacity=".6"');
    }
    s += P.capa(0.5, mont);
    // hangar con bóveda y ventanales
    var hang = R(-40, 22, 108, 22, 'var(--tq-pared)') + R(-40, 22, 108, 1, 'var(--tq-gris)');
    for (var k = 0; k < 108; k += 2) { var hh = Math.round(6 * Math.sin(Math.PI * k / 107)); hang += R(-40 + k, 22 - hh, 2, hh, 'var(--tq-pared)'); }
    for (var v = -34; v < 60; v += 8) hang += R(v, 26, 5, 4, 'var(--tq-ventana)', 'opacity=".55"');
    hang += R(-10, 32, 56, 12, 'var(--tq-suelo)') + R(-10, 32, 56, 1, 'var(--tq-luz)', 'opacity=".5"');
    hang += R(70, 34, 30, 10, 'var(--tq-pared)') + R(74, 36, 4, 3, 'var(--tq-ventana)', 'opacity=".5"') + R(90, 36, 4, 3, 'var(--tq-ventana)', 'opacity=".5"');
    s += P.capa(0.8, hang);
    // plataforma
    var d = R(-40, 44, 260, 52, 'var(--tq-vacio)') + R(-40, 44, 260, 1, 'var(--tq-gris)');
    for (var y = 52; y < 96; y += 9) d += R(-40, y, 260, 1, 'var(--tq-suelo)');
    d += R(30, 79, 76, 2, 'var(--tq-sombra)', 'opacity=".5"');
    d += P.hot('avion', 'Tocar el avión', 24, 48, 92, 36, P.g('av', 34, 60, '<g transform="scale(1.3)">' + avion() + '</g>')) + P.flecha(68, 46);
    d += P.g('hud', 0, 0, marco(112, 52, 36, 16, 'MOTORES') + T(130, 64, '0', 8, 'var(--tq-luz)', 'middle', 'data-id="motores-n"'), 'opacity="0" pointer-events="none"');
    d += persona('meca', -18, 62, MECANICO);
    s += P.capa(1, d + velo('c107-e1-m', 40));
    // primer plano en los bordes: poste con farol y un carro de combustible
    s += P.capa(1.35, R(-40, 64, 5, 32, 'var(--tq-anil-gris)') + R(-42, 60, 9, 4, 'var(--tq-gris)') + R(-41, 61, 7, 2, 'var(--tq-luz)', 'opacity=".7"') +
      R(180, 78, 22, 10, 'var(--tq-salsa)', 'opacity=".85"') + R(180, 78, 22, 1, 'var(--tq-salsa-clara)') + R(183, 88, 4, 4, 'var(--tq-negro)') + R(195, 88, 4, 4, 'var(--tq-negro)'));
    return s;
  }

  /* ---------- escena 2: el vuelo sin escalas a Dayton ---------- */
  function vuelo() {
    var s = P.capa(0.25, cielo('c107-e2-c', -14, 70, 'var(--tq-noche)', 'var(--tq-cielo-bajo)') +
      P.estrellas([[4, 4], [22, 12], [48, 6], [70, 14], [98, 3], [126, 10], [150, 5], [176, 13], [-20, 9], [200, 6]]));
    var lejos = '', sd = 5;
    for (var x = -40; x < 220; x += 3) { sd = (sd * 1103515245 + 12345) >>> 0; if ((sd >>> 16) % 7 === 0) lejos += R(x, 66 + ((sd >>> 8) % 5), 1, 1, 'var(--tq-ventana)', 'opacity=".5"'); }
    s += P.capa(0.5, R(-40, 64, 260, 40, 'var(--tq-noche)') + lejos);
    var medio = R(-40, 74, 260, 30, 'var(--tq-suelo)');
    for (x = -36; x < 220; x += 18) medio += R(x, 74, 8, 1, 'var(--tq-gris)', 'opacity=".6"');
    s += P.capa(0.8, medio);
    // la ruta punteada de Seattle a Dayton
    var ruta = '';
    for (x = 18; x < 142; x += 4) ruta += R(x, 56 - Math.round(10 * Math.sin(Math.PI * (x - 18) / 124)), 2, 1, 'var(--tq-papel-sombra)', 'opacity=".7"');
    var d = ruta + R(14, 55, 4, 4, 'var(--tq-comal)') + T(16, 65, 'SEATTLE', 3.6, 'var(--tq-crema)') +
      R(142, 55, 4, 4, 'var(--tq-comal)') + T(144, 65, 'DAYTON', 3.6, 'var(--tq-crema)');
    d += P.hot('vuela', 'Tocar el avión para que cruce', 8, 36, 30, 20, P.g('av2', 12, 42, '<g transform="scale(0.45)">' + avion() + '</g>')) + P.flecha(23, 33);
    s += P.capa(1, d + velo('c107-e2-m', 30));
    s += P.capa(0, P.g('hud2', 0, 0, marco(6, 8, 48, 14, 'MILLAS') + T(30, 18, '0', 6, 'var(--tq-luz)', 'middle', 'data-id="millas"') +
      marco(118, 8, 36, 14, 'HORAS') + T(136, 18, '0', 6, 'var(--tq-luz)', 'middle', 'data-id="horas"')));
    return s;
  }

  /* ---------- escena 3: la cabina en Wright Field ---------- */
  function cabina() {
    var s = P.capa(0.25, cielo('c107-e3-c', -10, 40, 'var(--tq-cielo-bajo)', 'var(--tq-morado)'));
    s += P.capa(0.5, R(-40, 34, 260, 8, 'var(--tq-suelo)') + R(-40, 34, 260, 1, 'var(--tq-gris)') + R(-40, 38, 260, 1, 'var(--tq-papel-sombra)', 'opacity=".5"'));
    // marco de la cabina: parantes de las ventanas
    var mar = R(-40, -10, 260, 6, 'var(--tq-panel)') + R(-40, 42, 260, 6, 'var(--tq-panel)');
    [[-6, 4], [52, 4], [106, 4], [164, 4]].forEach(function (p) { mar += R(p[0], -10, p[1], 58, 'var(--tq-panel)') + R(p[0], -10, 1, 58, 'var(--tq-gris)'); });
    s += P.capa(0.8, mar);
    // tablero con relojes y controles
    var d = R(-40, 46, 260, 50, 'var(--tq-tinta)') + R(-40, 46, 260, 1, 'var(--tq-piedra-oscura)');
    for (var i = 0; i < 9; i++) { var cx = 16 + i * 15; d += P.disco(cx, 53, 4, 'var(--tq-panel)') + P.disco(cx, 53, 3, 'var(--tq-noche)') + R(cx, 51, 1, 2, 'var(--tq-crema)'); }
    // cuatro aceleradores al centro
    var acel = '';
    for (i = 0; i < 4; i++) acel += R(70 + i * 5, 62, 2, 10, 'var(--tq-piedra-oscura)') + R(69 + i * 5, 60, 4, 3, 'var(--tq-oro)');
    d += P.hot('acel', 'Tocar los aceleradores de los cuatro motores', 64, 56, 28, 20, acel) + P.flecha(78, 55);
    // controles de las hélices (izquierda), tren (derecha) y piloto automático (arriba al centro)
    var hel = ''; for (i = 0; i < 4; i++) hel += R(30 + i * 4, 66, 2, 6, 'var(--tq-papel-sombra)') + R(29 + i * 4, 64, 4, 2, 'var(--tq-anil)');
    d += P.hot('helice', 'Tocar los controles de las hélices', 26, 60, 22, 16, hel) + P.flecha(37, 59);
    d += P.hot('tren', 'Tocar la palanca del tren de aterrizaje', 106, 58, 16, 18, R(112, 62, 2, 10, 'var(--tq-piedra-oscura)') + R(110, 60, 6, 3, 'var(--tq-salsa)')) + P.flecha(113, 57);
    d += P.hot('auto', 'Tocar el panel del piloto automático', 126, 60, 22, 14, R(128, 62, 18, 9, 'var(--tq-panel)') + R(130, 64, 4, 2, 'var(--tq-comal)') + R(136, 64, 4, 2, 'var(--tq-anil)') + R(142, 64, 2, 2, 'var(--tq-salsa)')) + P.flecha(137, 59);
    // los dos pilotos vistos por detrás (cabeza y hombros), con respiración
    function espalda(id, x) {
      return P.g(id, x, 74, '<g data-resp="1">' + R(0, 6, 22, 16, 'var(--tq-anil)') + R(0, 6, 22, 1, 'var(--tq-cielo)') + R(21, 6, 1, 16, 'var(--tq-sombra)', 'opacity=".4"') +
        R(7, 0, 8, 7, 'var(--tq-cafe-oscuro)') + R(6, -1, 10, 3, 'var(--tq-traje)') + R(7, 5, 8, 2, 'var(--tq-piel)') + '</g>');
    }
    d += espalda('pil', 16) + espalda('cop', 118);
    d += P.g('etq', 0, 0, marco(52, 22, 56, 12, '') + T(80, 30, '', 4, 'var(--tq-luz)', 'middle', 'data-id="etq-t"'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c107-e3-m', 44));
    return s;
  }

  /* ---------- escena 4: la junta de oficiales y sus carpetas ---------- */
  var CARPETAS = [['estructura', 'ESTRUCTURA', 'estructura'], ['motores', 'MOTORES', 'motores'], ['helices', 'HELICES', 'hélices'], ['autopiloto', 'PILOTO|AUTOMATICO', 'piloto automático']];
  function junta() {
    var s = P.capa(0.25, R(-40, -10, 260, 70, 'var(--tq-noche)') + R(104, 4, 40, 26, 'var(--tq-ventana-noche)') +
      P.estrellas([[110, 9], [126, 14], [138, 8], [116, 24]]) + R(122, 4, 2, 26, 'var(--tq-noche)') + R(104, 16, 40, 2, 'var(--tq-noche)'));
    var muro = R(-40, -10, 140, 56, 'var(--tq-pared)');
    for (var y = -6; y < 46; y += 6) for (var x = -40 + ((y / 6) % 2) * 6; x < 100; x += 12) muro += R(x, y, 11, 5, 'var(--tq-ladrillo-oscuro)', 'opacity=".35"');
    muro += marco(18, 6, 40, 20, 'CALENDARIO') + T(38, 15, '30 OCT', 5, 'var(--tq-luz)') + T(38, 22, '1935', 4, 'var(--tq-crema)');
    s += P.capa(0.5, muro);
    s += P.capa(0.8, R(-40, 46, 260, 20, 'var(--tq-pared)', 'opacity=".9"') + R(-40, 46, 260, 1, 'var(--tq-piedra)', 'opacity=".4"'));
    var d = R(-40, 66, 260, 30, 'var(--tq-suelo)') + R(-40, 66, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += R(4, 54, 152, 5, 'var(--tq-madera)') + R(4, 54, 152, 1, 'var(--tq-madera-clara)') + R(10, 59, 4, 14, 'var(--tq-cafe-oscuro)') + R(146, 59, 4, 14, 'var(--tq-cafe-oscuro)');
    d += R(78, 36, 2, 18, 'var(--tq-piedra-oscura)') + R(72, 32, 14, 5, 'var(--tq-oro)') + R(74, 37, 10, 1, 'var(--tq-luz)');
    CARPETAS.forEach(function (c, i) {
      var x = 3 + i * 39, lin = c[1].split('|');
      var carp = R(x, 42, 38, 12, 'var(--tq-manila)') + R(x, 42, 38, 1, 'var(--tq-manila-clara)') + R(x + 2, 40, 12, 2, 'var(--tq-manila)');
      lin.forEach(function (t, k) { carp += T(x + 19, (lin.length === 1 ? 49.6 : 47.4) + k * 4.4, t, 3.6, 'var(--tq-comal-texto)'); });
      d += P.hot(c[0], 'Tocar la carpeta ' + c[2], x - 1, 37, 40, 18, carp) + P.flecha(x + 19, 34);
      d += P.g('s-' + c[0], 0, 0, R(x + 1, 31, 36, 7, 'var(--tq-salsa)', 'opacity=".9"') + R(x + 2, 32, 34, 5, 'var(--tq-crema)', 'opacity=".15"') + T(x + 19, 36.4, 'SIN FALLA', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    });
    s += P.capa(1, d + velo('c107-e4-m', 46));
    s += P.capa(1.35, R(-40, 70, 26, 26, 'var(--tq-cafe-oscuro)') + R(-40, 70, 26, 1, 'var(--tq-madera-clara)') + R(186, 20, 6, 76, 'var(--tq-cafe-oscuro)'));
    return s;
  }

  window.CASO = {
    id: '10.7',
    transiciones: { 1: 'mosaico', 2: 'barrido', 3: { tipo: 'iris', x: 80, y: 46 }, 4: 'titulo' },
    titulo: 'EL MODELO 299',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~40 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    aviso: 'El caso trata de un accidente aéreo real de 1935 en el que murieron dos personas. No mostramos el accidente ni a las víctimas.',
    despues: ['Abres el expediente aquí mismo, en la página.', 'Apuestas antes de leer el informe de la junta.', 'Firmas tu recomendación antes de saber qué pasó después.'],
    fuentes: [
      { t: 'Museo Nacional de la Fuerza Aérea de EE. UU.: comunicado del Departamento de Guerra (5 de julio de 1935)', u: 'https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/610003/model-299-press-release/',
        n: 'Cuatro motores Hornet, tren que se guarda en vuelo, hélices de velocidad constante y piloto automático.' },
      { t: 'Museo Nacional de la Fuerza Aérea de EE. UU.: hallazgos de la junta de oficiales (15 de noviembre de 1935)', u: 'https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/610002/model-299-crash/',
        n: 'El accidente del 30 de octubre de 1935 en Wright Field y las piezas que la junta descartó.' },
      { t: 'Air & Space Forces Magazine (2004): «When the Fortress Went Down»', u: 'https://www.airandspaceforces.com/article/1004fortress/',
        n: 'La competencia, el vuelo sin escalas de Seattle a Dayton (unas 2,100 millas en 9 horas y 3 minutos) y el rival de Douglas.' },
      { t: 'Base Aérea Hill: «Let’s remember Hill AFB namesake»', u: 'https://www.hill.af.mil/News/Article-Display/Article/838204/commentary-lets-remember-hill-afb-namesake/',
        n: 'El jefe de pruebas en vuelo había volado casi todos los aviones del Air Corps de 1918 a 1935.' }
    ],
    escenas: [
      { alt: 'De noche, un hangar con ventanales encendidos y montañas al fondo. En la plataforma, un avión plateado de cuatro motores; un mecánico camina hacia él. Al tocar el avión aparece un marcador: motores, 4.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: seattle,
        montar: function (g) {
          var visto = false;
          luz(g, 'c107-e1-m', 18, 30, 2.2);
          caminar(g, g.q('meca'), 18, null, 1);
          if (!g.reducir) g.cada(90, function (n) { [].forEach.call(g.qa('[data-helice]'), function (h, i) { h.setAttribute('opacity', (n + i) % 2 ? 0.4 : 1); }); });
          g.enTocar(function (id) {
            if (id !== 'avion' || visto) return; visto = true;
            g.contar(g.q('motores-n'), 0, 4, g.reducir ? 0 : 500);
            golpe(g, g.q('hud'), function () { g.decir('Cuatro motores. Su rival de Douglas en la competencia tiene dos.'); g.listo(); });
          });
        },
        lineas: [
          { t: 'Seattle, julio de 1935. Boeing saca de su hangar el Modelo 299.', al: function (g) {
            g.portada('1935', 'SEATTLE', function () { g.archivo('modelo-299-1935', { lado: 'der', ms: 4200 }); });
          } },
          { t: 'Es su bombardero para una competencia del Air Corps del Ejército.', al: function (g) { g.camara(16, 22, 128, 2600, g.E.sua); } },
          { t: 'Toca el avión.', al: function (g) { g.quitarArchivo(); g.sfx('pop'); } }
        ] },
      { alt: 'Cielo de noche sobre un mapa con una ruta punteada de Seattle a Dayton. Un avión pequeño espera en Seattle; al tocarlo cruza la ruta y dos marcadores cuentan hasta 2,100 millas y 9 horas.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: vuelo,
        montar: function (g) {
          var visto = false;
          luz(g, 'c107-e2-m', 80, 20, 2.4);
          g.enTocar(function (id) {
            if (id !== 'vuela' || visto) return; visto = true;
            var av = g.q('av2'), fin = function () {
              g.decir('Unas 2,100 millas sin escalas, cerca de 3,400 km, en unas nueve horas.'); g.listo();
            };
            g.contar(g.q('millas'), 0, 2100, g.reducir ? 0 : 2400, function (v) { return Math.round(v).toLocaleString('en-US'); });
            g.contar(g.q('horas'), 0, 9, g.reducir ? 0 : 2400);
            if (g.reducir) { g.pos(av, 128, 42); fin(); return; }
            g.sfx('whoosh');
            g.anim(2400, function (t) { var x = Math.round(12 + 116 * t); g.pos(av, x, Math.round(42 - 12 * Math.sin(Math.PI * t))); }, g.E.sua, function () {
              golpe(g, g.q('hud2'), fin);
            });
          });
        },
        lineas: [
          { t: 'El 20 de agosto vuela sin escalas de Seattle a Dayton, Ohio.', al: function (g) {
            g.archivo('comunicado-1935', { lado: 'centro', ms: 4200 }); g.camara(8, 4, 144, 2400, g.E.sua);
          } },
          { t: 'Ahí, en Wright Field, el Air Corps prueba a los competidores.', al: function () {} },
          { t: 'Toca el avión para que cruce.', al: function (g) { g.quitarArchivo(); g.sfx('pop'); } }
        ] },
      { alt: 'La cabina del avión vista desde atrás: dos pilotos frente a un tablero con relojes, cuatro aceleradores dorados, los controles de las hélices, la palanca del tren y el panel del piloto automático. Al tocar cada grupo aparece su nombre.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: cabina,
        montar: function (g) {
          var vistos = {};
          var NOM = { acel: ['4 ACELERADORES', 'Un acelerador por cada uno de los cuatro motores.'],
            helice: ['HELICES', 'Hélices que cambian el ángulo de sus palas en vuelo.'],
            tren: ['TREN', 'Un tren de aterrizaje que se guarda en vuelo.'],
            auto: ['PILOTO AUTO', 'Un piloto automático, en un bombardero de 1935.'] };
          luz(g, 'c107-e3-m', 80, 20, 2.4);
          if (!g.reducir) g.cada(1000, function (n) { [].forEach.call(g.qa('[data-resp]'), function (r, i) { r.setAttribute('transform', 'translate(0 ' + ((n + i) % 2) + ')'); }); });
          g.enTocar(function (id) {
            if (!NOM[id] || vistos[id]) return; vistos[id] = true;
            g.q('etq-t').textContent = NOM[id][0];
            golpe(g, g.q('etq'));
            if (Object.keys(vistos).length < 4) { g.decir(NOM[id][1]); return; }
            g.decir('Cuatro motores y todo lo nuevo, en una sola cabina.'); g.listo();
          });
        },
        lineas: [
          { t: 'En Wright Field lo vuelan los pilotos de pruebas del Air Corps.', al: function (g) { g.camara(10, 6, 140, 2400, g.E.sua); } },
          { t: 'Su jefe ha volado casi todos los aviones del Ejército desde 1918.', al: function () {} },
          { t: 'Toca lo nuevo de esta cabina.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una oficina de noche con un calendario en 30 de octubre de 1935. Sobre la mesa, bajo una lámpara, cuatro carpetas: estructura, motores, hélices y piloto automático. Al tocar cada una le cae un sello: sin falla.',
        interactiva: true,
        camara: { x: 6, y: 4, w: 144 },
        arte: junta,
        montar: function (g) {
          var vistos = {};
          luz(g, 'c107-e4-m', 79, 40, 2.2);
          g.enTocar(function (id) {
            var c = CARPETAS.filter(function (x) { return x[0] === id; })[0];
            if (!c || vistos[id]) return; vistos[id] = true;
            golpe(g, g.q('s-' + id), null, 'var(--tq-salsa-clara)');
            if (Object.keys(vistos).length < 4) return;
            g.espera(g.reducir ? 0 : 500, function () { g.decir('Ni la estructura, ni los motores, ni las hélices, ni el piloto automático.'); g.listo(); });
          });
        },
        lineas: [
          { t: 'El 30 de octubre, en plena evaluación, el 299 se estrella al despegar.', al: function () {} },
          { t: 'Una junta de oficiales revisa, pieza por pieza, qué falló.', al: function (g) { g.camara(0, 0, 160, 2400, g.E.sua); } },
          { t: 'Toca cada carpeta.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '10.7',
        lineas: ['La junta ya sabe qué pasó. Su informe está en el expediente.', 'Antes del siguiente despegue, alguien tiene que decidir qué cambia.', '¿Qué cambiarías para que el siguiente despegue no termine igual?']
      })
    ]
  };
})();
