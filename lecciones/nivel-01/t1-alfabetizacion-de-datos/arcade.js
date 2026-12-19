// Capa arcade del ejemplo (dirección de arte de tads-intro-cinematica-8bits):
// escenas pixel con capas y parallax, personajes con reposo, luz con penumbra, golpes con coreografía,
// cifras en marcos de HUD con odómetro, transición de mosaico tramado y rejilla de mini personas.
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
    const st = { x, y, meta: x, dist: 0, dir: 1, frena: 0, parpadeo: rnd(3000, 5000), reac: 0 };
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
        tronco.setAttribute("transform", `translate(0 ${f[4]})`);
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
    const txt = String(valor), prev = el.dataset.v;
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

  // ===== Tema 1 · Alfabetización de datos =====
  // Washington: "antes" (1888) la máquina está tapada y el empleado carga hojas de conteo; "despues" (1890) la tabuladora cuenta tarjetas.
  function censo(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("pared"), muroB: T("anil-gris"), k: 3, ventana: [8, 10, 34, 30] });
    const luz = conoLuz(pre, 70, 13, 62, 10, 40);
    const domo = R(14, 30, 22, 10, T("sombra")) + R(18, 25, 14, 5, T("sombra")) + R(22, 21, 6, 4, T("sombra")) + R(24, 18, 2, 3, T("sombra"));
    let relojes = ""; for (let i = 0; i < 8; i++) { const x = 104 + (i % 4) * 11, y = 22 + Math.floor(i / 4) * 11; relojes += R(x, y, 8, 8, T("crema")) + R(x, y + 7, 8, 1, T("crema-suave")) + `<rect class="aguja" data-i="${i}" x="${x + 4}" y="${y + 1}" width="1" height="3" fill="${T("salsa")}"/>`; }
    const tapada = R(96, 14, 54, 40, T("papel-sombra")) + R(96, 14, 54, 2, T("papel")) + R(104, 16, 2, 38, T("piedra-oscura"), 'opacity=".5"') + R(124, 16, 2, 38, T("piedra-oscura"), 'opacity=".5"') + R(140, 16, 2, 38, T("piedra-oscura"), 'opacity=".5"') + R(96, 52, 54, 2, T("piedra-oscura")) + `<g class="qm">${R(116, 26, 14, 14, T("panel"))}${txt(123, 36.5, "?", T("comal-claro"), 8, 'text-anchor="middle"')}</g>`;
    const maquina = !fin ? tapada : R(98, 16, 50, 34, T("madera")) + R(98, 16, 50, 2, T("madera-clara")) + R(100, 19, 46, 25, T("cafe-oscuro")) + relojes + R(98, 50, 50, 3, T("cafe")) + R(104, 53, 4, 21, T("cafe")) + R(140, 53, 4, 21, T("cafe")) + R(112, 56, 22, 6, T("gris")) + R(112, 56, 22, 1, T("anil-gris")) + `<g class="prensa">${R(116, 48, 14, 3, T("anil-gris"))}${R(122, 44, 2, 4, T("gris"))}</g>`;
    let pila = ""; for (let i = 0; i < 6; i++) pila += R(40 + (i % 2), 57 - i * 1.4, 14, 2, i % 2 ? T("papel") : T("papel-sombra"));
    let cajas = ""; [[6, 52], [16, 48], [6, 46]].forEach(([x, y]) => (cajas += R(x, y, 10, 8, T("madera-clara")) + R(x, y, 10, 1, T("piedra")) + R(x + 2, y + 2, 6, 1, T("cafe"))));
    const tarjeta = `<g class="tj" opacity="0">${R(0, 0, 7, 4, T("papel"))}${R(1, 1, 1, 1, T("tinta"))}${R(4, 2, 1, 1, T("tinta"))}${R(5, 1, 1, 1, T("tinta"))}</g>`;
    const svg = `<defs>${c.defs}${luz.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}${domo}</g>
      <g class="capa" data-f="0.6">${c.muro}${cajas}${maquina}</g>
      <g class="capa" data-f="1">${c.suelo}${mesaPx(30, 60, 34)}${pila}<g class="sujeto">${persona(pre + "-p", PAL.oficinista)}</g>${tarjeta}${tarjeta}${tarjeta}</g>
      ${lampara(70, 10)}${luz.svg}
      <g class="capa" data-f="1.35">${R(-30, -10, 14, 110, T("tinta"))}${R(-16, -10, 2, 110, T("anil-gris"))}</g>
      ${etiqueta(4, 80, fin ? "WASHINGTON 1890" : "WASHINGTON 1888", 67)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 66, 46), v = vida(el), tjs = [...el.querySelectorAll(".tj")], ag = [...el.querySelectorAll(".aguja")], prensa = el.querySelector(".prensa");
        if (!fin) { // antes: el empleado va y viene con hojas; la máquina sigue tapada
          if (REDUCIR) { p.paso(0, 16); return; }
          const qm = el.querySelector(".qm"); let prox = 1600, ida = 0, n = 0;
          E.loop((t, dt) => { p.paso(t, dt); v(t, dt); prox -= dt; if (prox < 0) { prox = 1800; ida = 1 - ida; p.ir(ida ? 84 : 36); if (++n % 3 === 0) { p.reaccion("?"); pop(qm); } } });
          return;
        }
        const giro = ag.map(() => 0);
        const marcar = () => { const i = ri(0, ag.length - 1); giro[i] = (giro[i] + 1) % 4; const a = ag[i], x = +a.getAttribute("x"), y = +a.getAttribute("y"); const pos = [[0, 0, 1, 3], [0, 2, 3, 1], [0, 2, 1, 3], [-3, 2, 3, 1]][giro[i]]; a.setAttribute("transform", `translate(${pos[0]} ${pos[1]})`); a.setAttribute("width", pos[2]); a.setAttribute("height", pos[3]); };
        if (REDUCIR) { p.paso(0, 16); return; }
        let prox = 1400, k = 0, ida = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); v(t, dt);
          prox -= dt;
          if (prox < 0) {
            prox = 1500; ida = 1 - ida; p.ir(ida ? 92 : 62);
            const tj = tjs[k++ % tjs.length];
            volar(tj, 44, 54, 120, 54, 640, 18, () => { tj.style.opacity = 0; marcar(); marcar(); if (prensa.animate) prensa.animate([{ transform: "translate(0,0)" }, { transform: "translate(0px,3px)" }, { transform: "translate(0,0)" }], { duration: 220, easing: "steps(3,end)" }); if (k % 5 === 0) { E.sacudir(0.6); p.reaccion("!"); } });
          }
        });
      },
    };
  }

  // Inglaterra, 1892: laboratorio con balanza, globo de vidrio y burbujas.
  // "antes" (1892): la balanza duda. "despues" (1894): aparece el letrero del gas nuevo.
  function laboratorio(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("ladrillo"), muroB: T("cafe"), k: 4, ventana: [112, 8, 36, 32] });
    const luz = conoLuz(pre, 52, 12, 60, 8, 44);
    let frascos = ""; [[8, 22, 6, T("vidrio")], [16, 20, 5, T("anil")], [24, 23, 6, T("vidrio")], [8, 40, 7, T("salsa-clara")], [18, 41, 5, T("vidrio")]].forEach(([x, y, w, f]) => (frascos += R(x, y, w, 8, f, 'opacity=".85"') + R(x + 1, y - 2, w - 2, 2, T("crema-suave")) + R(x, y, 1, 8, T("blanco"), 'opacity=".5"')));
    const repisa = R(4, 30, 34, 2, T("madera-clara")) + R(4, 49, 34, 2, T("madera-clara"));
    const balanza = `${R(78, 40, 2, 20, T("oro"))}${R(74, 59, 10, 2, T("oro"))}<g class="viga">${R(62, 39, 34, 2, T("oro"))}${R(63, 41, 1, 8, T("gris"))}${R(94, 41, 1, 8, T("gris"))}${R(58, 49, 10, 2, T("oro"))}${R(90, 49, 10, 2, T("oro"))}<g>${R(59, 41, 8, 8, T("vidrio"), 'opacity=".75"')}${R(60, 42, 2, 2, T("blanco"))}${R(62, 39, 4, 2, T("crema-suave"))}</g>${R(92, 46, 4, 3, T("piedra-oscura"))}</g>`;
    let burb = ""; for (let i = 0; i < 6; i++) burb += R(0, 0, 1, 1, T("blanco"), 'class="bur" opacity="0"');
    const matraz = R(118, 50, 10, 10, T("vidrio"), 'opacity=".8"') + R(121, 44, 4, 6, T("vidrio"), 'opacity=".8"') + R(118, 57, 10, 3, T("anil"), 'opacity=".8"') + R(116, 60, 14, 1, T("gris")) + `<g class="llama">${R(121, 61, 4, 2, T("comal"))}${R(122, 61, 2, 1, T("luz"))}</g>`;
    const svg = `<defs>${c.defs}${luz.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}${R(138, 14, 5, 5, T("crema"))}${R(137, 15, 7, 3, T("crema"))}</g>
      <g class="capa" data-f="0.6">${c.muro}${repisa}${frascos}</g>
      <g class="capa" data-f="1">${c.suelo}<g class="sujeto">${persona(pre + "-p", PAL.cientifico)}</g>${mesaPx(52, 60, 86)}${balanza}${matraz}${burb}</g>
      ${lampara(52, 8)}${luz.svg}
      <g class="capa" data-f="1.35">${R(166, -10, 14, 110, T("cafe-oscuro"))}${R(164, -10, 2, 110, T("cafe"))}</g>
      ${fin ? `<g class="argon" opacity="0">${R(100, 22, 44, 11, T("panel"))}${R(100, 22, 44, 1, T("anil-gris"))}${R(100, 32, 44, 1, T("sombra"))}${txt(122, 29.5, "ARGON", T("comal-claro"), 4, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 80, fin ? "INGLATERRA 1894" : "INGLATERRA 1892", 67)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 30, 44), v = vida(el), viga = el.querySelector(".viga"), llama = el.querySelector(".llama");
        const bs = [...el.querySelectorAll(".bur")].map((b) => ({ b, x: rnd(119, 126), y: rnd(50, 58), vida: rnd(0, 2000) }));
        if (REDUCIR) { p.paso(0, 16); return; }
        let prox = 2600, lado = 0, ida = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); v(t, dt);
          llama.setAttribute("transform", `translate(0 ${Math.floor(t / 140) % 3 === 0 ? 1 : 0})`);
          bs.forEach((o) => { o.vida -= dt; o.y -= dt * 0.01; if (o.vida < 0 || o.y < 44) { o.y = 58; o.x = rnd(119, 126); o.vida = rnd(1200, 2400); } o.b.setAttribute("x", Math.round(o.x)); o.b.setAttribute("y", Math.round(o.y)); o.b.setAttribute("opacity", o.y < 50 ? 0.4 : 0.9); });
          prox -= dt;
          if (prox < 0) {
            prox = 2600; lado = 1 - lado; ida = 1 - ida; p.ir(ida ? 44 : 30);
            const a = lado ? 3 : -2;
            viga.style.transformBox = "view-box"; viga.style.transformOrigin = "79px 40px";
            if (viga.animate) viga.animate([{ transform: `rotate(${-a}deg)` }, { transform: `rotate(${a * 1.4}deg)` }, { transform: `rotate(${a * 0.8}deg)` }, { transform: `rotate(${a}deg)` }], { duration: 700, easing: "steps(6,end)", fill: "forwards" });
            if (lado) setTimeout(() => p.reaccion(fin ? "!" : "?"), 650);
            if (fin && lado) { const ar = el.querySelector(".argon"); setTimeout(() => golpe(ar, { escena: E, alto: 8 }), 900); setTimeout(() => (ar.style.opacity = 0), 2400); }
          }
        });
      },
    };
  }

  // Praga, 2006: auditorio, pantalla con los planetas y tarjetas que se levantan.
  // "antes": Plutón parpadea con un signo de pregunta. "despues": tras el voto, Plutón se apaga y aparece «8 planetas».
  function praga(pre, modo) {
    const fin = modo === "despues";
    const pared = pat(`${pre}-pa`, T("noche"), T("tinta"), 4);
    const pantalla = R(28, 6, 104, 40, T("cielo")) + R(28, 6, 104, 1, T("anil-gris")) + R(28, 45, 104, 1, T("sombra")) + R(26, 4, 108, 2, T("gris"));
    const sol = R(30, 18, 8, 16, T("comal")) + R(30, 20, 9, 12, T("comal-claro"));
    const planetas = [[44, 3, "piedra"], [52, 4, "comal-claro"], [60, 4, "anil"], [68, 3, "salsa"], [80, 8, "naranja"], [94, 7, "oro"], [107, 5, "vidrio"], [117, 5, "anil"]];
    let pl = planetas.map(([x, d, col]) => R(x, 26 - d / 2, d, d, T(col)) + R(x, 26 - d / 2, 1, 1, T("blanco"), 'opacity=".6"')).join("");
    pl += `<g class="pluton">${R(126, 25, 2, 2, T("piedra-oscura"))}</g><g class="qpl" opacity="0">${R(124, 15, 7, 7, T("crema"))}${txt(127.5, 20.5, "?", T("salsa"), 5, 'text-anchor="middle"')}</g>`;
    let filas = ""; const tarjetas = [];
    for (let f = 0; f < 5; f++) for (let k = 0; k < 20 - f; k++) {
      const x = Math.round(4 + k * (152 / (20 - f)) + f * 2), y = 58 + f * 6;
      filas += R(x, y, 3, 3, f > 2 ? T("pared") : T("gris")) + R(x - 1, y + 3, 5, 3, f > 2 ? T("vacio") : T("pared"));
      if ((f * 5 + k * 3) % 4 === 0) tarjetas.push([x + 3, y - 5]);
    }
    const tj = tarjetas.map(([x, y], i) => `<g class="tv" data-i="${i}" opacity="0">${R(x, y, 4, 3, T("comal-claro"))}${R(x, y + 3, 1, 3, T("piel"))}</g>`).join("");
    const svg = `<defs>${pared}</defs>
      <g class="capa" data-f="0.35">${R(-20, -10, 200, 110, `url(#${pre}-pa)`)}</g>
      <g class="capa" data-f="0.7">${pantalla}${sol}${pl}</g>
      <g class="capa" data-f="1">${filas}${tj}</g>
      <g class="capa" data-f="1.3">${R(-30, 86, 220, 10, T("sombra"))}${R(66, 48, 28, 2, T("madera-clara"))}${R(68, 50, 24, 8, T("madera"))}${R(68, 57, 24, 1, T("cafe-oscuro"))}${R(91, 50, 1, 8, T("cafe"))}${R(78, 52, 4, 3, T("oro"))}${R(79, 53, 2, 1, T("comal-claro"))}</g>
      ${fin ? `<g class="ocho" opacity="0">${R(52, 34, 56, 10, T("panel"))}${R(52, 34, 56, 1, T("anil-gris"))}${txt(80, 41, "8 PLANETAS", T("comal-claro"), 4, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 80, "PRAGA 2006", 48)}`;
    return {
      svg,
      iniciar(el, E) {
        const tv = [...el.querySelectorAll(".tv")], plu = el.querySelector(".pluton"), q = el.querySelector(".qpl");
        if (REDUCIR) { tv.forEach((x) => x.setAttribute("opacity", 1)); return; }
        let prox = 600, fase = 0, voto = 0, apagado = 0;
        E.loop((t, dt) => {
          plu.setAttribute("opacity", apagado ? 0.15 : Math.floor(t / 400) % 2 ? 1 : 0.55);
          prox -= dt;
          if (prox < 0) {
            prox = 380;
            fase++;
            if (fase % 14 === 0) {
              voto = 1; tv.forEach((x, i) => setTimeout(() => { x.setAttribute("opacity", 1); }, i * 18));
              setTimeout(() => { E.sacudir(1); if (fin) { apagado = 1; const o = el.querySelector(".ocho"); golpe(o, { escena: E, alto: 8 }); } else { q.setAttribute("opacity", 1); pop(q); } }, 600);
              setTimeout(() => { tv.forEach((x) => x.setAttribute("opacity", 0)); q.setAttribute("opacity", 0); voto = 0; if (fin) { apagado = 0; el.querySelector(".ocho").style.opacity = 0; } }, 3200);
            } else if (!voto) { const g = tv[ri(0, tv.length - 1)]; g.setAttribute("opacity", 1); pop(g); setTimeout(() => g.setAttribute("opacity", 0), 900); }
          }
        });
      },
    };
  }

  // Estados Unidos, 1981: sala de correo con casilleros y sobres que vuelan.
  // "antes" (1981): el contador llega a 261,248 cartas. "despues": aparece el estudio de las mujeres.
  function correo(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("piedra-oscura"), muroB: T("piedra"), k: 3, ventana: [120, 8, 32, 30], cieloA: T("anil"), cieloB: T("vidrio") });
    let casillas = ""; for (let f = 0; f < 4; f++) for (let k = 0; k < 8; k++) { const x = 8 + k * 11, y = 10 + f * 10; casillas += R(x, y, 10, 9, T("madera")) + R(x + 1, y + 1, 8, 7, T("cafe-oscuro")) + (((f * 3 + k) % 3) ? R(x + 2, y + 4, 6, 4, T("papel"), `class="sob" data-i="${f * 8 + k}"`) : ""); }
    const marco = R(6, 8, 92, 2, T("madera-clara")) + R(6, 50, 92, 2, T("madera-clara"));
    let sacos = ""; [[104, 56], [114, 58], [108, 52]].forEach(([x, y]) => (sacos += R(x, y, 12, 10, T("arena")) + R(x + 1, y, 10, 1, T("piedra")) + R(x + 4, y - 2, 4, 2, T("piedra-oscura")) + R(x + 3, y + 4, 6, 2, T("anil-gris"))));
    const sobre = `<g class="vs" opacity="0">${R(0, 0, 6, 4, T("blanco"))}${R(0, 0, 6, 1, T("papel-sombra"))}${R(2, 1, 2, 1, T("papel-sombra"))}</g>`;
    const contador = `<g>${R(122, 42, 32, 9, T("panel"))}${R(122, 42, 32, 1, T("anil-gris"))}<text class="cnt" x="138" y="49" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("comal-claro")}">0</text></g>`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}${R(128, 20, 18, 4, T("crema"))}${R(132, 17, 10, 3, T("crema"))}</g>
      <g class="capa" data-f="0.6">${c.muro}${marco}${casillas}${contador}</g>
      <g class="capa" data-f="1">${c.suelo}${mesaPx(20, 60, 60)}${sacos}<g class="sujeto">${persona(pre + "-p", PAL.cartero)}</g>${sobre}${sobre}${sobre}${sobre}</g>
      <g class="capa" data-f="1.35">${R(-30, -10, 14, 110, T("anil-gris"))}</g>
      ${fin ? `<g class="muj" opacity="0">${R(36, 2, 88, 10, T("panel"))}${R(36, 2, 88, 1, T("anil-gris"))}${txt(80, 9, "MUJERES 2005: 39,876", T("comal-claro"), 3.4, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 80, fin ? "EUA 2005" : "EUA 1981", 40)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 84, 44), vs = [...el.querySelectorAll(".vs")], cnt = el.querySelector(".cnt");
        let n = 0, prox = 500, k = 0, ida = 0;
        const total = 261248;
        if (REDUCIR) { p.paso(0, 16); cnt.textContent = "261,248"; return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          if (n < total) { n = Math.min(total, n + Math.ceil(dt * 18)); cnt.textContent = n.toLocaleString("en-US"); if (n === total) { E.sacudir(0.8); p.reaccion("!"); if (fin) { const m = el.querySelector(".muj"); golpe(m, { escena: E, alto: 8 }); setTimeout(() => (m.style.opacity = 0), 3600); } setTimeout(() => (n = 0), 4000); } }
          prox -= dt;
          if (prox < 0) { prox = 650; ida = 1 - ida; p.ir(ida ? 40 : 84); const s = vs[k++ % vs.length]; volar(s, 70, 56, ri(12, 90), ri(12, 42), 620, 16, () => (s.style.opacity = 0)); }
        });
      },
    };
  }

  // París, 1802: estudio de noche con un mapa de Francia donde caen alfileres.
  const FRANCIA = ["....##....", "...#####..", ".########.", "##########", ".#########", ".#########", "..########", "..#######.", "...######.", "....###..."];
  // "antes": el mapa sin marcas y el sabio que duda. "despues": alfileres repartidos por todo el país y la estimación.
  function francia(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("morado"), muroB: T("tinta"), k: 4, ventana: [8, 8, 30, 34] });
    const luz = conoLuz(pre, 100, 14, 62, 8, 50);
    let mapa = "", celdas = [];
    FRANCIA.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === "#") { const X = 80 + x * 4, Y = 18 + y * 3.4; mapa += R(X, Y, 4, 4, (x + y) % 3 ? T("piedra") : T("arena")); celdas.push([X + 1, Y]); } }));
    const marco = R(76, 15, 48, 42, T("madera")) + R(77, 16, 46, 40, T("papel")) ;
    const alfileres = celdas.filter((_, i) => i % 3 === 0).slice(0, 30).map(([x, y], i) => `<g class="alf" data-i="${i}" opacity="0">${R(x, y - 3, 1, 3, T("gris"))}${R(x - 1, y - 4, 3, 2, T("salsa"))}</g>`).join("");
    const vela = R(132, 52, 3, 10, T("crema")) + R(130, 61, 7, 1, T("oro")) + `<g class="llama">${R(132, 47, 3, 5, T("comal"))}${R(133, 48, 1, 3, T("luz"))}</g>`;
    let libros = ""; [[142, 54, T("salsa")], [146, 52, T("anil")], [150, 55, T("oro")]].forEach(([x, y, f]) => (libros += R(x, y, 4, 62 - y, f) + R(x, y, 4, 1, T("crema-suave"))));
    const svg = `<defs>${c.defs}${luz.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}${R(26, 14, 5, 5, T("luz"))}</g>
      <g class="capa" data-f="0.6">${c.muro}${marco}${mapa}${alfileres}</g>
      <g class="capa" data-f="1">${c.suelo}<g class="sujeto">${persona(pre + "-p", PAL.sabio)}</g>${mesaPx(60, 62, 96)}${vela}${libros}</g>
      ${luz.svg}
      <g class="capa" data-f="1.35">${R(-30, -10, 14, 110, T("morado-claro"))}${R(-16, -10, 2, 110, T("rosa-oscuro"))}</g>
      ${fin ? `<g class="est28" opacity="0">${R(78, 4, 44, 10, T("panel"))}${R(78, 4, 44, 1, T("anil-gris"))}${txt(100, 11, "28.35 M", T("comal-claro"), 4, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 80, "PARIS 1802", 48)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 50, 44), v = vida(el), al = [...el.querySelectorAll(".alf")], llama = el.querySelector(".llama");
        if (REDUCIR) { p.paso(0, 16); if (fin) al.forEach((a) => a.setAttribute("opacity", 1)); return; }
        let prox = 900, k = 0, ida = 0;
        if (!fin) { // antes: ningún alfiler todavía
          E.loop((t, dt) => { p.paso(t, dt); v(t, dt); llama.setAttribute("transform", `translate(0 ${Math.floor(t / 160) % 3 === 0 ? 1 : 0})`); prox -= dt; if (prox < 0) { prox = 2200; ida = 1 - ida; p.ir(ida ? 66 : 46); if (ida) p.reaccion("?"); } });
          return;
        }
        E.loop((t, dt) => {
          p.paso(t, dt); v(t, dt);
          llama.setAttribute("transform", `translate(0 ${Math.floor(t / 160) % 3 === 0 ? 1 : 0})`);
          prox -= dt;
          if (prox < 0) {
            prox = 260;
            if (k < al.length) { const a = al[k++]; a.setAttribute("opacity", 1); pop(a); if (k % 6 === 0) { ida = 1 - ida; p.ir(ida ? 62 : 50); } if (k === al.length) { E.sacudir(1); p.reaccion("!"); golpe(el.querySelector(".est28"), { escena: E, alto: 8 }); prox = 3200; } }
            else { al.forEach((a) => a.setAttribute("opacity", 0)); el.querySelector(".est28").style.opacity = 0; k = 0; prox = 600; }
          }
        });
      },
    };
  }

  Object.assign(FABRICAS, { censo: (m) => censo("t1a" + m[0], m), laboratorio: (m) => laboratorio("t1b" + m[0], m), praga: (m) => praga("t1c" + m[0], m), correo: (m) => correo("t1d" + m[0], m), francia: (m) => francia("t1e" + m[0], m) });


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
