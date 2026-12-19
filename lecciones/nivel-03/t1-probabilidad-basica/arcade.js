// Capa arcade de «Probabilidad básica»: París 1654 (dos escenas), Los Ángeles 1964 y el auditorio de 2007.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor de la capa arcade igual al de N3 · Muestreo (escenas pixel, personajes, golpes, HUD, mosaico, sello).
(() => {
  const REDUCIR = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.REDUCIR = REDUCIR;
  const T = (n) => `var(--tq-${n})`;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // matriz de Bayer 4x4
  const R = (x, y, w, h, f, ex = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex}/>`;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));

  // Tramado ordenado entre dos tonos: k de 16 celdas toman el color b.
  function pat(id, a, b, k) {
    let s = `<pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse">${a ? R(0, 0, 4, 4, a) : ""}`;
    B4.forEach((v, i) => { if (v < k) s += R(i % 4, i >> 2, 1, 1, b); });
    return s + "</pattern>";
  }
  // Cielo en franjas tramadas entre dos tokens (un nodo por franja).
  function cielo(pre, a, b, y0, y1, x0 = -20, x1 = 180) {
    let defs = "", rects = ""; const n = 5, h = Math.ceil((y1 - y0) / n);
    for (let i = 0; i < n; i++) { const id = `${pre}-c${i}`; defs += pat(id, a, b, i * 4); rects += R(x0, y0 + i * h, x1 - x0, h, `url(#${id})`); }
    return { defs, rects };
  }
  const txt = (x, y, s, f, size = 4, ex = "") => `<text x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  // Marco de HUD con bisel y remaches para rótulos dentro de la escena.
  function etiqueta(x, y, s, w) {
    return `<g pointer-events="none">${R(x, y, w, 9, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y, 1, 9, T("anil-gris"))}${R(x, y + 8, w, 1, T("sombra"))}${R(x + w - 1, y, 1, 9, T("sombra"))}${R(x + 2, y + 2, 1, 1, T("oro"))}${R(x + w - 3, y + 2, 1, 1, T("oro"))}${txt(x + 5, y + 6.5, s, T("crema"), 3.8)}</g>`;
  }

  // ---------- personaje de 16 x 28 por piezas ----------
  function persona(id, p) {
    const S = p.sombrero ? `<g>${R(2, 1, 12, 2, p.sombrero)}${R(4, -1, 8, 2, p.sombrero)}${R(2, 1, 12, 1, p.sombreroLuz || p.sombrero)}</g>` : "";
    return `<g id="${id}">
      <g class="sombra">${R(1, 28, 14, 1, T("sombra"), 'opacity=".5"')}${R(3, 29, 10, 1, T("sombra"), 'opacity=".3"')}</g>
      <g class="voltear"><g class="cuerpo">
        <g class="pi">${R(4, 20, 3, 7, p.pant)}${R(3, 26, 4, 2, T("negro"))}</g>
        <g class="pd">${R(9, 20, 3, 7, p.pantSom || p.pant)}${R(9, 26, 4, 2, T("negro"))}</g>
        <g class="tronco">
          ${R(3, 10, 10, 11, p.saco)}${R(3, 10, 1, 11, p.sacoLuz)}${R(12, 10, 1, 11, p.sacoSom)}${R(7, 10, 2, 5, T("crema"))}
          <g class="bi">${R(1, 11, 2, 9, p.sacoLuz)}${R(1, 20, 2, 2, T("piel"))}</g>
          <g class="bd">${R(13, 11, 2, 9, p.sacoSom)}${R(13, 20, 2, 2, T("piel"))}</g>
          ${R(5, 3, 6, 7, T("piel"))}${R(10, 4, 1, 6, T("suadero"), 'opacity=".35"')}
          ${R(4, 2, 8, 2, p.pelo)}${R(4, 4, 1, 5, p.pelo)}${R(11, 4, 1, 5, p.pelo)}
          <g class="ojos">${R(6, 6, 1, 1, T("negro"))}${R(9, 6, 1, 1, T("negro"))}</g>
          ${S}
        </g>
      </g></g>
      <g class="reac" opacity="0">${R(6, -12, 6, 8, T("crema"))}${R(5, -11, 8, 6, T("crema"))}${R(8, -4, 2, 2, T("crema"))}<text class="rt" x="9" y="-6" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("salsa")}">!</text></g>
    </g>`;
  }
  // Animador de un personaje: reposo (respira y parpadea), caminar de 6 cuadros por distancia y reacciones.
  const PASOS = [[0, 0, 0, 0, 0, 0], [-1, 0, 1, -1, 1, 1], [-1, 0, 1, -1, 0, 1], [0, 0, 0, 0, 0, 0], [1, -1, -1, 0, 1, -1], [1, -1, -1, 0, 0, -1]];
  function animarPersona(svg, id, x, y) {
    const g = svg.querySelector("#" + id), cuerpo = g.querySelector(".cuerpo"), tronco = g.querySelector(".tronco");
    const pi = g.querySelector(".pi"), pd = g.querySelector(".pd"), bi = g.querySelector(".bi"), bd = g.querySelector(".bd");
    const ojos = g.querySelector(".ojos"), volt = g.querySelector(".voltear"), reac = g.querySelector(".reac");
    const st = { x, y, meta: x, dist: 0, dir: 1, frena: 0, parpadeo: rnd(3000, 5000), reac: 0, agacha: 0 };
    const colocar = () => g.setAttribute("transform", `translate(${Math.round(st.x)} ${Math.round(st.y)})`);
    colocar();
    return {
      st,
      ir(meta) { st.meta = meta; },
      reaccion(sig) { reac.querySelector(".rt").textContent = sig; st.reac = 900; if (!REDUCIR) pop(reac); reac.setAttribute("opacity", 1); },
      paso(t, dt) {
        const dx = st.meta - st.x;
        let f = [0, 0, 0, 0, 0, 0];
        if (Math.abs(dx) > 0.5) {
          const v = Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.018);
          st.x += v; st.dist += Math.abs(v); st.dir = Math.sign(dx);
          f = PASOS[Math.floor(st.dist / 3) % 6];
          st.frena = 260;
        } else if (st.frena > 0) { st.frena -= dt; f = [0, 0, 0, 0, st.frena > 130 ? 1 : 0, 0]; }
        else { f = [0, 0, 0, 0, Math.floor(t / 1000) % 2, 0]; } // respirar
        volt.setAttribute("transform", st.dir < 0 ? "translate(16 0) scale(-1 1)" : "");
        pi.setAttribute("transform", `translate(${f[0]} ${f[1]})`); pd.setAttribute("transform", `translate(${f[2]} ${f[3]})`);
        tronco.setAttribute("transform", `translate(0 ${f[4] + st.agacha})`);
        bi.setAttribute("transform", `translate(0 ${f[5]})`); bd.setAttribute("transform", `translate(0 ${-f[5]})`);
        st.parpadeo -= dt;
        if (st.parpadeo < 0) { ojos.setAttribute("visibility", "hidden"); if (st.parpadeo < -130) { ojos.setAttribute("visibility", "visible"); st.parpadeo = rnd(3000, 5000); } }
        if (st.reac > 0) { st.reac -= dt; if (st.reac <= 0) reac.setAttribute("opacity", 0); }
        colocar();
        cuerpo.setAttribute("data-f", "1");
      },
    };
  }

  // ---------- golpes ----------
  function pop(el) {
    if (REDUCIR || !el.animate) return;
    el.style.transformBox = "fill-box"; el.style.transformOrigin = "50% 100%";
    el.animate([{ transform: "scale(.4)" }, { transform: "scale(1.25)" }, { transform: "scale(.92)" }, { transform: "scale(1)" }], { duration: 300, easing: "steps(6,end)" });
  }
  // Coreografía completa: anticipación → caída con estela → congelar con destello → aplastar y estirar → polvo → sacudida → asentar.
  async function golpe(el, { escena, polvo, color = T("crema"), alto = 18 } = {}) {
    if (REDUCIR || !el.animate) { el.style.opacity = 1; return; }
    el.style.transformBox = "fill-box"; el.style.transformOrigin = "50% 100%";
    el.style.opacity = 1;
    await el.animate([{ transform: `translate(0px,${-alto}px) scale(1.5)`, opacity: 0 }, { transform: `translate(0px,${-alto - 6}px) scale(1.35,1.55)`, opacity: 1 }], { duration: 170, easing: "ease-out", fill: "forwards" }).finished;
    if (escena && escena.estela) escena.estela(el);
    await el.animate([{ transform: `translate(0px,${-alto - 6}px) scale(1.35,1.55)` }, { transform: "translate(0px,0px) scale(1)" }], { duration: 120, easing: "cubic-bezier(.6,0,1,.6)", fill: "forwards" }).finished;
    if (escena && escena.destello) escena.destello(0.35);
    await new Promise((r) => setTimeout(r, 100));
    if (polvo) polvo();
    if (escena && escena.sacudir) escena.sacudir();
    await el.animate([{ transform: "scale(1.18,.8)" }, { transform: "scale(.94,1.08)" }, { transform: "scale(1.03,.98)" }, { transform: "scale(1)" }], { duration: 260, easing: "steps(8,end)", fill: "forwards" }).finished;
  }
  window.golpe = golpe;

  // ---------- HUD con odómetro ----------
  window.hud = function (el, valor) {
    const txt = String(valor).replace(/ /g, "\u00a0"), prev = el.dataset.v; // espacios duros: el odómetro no los colapsa
    if (prev === txt) return;
    el.dataset.v = txt; el.setAttribute("aria-label", txt); el.setAttribute("role", "status");
    const chars = [...txt];
    let slots = [...el.querySelectorAll(":scope > .od")];
    const reconstruir = slots.length !== chars.length || slots.some((s, i) => ("d" in s.dataset) !== /\d/.test(chars[i]));
    if (reconstruir) {
      el.textContent = "";
      slots = chars.map((ch) => {
        const s = document.createElement("span"); s.className = "od"; s.setAttribute("aria-hidden", "true");
        if (/\d/.test(ch)) {
          s.dataset.d = "0"; const tira = document.createElement("span"); tira.className = "tira";
          for (let d = 0; d <= 9; d++) { const i = document.createElement("i"); i.textContent = d; tira.appendChild(i); }
          s.appendChild(tira);
        } else s.textContent = ch;
        el.appendChild(s); return s;
      });
      el.offsetHeight; // fuerza el cuadro en 0 para que ruede
    }
    chars.forEach((ch, i) => {
      const s = slots[i];
      if (/\d/.test(ch)) {
        const tira = s.firstChild;
        if (REDUCIR || !prev) tira.style.transition = "none"; else { tira.style.transition = ""; tira.style.transitionDelay = (chars.length - i) * 35 + "ms"; }
        tira.style.transform = `translateY(${-ch}em)`; s.dataset.d = ch;
      } else s.textContent = ch;
    });
    if (prev && !REDUCIR && el.animate) el.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 260, delay: 520, easing: "steps(4,end)" });
  };

  // ---------- transición de mosaico tramado (bloques de 10 px, 16 pasos) ----------
  window.mosaico = function (paso, color) {
    if (REDUCIR) return Promise.resolve();
    const r = paso.getBoundingClientRect();
    const c = document.createElement("canvas"); const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = Math.ceil(r.width * dpr); c.height = Math.ceil(r.height * dpr);
    c.className = "mosaico"; paso.appendChild(c);
    const x = c.getContext("2d"); x.scale(dpr, dpr); x.fillStyle = color; x.fillRect(0, 0, r.width, r.height);
    const b = 10, ox = ri(0, 3), oy = ri(0, 3);
    return new Promise((res) => {
      let k = 0;
      const tic = () => {
        for (let yy = 0; yy * b < r.height; yy++) for (let xx = 0; xx * b < r.width; xx++) {
          if (B4[((yy + oy) % 4) * 4 + ((xx + ox) % 4)] === k) x.clearRect(xx * b, yy * b, b, b);
        }
        k++; if (k < 16) setTimeout(tic, 26); else { c.remove(); res(); }
      };
      tic();
    });
  };

  // ---------- sello «CASO CERRADO» ----------
  window.sellar = async function (panel, texto = "CASO CERRADO") {
    if (panel.querySelector(".sello")) return;
    const s = document.createElement("div"); s.className = "sello"; s.textContent = texto; s.style.opacity = REDUCIR ? 1 : 0;
    panel.appendChild(s);
    if (REDUCIR) return;
    const polvo = () => {
      for (let i = 0; i < 10; i++) {
        const p = document.createElement("i"); p.className = "polvo"; s.appendChild(p);
        const a = (i / 10) * Math.PI * 2, d = 26 + Math.random() * 18;
        p.animate([{ transform: "translate(-50%,-50%)", opacity: 0.9 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d * 0.5}px))`, opacity: 0 }], { duration: 420, easing: "steps(7,end)" }).finished.then(() => p.remove());
      }
    };
    const escena = {
      destello: (a) => { const f = document.createElement("div"); f.className = "flash"; panel.appendChild(f); f.animate([{ opacity: Math.min(0.5, a) }, { opacity: 0 }], { duration: 260 }).finished.then(() => f.remove()); },
      sacudir: () => { const fr = []; for (let k = 0; k <= 8; k++) { const amp = 6 * Math.pow(1 - k / 8, 2); fr.push({ transform: `translate(${k % 2 ? amp : -amp}px,0)` }); } panel.animate(fr, { duration: 300, easing: "steps(9,end)" }); },
    };
    await golpe(s, { escena, polvo, alto: 34 });
  };

  // ---------- rejilla de mil mini personas (canvas) ----------
  const COL = { cp: "salsa", cn: "salsa-clara", sp: "comal", sn: "vacio" };
  window.dibujarGente = (() => {
    let cv, cx, cats = [], cambio = [], ini = 0, raf = 0, visto = false, w = 0, modo = null;
    const colores = {};
    const leer = () => { const cs = getComputedStyle(document.documentElement); for (const k in COL) colores[k] = cs.getPropertyValue("--tq-" + COL[k]).trim(); colores.cabeza = cs.getPropertyValue("--tq-crema").trim(); colores.piel = cs.getPropertyValue("--tq-piel").trim(); colores.dim = cs.getPropertyValue("--tq-pared").trim(); colores.fondo = cs.getPropertyValue("--tq-noche").trim(); };
    function figura(i, oy) {
      const cols = 25, cel = w / cols, u = Math.max(1, Math.floor(cel / 6.5)), fx = Math.round((i % cols) * cel + (cel - 4 * u) / 2), fy = Math.round(Math.floor(i / cols) * cel * 0.92 + cel * 0.12 + oy);
      const c = cats[i], pos = c === "cp" || c === "sp";
      cx.fillStyle = c === "sn" ? colores.dim : (pos ? colores.cabeza : colores.piel);
      cx.fillRect(fx + u, fy, 2 * u, 2 * u);
      cx.fillStyle = colores[c];
      cx.fillRect(fx, fy + 2 * u, 4 * u, 2 * u);
      cx.fillRect(fx, fy + 4 * u, u, u); cx.fillRect(fx + 3 * u, fy + 4 * u, u, u);
      if (pos) { cx.fillRect(fx - u, fy, u, 2 * u); cx.fillRect(fx + 4 * u, fy, u, 2 * u); } // brazos arriba: la forma también distingue
    }
    function cuadro(t) {
      const dpr = Math.min(2, devicePixelRatio || 1);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = colores.fondo; cx.fillRect(0, 0, w, cv.height / dpr);
      let vivo = false;
      for (let i = 0; i < cats.length; i++) {
        let oy = 0;
        if (modo === "cae") {
          const dt = t - ini - (Math.floor(i / 25) * 22 + (i % 25) * 4);
          if (dt < 0) { vivo = true; continue; }
          const k = Math.min(1, dt / 460); if (k < 1) vivo = true;
          oy = k < 0.7 ? -40 * Math.pow(1 - k / 0.7, 2) : -5 * Math.sin(((k - 0.7) / 0.3) * Math.PI);
        } else if (modo === "salta" && cambio[i]) {
          const k = Math.min(1, Math.max(0, (t - ini - (i % 25) * 6) / 320)); if (k < 1) vivo = true;
          oy = -Math.sin(k * Math.PI) * 6;
        }
        figura(i, oy);
      }
      if (vivo) raf = requestAnimationFrame(cuadro); else modo = null;
    }
    function medir() {
      const r = cv.parentElement.getBoundingClientRect(); w = Math.floor(r.width - 30);
      const h = Math.ceil((w / 25) * 0.92 * 40 + 6), dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + "px"; cv.style.height = h + "px";
    }
    function animar(m) { if (REDUCIR) { modo = null; cuadro(0); return; } modo = m; ini = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro); }
    return (n) => { // [cáncer y positiva, cáncer y negativa, sana y positiva, sana y negativa]
      if (!cv) {
        cv = document.getElementById("p-grid"); cx = cv.getContext("2d"); leer(); medir();
        new IntersectionObserver((e) => { if (e[0].isIntersecting && !visto) { visto = true; animar("cae"); } }, { threshold: 0.2 }).observe(cv);
        addEventListener("resize", () => { medir(); modo = null; cuadro(0); });
      }
      const nuevas = [...Array(n[0]).fill("cp"), ...Array(n[1]).fill("cn"), ...Array(n[2]).fill("sp"), ...Array(n[3]).fill("sn")];
      cambio = nuevas.map((c, i) => c !== cats[i]); cats = nuevas;
      if (!visto) { modo = null; cuadro(0); } else animar("salta");
    };
  })();

  // ---------- escenas ----------
  const pal = {
    caballero: { saco: T("rosa-oscuro"), sacoLuz: T("rosa"), sacoSom: T("morado-claro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave"), sombrero: T("tinta"), sombreroLuz: T("oro") },
  };
  // Dado de 5 x 5 unidades con sus puntos.
  const PIP = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
  const dado = (v) => R(0, 0, 5, 5, T("blanco")) + R(0, 4, 5, 1, T("papel-sombra")) + R(4, 0, 1, 5, T("papel-sombra")) + PIP[v].map(([x, y]) => R(x, y, 1, 1, v === 6 ? T("salsa") : T("negro"))).join("");

  // "antes": el caballero juega. "despues": aparece el letrero con el porcentaje real (y, en la segunda escena, la carta a Pascal).
  function salon(pre, { lluvia = false, carta = false, nd = 4, letrero = "" } = {}) {
    const c = cielo(pre, T("cielo"), T("ventana-noche"), 8, 46, 100, 152);
    const muro = pat(`${pre}-muro`, T("pared"), T("morado"), 5);
    const luzP = pat(`${pre}-l1`, "", T("luz"), 6) + pat(`${pre}-l2`, "", T("luz"), 3), luzP2 = pat(`${pre}-l3`, "", T("luz"), 1);
    let estrellas = ""; for (let i = 0; i < 6; i++) estrellas += R(104 + ((i * 37) % 44), 11 + ((i * 23) % 22), 1, 1, T("crema"), `class="est" data-i="${i}"`);
    let techos = R(100, 38, 52, 8, T("sombra")) + R(104, 33, 8, 5, T("sombra")) + R(118, 30, 10, 8, T("sombra")) + R(134, 34, 12, 4, T("sombra")) + R(121, 27, 2, 3, T("sombra"));
    let gotas = ""; if (lluvia) for (let i = 0; i < 14; i++) gotas += R(0, 0, 1, 3, T("vidrio"), `class="gota" opacity=".7"`);
    let duela = ""; for (let i = 0; i < 9; i++) duela += R(0, 74 + i * 2 + Math.floor(i * i / 6), 160, 1, T("cafe-oscuro"), 'opacity=".55"');
    const mesa = R(30, 62, 100, 3, T("madera-clara")) + R(30, 65, 100, 3, T("madera")) + R(30, 68, 100, 1, T("cafe-oscuro")) + R(36, 69, 4, 16, T("madera")) + R(36, 69, 1, 16, T("madera-clara")) + R(120, 69, 4, 16, T("cafe"));
    const vela = R(50, 50, 3, 12, T("crema")) + R(52, 50, 1, 12, T("crema-suave")) + R(48, 61, 7, 1, T("oro")) + `<g class="llama">${R(50, 45, 3, 5, T("comal"))}${R(51, 46, 1, 3, T("luz"))}</g>`;
    const papel = carta ? `<g>${R(88, 56, 18, 6, T("papel"))}${R(88, 61, 18, 1, T("papel-sombra"))}${R(90, 57, 10, 1, T("papel-sombra"))}${R(90, 59, 12, 1, T("papel-sombra"))}${R(103, 49, 1, 8, T("crema"))}${R(102, 48, 2, 2, T("blanco"))}</g>` : "";
    const dx0 = nd === 4 ? 62 : 70;
    let dados = ""; for (let i = 0; i < nd; i++) dados += `<g class="dado" transform="translate(${dx0 + i * 8} 57)">${dado(ri(1, 6))}</g>`;
    const cartel = letrero ? `<g class="letrero" opacity="0">${R(40, 2, 80, 11, T("panel"))}${R(40, 2, 80, 1, T("anil-gris"))}${R(40, 12, 80, 1, T("sombra"))}${txt(80, 9.6, letrero, T("comal-claro"), 4, 'text-anchor="middle"')}</g>` : "";
    let mot = ""; for (let i = 0; i < 6; i++) mot += R(0, 0, 1, 1, T("luz"), `class="mota" opacity="0"`);
    const cono = `<g class="cono">${R(45, 41, 13, 12, `url(#${pre}-l1)`)}${R(40, 37, 23, 20, `url(#${pre}-l2)`)}${R(34, 33, 35, 28, `url(#${pre}-l3)`)}${R(36, 61, 32, 1, `url(#${pre}-l1)`)}${R(32, 62, 40, 3, `url(#${pre}-l2)`)}</g>`;
    const mascara = `<mask id="${pre}-m" maskUnits="userSpaceOnUse"><rect x="-20" y="-20" width="200" height="130" fill="white"/>${[0, 1, 2, 3, 4].map((k) => `<rect x="${51 - 6 - k * 6}" y="${48 - 6 - k * 5}" width="${15 + k * 12}" height="${12 + k * 10}" fill="black" opacity="${0.55 - k * 0.1}"/>`).join("")}</mask>`;
    const svg = `<defs>${c.defs}${muro}${luzP}${luzP2}${mascara}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 110, T("noche"))}${c.rects}${estrellas}${R(138, 12, 6, 6, T("luz"))}${R(137, 13, 8, 4, T("luz"))}${R(140, 13, 3, 2, T("ventana"))}${techos}${gotas}</g>
      <g class="capa" data-f="0.6">${R(-20, -10, 120, 84, `url(#${pre}-muro)`)}${R(152, -10, 30, 84, `url(#${pre}-muro)`)}${R(100, -10, 52, 18, `url(#${pre}-muro)`)}${R(100, 46, 52, 28, `url(#${pre}-muro)`)}
        ${R(98, 6, 56, 2, T("madera-clara"))}${R(98, 46, 56, 2, T("madera"))}${R(98, 6, 2, 42, T("madera-clara"))}${R(152, 6, 2, 42, T("madera"))}${R(125, 8, 2, 38, T("madera"))}${R(100, 26, 52, 1, T("madera"))}
        ${R(-20, 66, 200, 8, T("madera"))}${R(-20, 66, 200, 1, T("madera-clara"))}${R(14, 16, 22, 28, T("oro"))}${R(16, 18, 18, 24, T("cafe"))}${R(18, 20, 14, 20, T("morado-claro"))}${R(22, 26, 6, 8, T("piel"), 'opacity=".6"')}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("suelo"))}${duela}
        <g class="sujeto">${persona(pre + "-p", pal.caballero)}</g>
        ${mesa}${papel}${dados}${vela}</g>
      <g class="pen" pointer-events="none">${R(-20, -10, 200, 110, T("noche"), `mask="url(#${pre}-m)" opacity=".55" style="mix-blend-mode:multiply"`)}</g>
      ${cono}${mot}
      <g class="capa" data-f="1.35">${R(-30, -10, 14, 110, T("morado"))}${R(-16, -10, 3, 110, T("morado-claro"))}${R(-13, -10, 1, 110, T("sombra"))}</g>
      ${cartel}
      ${etiqueta(4, 78, "PARIS 1654", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", carta ? 40 : 72, 34);
        const llama = el.querySelector(".llama"), cono = el.querySelector(".cono"), est = [...el.querySelectorAll(".est")];
        const motas = [...el.querySelectorAll(".mota")].map((m) => ({ m, x: rnd(40, 66), y: rnd(46, 72), v: rnd(0.002, 0.006), vida: rnd(0, 4000) }));
        const gotas = [...el.querySelectorAll(".gota")].map((g) => ({ g, x: rnd(101, 151), y: rnd(8, 46), v: rnd(0.03, 0.06) }));
        const dds = [...el.querySelectorAll(".dado")], cart = el.querySelector(".letrero");
        let prox = 2200, baja = 0, llamaT = 0, ida = 0, mostrado = false;
        const mostrar = () => { if (!cart || mostrado) return; mostrado = true; golpe(cart, { escena: E, alto: 10 }); };
        if (REDUCIR) { p.paso(0, 16); if (cart) cart.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          llamaT -= dt; if (llamaT < 0) { llamaT = 110; const k = Math.random(); baja = k < 0.12 ? 0.55 : k < 0.3 ? 0.8 : 1; cono.setAttribute("opacity", (0.55 * baja).toFixed(2)); llama.setAttribute("transform", `translate(0 ${baja < 1 ? 1 : 0})`); }
          est.forEach((s, i) => s.setAttribute("opacity", (Math.floor(t / 600 + i * 1.7) % 4 ? 1 : 0.3)));
          motas.forEach((o) => { o.vida -= dt; o.y -= o.v * dt; o.x += Math.sin((t + o.vida) / 900) * 0.02; if (o.vida < 0 || o.y < 40) { o.y = rnd(60, 72); o.x = rnd(40, 66); o.vida = rnd(2500, 4500); } o.m.setAttribute("x", Math.round(o.x)); o.m.setAttribute("y", Math.round(o.y)); o.m.setAttribute("opacity", o.vida > 300 ? 0.8 * baja : 0); });
          gotas.forEach((o) => { o.y += o.v * dt; if (o.y > 44) { o.y = 8; o.x = rnd(101, 151); } o.g.setAttribute("x", Math.round(o.x)); o.g.setAttribute("y", Math.round(o.y)); });
          prox -= dt;
          if (prox < 0) {
            prox = carta ? 3600 : 3400;
            if (carta) { ida = 1 - ida; p.ir(ida ? 112 : 40); if (!ida) setTimeout(() => { p.reaccion("!"); mostrar(); }, 1500); }
            else tirar();
          }
        });
        function tirar() {
          const caras = dds.map(() => ri(1, 6));
          dds.forEach((d, i) => {
            const x0 = dx0 + i * 8;
            d.animate([{ transform: `translate(${x0}px,57px)` }, { transform: `translate(${x0}px,49px)` }, { transform: `translate(${x0 + 1}px,44px)` }, { transform: `translate(${x0}px,57px)` }, { transform: `translate(${x0}px,55px)` }, { transform: `translate(${x0}px,57px)` }], { duration: 520, delay: i * 60, easing: "steps(8,end)" });
            setTimeout(() => { d.innerHTML = dado(caras[i]); }, 300 + i * 60);
          });
          setTimeout(() => { E.sacudir(1); const gano = nd === 4 ? caras.includes(6) : caras.every((c) => c === 6); p.reaccion(gano ? "!" : "?"); mostrar(); }, 620);
        }
      },
    };
  }

  // "antes": llega el auto y cae el letrero del fiscal. "despues": sobre el letrero cae el sello de la Corte.
  function losAngeles(pre, fin) {
    const c = cielo(pre, T("anil"), T("vidrio"), -10, 40);
    const c2 = pat(`${pre}-bruma`, T("vidrio"), T("crema"), 6);
    const piedra = pat(`${pre}-pi`, T("piedra"), T("piedra-oscura"), 3);
    let lejos = ""; [[0, 30, 10, 14], [12, 26, 8, 18], [22, 32, 14, 12], [40, 24, 6, 20], [48, 30, 12, 14], [118, 28, 10, 16], [130, 22, 8, 22], [140, 30, 14, 14], [156, 26, 10, 18]].forEach(([x, y, w, h]) => (lejos += R(x, y, w, h, T("anil-gris"))));
    const palma = (x, h) => R(x, 44 - h, 2, h, T("gris")) + R(x - 5, 42 - h, 12, 2, T("gris")) + R(x - 3, 40 - h, 8, 2, T("gris")) + R(x - 7, 44 - h, 4, 2, T("gris")) + R(x + 5, 44 - h, 4, 2, T("gris"));
    let columnas = ""; for (let i = 0; i < 6; i++) columnas += R(70 + i * 12, 30, 4, 22, T("papel")) + R(73 + i * 12, 30, 1, 22, T("piedra-oscura"));
    const corte = R(62, 22, 80, 4, T("papel")) + R(62, 26, 80, 2, T("piedra-oscura")) + R(66, 16, 72, 6, `url(#${pre}-pi)`) + R(68, 28, 72, 26, `url(#${pre}-pi)`) + columnas + R(60, 52, 84, 3, T("papel")) + R(58, 55, 88, 3, T("piedra")) + R(56, 58, 92, 3, T("piedra-oscura")) + R(96, 38, 10, 14, T("tinta"));
    const auto = `<g class="auto"><g class="carro">${R(0, 6, 34, 8, T("comal"))}${R(0, 6, 34, 1, T("comal-claro"))}${R(0, 13, 34, 1, T("suadero"))}${R(7, 0, 18, 7, T("comal"))}${R(7, 0, 18, 1, T("comal-claro"))}${R(9, 2, 6, 4, T("vidrio"))}${R(17, 2, 6, 4, T("vidrio"))}${R(32, 8, 2, 2, T("luz"))}${R(0, 9, 2, 2, T("salsa"))}</g>${R(4, 12, 6, 6, T("negro"))}${R(6, 14, 2, 2, T("gris"))}${R(24, 12, 6, 6, T("negro"))}${R(26, 14, 2, 2, T("gris"))}${R(1, 18, 32, 1, T("sombra"), 'opacity=".45"')}</g>`;
    let polvo = ""; for (let i = 0; i < 8; i++) polvo += R(0, 0, 2, 2, T("arena"), 'class="pv" opacity="0"');
    let nubes = ""; [[10, 6], [70, 2], [128, 9]].forEach(([x, y], i) => (nubes += `<g class="nube" data-x="${x}" data-i="${i}">${R(0, 0, 18, 4, T("crema"))}${R(4, -3, 10, 3, T("crema"))}${R(0, 3, 18, 1, T("crema-suave"))}</g>`.replace('<g class="nube"', `<g class="nube" transform="translate(${x} ${y})"`)));
    const svg = `<defs>${c.defs}${c2}${piedra}</defs>
      <g class="capa" data-f="0.2">${c.rects}${R(-20, 32, 200, 12, `url(#${pre}-bruma)`)}${R(14, 4, 8, 8, T("luz"))}${R(12, 6, 12, 4, T("luz"))}${nubes}</g>
      <g class="capa" data-f="0.45">${lejos}</g>
      <g class="capa" data-f="0.7">${palma(36, 24)}${palma(150, 30)}${palma(8, 20)}${corte}
        <g class="letrero" opacity="0">${R(64, 8, 76, 10, T("panel"))}${R(64, 8, 76, 1, T("anil-gris"))}${R(64, 17, 76, 1, T("sombra"))}${txt(102, 15.5, "1 EN 12,000,000", T("comal-claro"), 4.2, 'text-anchor="middle"')}</g>
        ${fin ? `<g class="sello2" opacity="0">${R(78, 20, 48, 11, T("salsa"))}${R(78, 20, 48, 1, T("salsa-clara"))}${R(78, 30, 48, 1, T("rosa-oscuro"))}${txt(102, 27.5, "REVOCADA 1968", T("crema"), 3.4, 'text-anchor="middle"')}</g>` : ""}</g>
      <g class="capa" data-f="1">${R(-20, 61, 200, 10, T("piedra-oscura"))}${R(-20, 61, 200, 1, T("piedra"))}${R(-20, 71, 200, 25, T("tinta"))}${[0, 1, 2, 3, 4, 5, 6].map((i) => R(-10 + i * 28, 80, 12, 2, T("comal"), 'opacity=".8"')).join("")}${auto}${polvo}</g>
      <g class="capa" data-f="1.35">${R(166, 20, 3, 76, T("gris"))}${R(162, 18, 10, 3, T("gris"))}${R(163, 21, 8, 2, T("luz"), 'opacity=".6"')}</g>
      ${etiqueta(4, 78, "LOS ANGELES 1964", 76)}`;
    return {
      svg,
      iniciar(el, E) {
        const auto = el.querySelector(".auto"), carro = el.querySelector(".carro"), letrero = el.querySelector(".letrero");
        const nubes = [...el.querySelectorAll(".nube")], pv = [...el.querySelectorAll(".pv")].map((n) => ({ n, x: 0, y: 0, vx: 0, vy: 0, vida: 0 }));
        const sello = el.querySelector(".sello2");
        const st = { x: -40, meta: 30, fase: "entra", espera: 0 };
        const pon = () => auto.setAttribute("transform", `translate(${Math.round(st.x)} 56)`);
        if (REDUCIR) { st.x = 30; pon(); letrero.setAttribute("opacity", 1); if (sello) sello.setAttribute("opacity", 1); return; }
        pon();
        E.loop((t, dt) => {
          nubes.forEach((n) => { const x = ((+n.dataset.x + t * 0.002 * (1 + +n.dataset.i * 0.4)) % 200) - 20; n.setAttribute("transform", `translate(${Math.round(x)} ${2 + +n.dataset.i * 4})`); });
          if (st.fase === "entra") {
            const dx = st.meta - st.x; st.x += Math.max(0.2, dx * 0.0035 * dt / 16 * 4) * Math.min(1, dt / 16);
            if (dx < 8) carro.setAttribute("transform", "translate(1 -1) rotate(2 34 14)");
            if (dx < 0.6) { st.x = st.meta; st.fase = "polvo"; carro.setAttribute("transform", ""); levantarPolvo(); }
          } else if (st.fase === "polvo") { st.fase = "letrero"; setTimeout(async () => { await golpe(letrero, { escena: E, polvo: null, alto: 14 }); if (sello) { await new Promise((r) => setTimeout(r, 900)); await golpe(sello, { escena: E, alto: 16 }); } st.fase = "espera"; st.espera = 4200; }, 500); }
          else if (st.fase === "espera") { st.espera -= dt; if (st.espera < 0) st.fase = "sale"; }
          else if (st.fase === "sale") { st.x += dt * 0.06; if (st.x > 200) { st.x = -40; st.fase = "entra"; letrero.style.opacity = 0; if (sello) sello.style.opacity = 0; } }
          pon();
          pv.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 0.0004 * dt; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); o.n.setAttribute("opacity", Math.max(0, o.vida / 500).toFixed(2)); } });
        });
        function levantarPolvo() { pv.forEach((o, i) => { o.x = st.x + (i % 2 ? 2 : 26); o.y = 72; o.vx = (i % 2 ? -1 : 1) * rnd(0.01, 0.03); o.vy = -rnd(0.01, 0.025); o.vida = 500; }); }
      },
    };
  }

  // "antes": la pregunta en la pantalla. "despues": la pantalla muestra 9 de 98 y el público reacciona.
  function aula(pre, fin) {
    const pared = pat(`${pre}-pa`, T("noche"), T("tinta"), 4);
    const haz = pat(`${pre}-haz`, "", T("luz"), 3), haz2 = pat(`${pre}-haz2`, "", T("luz"), 6);
    let cabezas = ""; const ques = [];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 22 - f; k++) {
      const x = 4 + k * (152 / (22 - f)) + f * 2, y = 58 + f * 5, i = cabezas.length;
      cabezas += R(Math.round(x), y, 3, 3, f > 3 ? T("pared") : T("gris")) + R(Math.round(x) - 1, y + 3, 5, 3, f > 3 ? T("vacio") : T("pared"));
      if ((f * 7 + k * 3) % 11 === 0 && ques.length < 7) ques.push([Math.round(x) - 1, y - 7]);
    }
    let mot = ""; for (let i = 0; i < 8; i++) mot += R(0, 0, 1, 1, T("luz"), 'class="mota" opacity="0"');
    const pant = R(40, 8, 80, 40, T("crema")) + R(40, 8, 80, 1, T("blanco")) + R(40, 47, 80, 1, T("crema-suave")) + R(38, 6, 84, 2, T("gris"));
    const datos = txt(48, 20, "1 %", T("tinta"), 5) + txt(48, 30, "90 %", T("tinta"), 5) + txt(48, 40, "9 %", T("tinta"), 5);
    const sig = fin ? `<g class="pregunta">${txt(98, 24, "9", T("salsa"), 8, 'text-anchor="middle"')}${R(88, 27, 20, 1, T("tinta"))}${txt(98, 38, "98", T("salsa"), 8, 'text-anchor="middle"')}</g>` : `<g class="pregunta">${txt(98, 34, "?", T("salsa"), 16, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${pared}${haz}${haz2}</defs>
      <g class="capa" data-f="0.35">${R(-20, -10, 200, 110, `url(#${pre}-pa)`)}${R(-20, 50, 200, 40, T("noche"))}</g>
      <g class="capa" data-f="0.7">${pant}${datos}${sig}</g>
      <g class="haz">${[0, 1, 2, 3, 4, 5].map((k) => R(76 - k * 7, 48 + k * 7, 8 + k * 14, 7, `url(#${pre}-haz${k < 3 ? "2" : ""})`)).join("")}</g>
      ${mot}
      <g class="capa" data-f="1">${cabezas}${ques.map(([x, y], i) => `<g class="qq" data-i="${i}" opacity="0">${R(x, y, 5, 5, T("crema"))}${txt(x + 2.5, y + 4.5, fin ? "!" : "?", T("salsa"), 4, 'text-anchor="middle"')}</g>`).join("")}</g>
      <g class="capa" data-f="1.3">${R(-30, 84, 220, 10, T("sombra"))}${R(78, 82, 6, 4, T("gris"))}${R(80, 81, 2, 1, T("luz"))}</g>
      ${etiqueta(4, 78, "2007 · 160 MEDICOS", 74)}`;
    return {
      svg,
      iniciar(el, E) {
        const haz = el.querySelector(".haz"), q = el.querySelector(".pregunta"), qs = [...el.querySelectorAll(".qq")];
        const motas = [...el.querySelectorAll(".mota")].map((m) => ({ m, x: rnd(66, 96), y: rnd(50, 80), vida: rnd(0, 4000) }));
        if (REDUCIR) { haz.setAttribute("opacity", 0.4); return; }
        let k = 0, prox = 1200;
        E.loop((t, dt) => {
          k -= dt; if (k < 0) { k = 110; haz.setAttribute("opacity", (Math.random() < 0.1 ? 0.28 : 0.4).toFixed(2)); }
          motas.forEach((o) => { o.vida -= dt; o.y -= dt * 0.004; if (o.vida < 0 || o.y < 48) { o.y = rnd(70, 82); o.x = rnd(70, 92); o.vida = rnd(2500, 4000); } o.m.setAttribute("x", Math.round(o.x + (82 - o.y) * ((o.x - 80) / 30))); o.m.setAttribute("y", Math.round(o.y)); o.m.setAttribute("opacity", o.vida > 300 ? 0.7 : 0); });
          q.setAttribute("transform", `translate(0 ${Math.floor(t / 500) % 2})`);
          prox -= dt; if (prox < 0) { prox = 900; const g = qs[ri(0, qs.length - 1)]; g.setAttribute("opacity", 1); pop(g); setTimeout(() => g.setAttribute("opacity", 0), 1400); }
        });
      },
    };
  }

  const FABRICAS = {
    paris: (m) => salon("s1" + m[0], m === "despues" ? { letrero: "GANA 51.8 %" } : {}),
    carta: (m) => salon("s2" + m[0], m === "despues" ? { lluvia: true, carta: true, nd: 2, letrero: "GANA 49.1 %" } : { lluvia: true, nd: 2 }),
    la: (m) => losAngeles("s3" + m[0], m === "despues"),
    aula: (m) => aula("s4" + m[0], m === "despues"),
  };

  function montar(div) {
    const esc = FABRICAS[div.dataset.escena](div.dataset.modo === "despues" ? "despues" : "antes");
    div.innerHTML = `<svg viewBox="0 0 160 90" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${div.dataset.alt}"><g class="mundo">${esc.svg}</g></svg>`;
    const svg = div.firstChild, mundo = svg.querySelector(".mundo"), capas = [...svg.querySelectorAll(".capa")];
    let loopFn = null, raf = 0, ult = 0, activo = false, choque = 0;
    const E = {
      loop: (fn) => (loopFn = fn),
      sacudir: (a = 1.5) => { choque = 300 * a; },
      destello: (a) => { const f = document.createElementNS("http://www.w3.org/2000/svg", "rect"); ["x", "y"].forEach((k) => f.setAttribute(k, -20)); f.setAttribute("width", 200); f.setAttribute("height", 130); f.setAttribute("fill", T("blanco")); svg.appendChild(f); f.animate([{ opacity: Math.min(0.5, a) }, { opacity: 0 }], { duration: 260 }).finished.then(() => f.remove()); },
    };
    function cuadro(t) {
      const dt = Math.min(50, t - (ult || t)); ult = t;
      const pan = Math.round(Math.sin(t / 5200) * 3); // cámara que respira
      capas.forEach((c) => c.setAttribute("transform", `translate(${Math.round(-pan * +c.dataset.f)} 0)`));
      if (choque > 0) { choque -= dt; const k = 1 - choque / 450; const a = Math.round(2 * Math.pow(Math.max(0, 1 - k), 2) * (Math.floor(t / 40) % 2 ? 1 : -1)); mundo.setAttribute("transform", `translate(${a} 0)`); if (choque <= 0) mundo.removeAttribute("transform"); }
      if (loopFn) loopFn(t, dt);
      if (activo) raf = requestAnimationFrame(cuadro);
    }
    esc.iniciar(svg, E);
    if (REDUCIR) return;
    new IntersectionObserver((e) => { const v = e[0].isIntersecting; if (v && !activo) { activo = true; ult = 0; raf = requestAnimationFrame(cuadro); } else if (!v && activo) { activo = false; cancelAnimationFrame(raf); } }).observe(div);
  }
  const arrancar = () => document.querySelectorAll(".escena[data-escena]").forEach(montar);
  if (document.fonts && document.fonts.load) document.fonts.load("8px 'Press Start 2P'").then(arrancar, arrancar); else arrancar();
})();
