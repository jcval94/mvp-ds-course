/* Caso 6.10 (S18 del temario; id provisional) · «¿Sigue siendo cliente?» — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. El caso es mixto: expediente, apuesta, la libreta y la fricción viven en caso.html; la
   consulta, su verificación, la firma y la revelación, en un cuaderno corto de Colab (backend).
   Hechos verificados (casos/staging/sigue-siendo-cliente.json): Wübben y von Wangenheim (Journal of Marketing 72(3),
   mayo de 2008, 82-93) estudiaron los datos de una aerolínea global (146,961 clientes, 1999-2002), una tienda de ropa
   (46,793 clientes, 2003-2004) y la tienda de discos en línea CDNOW (23,570 clientes, 1997-1998); compararon lo que hacían
   los gerentes (lo supieron por entrevistas telefónicas con ocho responsables de clientes) con modelos estadísticos de la
   literatura de marketing que estiman cuatro parámetros (Goldstein y Gigerenzer, 2009). Los profesores eran dos.
   Prueba de spoiler: la intro no dice cómo decidían los gerentes, qué método acertó más ni nombra la herramienta del caso;
   el título del artículo (que adelanta el final) va tapado en el material y fuera de las fuentes. Sin víctimas.
   Dirección de arte: cielo tramado, capas con parallax, gente de 6 cuadros con sombra y reposo, una luz con penumbra por
   escena, marcos de HUD con odómetro y golpes con anticipación. */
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
  function recibo(id) {
    return P.g(id, 0, 0, R(0, 0, 6, 8, 'var(--tq-papel)') + R(0, 7, 6, 1, 'var(--tq-papel-sombra)') + R(1, 2, 4, 1, 'var(--tq-piedra)') +
      R(1, 4, 3, 1, 'var(--tq-piedra)'), 'opacity="0" pointer-events="none"');
  }

  /* ---------- escena 1: tres negocios en la misma calle, al anochecer ---------- */
  var CLIENTA = { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', falda: 'var(--tq-morado)', pelo: 'var(--tq-cafe-oscuro)', largo: true, bolsa: 'var(--tq-crema)' };
  var CLIENTE = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)' };
  function calle() {
    var s = P.capa(0.25, cielo('c610-e1-c', -12, 46, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[4, 4], [20, 10], [38, 3], [60, 9], [86, 4], [104, 8], [150, 6], [172, 10], [-16, 7]]) + P.luna(132, 10));
    var sil = '';
    [[-40, 16, 12], [-22, 12, 18], [-6, 18, 10], [14, 10, 22], [26, 16, 14], [46, 12, 20], [62, 18, 12], [82, 14, 24], [98, 16, 16],
     [116, 12, 20], [130, 18, 12], [150, 14, 22], [166, 16, 14], [184, 14, 18]].forEach(function (c) {
      sil += R(c[0], 48 - c[2], c[1], c[2] + 4, 'var(--tq-morado-claro)', 'opacity=".55"');
      if (c[2] > 15) sil += R(c[0] + 3, 50 - c[2], 2, 2, 'var(--tq-luz)', 'opacity=".5"');
    });
    s += P.capa(0.5, sil);
    // la banqueta y la calle (plano medio)
    var via = R(-40, 70, 260, 26, 'var(--tq-piedra-oscura)') + R(-40, 70, 260, 1, 'var(--tq-gris)', 'opacity=".5"');
    for (var x = -36; x < 220; x += 14) via += R(x, 82, 6, 1, 'var(--tq-papel-sombra)', 'opacity=".5"');
    s += P.capa(0.8, via);
    // los tres negocios (sujeto)
    var h = ladrillo('c610-e1-lad') + R(-40, 64, 260, 7, 'var(--tq-suelo)') + R(-40, 64, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    function local(x, letrero, color, i, vitrina) {
      var t = R(x, 26, 46, 38, 'url(#c610-e1-lad)') + R(x, 26, 2, 38, 'var(--tq-salsa-clara)', 'opacity=".35"') + R(x + 44, 26, 2, 38, 'var(--tq-ladrillo-oscuro)');
      t += R(x - 2, 22, 50, 6, color) + R(x - 2, 22, 50, 1, 'var(--tq-crema)', 'opacity=".5"') + R(x - 2, 27, 50, 1, 'var(--tq-sombra)', 'opacity=".5"');
      t += R(x + 4, 14, 38, 8, 'var(--tq-panel)') + R(x + 4, 14, 38, 1, 'var(--tq-piedra)') + T(x + 23, 20, letrero, 3.8, 'var(--tq-luz)');
      var v = R(x + 4, 32, 24, 22, 'var(--tq-ventana-noche)') + R(x + 4, 32, 24, 1, 'var(--tq-piedra)') + R(x + 4, 53, 24, 2, 'var(--tq-piedra)') + vitrina;
      v += P.g('luz' + i, 0, 0, R(x + 4, 33, 24, 20, 'var(--tq-luz)', 'opacity=".35"') + R(x + 1, 64, 30, 3, 'var(--tq-luz)', 'opacity=".25"'), 'opacity="0" pointer-events="none"');
      var puerta = R(x + 31, 36, 12, 28, 'var(--tq-piedra-oscura)') + R(x + 32, 38, 10, 26, 'var(--tq-ventana-noche)') + R(x + 40, 50, 1, 2, 'var(--tq-oro)');
      return P.hot('n' + i, 'Tocar el negocio: ' + ['la aerolínea', 'la tienda de ropa', 'la tienda de discos en internet'][i], x - 2, 12, 50, 54, t + v + puerta) + P.flecha(x + 23, 8) + recibo('rec' + i);
    }
    // vitrinas: un avión, una camisa en su gancho, una pantalla con un disco
    var avion = R(9, 42, 16, 3, 'var(--tq-crema)') + R(15, 38, 4, 11, 'var(--tq-crema)') + R(9, 40, 2, 4, 'var(--tq-crema)') + R(24, 43, 2, 1, 'var(--tq-anil)');
    var camisa = R(64, 36, 8, 1, 'var(--tq-gris)') + R(67, 35, 2, 1, 'var(--tq-gris)') + R(62, 37, 12, 4, 'var(--tq-salsa)') + R(64, 41, 8, 9, 'var(--tq-salsa)') + R(67, 37, 2, 2, 'var(--tq-crema)');
    var pantalla = R(112, 36, 18, 13, 'var(--tq-piedra)') + R(113, 37, 16, 10, 'var(--tq-tinta)') + P.disco(121, 42, 4, 'var(--tq-papel-sombra)') + R(120, 41, 2, 2, 'var(--tq-tinta)') + R(118, 49, 6, 3, 'var(--tq-piedra)');
    h += local(4, 'VUELOS', 'var(--tq-anil)', 0, avion) + local(56, 'ROPA', 'var(--tq-salsa)', 1, camisa) + local(108, 'DISCOS .COM', 'var(--tq-comal)', 2, pantalla);
    s += P.capa(1, h + persona('pas', -24, 38, CLIENTA, 'pointer-events="none"') + velo('c610-e1-m'));
    var farol = function (x) { return R(x + 3, 30, 2, 66, 'var(--tq-anil-gris)') + R(x, 26, 8, 4, 'var(--tq-anil-gris)') + R(x + 1, 30, 6, 1, 'var(--tq-luz)') + R(x + 3, 30, 1, 66, 'var(--tq-gris)', 'opacity=".5"'); };
    s += P.capa(1.35, farol(-16) + farol(168));
    return s;
  }

  /* ---------- escena 2: la puerta de una tienda; la gente entra y sale ---------- */
  var GENTE = [
    { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)' },
    { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', falda: 'var(--tq-anil-gris)', pelo: 'var(--tq-cafe-oscuro)', largo: true, bolsa: 'var(--tq-crema)' },
    { camisa: 'var(--tq-anil-gris)', luz: 'var(--tq-gris)', pantalon: 'var(--tq-cafe-oscuro)', pelo: 'var(--tq-cafe)' },
    { camisa: 'var(--tq-rosa)', luz: 'var(--tq-crema)', falda: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', largo: true }
  ];
  var VUELVE = [true, true, false, true];
  function puerta() {
    var s = P.capa(0.25, cielo('c610-e2-c', -12, 30, 'var(--tq-noche)', 'var(--tq-ventana-noche)') + P.estrellas([[10, 4], [44, 8], [92, 3], [140, 7], [176, 5]]));
    s += P.capa(0.5, R(-40, 14, 260, 18, 'var(--tq-morado)') + R(-40, 12, 60, 4, 'var(--tq-morado)') + R(100, 10, 80, 6, 'var(--tq-morado)'));
    var t = ladrillo('c610-e2-lad') + R(-40, 20, 260, 50, 'url(#c610-e2-lad)') + R(-40, 20, 260, 2, 'var(--tq-ladrillo-oscuro)');
    t += R(-40, 70, 260, 26, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    for (var x = -36; x < 220; x += 12) t += R(x, 71, 1, 25, 'var(--tq-piedra-oscura)', 'opacity=".5"');
    t += R(4, 30, 70, 30, 'var(--tq-ventana)') + R(4, 30, 70, 1, 'var(--tq-piedra)') + R(38, 30, 2, 30, 'var(--tq-piedra-oscura)') + R(4, 59, 70, 2, 'var(--tq-piedra)');
    for (var k = 0; k < 6; k++) t += R(8 + k * 11, 36, 6, 12, k % 2 ? 'var(--tq-salsa)' : 'var(--tq-anil-gris)') + R(9 + k * 11, 34, 4, 1, 'var(--tq-gris)');
    t += R(116, 30, 24, 40, 'var(--tq-piedra-oscura)') + R(118, 32, 20, 38, 'var(--tq-ventana)') + R(127, 32, 2, 38, 'var(--tq-piedra-oscura)') + R(130, 50, 2, 3, 'var(--tq-oro)');
    t += R(86, 24, 26, 10, 'var(--tq-panel)') + R(86, 24, 26, 1, 'var(--tq-piedra)') + T(99, 31, 'ABIERTO', 3.8, 'var(--tq-luz)');
    s += P.capa(0.8, t);
    var gente = '';
    [8, 34, 58, 84].forEach(function (x, i) {
      gente += P.hot('c' + i, 'Tocar al cliente ' + (i + 1), x - 2, 40, 20, 34, persona('p' + i, x, 42, GENTE[i]));
      gente += P.g('fl' + i, 0, 0, P.flecha(x + 8, 34));
    });
    s += P.capa(1, R(114, 70, 28, 3, 'var(--tq-luz)', 'opacity=".3"') + gente + velo('c610-e2-m', 40));
    s += P.capa(1.35, R(-40, 86, 260, 10, 'var(--tq-piedra-oscura)') + R(-40, 86, 260, 1, 'var(--tq-gris)', 'opacity=".6"') +
      R(150, 40, 3, 50, 'var(--tq-anil-gris)') + R(146, 36, 11, 5, 'var(--tq-anil-gris)') + R(147, 41, 9, 1, 'var(--tq-luz)'));
    return s;
  }

  /* ---------- escena 3: el archivo de clientes y tres marcadores ---------- */
  var CUENTAS = [['AEROLINEA', 146961], ['ROPA', 46793], ['DISCOS', 23570]];
  function archivo() {
    var s = P.capa(0.3, R(-40, -12, 260, 80, 'var(--tq-pared)'));
    var fondo = '';
    for (var c = 0; c < 9; c++) {
      var x = -30 + c * 24;
      fondo += R(x, 10, 20, 58, 'var(--tq-piedra-oscura)') + R(x, 10, 20, 1, 'var(--tq-piedra)') + R(x + 19, 10, 1, 58, 'var(--tq-sombra)');
      for (var d = 0; d < 4; d++) fondo += R(x + 2, 13 + d * 14, 16, 12, 'var(--tq-gris)') + R(x + 2, 13 + d * 14, 16, 1, 'var(--tq-papel-sombra)') + R(x + 8, 18 + d * 14, 4, 2, 'var(--tq-piedra)');
    }
    s += P.capa(0.6, fondo);
    var piso = R(-40, 68, 260, 28, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    for (var p = 0; p < 18; p++) piso += R(-30 + p * 14, 74 + (p % 3) * 6, 4, 3, 'var(--tq-papel)', 'opacity=".7"');
    s += P.capa(0.85, piso);
    var hud = '';
    CUENTAS.forEach(function (q, i) {
      var x = 6 + i * 52;
      hud += P.hot('m' + i, 'Tocar el marcador de ' + ['la aerolínea', 'la tienda de ropa', 'la tienda de discos'][i], x - 2, 26, 48, 28,
        marco(x, 30, 44, 22, q[0]) + T(x + 22, 43, '0', 5, 'var(--tq-luz)', 'middle', 'data-id="v' + i + '"') + T(x + 22, 49, 'CLIENTES', 3.6, 'var(--tq-papel-sombra)'));
      hud += P.flecha(x + 22, 20);
    });
    hud += P.g('preg', 0, 0, marco(40, 58, 80, 14) + T(80, 67, 'CUANTOS SIGUEN?', 4.4, 'var(--tq-comal)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, hud + velo('c610-e3-m', 44));
    return s;
  }

  /* ---------- escena 4: la costumbre del gerente contra el pizarrón ---------- */
  function duelo() {
    var s = P.capa(0.3, R(-40, -12, 260, 70, 'var(--tq-pared)') + R(-40, 52, 260, 4, 'var(--tq-piedra)', 'opacity=".5"'));
    s += P.capa(0.6, R(56, 4, 48, 26, 'var(--tq-ventana-noche)') + R(56, 4, 48, 1, 'var(--tq-piedra)') + R(79, 4, 2, 26, 'var(--tq-piedra)') +
      P.estrellas([[62, 9], [72, 16], [90, 8], [98, 20]]));
    var d = R(-40, 70, 260, 26, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    // el escritorio del gerente, con su monitor y la nota pegada
    d += persona('ger', 14, 40, { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)' }, 'pointer-events="none"');
    d += R(-6, 58, 64, 5, 'var(--tq-madera)') + R(-6, 58, 64, 1, 'var(--tq-madera-clara)') + R(-2, 63, 4, 9, 'var(--tq-cafe-oscuro)') + R(50, 63, 4, 9, 'var(--tq-cafe-oscuro)');
    d += R(32, 42, 22, 16, 'var(--tq-piedra)') + R(34, 44, 18, 11, 'var(--tq-tinta)') + R(40, 56, 6, 2, 'var(--tq-piedra)');
    for (var l = 0; l < 3; l++) d += R(36, 46 + l * 3, 8 + (l * 5) % 9, 1, 'var(--tq-anil)', 'opacity=".8"');
    var nota = R(46, 38, 12, 11, 'var(--tq-oro)') + R(46, 48, 12, 1, 'var(--tq-comal-texto)', 'opacity=".4"') +
      P.g('notaq', 0, 0, T(52, 45.5, '?', 5, 'var(--tq-comal-texto)')) + P.g('notax', 0, 0, T(52, 45.5, '???', 3.8, 'var(--tq-salsa)'), 'opacity="0"');
    d += P.hot('nota', 'Tocar la nota pegada en el monitor del gerente', 43, 35, 18, 17, nota) + P.flecha(52, 31);
    d += R(-4, 50, 8, 8, 'var(--tq-piedra-oscura)') + R(-2, 44, 2, 6, 'var(--tq-piedra-oscura)') + R(-5, 41, 8, 4, 'var(--tq-oro)') + R(-4, 45, 6, 1, 'var(--tq-luz)');
    // el pizarrón de los académicos
    var piz = R(98, 14, 60, 34, 'var(--tq-madera)') + R(100, 16, 56, 30, 'var(--tq-tinta)') + R(100, 16, 56, 1, 'var(--tq-panel)');
    [[104, 21, 22], [104, 27, 30], [110, 33, 18], [104, 39, 26], [134, 21, 16], [136, 33, 14]].forEach(function (r) { piz += R(r[0], r[1], r[2], 1, 'var(--tq-papel-sombra)'); });
    [[106, 23], [118, 29], [130, 23], [140, 35]].forEach(function (p, i) {
      piz += P.g('par' + i, 0, 0, R(p[0], p[1], 6, 6, 'var(--tq-comal)') + R(p[0] + 1, p[1] + 1, 4, 4, 'var(--tq-panel)') + R(p[0] + 2, p[1] + 2, 2, 2, 'var(--tq-comal)'), 'opacity=".25"');
    });
    piz += R(98, 48, 60, 2, 'var(--tq-madera-clara)');
    d += P.hot('piz', 'Tocar el pizarrón con el modelo estadístico', 96, 12, 64, 40, piz) + P.flecha(128, 8);
    d += persona('pr1', 104, 40, { camisa: 'var(--tq-crema-suave)', luz: 'var(--tq-blanco)', pantalon: 'var(--tq-anil-gris)', pelo: 'var(--tq-gris)' }, 'pointer-events="none"');
    d += persona('pr2', 132, 40, { camisa: 'var(--tq-morado-claro)', luz: 'var(--tq-crema-suave)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)' }, 'pointer-events="none"');
    s += P.capa(1, d + velo('c610-e4-m', 34));
    s += P.capa(0, P.g('hudp', 0, 0, marco(112, 54, 44, 14, 'PARAMETROS') + T(134, 64, '0', 5, 'var(--tq-luz)', 'middle', 'data-id="npar"')) +
      P.g('vs', 0, 0, R(70, 40, 20, 12, 'var(--tq-salsa)') + R(70, 40, 20, 1, 'var(--tq-salsa-clara)') + R(71, 52, 20, 1, 'var(--tq-sombra)') +
        T(80.5, 49, 'VS', 5.4, 'var(--tq-sombra)') + T(80, 48.5, 'VS', 5.4, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"'));
    return s;
  }

  window.CASO = {
    id: '6.10',
    transiciones: { 1: 'puerta', 2: 'mosaico', 3: { tipo: 'iris', x: 80, y: 45 }, 4: 'titulo' }, /* motor.js, TRANS */
    titulo: '¿SIGUE SIENDO CLIENTE?',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~15 min aquí y ~20 min en Colab',
    medios: 'medios.json',
    herramientas: ['Consultas SQL: agrupar y contar', 'Verificar con filas que entran y salen'],
    despues: ['Abres el expediente aquí mismo y apuestas antes de ver datos.', 'Miras la libreta de una taquería y cuentas a mano.',
      'Terminas en un cuaderno corto: la consulta, su verificación y tu firma.'],
    fuentes: [
      { t: 'Wübben, M. y von Wangenheim, F. (2008). Journal of Marketing 72(3): 82-93', u: 'https://www.researchgate.net/publication/228654100',
        n: 'Los tres negocios y sus clientes: una aerolínea global (146,961, de 1999 a 2002), una tienda de ropa (46,793, de 2003 a 2004) y CDNOW (23,570, de 1997 a 1998); las entrevistas con los gerentes. El título del artículo adelanta el final: va completo en el cuaderno.' },
      { t: 'Goldstein, D. G. y Gigerenzer, G. (2009). International Journal of Forecasting', u: 'https://www.dangoldstein.com/papers/GoldsteinGigerenzer_FastFrugalForecasting_IJF09.proof.pdf',
        n: 'Los modelos estadísticos de la literatura de marketing que se compararon estiman cuatro parámetros.' },
      { t: 'Hardie, B. Notes on the CDNOW Master Data Set', u: 'https://brucehardie.com/notes/026',
        n: 'Los 23,570 clientes de CDNOW: quienes hicieron su primera compra en el primer trimestre de 1997, seguidos hasta junio de 1998.' }
    ],
    escenas: [
      { alt: 'Una calle al anochecer con tres negocios en fila: una oficina de vuelos con un avión en la vitrina, una tienda de ropa con una camisa colgada y una tienda de discos por internet con una pantalla que muestra un disco. Una clienta con bolsa pasa caminando. Al tocar cada negocio, su vitrina se ilumina y sale un recibo.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: calle,
        montar: function (g) {
          var tocados = {}, hueco = g.q('c610-e1-m-hueco'), esc = g.q('c610-e1-m-esc');
          g.pos(hueco, 80, 44); esc.setAttribute('transform', 'scale(1.9)');
          parpadeo(g, esc, 1.9);
          [0, 1, 2].forEach(function (i) { g.pos(g.q('rec' + i), [20, 72, 124][i], 40); });
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^n\d$/.test(id) || tocados[i]) return;
            tocados[i] = true;
            g.aparecer(g.q('luz' + i), 300);
            var r = g.q('rec' + i), x0 = [20, 72, 124][i];
            g.op(r, 1); g.sfx('moneda');
            g.mover(r, x0, 4, g.reducir ? 0 : 900, g.E.sal, function () { g.anim(g.reducir ? 0 : 300, function (t) { g.op(r, 1 - t); }, g.E.lin); });
            var n = Object.keys(tocados).length;
            if (n < 3) { g.decir(['Un boleto de avión, anotado.', 'Una camisa, anotada.', 'Un disco, anotado.'][i]); return; }
            g.decir('Cada compra queda anotada, con fecha y cliente.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Entre 1997 y 2004, tres negocios anotan cada compra de cada cliente.', al: function (g) { g.portada('1997-2004', 'TRES NEGOCIOS'); } },
          { t: 'Una aerolínea, una tienda de ropa y una tienda de discos en internet.', al: function (g) {
            g.camara(12, 6, 128, 2600, g.E.sua);
            var pas = g.q('pas');
            caminar(g, pas, 172, function () { g.op(pas, 0); });
          } },
          { t: 'Toca cada negocio.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'De noche, frente a una tienda con la puerta iluminada, esperan cuatro clientes. Al tocar a uno, le aparece un signo de admiración y entra a la tienda, o un signo de interrogación y se desvanece poco a poco, sin despedirse.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: puerta,
        montar: function (g) {
          var tocados = {}, hueco = g.q('c610-e2-m-hueco'), esc = g.q('c610-e2-m-esc');
          g.pos(hueco, 128, 50); esc.setAttribute('transform', 'scale(2)');
          parpadeo(g, esc, 2);
          [0, 1, 2, 3].forEach(function (i) { reposo(g, g.q('p' + i), i); });
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^c\d$/.test(id) || tocados[i]) return;
            tocados[i] = true;
            g.op(g.q('fl' + i), 0);
            var p = g.q('p' + i);
            if (VUELVE[i]) {
              var si = g.q('p' + i + '-si'); g.op(si, 1); g.pop(si, 300); g.sfx('ok');
              caminar(g, p, 118, function () { g.anim(g.reducir ? 0 : 500, function (t) { g.op(p, 1 - t); }, g.E.lin); });
            } else {
              var no = g.q('p' + i + '-no'); g.op(no, 1); g.pop(no, 300); g.sfx('pregunta');
              g.anim(g.reducir ? 0 : 2400, function (t) { g.op(p, 1 - 0.8 * t); }, g.E.lin);
            }
            var n = Object.keys(tocados).length;
            if (n < 3) { g.decir(VUELVE[i] ? 'Este vuelve.' : '¿Y este? Nadie sabe si regresará.'); return; }
            g.decir('Unos entran otra vez. Otros se borran sin hacer ruido.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Nadie firma un contrato: un cliente compra y se va.', al: function (g) { g.camara(16, 10, 128, 2400, g.E.sua); } },
          { t: 'Algunos vuelven cada semana; otros, cada varios meses.', al: function (g) { g.camara(0, 0, 160, 2000, g.E.sua); } },
          { t: 'Y algunos no vuelven nunca, sin avisar que se fueron.', al: function (g) { g.sfx('pregunta'); } },
          { t: 'Toca a tres clientes.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una sala de archivo con muebles de cajones y papeles en el piso. Tres marcadores dicen cuántos clientes tiene cada negocio: la aerolínea 146,961, la tienda de ropa 46,793 y la tienda de discos 23,570. Al final cae un letrero: ¿cuántos siguen?',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: archivo,
        montar: function (g) {
          var tocados = {}, hueco = g.q('c610-e3-m-hueco'), esc = g.q('c610-e3-m-esc');
          g.pos(hueco, 80, 30); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4);
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^m\d$/.test(id) || tocados[i]) return;
            tocados[i] = true; g.sfx('tic');
            g.contar(g.q('v' + i), 0, CUENTAS[i][1], g.reducir ? 0 : 1400, miles, g.E.sal);
            if (Object.keys(tocados).length < 3) return;
            g.espera(g.reducir ? 0 : 1500, function () {
              golpe(g, g.q('preg'), function () {
                g.decir('Todos compraron alguna vez. ¿Cuántos van a volver?');
                g.listo();
              });
            });
          });
        },
        lineas: [
          { t: 'Los datos de la aerolínea cubren 146,961 clientes.', al: function (g) { g.camara(0, 10, 144, 2200, g.E.sua); } },
          { t: 'Los de la ropa, 46,793; los de los discos, 23,570.', al: function () {} },
          { t: 'Toca cada marcador.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'Una oficina de noche. A la izquierda, un gerente junto a su escritorio, con una nota amarilla pegada en el monitor. A la derecha, dos profesores frente a un pizarrón con fórmulas. Al tocar el pizarrón se encienden cuatro parámetros en un marcador; al tocar la nota, solo aparecen signos de interrogación. Entre los dos cae un letrero: VS.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: duelo,
        montar: function (g) {
          var hecho = {}, hueco = g.q('c610-e4-m-hueco'), esc = g.q('c610-e4-m-esc');
          g.pos(hueco, -1, 44); esc.setAttribute('transform', 'scale(2.2)');
          parpadeo(g, esc, 2.2);
          reposo(g, g.q('ger'), 0); reposo(g, g.q('pr1'), 1); reposo(g, g.q('pr2'), 2);
          g.op(g.q('hudp'), 0);
          function ambos() {
            if (!(hecho.piz && hecho.nota)) return;
            golpe(g, g.q('vs'), function () { g.decir('Mismos clientes, dos maneras de decidir.'); g.listo(); }, 'var(--tq-salsa-clara)');
          }
          g.enTocar(function (id) {
            if (hecho[id] || (id !== 'piz' && id !== 'nota')) return;
            hecho[id] = true;
            if (id === 'piz') {
              var hud = g.q('hudp'), n = g.q('npar'); g.op(hud, 1);
              [0, 1, 2, 3].forEach(function (i) {
                g.espera(g.reducir ? 0 : 260 * (i + 1), function () { g.op(g.q('par' + i), 1); n.textContent = String(i + 1); g.sfx('tic'); });
              });
              g.espera(g.reducir ? 0 : 1300, function () { g.decir('Cuatro parámetros que estimar, cliente por cliente.'); ambos(); });
            } else {
              g.op(g.q('notaq'), 0); g.op(g.q('notax'), 1); g.pop(g.q('notax'), 300);
              var ex = g.q('ger-no'); g.op(ex, 1); g.pop(ex, 300); g.sfx('pregunta');
              g.espera(g.reducir ? 0 : 500, function () { g.decir('La costumbre del gerente: la abrirás en el caso.'); ambos(); });
            }
          });
        },
        lineas: [
          { t: 'Los gerentes deciden quién sigue con una costumbre del oficio.', al: function (g) { g.camara(0, 10, 112, 2400, g.E.sua); } },
          { t: 'Las revistas académicas proponen un modelo de cuatro parámetros.', al: function (g) { g.camara(48, 10, 112, 2400, g.E.sua); } },
          { t: 'Dos profesores los ponen a competir y publican el resultado en 2008.', al: function (g) {
            g.camara(0, 0, 160, 1800, g.E.sua);
            g.archivo('encabezado-jm-2008', { lado: 'centro', ms: 4600 });
          } },
          { t: 'Toca el pizarrón y la nota del monitor.', al: function (g) { g.quitarArchivo(); g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '6.10',
        lineas: ['Cada negocio decide a quién seguirle mandando ofertas.', 'Errar cuesta: molestas a quien se fue o pierdes a quien seguía.',
          '¿Cómo sabes que un cliente se fue, si nunca se despidió?']
      })
    ]
  };
})();
