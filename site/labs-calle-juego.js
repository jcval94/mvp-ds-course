// Calle jugable (pedido del autor, 31 dic 2026: «que Paco se pueda mover con las teclas y que haya elementos
// interactivos»; eligió las ideas en la página de revisión). Va encima de la Calle del puesto (labs-calle.js), que
// avisa con el evento «calle:armada» cada vez que se dibuja. Aquí:
// - Paco camina con ← → (o A y D) cuando la calle tiene el foco; Shift corre; Inicio lo lleva al puesto, Fin al
//   último farol y 1 a 9 a ese farol. Enter (o E) habla con quien está enfrente o abre el farol donde está parado.
//   Tocar la calle lo hace caminar hasta ahí. Esc suelta la calle. Fuera de la calle, las flechas siguen bajando la
//   página.
// - Cada personaje responde al tocarlo: 1.ª vez su frase, 2.ª vez otra con un guiño al tema, 3.ª vez la página baja
//   a la lección (labs-calle-dialogos.js). Al pasar Paco por enfrente, el personaje reacciona.
// - Paco se aburre: a los 30 s bosteza y a los 2 min se sienta; mira hacia el mouse.
// - La hora del alumno pinta el cielo (amanecer, día, atardecer, noche); el calendario pone jacarandas, Semana Santa,
//   Día del Niño, fin de curso, fiestas patrias, Día de Muertos y posadas; hay lluvia, neblina y viento según la
//   temporada; el domingo hay más gente y el viernes de noche, música.
// - Huevos de pascua: ↑↑↓↓←→←→ (máscara de luchador), escribir «taco», el gato de las 3 y el cierre del Nivel 14.
// - Don Juan prende el trompo dorado si vuelves días seguidos (sin castigo si faltas) y la señora te saluda por tu
//   nombre si entraste con tu cuenta.
// No cambia respuestas, bits, medallas ni avance: solo dibuja y mueve a Paco. Si algo falta, no hace nada.
(function () {
  const D = window.TADS_CALLE_DIALOGOS || {};
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PARALAJE = { lejos: 0.25, atras: 0.6 };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.prototype.slice.call(r.querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const R = (x, y, w, h, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--tq-${f})"${o == null ? "" : ` fill-opacity="${o}"`}/>`;
  const azar = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  const guardado = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };

  // ---------- fecha y hora ----------
  // Para revisar una fecha sin esperarla: ?calle-fecha=2027-03-26T20:00 (solo cambia el dibujo).
  function ahora() {
    const q = new URLSearchParams(location.search).get("calle-fecha");
    const d = q ? new Date(q) : new Date();
    return isNaN(d) ? new Date() : d;
  }
  const md = (d) => (d.getMonth() + 1) * 100 + d.getDate();
  function pascua(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
  }
  function hora(d) {
    const h = d.getHours() + d.getMinutes() / 60;
    return h >= 6 && h < 8 ? "amanecer" : h >= 8 && h < 18 ? "dia" : h >= 18 && h < 20 ? "tarde" : "noche";
  }
  // Fin de la Generación 1 (docs/ESTRUCTURA_GENERACION_1.md): confeti ese día.
  const FIN_G1 = "2027-05-08";
  function temporada(d) {
    const m = md(d), t = [], dia = Math.floor(d / 864e5), h = d.getHours();
    const p = pascua(d.getFullYear()), jueves = new Date(p - 3 * 864e5), lunes = new Date(+p + 864e5);
    if (m >= 301 && m <= 415) t.push("jacaranda");
    if (d >= new Date(jueves.toDateString()) && d < new Date(lunes.toDateString())) t.push("santa");
    if (m === 430) t.push("nino");
    if (`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` === FIN_G1) t.push("fin");
    if (m >= 901 && m <= 916) t.push("patrias");
    if (m >= 1028 && m <= 1102) t.push("muertos");
    if (m >= 1216 || m <= 106) t.push("posadas");
    if ((m >= 601 && m <= 930 && h >= 15 && h < 22 && azar(dia) > 0.35) || (m >= 401 && m <= 531 && h >= 16 && h < 21 && azar(dia) > 0.8)) t.push("lluvia");
    if ((m >= 1101 || m <= 229) && h >= 6 && h < 10) t.push("neblina");
    if (m >= 201 && m <= 331) t.push("viento");
    if (d.getDay() === 0) t.push("domingo");
    if (d.getDay() === 5 && h >= 19) t.push("viernes");
    if (h === 3) t.push("gato");
    return t;
  }

  // ---------- el alumno (solo en su navegador) ----------
  function nombre() {
    const s = guardado("tdd-sesion");
    if (!s || !s.access_token || s.expires_at < Date.now()) return "";
    try {
      const p = JSON.parse(decodeURIComponent(escape(atob(s.access_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))));
      const n = (p.user_metadata && (p.user_metadata.full_name || p.user_metadata.name)) || "";
      return n.trim().split(/\s+/)[0] || "";
    } catch (e) { return ""; }
  }
  const firmados = () => Object.keys(((guardado("tads-labs-v1") || {}).conceptos) || {}).length;
  // Días seguidos de visita: el trompo de Don Juan se pone dorado desde el segundo día seguido.
  function racha(d) {
    const hoy = d.toDateString(), ayer = new Date(d - 864e5).toDateString(), r = guardado("tads-calle-dias") || {};
    if (r.ultimo !== hoy) {
      r.racha = r.ultimo === ayer ? (r.racha || 1) + 1 : 1;
      r.ultimo = hoy;
      try { localStorage.setItem("tads-calle-dias", JSON.stringify(r)); } catch (e) { /* sin memoria */ }
    }
    return r.racha || 1;
  }

  // ---------- dibujos propios ----------
  function persona(x, o = {}) {
    const ropa = o.ropa || "anil", pelo = o.pelo || "cafe-oscuro";
    let s = R(x + 1, 35, 4, 4, "piel") + R(x + 1, 34, 4, 2, pelo) + R(x + 2, 36, 1, 1, "negro") + R(x + 4, 36, 1, 1, "negro");
    s += R(x, 39, 6, 5, ropa) + R(x - 1, 39, 1, 4, ropa) + R(x + 6, 39, 1, 4, ropa) + R(x + 1, 44, 2, 3, o.pierna || "traje") + R(x + 3, 44, 2, 3, o.pierna || "traje");
    s += R(x + 1, 47, 2, 1, "negro") + R(x + 3, 47, 2, 1, "negro");
    if (o.gorra) s += R(x + 1, 33, 4, 2, o.gorra) + R(x + 4, 34, 3, 1, o.gorra);
    if (o.botones) s += R(x + 1, 40, 1, 1, o.botones) + R(x + 4, 40, 1, 1, o.botones) + R(x + 1, 42, 1, 1, o.botones) + R(x + 4, 42, 1, 1, o.botones);
    return s;
  }
  // Señor en silla de ruedas con gorra roja (Nivel 2, nota del autor). 12 de ancho, mira a la derecha.
  const SILLA = () => R(3, 33, 4, 2, "salsa") + R(6, 34, 3, 1, "salsa") + R(3, 35, 4, 4, "piel") + R(5, 36, 1, 1, "negro") + R(2, 34, 2, 2, "cafe-oscuro")
    + R(2, 39, 6, 4, "anil-gris") + R(7, 40, 2, 1, "piel") + R(3, 43, 6, 2, "traje") + R(8, 45, 2, 2, "traje")
    + R(1, 37, 1, 8, "gris") + R(1, 43, 8, 1, "gris") + `<circle cx="4" cy="45" r="3" fill="none" stroke="var(--tq-gris)" stroke-width="1"/>` + R(4, 45, 1, 1, "gris") + R(9, 47, 1, 1, "negro");
  // Señor con miedo rodeado de policías (Nivel 3, nota del autor): cuatro si cabe (34 de ancho), dos si no (20).
  const MIEDO = (cuatro) => {
    let s = "";
    (cuatro ? [0, 7, 21, 28] : [0, 14]).forEach((dx) => { s += persona(dx, { ropa: "anil-gris", pierna: "traje", gorra: "traje", botones: "oro" }); });
    return s + persona(cuatro ? 14 : 7, { ropa: "crema", pierna: "cafe", pelo: "negro" }) + R(cuatro ? 15 : 8, 35, 4, 1, "piel");
  };
  const PASEANTE = (k) => persona(0, { ropa: ["rosa", "comal", "anil", "salsa-clara", "morado-claro"][k % 5], gorra: k % 2 ? "salsa" : null, pierna: k % 3 ? "traje" : "anil-gris" });
  const MASCARA = '<svg viewBox="0 0 8 6" aria-hidden="true"><rect x="0" y="0" width="8" height="5" fill="var(--tq-salsa)"/><rect x="1" y="2" width="2" height="1" fill="var(--tq-crema)"/><rect x="5" y="2" width="2" height="1" fill="var(--tq-crema)"/><rect x="3" y="0" width="2" height="5" fill="var(--tq-oro)"/></svg>';
  const TACO = (x, y, k) => `<g transform="translate(${x} ${y})"><g class="cj-taco" style="--k:${k}">${R(0, 1, 5, 2, "comal-claro")}${R(1, 0, 3, 1, "comal-claro")}${R(1, 1, 3, 1, "suadero")}${R(2, 0, 1, 1, "salsa")}</g></g>`;

  // ---------- montar sobre una calle ----------
  document.addEventListener("calle:armada", (ev) => {
    const sec = ev.target;
    if (!sec || !sec.classList || !sec.classList.contains("calle")) return;
    try { montar(sec, ev.detail || {}); } catch (e) { /* la calle sigue funcionando sin la capa jugable */ }
  });

  function montar(sec, info) {
    const { pos = [], lugar = [], W = 0, paradas = [], nivel = 0, pagina = "index" } = info;
    const vista = $(".calle-vista", sec), cam = $(".calle-cam", sec);
    if (!vista || !cam || !W) return;
    const J = sec._juego || (sec._juego = estado(sec, nivel));
    J.W = W; J.pos = pos; J.paradas = paradas; J.vista = vista; J.cam = cam;
    // La calle explica: los cuadros de cada concepto de este laboratorio (labs-calle-explica.js).
    J.explica = pagina !== "index" ? ((window.TADS_CALLE_EXPLICA || {})[nivel] || {})[pagina] || null : null;
    J.paco = $(".calle-paco", sec); J.lejos = $(".calle-lejos", sec); J.atras = $(".calle-atras", sec); J.mundo = $(".calle-mundo", sec);

    // Lo que se puede tocar: el puesto, las escenas con diálogo y los paseantes.
    J.cosas = [{ id: "puesto", x: 16, w: 28 }].concat(lugar.filter((l) => l.e && l.e.id && D[l.e.id]).map((l) => ({ id: l.e.id, x: l.x + l.e.w / 2, w: l.e.w })));
    dibujarCielo(J);
    const capa = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    capa.setAttribute("class", "cj-capa");
    capa.setAttribute("viewBox", `0 0 ${W} 60`);
    capa.setAttribute("aria-hidden", "true");
    J.miedoX = null;
    capa.innerHTML = decorados(J, lugar);
    (J.paco ? cam.insertBefore(capa, J.paco) : cam.appendChild(capa));
    J.capa = capa;
    J.movibles = $$(".cj-movil", capa).map((g) => ({ g, id: g.dataset.id, x: Number(g.dataset.x), desde: Number(g.dataset.desde), hasta: Number(g.dataset.hasta), dir: 1, w: Number(g.dataset.w) }));
    J.movibles.forEach((m) => { J.cosas.push({ id: m.id, movil: m, x: m.x + m.w / 2, w: m.w }); });
    if (J.miedoX != null) J.cosas.push({ id: "3/miedo", x: J.miedoX, w: J.miedoW });
    J.banderas = $$(".cj-bandera", capa);
    J.faroles = $$(".calle-farol", J.mundo || cam);

    // Botones sobre cada cosa: clic o toque para hablar.
    J.cosas.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cj-cosa";
      b.dataset.id = c.id;
      b.setAttribute("aria-label", `${(D[c.id] || {}).n || c.id}: tocar para que hable`);
      b.style.left = `${((c.x - c.w / 2) / W) * 100}%`;
      b.style.width = `${(c.w / W) * 100}%`;
      c.boton = b;
      cam.appendChild(b);
    });
    cam.insertAdjacentHTML("beforeend", '<span class="cj-bang" aria-hidden="true" hidden>!</span><div class="cj-globo" hidden></div>');
    J.bang = $(".cj-bang", cam); J.globo = $(".cj-globo", cam);
    puestoCrece(J);
    if (J.paco && J.mascara) J.paco.insertAdjacentHTML("beforeend", `<span class="cj-mascara">${MASCARA}</span>`);
    if (J.px != null && J.paco) { J.paco.style.left = `${(J.px / W) * 100}%`; requestAnimationFrame(() => camara(J)); }
    if (!J.listo) preparar(J, sec);
    if (J.explica) vigilarConcepto(J);
  }

  // ---------- la calle explica ----------
  // Paco llega al farol de un concepto: Don Juan saca su pizarrón y la calle lo cuenta en cuadros, una vez por
  // concepto en cada visita. Se repite con Enter frente al farol o con el botón del pie.
  const actualDe = (J) => { const b = $(".calle-parada[aria-current]", J.cam); return b ? Number(b.dataset.i) : -1; };
  function vigilarConcepto(J) {
    if (J.obsConcepto) J.obsConcepto.disconnect();
    const revisar = () => {
      const i = actualDe(J);
      if (i < 0 || i === J.conceptoVisto) return;
      J.conceptoVisto = i;
      // Espera a que Paco llegue al farol (deja de caminar) antes de sacar el pizarrón.
      const llega = () => { if (J.paco && J.paco.classList.contains("anda")) J.tLlega = setTimeout(llega, 300); else if (!J.vistos[i] && actualDe(J) === i) explicar(J, i); };
      clearTimeout(J.tLlega); J.tLlega = setTimeout(llega, reducir ? 100 : 900);
    };
    J.obsConcepto = new MutationObserver(revisar);
    J.obsConcepto.observe(J.cam, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    revisar();
    if (J.botonExplica) J.botonExplica.hidden = false;
  }
  function cuadrosDe(J, i) {
    const p = J.paradas[i];
    return p && J.explica ? J.explica[p.nombre] || null : null;
  }
  function cerrarExplica(J) {
    clearTimeout(J.tCuadro);
    J.explicando = -1;
    J.pizarraActual = null;
    J.contesta = null;
    if (J.respuestas) J.respuestas.hidden = true;
    const g = J.capa && $(".cj-pizarra", J.capa);
    if (g) g.remove();
    if (J.leyenda) J.leyenda.hidden = true;
    J.sec.classList.remove("cj-explicando");
  }
  function explicar(J, i) {
    const cuadros = cuadrosDe(J, i);
    if (!cuadros) return false;
    J.vistos[i] = true;
    const p = J.pos[i];
    return pizarron(J, p - 72 >= 2 ? p - 72 : Math.min(J.W - 66, p + 8), cuadros, J.paradas[i].nombre, i);
  }
  // El pizarrón de Don Juan en la banqueta: muestra cuadros [texto, dibujo] uno tras otro. Lo usan la calle que
  // explica (un concepto) y los minijuegos (una escena). «quien» es el farol o el id de la escena.
  function pizarron(J, x, cuadros, titulo, quien, opciones = {}) {
    if (!cuadros || !cuadros.length || !J.capa || J.sec.classList.contains("calle-chica")) return false;
    cerrarExplica(J);
    J.explicando = typeof quien === "number" ? quien : -2;
    J.explicaDesde = Date.now();
    J.pizarraX = x;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "cj-pizarra");
    J.capa.appendChild(g);
    const yo = {};
    J.pizarraActual = yo;
    let k = 0;
    const pinta = ([texto, dibujo], cuenta) => {
      g.innerHTML = R(x, 13, 64, 33, "madera") + R(x + 1, 14, 62, 31, "tinta", 0.94) + R(x + 8, 46, 2, 2, "madera") + R(x + 54, 46, 2, 2, "madera") + dibujo(x);
      // El texto va en el pie de la calle, debajo del dibujo, para que se lea completo en cualquier pantalla.
      if (J.leyenda) { J.leyenda.innerHTML = `${cuenta ? `<b>${esc(cuenta)}</b> ` : ""}${esc(texto)}`; J.leyenda.hidden = false; J.sec.classList.add("cj-explicando"); }
      if (J.globo) J.globo.hidden = true;
      if (J.vivo) J.vivo.textContent = texto;
    };
    J.pintaPizarra = pinta;
    const paso = () => {
      if (J.pizarraActual !== yo) return;
      pinta(cuadros[k], `${k + 1}/${cuadros.length}`);
      k += 1;
      if (opciones.pausa) return;
      if (k < cuadros.length) J.tCuadro = setTimeout(paso, opciones.ritmo || 3600);
      else J.tCuadro = setTimeout(() => { if (J.pizarraActual === yo) cerrarExplica(J); }, 9000);
    };
    paso();
    return true;
  }

  // ---------- minijuegos (labs-calle-explica.js, TADS_CALLE_JUEGOS) ----------
  function jugar(J, c) {
    const hacer = (window.TADS_CALLE_JUEGOS || {})[c.id];
    if (!hacer) return false;
    const juego = hacer();
    const x = Math.max(2, Math.min(J.W - 66, c.x - 32));
    if (Array.isArray(juego)) return pizarron(J, x, juego, (D[c.id] || {}).n || "", c.id);
    // Juego para contestar (¿rudo o técnico?): botones en el pie; R y T también contestan.
    const resp = [];
    if (!pizarron(J, x, juego.preguntas.slice(0, 1), "", c.id, { pausa: true })) return false;
    J.pintaPizarra(juego.preguntas[0], `1/${juego.preguntas.length}`);
    J.respuestas.hidden = false;
    J.contesta = (rudo) => {
      resp.push(rudo);
      if (resp.length < juego.preguntas.length) J.pintaPizarra(juego.preguntas[resp.length], `${resp.length + 1}/${juego.preguntas.length}`);
      else {
        J.respuestas.hidden = true;
        J.contesta = null;
        J.pintaPizarra(juego.final(resp), "");
        clearTimeout(J.tCuadro); J.tCuadro = setTimeout(() => cerrarExplica(J), 12000);
      }
    };
    return true;
  }

  function estado(sec, nivel) {
    const d = ahora();
    return { sec, nivel, fecha: d, hora: hora(d), tem: temporada(d), racha: racha(d), nombre: nombre(), toques: {}, reaccion: {}, vistos: {}, explicando: -1, pizarraX: 0, conceptoVisto: -1, px: null, ultimoMov: 0, quieto: Date.now(), teclas: [], mascara: false };
  }

  // ---------- el puesto crece con el avance de todo el curso ----------
  // Conceptos resueltos en todos los niveles (tads-labs-v1): de 20 en adelante, letrero; de 80, el puesto ya tiene
  // local con ventanas; de 160, letrero luminoso y foquitos. Se dibuja detrás del puesto, en la calle de siempre.
  const ETAPAS = [20, 80, 160];
  function puestoCrece(J) {
    if (!J.mundo) return;
    const n = firmados(), etapa = ETAPAS.filter((m) => n >= m).length;
    J.sec.dataset.puesto = String(etapa);
    if (!etapa) return;
    let s = "";
    if (etapa >= 2) {
      s += R(0, 9, 32, 17, "ladrillo") + R(0, 9, 32, 1, "sombra") + R(3, 13, 7, 6, "ventana") + R(22, 13, 7, 6, "ventana") + R(3, 16, 7, 1, "comal", 0.5) + R(22, 16, 7, 1, "comal", 0.5);
    }
    const letrero = etapa >= 2 ? "TAQUERIA" : "TACOS";
    const w = letrero.length * 4 + 4;
    s += `<g class="${etapa >= 3 ? "cj-neon" : ""}">${R(16 - w / 2, 19, w, 7, etapa >= 3 ? "salsa" : "papel")}<text x="16" y="24.5" font-size="4" text-anchor="middle" fill="var(--tq-${etapa >= 3 ? "crema" : "tinta"})" font-family="var(--font-pixel)">${letrero}</text></g>`;
    if (etapa >= 3) for (let x = 1; x < 32; x += 3) s += `<rect class="calle-r${x % 2 ? "" : "-b"}" x="${x}" y="18" width="1" height="1" fill="var(--tq-${["comal-claro", "rosa", "anil"][x % 3]})"/>`;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "cj-puesto-crece");
    g.innerHTML = s;
    const defs = J.mundo.querySelector("defs");
    if (defs && defs.nextSibling) J.mundo.insertBefore(g, defs.nextSibling); else J.mundo.insertBefore(g, J.mundo.firstChild);
  }

  // ---------- mapa de la ciudad ----------
  // Cada nivel es una colonia; se llega en micro. Las colonias sin avance se ven con neblina. Se abre desde el pie.
  const COLONIAS = [[1, "Fundamentos"], [2, "Descripción y visualización"], [3, "Probabilidad e inferencia"], [4, "Relaciones y contexto"], [5, "Datos modernos y SQL"], [6, "Modelado supervisado"], [7, "Evaluación de modelos"], [8, "Aprendizaje no supervisado"], [9, "Tiempo y experimentos"], [11, "Análisis responsable"], [12, "Productos de datos"], [13, "Sistemas de IA"], [14, "Operación y monitoreo"]];
  function mapa(J) {
    if (J.dialogo) { J.dialogo.showModal(); return; }
    const avance = ((guardado("tads-labs-v1") || {}).conceptos) || {};
    const cuenta = (n) => Object.keys(avance).filter((k) => k.startsWith(`N${n}/`)).length;
    const dlg = document.createElement("dialog");
    dlg.className = "cj-mapa";
    dlg.setAttribute("aria-label", "Mapa de la ciudad");
    const filas = COLONIAS.map(([n, nombre], k) => {
      const c = cuenta(n), aqui = n === J.nivel, niebla = !c && !aqui;
      return `<li class="${aqui ? "aqui" : ""}${niebla ? " niebla" : ""}" style="--k:${k}"><a href="../level-${n}/">${aqui ? "<b>Paco está aquí</b> · " : ""}Colonia ${esc(nombre)}<span>Nivel ${n}${c ? ` · ${c} conceptos resueltos` : ""}</span></a></li>`;
    }).join("");
    dlg.innerHTML = `<form method="dialog"><h2>La ciudad del curso</h2><p>Cada nivel es una colonia y se llega en la Ruta 4. Las colonias con neblina todavía no las visitas.</p><ol>${filas}</ol><button>Cerrar</button></form>`;
    document.body.appendChild(dlg);
    J.dialogo = dlg;
    dlg.showModal();
  }

  // ---------- cielo, temporadas y clima ----------
  function dibujarCielo(J) {
    const sec = J.sec;
    ["amanecer", "dia", "tarde", "noche"].forEach((h) => sec.classList.toggle(`cj-${h}`, J.hora === h));
    J.tem.forEach((t) => sec.classList.add(`cj-t-${t}`));
    if (!J.lejos || J.hora === "noche") return;
    const W = J.W, sol = J.hora === "dia" ? Math.round(W * 0.7) : J.hora === "tarde" ? W - 30 : 24, sy = J.hora === "dia" ? 10 : 30;
    // El cielo de día tapa estrellas, luna y nubes de la noche, y deja los cerros y la antena encima.
    const bandas = { amanecer: ["morado-claro", "rosa", "comal-claro"], dia: ["anil", "vidrio", "papel-pliegue"], tarde: ["morado", "rosa-oscuro", "salsa-clara"] }[J.hora];
    let s = R(0, 0, W, 15, bandas[0]) + R(0, 15, W, 17, bandas[1]) + R(0, 32, W, 16, bandas[2]);
    s += `<circle cx="${sol}" cy="${sy}" r="14" fill="var(--tq-luz)" fill-opacity="0.25"/>`;
    [3, 5, 7, 7, 7, 5, 3].forEach((w, k) => { s += R(sol - (w - 1) / 2, sy - 3 + k, w, 1, J.hora === "dia" ? "ventana" : "comal-claro"); });
    if (J.hora === "dia") for (let x = 20, k = 0; x < W; x += 70 + Math.round(azar(k + 5) * 60), k++) { const y = 6 + Math.round(azar(k + 9) * 10); s += `<g class="calle-nube" style="--k:${k % 3}">${R(x, y, 14, 2, "blanco", 0.8)}${R(x + 3, y - 1, 7, 1, "blanco", 0.8)}</g>`; }
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "cj-cielo");
    g.innerHTML = s;
    const fugaz = $(".calle-fugaz", J.lejos);
    if (fugaz) fugaz.insertAdjacentElement("afterend", g); else J.lejos.appendChild(g);
  }

  // Lugares libres en la banqueta, entre faroles y escenas, para los paseantes fijos.
  function hueco(J, lugar, ancho) {
    const ocupado = [[0, 38]].concat(lugar.map((l) => [l.x - 2, l.x + l.e.w + 2]), J.pos.map((p) => [p - 7, p + 7])).sort((a, b) => a[0] - b[0]);
    let x = 0;
    for (const [a, b] of ocupado) { if (a - x >= ancho) return x; x = Math.max(x, b); }
    return J.W - x >= ancho ? x : -1;
  }

  function decorados(J, lugar) {
    const W = J.W, t = J.tem, n = J.nivel;
    let o = "";
    // De día, el farol resuelto luce una banderita de papel picado (de noche brilla).
    J.pos.forEach((p, i) => { o += `<g class="cj-bandera" data-i="${i}" style="display:none">${R(p + 1, 20, 1, 6, "gris")}${R(p + 2, 20, 5, 4, ["rosa", "anil", "comal", "salsa-clara"][i % 4])}${R(p + 3, 21, 1, 1, "crema")}${R(p + 5, 22, 1, 1, "crema")}</g>`; });
    // Trompo dorado: volviste días seguidos.
    if (J.racha >= 2) o += `<g class="cj-trompo">${R(7, 28, 6, 11, "luz", 0.35)}${R(8, 29, 4, 9, "oro")}</g>`;
    // Semana Santa: el puesto cerrado.
    if (t.includes("santa")) o += `<g class="cj-cerrado">${R(3, 37, 26, 11, "cafe-oscuro")}${R(6, 39, 20, 7, "papel")}<text x="16" y="44" font-size="4" text-anchor="middle" fill="var(--tq-tinta)" font-family="var(--font-pixel)">CERRADO</text></g>`;
    if (t.includes("jacaranda")) {
      for (let x = 4, k = 0; x < W; x += 9, k++) o += R(x, 48 + (k % 2), 2, 1, "morado-claro") + R(x + 4, 50, 1, 1, "rosa");
      if (!reducir) for (let k = 0; k < Math.round(W / 22); k++) o += `<rect class="cj-petalo" x="${Math.round(azar(k + 3) * W)}" y="${10 + Math.round(azar(k + 7) * 20)}" width="1" height="1" fill="var(--tq-rosa)" style="--k:${k % 6}"/>`;
    }
    if (t.includes("nino")) for (let k = 0; k < 6; k++) { const x = 40 + Math.round(azar(k) * (W - 60)); o += `<g class="cj-globo-aire" style="--k:${k}">${R(x, 14, 4, 5, ["rosa", "anil", "comal", "salsa-clara"][k % 4])}${R(x + 2, 19, 1, 8, "crema-suave", 0.7)}</g>`; }
    if (t.includes("fin")) for (let k = 0; k < Math.round(W / 6); k++) o += `<rect class="cj-confeti" x="${Math.round(azar(k + 11) * W)}" y="${Math.round(azar(k + 13) * 40)}" width="1" height="2" fill="var(--tq-${["rosa", "anil", "comal-claro", "crema"][k % 4]})" style="--k:${k % 8}"/>`;
    if (t.includes("patrias") || t.includes("posadas") || t.includes("muertos")) {
      const col = t.includes("patrias") ? ["salsa", "blanco"] : t.includes("muertos") ? ["comal", "morado-claro"] : ["rosa", "comal-claro", "anil"];
      // Cambia los colores del papel picado de la calle (calle-juego.css esconde el de siempre).
      for (let x = 0, k = 0; x < W; x += 6, k++) o += `<rect class="calle-papel" x="${x}" y="${8 + (k % 2)}" width="4" height="3" fill="var(--tq-${col[k % col.length]})" style="--k:${k % 5}"/>`;
    }
    if (t.includes("muertos")) for (let x = 8, k = 0; x < W; x += 13, k++) o += R(x, 47, 2, 1, "comal") + R(x + 5, 48, 1, 1, "naranja");
    if (t.includes("posadas")) o += `<g class="cj-pinata">${R(W - 46, 12, 1, 8, "gris")}${R(W - 50, 20, 9, 6, "rosa")}${R(W - 48, 18, 5, 2, "comal")}${R(W - 52, 22, 2, 2, "anil")}${R(W - 41, 22, 2, 2, "anil")}</g>`;
    if (t.includes("neblina")) o += `<rect x="0" y="18" width="${W}" height="30" fill="var(--tq-crema-suave)" fill-opacity="0.14"/>`;
    if (t.includes("lluvia")) {
      for (let k = 0; k < Math.round(W / 4); k++) { const x = Math.round(azar(k + 21) * W), y = Math.round(azar(k + 23) * 44); o += `<rect class="cj-gota" x="${x}" y="${y}" width="1" height="3" fill="var(--tq-vidrio)" fill-opacity="0.55" style="--k:${k % 5}"/>`; }
      J.pos.forEach((p) => { o += R(p - 6, 52, 13, 1, "luz", 0.22) + R(p - 3, 53, 7, 1, "luz", 0.14); });
    }
    if (t.includes("gato")) o += `<g class="cj-gato">${R(22, 23, 5, 3, "negro")}${R(26, 21, 3, 3, "negro")}${R(26, 20, 1, 1, "negro")}${R(28, 20, 1, 1, "negro")}${R(27, 22, 1, 1, "comal-claro")}${R(21, 21, 1, 3, "negro")}</g>`;
    if (t.includes("viernes")) o += `<g class="cj-notas">${R(60, 18, 1, 4, "crema")}${R(61, 18, 2, 1, "crema")}${R(59, 21, 2, 1, "crema")}${R(70, 14, 1, 4, "crema")}${R(69, 17, 2, 1, "crema")}</g>`;
    // Paseantes que caminan por la banqueta (domingo y viernes, más gente) y el señor de la silla (Nivel 2).
    const movil = (id, k, x, desde, hasta, w, dibujo) => `<g class="cj-movil" data-id="${id}" data-x="${x}" data-desde="${desde}" data-hasta="${hasta}" data-w="${w}" transform="translate(${x} 0)"><g class="cj-cuerpo">${dibujo}</g></g>`;
    const gente = t.includes("domingo") ? 3 : t.includes("viernes") ? 2 : 0;
    for (let k = 0; k < gente; k++) { const x = 40 + Math.round(azar(k + 31) * (W - 60)); o += movil(`paseante-${k}`, k, x, 36, W - 10, 7, PASEANTE(k)); }
    if (n === 2) o += movil("2/silla", 0, Math.round(W * 0.3), 36, W - 14, 11, SILLA());
    // El señor con miedo y los policías (Nivel 3): en el primer hueco libre de la banqueta.
    if (n === 3) {
      const x4 = hueco(J, lugar, 36), x2 = x4 < 0 ? hueco(J, lugar, 22) : -1, x = x4 >= 0 ? x4 : x2;
      if (x >= 0) { o += `<g class="cj-fijo" transform="translate(${x + 1} 0)">${MIEDO(x4 >= 0)}</g>`; J.miedoX = x + 1 + (x4 >= 0 ? 17 : 10); J.miedoW = x4 >= 0 ? 34 : 20; }
    }
    return o;
  }

  // ---------- Paco: posición, cámara y caminata ----------
  function pacoX(J) {
    if (!J.paco || !J.cam) return 20;
    const c = J.cam.getBoundingClientRect(), p = J.paco.getBoundingClientRect();
    return c.width ? ((p.left + p.width / 2 - c.left) / c.width) * J.W : 20;
  }
  function camara(J) {
    const ancho = J.vista.clientWidth, cw = J.cam.offsetWidth;
    const tx = Math.min(0, Math.max(ancho - cw, ancho / 2 - (J.px / J.W) * cw));
    J.cam.style.transform = `translateX(${tx}px)`;
    if (J.lejos) J.lejos.style.transform = `translateX(${-tx * (1 - PARALAJE.lejos)}px)`;
    if (J.atras) J.atras.style.transform = `translateX(${-tx * (1 - PARALAJE.atras)}px)`;
  }
  function ir(J, x, dur) {
    if (!J.paco) return;
    const desde = Date.now() - J.ultimoMov < 400 && J.px != null ? J.px : pacoX(J);
    x = Math.max(6, Math.min(J.W - 6, x));
    if (Math.abs(x - desde) < 0.5) return;
    despertar(J);
    J.px = x; J.ultimoMov = Date.now();
    const d = reducir ? 0 : dur != null ? dur : Math.max(0.5, Math.min(2.6, Math.abs(x - desde) / 38));
    J.sec.style.setProperty("--calle-dur", `${d.toFixed(2)}s`);
    J.paco.classList.toggle("izq", x < desde);
    J.paco.classList.add("anda");
    clearTimeout(J.tAnda); J.tAnda = setTimeout(() => { J.paco.classList.remove("anda"); revisar(J); }, d * 1000 + 60);
    J.paco.style.left = `${(x / J.W) * 100}%`;
    camara(J);
  }

  // ---------- hablar ----------
  function cercana(J, x) {
    let mejor = null, dist = Infinity;
    J.cosas.forEach((c) => {
      const cx = c.movil ? c.movil.x + c.movil.w / 2 : c.x, d = Math.abs(cx - x);
      if (d <= Math.max(10, c.w / 2 + 3) && d < dist) { mejor = c; dist = d; }
    });
    return mejor;
  }
  function farolCerca(J, x) { return J.pos.findIndex((p) => Math.abs(p - x) < 7); }
  function globo(J, c, texto, guino, corto) {
    const g = J.globo;
    if (!g) return;
    const cx = c.movil ? c.movil.x + c.movil.w / 2 : c.x;
    g.innerHTML = `<b>${esc(texto)}</b>${guino ? `<small>${esc(guino)}</small>` : ""}`;
    g.className = `cj-globo${corto ? " corto" : ""}`;
    g.style.left = `${Math.min(92, Math.max(8, (cx / J.W) * 100))}%`;
    g.hidden = false;
    clearTimeout(J.tGlobo); J.tGlobo = setTimeout(() => { g.hidden = true; }, corto ? 1800 : 6500);
    if (!corto && J.vivo) J.vivo.textContent = `${(D[c.id] || {}).n || ""}: ${texto}${guino ? ` ${guino}` : ""}`;
    const fondo = J.mundo && $(`[data-escena="${c.id}"]`, J.mundo);
    const blanco = fondo || (c.movil && $(".cj-cuerpo", c.movil.g));
    if (blanco && !reducir) { blanco.classList.remove("cj-reacciona"); void blanco.getBoundingClientRect(); blanco.classList.add("cj-reacciona"); }
  }
  function frases(J, c) {
    const d = D[c.id];
    if (!d) return null;
    let f = d.f.slice();
    if (c.id === "puesto" && J.nombre) f[0] = `¡Quiubo, ${J.nombre}! Llevas ${firmados()} encargos firmados. ¿Unos tacos?`;
    if (c.id === "1/senora" && J.nombre) f[0] = `¡Quiubo, ${J.nombre}! Tacos de canasta: papa, frijol y chicharrón.`;
    if (d.final && J.sec.classList.contains("calle-completa")) f = [d.final, d.f[1]];
    return { f, g: d.g };
  }
  function hablar(J, c) {
    const d = frases(J, c);
    if (!d) return;
    cerrarExplica(J);
    const k = J.toques[c.id] || 0;
    if (k >= 2) {
      // Tercer toque: a la lección de abajo.
      J.toques[c.id] = 0;
      J.globo.hidden = true;
      const abajo = J.sec.nextElementSibling;
      if (abajo) abajo.scrollIntoView({ behavior: reducir ? "auto" : "smooth", block: "start" });
      return;
    }
    J.toques[c.id] = k + 1;
    // Segundo toque de una escena con minijuego: se juega en el pizarrón.
    if (k === 1 && jugar(J, c)) return;
    globo(J, c, d.f[k], k === 1 ? d.g : "");
  }

  // ---------- revisar alrededor de Paco (reacciones y el «!») ----------
  function revisar(J) {
    if (!J.paco || J.sec.classList.contains("calle-chica")) return;
    if (J.hora !== "noche") J.banderas.forEach((b, i) => { const on = J.faroles[i] && J.faroles[i].classList.contains("on"); b.style.display = on ? "" : "none"; });
    const x = pacoX(J);
    // Si el alumno se lleva a Paco lejos del farol, el pizarrón se guarda.
    if (J.explicando !== -1 && J.ultimoMov > J.explicaDesde && Math.abs(J.pizarraX + 32 - x) > 48) cerrarExplica(J);
    const c = cercana(J, x);
    if (J.bang) {
      J.bang.hidden = !c;
      if (c) J.bang.style.left = `${(x / J.W) * 100}%`;
    }
    J.cosas.forEach((o) => {
      const cx = o.movil ? o.movil.x + o.movil.w / 2 : o.x, cerca = Math.abs(cx - x) <= Math.max(10, o.w / 2 + 3);
      if (cerca && !J.reaccion[o.id] && J.paco.classList.contains("anda") && D[o.id] && D[o.id].r && J.globo.hidden && J.explicando === -1) globo(J, o, D[o.id].r, "", true);
      if (cerca) J.reaccion[o.id] = true;
      else if (Math.abs(cx - x) > 24) J.reaccion[o.id] = false;
    });
    if (!c && J.explicando === -1 && J.globo && !J.globo.hidden && !J.globo.classList.contains("corto") && Date.now() - J.ultimoMov < 1500) J.globo.hidden = true;
  }

  // ---------- aburrimiento ----------
  function despertar(J) {
    J.quieto = Date.now();
    if (J.paco) J.paco.classList.remove("cj-bosteza", "cj-sentado");
  }
  function aburrido(J) {
    if (!J.paco || J.paco.classList.contains("anda") || J.sec.classList.contains("calle-pausa")) return;
    const t = Date.now() - J.quieto;
    if (t > 120000) J.paco.classList.add("cj-sentado");
    else if (t > 30000 && !J.bostezo) {
      J.bostezo = true;
      J.paco.classList.add("cj-bosteza");
      setTimeout(() => J.paco && J.paco.classList.remove("cj-bosteza"), 1600);
    }
  }

  // ---------- paseantes ----------
  function mover(J) {
    if (reducir || J.sec.classList.contains("calle-pausa") || J.sec.classList.contains("calle-chica")) return;
    J.movibles.forEach((m) => {
      m.x += m.dir * (m.id === "2/silla" ? 0.6 : 0.8);
      if (m.x > m.hasta || m.x < m.desde) { m.dir *= -1; m.x = Math.max(m.desde, Math.min(m.hasta, m.x)); }
      m.g.setAttribute("transform", `translate(${m.x.toFixed(1)} 0)`);
      m.g.classList.toggle("izq", m.dir < 0);
      const c = J.cosas.find((o) => o.movil === m);
      if (c && c.boton) c.boton.style.left = `${(m.x / J.W) * 100}%`;
    });
  }

  // ---------- eventos (una sola vez por calle) ----------
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight"];
  function preparar(J, sec) {
    J.listo = true;
    const vista = J.vista;
    vista.tabIndex = 0;
    vista.setAttribute("role", "group");
    vista.setAttribute("aria-roledescription", "calle");
    vista.setAttribute("aria-label", "Calle del puesto. Usa las flechas para caminar y Enter para hablar o abrir el farol.");
    const pie = $(".calle-pie", sec);
    if (pie) pie.insertAdjacentHTML("beforeend", `<span class="cj-pista">${matchMedia("(pointer: coarse)").matches ? "Toca la calle para caminar" : "← → caminar · Enter hablar · M mapa · Esc salir"}</span>`);
    if (pie) {
      pie.insertAdjacentHTML("beforeend", '<span class="cj-leyenda" hidden></span><button type="button" class="cj-explica-btn" hidden>La calle lo explica</button>');
      J.leyenda = $(".cj-leyenda", pie);
      pie.insertAdjacentHTML("beforeend", '<span class="cj-respuestas" hidden><button type="button" data-r="1">Rudo (R)</button><button type="button" data-r="0">Técnico (T)</button></span>');
      J.respuestas = $(".cj-respuestas", pie);
      pie.insertAdjacentHTML("beforeend", '<button type="button" class="cj-mapa-btn">Mapa</button>');
      $(".cj-mapa-btn", pie).addEventListener("click", () => mapa(J));
      J.respuestas.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && J.contesta) J.contesta(b.dataset.r === "1"); });
      J.botonExplica = $(".cj-explica-btn", pie);
      J.botonExplica.addEventListener("click", () => { const i = actualDe(J); if (i >= 0) { ir(J, J.pos[i]); explicar(J, i); } });
    }
    sec.insertAdjacentHTML("beforeend", '<p class="cj-vivo" aria-live="polite"></p>');
    J.vivo = $(".cj-vivo", sec);

    vista.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key;
      // En un botón (personaje o farol), Enter y Espacio son su clic de siempre; las flechas sí mueven a Paco.
      if (e.target !== vista && (!e.target.closest || !e.target.closest(".cj-cosa") || k === "Enter" || k === " ")) return;
      J.teclas = J.teclas.concat(k.length === 1 ? k.toLowerCase() : k).slice(-8);
      if (J.teclas.join(",") === KONAMI.join(",")) { J.mascara = !J.mascara; if (J.paco) { const m = $(".cj-mascara", J.paco); if (m) m.remove(); else J.paco.insertAdjacentHTML("beforeend", `<span class="cj-mascara">${MASCARA}</span>`); } J.teclas = []; }
      if (J.teclas.slice(-4).join("") === "taco") { llueveTacos(J); J.teclas = []; }
      const base = Date.now() - J.ultimoMov < 400 && J.px != null ? J.px : pacoX(J);
      let manejado = true;
      if (k === "ArrowRight" || k === "d" || k === "D") ir(J, base + (e.shiftKey ? 9 : 4), e.shiftKey ? 0.12 : 0.18);
      else if (k === "ArrowLeft" || k === "a" || k === "A") ir(J, base - (e.shiftKey ? 9 : 4), e.shiftKey ? 0.12 : 0.18);
      else if (J.contesta && (k === "r" || k === "R" || k === "t" || k === "T")) J.contesta(k.toLowerCase() === "r");
      else if (k === "m" || k === "M") mapa(J);
      else if (k === "Home") ir(J, 20);
      else if (k === "End") ir(J, J.pos[J.pos.length - 1]);
      else if (/^[1-9]$/.test(k) && J.pos[Number(k) - 1] != null) ir(J, J.pos[Number(k) - 1]);
      else if (k === "Enter" || k === "e" || k === "E") {
        const x = pacoX(J), i = farolCerca(J, x), c = cercana(J, x);
        if (c) hablar(J, c);
        else if (i >= 0 && i === actualDe(J) && cuadrosDe(J, i)) explicar(J, i);
        else if (i >= 0 && J.paradas[i]) J.paradas[i].abrir();
        else manejado = false;
      } else if (k === "Escape") { cerrarExplica(J); vista.blur(); }
      else manejado = false;
      if (manejado) e.preventDefault();
    });
    // Tocar una cosa: Paco va hacia allá y la cosa habla. Tocar la calle: Paco camina hasta ahí.
    vista.addEventListener("click", (e) => {
      const b = e.target.closest(".cj-cosa");
      if (b) {
        const c = J.cosas.find((o) => o.id === b.dataset.id);
        if (c) { ir(J, (c.movil ? c.movil.x + c.movil.w / 2 : c.x) - 8); hablar(J, c); }
        return;
      }
      if (e.target.closest("button, a")) return;
      const r = J.cam.getBoundingClientRect();
      if (r.width) ir(J, ((e.clientX - r.left) / r.width) * J.W);
    });
    // Paco mira hacia el mouse cuando está parado.
    vista.addEventListener("pointermove", (e) => {
      if (!J.paco || J.paco.classList.contains("anda") || e.pointerType !== "mouse") return;
      const p = J.paco.getBoundingClientRect();
      J.paco.classList.toggle("izq", e.clientX < p.left + p.width / 2 - 8);
    });
    ["keydown", "pointerdown"].forEach((t) => vista.addEventListener(t, () => despertar(J)));
    vista.addEventListener("focus", () => sec.classList.add("cj-foco"));
    vista.addEventListener("blur", () => sec.classList.remove("cj-foco"));
    // Un solo reloj para todo: paseantes, el «!», reacciones y aburrimiento. Se detiene cuando la calle no se ve.
    setInterval(() => {
      if (document.hidden) return;
      mover(J); revisar(J); aburrido(J);
    }, 140);
  }

  function llueveTacos(J) {
    if (!J.capa) return;
    let s = "";
    for (let k = 0; k < 16; k++) s += TACO(Math.round(azar(k + 41) * (J.W - 6)), -6 - Math.round(azar(k + 43) * 20), k % 8);
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "cj-tacos");
    g.innerHTML = s;
    J.capa.appendChild(g);
    setTimeout(() => g.remove(), reducir ? 1500 : 3200);
  }
})();
