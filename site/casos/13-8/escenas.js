/* Caso 13.8 (id 13.8 del temario: el caso de Google) · «La pila que no cabe» — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. El caso es mixto (docs/PAGINA_O_COLAB.md, reglas 2b y 2c): expediente, apuesta, las
   tarjetas y la fricción viven en caso.html; la herramienta, la consulta, su verificación, la firma y la revelación, en un
   cuaderno corto de Colab (backend).
   Hechos verificados (casos/staging/google-contar-la-web-2004.json): Dean y Ghemawat (OSDI '04, USENIX, pp. 137-150,
   presentado el 6 dic 2004): cientos de cálculos especiales sobre documentos descargados, código complejo para repartir y
   sobrevivir a fallas que tapaba una cuenta simple; máquinas de 2 a 4 GB de memoria, en clústeres de cientos o miles, donde
   las fallas son comunes; más de 20 terabytes de entrada para el índice; un grupo de prueba de unas 1,800 máquinas; primera
   versión en febrero de 2003.
   Prueba de spoiler: la intro no dice cómo resolvieron el problema ni nombra la herramienta; el título del artículo (que la
   nombra) va tapado en el material y fuera de las fuentes. No anima ningún reparto de tarjetas (eso lo hace el alumno en el
   caso). Sin víctimas.
   Dirección de arte: fondos tramados con capas y parallax, gente de 6 cuadros con sombra y reposo, una luz con penumbra
   por escena, marcos de HUD con odómetro y golpes con anticipación. */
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
  /* ladrillo aparejado en un <pattern>: hiladas de 3 y juntas alternas */
  function ladrillo(id) {
    return '<defs><pattern id="' + id + '" width="8" height="8" patternUnits="userSpaceOnUse">' +
      R(0, 0, 8, 8, 'var(--tq-ladrillo)') + R(0, 0, 8, 1, 'var(--tq-salsa-clara)', 'opacity=".25"') +
      R(0, 3, 8, 1, 'var(--tq-ladrillo-oscuro)') + R(0, 7, 8, 1, 'var(--tq-ladrillo-oscuro)') +
      R(3, 0, 1, 3, 'var(--tq-ladrillo-oscuro)') + R(7, 4, 1, 3, 'var(--tq-ladrillo-oscuro)') + '</pattern></defs>';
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
  var miles = function (v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    if (p.falda) s += R(5, 18 + b, 6, 8 - b, 'var(--tq-piel)') + R(4, 17 + b, 8, 5, p.falda);
    else s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(4, 9 + b, 8, 10, p.camisa) + R(4, 9 + b, 1, 9, p.luz) + R(11, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(3, 10 + b, 1, 7, p.luz);
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(4, 3 + b, 1, 4, p.pelo) + R(11, 3 + b, 1, 2, p.pelo) + R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 2, p.pelo);
    if (p.largo) s += R(3, 3 + b, 2, 7, p.pelo) + R(11, 3 + b, 2, 6, p.pelo);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    if (p.bolsa) s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(11 + BRAZO[k], 16 + b, 4, 4, p.bolsa) + R(12 + BRAZO[k], 15 + b, 2, 1, 'var(--tq-cafe)');
    else s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(12 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');
    var vis = k ? ' visibility="hidden"' : ' visibility="visible"';
    return '<g data-f="' + k + '"' + vis + '>' + s + '</g>';
  }
  /* señal sobre la cabeza: «!» (vuelve) o «?» (no se sabe) */
  function senal(id, tipo) {
    var c = 'var(--tq-comal)', s;
    if (tipo === '!') s = R(7, -11, 2, 5, c) + R(7, -4, 2, 2, c);
    else s = R(6, -11, 4, 1, c) + R(9, -10, 1, 2, c) + R(7, -8, 2, 1, c) + R(7, -7, 1, 1, c) + R(7, -4, 1, 2, c);
    var fondo = R(5, -12, 6, 10, 'var(--tq-panel)', 'opacity=".6"');
    return '<g data-id="' + id + '" opacity="0" pointer-events="none">' + fondo + s + '</g>';
  }
  function persona(id, x, y, p, extra) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k, p);
    s += senal(id + '-si', '!') + senal(id + '-no', '?');
    return P.g(id, x, y, s, extra);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* camina hasta x2 a 3 unidades por cuadro (los pies no patinan), frena y queda en reposo */
  function caminar(g, el, x2, fin) {
    var x = el._x, y = el._y, k = 0;
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    if (el._pausa) { clearInterval(el._pausa); el._pausa = null; }
    var id = g.cada(110, function () {
      x += 3; k = (k + 1) % 6;
      if (x >= x2) { clearInterval(id); g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { verCuadro(el, 0); reposo(g, el); if (fin) fin(); }); return; }
      g.pos(el, x, y); verCuadro(el, k);
    });
  }
  /* reposo: respira cada 2 s y parpadea cada 3 a 5 s, con fase propia */
  function reposo(g, el, fase) {
    if (g.reducir) return;
    var n = fase || 0, ojos = el.querySelectorAll('[data-ojos]'), sig = 3 + (n % 3);
    el._pausa = g.cada(1000, function () {
      n++;
      verCuadro(el, n % 2 ? 1 : 0);
      if (--sig <= 0) {
        sig = 3 + Math.floor(Math.random() * 3);
        [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 0); });
        g.espera(130, function () { [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 1); }); });
      }
    });
  }
  /* golpe: anticipación (sube y se encoge), caída, congelar, aplastar y estirar, polvo, sacudida y rebote */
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
  /* luz con penumbra: velo azulado con un hueco escalonado que se coloca sobre la fuente de luz */
  function velo(pre, r) {
    r = r || 34;
    var hueco = P.disco(0, 0, r, 'var(--tq-gris)') + P.disco(0, 0, Math.round(r * 0.74), 'var(--tq-pared)') + P.disco(0, 0, Math.round(r * 0.5), 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".6" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }
  /* recibo que sale de un negocio y sube (se recicla: uno por negocio) */

  /* ---------- piezas de este caso ---------- */
  var HOMBRE = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)' };
  var HOMBRE2 = { camisa: 'var(--tq-anil-gris)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-cafe-oscuro)', pelo: 'var(--tq-cafe-oscuro)' };
  var MUJER = { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', falda: 'var(--tq-anil-gris)', pelo: 'var(--tq-cafe-oscuro)', largo: true };
  /* un gabinete de servidores: marco, 8 unidades con su foco; los focos llevan data-led para parpadear */
  function gabinete(id, x, y, alto) {
    var n = Math.floor((alto - 6) / 6), s = R(x, y, 34, alto, 'var(--tq-tinta)') + R(x, y, 34, 1, 'var(--tq-anil-gris)') +
      R(x, y, 1, alto, 'var(--tq-anil-gris)') + R(x + 33, y, 1, alto, 'var(--tq-negro)');
    for (var u = 0; u < n; u++) {
      var yy = y + 3 + u * 6;
      s += R(x + 3, yy, 28, 5, 'var(--tq-gris)') + R(x + 3, yy, 28, 1, 'var(--tq-anil-gris)') + R(x + 5, yy + 2, 14, 1, 'var(--tq-panel)');
      s += R(x + 26, yy + 2, 2, 1, 'var(--tq-anil)', 'data-led="' + id + '"');
    }
    return s;
  }
  /* una hoja (página web) que sale de un gabinete */
  function hoja(id) {
    return P.g(id, 0, 0, R(0, 0, 7, 9, 'var(--tq-papel)') + R(0, 0, 7, 2, 'var(--tq-anil)') + R(1, 4, 5, 1, 'var(--tq-papel-sombra)') +
      R(1, 6, 4, 1, 'var(--tq-papel-sombra)'), 'opacity="0" pointer-events="none"');
  }
  function parpadeoLeds(g) {
    if (g.reducir) return;
    var leds = g.qa('[data-led]');
    g.cada(260, function () {
      for (var k = 0; k < 4; k++) { var l = leds[Math.floor(Math.random() * leds.length)]; if (l && !l._fijo) l.setAttribute('opacity', Math.random() < 0.5 ? 0.25 : 1); }
    });
  }

  /* ---------- escena 1: el pasillo de las máquinas ---------- */
  function pasillo() {
    var s = P.capa(0.25, cielo('c138-e1-c', -12, 30, 'var(--tq-noche)', 'var(--tq-panel)') + R(-40, 18, 260, 60, 'var(--tq-panel)'));
    var lejos = '';
    for (var x = -36; x < 200; x += 16) {
      lejos += R(x, 22, 13, 44, 'var(--tq-gris)', 'opacity=".45"');
      for (var k = 0; k < 6; k++) lejos += R(x + 9, 25 + k * 7, 1, 1, k % 2 ? 'var(--tq-anil)' : 'var(--tq-comal)', 'opacity=".6"');
    }
    s += P.capa(0.5, lejos);
    var piso = R(-40, 66, 260, 30, 'var(--tq-piedra-oscura)') + R(-40, 66, 260, 1, 'var(--tq-piedra)');
    for (var p = -40; p < 220; p += 12) piso += R(p, 67, 1, 29, 'var(--tq-papel-sombra)', 'opacity=".35"');
    piso += R(-40, 78, 260, 1, 'var(--tq-papel-sombra)', 'opacity=".35"') + R(-40, 88, 260, 1, 'var(--tq-papel-sombra)', 'opacity=".35"');
    s += P.capa(0.8, piso + R(-40, 4, 260, 3, 'var(--tq-gris)') + R(-40, 7, 260, 1, 'var(--tq-negro)'));
    var cerca = '';
    [12, 63, 114].forEach(function (x, i) {
      cerca += P.hot('g' + i, 'Tocar el gabinete de computadoras ' + (i + 1), x - 2, 12, 38, 56, gabinete('g' + i, x, 14, 52)) + P.flecha(x + 17, 9) + hoja('h' + i);
      cerca += R(x + 2, 66, 32, 2, 'var(--tq-sombra)', 'opacity=".5"');
    });
    s += P.capa(1, cerca + persona('tec', -24, 38, MUJER, 'pointer-events="none"') + velo('c138-e1-m', 40));
    s += P.capa(1.35, R(-20, -10, 8, 110, 'var(--tq-anil-gris)') + R(-13, -10, 1, 110, 'var(--tq-gris)') +
      R(172, -10, 8, 110, 'var(--tq-anil-gris)') + R(172, -10, 1, 110, 'var(--tq-cielo)', 'opacity=".4"'));
    return s;
  }

  /* ---------- escena 2: la oficina de los programas ---------- */
  function oficina() {
    var s = P.capa(0.3, R(-40, -12, 260, 80, 'var(--tq-pared)') + R(-40, 56, 260, 2, 'var(--tq-piedra)', 'opacity=".5"'));
    var ventana = R(54, 8, 52, 30, 'var(--tq-piedra)') + R(56, 10, 48, 26, 'var(--tq-noche)');
    for (var k = 0; k < 4; k++) ventana += R(59 + k * 12, 14, 9, 22, 'var(--tq-gris)') + R(65 + k * 12, 16, 1, 1, 'var(--tq-anil)') + R(65 + k * 12, 22, 1, 1, 'var(--tq-comal)');
    ventana += R(79, 10, 2, 26, 'var(--tq-piedra)');
    s += P.capa(0.6, ventana + P.g('falla', 0, 0, R(83, 15, 9, 6, 'var(--tq-salsa)', 'opacity=".8"'), 'opacity="0" pointer-events="none"'));
    var d = R(-40, 68, 260, 28, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    function escritorio(x, id, p) {
      var t = R(x, 54, 50, 5, 'var(--tq-madera)') + R(x, 54, 50, 1, 'var(--tq-madera-clara)') + R(x + 3, 59, 4, 10, 'var(--tq-cafe-oscuro)') + R(x + 43, 59, 4, 10, 'var(--tq-cafe-oscuro)');
      t += R(x + 26, 40, 20, 14, 'var(--tq-piedra)') + R(x + 28, 42, 16, 9, 'var(--tq-tinta)');
      for (var l = 0; l < 3; l++) t += R(x + 30, 44 + l * 2, 6 + (l * 5) % 8, 1, 'var(--tq-anil)', 'opacity=".9"');
      var torre = '';
      for (var h = 0; h < 9; h++) {
        var marca = 'data-torre="' + id + '"';
        if (h > 2) marca += ' opacity="0"';
        torre += R(x + 4, 51 - h * 2, 12, 2, h % 2 ? 'var(--tq-papel)' : 'var(--tq-papel-pliegue)', marca);
      }
      return t + torre + P.hot(id, 'Tocar al programador ' + (id === 'pA' ? 'de la izquierda' : 'de la derecha'), x + 14, 26, 22, 30,
        persona('q' + id, x + 16, 28, p, 'pointer-events="none"'));
    }
    d += escritorio(-4, 'pA', HOMBRE) + escritorio(112, 'pB', MUJER) + P.flecha(20, 22) + P.flecha(136, 22);
    s += P.capa(1, d + velo('c138-e2-m', 40));
    s += P.capa(1.35, R(-40, 86, 260, 10, 'var(--tq-piedra-oscura)') + R(-40, 86, 260, 1, 'var(--tq-gris)', 'opacity=".6"'));
    return s;
  }

  /* ---------- escena 3: la pila contra una máquina ---------- */
  var MARCAS = [['INDICE', 'TB'], ['MEMORIA', 'GB C/U'], ['PRUEBA', 'MAQUINAS']];
  function pila() {
    var s = P.capa(0.3, R(-40, -12, 260, 80, 'var(--tq-pared)'));
    var fondo = '';
    for (var c = 0; c < 10; c++) fondo += R(-36 + c * 22, 30, 16, 36, 'var(--tq-gris)', 'opacity=".4"');
    s += P.capa(0.6, fondo);
    var piso = R(-40, 68, 260, 28, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    s += P.capa(0.85, piso);
    var m = '';
    for (var h = 0; h < 14; h++) m += R(8 + (h % 3), 66 - (h + 1) * 3, 44 - (h % 2) * 3, 3, h % 2 ? 'var(--tq-papel)' : 'var(--tq-papel-pliegue)') + R(8 + (h % 3), 66 - (h + 1) * 3 + 2, 44, 1, 'var(--tq-papel-sombra)');
    m += R(118, 54, 18, 12, 'var(--tq-piedra)') + R(120, 56, 14, 8, 'var(--tq-tinta)') + R(124, 66, 6, 2, 'var(--tq-piedra-oscura)') + R(126, 59, 2, 1, 'var(--tq-anil)');
    MARCAS.forEach(function (q, i) {
      var x = 6 + i * 52;
      m += P.hot('m' + i, 'Tocar el marcador ' + ['del índice', 'de la memoria', 'de la prueba'][i], x - 2, 4, 48, 26,
        marco(x, 8, 44, 20, q[0]) + T(x + 22, 20, '?', 5, 'var(--tq-luz)', 'middle', 'data-id="v' + i + '"') + T(x + 22, 25, q[1], 3.6, 'var(--tq-papel-sombra)'));
    });
    m += P.g('nocabe', 0, 0, marco(56, 34, 60, 14) + T(86, 43.5, 'NO CABE', 5, 'var(--tq-salsa)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, m + velo('c138-e3-m', 46));
    return s;
  }

  /* ---------- escena 4: dos ingenieros y un pizarrón ---------- */
  function pizarron() {
    var s = P.capa(0.3, R(-40, -12, 260, 70, 'var(--tq-pared)') + R(-40, 54, 260, 3, 'var(--tq-piedra)', 'opacity=".5"'));
    s += P.capa(0.6, R(6, 6, 30, 22, 'var(--tq-noche)') + R(6, 6, 30, 1, 'var(--tq-piedra)') + R(20, 6, 2, 22, 'var(--tq-piedra)') +
      P.estrellas([[10, 10], [28, 14], [14, 22]]));
    var d = R(-40, 68, 260, 28, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    var piz = R(56, 10, 72, 40, 'var(--tq-piedra)') + R(58, 12, 68, 36, 'var(--tq-crema-suave)') + R(56, 50, 72, 2, 'var(--tq-piedra-oscura)');
    [[62, 18, 26], [62, 24, 18], [96, 18, 22], [98, 30, 16], [62, 38, 30]].forEach(function (r) { piz += R(r[0], r[1], r[2], 1, 'var(--tq-anil-gris)', 'opacity=".5"'); });
    piz += P.g('interroga', 0, 0, T(92, 37, '?', 12, 'var(--tq-salsa)'), 'opacity="0"');
    d += P.hot('piz', 'Tocar el pizarrón', 54, 8, 76, 46, piz) + P.flecha(92, 5);
    var cal = R(138, 14, 18, 20, 'var(--tq-papel)') + R(138, 14, 18, 5, 'var(--tq-salsa)') + R(141, 22, 12, 1, 'var(--tq-papel-sombra)') + R(141, 26, 12, 1, 'var(--tq-papel-sombra)');
    cal += P.g('fecha', 0, 0, R(136, 22, 22, 9, 'var(--tq-panel)') + T(147, 28.5, 'FEB 2003', 3.6, 'var(--tq-luz)'), 'opacity="0"');
    d += P.hot('cal', 'Tocar el calendario', 134, 10, 26, 28, cal) + P.flecha(147, 7);
    d += persona('jd', 34, 40, HOMBRE, 'pointer-events="none"') + persona('sg', 14, 40, HOMBRE2, 'pointer-events="none"');
    d += R(8, 58, 46, 4, 'var(--tq-madera)') + R(8, 58, 46, 1, 'var(--tq-madera-clara)') + R(12, 62, 3, 7, 'var(--tq-cafe-oscuro)') + R(47, 62, 3, 7, 'var(--tq-cafe-oscuro)');
    s += P.capa(1, d + velo('c138-e4-m', 38));
    return s;
  }

  window.CASO = {
    id: '13.8',
    transiciones: { 1: 'apagon', 2: 'mosaico', 3: { tipo: 'iris', x: 92, y: 30 }, 4: 'titulo' }, /* motor.js, TRANS */
    titulo: 'LA PILA QUE NO CABE',
    volver: '../../index.html',
    resolver: 'caso.html', mixto: true,
    duracionIntro: '~1 min',
    duracionCaso: '~15 min aquí y ~20 min en Colab',
    medios: 'medios.json',
    herramientas: ['Consultas SQL: agrupar, contar y cruzar tablas', 'Verificar con filas que entran y salen'],
    despues: ['Abres el expediente aquí mismo y apuestas antes de tocar nada.', 'Cuentas un texto real con tarjetas: primero tú solo, luego con ayudantes.',
      'Terminas en un cuaderno corto: la libreta de una taquería, tu verificación y tu firma.'],
    fuentes: [
      { t: 'Dean, J. y Ghemawat, S. (2004). OSDI \'04, USENIX, pp. 137-150', u: 'https://static.usenix.org/events/osdi04/tech/full_papers/dean/dean.pdf',
        n: 'Los cientos de programas especiales, las máquinas de 2 a 4 GB de memoria, los más de 20 terabytes del índice, el grupo de prueba de unas 1,800 máquinas y la primera versión de febrero de 2003. El título del artículo nombra lo que vas a descubrir: va completo en el cuaderno.' }
    ],
    escenas: [
      { alt: 'Un pasillo largo lleno de gabinetes de computadoras con focos que parpadean; una técnica camina entre ellos. Al tocar cada gabinete, sus focos se encienden y sale una página web.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: pasillo,
        montar: function (g) {
          var tocados = {}, hueco = g.q('c138-e1-m-hueco'), esc = g.q('c138-e1-m-esc');
          g.pos(hueco, 40, 20); esc.setAttribute('transform', 'scale(2.6)');
          parpadeo(g, esc, 2.6); parpadeoLeds(g);
          [0, 1, 2].forEach(function (i) { g.pos(g.q('h' + i), [25, 76, 127][i], 30); });
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^g\d$/.test(id) || tocados[i]) return;
            tocados[i] = true;
            g.qa('[data-led="g' + i + '"]').forEach(function (l) { l._fijo = true; l.setAttribute('fill', 'var(--tq-comal)'); l.setAttribute('opacity', 1); });
            var h = g.q('h' + i), x0 = [25, 76, 127][i];
            g.op(h, 1); g.sfx('tic');
            g.mover(h, x0, 2, g.reducir ? 0 : 900, g.E.sal, function () { g.anim(g.reducir ? 0 : 300, function (t) { g.op(h, 1 - t); }, g.E.lin); });
            var n = Object.keys(tocados).length;
            if (n < 3) { g.decir(['Una máquina, una parte de las páginas.', 'Otra máquina, otra parte.', ''][n - 1]); return; }
            g.decir('Ninguna tiene todas las páginas: cada una guarda un pedazo.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Google, 2003. Un programa descarga páginas web para el buscador.', al: function (g) {
            g.portada('GOOGLE 2003', 'LA PILA');
            var t = g.q('tec'); caminar(g, t, 176, function () { g.op(t, 0); });
          } },
          { t: 'Las guarda en miles de computadoras baratas, puestas en filas.', al: function (g) { g.camara(16, 8, 128, 2600, g.E.sua); } },
          { t: 'Toca tres computadoras.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'Una oficina de noche con dos programadores en sus escritorios y, por la ventana, el cuarto de las máquinas, donde una se enciende en rojo. Al tocar a cada programador, crece la pila de hojas de código en su escritorio y le aparece un signo de interrogación.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: oficina,
        montar: function (g) {
          var hecho = {}, hueco = g.q('c138-e2-m-hueco'), esc = g.q('c138-e2-m-esc');
          g.pos(hueco, 80, 26); esc.setAttribute('transform', 'scale(2.6)');
          parpadeo(g, esc, 2.6);
          reposo(g, g.q('qpA'), 0); reposo(g, g.q('qpB'), 1);
          g.enTocar(function (id) {
            if (hecho[id] || (id !== 'pA' && id !== 'pB')) return;
            hecho[id] = true;
            var hojas = g.qa('[data-torre="' + id + '"]');
            hojas.forEach(function (h, k) { if (k > 2) g.espera(g.reducir ? 0 : 120 * (k - 2), function () { h.setAttribute('opacity', 1); g.sfx('tic'); }); });
            var q = g.q('q' + id + '-no'); g.op(q, 1); g.pop(q, 300); g.sfx('pregunta');
            if (!(hecho.pA && hecho.pB)) { g.decir('Más hojas de código para la misma cuenta.'); return; }
            g.espera(g.reducir ? 0 : 900, function () { g.decir('Dos pilas de código, y la cuenta sigue enterrada abajo.'); g.listo(); });
          });
        },
        lineas: [
          { t: 'Cada pregunta nueva a esa pila pide su propio programa.', al: function (g) { g.camara(0, 10, 112, 2400, g.E.sua); } },
          { t: 'La cuenta suele ser sencilla. El código que la rodea, no.', al: function (g) { g.camara(48, 10, 112, 2400, g.E.sua); } },
          { t: 'Y con miles de máquinas, que alguna falle es lo normal.', al: function (g) {
            g.camara(0, 0, 160, 1600, g.E.sua);
            var f = g.q('falla');
            if (g.reducir) { g.op(f, 1); return; }
            g.anim(1400, function (t) { g.op(f, Math.round(t * 6) % 2 ? 1 : 0.3); }, g.E.lin, function () { g.op(f, 1); g.chispas(87, 18, { n: 8, color: 'var(--tq-comal)', v: 12, g: 8, vida: 400 }); });
          } },
          { t: 'Toca a los dos programadores.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una montaña de hojas a la izquierda y una computadora pequeña a la derecha. Arriba, tres marcadores: el índice pesa más de 20 terabytes, cada máquina tiene de 2 a 4 gigabytes de memoria y un grupo de prueba junta unas 1,800 máquinas. Al final cae un letrero: no cabe.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: pila,
        montar: function (g) {
          var tocados = {}, hueco = g.q('c138-e3-m-hueco'), esc = g.q('c138-e3-m-esc');
          g.pos(hueco, 80, 30); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4);
          var FIN = [function (el) { g.contar(el, 0, 20, g.reducir ? 0 : 1200, function (v) { return '+' + Math.round(v); }, g.E.sal); },
            function (el) { el.textContent = '2-4'; g.pop(el, 300); },
            function (el) { g.contar(el, 0, 1800, g.reducir ? 0 : 1400, miles, g.E.sal); }];
          var DICE = ['Más de 20 terabytes, solo para armar el índice.', 'De 2 a 4 gigabytes por máquina.', 'Unas 1,800 máquinas en el grupo de prueba del artículo.'];
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^m\d$/.test(id) || tocados[i]) return;
            tocados[i] = true; g.sfx('tic');
            FIN[i](g.q('v' + i));
            if (Object.keys(tocados).length < 3) { g.decir(DICE[i]); return; }
            g.espera(g.reducir ? 0 : 1500, function () {
              golpe(g, g.q('nocabe'), function () { g.decir('La pila es miles de veces más grande que la memoria de una máquina.'); g.listo(); }, 'var(--tq-salsa-clara)');
            });
          });
        },
        lineas: [
          { t: 'Las páginas para armar el índice pesan más de 20 terabytes.', al: function (g) { g.camara(0, 10, 128, 2200, g.E.sua); } },
          { t: 'Cada máquina tiene de 2 a 4 gigabytes de memoria.', al: function (g) { g.camara(32, 10, 128, 2000, g.E.sua); } },
          { t: 'Toca cada marcador.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'De noche, dos ingenieros junto a un escritorio, frente a un pizarrón y un calendario. Al tocar el pizarrón aparece un gran signo de interrogación; al tocar el calendario, la fecha: febrero de 2003. Encima se clava el encabezado de un artículo de 2004 con el título tapado.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: pizarron,
        montar: function (g) {
          var hecho = {}, hueco = g.q('c138-e4-m-hueco'), esc = g.q('c138-e4-m-esc');
          g.pos(hueco, 92, 28); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4);
          reposo(g, g.q('jd'), 0); reposo(g, g.q('sg'), 1);
          g.enTocar(function (id) {
            if (hecho[id] || (id !== 'piz' && id !== 'cal')) return;
            hecho[id] = true;
            if (id === 'piz') { var q = g.q('interroga'); g.op(q, 1); g.pop(q, 300); g.sfx('pregunta'); }
            else { var f = g.q('fecha'); g.op(f, 1); g.pop(f, 300); g.sfx('tic'); }
            if (!(hecho.piz && hecho.cal)) return;
            g.espera(g.reducir ? 0 : 700, function () { g.decir('Escrita en 2003, contada al mundo en 2004.'); g.listo(); });
          });
        },
        lineas: [
          { t: 'Dos ingenieros de Google, Jeffrey Dean y Sanjay Ghemawat, buscan otra salida.', al: function (g) { g.camara(0, 12, 112, 2400, g.E.sua); } },
          { t: 'En febrero de 2003 escriben la primera versión de su idea.', al: function (g) { g.camara(40, 6, 112, 2200, g.E.sua); } },
          { t: 'En diciembre de 2004 la presentan en un congreso de USENIX.', al: function (g) {
            g.camara(0, 0, 160, 1800, g.E.sua);
            g.archivo('encabezado-osdi-2004', { lado: 'centro', ms: 4600 });
          } },
          { t: 'Toca el pizarrón y el calendario.', al: function (g) { g.quitarArchivo(); g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '13.8',
        lineas: ['Una pila que no cabe, máquinas que fallan y preguntas sin fin.', 'Y alguien tiene que contar lo que hay adentro.',
          '¿Cómo cuentas algo que no cabe en una sola computadora?']
      })
    ]
  };
})();
