// Capa arcade de «Calidad de datos» (estilo v2): escenas pixel con dos modos,
// "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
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
  // (Se quitaron las escenas del ejemplo del Nivel 3 que este tema no usa.)
  const FABRICAS = {};

  // ---------- escenas de este tema ----------
  // Piezas compartidas por las escenas del Nivel 1 (mismo pixel art y paleta --tq-*).
  const PAL = {
    oficinista: { saco: T("anil-gris"), sacoLuz: T("anil"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    cientifico: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("tinta"), pantSom: T("sombra"), pelo: T("crema-suave") },
    astronoma: { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    cartero: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro"), sombrero: T("anil-gris"), sombreroLuz: T("vidrio") },
    sabio: { saco: T("morado-claro"), sacoLuz: T("rosa-oscuro"), sacoSom: T("morado"), pant: T("crema-suave"), pantSom: T("piedra-oscura"), pelo: T("blanco") },
    tecnica: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    marino: { saco: T("tinta"), sacoLuz: T("anil-gris"), sacoSom: T("sombra"), pant: T("crema-suave"), pantSom: T("piedra-oscura"), pelo: T("cafe"), sombrero: T("tinta"), sombreroLuz: T("oro") },
    directora: { saco: T("rosa-oscuro"), sacoLuz: T("rosa"), sacoSom: T("morado-claro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
  };
  // Cuarto: muro tramado, zoclo, ventana con cielo tramado y piso de duela.
  function cuarto(pre, { muroA = T("pared"), muroB = T("morado"), k = 5, ventana = [100, 8, 50, 36], cieloA = T("cielo"), cieloB = T("ventana-noche"), piso = T("suelo"), zoclo = 66 } = {}) {
    const [vx, vy, vw, vh] = ventana;
    const c = cielo(pre, cieloA, cieloB, vy, vy + vh, vx, vx + vw);
    const muro = pat(`${pre}-muro`, muroA, muroB, k);
    let duela = ""; for (let i = 0; i < 9; i++) duela += R(0, zoclo + 8 + i * 2 + Math.floor(i * i / 6), 160, 1, T("cafe-oscuro"), 'opacity=".5"');
    let est = ""; for (let i = 0; i < 5; i++) est += R(vx + 3 + ((i * 37) % (vw - 6)), vy + 3 + ((i * 23) % (vh - 8)), 1, 1, T("crema"), `class="est"`);
    const defs = c.defs + muro;
    const fondo = `${R(-20, -10, 200, 110, T("noche"))}${c.rects}${est}`;
    const muroSvg = `${R(-20, -10, vx + 20, zoclo + 10, `url(#${pre}-muro)`)}${R(vx + vw, -10, 200, zoclo + 10, `url(#${pre}-muro)`)}${R(vx, -10, vw, vy + 10, `url(#${pre}-muro)`)}${R(vx, vy + vh, vw, zoclo - vy - vh, `url(#${pre}-muro)`)}
      ${R(vx - 2, vy - 2, vw + 4, 2, T("madera-clara"))}${R(vx - 2, vy + vh, vw + 4, 2, T("madera"))}${R(vx - 2, vy - 2, 2, vh + 4, T("madera-clara"))}${R(vx + vw, vy - 2, 2, vh + 4, T("madera"))}${R(vx + vw / 2 - 1, vy, 2, vh, T("madera"))}
      ${R(-20, zoclo, 200, 8, T("madera"))}${R(-20, zoclo, 200, 1, T("madera-clara"))}`;
    const suelo = `${R(-20, zoclo + 8, 200, 30, piso)}${duela}`;
    return { defs, fondo, muro: muroSvg, suelo };
  }
  // Cono de luz tramado (tres densidades) que baja de una lámpara en (cx, y0).
  function conoLuz(pre, cx, y0, y1, w0, w1) {
    const defs = pat(`${pre}-cl1`, "", T("luz"), 6) + pat(`${pre}-cl2`, "", T("luz"), 3) + pat(`${pre}-cl3`, "", T("luz"), 1);
    let s = ""; const n = 3;
    for (let k = 0; k < n; k++) {
      const f = (k + 1) / n, w = w0 + (w1 - w0) * f, h = (y1 - y0) / n;
      s += R(Math.round(cx - w / 2), Math.round(y0 + k * h), Math.round(w), Math.ceil(h), `url(#${pre}-cl${k === 0 ? 1 : k === 1 ? 2 : 3})`);
    }
    return { defs, svg: `<g class="cono">${s}</g>` };
  }
  const lampara = (x, y) => R(x, -10, 1, y + 10, T("gris")) + R(x - 4, y, 9, 3, T("oro")) + R(x - 3, y + 3, 7, 1, T("luz")) + R(x - 4, y, 9, 1, T("comal-claro"));
  const mesaPx = (x, y, w) => R(x, y, w, 3, T("madera-clara")) + R(x, y + 3, w, 3, T("madera")) + R(x, y + 6, w, 1, T("cafe-oscuro")) + R(x + 4, y + 7, 4, 74 - y, T("madera")) + R(x + 4, y + 7, 1, 74 - y, T("madera-clara")) + R(x + w - 8, y + 7, 4, 74 - y, T("cafe"));
  // Parpadeo de lámpara y estrellas, común a casi todas las escenas.
  function vida(el) {
    const cono = el.querySelector(".cono"), est = [...el.querySelectorAll(".est")];
    let k = 0;
    return (t, dt) => {
      k -= dt; if (k < 0 && cono) { k = 120; const r = Math.random(); cono.setAttribute("opacity", (r < 0.1 ? 0.3 : r < 0.25 ? 0.45 : 0.55).toFixed(2)); }
      est.forEach((s, i) => s.setAttribute("opacity", Math.floor(t / 650 + i * 1.7) % 4 ? 1 : 0.3));
    };
  }
  // Lanza un objeto pixel en arco de (x0,y0) a (x1,y1); al llegar llama a fin.
  function volar(nodo, x0, y0, x1, y1, dur = 700, alto = 14, fin) {
    if (REDUCIR || !nodo.animate) { nodo.setAttribute("transform", `translate(${x1} ${y1})`); if (fin) fin(); return; }
    const fr = []; for (let i = 0; i <= 8; i++) { const k = i / 8; fr.push({ transform: `translate(${Math.round(x0 + (x1 - x0) * k)}px,${Math.round(y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * alto)}px)` }); }
    nodo.style.opacity = 1;
    nodo.animate(fr, { duration: dur, easing: "steps(8,end)", fill: "forwards" }).finished.then(() => { if (fin) fin(); });
  }

  // ===== Calidad de datos =====
  // Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).

  // 1 · California: calle de noche, un auto con placa NULL.
  // "antes": el auto estacionado y el buzón vacío. "despues": llueven multas ajenas y la deuda sube a $12,000.
  function calle(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 46);
    let edif = ""; [[0, 14, 22, 40], [24, 22, 18, 32], [44, 10, 20, 44], [100, 18, 24, 36], [126, 8, 20, 46], [148, 20, 20, 34]].forEach(([x, y, w, h], i) => { edif += R(x, y, w, h, T("tinta")); for (let k = 0; k < 6; k++) edif += R(x + 3 + (k % 3) * 6, y + 4 + Math.floor(k / 3) * 8, 3, 4, (i + k) % 3 ? T("ventana") : T("ventana-noche"), 'class="vent"'); });
    const poste = R(72, 14, 2, 50, T("gris")) + R(66, 12, 12, 3, T("gris")) + R(66, 15, 6, 2, T("luz"));
    const luz = conoLuz(pre, 69, 17, 66, 6, 40);
    const auto = `<g>${R(84, 52, 46, 10, T("salsa"))}${R(84, 52, 46, 1, T("salsa-clara"))}${R(92, 45, 28, 8, T("salsa"))}${R(94, 47, 10, 5, T("vidrio"))}${R(106, 47, 12, 5, T("vidrio"))}${R(88, 60, 8, 8, T("negro"))}${R(90, 62, 4, 4, T("gris"))}${R(118, 60, 8, 8, T("negro"))}${R(120, 62, 4, 4, T("gris"))}${R(126, 55, 4, 3, T("luz"))}${R(84, 56, 14, 5, T("crema"))}${txt(91, 60, "NULL", T("tinta"), 3.2, 'text-anchor="middle"')}</g>`;
    const buzon = R(20, 50, 12, 12, T("anil-gris")) + R(20, 50, 12, 2, T("anil")) + R(24, 54, 4, 1, T("tinta")) + R(24, 62, 4, 10, T("gris"));
    let multas = ""; if (fin) for (let i = 0; i < 5; i++) multas += `<g class="mul" opacity="0">${R(0, 0, 6, 8, T("papel"))}${R(1, 1, 4, 1, T("salsa"))}${R(1, 3, 4, 1, T("papel-sombra"))}${R(1, 5, 3, 1, T("papel-sombra"))}</g>`;
    const contador = `<g>${R(108, 4, 48, 10, T("panel"))}${R(108, 4, 48, 1, T("anil-gris"))}<text class="deuda" x="132" y="11.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="${fin ? 4 : 3.2}" fill="${fin ? T("salsa-clara") : T("crema-suave")}">${fin ? "$0" : "MULTAS: 0"}</text></g>`;
    const svg = `<defs>${c.defs}${luz.defs}</defs>
      <g class="capa" data-f="0.25">${c.rects}${R(18, 6, 5, 5, T("crema"))}</g>
      <g class="capa" data-f="0.5">${edif}</g>
      <g class="capa" data-f="1">${R(-20, 64, 200, 8, T("piedra-oscura"))}${R(-20, 64, 200, 1, T("piedra"))}${R(-20, 72, 200, 24, T("tinta"))}${[0, 1, 2, 3, 4, 5].map((i) => R(-10 + i * 32, 80, 14, 2, T("comal"), 'opacity=".7"')).join("")}${poste}${buzon}${auto}<g class="sujeto">${persona(pre + "-p", PAL.cartero)}</g>${multas}</g>
      ${luz.svg}${contador}
      ${etiqueta(4, 4, "CALIFORNIA", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 40, 36), ms = [...el.querySelectorAll(".mul")], deuda = el.querySelector(".deuda"), v = vida(el);
        if (REDUCIR) { p.paso(0, 16); deuda.textContent = fin ? "$12,000" : "MULTAS: 0"; return; }
        let prox = 700, k = 0, total = 0, ida = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); v(t, dt);
          prox -= dt;
          if (!fin) { // antes: nada llega; el dueño se asoma al buzón
            if (prox < 0) { prox = 2600; ida = 1 - ida; p.ir(ida ? 30 : 46); if (!ida) p.reaccion("?"); }
            return;
          }
          if (prox < 0) {
            prox = 520; k++;
            const m = ms[k % ms.length]; volar(m, ri(-10, 160), -10, 24, 50, 700, -6, () => { m.style.opacity = 0; total = Math.min(12000, total + ri(35, 120)); deuda.textContent = "$" + total.toLocaleString("en-US"); if (total >= 12000) { E.sacudir(1.4); p.reaccion("!"); total = 0; prox = 2600; } });
            if (k % 6 === 0) { ida = 1 - ida; p.ir(ida ? 60 : 38); }
          }
        });
      },
    };
  }

  // 2 · Nueva York, 1938: tienda con carteras y la tarjeta roja de muestra.
  // "antes": los clientes entran y compran. "despues": cada uno sale con la misma tarjeta y el contador pasa de 40,000.
  function tienda(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("crema-suave"), muroB: T("piedra"), k: 3, ventana: [8, 8, 34, 28], cieloA: T("anil"), cieloB: T("vidrio") });
    const letrero = R(52, 6, 96, 10, T("salsa")) + R(52, 6, 96, 1, T("salsa-clara")) + txt(100, 13, "5 Y 10 CENTAVOS", T("crema"), 3.6, 'text-anchor="middle"');
    let carteras = ""; for (let i = 0; i < 6; i++) carteras += R(58 + i * 14, 22, 10, 7, i % 2 ? T("cafe") : T("madera")) + R(60 + i * 14, 23, 6, 4, T("salsa"), 'class="tj"') + R(58 + i * 14, 22, 10, 1, T("madera-clara"));
    const vitrina = R(54, 32, 92, 3, T("madera-clara")) + R(54, 35, 92, 26, T("vidrio"), 'opacity=".25"') + R(54, 60, 92, 3, T("madera")) + carteras;
    const tarjeta = `<g class="roja" opacity="0">${R(0, 0, 14, 9, T("salsa"))}${R(1, 1, 12, 1, T("salsa-clara"))}${txt(7, 6.5, "078", T("crema"), 3, 'text-anchor="middle"')}</g>`;
    let fila = ""; for (let i = 0; i < 5; i++) fila += `<g class="cli" data-i="${i}">${persona(pre + "-cli" + i, [PAL.oficinista, PAL.astronoma, PAL.directora, PAL.cartero, PAL.tecnica][i])}</g>`;
    let mini = ""; if (fin) for (let i = 0; i < 5; i++) mini += `<g class="mt" opacity="0">${R(0, 0, 5, 3, T("salsa"))}</g>`;
    const cuenta = fin ? `<g class="cnt">${R(104, 70, 54, 10, T("panel"))}${R(104, 70, 54, 1, T("anil-gris"))}<text class="cn" x="131" y="77.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("salsa-clara")}">USAN EL 078: 0</text></g>` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}</g>
      <g class="capa" data-f="0.6">${c.muro}${letrero}${vitrina}</g>
      <g class="capa" data-f="1">${c.suelo}${fila}${mini}${tarjeta}</g>
      ${cuenta}
      ${etiqueta(4, 4, "NUEVA YORK 1938", 72)}`;
    return {
      svg,
      iniciar(el, E) {
        const cl = [0, 1, 2, 3, 4].map((i) => animarPersona(el, pre + "-cli" + i, -20 - i * 22, 46)), roja = el.querySelector(".roja"), mt = [...el.querySelectorAll(".mt")], cn = el.querySelector(".cn");
        const CUENTAS = ["1,000", "5,755", "20,000", "40,000+"];
        if (REDUCIR) { cl.forEach((c, i) => { c.st.x = 20 + i * 24; c.paso(0, 16); }); roja.setAttribute("opacity", 1); roja.setAttribute("transform", "translate(73 38)"); if (cn) cn.textContent = "USAN EL 078: 40,000+"; return; }
        let prox = 300, fase = 0;
        cl.forEach((c, i) => c.ir(16 + i * 26));
        E.loop((t, dt) => {
          cl.forEach((c) => c.paso(t, dt));
          prox -= dt;
          if (prox < 0) {
            prox = 900; fase++;
            if (fase === 4) { roja.setAttribute("transform", "translate(73 38)"); golpe(roja, { escena: E, alto: 12 }); }
            if (!fin) { // antes: compran y se van, sin desenlace
              if (fase === 7) cl.forEach((c, i) => c.ir(200 + i * 10));
              if (fase > 11) { fase = 0; roja.style.opacity = 0; cl.forEach((c, i) => { c.st.x = -20 - i * 22; c.ir(16 + i * 26); }); }
              return;
            }
            if (fase > 4 && fase < 10) { const i = fase - 5, c = cl[i]; const m = mt[i]; m.setAttribute("opacity", 1); m.setAttribute("transform", `translate(${Math.round(c.st.x + 10)} ${50})`); pop(m); c.reaccion("!"); cn.textContent = "USAN EL 078: " + CUENTAS[Math.min(3, i)]; pop(el.querySelector(".cnt")); }
            if (fase === 11) { E.sacudir(1); }
            if (fase > 14) { fase = 0; roja.style.opacity = 0; mt.forEach((m) => m.setAttribute("opacity", 0)); cn.textContent = "USAN EL 078: 0"; }
          }
        });
      },
    };
  }

  // 3 · Antártida: estación en la nieve y un satélite que cruza.
  // "antes": la lectura baja y el programa la marca como sospechosa. "despues": sobre el polo se abre el agujero.
  function antartida(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("sombra"), T("cielo"), -10, 50);
    let aurora = ""; for (let i = 0; i < 18; i++) aurora += R(i * 10 - 10, 14 + Math.round(Math.sin(i / 2) * 4), 10, 6, T("anil"), `class="au" data-i="${i}" opacity=".35"`);
    let est = ""; for (let i = 0; i < 12; i++) est += R((i * 41) % 160, (i * 17) % 30 + 2, 1, 1, T("crema"), 'class="est"');
    const nieve = R(-20, 58, 200, 40, T("blanco")) + R(-20, 58, 200, 2, T("crema")) + R(-20, 62, 70, 3, T("crema-suave")) + R(90, 66, 90, 2, T("crema-suave"));
    const montes = R(-10, 46, 40, 12, T("crema-suave")) + R(10, 40, 20, 6, T("crema-suave")) + R(120, 44, 60, 14, T("crema-suave")) + R(140, 38, 20, 6, T("crema-suave"));
    const base = R(52, 42, 36, 18, T("salsa")) + R(52, 42, 36, 2, T("salsa-clara")) + R(56, 47, 6, 5, T("ventana")) + R(66, 47, 6, 5, T("ventana")) + R(78, 50, 6, 10, T("tinta")) + R(60, 36, 2, 6, T("gris")) + R(58, 34, 6, 3, T("anil-gris")) + R(50, 40, 40, 2, T("blanco"));
    const sat = `<g class="sat">${R(0, 2, 4, 3, T("gris"))}${R(-6, 3, 6, 1, T("anil"))}${R(4, 3, 6, 1, T("anil"))}${R(1, 0, 2, 2, T("crema"))}</g>`;
    const haz = `<g class="haz" opacity="0">${R(0, 0, 2, 40, T("luz"), 'opacity=".5"')}</g>`;
    const hueco = fin ? `<g class="hueco" opacity="0">${R(52, 10, 56, 14, T("sombra"))}${R(60, 6, 40, 22, T("sombra"))}${R(70, 4, 20, 26, T("sombra"))}${R(60, 6, 40, 1, T("salsa"), 'opacity=".6"')}</g>` : "";
    const panel = `<g>${R(100, 4, 56, 14, T("panel"))}${R(100, 4, 56, 1, T("anil-gris"))}<text class="du" x="128" y="10.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("comal-claro")}">300 DU</text><text class="flag" x="128" y="16" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("salsa-clara")}" opacity="0">SOSPECHOSA</text></g>`;
    const banner = fin ? `<g class="banner" opacity="0">${R(30, 66, 100, 11, T("panel"))}${R(30, 66, 100, 1, T("anil-gris"))}${txt(80, 73.5, "AGUJERO DE OZONO", T("comal-claro"), 3.6, 'text-anchor="middle"')}</g>` : "";
    let copos = ""; for (let i = 0; i < 14; i++) copos += R(0, 0, 1, 1, T("blanco"), 'class="co"');
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.2">${c.rects}${est}${aurora}${hueco}</g>
      <g class="capa" data-f="0.4">${sat}${haz}</g>
      <g class="capa" data-f="0.6">${montes}</g>
      <g class="capa" data-f="1">${nieve}${base}<g class="sujeto">${persona(pre + "-p", PAL.marino)}</g>${copos}</g>
      ${panel}${banner}
      ${etiqueta(4, 4, fin ? "ANTARTIDA 1985" : "ANTARTIDA 1983", 64)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 30, 36), satg = el.querySelector(".sat"), haz = el.querySelector(".haz"), du = el.querySelector(".du"), flag = el.querySelector(".flag"), au = [...el.querySelectorAll(".au")];
        const hq = el.querySelector(".hueco"), ban = el.querySelector(".banner");
        const co = [...el.querySelectorAll(".co")].map((n) => ({ n, x: rnd(-10, 170), y: rnd(-10, 90), v: rnd(0.008, 0.02) }));
        if (REDUCIR) { p.paso(0, 16); satg.setAttribute("transform", "translate(80 8)"); du.textContent = "150 DU"; flag.setAttribute("opacity", 1); if (fin) { hq.setAttribute("opacity", 0.85); ban.setAttribute("opacity", 1); } return; }
        let sx = -20, val = 300, ida = 0, prox = 2000, mostrado = false;
        E.loop((t, dt) => {
          p.paso(t, dt);
          au.forEach((a, i) => a.setAttribute("opacity", (0.2 + 0.25 * (Math.floor(t / 400 + i) % 3) / 2).toFixed(2)));
          co.forEach((o) => { o.y += o.v * dt; o.x += Math.sin((t + o.y * 50) / 700) * 0.02; if (o.y > 92) { o.y = -4; o.x = rnd(-10, 170); } o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); });
          sx += dt * 0.02;
          if (sx > 180) { sx = -20; val = 300; flag.setAttribute("opacity", 0); du.textContent = "300 DU"; du.setAttribute("fill", T("comal-claro")); if (fin) { mostrado = false; hq.setAttribute("opacity", 0); ban.style.opacity = 0; } }
          satg.setAttribute("transform", `translate(${Math.round(sx)} 8)`);
          if (sx > 50 && sx < 90) {
            haz.setAttribute("opacity", 1); haz.setAttribute("transform", `translate(${Math.round(sx + 1)} 12)`); val = Math.max(150, val - dt * 0.12); du.textContent = Math.round(val) + " DU"; du.setAttribute("fill", val < 180 ? T("salsa-clara") : T("comal-claro"));
            flag.setAttribute("opacity", val < 180 ? 1 : 0);
          } else haz.setAttribute("opacity", 0);
          if (fin && val < 180) { hq.setAttribute("opacity", Math.min(0.85, (180 - val) / 30).toFixed(2)); if (!mostrado) { mostrado = true; golpe(ban, { escena: E, alto: 8 }); E.destello(0.25); p.reaccion("!"); } }
          prox -= dt; if (prox < 0) { prox = 2400; ida = 1 - ida; p.ir(ida ? 40 : 28); if (!fin && val < 180) { p.reaccion("?"); E.sacudir(0.5); } }
        });
      },
    };
  }

  // 4 · Océano, 1945: un barco en altamar.
  // "antes": el tablero dice que el mar se enfrió. "despues": el marinero sube agua en una cubeta y el viento la enfría.
  function barco(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("anil"), T("vidrio"), -10, 44);
    const mar = pat(`${pre}-mar`, T("anil-gris"), T("anil"), 5);
    let olas = ""; for (let i = 0; i < 10; i++) olas += R(i * 18 - 10, 50 + (i % 3) * 8, 8, 1, T("vidrio"), `class="ola" data-i="${i}"`);
    const casco = R(30, 46, 100, 10, T("tinta")) + R(26, 44, 108, 3, T("gris")) + R(34, 56, 92, 4, T("salsa")) + R(70, 30, 30, 14, T("crema-suave")) + R(72, 33, 5, 4, T("vidrio")) + R(80, 33, 5, 4, T("vidrio")) + R(88, 33, 5, 4, T("vidrio")) + R(84, 18, 6, 12, T("tinta")) + R(84, 18, 6, 2, T("salsa"));
    const humo = [0, 1, 2, 3].map(() => R(0, 0, 4, 3, T("crema-suave"), `class="humo" opacity=".6"`)).join("");
    const cuerda = fin ? `<rect class="cuerda" x="125" y="44" width="1" height="2" fill="${T("arena")}"/>` : "";
    const cubeta = fin ? `<g class="cub">${R(0, 0, 6, 5, T("madera-clara"))}${R(0, 0, 6, 1, T("cafe"))}${R(1, 1, 4, 1, T("anil"))}</g>` : "";
    let viento = ""; if (fin) for (let i = 0; i < 5; i++) viento += R(0, 0, 8, 1, T("blanco"), 'class="vi" opacity="0"');
    const tablero = `<g class="tab">${R(100, 64, 58, 12, T("panel"))}${R(100, 64, 58, 1, T("anil-gris"))}<text class="tt" x="129" y="71.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">${fin ? "MOTOR: TIBIA" : "1945: MAR -0.3C"}</text></g>`;
    const svg = `<defs>${c.defs}${mar}</defs>
      <g class="capa" data-f="0.25">${c.rects}${R(20, 6, 8, 8, T("luz"))}${R(18, 8, 12, 4, T("luz"))}${R(110, 10, 20, 4, T("crema"))}${R(114, 7, 10, 3, T("crema"))}</g>
      <g class="capa" data-f="0.5">${R(-20, 44, 200, 2, T("anil-gris"))}</g>
      <g class="capa" data-f="1">${R(-20, 46, 200, 50, `url(#${pre}-mar)`)}${olas}<g class="nave">${casco}<g class="sujeto">${persona(pre + "-p", PAL.marino)}</g></g>${humo}${cuerda}${cubeta}${viento}</g>
      ${tablero}
      ${etiqueta(4, 4, "OCEANO 1945", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 108, 16), nave = el.querySelector(".nave"), cub = el.querySelector(".cub"), cuerda = el.querySelector(".cuerda"), tt = el.querySelector(".tt"), tab = el.querySelector(".tab");
        const ol = [...el.querySelectorAll(".ola")], hu = [...el.querySelectorAll(".humo")].map((n, i) => ({ n, vida: i * 600 })), vi = [...el.querySelectorAll(".vi")];
        if (REDUCIR) { p.paso(0, 16); if (fin) { cub.setAttribute("transform", "translate(123 60)"); tt.textContent = "CUBETA: FRIA"; } return; }
        let fase = 0, y = 46, prox = 1500;
        E.loop((t, dt) => {
          p.paso(t, dt);
          nave.setAttribute("transform", `translate(0 ${Math.floor(t / 700) % 2})`);
          ol.forEach((o, i) => o.setAttribute("x", Math.round(((i * 18 - 10 + t * 0.01) % 190) - 10)));
          hu.forEach((h) => { h.vida += dt; const k = (h.vida % 2400) / 2400; h.n.setAttribute("x", Math.round(86 - k * 30)); h.n.setAttribute("y", Math.round(16 - k * 16)); h.n.setAttribute("opacity", (0.6 * (1 - k)).toFixed(2)); });
          prox -= dt;
          if (!fin) { if (prox < 0) { prox = 2800; fase = 1 - fase; p.ir(fase ? 96 : 108); if (fase) { p.reaccion("?"); pop(tab); } } return; }
          if (fase === 0 && prox < 0) { fase = 1; tt.textContent = "MOTOR: TIBIA"; pop(tab); }
          if (fase === 1) { y = Math.min(62, y + dt * 0.02); if (y >= 62) { fase = 2; p.reaccion("!"); } }
          if (fase === 2) { y = Math.max(40, y - dt * 0.016); vi.forEach((v, i) => { v.setAttribute("opacity", 0.8); v.setAttribute("x", Math.round(140 - ((t * 0.08 + i * 20) % 40))); v.setAttribute("y", 40 + i * 4); }); if (y <= 40) { fase = 0; prox = 2400; vi.forEach((v) => v.setAttribute("opacity", 0)); E.sacudir(0.4); y = 46; tt.textContent = "CUBETA: FRIA"; pop(tab); } }
          cub.setAttribute("transform", `translate(123 ${Math.round(y)})`); cuerda.setAttribute("height", Math.max(1, Math.round(y - 44)));
        });
      },
    };
  }

  Object.assign(FABRICAS, { calle: (m) => calle("t3a" + m[0], m), tienda: (m) => tienda("t3b" + m[0], m), antartida: (m) => antartida("t3c" + m[0], m), barco: (m) => barco("t3d" + m[0], m) });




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
