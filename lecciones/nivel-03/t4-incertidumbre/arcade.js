// Capa arcade de «Incertidumbre»: Dublín 1904, Ciudad de México 2006 y los 8 voluntarios del parche.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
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
          ${p.extra || ""}${S}
          ${p.falda ? R(3, 19, 10, 5, p.falda) + R(3, 23, 10, 1, T("sombra"), 'opacity=".35"') : ""}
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
        } else s.textContent = ch === " " ? "\u00a0" : ch;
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
      } else s.textContent = ch === " " ? "\u00a0" : ch;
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


  // ---------- escenas de esta lección: Dublín 1904, México 2006 y los 8 voluntarios ----------
  const llego = (p) => Math.abs(p.st.meta - p.st.x) < 0.6;
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const suave = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const pal = {
    gosset: { saco: T("tinta"), sacoLuz: T("anil-gris"), sacoSom: T("sombra"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), extra: R(6, 8, 4, 1, T("cafe-oscuro")) },
    vocero: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("sombra"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro"), extra: R(5, 5, 3, 1, T("negro")) + R(8, 6, 1, 1, T("negro")) + R(9, 5, 3, 1, T("negro")) },
    efron: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("crema-suave"), extra: R(5, 5, 3, 1, T("negro")) + R(8, 6, 1, 1, T("negro")) + R(9, 5, 3, 1, T("negro")) },
  };

  // 1 · Cervecería de St. James's Gate, Dublín, 1904: Gosset saca muestras de los barriles; cada medición cae en la regla y el promedio de cuatro cae más cerca del centro.
  // "antes": Gosset mide una y otra vez y cada medición cae en otro lugar. "despues": promedia cuatro y aparece el letrero.
  function cerveceria(pre, fin) {
    const c = cielo(pre, T("anil-gris"), T("vidrio"), 8, 46, 100, 152);
    const lad = pat(`${pre}-lad`, T("ladrillo"), T("cafe"), 4);
    const banda = pat(`${pre}-bd`, "", T("anil"), 8);
    let humo = ""; for (let i = 0; i < 5; i++) humo += `<g class="humo" opacity="0">${R(0, 0, 5, 3, T("crema-suave"))}${R(1, -2, 3, 2, T("crema-suave"))}</g>`;
    const fuera = R(100, 34, 52, 12, T("gris")) + R(104, 30, 14, 4, T("gris")) + R(130, 28, 18, 6, T("gris")) + R(121, 14, 6, 32, T("ladrillo")) + R(121, 14, 6, 1, T("rosa-oscuro")) + R(120, 12, 8, 2, T("sombra")) + R(106, 36, 3, 3, T("ventana")) + R(136, 36, 3, 3, T("ventana"));
    let matraces = ""; for (let i = 0; i < 6; i++) { const x = 10 + i * 13; matraces += R(x, 14, 4, 6, T("vidrio"), 'opacity=".75"') + R(x + 1, 11, 2, 3, T("vidrio")) + R(x, 17, 4, 3, [T("comal"), T("cafe"), T("luz")][i % 3]); }
    const repisa = R(6, 20, 82, 2, T("madera")) + R(6, 22, 82, 1, T("cafe-oscuro")) + matraces;
    const cartel = R(30, 27, 40, 16, T("papel")) + R(30, 42, 40, 1, T("papel-sombra")) + txt(50, 33.5, "LEY DEL", T("tinta"), 3.2, 'text-anchor="middle"') + txt(50, 39.5, "ERROR", T("salsa"), 3.2, 'text-anchor="middle"');
    let marcas = ""; for (let i = 0; i <= 16; i++) marcas += R(20 + i * 4, 53, 1, i % 4 ? 1 : 2, T("tinta"));
    const regla = R(19, 47, 66, 8, T("papel")) + R(19, 54, 66, 1, T("papel-sombra")) + R(44, 47, 16, 7, `url(#${pre}-bd)`) + R(52, 46, 1, 9, T("salsa")) + marcas;
    const barril = (x, y) => R(x, y, 14, 16, T("madera")) + R(x + 1, y, 2, 16, T("madera-clara")) + R(x + 11, y, 3, 16, T("cafe")) + R(x, y + 3, 14, 1, T("gris")) + R(x, y + 12, 14, 1, T("gris")) + R(x - 2, y + 8, 2, 2, T("oro"));
    const banco = R(14, 60, 90, 3, T("madera-clara")) + R(14, 63, 90, 3, T("madera")) + R(14, 66, 90, 1, T("cafe-oscuro")) + R(18, 67, 4, 9, T("madera")) + R(96, 67, 4, 9, T("cafe"));
    const matraz = R(88, 51, 7, 9, T("vidrio"), 'opacity=".55"') + R(90, 46, 3, 5, T("vidrio"), 'opacity=".7"') + `<rect class="liq" x="88" y="60" width="7" height="0" fill="${T("comal")}"/>` + R(88, 59, 7, 1, T("vidrio"));
    let duela = ""; for (let i = 0; i < 6; i++) duela += R(0, 76 + i * 3, 160, 1, T("cafe-oscuro"), 'opacity=".5"');
    const svg = `<defs>${c.defs}${lad}${banda}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 110, T("anil-gris"))}${c.rects}${fuera}${humo}</g>
      <g class="capa" data-f="0.6">${R(-20, -10, 120, 86, `url(#${pre}-lad)`)}${R(152, -10, 30, 86, `url(#${pre}-lad)`)}${R(100, -10, 52, 18, `url(#${pre}-lad)`)}${R(100, 46, 52, 30, `url(#${pre}-lad)`)}
        ${R(98, 6, 56, 2, T("madera-clara"))}${R(98, 46, 56, 2, T("madera"))}${R(98, 6, 2, 42, T("madera-clara"))}${R(152, 6, 2, 42, T("madera"))}${R(125, 8, 2, 38, T("madera"))}${R(100, 26, 52, 1, T("madera"))}
        ${repisa}${cartel}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("suelo"))}${duela}
        <g class="sujeto">${persona(pre + "-p", pal.gosset)}</g>
        ${banco}${regla}<g class="marcas"></g>${matraz}${barril(112, 58)}${barril(132, 58)}${barril(122, 42)}
        <g class="nota" opacity="0">${R(30, 36, 44, 8, T("panel"))}${R(30, 36, 44, 1, T("anil-gris"))}${txt(52, 41.5, "PROMEDIO DE 4", T("comal-claro"), 3.2, 'text-anchor="middle"')}</g></g>
      <g class="capa" data-f="1.35">${R(-30, -10, 14, 110, T("cafe-oscuro"))}${R(-16, -10, 3, 110, T("madera"))}</g>
      ${etiqueta(4, 4, "DUBLIN 1904", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 70, 34);
        const liq = el.querySelector(".liq"), capa = el.querySelector(".marcas"), nota = el.querySelector(".nota");
        const humos = [...el.querySelectorAll(".humo")].map((h, i) => ({ h, t: i * 900 }));
        const X = (v) => Math.max(20, Math.min(83, Math.round(52 + v * 16)));
        const marca = (v, color, alto) => { capa.insertAdjacentHTML("beforeend", `<g>${R(X(v), 47 - alto, 1, alto, color)}${R(X(v) - 1, 47 - alto, 3, 1, color)}</g>`); return capa.lastChild; };
        if (REDUCIR) { p.paso(0, 16); [-0.7, 0.35, 0.6, -0.15].forEach((v) => marca(v, T("tinta"), 4)); if (fin) { marca(0.03, T("comal"), 6); nota.setAttribute("opacity", 1); } return; }
        let fase = "espera", t0 = 900; const vals = [];
        E.loop((t, dt) => {
          p.paso(t, dt);
          humos.forEach((o) => { o.t += dt; const k = (o.t % 4500) / 4500; o.h.setAttribute("transform", `translate(${Math.round(122 + k * 12 + Math.sin(k * 6) * 2)} ${Math.round(9 - k * 12)})`); o.h.setAttribute("opacity", (k < 0.1 ? k * 8 : (1 - k) * 0.9).toFixed(2)); });
          t0 -= dt;
          if (fase === "espera" && t0 < 0) { fase = "ir"; p.ir(96); }
          else if (fase === "ir" && llego(p)) { fase = "toma"; t0 = 420; p.reaccion("~"); }
          else if (fase === "toma" && t0 < 0) { fase = "vuelve"; p.ir(70); }
          else if (fase === "vuelve" && llego(p)) { fase = "vierte"; t0 = 520; }
          else if (fase === "vierte") {
            const k = 1 - Math.max(0, t0) / 520, h = Math.round(k * 7);
            liq.setAttribute("height", h); liq.setAttribute("y", 60 - h);
            if (t0 < 0) {
              const v = gauss() * 0.57; vals.push(v);
              const m = marca(v, T("tinta"), 4);
              m.animate([{ transform: "translate(0px,-12px)" }, { transform: "translate(0px,0px)" }, { transform: "translate(0px,-2px)" }, { transform: "translate(0px,0px)" }], { duration: 360, easing: "steps(6,end)" });
              liq.setAttribute("height", 0); liq.setAttribute("y", 60);
              if (vals.length < 4) { fase = "espera"; t0 = 250; }
              else { fase = "promedio"; t0 = 700; }
            }
          } else if (fase === "promedio" && t0 < 0 && !fin) {
            fase = "mira"; t0 = 2600; p.reaccion("?");
          } else if (fase === "promedio" && t0 < 0) {
            fase = "mira"; t0 = 3600;
            const m = marca(vals.reduce((a, b) => a + b, 0) / 4, T("comal"), 6);
            golpe(m, { escena: E, alto: 10 }); nota.setAttribute("opacity", 1); pop(nota); p.reaccion("!");
          } else if (fase === "mira" && t0 < 0) {
            capa.replaceChildren(); vals.length = 0; nota.setAttribute("opacity", 0); fase = "espera"; t0 = 600;
          }
        });
      },
    };
  }

  // 2 · Noche del 2 de julio de 2006: llegan las actas a la urna, los dos intervalos se angostan en la pantalla y se quedan tocándose.
  // "antes": llegan las actas y las barras se angostan hasta tocarse. "despues": aparece el aviso MUY CERRADO.
  function conteo(pre, fin) {
    const c = cielo(pre, T("noche"), T("cielo-bajo"), -10, 56);
    let est = ""; for (let i = 0; i < 9; i++) est += R((i * 41) % 158, 3 + ((i * 17) % 26), 1, 1, T("crema"), `class="est"`);
    let ciudad = ""; [[0, 34, 12, 26], [13, 28, 9, 32], [34, 38, 10, 22], [46, 30, 8, 30], [56, 36, 12, 24], [140, 30, 10, 30], [151, 36, 12, 24]].forEach(([x, y, w, h]) => {
      ciudad += R(x, y, w, h, T("tinta"));
      for (let yy = y + 3; yy < y + h - 3; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 3) ciudad += R(xx, yy, 1, 2, T("ventana"), `class="vent" opacity="${((xx * 7 + yy * 3) % 5) ? 0.15 : 0.9}"`);
    });
    const angel = R(25, 14, 3, 40, T("piedra-oscura")) + R(24, 14, 5, 2, T("piedra")) + R(21, 52, 11, 4, T("piedra-oscura")) + R(24, 8, 5, 6, T("oro")) + R(21, 9, 3, 2, T("oro")) + R(29, 9, 3, 2, T("oro")) + R(26, 6, 1, 2, T("luz"));
    const pantalla = R(66, 3, 92, 46, T("sombra")) + R(68, 5, 88, 42, T("panel")) + R(68, 5, 88, 1, T("anil-gris")) + txt(112, 11, "CONTEO RAPIDO", T("crema"), 3.4, 'text-anchor="middle"') + txt(71, 23, "PAN", T("crema-suave"), 3, "") + txt(71, 35, "PBT", T("crema-suave"), 3, "") + R(84, 40, 66, 1, T("anil-gris")) + [0, 1, 2, 3].map((k) => R(84 + k * 22, 40, 1, 2, T("anil-gris"))).join("") +
      `<rect class="barA" x="90" y="18" width="20" height="5" fill="${T("vidrio")}"/><rect class="barB" x="100" y="30" width="20" height="5" fill="${T("salsa-clara")}"/><rect class="mA" x="100" y="17" width="1" height="7" fill="${T("crema")}"/><rect class="mB" x="110" y="29" width="1" height="7" fill="${T("crema")}"/><rect class="tras" x="110" y="15" width="1" height="22" fill="${T("luz")}" opacity="0"/>` +
      txt(112, 45.5, "CASILLAS 0", T("comal-claro"), 3, 'class="cont" text-anchor="middle"') +
      `<g class="reloj">${R(143, 7, 9, 9, T("crema"))}${R(144, 8, 7, 7, T("blanco"))}<g class="hora">${R(147, 9, 1, 3, T("tinta"))}</g><g class="min">${R(147, 8, 1, 4, T("salsa"))}</g>${R(147, 11, 1, 1, T("tinta"))}</g>` +
      `<g class="aviso" opacity="0">${R(78, 20, 68, 12, T("tinta"))}${R(78, 20, 68, 1, T("comal"))}${R(78, 31, 68, 1, T("comal"))}${txt(112, 28, "MUY CERRADO", T("comal-claro"), 4.4, 'text-anchor="middle"')}</g>`;
    const urna = R(120, 60, 18, 14, T("vidrio"), 'opacity=".55"') + R(120, 60, 18, 1, T("blanco")) + R(126, 59, 6, 1, T("sombra")) + R(120, 73, 18, 1, T("sombra")) + `<g class="pila">${R(122, 70, 14, 3, T("papel"), 'opacity=".9"')}</g>`;
    const podio = R(22, 56, 20, 18, T("madera")) + R(22, 56, 20, 2, T("madera-clara")) + R(28, 62, 8, 6, T("oro")) + R(31, 64, 2, 2, T("tinta")) + R(28, 50, 1, 6, T("gris")) + R(35, 51, 1, 5, T("gris")) + R(27, 49, 3, 2, T("tinta")) + R(34, 50, 3, 2, T("tinta"));
    let actas = ""; for (let i = 0; i < 6; i++) actas += `<g class="acta" opacity="0">${R(0, 0, 5, 4, T("papel"))}${R(1, 1, 3, 1, T("papel-sombra"))}${R(0, 3, 5, 1, T("papel-sombra"))}</g>`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.25">${R(-20, -10, 200, 110, T("noche"))}${c.rects}${est}${ciudad}${angel}</g>
      <g class="capa" data-f="0.6">${pantalla}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("suelo"))}${R(-20, 74, 200, 1, T("pared"))}
        <g class="sujeto">${persona(pre + "-p", pal.vocero)}</g>${podio}${urna}${actas}</g>
      <g class="capa" data-f="1.35">${R(156, 40, 4, 50, T("sombra"))}${R(-4, 60, 8, 30, T("sombra"))}${R(150, 38, 14, 3, T("gris"))}</g>
      ${etiqueta(4, 4, "MEXICO 2 JUL 2006", 72)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 24, 34);
        const q = (s) => el.querySelector(s);
        const barA = q(".barA"), barB = q(".barB"), mA = q(".mA"), mB = q(".mB"), tras = q(".tras"), cont = q(".cont"), aviso = q(".aviso"), hora = q(".hora"), min = q(".min"), pila = q(".pila");
        const actas = [...el.querySelectorAll(".acta")].map((g) => ({ g, vivo: false, k: 0, x0: 0, y0: 0 }));
        const vents = [...el.querySelectorAll(".vent")];
        const X = (v) => 84 + (v - 34.5) * 22;
        const FIN = 7263, ruidoA = gauss(), ruidoB = gauss();
        const pinta = (n) => {
          const f = Math.sqrt(FIN / Math.max(n, 120));
          const ca = 36.1 + ruidoA * 0.12 * (f - 1), cb = 35.32 + ruidoB * 0.12 * (f - 1);
          const ha = Math.min(3, 0.425 * f), hb = Math.min(3, 0.365 * f);
          const a0 = Math.max(84, X(ca - ha)), a1 = Math.min(150, X(ca + ha)), b0 = Math.max(84, X(cb - hb)), b1 = Math.min(150, X(cb + hb));
          barA.setAttribute("x", Math.round(a0)); barA.setAttribute("width", Math.max(1, Math.round(a1 - a0)));
          barB.setAttribute("x", Math.round(b0)); barB.setAttribute("width", Math.max(1, Math.round(b1 - b0)));
          mA.setAttribute("x", Math.round(X(ca))); mB.setAttribute("x", Math.round(X(cb)));
          tras.setAttribute("x", Math.round(Math.min(a0, b1)));
          cont.textContent = "CASILLAS " + Math.round(n).toLocaleString("es-MX");
        };
        let n = 0, fase = "llegan", t0 = 0, lanzar = 0, ang = 0;
        pinta(0);
        if (REDUCIR) { pinta(FIN); if (fin) aviso.setAttribute("opacity", 1); p.paso(0, 16); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          vents.forEach((v, i) => { if ((i * 13 + Math.floor(t / 900)) % 41 === 0) v.setAttribute("opacity", 0.9); });
          ang += dt * (fase === "llegan" ? 0.05 : 0.012);
          min.setAttribute("transform", `rotate(${Math.round(ang / 15) * 15} 147.5 11.5)`); hora.setAttribute("transform", `rotate(${Math.round(ang / 180) * 15 + 300} 147.5 11.5)`);
          if (fase === "llegan") {
            lanzar -= dt;
            if (lanzar < 0 && n < FIN) { const a = actas.find((o) => !o.vivo); if (a) { a.vivo = true; a.k = 0; a.x0 = 166; a.y0 = 46 + Math.random() * 20; a.g.setAttribute("opacity", 1); } lanzar = 240; }
          }
          actas.forEach((a) => {
            if (!a.vivo) return;
            a.k += dt / 620; const k = Math.min(1, a.k);
            const x = lerp(a.x0, 127, k), y = lerp(a.y0, 56, k) - Math.sin(k * Math.PI) * 18;
            a.g.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(k * 4) * 45} 2.5 2)`);
            if (k >= 1) {
              a.vivo = false; a.g.setAttribute("opacity", 0);
              n = Math.min(FIN, n + 7263 / 28 * (0.7 + Math.random() * 0.6)); pinta(n);
              if (pila.animate) pila.animate([{ transform: "translate(0px,1px)" }, { transform: "translate(0px,0px)" }], { duration: 160, easing: "steps(2,end)" });
              if (n >= FIN && fase === "llegan") { fase = "cierra"; t0 = 500; }
            }
          });
          t0 -= dt;
          if (fase === "cierra") { tras.setAttribute("opacity", Math.floor(t / 180) % 2 ? 1 : 0.2); if (t0 < 0) { fase = "aviso"; t0 = 4200; if (fin) golpe(aviso, { escena: E, alto: 10 }); p.reaccion(fin ? "!" : "?"); } }
          else if (fase === "aviso") { tras.setAttribute("opacity", Math.floor(t / 180) % 2 ? 1 : 0.2); if (t0 < 0) { fase = "llegan"; n = 0; pinta(0); aviso.style.opacity = 0; aviso.setAttribute("opacity", 0); tras.setAttribute("opacity", 0); } }
        });
      },
    };
  }

  // 3 · Los 8 voluntarios del parche: las tarjetas salen del sombrero, señalan a un voluntario y REGRESAN al sombrero (con reemplazo). Cada 8 sacadas cae un punto en el pizarrón.
  const PY = [-1200, 2601, -2705, 1982, -1290, 351, -638, -2719], PZ = [8406, 2342, 8187, 8459, 4795, 3516, 4796, 10238];
  // "antes": las tarjetas salen del sombrero, señalan a un voluntario y regresan. "despues": cada 8 sacadas cae un punto en el pizarrón.
  function parche(pre, fin) {
    const c = cielo(pre, T("anil"), T("vidrio"), 6, 38, 6, 98);
    const muro = pat(`${pre}-mu`, T("papel"), T("crema-suave"), 3);
    const vieja = R(14, 22, 30, 16, T("ladrillo")) + R(14, 22, 30, 1, T("rosa-oscuro")) + R(36, 10, 5, 12, T("ladrillo")) + R(35, 9, 7, 1, T("sombra")) + R(17, 27, 4, 4, T("ventana")) + R(25, 27, 4, 4, T("ventana")) + txt(18, 36.5, "VIEJA", T("crema"), 2.8, "");
    const nueva = R(54, 18, 40, 20, T("gris")) + R(54, 18, 40, 1, T("vidrio")) + [0, 1, 2, 3, 4].map((k) => R(57 + k * 7, 22, 5, 5, T("vidrio"))).join("") + `<g class="letrero">${R(62, 30, 24, 6, T("tinta"))}${txt(74, 34.6, "NUEVA", T("comal-claro"), 2.8, 'text-anchor="middle"')}</g>`;
    const pizarron = R(102, 5, 54, 33, T("gris")) + R(104, 7, 50, 29, T("blanco")) + R(108, 33, 42, 1, T("tinta")) + R(121, 11, 1, 22, T("salsa"), 'opacity=".55"') + R(142, 11, 1, 22, T("salsa"), 'opacity=".55"') + R(131, 32, 1, 2, T("tinta")) + txt(106, 12, "θ*", T("tinta"), 3.6, "") + txt(121.5, 16.5, "-0.2", T("salsa"), 2.4, 'text-anchor="middle"') + txt(142.5, 16.5, "+0.2", T("salsa"), 2.4, 'text-anchor="middle"');
    const ropas = [T("salsa"), T("anil"), T("comal"), T("morado-claro"), T("vidrio"), T("rosa"), T("madera-clara"), T("anil-gris")];
    const pelos = [T("negro"), T("cafe-oscuro"), T("comal"), T("crema-suave")];
    const vol = (i) => `<g class="vol" data-i="${i}"><g>${R(1, 1, 4, 4, T("piel"))}${R(1, 0, 4, 1, pelos[i % 4])}${R(1, 1, 1, 2, pelos[i % 4])}${R(2, 3, 1, 1, T("negro"))}${R(4, 3, 1, 1, T("negro"))}${R(0, 5, 6, 5, ropas[i])}${R(5, 6, 1, 2, T("comal"))}${R(1, 10, 2, 4, T("traje"))}${R(4, 10, 1, 4, T("traje"))}</g>${R(0, 14, 6, 1, T("sombra"), 'opacity=".45"')}<g class="cuenta" opacity="0">${R(1, -7, 5, 5, T("crema"))}<text class="ct" x="3.5" y="-3.4" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("tinta")}">1</text></g></g>`;
    let vols = ""; for (let i = 0; i < 8; i++) vols += vol(i);
    const sombrero = R(111, 62, 14, 2, T("madera")) + R(112, 64, 2, 10, T("madera")) + R(122, 64, 2, 10, T("cafe")) + R(113, 51, 10, 10, T("tinta")) + R(113, 51, 10, 1, T("gris")) + R(113, 57, 10, 2, T("salsa")) + R(110, 60, 16, 2, T("tinta"));
    const carta = `<g class="carta" opacity="0">${R(0, 0, 6, 8, T("papel"))}${R(0, 7, 6, 1, T("papel-sombra"))}<text class="cn" x="3" y="6" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("salsa")}">1</text></g>`;
    const svg = `<defs>${c.defs}${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 110, T("vidrio"))}${c.rects}${R(6, 36, 92, 4, T("piedra-oscura"))}${vieja}${nueva}</g>
      <g class="capa" data-f="0.6">${R(-20, -10, 26, 84, `url(#${pre}-mu)`)}${R(98, -10, 82, 84, `url(#${pre}-mu)`)}${R(6, -10, 92, 16, `url(#${pre}-mu)`)}${R(6, 40, 92, 34, `url(#${pre}-mu)`)}
        ${R(4, 4, 96, 2, T("madera-clara"))}${R(4, 38, 96, 2, T("madera"))}${R(4, 4, 2, 36, T("madera-clara"))}${R(98, 4, 2, 36, T("madera"))}${R(51, 6, 2, 32, T("madera"))}
        ${pizarron}<g class="puntos"></g></g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("piedra-oscura"))}${R(-20, 74, 200, 1, T("piedra"))}${vols}${sombrero}
        <g class="sujeto">${persona(pre + "-p", pal.efron)}</g>${carta}</g>
      <g class="capa" data-f="1.35">${R(-30, -10, 12, 110, T("gris"))}${R(-18, -10, 2, 110, T("anil-gris"))}</g>
      ${etiqueta(4, 78, "8 VOLUNTARIOS", 58)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 130, 46);
        const vols = [...el.querySelectorAll(".vol")], carta = el.querySelector(".carta"), cn = el.querySelector(".cn"), puntos = el.querySelector(".puntos"), letrero = el.querySelector(".letrero");
        const VX = (i) => 6 + i * 12, VY = 52;
        const poner = (i, dy) => vols[i].setAttribute("transform", `translate(${VX(i)} ${VY + dy}) scale(1.5)`);
        vols.forEach((_, i) => poner(i, 0));
        const alturas = {};
        const punto = (th) => {
          const x = Math.round(108 + (Math.max(-0.45, Math.min(0.35, th)) + 0.45) * 52.5), col = x >> 1;
          alturas[col] = (alturas[col] || 0) + 1;
          if (alturas[col] > 10) { puntos.replaceChildren(); for (const k in alturas) delete alturas[k]; alturas[col] = 1; }
          puntos.insertAdjacentHTML("beforeend", R(col * 2, 33 - alturas[col] * 2, 2, 2, Math.abs(th) > 0.2 ? T("salsa") : T("anil")));
          return puntos.lastChild;
        };
        if (REDUCIR) { p.paso(0, 16); if (fin) for (let r = 0; r < 40; r++) { const idx = Array.from({ length: 8 }, () => ri(0, 7)); punto(idx.reduce((a, i) => a + PY[i], 0) / idx.reduce((a, i) => a + PZ[i], 0)); } return; }
        let fase = "pausa", t0 = 800, k = 0, elegido = 0, sacadas = [], hop = -1, hopT = 0;
        const veces = new Array(8).fill(0);
        const H = [118, 50];
        E.loop((t, dt) => {
          p.paso(t, dt);
          letrero.setAttribute("opacity", Math.floor(t / 500) % 3 ? 1 : 0.4);
          if (hop >= 0) { hopT -= dt; poner(hop, hopT > 0 ? -Math.round(Math.sin((1 - hopT / 260) * Math.PI) * 4) : 0); if (hopT <= 0) hop = -1; }
          t0 -= dt;
          if (fase === "pausa" && t0 < 0) { fase = "sale"; k = 0; elegido = ri(0, 7); cn.textContent = elegido + 1; carta.setAttribute("opacity", 1); }
          else if (fase === "sale") {
            k += dt / 260; const kk = Math.min(1, k);
            carta.setAttribute("transform", `translate(${H[0] - 3} ${Math.round(lerp(H[1], 38, suave(kk)))})`);
            if (kk >= 1) { fase = "vuela"; k = 0; }
          } else if (fase === "vuela") {
            k += dt / 380; const kk = Math.min(1, k);
            carta.setAttribute("transform", `translate(${Math.round(lerp(H[0] - 3, VX(elegido), suave(kk)))} ${Math.round(lerp(38, 34, kk) - Math.sin(kk * Math.PI) * 8)})`);
            if (kk >= 1) {
              veces[elegido]++; sacadas.push(elegido); hop = elegido; hopT = 260;
              const cu = vols[elegido].querySelector(".cuenta"); cu.setAttribute("opacity", 1); cu.querySelector(".ct").textContent = veces[elegido]; if (veces[elegido] > 1) pop(cu);
              fase = "regresa"; k = 0;
            }
          } else if (fase === "regresa") {
            k += dt / 380; const kk = Math.min(1, k);
            carta.setAttribute("transform", `translate(${Math.round(lerp(VX(elegido), H[0] - 3, suave(kk)))} ${Math.round(lerp(34, H[1], kk) - Math.sin(kk * Math.PI) * 10)})`);
            if (kk >= 1) {
              carta.setAttribute("opacity", 0);
              if (sacadas.length < 8) { fase = "pausa"; t0 = 120; }
              else {
                const th = sacadas.reduce((a, i) => a + PY[i], 0) / sacadas.reduce((a, i) => a + PZ[i], 0);
                if (fin) { const d = punto(th); pop(d); if (Math.abs(th) > 0.2) { p.reaccion("!"); E.sacudir(0.6); } } else p.reaccion("?");
                fase = "pausa"; t0 = 1400; sacadas = []; veces.fill(0);
                setTimeout(() => vols.forEach((v) => v.querySelector(".cuenta").setAttribute("opacity", 0)), 1100);
              }
            }
          }
        });
      },
    };
  }

  const FABRICAS = { cerveceria: (m) => cerveceria("t4a" + m[0], m === "despues"), conteo: (m) => conteo("t4b" + m[0], m === "despues"), parche: (m) => parche("t4c" + m[0], m === "despues") };

  function montar(div) {
    const esc = FABRICAS[div.dataset.escena](div.dataset.modo === "despues" ? "despues" : "antes");
    div.innerHTML = `<svg viewBox="0 0 160 90" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${div.dataset.alt}"><g class="mundo">${esc.svg}</g></svg>`;
    const svg = div.firstChild, mundo = svg.querySelector(".mundo"), capas = [...svg.querySelectorAll(".capa")];
    let loopFn = null, raf = 0, ult = 0, activo = false, choque = 0;
    const E = {
      loop: (fn) => (loopFn = fn),
      activo: () => activo,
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
