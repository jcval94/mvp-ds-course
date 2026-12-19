// Capa arcade de «Variables aleatorias»: Londres 1944, reclutas 1846, Washington 2011, Texas 1972.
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

  // ---------- escenas de Variables aleatorias ----------
  const pal = {
    civil: { saco: T("cafe"), sacoLuz: T("madera-clara"), sacoSom: T("cafe-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), sombrero: T("traje"), sombreroLuz: T("gris") },
    recluta: { saco: T("piedra"), sacoLuz: T("papel"), sacoSom: T("piedra-oscura"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("cafe-oscuro") },
    recluta2: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    oficial: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("salsa"), pantSom: T("rosa-oscuro"), pelo: T("crema-suave"), sombrero: T("tinta"), sombreroLuz: T("salsa") },
    traje: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    traje2: { saco: T("gris"), sacoLuz: T("anil-gris"), sacoSom: T("traje"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
    comisionado: { saco: T("madera-clara"), sacoLuz: T("arena"), sacoSom: T("madera"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("crema-suave"), sombrero: T("arena"), sombreroLuz: T("crema") },
  };

  // 1 · Londres, 1944: la bomba volante corta el motor, cae, y el cuadro de calle suma un impacto.
  // "antes": caen bombas sobre la calle en cuadros. "despues": aparece el letrero con lo que contó Clarke contra el azar.
  function londres(pre, fin) {
    const c = cielo(pre, T("sombra"), T("cielo-bajo"), -10, 62);
    const haz = pat(`${pre}-hz`, "", T("luz"), 2), humo = pat(`${pre}-hu`, "", T("crema-suave"), 7);
    let est = ""; for (let i = 0; i < 9; i++) est += R((i * 41) % 170 - 5, 3 + ((i * 17) % 26), 1, 1, T("crema"), `class="est"`);
    const lejos = [[-10, 50, 14, 14], [6, 46, 10, 18], [18, 52, 16, 12], [100, 48, 12, 16], [114, 44, 8, 20], [124, 50, 18, 14], [144, 47, 10, 17], [156, 52, 14, 12]].map(([x, y, w, h]) => R(x, y, w, h, T("morado"))).join("");
    // cúpula lejana y su linterna
    const cupula = R(52, 44, 26, 20, T("morado")) + R(56, 38, 18, 6, T("morado")) + R(59, 34, 12, 4, T("morado")) + R(62, 31, 6, 3, T("morado")) + R(64, 26, 2, 5, T("morado"));
    let ventanas = ""; for (let i = 0; i < 14; i++) { const x = 2 + ((i * 29) % 150), y = 58 + ((i * 7) % 8); ventanas += R(x, y, 2, 2, T("ventana"), `class="vn" opacity="${i % 3 ? 0.9 : 0.25}"`); }
    const cerca = R(-20, 56, 34, 20, T("tinta")) + R(14, 60, 22, 16, T("tinta")) + R(120, 58, 26, 18, T("tinta")) + R(146, 54, 40, 22, T("tinta")) + ventanas;
    // calle dividida en cuadros: cada columna es «un cuadro» de Clarke
    let cuadros = ""; for (let i = 0; i <= 8; i++) cuadros += R(i * 20 - 1, 76, 1, 14, T("vacio"), 'opacity=".8"');
    const v1 = `<g class="v1"><g>${R(0, 2, 13, 3, T("gris"))}${R(0, 2, 13, 1, T("anil-gris"))}${R(-1, 3, 2, 1, T("gris"))}${R(5, 0, 3, 7, T("traje"))}${R(10, 0, 2, 2, T("traje"))}${R(8, -1, 7, 2, T("gris"))}</g><g class="flama">${R(15, -1, 3, 2, T("comal"))}${R(18, -1, 2, 2, T("comal-claro"))}${R(20, -1, 1, 1, T("luz"))}</g></g>`;
    let craters = ""; for (let i = 0; i < 24; i++) craters += R(0, 0, 3, 2, T("salsa"), `class="cr" opacity="0"`);
    let nube = ""; for (let i = 0; i < 6; i++) nube += R(0, 0, 4, 4, `url(#${pre}-hu)`, `class="pf" opacity="0"`);
    const svg = `<defs>${c.defs}${haz}${humo}</defs>
      <g class="capa" data-f="0.2">${c.rects}${est}</g>
      <g class="rayo" transform="rotate(-20 30 76)">${`<polygon points="28,76 32,76 50,-10 10,-10" fill="url(#${pre}-hz)"/>`}</g>
      <g class="rayo" transform="rotate(18 132 76)">${`<polygon points="130,76 134,76 152,-10 112,-10" fill="url(#${pre}-hz)"/>`}</g>
      <g class="capa" data-f="0.45">${lejos}${cupula}</g>
      ${v1}
      <g class="capa" data-f="0.8">${cerca}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 16, T("suelo"))}${R(-20, 74, 200, 1, T("pared"))}${cuadros}${craters}${nube}
        ${R(30, 54, 2, 20, T("gris"))}${R(28, 52, 6, 3, T("gris"))}<g class="farol">${R(29, 55, 4, 2, T("luz"))}</g>
        <g class="sujeto">${persona(pre + "-p", pal.civil)}</g></g>
      ${fin ? `<g class="letrero" opacity="0">${R(62, 4, 94, 11, T("panel"))}${R(62, 4, 94, 1, T("anil-gris"))}${R(62, 14, 94, 1, T("sombra"))}${txt(109, 11.6, "REAL 229 · AZAR 227", T("comal-claro"), 3.6, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 4, "LONDRES 1944", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 36, 46);
        const v1 = el.querySelector(".v1"), flama = el.querySelector(".flama"), rayos = [...el.querySelectorAll(".rayo")];
        const crs = [...el.querySelectorAll(".cr")], pfs = [...el.querySelectorAll(".pf")].map((n) => ({ n, x: 0, y: 0, vy: 0, vida: 0 }));
        const est = [...el.querySelectorAll(".est")], letrero = el.querySelector(".letrero");
        const cuenta = [0, 0, 0, 0, 0, 0, 0, 0]; let usados = 0, visto = false;
        const b = { fase: "espera", t: 1200, x: 175, y: 18, corte: 80, vx: 0, vy: 0 };
        v1.setAttribute("transform", "translate(-40 -40)");
        if (REDUCIR) { v1.setAttribute("transform", "translate(90 20)"); if (letrero) letrero.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          rayos.forEach((r, i) => { const a = (i ? 18 : -20) + Math.sin(t / (2300 + i * 700) + i) * 14; r.setAttribute("transform", `rotate(${a.toFixed(1)} ${i ? 132 : 30} 76)`); });
          est.forEach((s, i) => s.setAttribute("opacity", Math.floor(t / 700 + i * 1.3) % 5 ? 1 : 0.25));
          flama.setAttribute("opacity", b.fase === "vuela" ? (Math.floor(t / 70) % 2 ? 1 : 0.55) : 0);
          if (b.fase === "espera") { b.t -= dt; if (b.t < 0) { b.fase = "vuela"; b.x = 175; b.y = ri(12, 26); b.col = ri(0, 7); b.corte = b.col * 20 + 10 + ri(14, 26); } }
          else if (b.fase === "vuela") { b.x -= dt * 0.035; b.y += Math.sin(t / 300) * 0.02; if (b.x < b.corte) { b.fase = "silencio"; b.t = 420; } }
          else if (b.fase === "silencio") { b.t -= dt; b.x -= dt * 0.02; if (b.t < 0) { b.fase = "cae"; b.vx = -0.012; b.vy = 0.01; p.reaccion("!"); } }
          else if (b.fase === "cae") {
            b.vy += 0.00012 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
            if (b.y > 72) { b.fase = "espera"; b.t = ri(900, 1800); impacto(Math.max(0, Math.min(7, Math.floor((b.x + 4) / 20)))); }
          }
          const ang = b.fase === "cae" ? Math.min(60, Math.atan2(b.vy, -b.vx) * 57) : 0;
          v1.setAttribute("transform", b.fase === "espera" ? "translate(-40 -40)" : `translate(${Math.round(b.x)} ${Math.round(b.y)}) rotate(${Math.round(-ang)} 6 3)`);
          pfs.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.y += o.vy * dt; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); o.n.setAttribute("opacity", Math.max(0, o.vida / 900).toFixed(2)); } });
        });
        function impacto(col) {
          E.destello(0.45); E.sacudir(1.4);
          if (usados >= crs.length) { crs.forEach((c) => c.setAttribute("opacity", 0)); usados = 0; cuenta.fill(0); }
          const k = cuenta[col]++, cr = crs[usados++];
          cr.setAttribute("x", col * 20 + 2 + (k % 4) * 4); cr.setAttribute("y", 85 - Math.floor(k / 4) * 3); cr.setAttribute("opacity", 1); pop(cr);
          pfs.forEach((o, i) => { o.x = col * 20 + 4 + i * 2; o.y = 70 - (i % 3) * 2; o.vy = -0.008 - (i % 3) * 0.004; o.vida = 900; });
          if (letrero && !visto) { visto = true; setTimeout(() => golpe(letrero, { escena: E, alto: 10 }), 500); }
        }
      },
    };
  }

  // 2 · Oficina de reclutamiento: la tallimetro baja, el recluta se encoge un poco y queda exento.
  // "antes": cada joven se mide y recibe su sello, sin trampa. "despues": uno de cada tres se encoge para quedar exento.
  function reclutas(pre, fin) {
    const muro = pat(`${pre}-mu`, T("piedra-oscura"), T("piedra"), 6), sol = pat(`${pre}-so`, "", T("luz"), 3);
    let regla = ""; for (let i = 0; i < 12; i++) regla += R(88, 38 + i * 3, i % 2 ? 2 : 3, 1, T("cafe-oscuro"));
    const bandera = R(18, 12, 6, 14, T("anil")) + R(24, 12, 6, 14, T("blanco")) + R(30, 12, 6, 14, T("salsa")) + R(17, 11, 1, 30, T("cafe"));
    const ventana = R(46, 8, 26, 26, T("madera")) + R(48, 10, 22, 22, T("vidrio")) + R(58, 10, 2, 22, T("madera")) + R(48, 20, 22, 2, T("madera"));
    const escritorio = R(116, 56, 40, 4, T("madera-clara")) + R(116, 60, 40, 3, T("madera")) + R(118, 63, 3, 13, T("madera")) + R(151, 63, 3, 13, T("cafe")) + R(124, 52, 14, 4, T("papel")) + R(125, 53, 12, 1, T("papel-sombra")) + R(140, 50, 2, 6, T("tinta"));
    const svg = `<defs>${muro}${sol}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${ventana}${bandera}${R(-20, 0, 200, 3, T("madera"))}</g>
      <g class="capa" data-f="0.7">${R(40, 34, 40, 42, `url(#${pre}-so)`)}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("madera"))}${R(-20, 76, 200, 1, T("madera-clara"))}${R(-20, 83, 200, 1, T("cafe"), 'opacity=".6"')}
        ${R(86, 30, 3, 47, T("madera-clara"))}${R(86, 30, 1, 47, T("arena"))}${regla}${R(84, 49, 7, 1, T("salsa"))}${txt(92, 51.5, "1,57", T("salsa"), 3.4)}
        <g class="tope">${R(74, 0, 15, 2, T("oro"))}${R(74, 2, 15, 1, T("cafe"))}</g>
        <g class="sujeto">${persona(pre + "-a", pal.recluta)}${persona(pre + "-b", pal.recluta2)}</g>
        ${persona(pre + "-o", pal.oficial)}${escritorio}
        <g class="lectura" opacity="0">${R(96, 40, 18, 8, T("panel"))}${R(96, 40, 18, 1, T("anil-gris"))}<text class="lt" x="105" y="46" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("crema")}">1,58</text></g>
        <g class="sello1" opacity="0">${R(58, 18, 40, 11, T("salsa"))}${R(59, 19, 38, 9, T("sombra"), 'opacity=".25"')}<text class="st" x="78" y="26" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("crema")}">EXENTO</text></g></g>
      ${etiqueta(4, 4, "FRANCIA 1846", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", -24, 48), b = animarPersona(el, pre + "-b", -50, 48), o = animarPersona(el, pre + "-o", 130, 48);
        o.st.dir = -1;
        const tope = el.querySelector(".tope"), lec = el.querySelector(".lectura"), lt = el.querySelector(".lt"), sello = el.querySelector(".sello1"), stx = el.querySelector(".st");
        let topeY = 30, topeMeta = 30, turno = 0, fase = "entra", t0 = 0, actual = a, otro = b;
        const ponTope = () => tope.setAttribute("transform", `translate(0 ${Math.round(topeY)})`);
        ponTope();
        if (REDUCIR) { a.st.x = 74; a.paso(0, 16); b.paso(0, 16); o.paso(0, 16); topeY = 50; ponTope(); return; }
        actual.ir(74);
        E.loop((t, dt) => {
          a.paso(t, dt); b.paso(t, dt); o.paso(t, dt);
          topeY += Math.sign(topeMeta - topeY) * Math.min(Math.abs(topeMeta - topeY), dt * 0.02); ponTope();
          const llegado = Math.abs(actual.st.x - actual.st.meta) < 0.6;
          const trampa = fin && turno % 3 === 1; // dramatización: uno de cada tres se encoge
          const bajo = !fin && turno % 3 === 2; // antes: uno de cada tres mide de verdad menos de 1.57
          if (fase === "entra" && llegado) { fase = "mide"; topeMeta = 47; t0 = 700; }
          else if (fase === "mide") { t0 -= dt; if (t0 < 0) { lt.textContent = bajo ? "1,54" : "1,58"; lec.setAttribute("opacity", 1); pop(lec); fase = trampa ? "encoge" : bajo ? "exento" : "apto"; t0 = 650; } }
          else if (fase === "exento") { t0 -= dt; if (t0 < 0) { stx.textContent = "EXENTO"; sello.querySelector("rect").setAttribute("fill", T("salsa")); golpe(sello, { escena: E, alto: 10 }); fase = "sale"; t0 = 1300; } }
          else if (fase === "encoge") { t0 -= dt; if (t0 < 0) { actual.st.agacha = 2; topeMeta = 49; o.reaccion("?"); fase = "relee"; t0 = 500; } }
          else if (fase === "relee") { t0 -= dt; if (t0 < 0) { lt.textContent = "1,56"; pop(lec); stx.textContent = "EXENTO"; sello.querySelector("rect").setAttribute("fill", T("salsa")); golpe(sello, { escena: E, alto: 10 }); fase = "sale"; t0 = 1300; } }
          else if (fase === "apto") { t0 -= dt; if (t0 < 0) { stx.textContent = "APTO"; sello.querySelector("rect").setAttribute("fill", T("anil")); golpe(sello, { escena: E, alto: 10 }); fase = "sale"; t0 = 1300; } }
          else if (fase === "sale") { t0 -= dt; if (t0 < 0) { actual.st.agacha = 0; actual.ir(184); lec.setAttribute("opacity", 0); sello.style.opacity = 0; topeMeta = 30; fase = "cambia"; t0 = 900; } }
          else if (fase === "cambia") { t0 -= dt; if (t0 < 0) { actual.st.x = -24; actual.st.meta = -24; [actual, otro] = [otro, actual]; turno++; actual.ir(74); fase = "entra"; } }
        });
      },
    };
  }

  // 3 · Una sala a oscuras: cinco estimaciones para un solo sí o no, y una moneda que no cae.
  // "antes": cinco estimaciones y una moneda que gira sin caer de ningún lado. "despues": cae en 1 y aparece el 55-45.
  function sala(pre, fin) {
    const pared = pat(`${pre}-pa`, T("noche"), T("tinta"), 3), brillo = pat(`${pre}-br`, "", T("vidrio"), 2);
    const pantalla = R(46, 6, 68, 36, T("gris")) + R(48, 8, 64, 32, T("ventana-noche")) +
      R(62, 14, 34, 22, T("anil-gris")) + R(64, 16, 30, 18, T("ventana-noche")) + R(72, 20, 12, 10, T("anil-gris")) + R(74, 22, 8, 6, T("anil")) + R(54, 30, 4, 6, T("anil-gris")) + R(100, 16, 5, 6, T("anil-gris")) +
      `<g class="mira">${R(76, 18, 1, 14, T("salsa"))}${R(71, 24, 12, 1, T("salsa"))}</g>` + R(48, 8, 64, 32, `url(#${pre}-br)`);
    const xs = [16, 40, 64, 104, 128], ps = ["95%", "80%", "60%", "40%", "30%"];
    const gente = xs.map((x, i) => persona(`${pre}-g${i}`, i % 2 ? pal.traje2 : pal.traje)).join("");
    const globos = xs.map((x, i) => `<g class="gl" opacity="0">${R(x - 2, 24, 20, 9, T("crema"))}${R(x + 6, 33, 3, 2, T("crema"))}${txt(x + 8, 30.5, ps[i], T("tinta"), 3.6, 'text-anchor="middle"')}</g>`).join("");
    const mesa = R(-20, 64, 200, 4, T("madera")) + R(-20, 64, 200, 1, T("madera-clara")) + R(-20, 68, 200, 22, T("cafe-oscuro")) + [10, 34, 58, 98, 122].map((x) => R(x + 10, 61, 6, 3, T("papel"))).join("");
    const moneda = `<g class="moneda"><g class="cara">${R(-5, -5, 10, 10, T("oro"))}${R(-4, -6, 8, 1, T("oro"))}${R(-4, 5, 8, 1, T("cafe"))}${R(-6, -4, 1, 8, T("oro"))}${R(5, -4, 1, 8, T("cafe"))}${R(-4, -4, 8, 1, T("luz"))}<text class="mt" x="0" y="2.6" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("cafe-oscuro")}">${fin ? "1" : "?"}</text></g></g>`;
    const svg = `<defs>${pared}${brillo}</defs>
      <g class="capa" data-f="0.35">${R(-20, -10, 200, 80, `url(#${pre}-pa)`)}${R(-20, 0, 200, 2, T("pared"))}</g>
      <g class="capa" data-f="0.6">${pantalla}</g>
      <g class="capa" data-f="1">${gente}${mesa}${globos}
        <g class="veredicto" opacity="0">${R(56, 68, 48, 12, T("panel"))}${R(56, 68, 48, 1, T("anil-gris"))}${R(56, 79, 48, 1, T("sombra"))}${txt(80, 76, "55 - 45", T("comal-claro"), 5, 'text-anchor="middle"')}</g>
        ${moneda}</g>
      ${etiqueta(4, 4, "WASHINGTON 2011", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const ps = xs.map((x, i) => { const p = animarPersona(el, `${pre}-g${i}`, x, 36); p.st.dir = x < 80 ? 1 : -1; return p; });
        const gl = [...el.querySelectorAll(".gl")], mon = el.querySelector(".moneda"), cara = el.querySelector(".cara"), ver = el.querySelector(".veredicto"), mira = el.querySelector(".mira");
        let fase = "globos", k = 0, t0 = 900, giro = 0;
        mon.setAttribute("transform", "translate(80 80)"); mon.setAttribute("opacity", 0);
        if (REDUCIR) { ps.forEach((p) => p.paso(0, 16)); gl.forEach((g) => g.setAttribute("opacity", 1)); return; }
        E.loop((t, dt) => {
          ps.forEach((p) => p.paso(t, dt));
          mira.setAttribute("opacity", Math.floor(t / 400) % 2 ? 1 : 0.35);
          t0 -= dt;
          if (fase === "globos" && t0 < 0) {
            if (k < gl.length) { gl[k].setAttribute("opacity", 1); pop(gl[k]); if (k === 0 || k === 4) ps[k].reaccion(k ? "?" : "!"); k++; t0 = 650; }
            else { fase = "lanza"; t0 = 1400; giro = 0; mon.setAttribute("opacity", 1); }
          } else if (fase === "lanza") {
            giro += dt; const h = Math.sin(Math.min(1, giro / 1400) * Math.PI) * 38;
            const esc = Math.abs(Math.cos(giro / 70)); cara.setAttribute("transform", `scale(${Math.max(0.15, esc).toFixed(2)} 1)`);
            mon.setAttribute("transform", `translate(80 ${Math.round(58 - h)})`);
            if (giro > 1400) { cara.setAttribute("transform", ""); mon.setAttribute("transform", "translate(80 58)"); fase = "veredicto"; E.sacudir(0.8); if (fin) golpe(ver, { escena: E, alto: 8 }); else ps[2].reaccion("?"); t0 = 3200; }
          } else if (fase === "veredicto" && t0 < 0) {
            gl.forEach((g) => g.setAttribute("opacity", 0)); ver.style.opacity = 0; mon.setAttribute("opacity", 0); fase = "globos"; k = 0; t0 = 800;
          }
        });
      },
    };
  }

  // 4 · Texas: el comisionado saca tarjetas de la caja; la sala del jurado se llena con otra proporción que el condado.
  // "antes": el comisionado llena las sillas del jurado. "despues": al final aparece el letrero del fallo.
  function corte(pre, fin) {
    const panel = pat(`${pre}-pn`, T("madera"), T("cafe"), 4), sol = pat(`${pre}-so`, "", T("luz"), 2);
    let asientos = ""; for (let i = 0; i < 12; i++) asientos += R(104 + (i % 6) * 8, 40 + Math.floor(i / 6) * 10, 6, 6, T("vacio"), `class="as"`);
    // cartel del condado: 79 de cada 100
    let cartel = R(10, 10, 34, 24, T("papel")) + R(10, 10, 34, 1, T("blanco")) + R(10, 33, 34, 1, T("papel-sombra")) + txt(27, 16, "CONDADO", T("tinta"), 3, 'text-anchor="middle"');
    for (let i = 0; i < 20; i++) cartel += R(13 + (i % 10) * 3, 19 + Math.floor(i / 10) * 4, 2, 3, i < 16 ? T("comal") : T("anil"));
    cartel += txt(27, 31.5, "79 %", T("comal-texto"), 3.2, 'text-anchor="middle"');
    const caja = R(56, 52, 16, 9, T("madera-clara")) + R(56, 52, 16, 1, T("arena")) + R(58, 50, 12, 2, T("cafe-oscuro"));
    const mesa = R(40, 61, 46, 3, T("madera-clara")) + R(40, 64, 46, 2, T("madera")) + R(42, 66, 3, 10, T("madera")) + R(81, 66, 3, 10, T("cafe"));
    const tarjeta = `<g class="tarjeta" opacity="0"><g class="tc">${R(-3, -2, 6, 4, T("comal"))}${R(-3, -2, 6, 1, T("blanco"), 'opacity=".5"')}</g></g>`;
    const svg = `<defs>${panel}${sol}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-pn)`)}${R(-20, 36, 200, 2, T("madera-clara"))}${cartel}${R(132, 6, 20, 26, T("madera-clara"))}${R(134, 8, 16, 22, T("vidrio"))}${R(141, 8, 2, 22, T("madera-clara"))}</g>
      <g class="capa" data-f="0.7">${R(130, 8, 24, 60, `url(#${pre}-so)`)}${R(98, 36, 54, 24, T("madera"))}${R(98, 36, 54, 1, T("madera-clara"))}${asientos}${txt(125, 34, "GRAN JURADO", T("crema"), 3, 'text-anchor="middle"')}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("cafe"))}${R(-20, 76, 200, 1, T("madera"))}
        <g class="sujeto">${persona(pre + "-c", pal.comisionado)}</g>${caja}${mesa}${tarjeta}
        <g class="cuenta" opacity="0">${R(100, 62, 50, 10, T("panel"))}${R(100, 62, 50, 1, T("anil-gris"))}<text class="ct" x="125" y="69" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("crema")}">5 DE 12</text></g></g>
      ${fin ? `<g class="fallo" opacity="0">${R(48, 2, 92, 11, T("panel"))}${R(48, 2, 92, 1, T("anil-gris"))}${R(48, 12, 92, 1, T("sombra"))}${txt(94, 9.6, "1977 · 5 A 4 · PARTIDA", T("comal-claro"), 3.6, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 80, "TEXAS 1972", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const c = animarPersona(el, pre + "-c", 58, 36);
        const tj = el.querySelector(".tarjeta"), tc = el.querySelector(".tc"), as = [...el.querySelectorAll(".as")], cuenta = el.querySelector(".cuenta"), ct = el.querySelector(".ct"), fallo = el.querySelector(".fallo");
        let i = 0, si = 0, t0 = 900, fase = "saca", vuelo = 0, color = "", meta = [0, 0];
        if (REDUCIR) { c.paso(0, 16); as.forEach((a, k) => a.setAttribute("fill", k % 5 < 2 ? T("comal") : T("anil"))); if (fallo) fallo.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          c.paso(t, dt); t0 -= dt;
          if (fase === "saca" && t0 < 0) {
            color = Math.random() < 0.39 ? "comal" : "anil"; // lo que pasó en la sala: 39 de cada 100
            tc.querySelector("rect").setAttribute("fill", T("papel")); tj.setAttribute("opacity", 1); tj.setAttribute("transform", "translate(64 50)");
            meta = [107 + (i % 6) * 8, 43 + Math.floor(i / 6) * 10]; vuelo = 0; fase = "gira";
          } else if (fase === "gira") {
            vuelo += dt; const k = Math.min(1, vuelo / 380);
            tj.setAttribute("transform", `translate(64 ${Math.round(50 - k * 12)})`);
            tc.setAttribute("transform", `scale(${Math.abs(Math.cos(k * Math.PI)).toFixed(2)} 1)`);
            if (k > 0.5) tc.querySelector("rect").setAttribute("fill", T(color));
            if (k >= 1) { tc.setAttribute("transform", ""); fase = "vuela"; vuelo = 0; }
          } else if (fase === "vuela") {
            vuelo += dt; const k = Math.min(1, vuelo / 520), x = 64 + (meta[0] - 64) * k, y = 38 + (meta[1] - 38) * k - Math.sin(k * Math.PI) * 14;
            tj.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})`);
            if (k >= 1) { tj.setAttribute("opacity", 0); as[i].setAttribute("fill", T(color)); pop(as[i]); if (color === "comal") si++; i++; t0 = 260; fase = i >= 12 ? "cuenta" : "saca"; if (fase === "cuenta") t0 = 400; }
          } else if (fase === "cuenta" && t0 < 0) {
            ct.textContent = `${si} DE 12`; golpe(cuenta, { escena: E, alto: 8 }); c.reaccion(si <= 5 ? "?" : "!"); if (fallo) setTimeout(() => golpe(fallo, { escena: E, alto: 10 }), 900); fase = "pausa"; t0 = 3400;
          } else if (fase === "pausa" && t0 < 0) {
            as.forEach((a) => a.setAttribute("fill", T("vacio"))); cuenta.style.opacity = 0; if (fallo) fallo.style.opacity = 0; i = 0; si = 0; fase = "saca"; t0 = 700;
          }
        });
      },
    };
  }

  const FABRICAS = { londres: (m) => londres("s1" + m[0], m === "despues"), reclutas: (m) => reclutas("s2" + m[0], m === "despues"), sala: (m) => sala("s3" + m[0], m === "despues"), corte: (m) => corte("s4" + m[0], m === "despues") };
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
