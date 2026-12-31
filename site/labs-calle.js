// Calle del puesto (lo agrega scripts/build_pages.py a cada página de labs/level-N/, después de los encargos).
// Decisión del autor (25 dic 2026): la calle 8 bits es el marco visual y los encargos de Don Juan son lo
// que se hace en cada parada.
// - En un laboratorio: una calle de noche con el puesto de Don Juan y un farol por concepto del tema.
//   Paco camina al concepto abierto; el farol se enciende cuando ese concepto queda resuelto (los mismos
//   registros de labs-vivo.js, clave tads-labs-v1, o la firma del encargo en esta visita). Tocar un farol
//   abre ese concepto con la navegación que ya trae el laboratorio.
// - En la portada del nivel: la misma calle es el mapa del nivel, con un farol por tema.
// No cambia respuestas, bits ni medallas. Si algo falta en la página, no hace nada.
(function () {
  const m = location.pathname.match(/labs\/level-(\d+)\/([^/]*)$/);
  if (!m) return;
  const NIVEL = Number(m[1]);
  const PAGINA = (m[2] || "index.html").replace(/\.html$/, "") || "index";
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.prototype.slice.call(r.querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const texto = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  const labs = () => { try { return JSON.parse(localStorage.getItem("tads-labs-v1") || "null") || {}; } catch (e) { return {}; } };

  // ---------- dibujo 8 bits (paleta --tq-* de design/tokens) ----------
  // Mejora del 30 dic 2026 (pedido del autor: «la animación y el arte son muy sencillos»): la calle se dibuja en tres
  // capas con profundidad (cielo, edificios de atrás y la calle), los faroles alumbran la banqueta al encenderse,
  // Paco camina con cuatro cuadros y parpadea, y el puesto tiene foquitos, vapor y a Don Juan picando. Mismo estilo
  // 8 bits, misma paleta y la misma escala de los fondos (labs-calle-fondos.js).
  const R = (x, y, w, h, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--tq-${f})"${o == null ? "" : ` fill-opacity="${o}"`}/>`;
  // Azar fijo: la misma calle cada vez que se dibuja.
  const azar = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

  // Paco (10 x 16): parado (parpadea) y cuatro cuadros de caminata con brazos que se balancean y un brinquito.
  const brazo = (x, v) => (v < 0 ? R(x, 6, 1, 1, "anil") + R(x, 7, 1, 2, "piel") : v > 0 ? R(x, 6, 1, 3, "anil") + R(x, 9, 1, 2, "piel") : R(x, 6, 1, 2, "anil") + R(x, 8, 1, 2, "piel"));
  const pierna = (x, alza, dy) => (alza ? R(x, 12 + dy + 1, 2, 1, "traje") + R(x, 13 + dy + 1, 2, 1, "negro") : R(x, 13 + dy, 2, 2 - dy, "traje") + R(x, 15, 2, 1, "negro"));
  function cuerpoPaco(c, ojos) {
    const arriba = R(2, 0, 6, 2, "cafe-oscuro") + R(3, 0, 3, 1, "cafe") + R(1, 1, 1, 3, "cafe-oscuro") + R(2, 2, 6, 4, "piel") + R(2, 2, 6, 1, "cafe-oscuro")
      + ojos + R(2, 4, 1, 1, "rosa", 0.55) + R(7, 4, 1, 1, "rosa", 0.55) + R(4, 5, 2, 1, "rosa-oscuro")
      + R(1, 6, 8, 5, "anil") + R(7, 6, 2, 5, "anil-gris") + R(4, 6, 2, 2, "blanco") + brazo(0, c.bi) + brazo(9, c.bd)
      + R(2, 11, 6, 1, "cafe-oscuro") + R(4, 11, 2, 1, "oro") + R(2, 12, 6, 1, "traje");
    return `<g transform="translate(0 ${c.dy})">${arriba}</g>${pierna(2, c.pi, c.dy)}${pierna(6, c.pd, c.dy)}`;
  }
  const OJOS = R(3, 3, 1, 1, "negro") + R(6, 3, 1, 1, "negro");
  const CUADROS = [
    { dy: 0, pi: 1, pd: 0, bi: 1, bd: -1 },
    { dy: -1, pi: 0, pd: 0, bi: 0, bd: 0 },
    { dy: 0, pi: 0, pd: 1, bi: -1, bd: 1 },
    { dy: -1, pi: 0, pd: 0, bi: 0, bd: 0 },
  ];
  const PACO = `<svg viewBox="0 0 10 16" overflow="visible" aria-hidden="true"><g class="calle-quieto">${cuerpoPaco({ dy: 0, pi: 0, pd: 0, bi: 0, bd: 0 }, `<g class="calle-ojos">${OJOS}</g>`)}</g>${CUADROS.map((c, k) => `<g class="calle-cuadro" style="--c:${k}">${cuerpoPaco(c, OJOS)}</g>`).join("")}</svg>`;
  // La calle llena el ancho de su tarjeta: el mundo mide al menos lo que se ve (alto fijo de 60) y los faroles se
  // reparten para que quepan todos cuando hay lugar; si no caben, la cámara sigue a Paco (revisión de niveles,
  // 27 dic 2026: antes quedaba un hueco oscuro a la derecha o se cortaban los faroles de las orillas).
  // Fondos de la calle (labs-calle-fondos.js, plan del 29 dic 2026): una escena por tema en el tramo que lleva a
  // su farol y, en el Nivel 1, Canaca y la señora de los tacos de canasta al arranque. Un tramo con escena se
  // ensancha lo que la escena pide; si no caben, la cámara sigue a Paco como siempre.
  const PASO = 50, INICIO = 44, FIN = 31, PASO_MIN = 30, PASO_MAX = 120, ARRANQUE = 32;
  function medidas(n, visible, escenas, extras) {
    const libre = n > 1 ? (visible - INICIO - FIN) / (n - 1) : PASO;
    const paso = visible > 0 ? Math.max(PASO_MIN, Math.min(PASO_MAX, libre)) : PASO;
    const lugar = [], pos = [];
    let cur = ARRANQUE;
    extras.forEach((e) => { lugar.push({ e, x: cur }); cur += e.w + 2; });
    for (let i = 0; i < n; i++) {
      const e = escenas[i], desde = i ? pos[i - 1] + 8 : cur;
      const p = Math.round(Math.max(i ? pos[i - 1] + paso : INICIO + (cur - ARRANQUE), e ? desde + e.w + 6 : 0));
      if (e) lugar.push({ e, x: Math.round(desde + (p - 6 - desde - e.w) / 2) });
      pos.push(p);
    }
    return { pos, lugar, W: Math.ceil(Math.max(pos[n - 1] + FIN, visible || 0)) };
  }
  // Capa del cielo (se mueve a un cuarto de lo que se mueve la cámara): degradado con tramado, estrellas que titilan,
  // luna, nubes que pasan despacio, una estrella fugaz, los cerros y una antena con su foco rojo.
  const PARALAJE = { lejos: 0.25, atras: 0.6 };
  function cielo(W) {
    const trama = (id, fondo, punto) => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse">${R(0, 0, 2, 2, fondo)}${R(0, 0, 1, 1, punto)}${R(1, 1, 1, 1, punto)}</pattern>`;
    let o = `<defs>${trama("calle-trama-a", "cielo", "noche")}${trama("calle-trama-b", "cielo-bajo", "cielo")}</defs>`;
    o += R(0, 0, W, 13, "noche") + `<rect x="0" y="13" width="${W}" height="4" fill="url(#calle-trama-a)"/>` + R(0, 17, W, 12, "cielo")
      + `<rect x="0" y="29" width="${W}" height="4" fill="url(#calle-trama-b)"/>` + R(0, 33, W, 15, "cielo-bajo");
    const mx = W - 24;
    // La luna va abajo del cordón del papel picado (y = 7 a 11), en el cielo que se ve entre el papel y los techos.
    o += `<circle cx="${mx}" cy="16" r="12" fill="var(--tq-luz)" fill-opacity="0.05"/><circle cx="${mx}" cy="16" r="7" fill="var(--tq-luz)" fill-opacity="0.08"/>`;
    [3, 5, 7, 7, 7, 5, 3].forEach((w, k) => { o += R(mx - (w - 1) / 2, 13 + k, w, 1, "crema"); });
    o += R(mx - 1, 15, 1, 1, "crema-suave") + R(mx + 1, 17, 2, 1, "crema-suave") + R(mx - 2, 17, 1, 1, "crema-suave") + R(mx + 2, 14, 1, 1, "crema-suave");
    for (let x = 3, k = 0; x < W; k++) {
      const y = 1 + Math.floor(azar(k + 0.5) * 26);
      if (!(Math.abs(x - mx) < 14 && y > 2 && y < 28)) {
        if (azar(k + 0.3) > 0.62) o += `<rect class="calle-estrella" x="${x}" y="${y}" width="1" height="1" fill="var(--tq-crema)" style="--k:${k % 7}"/>`;
        else o += R(x, y, 1, 1, azar(k + 0.7) > 0.5 ? "crema" : "crema-suave", y > 18 ? 0.55 : 1);
        if (azar(k + 0.9) > 0.9 && y < 18) o += R(x - 1, y, 3, 1, "crema", 0.45) + R(x, y - 1, 1, 3, "crema", 0.45);
      }
      x += 7 + Math.floor(azar(k) * 9);
    }
    for (let x = 18, k = 0; x < W; k++) {
      const y = 5 + Math.floor(azar(k + 9) * 13);
      o += `<g class="calle-nube" style="--k:${k % 3}">${R(x, y, 14, 2, "vacio", 0.7)}${R(x + 3, y - 1, 7, 1, "vacio", 0.7)}${R(x + 16, y + 1, 6, 1, "vacio", 0.55)}</g>`;
      x += 90 + Math.floor(azar(k + 4) * 90);
    }
    const fx = Math.round(W * 0.4);
    o += `<g class="calle-fugaz">${R(fx, 6, 1, 1, "blanco")}${R(fx + 1, 5, 2, 1, "crema", 0.7)}${R(fx + 3, 4, 3, 1, "crema", 0.35)}</g>`;
    const cerro = (x) => 35 + Math.round(3 * Math.sin(x / 29) + 2 * Math.sin(x / 11 + 1) + 2 * Math.sin(x / 53 + 2));
    for (let x = 0; x < W; x += 3) { const h = cerro(x); o += R(x, h, 3, 48 - h, "noche"); }
    const ax = Math.round(W * 0.62 / 3) * 3, ay = cerro(ax);
    o += R(ax + 1, ay - 13, 1, 13, "gris") + R(ax - 1, ay - 9, 5, 1, "gris", 0.8) + R(ax, ay - 5, 3, 1, "gris", 0.8) + `<rect class="calle-antena" x="${ax + 1}" y="${ay - 14}" width="1" height="1" fill="var(--tq-salsa)"/>`;
    return o;
  }
  // Capa de los edificios de atrás (se mueve a 0.6 de la cámara): más altos, más oscuros y con pocas luces.
  function atras(W) {
    let o = "";
    for (let x = 4, k = 0; x < W; k++) {
      const w = 14 + Math.floor(azar(k + 40) * 12), h = 18 + Math.floor(azar(k + 50) * 13), top = 48 - h;
      // Huecos entre edificios para que se vean los cerros.
      if (azar(k + 80) > 0.72) { x += w; continue; }
      o += R(x, top, w, h, "tinta") + R(x, top, w, 1, "vacio");
      if (azar(k + 60) > 0.55) o += R(x + 2, top - 3, 4, 3, "traje") + R(x + 2, top - 3, 4, 1, "gris", 0.7);
      for (let wy = top + 3; wy < 44; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 4) {
        const a = azar(wx * 3 + wy);
        if (a > 0.84) o += R(wx, wy, 2, 2, "ventana", 0.45);
        else if (a > 0.62) o += R(wx, wy, 2, 2, "ventana-noche");
      }
      x += w + 2 + Math.floor(azar(k + 70) * 10);
    }
    return o;
  }
  // La calle (se mueve con la cámara): fondos de los temas, edificios, papel picado, banqueta, puesto y faroles.
  function mundo(n, pos, lugar, W) {
    let o = `<defs><pattern id="calle-asfalto" width="5" height="3" patternUnits="userSpaceOnUse">${R(1, 0, 1, 1, "vacio", 0.6)}${R(4, 2, 1, 1, "sombra", 0.5)}</pattern></defs>`;
    // Lo lejano de las escenas (pirámide, volcán, campanario, voladores) va detrás de los edificios.
    lugar.forEach(({ e, x }) => { if (e.cielo) o += `<g class="calle-fondo">${e.cielo(x)}</g>`; });
    // Edificios de enfrente: mismo lugar y tamaño que antes, ahora con cornisa, sombra, tinacos, antenas y teles.
    for (let x = 30, k = 0; x < W; k++) {
      const w = 12 + ((k * 5) % 13), h = 12 + ((k * 7) % 15), top = 48 - h;
      o += R(x, top, w, h, "morado") + R(x, top, w, 1, "morado-claro") + R(x + w - 2, top + 1, 2, h - 1, "sombra", 0.3);
      if (k % 3 === 1) o += R(x + 2, top - 3, 4, 3, "traje") + R(x + 2, top - 3, 4, 1, "gris") + R(x + 3, top - 1, 1, 1, "gris");
      else if (k % 4 === 2) o += R(x + w - 4, top - 6, 1, 6, "gris") + R(x + w - 6, top - 5, 5, 1, "gris");
      for (let wy = 50 - h; wy < 44; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 5) if ((wx + wy) % 3) {
        if (!((wx * wy) % 7)) o += R(wx, wy, 2, 2, "vacio");
        else if (!((wx * wy) % 13)) o += `<rect class="calle-tv" x="${wx}" y="${wy}" width="2" height="2" fill="var(--tq-vidrio)"/>`;
        else o += R(wx, wy, 2, 2, "ventana") + R(wx, wy + 1, 2, 1, "comal", 0.45) + ((wx + wy) % 5 ? "" : R(wx, wy, 1, 2, "rosa-oscuro"));
        o += R(wx, wy + 2, 2, 1, "sombra", 0.35);
      }
      x += w + 2;
    }
    const papel = ["rosa", "anil", "comal", "salsa-clara"];
    for (let x = 0, k = 0; x < W; x += 6, k++) o += `<rect class="calle-papel" x="${x}" y="${8 + (k % 2)}" width="4" height="3" fill="var(--tq-${papel[k % 4]})" style="--k:${k % 5}"/>`;
    o += R(0, 7, W, 1, "gris");
    // Banqueta con juntas, guarnición y asfalto con grano.
    o += R(0, 47, W, 1, "piedra-oscura") + R(0, 48, W, 2, "pared") + R(0, 50, W, 1, "piedra-oscura", 0.55) + R(0, 51, W, 9, "suelo") + `<rect x="0" y="52" width="${W}" height="8" fill="url(#calle-asfalto)"/>`;
    for (let x = 2; x < W; x += 9) o += R(x, 48, 1, 2, "suelo", 0.6);
    for (let x = 4; x < W; x += 14) o += R(x, 55, 7, 1, "pared");
    // Locales, vendedores y teles: delante de los edificios y detrás de los faroles y de Paco.
    lugar.forEach(({ e, x }) => { o += `<g class="calle-fondo"${e.id ? ` data-escena="${e.id}"` : ""}>${e.frente(x)}</g>`; });
    // El puesto de Don Juan: luz en la banqueta, toldo con foquitos, trompo que gira, comal con vapor y Don Juan
    // picando detrás del mostrador.
    o += R(0, 47, 36, 3, "luz", 0.16) + R(3, 29, 26, 8, "luz", 0.07);
    o += R(2, 26, 28, 3, "salsa");
    for (let x = 2; x < 30; x += 4) o += R(x, 26, 2, 3, "crema") + R(x + 2, 29, 2, 1, "salsa");
    o += R(4, 29, 1, 8, "madera") + R(27, 29, 1, 8, "madera");
    let focosA = "", focosB = "";
    for (let k = 0; k < 6; k++) {
      const fx = 6 + k * 4;
      o += R(fx, 30, 1, 1, "vacio");
      const f = R(fx, 30, 1, 1, "ventana") + R(fx - 1, 30, 3, 2, "luz", 0.25);
      if (k % 2) focosB += f; else focosA += f;
    }
    o += `<g class="calle-r">${focosA}</g><g class="calle-r-b">${focosB}</g>`;
    o += R(17, 30, 5, 5, "piel") + R(17, 29, 5, 2, "salsa") + R(18, 32, 1, 1, "negro") + R(20, 32, 1, 1, "negro") + R(18, 33, 3, 1, "negro") + R(16, 35, 7, 2, "blanco");
    o += `<g class="calle-r">${R(23, 34, 2, 1, "piel")}${R(25, 32, 1, 2, "crema-suave")}</g><g class="calle-r-b">${R(23, 33, 1, 1, "piel")}${R(23, 31, 1, 2, "crema-suave")}</g>`;
    o += R(8, 29, 4, 9, "suadero") + R(7, 31, 6, 5, "naranja") + `<rect class="calle-brasa" x="9" y="28" width="2" height="1" fill="var(--tq-comal-claro)"/>`;
    o += `<g class="calle-r">${R(7, 32, 6, 1, "comal")}${R(7, 34, 6, 1, "salsa-clara")}</g><g class="calle-r-b">${R(7, 33, 6, 1, "comal")}${R(7, 35, 6, 1, "salsa-clara")}</g>`;
    o += R(4, 37, 24, 11, "madera") + R(4, 37, 24, 2, "madera-clara") + R(14, 35, 9, 2, "negro") + R(4, 46, 24, 2, "cafe-oscuro");
    [15, 18, 21].forEach((vx, k) => { o += `<rect class="calle-vapor" x="${vx}" y="32" width="1" height="2" fill="var(--tq-crema)" fill-opacity="0.5" style="--k:${k}"/>`; });
    // Faroles: el cono de luz y el charco en la banqueta solo se ven encendidos; las polillas, también.
    for (let i = 0; i < n; i++) {
      const s = pos[i];
      o += `<g class="calle-farol" data-i="${i}"><g class="calle-luz">${R(s - 1, 30, 3, 4, "luz", 0.26)}${R(s - 3, 34, 7, 4, "luz", 0.21)}${R(s - 5, 38, 11, 4, "luz", 0.17)}${R(s - 7, 42, 15, 5, "luz", 0.14)}${R(s - 9, 47, 19, 3, "luz", 0.3)}${R(s - 5, 50, 11, 1, "luz", 0.18)}</g>`
        + `<circle class="calle-halo" cx="${s + 0.5}" cy="28.5" r="11" fill="var(--tq-luz)"/>`
        + R(s - 1, 45, 3, 2, "gris") + R(s, 30, 1, 17, "gris") + R(s - 3, 27, 1, 3, "gris") + R(s + 3, 27, 1, 3, "gris")
        + `<rect class="calle-foco" x="${s - 2}" y="27" width="5" height="3"/>` + R(s - 2, 30, 5, 1, "gris") + R(s - 2, 26, 5, 1, "gris") + R(s - 1, 25, 3, 1, "gris") + R(s, 24, 1, 1, "gris")
        + `<g class="calle-polilla">${R(s + 4, 25, 1, 1, "crema")}${R(s - 4, 29, 1, 1, "crema-suave")}</g>`
        + `${R(s - 4, 40, 9, 6, "papel")}<text x="${s + 0.5}" y="45" font-size="5" text-anchor="middle" fill="var(--tq-tinta)" font-family="var(--font-pixel)">${i + 1}</text></g>`;
    }
    const capa = (clase, dentro) => `<svg class="calle-capa ${clase}" viewBox="0 0 ${W} 60" preserveAspectRatio="none" aria-hidden="true">${dentro}</svg>`;
    return capa("calle-lejos", cielo(W)) + capa("calle-atras", atras(W)) + `<svg class="calle-mundo" viewBox="0 0 ${W} 60" aria-hidden="true">${o}</svg>`;
  }

  // Farol chico de la tira (la calle encogida al bajar).
  const FAROL_CHICO = '<svg viewBox="0 0 7 12" aria-hidden="true"><rect x="2" y="0" width="3" height="1" fill="var(--tq-gris)"/><rect class="calle-tf-foco" x="1" y="1" width="5" height="3"/><rect x="3" y="4" width="1" height="8" fill="var(--tq-gris)"/></svg>';
  const TIRA_ALTO = 52;

  // ---------- la calle ----------
  // paradas: [{ nombre, hecho: () => bool, abrir: () => void }]
  const FONDOS = window.TADS_CALLE_FONDOS || {};
  const escenaDe = (slug) => ((FONDOS.temas || {})[NIVEL] || {})[slug] || null;
  const EXTRAS = (FONDOS.arranque || {})[NIVEL] || [];
  // escenas: la escena de fondo de cada parada (o null), en el mismo orden.
  function calle(ancla, paradas, rotulo, escenas) {
    const n = paradas.length;
    const sec = document.createElement("section");
    sec.className = "calle";
    sec.setAttribute("aria-label", rotulo);
    // La tira de faroles es la calle encogida al bajar (elegida por el autor el 29 dic 2026: «Solo faroles»).
    sec.innerHTML = `<div class="calle-vista"><div class="calle-cam"></div></div><p class="calle-pie"><span class="calle-donde"></span><span class="calle-cuenta"></span></p><div class="calle-tira" role="group" aria-label="Faroles de la calle">${paradas.map((p, i) => `<button type="button" class="calle-tf" data-i="${i}">${FAROL_CHICO}<span>${i + 1}</span></button>`).join("")}</div>`;
    ancla.insertAdjacentElement("beforebegin", sec);
    const vista = $(".calle-vista", sec), cam = $(".calle-cam", sec);
    let paco = null, marca = null, lejos = null, detras = null, W = 0, pos = [], lugar = [], visibleArmado = -1, tx = 0;
    const x = (i) => (pos[i] / W) * 100;
    let actual = -1, encendidos = null, colocado = false;
    // Dibuja la calle al ancho que se ve; se vuelve a dibujar si la tarjeta cambia de ancho.
    function armar() {
      const visible = vista.clientHeight ? Math.round((vista.clientWidth / vista.clientHeight) * 60) : 0;
      if (Math.abs(visible - visibleArmado) < 4) return false;
      visibleArmado = visible;
      ({ pos, lugar, W } = medidas(n, visible, escenas || [], EXTRAS));
      cam.style.aspectRatio = `${W}/60`;
      const izq = paco && paco.classList.contains("izq");
      cam.innerHTML = `${mundo(n, pos, lugar, W)}<span class="calle-marca" aria-hidden="true">!</span><span class="calle-paco${izq ? " izq" : ""}" style="left:${actual < 0 ? (20 / W) * 100 : x(actual)}%">${PACO}</span>${paradas.map((p, i) => `<button type="button" class="calle-parada" data-i="${i}" style="left:${x(i)}%"></button>`).join("")}`;
      paco = $(".calle-paco", sec); marca = $(".calle-marca", sec); lejos = $(".calle-lejos", sec); detras = $(".calle-atras", sec);
      if (actual >= 0) marca.style.left = `${x(actual)}%`;
      // La calle jugable (labs-calle-juego.js) dibuja encima: le avisamos cada vez que la calle se vuelve a armar.
      sec.dispatchEvent(new CustomEvent("calle:armada", { bubbles: true, detail: { pos, lugar, W, paradas, nivel: NIVEL, pagina: PAGINA } }));
      return true;
    }
    armar();

    function camara() {
      const ancho = vista.clientWidth, cw = cam.offsetWidth;
      const px = actual < 0 ? 0 : (x(actual) / 100) * cw;
      tx = Math.min(0, Math.max(ancho - cw, ancho / 2 - px));
      cam.style.transform = `translateX(${tx}px)`;
      // Paralaje: el cielo y los edificios de atrás se quedan un poco atrás de la cámara (cubren igual la vista).
      lejos.style.transform = `translateX(${-tx * (1 - PARALAJE.lejos)}px)`;
      detras.style.transform = `translateX(${-tx * (1 - PARALAJE.atras)}px)`;
    }
    function pintar(i) {
      const lit = paradas.map((p) => p.hecho());
      $$(".calle-farol", sec).forEach((g, k) => { g.classList.toggle("on", lit[k]); g.classList.toggle("aqui", k === i && !lit[k]); });
      $$(".calle-parada, .calle-tf", sec).forEach((b) => {
        const k = Number(b.dataset.i);
        b.setAttribute("aria-label", `Parada ${k + 1} de ${n}: ${paradas[k].nombre}${lit[k] ? ", resuelta" : ""}`);
        if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      $$(".calle-tf", sec).forEach((b, k) => { b.classList.toggle("on", lit[k]); b.classList.toggle("aqui", k === i); });
      // Un farol que se acaba de encender: destello y moneda que sube.
      if (encendidos && !reducir) lit.forEach((v, k) => { if (v && !encendidos[k]) destello(k); });
      const todos = lit.every(Boolean);
      if (todos && encendidos && !encendidos.every(Boolean) && !reducir) { sec.classList.remove("calle-fiesta"); void sec.offsetWidth; sec.classList.add("calle-fiesta"); fuegos(); }
      sec.classList.toggle("calle-completa", todos);
      encendidos = lit;
      if (i < 0) colocado = true;
      if (i !== actual && i >= 0) {
        const camina = colocado && !reducir;
        if (!camina) paco.style.transition = marca.style.transition = "none";
        if (camina) {
          // Paco camina a paso parejo: un tramo largo tarda más que uno corto (antes, todo tardaba 0.9 s).
          const desde = actual >= 0 ? pos[actual] : 20, dur = Math.max(0.6, Math.min(2.6, Math.abs(pos[i] - desde) / 38));
          sec.style.setProperty("--calle-dur", `${dur.toFixed(2)}s`);
          paco.classList.toggle("izq", i < actual);
          paco.classList.add("anda");
          clearTimeout(paco._t); paco._t = setTimeout(() => paco.classList.remove("anda"), dur * 1000);
        }
        actual = i;
        paco.style.left = `${x(i)}%`;
        marca.style.left = `${x(i)}%`;
        camara();
        if (!camina) { void paco.offsetWidth; paco.style.transition = marca.style.transition = ""; }
        colocado = true;
      }
      marca.hidden = actual < 0 || lit[actual];
      // Solo escribe el texto si cambió: reescribirlo avisaba al observador del laboratorio y la calle se volvía a
      // pintar en cada cuadro (unas 60 veces por segundo, gasto de batería en el celular).
      texto($(".calle-donde", sec), actual >= 0 ? `Parada ${actual + 1} de ${n} · ${paradas[actual].nombre}` : "");
      const c = lit.filter(Boolean).length;
      texto($(".calle-cuenta", sec), `${c} ${c === 1 ? "farol encendido" : "faroles encendidos"}`);
    }
    // Todos los faroles encendidos: tres cohetes en el cielo, cerca de Paco.
    function fuegos() {
      const svg = $(".calle-mundo", sec);
      if (!svg) return;
      const centro = actual >= 0 ? pos[actual] : pos[0], colores = ["comal-claro", "rosa", "anil", "ventana"];
      let g = "";
      [-34, 0, 30].forEach((dx, k) => {
        const bx = Math.round(Math.max(12, Math.min(W - 12, centro + dx))), by = 12 + (k % 2) * 5;
        let s = R(bx, by, 1, 1, "blanco");
        for (let a = 0; a < 8; a++) {
          const cx = Math.round(Math.cos((a * Math.PI) / 4) * 5), cy = Math.round(Math.sin((a * Math.PI) / 4) * 5);
          s += R(bx + cx, by + cy, 1, 1, colores[k]) + R(bx + Math.round(cx / 2), by + Math.round(cy / 2), 1, 1, colores[(k + 1) % 4]);
        }
        g += `<g class="calle-cohete" style="--k:${k}">${s}</g>`;
      });
      svg.insertAdjacentHTML("beforeend", `<g class="calle-fuegos">${g}</g>`);
      setTimeout(() => { const f = $(".calle-fuegos", sec); if (f) f.remove(); }, 2600);
    }
    function destello(k) {
      const g = $$(".calle-farol", sec)[k];
      if (!g) return;
      g.classList.remove("prende"); void g.getBoundingClientRect(); g.classList.add("prende");
      const mon = document.createElement("span");
      mon.className = "calle-moneda";
      mon.style.left = `${x(k)}%`;
      cam.appendChild(mon);
      setTimeout(() => mon.remove(), 1000);
    }
    sec.addEventListener("click", (e) => {
      const b = e.target.closest(".calle-parada, .calle-tf");
      if (b) paradas[Number(b.dataset.i)].abrir();
    });
    const alCambiar = () => {
      if (armar()) {
        // Dibujo nuevo: faroles y Paco en su lugar, sin destellos ni caminata.
        if (encendidos) {
          const pv = actual; encendidos = null; actual = -2; colocado = false;
          pintar(pv < 0 ? -1 : pv);
          if (pv < 0) actual = pv;
        }
      }
      camara();
    };
    if (window.ResizeObserver) { const ro = new ResizeObserver(alCambiar); ro.observe(vista); }
    else window.addEventListener("resize", alCambiar);
    // Fuera de la pantalla, la calle no anima nada (batería).
    if (window.IntersectionObserver) new IntersectionObserver((es) => sec.classList.toggle("calle-pausa", !es[es.length - 1].isIntersecting)).observe(vista);
    fijar(sec);
    encoger(sec);
    pintar.sec = sec;
    return pintar;
  }

  // ---------- la calle encogida: solo faroles ----------
  // Cuando ya va fija arriba y bajas un poco más, la calle se vuelve una tira delgada con los faroles numerados
  // (encendidos, apagados y el de ahorita marcado). Al regresar a donde estaba, vuelve a ser la calle completa.
  // Lo que deja de ocupar queda como margen, para que el contenido de abajo no brinque.
  function encoger(sec) {
    const centinela = document.createElement("div");
    centinela.className = "calle-centinela";
    centinela.setAttribute("aria-hidden", "true");
    sec.insertAdjacentElement("beforebegin", centinela);
    const vista = $(".calle-vista", sec), pie = $(".calle-pie", sec);
    let chica = false;
    function medidas() {
      if (chica) return;
      const vh = vista.offsetHeight;
      sec.style.setProperty("--calle-vh", `${vh}px`);
      sec.style.setProperty("--calle-comp", `${Math.max(0, vh + pie.offsetHeight - TIRA_ALTO)}px`);
    }
    function poner(v) {
      if (v === chica) return;
      medidas();
      // El foco no se queda en un botón que se esconde: pasa al mismo farol en la otra vista.
      const f = document.activeElement, enCalle = f && sec.contains(f) && f.dataset.i != null ? f.dataset.i : null;
      chica = v;
      sec.classList.toggle("calle-chica", v);
      if (enCalle != null) { const otro = $(`${v ? ".calle-tf" : ".calle-parada"}[data-i="${enCalle}"]`, sec); if (otro) otro.focus({ preventScroll: true }); }
    }
    function revisar() {
      const fija = getComputedStyle(sec).position === "sticky";
      const top = parseFloat(sec.style.getPropertyValue("--calle-top")) || 0;
      const y = centinela.getBoundingClientRect().top;
      // Con un margen para que no tiemble justo en la orilla.
      if (!fija) poner(false);
      else if (!chica && y < top - 24) poner(true);
      else if (chica && y > top - 4) poner(false);
    }
    let pend = false;
    addEventListener("scroll", () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; revisar(); }); } }, { passive: true });
    addEventListener("resize", () => { medidas(); revisar(); });
    medidas(); revisar();
  }

  // ---------- la calle fija arriba ----------
  // Se pega debajo de lo que ya va fijo arriba (la barra de la página y, en algunos niveles, la tira de temas o de
  // conceptos), y reserva su alto en
  // scroll-padding-top para que el foco del teclado y los saltos a un ancla no queden tapados por la calle.
  function fijar(sec) {
    // Lo que ya va fijo arriba antes de la calle (la barra y, según el nivel y el ancho, la tira de temas o de
    // conceptos): la calle se pega debajo de todo eso.
    const fijos = () => {
      const out = [];
      for (const el of document.body.getElementsByTagName("*")) {
        if (el === sec) break;
        if (el.contains(sec)) continue;
        const cs = getComputedStyle(el);
        if ((cs.position !== "sticky" && cs.position !== "fixed") || cs.top === "auto" || cs.display === "none") continue;
        const h = el.getBoundingClientRect().height;
        if (h > 0 && h < innerHeight / 2) out.push(el);
      }
      return out;
    };
    const medir = () => {
      const lista = fijos();
      const top = Math.round(lista.reduce((t, e) => Math.max(t, (parseFloat(getComputedStyle(e).top) || 0) + e.getBoundingClientRect().height), 0));
      sec.style.setProperty("--calle-top", `${top}px`);
      const fija = getComputedStyle(sec).position === "sticky";
      document.documentElement.style.scrollPaddingTop = fija ? `${top + sec.offsetHeight + 8}px` : "";
    };
    medir();
    if (window.ResizeObserver) { const ro = new ResizeObserver(medir); ro.observe(sec); fijos().forEach((e) => ro.observe(e)); }
    window.addEventListener("resize", medir);
  }

  // ---------- laboratorio: un farol por concepto ----------
  function botonesConcepto() {
    for (const s of ["[data-level-concepts] button", ".shell-concepts a, .shell-concepts button", ".concept-strip button"]) {
      const l = $$(s).filter((b) => b.textContent.trim());
      if (l.length) return l;
    }
    return [];
  }
  const tituloActual = () => (($(".lesson-intro h1") || $("#lessonTitle") || $("main.lesson #title") || {}).textContent || "").trim();
  const firmados = new Set();
  function laboratorio() {
    const botones = botonesConcepto();
    const ancla = $(".lesson-intro") || $("main section.intro") || $(".intro") || $("main.lesson > .scene-card");
    if (botones.length < 2 || !ancla) return;
    const nombres = botones.map((b) => b.textContent.trim());
    const paradas = nombres.map((nombre, i) => ({
      nombre,
      hecho: () => firmados.has(nombre) || !!(labs().conceptos || {})[`N${NIVEL}/${PAGINA}/${nombre}`],
      abrir: () => { const b = botonesConcepto()[i]; if (b) b.click(); },
    }));
    // En un laboratorio, la escena de su tema va antes del primer farol.
    const pintar = calle(ancla, paradas, "Calle del puesto: un farol por concepto", [escenaDe(PAGINA)]);
    const indice = () => {
      const t = tituloActual(), k = nombres.indexOf(t);
      if (k >= 0) return k;
      const bs = botonesConcepto();
      const a = bs.findIndex((b) => b.classList.contains("active") || b.getAttribute("aria-current") || (b.parentElement && b.parentElement.classList.contains("active")));
      return a >= 0 ? a : 0;
    };
    let pendiente = false;
    const refrescar = () => {
      pendiente = false;
      const i = indice();
      if ($(".encargo .enc-firma.hecha")) firmados.add(nombres[i]);
      pintar(i);
    };
    // Nivel 2 cambia de concepto recargando la página: Paco sale de la parada donde estaba.
    const CLAVE_VISTA = `tads-calle-${NIVEL}/${PAGINA}`;
    let previa = -1;
    try { previa = Number(sessionStorage.getItem(CLAVE_VISTA)); } catch (e) { previa = -1; }
    const inicial = indice();
    if (previa >= 0 && previa < nombres.length && previa !== inicial && !reducir) { pintar(previa); setTimeout(refrescar, 250); }
    else refrescar();
    window.addEventListener("pagehide", () => { try { sessionStorage.setItem(CLAVE_VISTA, String(indice())); } catch (e) { /* sin memoria de sesión */ } });
    new MutationObserver((cambios) => {
      if (cambios.every((c) => pintar.sec.contains(c.target))) return;
      if (!pendiente) { pendiente = true; requestAnimationFrame(refrescar); }
    })
      .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  }

  // ---------- portada del nivel: un farol por tema ----------
  function portada() {
    const tarjetas = $$(".enc-fila, .module-card, .block-row, .cards .card");
    if (tarjetas.length < 2) return;
    const lista = tarjetas[0].parentElement;
    const ancla = $(".enc-bandeja-cab") || lista;
    if (!ancla) return;
    const paradas = tarjetas.map((t) => {
      const enl = t.matches("a") ? t : $("a", t);
      const href = enl ? enl.getAttribute("href") || "" : "";
      const slug = href.split("?")[0].replace(/\.html$/, "");
      const n = Number((t.textContent.match(/(\d+)\s+(?:lecciones|conceptos)/) || [])[1]) || 0;
      const nombre = (($("h2, h3", t) || $("b, strong", t) || {}).textContent || slug).trim();
      const hecho = () => {
        const datos = labs(), conceptos = datos.conceptos || {};
        const r = Object.keys(conceptos).filter((k) => k.startsWith(`N${NIVEL}/${slug}/`)).length;
        return !!(datos.medallas || {})[`N${NIVEL}/${slug}`] || (n > 0 && r >= n);
      };
      return { nombre, slug, hecho, abrir: () => { if (href) location.href = href; } };
    });
    // En la portada, cada tema trae su escena en el tramo que lleva a su farol.
    const pintar = calle(ancla, paradas, "Calle del puesto: mapa del nivel, un farol por tema", paradas.map((p) => escenaDe(p.slug.split("/").pop())));
    const sig = paradas.findIndex((p) => !p.hecho());
    pintar(-1);
    // Paco sale del puesto y camina al primer tema pendiente.
    setTimeout(() => pintar(sig < 0 ? paradas.length - 1 : sig), reducir ? 0 : 350);
    // Al volver de un tema (botón atrás o de otra pestaña), el farol recién ganado se enciende aquí mismo y Paco
    // camina al siguiente tema pendiente.
    const volver = () => {
      if (document.visibilityState !== "visible") return;
      const k = paradas.findIndex((p) => !p.hecho());
      pintar(k < 0 ? paradas.length - 1 : k);
    };
    addEventListener("pageshow", (e) => { if (e.persisted) volver(); });
    document.addEventListener("visibilitychange", volver);
  }

  function iniciar() {
    document.documentElement.classList.add("con-calle");
    if (PAGINA === "index") portada();
    else laboratorio();
  }
  // Los laboratorios se dibujan con JavaScript y los encargos se montan después: esperamos un poco.
  const arrancar = () => setTimeout(iniciar, 30);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
