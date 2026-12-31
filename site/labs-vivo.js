// Laboratorios y niveles con vida (lo agrega scripts/build_pages.py a cada página de labs/level-N/).
// Pedido del autor (25 dic 2026): más dinamismo y los mismos logros, letra y colores que las lecciones.
// - En un laboratorio: entrada escalonada, botón de evidencia que late, respuesta con chispas,
//   bits por concepto (15 la primera vez que aciertas) y medalla de tema al acertar todos sus conceptos.
// - En la portada de un nivel: contador de bits, medallas de lecciones y laboratorios, y barras de avance.
// Los bits de laboratorio son locales (clave tads-labs-v1) y no cuentan para la calificación ni para el
// Top 5: esos siguen siendo los de las lecciones (tads-lecciones-v1, que aquí solo se lee).
// Si algo falta en la página, no hace nada.
(function () {
  const m = location.pathname.match(/labs\/level-(\d+)\/([^/]*)$/);
  if (!m) return;
  const NIVEL = Number(m[1]);
  const PAGINA = (m[2] || "index.html").replace(/\.html$/, "") || "index";
  const CLAVE = "tads-labs-v1", CLAVE_LECCIONES = "tads-lecciones-v1", BITS = 15;
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.prototype.slice.call(r.querySelectorAll(s));
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  let memoria = null;
  const almacen = () => leer(CLAVE) || memoria || { v: 1, conceptos: {}, medallas: {} };
  const guardar = (a) => { memoria = a; try { localStorage.setItem(CLAVE, JSON.stringify(a)); } catch (e) { /* queda en memoria */ } };
  const bitsTotales = () => {
    let t = 0;
    const a = almacen(); for (const k in a.conceptos) t += a.conceptos[k].bits;
    const l = leer(CLAVE_LECCIONES); if (l && l.conceptos) for (const k in l.conceptos) t += l.conceptos[k].bits || 0;
    return t;
  };
  const medallasTotales = () => {
    const a = almacen(), l = leer(CLAVE_LECCIONES);
    return Object.keys(a.medallas).length + (l && l.medallas ? Object.keys(l.medallas.tema || {}).length : 0);
  };

  // Medalla de 8 bits con la paleta de las lecciones (variables --tq-* de design/tokens).
  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--tq-${f})"/>`;
  const MEDALLA = `<svg viewBox="0 0 13 15" aria-hidden="true" class="vivo-med">${R(2, 0, 3, 5, "salsa")}${R(8, 0, 3, 5, "anil")}${R(4, 4, 5, 1, "oro")}${R(4, 5, 5, 1, "comal")}${R(3, 6, 7, 7, "comal")}${R(2, 7, 9, 5, "comal")}${R(4, 13, 5, 1, "comal")}${R(3, 7, 2, 2, "comal-claro")}${R(9, 8, 1, 4, "cafe")}${R(5, 8, 3, 3, "comal-claro")}</svg>`;
  const MONEDA = `<svg viewBox="0 0 8 8" aria-hidden="true" class="vivo-moneda">${R(2, 0, 4, 1, "comal-claro")}${R(1, 1, 6, 6, "comal")}${R(0, 2, 8, 4, "comal")}${R(2, 7, 4, 1, "cafe")}${R(2, 2, 1, 3, "luz")}${R(4, 2, 1, 4, "cafe")}</svg>`;

  // ---------- contador en el encabezado ----------
  let hudNum = null;
  function hud() {
    const cab = $(".app-header .header-actions") || $(".header .header-actions") || $(".app-header") || $(".home");
    if (!cab) return;
    const h = document.createElement("span");
    h.className = "vivo-hud"; h.setAttribute("role", "status"); h.setAttribute("aria-live", "polite");
    h.innerHTML = `${MONEDA}<b>0</b><span>bits</span>${MEDALLA}<i>0</i>`;
    cab.insertBefore(h, cab.firstChild);
    hudNum = h;
    pintarHud(false);
  }
  function contar(el, a, b) {
    if (reducir || a === b) { el.textContent = b; return; }
    const t0 = performance.now();
    const paso = (t) => { const k = Math.min(1, (t - t0) / 700); el.textContent = Math.round(a + (b - a) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }
  function pintarHud(animar) {
    if (!hudNum) return;
    const b = $("b", hudNum), i = $("i", hudNum);
    const antes = Number(b.textContent) || 0, ahora = bitsTotales();
    if (animar) { contar(b, antes, ahora); hudNum.classList.remove("vivo-late"); void hudNum.offsetWidth; hudNum.classList.add("vivo-late"); }
    else b.textContent = ahora;
    i.textContent = medallasTotales();
  }

  // ---------- chispas y avisos ----------
  const COLORES = ["comal", "comal-claro", "luz", "salsa", "anil", "crema"];
  function chispas(el, n) {
    if (reducir || !el) return;
    // Con encargos (labs-encargos.js) la tarjeta original queda oculta: las chispas salen de la firma.
    if (!el.getClientRects().length) el = document.querySelector(".encargo .enc-firma") || document.querySelector(".encargo") || el;
    const r = el.getBoundingClientRect();
    for (let k = 0; k < n; k++) {
      const c = document.createElement("i");
      c.className = "vivo-chispa";
      const ang = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
      c.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + Math.min(r.height / 2, 40)}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d - 40}px;background:var(--tq-${COLORES[k % COLORES.length]});animation-delay:${Math.random() * 80}ms`;
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1100);
    }
  }
  function aviso(html, clase) {
    const a = document.createElement("div");
    a.className = "vivo-aviso " + (clase || "");
    a.setAttribute("role", "status");
    a.innerHTML = html;
    document.body.appendChild(a);
    setTimeout(() => a.classList.add("vivo-fuera"), clase === "medalla" ? 3800 : 1900);
    setTimeout(() => a.remove(), clase === "medalla" ? 4400 : 2500);
  }

  // ---------- laboratorio ----------
  function concepto() {
    // Nivel 2 no usa .lesson-intro: su título vive en #lessonTitle.
    const h = $(".lesson-intro h1") || $("#lessonTitle");
    return h ? h.textContent.trim() : "";
  }
  function conceptosDelTema() {
    return $$(".shell-concepts button, .shell-concepts a, .concept-strip button").map((b) => b.textContent.trim()).filter(Boolean);
  }
  const intentos = {};
  function registrar(ok, tarjeta) {
    const c = concepto(); if (!c) return;
    const k = `N${NIVEL}/${PAGINA}/${c}`;
    if (!ok) { intentos[k] = (intentos[k] || 0) + 1; return; }
    const a = almacen();
    if (a.conceptos[k]) { chispas(tarjeta, 10); return; }
    a.conceptos[k] = { bits: BITS, primera: !intentos[k], fecha: Date.now() };
    const lista = conceptosDelTema(), mk = `N${NIVEL}/${PAGINA}`;
    const completo = lista.length > 0 && lista.every((x) => a.conceptos[`N${NIVEL}/${PAGINA}/${x}`]);
    const nueva = completo && !a.medallas[mk];
    if (nueva) a.medallas[mk] = Date.now();
    guardar(a);
    chispas(tarjeta, 26);
    aviso(`${MONEDA}<b>+${BITS} bits</b>${intentos[k] ? "" : "<span>A la primera</span>"}`, "bits");
    pintarHud(true);
    if (nueva) setTimeout(() => {
      const tema = ($(".module-link.active .module-label") || $(".block-nav > a.active") || {}).textContent || "este tema";
      aviso(`${MEDALLA}<b>Medalla de laboratorio</b><span>${tema.replace(/^\s*\d+\s*/, "").trim()}: todos los conceptos resueltos</span>`, "medalla");
      chispas($(".vivo-aviso.medalla"), 40);
    }, 900);
    marcarConceptos();
  }
  function marcarConceptos() {
    const a = almacen();
    $$(".shell-concepts button, .shell-concepts a, .concept-strip button").forEach((b) => {
      b.classList.toggle("vivo-hecho", !!a.conceptos[`N${NIVEL}/${PAGINA}/${b.textContent.trim()}`]);
    });
  }
  let ultimoConcepto = "";
  function entrada() {
    const c = concepto();
    if (c === ultimoConcepto) return;
    ultimoConcepto = c;
    marcarConceptos();
    if (reducir) return;
    $$(".lesson-intro, .scene-card, .narrator-subtitle, .visual-shell, .practice-panel, .phase-card, .journey-rail").forEach((el, i) => {
      el.classList.remove("vivo-sube"); void el.offsetWidth;
      el.style.setProperty("--d", `${Math.min(i, 6) * 70}ms`);
      el.classList.add("vivo-sube");
    });
  }
  const visto = new WeakMap();
  function vigilarRespuestas() {
    const ver = new MutationObserver((cambios) => {
      for (const c of cambios) {
        const el = c.target;
        if (c.attributeName !== "class" || !(el instanceof Element)) continue;
        const v1 = el.classList.contains("feedback"), v2 = el.id === "feedback";
        if (!v1 && !v2) continue;
        const ok = v1 ? el.classList.contains("success") : el.classList.contains("ok");
        const mal = v1 ? el.classList.contains("error") : el.classList.contains("bad");
        // Solo una respuesta nueva cuenta: nuestras propias clases y los re-pintados iguales no.
        const firma = `${ok}|${mal}|${concepto()}|${el.textContent}`;
        if (visto.get(el) === firma) continue;
        visto.set(el, firma);
        if (!ok && !mal) continue;
        el.classList.remove("vivo-ok", "vivo-mal"); void el.offsetWidth;
        el.classList.add(ok ? "vivo-ok" : "vivo-mal");
        registrar(ok, el);
      }
      entrada();
    });
    ver.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"], childList: true, characterData: true });
  }

  // ---------- portada del nivel ----------
  function portada() {
    const lista = $(".lecciones-nivel");
    const tarjetas = $$(".enc-fila, .module-card, .block-row, .cards .card");
    if (!lista && !tarjetas.length) return;
    const a = almacen(), l = leer(CLAVE_LECCIONES) || {};
    const medLecc = (l.medallas && l.medallas.tema) || {};
    // Lecciones: medalla de tema ganada en la lección (clave N{nivel}·T{k}).
    if (lista) {
      // Por renglón: un caso bloqueado (labs-encargos.js) no es enlace y no debe recorrer la cuenta de temas.
      $$("li", lista).forEach((li, i) => {
        const enl = $("a", li);
        if (enl && medLecc[`N${NIVEL}·T${i + 1}`]) { enl.classList.add("vivo-ganada"); enl.insertAdjacentHTML("afterbegin", MEDALLA); }
      });
    }
    // Laboratorios: conceptos resueltos sobre el total que dice cada tarjeta.
    let hechos = 0, total = 0;
    tarjetas.forEach((t, i) => {
      const enl = t.matches("a") ? t : $("a", t);
      const slug = enl ? (enl.getAttribute("href") || "").split("?")[0].replace(/\.html$/, "") : "";
      const n = Number((t.textContent.match(/(\d+)\s+(?:lecciones|conceptos)/) || [])[1]) || 0;
      const r = Object.keys(a.conceptos).filter((k) => k.startsWith(`N${NIVEL}/${slug}/`)).length;
      hechos += Math.min(r, n); total += n;
      const pct = n ? Math.round((Math.min(r, n) / n) * 100) : 0;
      const barra = document.createElement("span");
      barra.className = "vivo-barra"; barra.setAttribute("role", "img"); barra.setAttribute("aria-label", `${Math.min(r, n)} de ${n} conceptos resueltos en el laboratorio`);
      barra.innerHTML = `<i style="--p:${pct}%"></i>`;
      t.appendChild(barra);
      if (a.medallas[`N${NIVEL}/${slug}`]) t.insertAdjacentHTML("afterbegin", `<span class="vivo-sello">${MEDALLA}</span>`);
      t.classList.add("vivo-sube"); t.style.setProperty("--d", `${120 + i * 80}ms`);
    });
    if (lista) {
      const bits = bitsTotales(), meds = medallasTotales();
      const cab = document.createElement("div");
      cab.className = "vivo-nivel";
      cab.innerHTML = `<span>${MONEDA}<b data-n="${bits}">0</b> bits</span><span>${MEDALLA}<b data-n="${meds}">0</b> medallas</span><span class="vivo-avance"><i style="--p:${total ? Math.round((hechos / total) * 100) : 0}%"></i></span>`;
      // Con laboratorios y casos en dos zonas (labs-encargos.js), el avance del nivel va arriba de las dos.
      const dos = $(".portada-dos");
      if (dos) { cab.classList.add("vivo-nivel-franja"); dos.insertAdjacentElement("beforebegin", cab); }
      else lista.insertBefore(cab, lista.firstChild);
      $$("b[data-n]", cab).forEach((b) => contar(b, 0, Number(b.dataset.n)));
      lista.classList.add("vivo-sube");
      const sig = $$("li a", lista).find((x) => !x.classList.contains("vivo-ganada"));
      if (sig) sig.classList.add("vivo-siguiente");
    }
  }

  const iniciar = () => {
    document.documentElement.classList.add("vivo");
    // En la portada del nivel el contador va dentro de la franja de lecciones; en el laboratorio, arriba.
    if (PAGINA === "index") portada();
    else { hud(); entrada(); vigilarRespuestas(); }
  };
  // El laboratorio se dibuja con JavaScript: esperamos a que exista su encabezado.
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(iniciar, 0));
  else setTimeout(iniciar, 0);
})();
