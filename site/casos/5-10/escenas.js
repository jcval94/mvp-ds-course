/* Caso 5.10 (provisional; E19 de docs/ESTRUCTURA_GENERACION_1.md) · «Dos mediciones» — intro corta de 3 escenas (formato
   del costo del error). Solo el gancho: la apuesta, las mediciones de los tres autos, el asistente y la revelación viven en
   caso.html. Hechos verificados (ficha del caso en casos/staging/): el informe final de West Virginia University
   para el ICCT (15 de mayo de 2014) midió tres autos diésel certificados en California, en cinco rutas y en un viaje de casi
   4,000 km hasta Seattle; el auto A echó en el laboratorio 0.022 g/km de NOx (la norma: 0.07 g/mi, unos 0.043 g/km; «la
   mitad») y en carretera de 15 a 35 veces la norma. Las explicaciones del fabricante («driving patterns and technical
   issues») y la multa penal de 2,800 millones de dólares salen del documento del Departamento de Justicia (caso 16-CR-20394).
   Prueba de spoiler: la intro no nombra la marca ni los modelos (el informe tampoco: autos A, B y C), no dice por qué
   difieren las mediciones ni nombra herramientas, y sus fuentes no cuentan el final. Sin víctimas.
   Dirección de arte: cielo tramado al atardecer con el sol arriba a la izquierda, 5 capas con parallax, una técnica o
   técnico de overol que camina con 6 cuadros, respira y parpadea, laboratorio con foco y penumbra, marcos de HUD, pantalla
   VS y golpes con anticipación. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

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
  /* luz del foco del laboratorio: velo de penumbra con un hueco escalonado que parpadea a pasos */
  function velo(pre, x0, w) {
    var hueco = P.disco(0, 0, 30, 'var(--tq-gris)') + P.disco(0, 0, 22, 'var(--tq-pared)') + P.disco(0, 0, 15, 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="' + x0 + '" y="-20" width="' + w + '" height="130">' +
      R(x0, -20, w, 130, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(x0, -20, w, 130, 'var(--tq-noche)', 'opacity=".6" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }

  /* ---------- un auto sedán visto de lado: 40 x 15 unidades, mira a la derecha, luz arriba a la izquierda ---------- */
  function auto(pre) {
    var s = R(2, 14, 36, 1, 'var(--tq-negro)', 'opacity=".4"');                                   // sombra en el piso
    s += R(0, 6, 40, 6, 'var(--tq-papel)') + R(0, 6, 40, 1, 'var(--tq-blanco)') + R(0, 11, 40, 1, 'var(--tq-papel-sombra)');
    s += R(9, 1, 20, 5, 'var(--tq-papel)') + R(9, 1, 20, 1, 'var(--tq-blanco)') + R(7, 3, 2, 3, 'var(--tq-papel)') + R(29, 3, 3, 3, 'var(--tq-papel)');
    s += R(11, 2, 7, 4, 'var(--tq-vidrio)') + R(19, 2, 8, 4, 'var(--tq-vidrio)') + R(11, 2, 2, 1, 'var(--tq-blanco)', 'opacity=".7"');
    s += R(18, 7, 1, 4, 'var(--tq-papel-sombra)') + R(24, 8, 2, 1, 'var(--tq-papel-sombra)');                   // puerta y manija
    s += R(38, 7, 2, 2, 'var(--tq-luz)') + R(0, 7, 2, 2, 'var(--tq-salsa)') + R(-1, 10, 3, 1, 'var(--tq-gris)');   // faros y escape
    [6, 30].forEach(function (x, i) {
      s += P.g(pre + '-r' + i, x + 2, 13, P.disco(0, 0, 3, 'var(--tq-negro)') + R(-1, -1, 2, 2, 'var(--tq-gris)') +
        '<g data-id="' + pre + '-ry' + i + '">' + R(-1, -3, 2, 1, 'var(--tq-gris)') + R(-1, 2, 2, 1, 'var(--tq-gris)') + '</g>');
    });
    return s;
  }
  /* el medidor portátil: una caja con su manguera al escape */
  function medidor() {
    return R(0, 0, 8, 5, 'var(--tq-oro)') + R(0, 0, 8, 1, 'var(--tq-manila-clara)') + R(7, 0, 1, 5, 'var(--tq-cafe)') +
      R(1, 2, 2, 1, 'var(--tq-salsa-clara)') + R(4, 2, 3, 1, 'var(--tq-ventana)');
  }

  /* ---------- quien mide: 16 x 28 unidades, overol anil y gorra, mira a la derecha, 6 cuadros de caminar ---------- */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  function cuadro(k) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 6, 'var(--tq-anil-gris)');                                                  // brazo de atrás
    s += R(6 + p[0], 20, 2, 7, 'var(--tq-anil-gris)') + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 20, 2, 7, 'var(--tq-anil)') + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(5, 10 + b, 6, 11, 'var(--tq-anil)') + R(5, 10 + b, 1, 11, 'var(--tq-vidrio)', 'opacity=".6"') + R(10, 10 + b, 1, 11, 'var(--tq-anil-gris)');
    s += R(7, 12 + b, 2, 2, 'var(--tq-crema)');                                                             // gafete
    s += R(5, 3 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, 'var(--tq-salsa)') + R(10, 3 + b, 3, 1, 'var(--tq-salsa)');   // cara y gorra
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"') + R(5, 4 + b, 1, 4, 'var(--tq-cafe-oscuro)');
    s += R(10 + a, 11 + b, 2, 6, 'var(--tq-anil)') + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');             // brazo de enfrente
    s += '<g data-s="1">' + R(10 + a, 17 + b, 7, 5, 'var(--tq-oro)') + R(10 + a, 17 + b, 7, 1, 'var(--tq-manila-clara)') + R(13 + a, 16 + b, 2, 1, 'var(--tq-cafe)') + '</g>';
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
  /* ruedas que giran: alterna el rayo de cada rueda */
  function rodar(g, pre) {
    if (g.reducir) return;
    g.cada(90, function (n) { [0, 1].forEach(function (i) { var r = g.q(pre + '-ry' + i); if (r) r.setAttribute('transform', n % 2 ? 'rotate(90)' : ''); }); });
  }

  /* ---------- escena 1: una carretera de California al atardecer ---------- */
  function carretera() {
    var s = P.capa(0.25, cielo('c510-e1-c', -20, 52, 'var(--tq-morado)', 'var(--tq-naranja)') +
      P.disco(28, 18, 11, 'var(--tq-comal)', 'opacity=".18"') + P.disco(28, 18, 8, 'var(--tq-comal-claro)', 'opacity=".35"') +
      P.disco(28, 18, 6, 'var(--tq-luz)') +
      P.g('nube', 0, 0, R(52, 10, 30, 2, 'var(--tq-rosa-oscuro)') + R(58, 8, 16, 2, 'var(--tq-rosa-oscuro)') + R(120, 16, 26, 2, 'var(--tq-rosa-oscuro)') + R(-30, 14, 22, 2, 'var(--tq-rosa-oscuro)')));
    var cerros = '';                                                          // cerros lejanos en un solo tono
    for (var x = -80; x < 260; x += 4) { var h = Math.round(14 + 7 * Math.sin(x / 23) + 4 * Math.sin(x / 9 + 1)); cerros += R(x, 50 - h, 4, h + 6, 'var(--tq-morado-claro)'); }
    s += P.capa(0.45, cerros);
    var medio = '';                                                           // palmeras y un letrero de autopista
    [[-40, 30], [6, 34], [70, 28], [118, 33], [178, 30], [226, 34]].forEach(function (p) {
      var x0 = p[0], top = 56 - p[1];
      medio += R(x0, top, 2, p[1], 'var(--tq-morado)');
      medio += R(x0 - 6, top - 1, 6, 1, 'var(--tq-morado)') + R(x0 + 2, top - 1, 6, 1, 'var(--tq-morado)') + R(x0 - 4, top - 2, 10, 1, 'var(--tq-morado)') +
        R(x0 - 7, top, 3, 1, 'var(--tq-morado)') + R(x0 + 6, top, 3, 1, 'var(--tq-morado)') + R(x0 - 1, top - 3, 4, 1, 'var(--tq-morado)');
    });
    medio += R(92, 30, 2, 26, 'var(--tq-gris)') + R(124, 30, 2, 26, 'var(--tq-gris)') + R(88, 24, 42, 10, 'var(--tq-anil-gris)') +
      R(88, 24, 42, 1, 'var(--tq-vidrio)') + R(90, 26, 38, 6, 'var(--tq-anil-gris)') + T(109, 31, 'FREEWAY', 3.8, 'var(--tq-crema)');
    s += P.capa(0.75, medio + R(-80, 56, 320, 2, 'var(--tq-piedra-oscura)'));
    // la carretera, el acotamiento y el auto con la cajuela abierta
    var c = R(-80, 58, 320, 34, 'var(--tq-suelo)') + R(-80, 58, 320, 1, 'var(--tq-piedra)') + R(-80, 66, 320, 1, 'var(--tq-crema-suave)', 'opacity=".5"');
    c += P.g('rayas', 0, 0, (function () { var r = ''; for (var x = -80; x < 260; x += 16) r += R(x, 80, 8, 1, 'var(--tq-crema)'); return r; })());
    // el auto, a escala 2 junto a la persona; la caja y la manguera van a escala 1 sobre la cajuela
    c += P.g('autoA', 62, 36, '<g transform="scale(2)">' + auto('c510-e1-a') + R(1, 2, 7, 1, 'var(--tq-papel)') + R(1, 3, 1, 3, 'var(--tq-papel-sombra)') + '</g>' +
      P.g('caja', 4, 7, medidor(), 'opacity="0"') + P.g('manguera', 0, 0, R(2, 12, 1, 9, 'var(--tq-gris)') + R(-2, 20, 5, 1, 'var(--tq-gris)'), 'opacity="0"'));
    c += persona('tec', -14, 36);
    s += P.capa(1, c);
    // primer plano en los bordes: un poste de señal y la barrera de contención
    s += P.capa(1.35, R(3, 24, 2, 70, 'var(--tq-gris)') + R(0, 18, 9, 8, 'var(--tq-salsa)') + R(1, 19, 7, 1, 'var(--tq-salsa-clara)', 'opacity=".6"') +
      R(128, 84, 60, 3, 'var(--tq-crema-suave)') + R(128, 84, 60, 1, 'var(--tq-blanco)', 'opacity=".5"') + R(134, 87, 2, 8, 'var(--tq-gris)') + R(152, 87, 2, 8, 'var(--tq-gris)'));
    return s;
  }

  /* ---------- escena 2: el laboratorio contra la carretera ---------- */
  function dos() {
    var s = '';
    // mitad izquierda: el laboratorio (el auto sobre rodillos, un ventilador y el foco)
    var lab = R(-30, -10, 110, 100, 'var(--tq-pared)') + R(-30, 58, 110, 40, 'var(--tq-suelo)') + R(-30, 58, 110, 1, 'var(--tq-piedra-oscura)');
    for (var y = -6; y < 58; y += 8) lab += R(-30, y, 110, 1, 'var(--tq-gris)', 'opacity=".5"');
    lab += R(10, 62, 10, 4, 'var(--tq-gris)') + R(34, 62, 10, 4, 'var(--tq-gris)') + R(10, 62, 10, 1, 'var(--tq-crema-suave)') + R(34, 62, 10, 1, 'var(--tq-crema-suave)');
    lab += P.g('autoLab', 6, 47, auto('c510-e2-l'));
    lab += R(52, 44, 4, 18, 'var(--tq-gris)') + P.disco(54, 46, 7, 'var(--tq-anil-gris)') + P.g('aspa', 54, 46, R(-1, -6, 2, 12, 'var(--tq-crema-suave)') + R(-6, -1, 12, 2, 'var(--tq-crema-suave)'));
    lab += R(26, -10, 1, 14, 'var(--tq-negro)') + R(23, 4, 7, 3, 'var(--tq-oro)') + R(24, 7, 5, 1, 'var(--tq-luz)');      // el foco
    s += P.capa(1, lab + velo('c510-e2-m', -30, 110));
    // mitad derecha: la carretera de noche, con una subida
    var cr = cielo('c510-e2-c', -10, 58, 'var(--tq-noche)', 'var(--tq-morado)', 80, 110) + P.estrellas([[96, 6], [118, 3], [140, 9], [152, 4], [104, 14]]);
    for (var x = 80; x < 190; x += 4) cr += R(x, 52 - Math.round((x - 80) * 0.18), 4, 8 + Math.round((x - 80) * 0.18), 'var(--tq-morado-claro)');
    cr += R(80, 58, 110, 40, 'var(--tq-suelo)') + R(80, 58, 110, 1, 'var(--tq-piedra-oscura)');
    cr += P.g('rayas2', 0, 0, (function () { var r = ''; for (var x = 72; x < 210; x += 14) r += R(x, 76, 7, 1, 'var(--tq-crema)'); return r; })());
    cr += P.g('autoRuta', 104, 52, auto('c510-e2-r') + P.g('caja2', 1, 1, medidor()) + R(-1, 6, 1, 5, 'var(--tq-gris)') + R(-1, 6, 3, 1, 'var(--tq-gris)'));
    cr += P.hot('medidor', 'Tocar el medidor del auto en la carretera', 98, 46, 22, 18, R(102, 50, 14, 10, 'var(--tq-oro)', 'opacity="0"')) + P.g('flecha', 0, 0, P.flecha(109, 40), 'opacity="0"');
    s += '<g clip-path="url(#c510-e2-der)"><defs><clipPath id="c510-e2-der"><rect x="80" y="-20" width="120" height="130"/></clipPath></defs>' + cr + '</g>';
    // la franja central con el VS
    s += R(78, -10, 4, 110, 'var(--tq-tinta)') + R(78, -10, 1, 110, 'var(--tq-piedra-oscura)');
    s += P.g('vs', 0, 0, R(72, 40, 16, 11, 'var(--tq-salsa)') + R(72, 40, 16, 1, 'var(--tq-salsa-clara)') + R(72, 50, 16, 1, 'var(--tq-ladrillo-oscuro)') +
      T(81, 48.5, 'VS', 5, 'var(--tq-sombra)') + T(80, 47.5, 'VS', 5, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    // los marcadores
    s += P.g('hudL', 0, 0, marco(6, 9, 64, 26, 'LABORATORIO') + cifra(38, 24, '1/2', 9, 'var(--tq-anil)', 'numL') + T(38, 31, 'DE LA NORMA', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    s += P.g('hudR', 0, 0, marco(90, 9, 64, 26, 'CARRETERA') + cifra(122, 24, '?', 9, 'var(--tq-comal)', 'numR') + T(122, 31, 'VECES LA NORMA', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    return s;
  }

  var FINAL = C.final({
    codigo: '5.10',
    alt: 'Un expediente cerrado sobre un escritorio, con la etiqueta Caso 5.10, un sello rojo que dice sin resolver y una lupa que lo recorre.',
    lineas: ['El fabricante dio explicaciones: la forma de manejar, fallas técnicas.', 'Después, una sola multa en EE. UU. fue de 2,800 millones de dólares.',
      '¿Cómo sabrías cuál de las dos mediciones dice la verdad?']
  });

  window.CASO = {
    id: '5.10',
    transiciones: { 1: 'humo', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'DOS MEDICIONES',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas antes de ver lo que midió cada auto.', 'Firmas tu recomendación antes de saber qué pasó.'],
    fuentes: [
      { t: 'Thompson, G. J. et al. (2014). In-Use Emissions Testing of Light-Duty Diesel Vehicles in the United States. West Virginia University, para el ICCT', u: 'https://theicct.org/wp-content/uploads/2021/06/WVU_LDDV_in-use_ICCT_Report_Final_may2014.pdf',
        n: 'Los tres autos, las rutas de California y el viaje hasta Seattle, la norma de 0.07 g/mi, los 0.022 g/km del auto A en el laboratorio y sus 15 a 35 veces la norma en carretera.' },
      { t: 'Departamento de Justicia de EE. UU. (2017). Documento del caso 16-CR-20394, Distrito Este de Michigan, con su anexo 2 de hechos', u: 'https://www.justice.gov/opa/press-release/file/924436/dl',
        n: 'Las explicaciones que dio el fabricante en 2014 y la multa de 2,800 millones de dólares.' }
    ],
    escenas: [
      { alt: 'Una carretera de California al atardecer, con el sol bajo a la izquierda, cerros morados, palmeras y un letrero de autopista. Un auto blanco espera en el acotamiento con la cajuela abierta; una persona de overol azul y gorra roja camina con una caja, la deja en la cajuela con una manguera al escape y el auto arranca.',
        camara: { x: 0, y: 0, w: 160 },
        arte: carretera,
        montar: function (g) {
          var nube = g.q('nube');
          g.pos(g.q('autoA'), 62, 36);
          if (!g.reducir) g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
        },
        lineas: [
          { t: 'California, 2014. Tres autos diésel aprobaron su prueba de laboratorio.', al: function (g) {
            g.portada('2014', 'CALIFORNIA', function () { g.archivo('portada-informe-wvu-2014', { lado: 'centro' }); });
          } },
          { t: 'Un equipo universitario les sube un medidor y sale a manejar.', al: function (g) {
            g.quitarArchivo();
            g.camara(30, 14, 112, 2400, g.E.sua);
            caminar(g, 'tec', -14, 46, 36, function () {
              g.qa('[data-id="tec-cuerpo"] [data-s]').forEach(function (x) { x.setAttribute('opacity', 0); });
              g.op(g.q('caja'), 1); g.op(g.q('manguera'), 1); g.sfx('pop');
              g.pop(g.q('tec-reac'));
              g.espera(g.reducir ? 0 : 500, function () { g.op(g.q('tec-reac'), 0); });
            });
          } },
          { t: 'Recorren Los Ángeles, San Diego y San Francisco; uno llega a Seattle.', al: function (g) {
            var a = g.q('autoA'), tec = g.q('tec');
            g.camara(0, 0, 160, 1600, g.E.sua);
            g.op(tec, 0);
            rodar(g, 'c510-e1-a');
            g.chispas(60, 57, { n: 8, color: 'var(--tq-crema-suave)', v: 10, g: -6, vida: 700, ang: Math.PI, abre: 0.6 });
            g.sfx('whoosh');
            if (!g.reducir) g.mover(a, 220, 36, 2600, g.E.ent);   // con movimiento reducido, el auto se queda listo para salir
          } }
        ] },
      { alt: 'La pantalla partida en dos. A la izquierda, un laboratorio con el auto quieto sobre rodillos, un ventilador y un foco; su marcador dice la mitad de la norma. A la derecha, el mismo auto en una carretera de noche, con un medidor en la cajuela; al tocarlo, su marcador sube hasta 15 y luego dice de 15 a 35 veces la norma.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: dos,
        montar: function (g) {
          var esc = g.q('c510-e2-m-esc'), hueco = g.q('c510-e2-m-hueco'), visto = false, aspa = g.q('aspa'), rayas = g.q('rayas2');
          g.pos(hueco, 26, 52); esc.setAttribute('transform', 'scale(1.6)');
          parpadeo(g, esc, 1.6);
          rodar(g, 'c510-e2-l'); rodar(g, 'c510-e2-r');
          if (!g.reducir) {
            g.cada(80, function (n) { aspa.setAttribute('transform', 'translate(54 46) rotate(' + (n % 2 ? 45 : 0) + ')'); });
            g.cada(90, function (n) { g.pos(rayas, -(n % 14), 0); });
          }
          g.enTocar(function (id) {
            if (id !== 'medidor' || visto) return; visto = true;
            g.op(g.q('flecha'), 0);
            golpe(g, g.q('hudR'), function () {
              var n = g.q('numR'), ns = g.q('numR-s');
              g.contar(n, 1, 15, g.reducir ? 0 : 1100, function (v) { ns.textContent = 'x' + v; return 'x' + v; }, g.E.sal);
              g.espera(g.reducir ? 0 : 1300, function () {
                n.textContent = ns.textContent = '15-35';
                n.setAttribute('font-size', 7); ns.setAttribute('font-size', 7);
                g.sfx('golpe'); g.sacudir();
              });
            });
            if (!g.reducir) g.cada(160, function (k) { if (k > 14) return; g.chispas(101, 61, { n: 3, color: 'var(--tq-crema-suave)', v: 8, g: -8, vida: 900, ang: Math.PI, abre: 0.8 }); });
            g.decir('En la carretera: de 15 a 35 veces lo que permite la norma. Es el mismo auto.');
            g.listo();
          });
        },
        lineas: [
          { t: 'En el laboratorio, el auto A echó la mitad de lo que permite la norma.', al: function (g) {
            golpe(g, g.q('hudL'));
            g.espera(g.reducir ? 0 : 400, function () { g.pop(g.q('vs')); g.op(g.q('vs'), 1); });
          } },
          { t: 'Ahora el mismo auto, en la carretera. Toca el medidor.', al: function (g) { g.op(g.q('hudR'), 1); g.op(g.q('flecha'), 1); g.sfx('pop'); } }
        ] },
      FINAL
    ]
  };
})();
