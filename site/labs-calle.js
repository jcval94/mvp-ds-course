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
  const labs = () => { try { return JSON.parse(localStorage.getItem("tads-labs-v1") || "null") || {}; } catch (e) { return {}; } };

  // ---------- dibujo 8 bits (paleta --tq-* de design/tokens) ----------
  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--tq-${f})"/>`;
  const PACO = `<svg viewBox="0 0 10 16" aria-hidden="true">${R(2, 0, 6, 2, "cafe-oscuro")}${R(1, 1, 1, 3, "cafe-oscuro")}${R(2, 2, 6, 4, "piel")}${R(2, 2, 6, 1, "cafe-oscuro")}${R(3, 3, 1, 1, "negro")}${R(6, 3, 1, 1, "negro")}${R(4, 5, 2, 1, "rosa-oscuro")}${R(1, 6, 8, 5, "anil")}${R(4, 6, 2, 2, "blanco")}${R(0, 7, 1, 3, "piel")}${R(9, 7, 1, 3, "piel")}${R(2, 11, 6, 2, "traje")}<g class="calle-p1">${R(2, 13, 2, 2, "traje")}${R(2, 15, 2, 1, "negro")}</g><g class="calle-p2">${R(6, 13, 2, 2, "traje")}${R(6, 15, 2, 1, "negro")}</g></svg>`;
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
  function mundo(n, pos, lugar, W) {
    let o = R(0, 0, W, 30, "cielo") + R(0, 30, W, 18, "cielo-bajo");
    for (let x = 7; x < W; x += 23) o += R(x, 2 + ((x * 7) % 12), 1, 1, "crema");
    o += R(W - 18, 4, 6, 6, "crema") + R(W - 16, 3, 2, 8, "crema") + R(W - 19, 6, 8, 2, "crema");
    // Lo lejano de las escenas (pirámide, volcán, campanario, voladores) va detrás de los edificios.
    lugar.forEach(({ e, x }) => { if (e.cielo) o += `<g class="calle-fondo">${e.cielo(x)}</g>`; });
    for (let x = 30, k = 0; x < W; k++) {
      const w = 12 + ((k * 5) % 13), h = 12 + ((k * 7) % 15);
      o += R(x, 48 - h, w, h, "morado");
      for (let wy = 50 - h; wy < 44; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 5) if ((wx + wy) % 3) o += R(wx, wy, 2, 2, (wx * wy) % 7 ? "ventana" : "vacio");
      x += w + 2;
    }
    const papel = ["rosa", "anil", "comal", "salsa-clara"];
    for (let x = 0, k = 0; x < W; x += 6, k++) o += `<rect class="calle-papel" x="${x}" y="${8 + (k % 2)}" width="4" height="3" fill="var(--tq-${papel[k % 4]})" style="--k:${k % 5}"/>`;
    o += R(0, 7, W, 1, "gris") + R(0, 48, W, 12, "suelo") + R(0, 47, W, 1, "piedra-oscura");
    for (let x = 4; x < W; x += 14) o += R(x, 54, 7, 1, "pared");
    // Locales, vendedores y teles: delante de los edificios y detrás de los faroles y de Paco.
    lugar.forEach(({ e, x }) => { o += `<g class="calle-fondo">${e.frente(x)}</g>`; });
    // El puesto de Don Juan: toldo, trompo, comal y Don Juan detrás del mostrador.
    o += R(2, 26, 28, 3, "salsa");
    for (let x = 2; x < 30; x += 4) o += R(x, 26, 2, 3, "crema");
    o += R(4, 29, 1, 8, "madera") + R(27, 29, 1, 8, "madera");
    o += R(17, 30, 5, 5, "piel") + R(17, 29, 5, 2, "salsa") + R(18, 32, 1, 1, "negro") + R(20, 32, 1, 1, "negro") + R(18, 33, 3, 1, "negro") + R(16, 35, 7, 2, "blanco");
    o += R(8, 29, 4, 9, "suadero") + R(7, 31, 6, 5, "naranja") + `<rect class="calle-brasa" x="9" y="28" width="2" height="1" fill="var(--tq-comal-claro)"/>`;
    o += R(4, 37, 24, 11, "madera") + R(4, 37, 24, 2, "madera-clara") + R(14, 35, 9, 2, "negro");
    for (let i = 0; i < n; i++) {
      const s = pos[i];
      o += `<g class="calle-farol" data-i="${i}"><circle class="calle-halo" cx="${s + 0.5}" cy="30" r="11" fill="var(--tq-luz)"/>${R(s, 30, 1, 17, "gris")}<rect class="calle-foco" x="${s - 2}" y="27" width="5" height="3"/>${R(s - 1, 26, 3, 1, "gris")}${R(s - 4, 40, 9, 6, "papel")}<text x="${s + 0.5}" y="45" font-size="5" text-anchor="middle" fill="var(--tq-tinta)" font-family="var(--font-pixel)">${i + 1}</text></g>`;
    }
    return `<svg class="calle-mundo" viewBox="0 0 ${W} 60" aria-hidden="true">${o}</svg>`;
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
    let paco = null, marca = null, W = 0, pos = [], lugar = [], visibleArmado = -1;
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
      paco = $(".calle-paco", sec); marca = $(".calle-marca", sec);
      if (actual >= 0) marca.style.left = `${x(actual)}%`;
      return true;
    }
    armar();

    function camara() {
      const ancho = vista.clientWidth, cw = cam.offsetWidth;
      const px = actual < 0 ? 0 : (x(actual) / 100) * cw;
      cam.style.transform = `translateX(${Math.min(0, Math.max(ancho - cw, ancho / 2 - px))}px)`;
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
      if (todos && encendidos && !encendidos.every(Boolean) && !reducir) { sec.classList.remove("calle-fiesta"); void sec.offsetWidth; sec.classList.add("calle-fiesta"); }
      sec.classList.toggle("calle-completa", todos);
      encendidos = lit;
      if (i < 0) colocado = true;
      if (i !== actual && i >= 0) {
        const camina = colocado && !reducir;
        if (!camina) paco.style.transition = marca.style.transition = "none";
        if (camina) {
          paco.classList.toggle("izq", i < actual);
          paco.classList.add("anda");
          clearTimeout(paco._t); paco._t = setTimeout(() => paco.classList.remove("anda"), 900);
        }
        actual = i;
        paco.style.left = `${x(i)}%`;
        marca.style.left = `${x(i)}%`;
        camara();
        if (!camina) { void paco.offsetWidth; paco.style.transition = marca.style.transition = ""; }
        colocado = true;
      }
      marca.hidden = actual < 0 || lit[actual];
      $(".calle-donde", sec).textContent = actual >= 0 ? `Parada ${actual + 1} de ${n} · ${paradas[actual].nombre}` : "";
      const c = lit.filter(Boolean).length;
      $(".calle-cuenta", sec).textContent = `${c} ${c === 1 ? "farol encendido" : "faroles encendidos"}`;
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
    fijar(sec);
    encoger(sec);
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
    new MutationObserver(() => { if (!pendiente) { pendiente = true; requestAnimationFrame(refrescar); } })
      .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  }

  // ---------- portada del nivel: un farol por tema ----------
  function portada() {
    const tarjetas = $$(".module-card, .block-row, .cards .card");
    if (tarjetas.length < 2) return;
    const lista = tarjetas[0].parentElement;
    const ancla = $(".enc-bandeja-cab") || lista;
    if (!ancla) return;
    const datos = labs(), conceptos = datos.conceptos || {}, medallas = datos.medallas || {};
    const paradas = tarjetas.map((t) => {
      const enl = t.matches("a") ? t : $("a", t);
      const href = enl ? enl.getAttribute("href") || "" : "";
      const slug = href.split("?")[0].replace(/\.html$/, "");
      const n = Number((t.textContent.match(/(\d+)\s+(?:lecciones|conceptos)/) || [])[1]) || 0;
      const r = Object.keys(conceptos).filter((k) => k.startsWith(`N${NIVEL}/${slug}/`)).length;
      const nombre = (($("h2, h3", t) || $("b, strong", t) || {}).textContent || slug).trim();
      return { nombre, slug, hecho: () => !!medallas[`N${NIVEL}/${slug}`] || (n > 0 && r >= n), abrir: () => { if (href) location.href = href; } };
    });
    // En la portada, cada tema trae su escena en el tramo que lleva a su farol.
    const pintar = calle(ancla, paradas, "Calle del puesto: mapa del nivel, un farol por tema", paradas.map((p) => escenaDe(p.slug.split("/").pop())));
    const sig = paradas.findIndex((p) => !p.hecho());
    pintar(-1);
    // Paco sale del puesto y camina al primer tema pendiente.
    setTimeout(() => pintar(sig < 0 ? paradas.length - 1 : sig), reducir ? 0 : 350);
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
