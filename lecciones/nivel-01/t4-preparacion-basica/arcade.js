// Capa arcade de «Preparación básica» (estilo v2): escenas pixel con dos modos,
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

  // ===== Preparación básica =====
  // Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).

  // 1 · 2004: centro de datos con un radar donde gira un huracán.
  // "antes": el camión pasa vacío y la directora duda. "despues": cajas de pastelitos suben al camión y el letrero marca ×7.
  function bodega(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("tinta"), muroB: T("panel"), k: 4, ventana: [120, 8, 32, 26], cieloA: T("gris"), cieloB: T("anil-gris") });
    const radar = R(10, 10, 40, 34, T("gris")) + R(12, 12, 36, 30, T("negro")) + R(29, 12, 1, 30, T("anil-gris"), 'opacity=".5"') + R(12, 26, 36, 1, T("anil-gris"), 'opacity=".5"') + `<g class="espiral">${R(26, 23, 8, 8, T("salsa-clara"), 'opacity=".9"')}${R(22, 25, 4, 4, T("salsa"), 'opacity=".7"')}${R(34, 22, 4, 4, T("salsa"), 'opacity=".7"')}${R(28, 19, 4, 4, T("salsa"), 'opacity=".6"')}${R(28, 31, 4, 4, T("salsa"), 'opacity=".6"')}${R(29, 26, 2, 2, T("negro"))}</g>`;
    let racks = ""; for (let i = 0; i < 3; i++) { racks += R(56 + i * 14, 12, 12, 50, T("traje")) + R(56 + i * 14, 12, 12, 1, T("gris")); for (let k = 0; k < 8; k++) racks += R(58 + i * 14, 15 + k * 6, 2, 1, (k + i) % 3 ? T("anil") : T("comal"), 'class="led"'); }
    let lluvia = ""; for (let i = 0; i < 12; i++) lluvia += R(0, 0, 1, 3, T("vidrio"), 'class="gota" opacity=".7"');
    let cajas = ""; if (fin) for (let i = 0; i < 6; i++) cajas += R(104 + (i % 3) * 8, 54 - Math.floor(i / 3) * 6, 7, 6, i % 2 ? T("rosa") : T("salsa-clara")) + R(104 + (i % 3) * 8, 54 - Math.floor(i / 3) * 6, 7, 1, T("crema"));
    const carga = fin ? R(3, 3, 7, 5, T("rosa")) + R(11, 3, 7, 5, T("salsa-clara")) + R(19, 3, 7, 5, T("rosa")) : "";
    const camion = `<g class="camion">${R(0, 0, 30, 14, T("blanco"))}${R(0, 0, 30, 1, T("crema-suave"))}${R(30, 5, 10, 9, T("anil"))}${R(32, 6, 6, 4, T("vidrio"))}${R(4, 13, 6, 6, T("negro"))}${R(28, 13, 6, 6, T("negro"))}${carga}</g>`;
    const letrero = `<g class="let">${R(96, 40, 40, 10, T("panel"))}${R(96, 40, 40, 1, T("anil-gris"))}<text x="116" y="47" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${fin ? T("comal-claro") : T("crema-suave")}">${fin ? "FRESA x7" : "QUE SUBE?"}</text></g>`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}${lluvia}</g>
      <g class="capa" data-f="0.6">${c.muro}${radar}${racks}</g>
      <g class="capa" data-f="1">${c.suelo}${cajas}<g class="sujeto">${persona(pre + "-p", PAL.directora)}</g>${camion}</g>
      ${letrero}
      ${etiqueta(4, 4, "FLORIDA 2004", 56)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 76, 46), esp = el.querySelector(".espiral"), cam = el.querySelector(".camion"), leds = [...el.querySelectorAll(".led")], let_ = el.querySelector(".let");
        const go = [...el.querySelectorAll(".gota")].map((g) => ({ g, x: rnd(121, 151), y: rnd(8, 34), v: rnd(0.04, 0.08) }));
        esp.style.transformBox = "fill-box"; esp.style.transformOrigin = "50% 50%";
        if (REDUCIR) { p.paso(0, 16); cam.setAttribute("transform", "translate(126 56)"); return; }
        let cx = 200, prox = 1600, ida = 0;
        E.loop((t, dt) => {
          p.paso(t, dt);
          esp.style.transform = `rotate(${Math.floor(t / 120) * 30}deg)`;
          leds.forEach((l, i) => l.setAttribute("opacity", Math.floor(t / 200 + i * 1.3) % 3 ? 1 : 0.3));
          go.forEach((o) => { o.y += o.v * dt; o.x -= o.v * dt * 0.4; if (o.y > 33) { o.y = 8; o.x = rnd(124, 152); } o.g.setAttribute("x", Math.round(o.x)); o.g.setAttribute("y", Math.round(o.y)); });
          cx -= dt * 0.03; if (cx < -50) cx = 200;
          cam.setAttribute("transform", `translate(${Math.round(cx)} 56)`);
          prox -= dt; if (prox < 0) { prox = 2400; ida = 1 - ida; p.ir(ida ? 88 : 70); if (ida) { p.reaccion(fin ? "!" : "?"); if (fin) { golpe(let_, { escena: E, alto: 6 }); E.sacudir(0.4); } else pop(let_); } }
        });
      },
    };
  }

  // 2 · Escuelas chicas y grandes con marcadores de puntaje.
  // "antes": las chicas marcan puntajes altos, como en los rankings que circulaban. "despues": brincan de muy alto a muy bajo.
  function escuelas(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("anil"), T("vidrio"), -10, 46);
    const escuela = (x, w, h, col, i) => `<g>${R(x, 58 - h, w, h, col)}${R(x, 58 - h, w, 2, T("crema"))}${R(x + w / 2 - 3, 58 - h - 6, 6, 6, T("ladrillo"))}${R(x + w / 2 - 1, 58 - h - 9, 2, 3, T("gris"))}${Array.from({ length: Math.floor(w / 7) }, (_, k) => R(x + 2 + k * 7, 58 - h + 5, 4, 4, T("ventana"))).join("")}${R(x + w / 2 - 2, 52, 4, 6, T("cafe-oscuro"))}<g class="marc" data-i="${i}">${R(x + w / 2 - 6, 58 - h - 20, 12, 8, T("panel"))}<text x="${x + w / 2}" y="${58 - h - 14}" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("comal-claro")}">--</text></g></g>`;
    const esc = [[6, 16, 14, "ladrillo"], [28, 44, 22, "salsa"], [80, 14, 12, "ladrillo"], [100, 50, 26, "rosa-oscuro"], [154, 14, 14, "ladrillo"]].map(([x, w, h, col], i) => escuela(x, w, h, T(col), i)).join("");
    let ninos = ""; for (let i = 0; i < 6; i++) ninos += R(0, 0, 3, 5, [T("salsa"), T("anil"), T("comal")][i % 3], 'class="nino"');
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.25">${c.rects}${R(130, 6, 8, 8, T("luz"))}${R(20, 8, 18, 4, T("crema"))}${R(24, 5, 10, 3, T("crema"))}</g>
      <g class="capa" data-f="0.6">${esc}</g>
      <g class="capa" data-f="1">${R(-20, 58, 200, 40, T("piedra-oscura"))}${R(-20, 58, 200, 2, T("piedra"))}${R(-20, 70, 200, 3, T("crema-suave"))}${ninos}<g class="sujeto">${persona(pre + "-p", PAL.cientifico)}</g></g>
      ${etiqueta(4, 4, fin ? "PENSILVANIA 2006" : "EUA 2001", fin ? 72 : 42)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 62, 42), marc = [...el.querySelectorAll(".marc")], ni = [...el.querySelectorAll(".nino")].map((n, i) => ({ n, x: rnd(0, 160), v: (i % 2 ? 1 : -1) * rnd(0.01, 0.025) }));
        const pinta = () => marc.forEach((m, i) => { const chica = i % 2 === 0; const v = chica ? (fin ? ri(40, 99) : ri(86, 99)) : ri(62, 78); const tx = m.querySelector("text"); tx.textContent = v; tx.setAttribute("fill", v > 85 ? T("comal-claro") : v < 50 ? T("salsa-clara") : T("crema")); pop(m); });
        if (REDUCIR) { p.paso(0, 16); pinta(); return; }
        let prox = 600, ida = 0;
        E.loop((t, dt) => {
          p.paso(t, dt);
          ni.forEach((o) => { o.x += o.v * dt; if (o.x > 165) o.x = -5; if (o.x < -5) o.x = 165; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", 63 + Math.floor(t / 200 + o.x) % 2); });
          prox -= dt; if (prox < 0) { prox = 2200; pinta(); ida = 1 - ida; p.ir(ida ? 70 : 56); p.reaccion(fin ? (ida ? "?" : "!") : "!"); }
        });
      },
    };
  }

  // 3 · Pekín, 2008: estadio de noche, podio y medallas que caen.
  // "antes": solo caen medallas. "despues": el marcador alterna los dos ganadores según el cálculo.
  function estadio(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("cielo"), T("morado"), -10, 50);
    let nido = ""; for (let i = 0; i < 14; i++) nido += R(20 + i * 9, 30 + Math.abs(7 - i), 2, 22 - Math.abs(7 - i), T("gris")) + R(20 + i * 9, 34 + (i % 3) * 5, 9, 1, T("anil-gris"));
    const estadioS = R(16, 34, 128, 22, T("tinta")) + nido + R(16, 52, 128, 4, T("salsa"), 'opacity=".7"');
    const podio = R(58, 66, 14, 8, T("crema-suave")) + R(72, 62, 16, 12, T("crema")) + R(88, 68, 14, 6, T("piedra")) + txt(80, 70, "1", T("tinta"), 4, 'text-anchor="middle"');
    let meds = ""; [["oro", 80], ["crema-suave", 65], ["naranja", 95]].forEach(([col, x]) => (meds += `<g class="med" data-x="${x}" opacity="0">${R(0, 0, 4, 4, T(col))}${R(1, -3, 2, 3, T("salsa"))}${R(0, 0, 1, 1, T("blanco"))}</g>`));
    let fg = ""; for (let i = 0; i < 12; i++) fg += R(0, 0, 1, 1, [T("luz"), T("salsa-clara"), T("rosa")][i % 3], 'class="fg" opacity="0"');
    const marcador = fin ? `<g class="mk">${R(96, 4, 60, 12, T("panel"))}${R(96, 4, 60, 1, T("anil-gris"))}<text class="mkt" x="126" y="12" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("comal-claro")}">CHN 48 OROS</text></g>` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.25">${c.rects}${fg}</g>
      <g class="capa" data-f="0.55">${estadioS}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 22, T("anil-gris"))}${R(-20, 74, 200, 1, T("anil"))}${podio}${meds}<g class="sujeto">${persona(pre + "-p", PAL.astronoma)}</g></g>
      ${marcador}
      ${etiqueta(4, 4, "PEKIN 2008", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 72, 34), meds = [...el.querySelectorAll(".med")], fgs = [...el.querySelectorAll(".fg")].map((n) => ({ n, x: 0, y: 0, vx: 0, vy: 0, vida: 0 })), mkt = el.querySelector(".mkt"), mk = el.querySelector(".mk");
        if (REDUCIR) { p.paso(0, 16); meds.forEach((m) => { m.setAttribute("opacity", 1); m.setAttribute("transform", `translate(${m.dataset.x - 2} 56)`); }); return; }
        let prox = 600, k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt);
          fgs.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 0.00004 * dt; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); o.n.setAttribute("opacity", o.vida > 120 ? 1 : 0); } });
          prox -= dt;
          if (prox < 0) {
            prox = 1100; k++;
            const cx0 = ri(30, 130), cy0 = ri(18, 30); fgs.forEach((o, i) => { const a = (i / fgs.length) * Math.PI * 2; o.x = cx0; o.y = cy0; o.vx = Math.cos(a) * 0.014; o.vy = Math.sin(a) * 0.014; o.vida = 800; });
            const m = meds[k % 3]; volar(m, +m.dataset.x - 2, -6, +m.dataset.x - 2, 56, 600, -4, () => { if (k % 3 === 0) { E.sacudir(0.8); p.reaccion(fin ? "!" : "?"); } });
            if (k % 6 === 0) meds.forEach((x) => (x.style.opacity = 0));
            if (fin && k % 3 === 0) { mkt.textContent = (k / 3) % 2 ? "USA 112 TOTAL" : "CHN 48 OROS"; golpe(mk, { escena: E, alto: 6 }); }
          }
        });
      },
    };
  }

  // 4 · 1998: consultorio con báscula y una tabla con la línea del umbral.
  // "antes": la persona se pesa y la línea está donde siempre. "despues": la línea baja, aparece el sello y el contador marca 29 millones.
  function consultorio(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("crema-suave"), muroB: T("piedra"), k: 2, ventana: [122, 8, 30, 28], cieloA: T("anil"), cieloB: T("vidrio") });
    const tabla = R(14, 10, 50, 40, T("blanco")) + R(14, 10, 50, 1, T("papel-sombra")) + Array.from({ length: 8 }, (_, i) => R(18 + i * 5.5, 46 - (8 + i * 3), 4, 8 + i * 3, i < 3 ? T("anil") : T("comal"))).join("") + `<g class="umbral">${R(16, 0, 46, 1, T("salsa"))}${R(56, -3, 6, 3, T("salsa"))}</g>`;
    const bascula = R(86, 66, 16, 4, T("gris")) + R(86, 66, 16, 1, T("crema")) + R(98, 40, 2, 26, T("gris")) + R(94, 36, 10, 6, T("panel")) + `<text class="imc" x="99" y="40.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">26</text>`;
    const sello = fin ? `<g class="sello2" opacity="0">${R(30, 52, 40, 9, T("panel"))}${R(30, 52, 40, 1, T("salsa"))}${txt(50, 58.5, "SOBREPESO", T("salsa-clara"), 3.4, 'text-anchor="middle"')}</g>` : "";
    const cuenta = fin ? `<g class="cta" opacity="0">${R(104, 46, 50, 10, T("panel"))}${R(104, 46, 50, 1, T("anil-gris"))}${txt(129, 53, "+29 MILLONES", T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}</g>
      <g class="capa" data-f="0.6">${c.muro}${tabla}</g>
      <g class="capa" data-f="1">${c.suelo}${bascula}<g class="sujeto">${persona(pre + "-p", PAL.oficinista)}</g>${sello}</g>
      ${cuenta}
      ${etiqueta(4, 4, "EUA 1998", 42)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 60, 38), um = el.querySelector(".umbral"), se = el.querySelector(".sello2"), cta = el.querySelector(".cta");
        um.setAttribute("transform", "translate(0 24)");
        if (REDUCIR) { p.paso(0, 16); if (fin) { um.setAttribute("transform", "translate(0 34)"); se.setAttribute("opacity", 1); cta.setAttribute("opacity", 1); } return; }
        let fase = 0, prox = 800;
        E.loop((t, dt) => {
          p.paso(t, dt);
          prox -= dt;
          if (prox < 0) {
            fase = (fase + 1) % 4; prox = 1600;
            if (fase === 1) p.ir(87);
            if (fase === 2) { if (!fin) { p.reaccion("?"); return; } if (um.animate) um.animate([{ transform: "translate(0px,24px)" }, { transform: "translate(0px,34px)" }], { duration: 500, easing: "steps(5,end)", fill: "forwards" }); setTimeout(() => { golpe(se, { escena: E, alto: 10 }); golpe(cta, { escena: E, alto: 8 }); p.reaccion("!"); }, 550); }
            if (fase === 3) { p.ir(60); }
            if (fase === 0 && fin) { se.style.opacity = 0; cta.style.opacity = 0; if (um.animate) um.animate([{ transform: "translate(0px,34px)" }, { transform: "translate(0px,24px)" }], { duration: 300, fill: "forwards" }); }
          }
        });
      },
    };
  }

  Object.assign(FABRICAS, { bodega: (m) => bodega("t4a" + m[0], m), escuelas: (m) => escuelas("t4b" + m[0], m), estadio: (m) => estadio("t4c" + m[0], m), consultorio: (m) => consultorio("t4d" + m[0], m) });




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
