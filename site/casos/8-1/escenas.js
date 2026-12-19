/* Caso 8.1 · «El árbol del dolor de pecho» — intro de 5 escenas (formato completo). Clase 14, caso principal, ancla del
   Nivel 6. Solo la intro: gancho público. El caso es MIXTO: expediente, apuesta, las fichas y las tres preguntas viven en
   caso.html; el modelo del asistente, su revisión, la firma y la revelación, en un cuaderno corto de Colab (backend).
   Hechos verificados (casos/staging/arbol-dolor-de-pecho.json): Goldman et al., N Engl J Med 318(13):797-803, 31 mar
   1988 (4,770 pacientes con dolor de pecho en seis hospitales; lo que se sabía en urgencias y si hubo infarto); Breiman et
   al. (1984), según la Feature Column de la AMS (dic 2014): en el centro médico de la Universidad de California en San
   Diego, 215 pacientes con infarto y 19 medidas de cada uno.
   Prueba de spoiler: la intro no dice cuántas medidas usó la regla de San Diego, ni si el protocolo de 1988 acertó más o
   menos que los médicos, ni nombra la herramienta del caso. Caso de salud: aviso de que no es consejo médico; sin fotos
   de pacientes (solo figuras de pixel). Sin humor.
   Dirección de arte: cielo tramado, capas con parallax, gente de 6 cuadros con sombra y reposo, una luz con penumbra por
   escena, marcos de HUD con odómetro y golpes con anticipación. Ayudantes copiados de 6.10 (el motor no los trae). */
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

  /* ---------- escena 1: la entrada de urgencias, de noche ---------- */
  var PACIENTES = [
    { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-gris)' },
    { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', falda: 'var(--tq-anil-gris)', pelo: 'var(--tq-cafe-oscuro)', largo: true, bolsa: 'var(--tq-crema)' },
    { camisa: 'var(--tq-anil-gris)', luz: 'var(--tq-gris)', pantalon: 'var(--tq-cafe-oscuro)', pelo: 'var(--tq-negro)' }
  ];
  function urgencias() {
    var s = P.capa(0.25, cielo('c81-e1-c', -12, 44, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[6, 5], [24, 11], [40, 3], [58, 8], [94, 5], [112, 10], [146, 4], [170, 9], [-14, 8]]) + P.luna(134, 9));
    var sil = '';
    [[-40, 18, 14], [-20, 14, 20], [-4, 20, 10], [18, 12, 24], [32, 18, 12], [52, 14, 18], [70, 16, 26], [90, 14, 14], [106, 18, 22],
     [126, 12, 16], [140, 20, 24], [162, 14, 12], [178, 18, 20]].forEach(function (c) {
      sil += R(c[0], 46 - c[2], c[1], c[2] + 4, 'var(--tq-morado-claro)', 'opacity=".5"');
      if (c[2] > 17) sil += R(c[0] + 4, 49 - c[2], 2, 2, 'var(--tq-luz)', 'opacity=".45"');
    });
    s += P.capa(0.5, sil);
    var via = R(-40, 72, 260, 24, 'var(--tq-piedra-oscura)') + R(-40, 72, 260, 1, 'var(--tq-gris)', 'opacity=".5"');
    for (var x = -36; x < 220; x += 14) via += R(x, 84, 6, 1, 'var(--tq-papel-sombra)', 'opacity=".45"');
    s += P.capa(0.8, via);
    // el hospital: fachada de ladrillo, ventanas encendidas al azar y la entrada de urgencias
    var h = ladrillo('c81-e1-lad') + R(-40, 66, 260, 7, 'var(--tq-suelo)') + R(-40, 66, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    h += R(14, 12, 132, 54, 'url(#c81-e1-lad)') + R(14, 12, 2, 54, 'var(--tq-salsa-clara)', 'opacity=".3"') + R(144, 12, 2, 54, 'var(--tq-ladrillo-oscuro)');
    h += R(12, 9, 136, 4, 'var(--tq-piedra)') + R(12, 9, 136, 1, 'var(--tq-crema)', 'opacity=".5"');
    var luces = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1];
    for (var f = 0; f < 2; f++) for (var c = 0; c < 9; c++) {
      if (c === 4) continue;
      var vx = 20 + c * 14, vy = 16 + f * 13, on = luces[f * 9 + c];
      h += R(vx, vy, 8, 8, on ? 'var(--tq-luz)' : 'var(--tq-ventana-noche)', on ? 'opacity=".85"' : '') + R(vx, vy, 8, 1, 'var(--tq-piedra)') + R(vx + 3, vy, 1, 8, 'var(--tq-piedra-oscura)');
    }
    // marquesina y letrero
    h += R(58, 40, 44, 4, 'var(--tq-piedra)') + R(58, 40, 44, 1, 'var(--tq-crema)', 'opacity=".6"') + R(58, 43, 44, 1, 'var(--tq-sombra)', 'opacity=".5"');
    h += R(62, 33, 36, 7, 'var(--tq-panel)') + R(62, 33, 36, 1, 'var(--tq-piedra)') + T(80, 38.6, 'URGENCIAS', 3.8, 'var(--tq-salsa-clara)');
    var puerta = R(68, 44, 24, 22, 'var(--tq-piedra-oscura)') + R(70, 46, 9, 20, 'var(--tq-ventana)') + R(81, 46, 9, 20, 'var(--tq-ventana)') +
      R(79, 46, 2, 20, 'var(--tq-piedra-oscura)') + P.g('luzp', 0, 0, R(70, 46, 20, 20, 'var(--tq-luz)', 'opacity=".55"') + R(62, 66, 36, 4, 'var(--tq-luz)', 'opacity=".3"'), 'opacity="0" pointer-events="none"');
    h += P.hot('puerta', 'Tocar la puerta de urgencias', 64, 30, 32, 38, puerta) + P.flecha(80, 26);
    // una ambulancia estacionada a la derecha (sin luces de emergencia: nadie corre en esta escena)
    h += R(112, 52, 30, 14, 'var(--tq-crema)') + R(112, 52, 30, 1, 'var(--tq-blanco)') + R(132, 55, 8, 5, 'var(--tq-ventana-noche)') +
      R(112, 58, 18, 2, 'var(--tq-salsa)') + P.disco(118, 66, 3, 'var(--tq-negro)') + P.disco(136, 66, 3, 'var(--tq-negro)') + R(117, 65, 2, 2, 'var(--tq-gris)') + R(135, 65, 2, 2, 'var(--tq-gris)');
    var gente = '';
    PACIENTES.forEach(function (p, i) { gente += persona('p' + i, [-22, -44, -64][i], 40, p, 'pointer-events="none"'); });
    s += P.capa(1, h + gente + velo('c81-e1-m', 30));
    var farol = function (x) { return R(x + 3, 28, 2, 68, 'var(--tq-anil-gris)') + R(x, 24, 8, 4, 'var(--tq-anil-gris)') + R(x + 1, 28, 6, 1, 'var(--tq-luz)') + R(x + 3, 28, 1, 68, 'var(--tq-gris)', 'opacity=".5"'); };
    s += P.capa(1.35, farol(-14) + farol(166));
    return s;
  }

  /* ---------- escena 2: la guardia y las dos puertas ---------- */
  function guardia() {
    var s = P.capa(0.3, R(-40, -12, 260, 82, 'var(--tq-pared)') + R(-40, 8, 260, 2, 'var(--tq-piedra)', 'opacity=".4"'));
    // lámpara del techo (la única luz) y zócalo
    s += P.capa(0.6, R(74, -12, 2, 12, 'var(--tq-piedra-oscura)') + R(68, 0, 14, 3, 'var(--tq-piedra)') + R(70, 3, 10, 1, 'var(--tq-luz)') +
      R(-40, 64, 260, 3, 'var(--tq-piedra-oscura)', 'opacity=".6"'));
    var d = R(-40, 68, 260, 28, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    for (var k = 0; k < 14; k++) d += R(-36 + k * 18, 69, 1, 27, 'var(--tq-piedra-oscura)', 'opacity=".4"');
    function puerta(i, x, l1, l2, lado) {
      var t = R(x, 26, 30, 42, 'var(--tq-piedra-oscura)') + R(x + 2, 28, 26, 40, 'var(--tq-gris)') + R(x + 2, 28, 26, 1, 'var(--tq-crema)', 'opacity=".5"') +
        R(x + 14, 28, 2, 40, 'var(--tq-piedra-oscura)') + R(x + 5, 34, 7, 9, 'var(--tq-ventana-noche)') + R(x + 18, 34, 7, 9, 'var(--tq-ventana-noche)');
      t += R(x - 2, 12, 34, 12, 'var(--tq-panel)') + R(x - 2, 12, 34, 1, 'var(--tq-piedra)') + T(x + 15, 17, l1, 3.6, 'var(--tq-luz)') + T(x + 15, 22, l2, 3.6, 'var(--tq-luz)');
      t += P.g('luzd' + i, 0, 0, R(x + 2, 28, 26, 40, 'var(--tq-luz)', 'opacity=".45"') + R(x - 4, 68, 38, 4, 'var(--tq-luz)', 'opacity=".25"'), 'opacity="0" pointer-events="none"');
      return P.hot('d' + i, 'Tocar la puerta de ' + lado, x - 4, 10, 38, 60, t) + P.flecha(x + 15, 6);
    }
    d += puerta(0, 8, 'UNIDAD', 'CORONARIA', 'la unidad coronaria') + puerta(1, 122, 'PISO', 'O CASA', 'piso o casa');
    // monitor junto a la unidad coronaria: una línea que late
    d += R(42, 30, 16, 12, 'var(--tq-piedra)') + R(43, 31, 14, 10, 'var(--tq-tinta)') + R(48, 42, 4, 6, 'var(--tq-piedra-oscura)');
    d += P.g('latido', 0, 0, R(44, 36, 3, 1, 'var(--tq-anil)') + R(47, 33, 1, 3, 'var(--tq-anil)') + R(48, 36, 1, 3, 'var(--tq-anil)') + R(49, 36, 7, 1, 'var(--tq-anil)'));
    // quien está de guardia (bata clara) y un paciente que espera
    d += persona('doc', 66, 40, { camisa: 'var(--tq-blanco)', luz: 'var(--tq-crema)', pantalon: 'var(--tq-anil-gris)', pelo: 'var(--tq-cafe-oscuro)', largo: true }, 'pointer-events="none"');
    d += R(66 + 6, 50, 4, 1, 'var(--tq-anil)');   // un estetoscopio, apenas
    d += persona('pac', 92, 40, PACIENTES[0], 'pointer-events="none"');
    s += P.capa(1, d + velo('c81-e2-m', 36));
    s += P.capa(1.35, R(-40, 88, 260, 8, 'var(--tq-piedra-oscura)') + R(-40, 88, 260, 1, 'var(--tq-gris)', 'opacity=".6"'));
    return s;
  }

  /* ---------- escena 3: el archivo del estudio de 1988, con dos marcadores ---------- */
  var CUENTAS = [['PACIENTES', 4770], ['HOSPITALES', 6]];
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
    for (var p = 0; p < 16; p++) piso += R(-28 + p * 15, 74 + (p % 3) * 6, 5, 3, 'var(--tq-papel)', 'opacity=".6"');
    s += P.capa(0.85, piso);
    var hud = '';
    CUENTAS.forEach(function (q, i) {
      var x = 18 + i * 70;
      hud += P.hot('m' + i, 'Tocar el marcador de ' + ['pacientes', 'hospitales'][i], x - 2, 24, 58, 30,
        marco(x, 28, 54, 24, q[0]) + T(x + 27, 43, '0', 6, 'var(--tq-luz)', 'middle', 'data-id="v' + i + '"') + T(x + 27, 49.5, i ? 'EN 1988' : 'DOLOR DE PECHO', 3.6, 'var(--tq-papel-sombra)'));
      hud += P.flecha(x + 27, 18);
    });
    hud += P.g('preg', 0, 0, marco(30, 58, 100, 14) + T(80, 67, 'A DONDE VA CADA UNO?', 4.2, 'var(--tq-comal)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, hud + velo('c81-e3-m', 46));
    return s;
  }

  /* ---------- escena 4: San Diego, un monitor con 19 medidas ---------- */
  var MEDIDAS = 19;
  /* Solo las dos medidas que nombra la fuente y ninguna casilla distinta: la intro no dice cuáles usó la regla de San Diego. */
  var NOM = ['EDAD', 'PRESION'];
  function monitor() {
    var s = P.capa(0.3, R(-40, -12, 260, 82, 'var(--tq-pared)') + R(-40, 44, 260, 2, 'var(--tq-piedra)', 'opacity=".4"'));
    s += P.capa(0.6, R(118, 6, 34, 22, 'var(--tq-ventana-noche)') + R(118, 6, 34, 1, 'var(--tq-piedra)') + R(134, 6, 2, 22, 'var(--tq-piedra)') +
      P.estrellas([[122, 10], [128, 18], [142, 11], [148, 22]]));
    var d = R(-40, 68, 260, 28, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    // la cama vacía y un portasueros (nadie en la cama: el caso no muestra pacientes)
    d += R(110, 52, 44, 6, 'var(--tq-crema)') + R(110, 52, 44, 1, 'var(--tq-blanco)') + R(110, 58, 44, 3, 'var(--tq-anil-gris)') +
      R(112, 61, 2, 8, 'var(--tq-piedra-oscura)') + R(150, 61, 2, 8, 'var(--tq-piedra-oscura)') + R(146, 46, 8, 6, 'var(--tq-crema-suave)');
    d += R(100, 20, 1, 48, 'var(--tq-gris)') + R(96, 20, 9, 1, 'var(--tq-gris)') + R(97, 21, 3, 6, 'var(--tq-vidrio)') + R(97, 66, 7, 2, 'var(--tq-gris)');
    // el monitor: 19 casillas, una por medida
    var mon = marco(8, 14, 84, 50, 'MEDIDAS');
    for (var m = 0; m < MEDIDAS; m++) {
      var cx = 13 + (m % 7) * 11, cy = 20 + Math.floor(m / 7) * 11;
      mon += R(cx, cy, 8, 8, 'var(--tq-piedra-oscura)') + P.g('med' + m, 0, 0, R(cx, cy, 8, 8, 'var(--tq-anil)') + R(cx, cy, 8, 1, 'var(--tq-crema)', 'opacity=".5"'), 'opacity="0"');
    }
    NOM.forEach(function (n, i) { mon += P.g('nom' + i, 0, 0, T(13 + i * 22 + 10, 61, n, 3.6, 'var(--tq-comal)'), 'opacity="0"'); });
    mon += R(70, 44, 18, 12, 'var(--tq-panel)') + T(79, 53, '0', 6, 'var(--tq-luz)', 'middle', 'data-id="nmed"');
    d += P.hot('mon', 'Tocar el monitor con las medidas de cada paciente', 6, 8, 88, 58, mon) + P.flecha(50, 4);
    d += P.g('pregm', 0, 0, marco(20, 70, 120, 14) + T(80, 79, 'CON CUALES DECIDES?', 4.2, 'var(--tq-comal)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c81-e4-m', 44));
    return s;
  }

  window.CASO = {
    id: '8.1',
    transiciones: { 1: 'puerta', 2: 'mosaico', 3: { tipo: 'iris', x: 50, y: 40 }, 4: 'titulo' }, /* motor.js, TRANS */
    titulo: 'EL ARBOL DEL DOLOR DE PECHO',
    volver: '../../index.html',
    resolver: 'caso.html', mixto: true,
    duracionIntro: '~1 min',
    duracionCaso: '~15 min aquí y ~20 min en Colab',
    medios: 'medios.json',
    herramientas: ['Reglas de pocas preguntas, armadas a mano', 'Encargar y revisar un modelo con IA'],
    aviso: 'Caso de salud con datos reales de pacientes, anónimos. No es consejo médico: si tienes dolor de pecho, busca atención médica de inmediato.',
    despues: ['Abres las fichas de los pacientes aquí mismo y apuestas antes de verlas.', 'Armas a mano una regla de tres preguntas y cuentas sus aciertos.',
      'Terminas en un cuaderno corto: un modelo encargado, su revisión y tu firma.'],
    fuentes: [
      { t: 'Goldman, L. et al. (1988). N Engl J Med 318(13): 797-803', u: 'https://doi.org/10.1056/NEJM198803313181301',
        n: 'Los 4,770 pacientes con dolor de pecho de seis hospitales, con lo que se sabía en urgencias y si tuvieron un infarto. Sus resultados se cuentan al final del caso.' },
      { t: 'Feature Column de la American Mathematical Society (diciembre de 2014), sobre Breiman, Friedman, Olshen y Stone (1984)', u: 'https://www.ams.org/samplings/feature-column/fc-2014-12',
        n: 'El estudio de San Diego: 215 pacientes con infarto y 19 medidas de cada uno.' }
    ],
    escenas: [
      { alt: 'De noche, la entrada de urgencias de un hospital de ladrillo con ventanas encendidas y una ambulancia estacionada. Un hombre camina hacia la puerta. Al tocar la puerta, se ilumina y entran dos personas más.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: urgencias,
        montar: function (g) {
          var hecho = false, hueco = g.q('c81-e1-m-hueco'), esc = g.q('c81-e1-m-esc');
          g.pos(hueco, 80, 50); esc.setAttribute('transform', 'scale(1.8)');
          parpadeo(g, esc, 1.8);
          g.enTocar(function (id) {
            if (id !== 'puerta' || hecho) return;
            hecho = true;
            g.aparecer(g.q('luzp'), 300); g.sfx('puerta');
            [1, 2].forEach(function (i) {
              var p = g.q('p' + i);
              g.espera(g.reducir ? 0 : 400 * i, function () { caminar(g, p, 74, function () { g.anim(g.reducir ? 0 : 400, function (t) { g.op(p, 1 - t); }, g.E.lin); }); });
            });
            g.decir('Uno tras otro. Ninguno trae el diagnóstico escrito.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Una sala de urgencias, de noche. Llega alguien con dolor de pecho.', al: function (g) { g.portada('DE NOCHE', 'URGENCIAS'); } },
          { t: 'Puede ser un infarto. Puede ser algo que no lo es.', al: function (g) {
            g.camara(24, 8, 112, 2600, g.E.sua);
            var p = g.q('p0');
            caminar(g, p, 74, function () { g.anim(g.reducir ? 0 : 500, function (t) { g.op(p, 1 - t); }, g.E.lin); });
          } },
          { t: 'Toca la puerta de urgencias.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'Un pasillo de hospital con dos puertas: a la izquierda, la unidad coronaria, con un monitor que late; a la derecha, piso o casa. En medio, una médica de guardia con bata clara y un paciente que espera con un signo de interrogación. Al tocar cada puerta, se ilumina.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: guardia,
        montar: function (g) {
          var tocadas = {}, hueco = g.q('c81-e2-m-hueco'), esc = g.q('c81-e2-m-esc');
          g.pos(hueco, 76, 30); esc.setAttribute('transform', 'scale(2.1)');
          parpadeo(g, esc, 2.1);
          reposo(g, g.q('doc'), 0); reposo(g, g.q('pac'), 2);
          var no = g.q('pac-no'); g.op(no, 1);
          if (!g.reducir) {
            var lat = g.q('latido');
            g.cada(150, function (n) { g.op(lat, n % 6 === 0 ? 0.25 : 1); });
          }
          g.enTocar(function (id) {
            if (!/^d\d$/.test(id) || tocadas[id]) return;
            tocadas[id] = true;
            var i = +id.slice(1);
            g.aparecer(g.q('luzd' + i), 300); g.sfx('puerta');
            if (Object.keys(tocadas).length < 2) {
              g.decir(i ? 'Por aquí sigue el resto, sin monitor toda la noche.' : 'Monitores toda la noche, para quien podría tener un infarto.');
              return;
            }
            g.decir('Dos puertas y una decisión por cada paciente.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Quien está de guardia decide esa misma noche a dónde va cada paciente.', al: function (g) { g.camara(40, 12, 96, 2400, g.E.sua); } },
          { t: 'Unos van a la unidad coronaria; otros, a piso o a su casa.', al: function (g) { g.camara(0, 0, 160, 2200, g.E.sua); } },
          { t: 'Toca cada puerta.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una sala de archivo con muebles de cajones. Dos marcadores: pacientes con dolor de pecho, que sube hasta 4,770, y hospitales en 1988, que sube hasta 6. Al final cae un letrero: ¿a dónde va cada uno?',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: archivo,
        montar: function (g) {
          var tocados = {}, hueco = g.q('c81-e3-m-hueco'), esc = g.q('c81-e3-m-esc');
          g.pos(hueco, 80, 38); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4);
          g.enTocar(function (id) {
            if (!/^m\d$/.test(id)) return;
            var i = +id.slice(1);
            if (tocados[i]) return;
            tocados[i] = true; g.sfx('tic');
            g.contar(g.q('v' + i), 0, CUENTAS[i][1], g.reducir ? 0 : (i ? 700 : 1500), miles, g.E.sal);
            if (Object.keys(tocados).length < 2) return;
            g.espera(g.reducir ? 0 : 1600, function () {
              golpe(g, g.q('preg'), function () {
                g.decir('Cada caso, anotado con lo que pasó después.');
                g.listo();
              });
            });
          });
        },
        lineas: [
          { t: 'En 1988, un equipo médico sigue 4,770 casos así, en seis hospitales.', al: function (g) {
            g.camara(0, 10, 144, 2200, g.E.sua);
            g.archivo('encabezado-nejm-1988', { lado: 'centro', ms: 4600 });
          } },
          { t: 'Anotan lo que se sabía en urgencias y si hubo un infarto o no.', al: function () {} },
          { t: 'Toca los dos marcadores.', al: function (g) { g.quitarArchivo(); g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'Un cuarto de hospital con la cama vacía y un portasueros. Un monitor grande con diecinueve casillas: al tocarlo se encienden una por una, todas del mismo color, las dos primeras con los rótulos edad y presión, y el contador llega a 19. Cae un letrero: ¿con cuáles decides?',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: monitor,
        montar: function (g) {
          var hecho = false, hueco = g.q('c81-e4-m-hueco'), esc = g.q('c81-e4-m-esc');
          g.pos(hueco, 50, 36); esc.setAttribute('transform', 'scale(2.3)');
          parpadeo(g, esc, 2.3);
          g.enTocar(function (id) {
            if (id !== 'mon' || hecho) return;
            hecho = true;
            var n = g.q('nmed');
            for (var m = 0; m < MEDIDAS; m++) (function (m) {
              g.espera(g.reducir ? 0 : 90 * (m + 1), function () { g.op(g.q('med' + m), 1); n.textContent = String(m + 1); if (m % 3 === 0) g.sfx('tic'); });
            })(m);
            NOM.forEach(function (n, i) { g.espera(g.reducir ? 0 : 300 * (i + 1), function () { g.op(g.q('nom' + i), 1); }); });
            g.espera(g.reducir ? 0 : 90 * MEDIDAS + 700, function () {
              golpe(g, g.q('pregm'), function () {
                g.decir('Diecinueve medidas por paciente. Ahora hay que decidir.');
                g.listo();
              }, 'var(--tq-comal)');
            });
          });
        },
        lineas: [
          { t: 'En San Diego, de cada paciente con infarto se anotan 19 medidas.', al: function (g) { g.camara(0, 4, 112, 2400, g.E.sua); } },
          { t: 'Edad, presión arterial y muchas más, en el mismo expediente.', al: function (g) { g.camara(0, 0, 160, 2000, g.E.sua); } },
          { t: 'Toca el monitor.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '8.1',
        lineas: ['Equivocarse cuesta en las dos direcciones.', 'Un infarto enviado a casa, o una cama con monitor ocupada sin razón.',
          '¿Cómo decidirías tú, y cómo sabrías que decides bien?']
      })
    ]
  };
})();
