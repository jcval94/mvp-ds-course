/* Caso 8.4 · «El premio de Netflix» — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. El caso es mixto: expediente, apuesta, las primeras calificaciones de una película y las
   que no había visto viven en caso.html; entrenar y medir los dos sistemas, la cuenta del asistente, la firma y la
   revelación, en un cuaderno corto de Colab (backend).
   Hechos verificados (casos/staging/netflix-prize.json): Netflix lanzó el concurso en octubre de 2006; rentaba películas
   por una cuota mensual y las mandaba por correo (Bennett y Lanning, 2007); publicó 100,480,507 calificaciones de 480,189
   clientes a 17,770 películas (Feuerverger y otros, 2012); Cinematch tenía 0.9525 de error en test y la meta era 0.8572
   (reglas); premio de un millón de dólares; avances: 0.8723 en 2007 (8.4 % menos que 0.9525), 0.8627 en 2008 (9.4 %);
   ganador, 0.8567 (10.06 %), entregado el 21 de septiembre de 2009 a un equipo de siete personas; más de 40,000 equipos de
   186 países (boletín de Netflix de ese día).
   Prueba de spoiler: la intro no dice qué hizo Netflix con el ganador, cuánto costaba ni cuántos modelos mezclaba, y no
   nombra la herramienta del caso. Sin víctimas.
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
  /* marco de HUD con bisel (luz arriba a la izquierda), remaches, scanlines y cartucho */
  function marco(x, y, w, h, cartucho) {
    var s = R(x, y, w, h, 'var(--tq-panel)') + R(x, y, w, 1, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-piedra)') +
      R(x, y + h - 1, w, 1, 'var(--tq-sombra)') + R(x + w - 1, y, 1, h, 'var(--tq-sombra)');
    [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].forEach(function (p) { s += R(p[0], p[1], 1, 1, 'var(--tq-oro)'); });
    for (var yy = y + 3; yy < y + h - 2; yy += 2) s += R(x + 2, yy, w - 4, 1, 'var(--tq-tinta)', 'opacity=".5"');
    if (cartucho) s += R(x + 3, y - 4, cartucho.length * 3 + 6, 5, 'var(--tq-comal)') + T(x + 6, y - 0.6, cartucho, 3.6, 'var(--tq-comal-texto)', 'start');
    return s;
  }
  /* estrella de calificación, 5 x 5 */
  function estrella(x, y, c) {
    return R(x + 2, y, 1, 1, c) + R(x, y + 1, 5, 1, c) + R(x + 1, y + 2, 3, 1, c) + R(x + 1, y + 3, 1, 1, c) + R(x + 3, y + 3, 1, 1, c) +
      R(x, y + 4, 1, 1, c) + R(x + 4, y + 4, 1, 1, c);
  }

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
    if (p.gorra) s += R(4, 0 + b, 8, 2, p.gorra) + R(11, 1 + b, 3, 1, p.gorra);
    if (p.largo) s += R(3, 3 + b, 2, 7, p.pelo) + R(11, 3 + b, 2, 6, p.pelo);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    if (p.bolsa) s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(11 + BRAZO[k], 15 + b, 5, 5, p.bolsa) + R(12 + BRAZO[k], 14 + b, 3, 1, 'var(--tq-cafe)');
    else s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(12 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');
    var vis = k ? ' visibility="hidden"' : ' visibility="visible"';
    return '<g data-f="' + k + '"' + vis + '>' + s + '</g>';
  }
  function persona(id, x, y, p, extra) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k, p);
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
  function luz(g, pre, x, y, escala) {
    var hueco = g.q(pre + '-hueco'), esc = g.q(pre + '-esc');
    g.pos(hueco, x, y); esc.setAttribute('transform', 'scale(' + escala + ')');
    parpadeo(g, esc, escala);
  }
  var dec = function (n) { return function (v) { return (v / Math.pow(10, n)).toFixed(n); }; };

  /* ---------- escena 1: una casa de noche, el buzón y tres sobres ---------- */
  var CARTERO = { camisa: 'var(--tq-anil-gris)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)', gorra: 'var(--tq-anil)', bolsa: 'var(--tq-madera)' };
  var ESTRELLAS = [4, 2, 5];
  function casa() {
    var s = P.capa(0.25, cielo('c84-e1-c', -12, 50, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[6, 5], [24, 12], [40, 4], [66, 10], [92, 5], [112, 12], [150, 4], [174, 9], [-18, 8]]) + P.luna(136, 11));
    var sil = '';
    [[-44, 30, 14], [-14, 26, 18], [14, 34, 12], [48, 28, 16], [76, 32, 13], [108, 26, 18], [134, 30, 14], [164, 28, 16], [192, 30, 12]].forEach(function (c, i) {
      var top = 50 - c[2];
      sil += R(c[0], top, c[1], c[2] + 6, 'var(--tq-morado-claro)', 'opacity=".55"');
      for (var k = 0; k < c[1] / 2; k += 2) sil += R(c[0] + c[1] / 2 - k, top - 5 + Math.round(k * 0.6), 2 * k + 1, 1, 'var(--tq-morado-claro)', 'opacity=".55"');
      if (i % 2) sil += R(c[0] + 6, top + 5, 3, 3, 'var(--tq-luz)', 'opacity=".45"');
    });
    s += P.capa(0.5, sil);
    // la banqueta y el pasto (plano medio)
    var via = R(-40, 74, 260, 22, 'var(--tq-piedra-oscura)') + R(-40, 74, 260, 1, 'var(--tq-gris)', 'opacity=".5"');
    for (var x = -38; x < 220; x += 12) via += R(x, 74, 1, 22, 'var(--tq-gris)', 'opacity=".35"');
    s += P.capa(0.8, R(-40, 64, 260, 10, 'var(--tq-suelo)') + via);
    // la casa (sujeto): pared, techo, ventana con la tele encendida, puerta y porche
    var h = R(30, 30, 76, 36, 'var(--tq-pared)') + R(30, 30, 2, 36, 'var(--tq-gris)') + R(104, 30, 2, 36, 'var(--tq-sombra)', 'opacity=".5"');
    for (var t = 0; t < 14; t++) h += R(26 + t * 3, 30 - t, 84 - t * 6, 1, t % 3 ? 'var(--tq-ladrillo)' : 'var(--tq-ladrillo-oscuro)');
    h += R(38, 40, 26, 16, 'var(--tq-ventana-noche)') + R(38, 40, 26, 1, 'var(--tq-piedra)') + R(50, 40, 2, 16, 'var(--tq-piedra-oscura)');
    h += P.g('tele', 0, 0, R(39, 41, 11, 15, 'var(--tq-vidrio)', 'opacity=".55"') + R(52, 41, 11, 15, 'var(--tq-vidrio)', 'opacity=".4"'));
    h += R(76, 42, 14, 24, 'var(--tq-madera)') + R(76, 42, 14, 1, 'var(--tq-madera-clara)') + R(87, 54, 1, 2, 'var(--tq-oro)');
    h += R(72, 66, 22, 2, 'var(--tq-piedra)') + R(74, 38, 18, 2, 'var(--tq-cafe)') + R(80, 34, 6, 4, 'var(--tq-luz)');
    // el buzón con tres sobres que se pueden tocar
    var buzon = R(124, 52, 3, 22, 'var(--tq-cafe-oscuro)') + R(116, 44, 20, 10, 'var(--tq-anil-gris)') + R(116, 44, 20, 1, 'var(--tq-cielo)') +
      R(116, 53, 20, 1, 'var(--tq-sombra)') + R(134, 40, 2, 8, 'var(--tq-salsa)') + R(134, 40, 4, 2, 'var(--tq-salsa)');
    h += buzon;
    [0, 1, 2].forEach(function (i) {
      var ex = 112 + i * 9, sobre = R(ex, 46 - (i % 2) * 2, 8, 6, 'var(--tq-salsa)') + R(ex, 46 - (i % 2) * 2, 8, 1, 'var(--tq-salsa-clara)') +
        R(ex + 2, 48 - (i % 2) * 2, 4, 1, 'var(--tq-crema)');
      h += P.hot('s' + i, 'Tocar el sobre ' + (i + 1), ex - 2, 40, 12, 16, P.g('sob' + i, 0, 0, sobre));
      var st = '';
      var sy = 30 - i * 9;
      for (var e = 0; e < 5; e++) st += estrella(ex - 9 + e * 6, sy, e < ESTRELLAS[i] ? 'var(--tq-oro)' : 'var(--tq-gris)');
      h += P.g('st' + i, 0, 0, R(ex - 11, sy - 2, 32, 9, 'var(--tq-panel)', 'opacity=".75"') + st, 'opacity="0" pointer-events="none"');
    });
    h += P.g('fls', 0, 0, P.flecha(125, 34));
    s += P.capa(1, h + persona('cart', -24, 46, CARTERO, 'pointer-events="none"') + velo('c84-e1-m', 36));
    var reja = '';
    for (var r = 0; r < 6; r++) reja += R(-30 + r * 5, 70, 2, 26, 'var(--tq-anil-gris)') + R(150 + r * 5, 70, 2, 26, 'var(--tq-anil-gris)');
    s += P.capa(1.35, reja + R(-30, 74, 28, 2, 'var(--tq-anil-gris)') + R(150, 74, 30, 2, 'var(--tq-anil-gris)'));
    return s;
  }

  /* ---------- escena 2: una sala con cuatro computadoras de equipos que compiten ---------- */
  var EQUIPO = [
    { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)' },
    { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', falda: 'var(--tq-anil-gris)', pelo: 'var(--tq-cafe-oscuro)', largo: true },
    { camisa: 'var(--tq-anil-gris)', luz: 'var(--tq-gris)', pantalon: 'var(--tq-cafe-oscuro)', pelo: 'var(--tq-cafe)' },
    { camisa: 'var(--tq-rosa)', luz: 'var(--tq-crema)', falda: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', largo: true }
  ];
  function sala() {
    var s = P.capa(0.3, R(-40, -12, 260, 82, 'var(--tq-pared)') + R(-40, 52, 260, 3, 'var(--tq-gris)', 'opacity=".5"'));
    var fondo = R(52, 4, 56, 22, 'var(--tq-panel)') + R(52, 4, 56, 1, 'var(--tq-piedra)') + R(52, 25, 56, 1, 'var(--tq-sombra)') +
      T(80, 12, 'RETO ABIERTO', 4, 'var(--tq-luz)') + T(80, 21, '$1,000,000', 5, 'var(--tq-comal)');
    fondo += R(-34, 6, 30, 22, 'var(--tq-ventana-noche)') + R(-34, 6, 30, 1, 'var(--tq-piedra)') + R(164, 6, 30, 22, 'var(--tq-ventana-noche)') + R(164, 6, 30, 1, 'var(--tq-piedra)');
    s += P.capa(0.55, fondo + P.estrellas([[-28, 10], [-14, 18], [170, 12], [184, 20]]));
    var piso = R(-40, 70, 260, 26, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    for (var k = 0; k < 18; k++) piso += R(-36 + k * 14, 78 + (k % 3) * 5, 8, 1, 'var(--tq-gris)', 'opacity=".5"');
    s += P.capa(0.8, piso);
    var d = '';
    [4, 42, 80, 118].forEach(function (x, i) {
      d += persona('eq' + i, x - 2, 40, EQUIPO[i], 'pointer-events="none"');
      var mon = R(x + 12, 44, 22, 15, 'var(--tq-piedra)') + R(x + 13, 45, 20, 12, 'var(--tq-tinta)') + R(x + 21, 59, 4, 3, 'var(--tq-piedra)') +
        P.g('brillo' + i, 0, 0, R(x + 13, 45, 20, 12, 'var(--tq-anil)', 'opacity=".55"'), 'opacity="0"');
      for (var l = 0; l < 4; l++) mon += P.g('cod' + i + '-' + l, 0, 0, R(x + 15, 47 + l * 2.5, 4 + ((l * 7 + i * 3) % 12), 1, 'var(--tq-crema)'), 'opacity="0"');
      d += R(x - 4, 62, 40, 4, 'var(--tq-madera)') + R(x - 4, 62, 40, 1, 'var(--tq-madera-clara)') + R(x - 2, 66, 3, 6, 'var(--tq-cafe-oscuro)') + R(x + 31, 66, 3, 6, 'var(--tq-cafe-oscuro)');
      d += P.hot('m' + i, 'Tocar la computadora del equipo ' + (i + 1), x + 10, 42, 26, 22, mon) + P.g('fl' + i, 0, 0, P.flecha(x + 23, 36));
    });
    s += P.capa(1, d + velo('c84-e2-m', 46));
    s += P.capa(1.35, R(-40, 86, 260, 10, 'var(--tq-piedra-oscura)') + R(-40, 86, 260, 1, 'var(--tq-gris)', 'opacity=".6"') +
      R(-36, 56, 10, 30, 'var(--tq-anil-gris)') + R(-38, 50, 14, 8, 'var(--tq-gris)') + R(182, 56, 10, 30, 'var(--tq-anil-gris)') + R(180, 50, 14, 8, 'var(--tq-gris)'));
    return s;
  }

  /* ---------- escena 3: el marcador del concurso ---------- */
  function marcador() {
    var s = P.capa(0.3, R(-40, -12, 260, 84, 'var(--tq-noche)'));
    var reflector = '';
    [10, 150].forEach(function (x) { reflector += R(x, 2, 8, 5, 'var(--tq-gris)') + R(x + 2, 7, 4, 2, 'var(--tq-luz)', 'opacity=".7"'); });
    s += P.capa(0.5, reflector + R(-40, 40, 260, 30, 'var(--tq-cielo)'));
    var publico = '';
    for (var k = 0; k < 22; k++) publico += P.disco(-34 + k * 11, 68 + (k % 2) * 2, 5, 'var(--tq-morado)') + R(-39 + k * 11, 72 + (k % 2) * 2, 10, 10, 'var(--tq-morado)');
    s += P.capa(0.8, publico + R(-40, 80, 260, 16, 'var(--tq-suelo)'));
    var tab = R(14, 8, 132, 58, 'var(--tq-madera)') + R(16, 10, 128, 54, 'var(--tq-panel)') + R(16, 10, 128, 1, 'var(--tq-piedra)');
    tab += marco(22, 22, 56, 24, 'CINEMATCH') + T(50, 38, '0.0000', 7, 'var(--tq-luz)', 'middle', 'data-id="vcine"');
    tab += marco(84, 22, 56, 24, 'META') + T(112, 38, '0.0000', 7, 'var(--tq-comal)', 'middle', 'data-id="vmeta"');
    tab += T(80, 62, 'ERROR: MENOS ES MEJOR', 4, 'var(--tq-papel-sombra)');
    var hud = P.hot('tab', 'Tocar el marcador del concurso', 14, 8, 132, 58, tab) + P.flecha(80, 3);
    hud += P.g('menos', 0, 0, R(60, 46, 40, 10, 'var(--tq-salsa)') + R(60, 46, 40, 1, 'var(--tq-salsa-clara)') + R(61, 56, 40, 1, 'var(--tq-sombra)') +
      T(80.5, 53.5, '-10 %', 5.4, 'var(--tq-sombra)') + T(80, 53, '-10 %', 5.4, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, hud + velo('c84-e3-m', 50));
    return s;
  }

  /* ---------- escena 4: la carrera de tres años hacia la meta ---------- */
  var ANIOS = [[2007, 84], [2008, 94], [2009, 1006]];   // décimas de punto (10.06 va en centésimas)
  var X0 = 16, PX = 10;                                 // 0 % en x = 16; 1 % = 10 unidades; escala fija de 0 a 13 %
  function carrera() {
    var s = P.capa(0.25, cielo('c84-e4-c', -12, 40, 'var(--tq-noche)', 'var(--tq-ventana-noche)') + P.estrellas([[8, 4], [40, 10], [96, 3], [128, 9], [172, 6]]));
    var cerros = '';
    for (var k = 0; k < 9; k++) cerros += P.disco(-30 + k * 28, 46, 16, 'var(--tq-morado)');
    s += P.capa(0.5, cerros + R(-40, 44, 260, 12, 'var(--tq-morado)'));
    var pista = R(-40, 56, 260, 40, 'var(--tq-suelo)') + R(-40, 56, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    s += P.capa(0.8, pista);
    var b = marco(10, 14, 140, 18, 'MENOS ERROR QUE CINEMATCH') + R(X0, 21, 130, 4, 'var(--tq-tinta)');
    for (var p = 0; p <= 13; p++) b += R(X0 + p * PX, 26, 1, p % 5 ? 1 : 2, 'var(--tq-papel-sombra)');
    b += T(X0, 31, '0', 3.6, 'var(--tq-papel-sombra)') + T(X0 + 5 * PX, 31, '5', 3.6, 'var(--tq-papel-sombra)');
    b += P.g('barra', 0, 0, R(X0, 21, 1, 4, 'var(--tq-anil)'));
    b += R(X0 + 10 * PX, 16, 1, 14, 'var(--tq-comal)') + T(X0 + 10 * PX, 31, '10 %', 3.6, 'var(--tq-comal)');
    b += T(80, 40, '0.0 %', 6, 'var(--tq-luz)', 'middle', 'data-id="vpct"');
    var anios = '';
    ANIOS.forEach(function (a, i) {
      var x = 20 + i * 44;
      anios += P.hot('a' + i, 'Tocar el año ' + a[0], x, 48, 32, 18, R(x, 50, 32, 14, 'var(--tq-papel)') + R(x, 50, 32, 3, 'var(--tq-salsa)') +
        R(x, 63, 32, 1, 'var(--tq-papel-sombra)') + T(x + 16, 61, String(a[0]), 5, 'var(--tq-tinta)')) + P.g('fa' + i, 0, 0, P.flecha(x + 16, 46));
    });
    var bandera = P.g('bandera', 0, 0, R(X0 + 10 * PX, 4, 1, 12, 'var(--tq-crema)') + R(X0 + 10 * PX + 1, 4, 8, 5, 'var(--tq-comal)') +
      R(X0 + 10 * PX + 1, 4, 4, 2, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, b + anios + persona('corre', X0 - 8, 66, EQUIPO[0], 'pointer-events="none"') + bandera + velo('c84-e4-m', 56));
    s += P.capa(1.35, R(-40, 93, 260, 3, 'var(--tq-piedra-oscura)') + R(-38, 60, 6, 33, 'var(--tq-anil-gris)') + R(192, 60, 6, 33, 'var(--tq-anil-gris)'));
    return s;
  }

  window.CASO = {
    id: '8.4',
    transiciones: { 1: 'sobres', 2: 'mosaico', 3: { tipo: 'iris', x: 80, y: 40 }, 4: 'titulo' }, /* motor.js, TRANS */
    titulo: 'EL PREMIO DE NETFLIX',
    volver: '../../index.html',
    resolver: 'caso.html', mixto: true,
    duracionIntro: '~1 min',
    duracionCaso: '~15 min aquí y ~25 min en Colab',
    medios: 'medios.json',
    herramientas: ['Comparar un modelo contra una línea base', 'Revisar la cuenta de un asistente'],
    despues: ['Abres el expediente aquí mismo y apuestas antes de ver datos.', 'Pones a prueba una regla simple con calificaciones reales.',
      { t: 'Terminas en un cuaderno corto de Google Colab: dos sistemas y tu firma.', u: '../../colab.html', n: 'Cómo empezar en Colab' }],
    fuentes: [
      { t: 'Bennett, J. y Lanning, S. (2007). The Netflix Prize. KDD Cup and Workshop 2007', u: 'https://www.cs.uic.edu/~liub/KDD-cup-2007/proceedings/The-Netflix-Prize-Bennett.pdf',
        n: 'Cómo era el servicio (una cuota al mes, películas por correo), calificaciones de 1 a 5 estrellas, octubre de 2006.' },
      { t: 'Reglas del Netflix Prize (2006), copia de archivo', u: 'https://code.jsoftware.com/wiki/NYCJUG/2006-11-14/NetflixPrizeRules.txt',
        n: 'El premio de un millón de dólares, el error de Cinematch (0.9525) y la meta (0.8572).' },
      { t: 'Feuerverger, A., He, Y. y Khatri, S. (2012). Statistical Science 27(2): 202-231', u: 'https://www.asc.ohio-state.edu/statistics/dmsl/Feuerverger_2012.pdf',
        n: 'Las 100,480,507 calificaciones de 480,189 clientes y los errores de los premios: 0.8723 (2007), 0.8627 (2008) y 0.8567 (2009).' },
      { t: 'Netflix, boletín de prensa del 21 de septiembre de 2009', u: 'https://www.asc.ohio-state.edu/statistics/statgen/joul_aut2009/NetflixAwardsOneMillionPrize2009.pdf',
        n: 'El servicio de DVD con sobre de devolución, la entrega del premio en Nueva York, el equipo de siete personas y los más de 40,000 equipos de 186 países.' }
    ],
    escenas: [
      { alt: 'Una casa de noche con la ventana iluminada por la luz azul de una tele. Afuera, un buzón con tres sobres rojos. Un cartero pasa caminando. Al tocar cada sobre, aparece encima una fila de cinco estrellas con la calificación de quien vio la película.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: casa,
        montar: function (g) {
          var tocados = {};
          luz(g, 'c84-e1-m', 120, 44, 1.9);
          var tele = g.q('tele');
          if (!g.reducir) g.cada(180, function () { g.op(tele, 0.6 + Math.random() * 0.4); });
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^s\d$/.test(id) || tocados[i]) return;
            tocados[i] = true; g.op(g.q('fls'), 0);
            g.mover(g.q('sob' + i), 0, -3, g.reducir ? 0 : 220, g.E.sal);
            var st = g.q('st' + i); g.op(st, 1); g.pop(st, 300); g.sfx('moneda');
            var n = Object.keys(tocados).length;
            if (n < 3) { g.decir(['Cuatro estrellas, anotadas.', 'Dos estrellas, anotadas.', 'Cinco estrellas, anotadas.'][i]); return; }
            g.decir('Cada calificación queda guardada, con su fecha.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Octubre de 2006. Netflix renta películas por una cuota al mes.', al: function (g) { g.portada('OCTUBRE 2006', 'NETFLIX'); } },
          { t: 'Las manda en DVD por correo y el cliente las devuelve igual.', al: function (g) {
            g.camara(20, 8, 128, 2600, g.E.sua);
            var c = g.q('cart');
            caminar(g, c, 96, function () { g.anim(g.reducir ? 0 : 400, function (t) { g.op(c, 1 - t); }, g.E.lin); });
          } },
          { t: 'Cada cliente califica lo que vio, de una a cinco estrellas.', al: function (g) { g.camara(0, 0, 160, 1800, g.E.sua); } },
          { t: 'Toca tres sobres.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una sala de noche con cuatro escritorios. En cada uno, una persona frente a una computadora. En la pared, un letrero dice reto abierto, un millón de dólares. Al tocar cada computadora, su pantalla se enciende y aparecen líneas de código.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: sala,
        montar: function (g) {
          var tocados = {};
          luz(g, 'c84-e2-m', 80, 16, 2.2);
          [0, 1, 2, 3].forEach(function (i) { reposo(g, g.q('eq' + i), i); });
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^m\d$/.test(id) || tocados[i]) return;
            tocados[i] = true;
            g.op(g.q('fl' + i), 0);
            g.aparecer(g.q('brillo' + i), 300); g.sfx('tic');
            [0, 1, 2, 3].forEach(function (l) { g.espera(g.reducir ? 0 : 160 * (l + 1), function () { g.op(g.q('cod' + i + '-' + l), 1); }); });
            if (Object.keys(tocados).length < 4) return;
            g.espera(g.reducir ? 0 : 800, function () {
              g.decir('Más de 40,000 equipos de 186 países mandan sus respuestas.');
              g.listo();
            });
          });
        },
        lineas: [
          { t: 'Netflix publica 100,480,507 calificaciones de 480,189 clientes.', al: function (g) {
            g.camara(28, 0, 112, 2200, g.E.sua);
            g.archivo('encabezado-kdd-2007', { lado: 'centro', ms: 4400 });
          } },
          { t: 'Y lanza un reto: adivinar calificaciones mejor que su sistema.', al: function (g) { g.quitarArchivo(); g.camara(0, 0, 160, 2000, g.E.sua); } },
          { t: 'Quien se equivoque 10 % menos gana un millón de dólares.', al: function (g) {
            g.chispas(80, 18, { n: 14, color: 'var(--tq-oro)', v: 22, g: 10, vida: 700, ang: -Math.PI / 2, abre: Math.PI });
            g.sfx('moneda');
          } },
          { t: 'Toca las computadoras.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Un marcador grande sobre un público a oscuras. A la izquierda, el error de Cinematch, el sistema de Netflix: 0.9525. A la derecha, la meta: 0.8572. Al final cae un letrero: menos 10 por ciento.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: marcador,
        montar: function (g) {
          var hecho = false;
          luz(g, 'c84-e3-m', 80, 30, 2.4);
          g.enTocar(function (id) {
            if (id !== 'tab' || hecho) return;
            hecho = true; g.sfx('tic');
            g.contar(g.q('vcine'), 0, 9525, g.reducir ? 0 : 1300, dec(4), g.E.sal);
            g.espera(g.reducir ? 0 : 1500, function () {
              g.contar(g.q('vmeta'), 0, 8572, g.reducir ? 0 : 1300, dec(4), g.E.sal);
              g.espera(g.reducir ? 0 : 1500, function () {
                golpe(g, g.q('menos'), function () {
                  g.decir('Menos de una décima separa al sistema de la meta.');
                  g.listo();
                }, 'var(--tq-salsa-clara)');
              });
            });
          });
        },
        lineas: [
          { t: 'El error de su sistema, Cinematch: 0.9525.', al: function (g) { g.camara(8, 8, 128, 2200, g.E.sua); } },
          { t: 'Para ganar hay que bajarlo a 0.8572 o menos.', al: function (g) { g.camara(24, 8, 128, 1800, g.E.sua); } },
          { t: 'Toca el marcador.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'Una pista de noche con una barra de progreso que va de 0 a 13 por ciento y una línea naranja en 10. Debajo, tres calendarios: 2007, 2008 y 2009. Al tocar cada año, la barra avanza: 8.4, 9.4 y 10.06 por ciento, y una persona camina hasta la marca. En 2009 la barra cruza la línea y se levanta una bandera.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: carrera,
        montar: function (g) {
          var hecho = {}, pct = g.q('vpct'), barra = g.q('barra'), corre = g.q('corre'), actual = 0;
          luz(g, 'c84-e4-m', 80, 24, 2.6);
          reposo(g, corre, 0);
          function avanzar(i) {
            var v = ANIOS[i][1], cien = i === 2 ? v : v * 10, de = actual;
            actual = cien;
            var ancho = function (c) { return Math.max(1, Math.round(c / 100 * PX)); };
            g.anim(g.reducir ? 0 : 900, function (t) {
              var c = de + (cien - de) * t;
              barra.firstChild.setAttribute('width', ancho(c));
            }, g.E.sal);
            g.contar(pct, de, cien, g.reducir ? 0 : 900, function (c) { return (c / 100).toFixed(i === 2 ? 2 : 1) + ' %'; }, g.E.sal);
            caminar(g, corre, Math.round(X0 - 8 + cien / 100 * PX), null);
          }
          g.enTocar(function (id) {
            if (!/^a\d$/.test(id)) return;
            var i = +id.slice(1);
            if (hecho[i] || (i > 0 && !hecho[i - 1])) { if (!hecho[i]) g.decir('Primero el año anterior.'); return; }
            hecho[i] = true; g.op(g.q('fa' + i), 0); g.sfx('tic');
            avanzar(i);
            if (i === 0) { g.decir('2007: 8.4 % menos error que Cinematch.'); return; }
            if (i === 1) { g.decir('2008: 9.4 %. Ya casi.'); return; }
            g.espera(g.reducir ? 0 : 1000, function () {
              golpe(g, g.q('bandera'), function () { g.decir('2009: 10.06 %. Cruza la meta.'); g.listo(); }, 'var(--tq-comal)');
            });
          });
        },
        lineas: [
          { t: 'Durante tres años, el error baja de poco en poco.', al: function (g) { g.camara(0, 6, 128, 2400, g.E.sua); } },
          { t: 'Toca cada año.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '8.4',
        lineas: ['21 de septiembre de 2009: un equipo de siete personas cobra el millón.',
          'Netflix tiene en la mesa un sistema que se equivoca 10 % menos.',
          '¿Cómo sabrías si de verdad es mejor?']
      })
    ]
  };
})();
