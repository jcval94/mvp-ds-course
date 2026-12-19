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

  // ===== Tema 2 · Tipos de variables =====
  const PAL2 = {
    piloto: { saco: T("arena"), sacoLuz: T("piedra"), sacoSom: T("piedra-oscura"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("cafe-oscuro") },
    monje: { saco: T("tinta"), sacoLuz: T("traje"), sacoSom: T("sombra"), pant: T("tinta"), pantSom: T("sombra"), pelo: T("crema-suave") },
  };
  // Ohio, 1950: hangar con un avión, una regla para medir y pilotos que pasan uno por uno.
  // "antes": Daniels mide pilotos. "despues": aparece el letrero «promedio en las 10: 0».
  function hangar(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("anil"), T("vidrio"), -10, 40);
    const lam = pat(`${pre}-lam`, T("gris"), T("anil-gris"), 6);
    const avion = `<g>${R(78, 28, 70, 8, T("piedra"))}${R(78, 28, 70, 1, T("crema"))}${R(144, 20, 6, 10, T("piedra-oscura"))}${R(98, 34, 30, 3, T("piedra-oscura"))}${R(74, 30, 6, 4, T("gris"))}${R(86, 29, 8, 3, T("vidrio"))}${R(86, 29, 8, 1, T("blanco"))}${R(96, 37, 2, 6, T("negro"))}${R(126, 37, 2, 6, T("negro"))}</g>`;
    let regla = R(30, 14, 4, 46, T("crema")) + R(30, 14, 1, 46, T("blanco")); for (let i = 0; i < 12; i++) regla += R(31, 16 + i * 4, i % 2 ? 2 : 3, 1, T("tinta"));
    const barra = `<g class="barra">${R(26, 0, 12, 2, T("salsa"))}</g>`;
    let fila = ""; for (let i = 0; i < 4; i++) fila += `<g class="esp" transform="translate(${-30 - i * 18} 32)">${persona(pre + "-e" + i, PAL2.piloto)}</g>`;
    const svg = `<defs>${c.defs}${lam}</defs>
      <g class="capa" data-f="0.25">${c.rects}${R(130, 6, 8, 8, T("luz"))}${R(129, 7, 10, 6, T("luz"))}</g>
      <g class="capa" data-f="0.5">${R(-20, -10, 30, 76, `url(#${pre}-lam)`)}${R(-20, -10, 200, 12, `url(#${pre}-lam)`)}${R(150, -10, 30, 76, `url(#${pre}-lam)`)}${R(10, 2, 140, 2, T("gris"))}${avion}</g>
      <g class="capa" data-f="1">${R(-20, 60, 200, 40, T("piedra-oscura"))}${R(-20, 60, 200, 1, T("piedra"))}${[0, 1, 2, 3, 4].map((i) => R(-10 + i * 40, 76, 20, 2, T("comal"), 'opacity=".7"')).join("")}${regla}${barra}${fila}<g class="sujeto">${persona(pre + "-p", PAL.cientifico)}</g>${R(56, 44, 6, 8, T("papel"))}</g>
      ${fin ? `<g class="cero" opacity="0">${R(60, 6, 92, 11, T("panel"))}${R(60, 6, 92, 1, T("anil-gris"))}${R(60, 16, 92, 1, T("sombra"))}${txt(106, 13.5, "PROMEDIO EN LAS 10: 0", T("comal-claro"), 3.4, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 4, fin ? "OHIO 1952" : "OHIO 1950", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 48, 32);
        const esp = [0, 1, 2, 3].map((i) => animarPersona(el, pre + "-e" + i, -30 - i * 18, 32));
        const barra = el.querySelector(".barra");
        if (REDUCIR) { p.paso(0, 16); esp.forEach((e) => e.paso(0, 16)); barra.setAttribute("transform", "translate(0 31)"); return; }
        let prox = 600, turno = 0;
        const ciclo = () => { esp.forEach((e, i) => { const pos = (i - turno % 4 + 4) % 4; e.ir(pos === 0 ? 24 : -14 - pos * 16); }); };
        E.loop((t, dt) => {
          p.paso(t, dt); esp.forEach((e) => e.paso(t, dt));
          prox -= dt;
          if (prox < 0) {
            prox = 2200; turno++; ciclo();
            const alto = 29 + ((turno * 7) % 6);
            setTimeout(() => { barra.setAttribute("transform", `translate(0 ${alto})`); pop(barra); p.reaccion(turno % 3 ? "!" : "?"); }, 1300);
            if (fin && turno % 3 === 0) { const c = el.querySelector(".cero"); setTimeout(() => golpe(c, { escena: E, alto: 8 }), 1500); setTimeout(() => (c.style.opacity = 0), 3800); }
            setTimeout(() => { esp.forEach((e, i) => { if ((i - turno % 4 + 4) % 4 === 0) e.ir(200); }); }, 1900);
          }
          esp.forEach((e) => { if (e.st.x > 170) { e.st.x = -60; e.st.meta = -60; } });
        });
      },
    };
  }

  // Brno, 1860: huerto del monasterio, matas de chícharo y dos canastas.
  // "antes": Mendel camina entre las matas con las canastas vacías. "despues": cosecha, unos tres amarillos por cada verde.
  function jardin(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("anil"), T("vidrio"), -10, 44);
    const muro = pat(`${pre}-mu`, T("piedra"), T("piedra-oscura"), 4);
    let matas = ""; for (let i = 0; i < 7; i++) { const x = 52 + i * 14; matas += R(x, 34, 2, 30, T("piedra-oscura")) + R(x - 3, 38, 8, 5, T("anil-gris")) + R(x - 4, 46, 10, 6, T("anil-gris")) + R(x - 2, 54, 7, 5, T("anil-gris")) + R(x + 2, 42, 2, 2, T("comal-claro")) + R(x - 2, 50, 2, 2, (i % 3 ? T("comal-claro") : T("anil"))); }
    const canasta = (x, col) => R(x, 64, 16, 8, T("madera")) + R(x, 64, 16, 1, T("madera-clara")) + R(x + 2, 66, 12, 1, T("cafe")) + (fin ? R(x + 3, 62, 10, 2, col) : "");
    const torre = R(4, 4, 22, 40, `url(#${pre}-mu)`) + R(10, 0, 10, 6, T("rosa-oscuro")) + R(12, 12, 6, 8, T("tinta")) + R(14, -4, 2, 4, T("oro"));
    let ch = ""; for (let i = 0; i < 6; i++) ch += `<g class="ch" opacity="0">${R(0, 0, 3, 3, i % 4 ? T("comal-claro") : T("anil"))}${R(0, 0, 1, 1, T("blanco"))}</g>`;
    const svg = `<defs>${c.defs}${muro}</defs>
      <g class="capa" data-f="0.25">${c.rects}${R(130, 6, 8, 8, T("luz"))}${R(128, 8, 12, 4, T("luz"))}</g>
      <g class="capa" data-f="0.5">${torre}${R(-20, 38, 200, 26, `url(#${pre}-mu)`)}${R(-20, 38, 200, 2, T("crema-suave"))}</g>
      <g class="capa" data-f="1">${R(-20, 62, 200, 34, T("cafe"))}${R(-20, 62, 200, 2, T("madera-clara"))}${matas}<g class="sujeto">${persona(pre + "-p", PAL2.monje)}</g>${canasta(14, T("comal-claro"))}${canasta(32, T("anil"))}${ch}</g>
      <g class="capa" data-f="1.35">${R(150, 50, 20, 46, T("anil-gris"))}${R(146, 56, 8, 6, T("anil"))}</g>
      ${etiqueta(4, 4, "BRNO 1860", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 60, 36), chs = [...el.querySelectorAll(".ch")];
        if (REDUCIR) { p.paso(0, 16); return; }
        if (!fin) { let prox = 1200, ida = 0; E.loop((t, dt) => { p.paso(t, dt); prox -= dt; if (prox < 0) { prox = 1500; ida = (ida + 1) % 6; p.ir(52 + ida * 14); if (ida === 3) p.reaccion("?"); } }); return; }
        let prox = 900, k = 0, ida = 0, cuenta = 0;
        E.loop((t, dt) => {
          p.paso(t, dt);
          prox -= dt;
          if (prox < 0) {
            prox = 700; ida = (ida + 1) % 6; p.ir(52 + ida * 14);
            const verde = Math.random() < 0.25, g = chs[k++ % chs.length];
            g.innerHTML = R(0, 0, 3, 3, verde ? T("anil") : T("comal-claro")) + R(0, 0, 1, 1, T("blanco"));
            volar(g, p.st.x + 6, 46, verde ? 38 : 20, 60, 560, 12, () => { g.style.opacity = 0; if (++cuenta % 8 === 0) { E.sacudir(0.5); p.reaccion("!"); } });
          }
        });
      },
    };
  }

  // Inglaterra, 2020: salón de exámenes vacío; en el pizarrón, la lista en orden y las letras que bajan.
  // "antes": la lista con las letras del profesor. "despues": el 13 de agosto, varias letras bajan.
  function examenes(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("anil-gris"), muroB: T("gris"), k: 4, ventana: [8, 8, 30, 30], cieloA: T("anil"), cieloB: T("vidrio") });
    const luz = conoLuz(pre, 92, 10, 62, 10, 52);
    const FILAS = [["1", "A*", "A"], ["2", "A", "A"], ["3", "A", "B"], ["4", "B", "B"], ["5", "C", "D"]];
    let lista = "";
    FILAS.forEach(([n, a, b], i) => {
      const y = 18 + i * 6;
      lista += txt(64, y, n, T("crema-suave"), 4) + R(71, y - 3, 30, 1, T("gris"), 'opacity=".7"') + R(71, y - 1, 22, 1, T("gris"), 'opacity=".4"');
      lista += txt(108, y, a, T("comal-claro"), 4, `class="nota" data-a="${a}" data-b="${b}"`);
    });
    const pizarra = R(58, 8, 68, 38, T("madera")) + R(60, 10, 64, 34, T("tinta")) + R(60, 10, 64, 1, T("anil-gris")) + R(58, 46, 68, 2, T("madera-clara")) + lista;
    let pupitres = "";
    [[18, 64], [50, 64], [114, 64], [146, 64]].forEach(([x, y]) => (pupitres += R(x, y, 18, 3, T("madera-clara")) + R(x, y + 3, 18, 1, T("cafe-oscuro")) + R(x + 2, y + 4, 2, 8, T("gris")) + R(x + 14, y + 4, 2, 8, T("gris")) + R(x + 4, y - 5, 10, 5, T("anil-gris")) + R(x + 4, y - 5, 10, 1, T("vidrio"))));
    const sobre = `<g class="sobre">${R(0, 0, 9, 6, T("papel"))}${R(0, 0, 9, 1, T("papel-sombra"))}${R(1, 1, 3, 1, T("papel-sombra"))}${R(4, 2, 2, 2, T("salsa"))}</g>`;
    const alumna = { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") };
    const svg = `<defs>${c.defs}${luz.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}${R(14, 14, 6, 6, T("luz"))}</g>
      <g class="capa" data-f="0.6">${c.muro}${pizarra}</g>
      <g class="capa" data-f="1">${c.suelo}<g class="sujeto">${persona(pre + "-p", alumna)}</g>${sobre}</g>
      ${lampara(92, 6)}${luz.svg}
      <g class="capa" data-f="1.35">${pupitres}</g>
      ${etiqueta(4, 4, "INGLATERRA 2020", 72)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 30, 44), v = vida(el), notas = [...el.querySelectorAll(".nota")], sob = el.querySelector(".sobre");
        const ponerSobre = () => sob.setAttribute("transform", `translate(${Math.round(p.st.x) + 12} 60)`);
        if (REDUCIR) { p.paso(0, 16); ponerSobre(); return; }
        let prox = 1800, fase = 0;
        if (!fin) { E.loop((t, dt) => { p.paso(t, dt); v(t, dt); ponerSobre(); prox -= dt; if (prox < 0) { prox = 2400; fase = 1 - fase; p.ir(fase ? 40 : 22); if (fase) p.reaccion("?"); } }); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); v(t, dt); ponerSobre();
          prox -= dt;
          if (prox < 0) {
            fase = (fase + 1) % 2;
            if (fase) {
              prox = 3200; p.ir(40);
              notas.forEach((n, i) => setTimeout(() => {
                if (n.dataset.a !== n.dataset.b) { n.textContent = n.dataset.b; n.setAttribute("fill", T("salsa-clara")); pop(n); }
                if (i === notas.length - 1) { E.sacudir(0.7); p.reaccion("!"); }
              }, 300 + i * 260));
            } else {
              prox = 2600; p.ir(22);
              notas.forEach((n) => { n.textContent = n.dataset.a; n.setAttribute("fill", T("comal-claro")); });
            }
          }
        });
      },
    };
  }


  // Nueva York, 1 de enero de 2000: videoclub, fuegos artificiales y una pantalla con la multa.
  // "antes": Año Nuevo y la pantalla en $0. "despues": la multa sube hasta 91,250 dólares.
  function videoclub(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("morado"), muroB: T("morado-claro"), k: 3, ventana: [112, 8, 40, 32] });
    let estantes = ""; for (let f = 0; f < 3; f++) { estantes += R(6, 14 + f * 14, 60, 2, T("madera-clara")); for (let k = 0; k < 11; k++) estantes += R(8 + k * 5, 5 + f * 14 + 3, 4, 7, [T("salsa"), T("anil"), T("comal"), T("rosa"), T("vidrio")][(k + f) % 5]) + R(8 + k * 5, 5 + f * 14 + 3, 4, 1, T("crema")); }
    const mostrador = R(70, 48, 76, 4, T("madera-clara")) + R(70, 52, 76, 22, T("madera")) + R(70, 52, 76, 1, T("cafe-oscuro"));
    const monitor = R(100, 30, 30, 18, T("gris")) + R(102, 32, 26, 13, T("tinta")) + R(112, 48, 6, 2, T("gris")) + `<text class="multa" x="115" y="41" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("comal-claro")}">$0</text>`;
    let fuegos = ""; for (let i = 0; i < 10; i++) fuegos += R(0, 0, 1, 1, [T("luz"), T("salsa-clara"), T("vidrio")][i % 3], 'class="fg" opacity="0"');
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}${fuegos}</g>
      <g class="capa" data-f="0.6">${c.muro}${estantes}${R(118, 42, 28, 2, T("comal"))}</g>
      <g class="capa" data-f="1">${c.suelo}<g class="sujeto">${persona(pre + "-p", PAL.tecnica)}</g>${mostrador}${monitor}${R(78, 44, 8, 4, T("negro"))}${R(79, 45, 6, 1, T("gris"))}</g>
      <g class="capa" data-f="1.35">${R(-30, -10, 14, 110, T("rosa-oscuro"))}</g>
      ${etiqueta(4, 4, "NUEVA YORK 2000", 72)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 84, 30), v = vida(el), m = el.querySelector(".multa");
        const fg = [...el.querySelectorAll(".fg")].map((n) => ({ n, x: 0, y: 0, vx: 0, vy: 0, vida: 0 }));
        if (REDUCIR) { p.paso(0, 16); m.textContent = fin ? "$91,250" : "$0"; return; }
        let prox = 800, sube = 0, ciclo = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); v(t, dt);
          fg.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 0.00005 * dt; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); o.n.setAttribute("opacity", o.vida > 150 ? 1 : 0); } });
          prox -= dt;
          if (prox < 0) {
            prox = 1400; ciclo++;
            const cx0 = ri(118, 146), cy0 = ri(12, 26); fg.forEach((o, i) => { const a = (i / fg.length) * Math.PI * 2; o.x = cx0; o.y = cy0; o.vx = Math.cos(a) * 0.012; o.vy = Math.sin(a) * 0.012; o.vida = 700; });
            if (ciclo % 3 === 0) { if (fin) { sube = 1; p.ir(92); } else { p.ir(ciclo % 2 ? 92 : 84); p.reaccion("?"); } }
          }
          if (sube) { const actual = +m.textContent.replace(/\D/g, "") || 0; const n = Math.min(91250, actual + Math.ceil(dt * 60)); m.textContent = "$" + n.toLocaleString("en-US"); if (n === 91250) { sube = 0; E.sacudir(1.2); p.reaccion("!"); setTimeout(() => { m.textContent = "$0"; p.ir(84); }, 2600); } }
        });
      },
    };
  }

  // Nueva York, 1788: imprenta con periódicos firmados «Publius».
  // "antes": sale la firma «Publius». "despues": tras la firma aparece «Madison 12».
  function imprenta(pre, modo) {
    const fin = modo === "despues";
    const c = cuarto(pre, { muroA: T("ladrillo"), muroB: T("cafe"), k: 4, ventana: [116, 8, 34, 30] });
    const luz = conoLuz(pre, 60, 12, 62, 8, 44);
    const prensa = `${R(40, 24, 4, 38, T("cafe-oscuro"))}${R(76, 24, 4, 38, T("cafe-oscuro"))}${R(38, 20, 44, 5, T("madera"))}${R(38, 20, 44, 1, T("madera-clara"))}${R(58, 25, 4, 10, T("gris"))}<g class="placa">${R(46, 35, 28, 4, T("gris"))}${R(46, 35, 28, 1, T("anil-gris"))}</g>${R(44, 50, 32, 4, T("madera"))}${R(48, 48, 24, 2, T("papel"))}`;
    let pila = ""; for (let i = 0; i < 7; i++) pila += R(96 + (i % 2), 58 - i * 1.5, 22, 2, i % 2 ? T("papel") : T("papel-sombra"));
    const hoja = `<g class="hoja" opacity="0">${R(0, 0, 14, 10, T("papel"))}${R(2, 2, 10, 1, T("tinta"))}${R(2, 4, 8, 1, T("papel-sombra"))}${R(2, 6, 9, 1, T("papel-sombra"))}</g>`;
    const firma = `<g class="firma" opacity="0">${R(94, 40, 28, 9, T("panel"))}${txt(108, 46.5, "PUBLIUS", T("comal-claro"), 3.4, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${c.defs}${luz.defs}</defs>
      <g class="capa" data-f="0.3">${c.fondo}</g>
      <g class="capa" data-f="0.6">${c.muro}${R(6, 20, 26, 30, T("papel"))}${R(8, 23, 22, 2, T("tinta"))}${R(8, 27, 18, 1, T("papel-sombra"))}${R(8, 30, 20, 1, T("papel-sombra"))}${R(8, 33, 16, 1, T("papel-sombra"))}${R(8, 36, 20, 1, T("papel-sombra"))}</g>
      <g class="capa" data-f="1">${c.suelo}${prensa}<g class="sujeto">${persona(pre + "-p", PAL.oficinista)}</g>${mesaPx(90, 60, 40)}${pila}${hoja}${firma}</g>
      ${luz.svg}
      ${fin ? `<g class="mad" opacity="0">${R(86, 26, 44, 10, T("panel"))}${R(86, 26, 44, 1, T("anil-gris"))}${txt(108, 33, "MADISON 12", T("comal-claro"), 3.6, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 4, fin ? "EUA 1964" : "NUEVA YORK 1788", 72)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 22, 44), v = vida(el), placa = el.querySelector(".placa"), hoja = el.querySelector(".hoja"), firma = el.querySelector(".firma");
        if (REDUCIR) { p.paso(0, 16); firma.setAttribute("opacity", 1); return; }
        let prox = 1000, k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); v(t, dt);
          prox -= dt;
          if (prox < 0) {
            prox = 1900; k++;
            if (placa.animate) placa.animate([{ transform: "translate(0,0)" }, { transform: "translate(0px,10px)" }, { transform: "translate(0,0)" }], { duration: 500, easing: "steps(5,end)" });
            setTimeout(() => { E.sacudir(0.5); volar(hoja, 52, 44, 100, 50, 650, 18, () => { hoja.style.opacity = 0; if (k % 3 === 0) { golpe(firma, { escena: E, alto: 10 }); p.reaccion(fin ? "!" : "?"); if (fin) { const md = el.querySelector(".mad"); setTimeout(() => golpe(md, { escena: E, alto: 8 }), 700); setTimeout(() => (md.style.opacity = 0), 2400); } setTimeout(() => (firma.style.opacity = 0), 1800); } }); }, 260);
            p.ir(k % 2 ? 30 : 22);
          }
        });
      },
    };
  }

  Object.assign(FABRICAS, { hangar: (m) => hangar("t2a" + m[0], m), jardin: (m) => jardin("t2b" + m[0], m), examenes: (m) => examenes("t2c" + m[0], m), videoclub: (m) => videoclub("t2d" + m[0], m), imprenta: (m) => imprenta("t2e" + m[0], m) });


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
