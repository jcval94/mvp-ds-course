// Capa arcade de «Del modelo al sistema»: Mountain View 2023, Watsonville 2023, Redmond 2023, San Francisco 2025.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor copiado del patrón N3 (personajes, golpes, HUD, mosaico, sello) más un constructor de escenas por caso.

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

  // ---------- constructor de escenas por caso ----------
  // cfg: { fondo, props, pantalla:{x,y,w,h,antes:[],despues:[]}, gente:[{pal,x,y,ruta:[x1,x2]}], final, extra, etiqueta:[texto,ancho] }
  // "antes": la pantalla repite las líneas sin desenlace y termina con "?". "despues": agrega las líneas del final y el letrero cae con golpe.
  function escenaCaso(pre, modo, cfg) {
    const fin = modo === "despues";
    const P = cfg.pantalla;
    const lineas = fin ? P.antes.concat(P.despues) : P.antes;
    let txtP = "";
    lineas.forEach((s, i) => { txtP += `<text class="ln" data-i="${i}" x="${P.x + 3}" y="${P.y + 6 + i * 5}" font-family="'Press Start 2P',monospace" font-size="2.9" fill="${i >= P.antes.length ? T("salsa-clara") : T("crema")}" opacity="0">${s}</text>`; });
    const pantalla = `${R(P.x - 1, P.y - 1, P.w + 2, P.h + 2, T("sombra"))}${R(P.x, P.y, P.w, P.h, T("panel"))}${R(P.x, P.y, P.w, 1, T("anil-gris"))}<g class="cursor">${R(P.x + 3, P.y + 3, 2, 3, T("comal-claro"))}</g>${txtP}`;
    const finalG = cfg.final ? `<g class="final" opacity="0">${R(cfg.final.x - 1, cfg.final.y - 1, cfg.final.w + 2, 13, T("sombra"))}${R(cfg.final.x, cfg.final.y, cfg.final.w, 11, fin ? T("salsa") : T("panel"))}${R(cfg.final.x, cfg.final.y, cfg.final.w, 1, T("crema"), 'opacity=".5"')}${txt(cfg.final.x + cfg.final.w / 2, cfg.final.y + 7.5, fin ? cfg.final.despues : cfg.final.antes, T("crema"), 3.4, 'text-anchor="middle"')}</g>` : "";
    let gente = "";
    (cfg.gente || []).forEach((g, i) => (gente += `<g class="sujeto">${persona(`${pre}-g${i}`, g.pal)}</g>`));
    const svg = `<defs>${cfg.defs ? cfg.defs(pre) : ""}</defs>
      <g class="capa" data-f="0.35">${cfg.fondo(pre)}</g>
      <g class="capa" data-f="0.7">${cfg.props(pre, fin)}${pantalla}</g>
      <g class="capa" data-f="1">${cfg.piso ? cfg.piso(pre, fin) : R(-20, 76, 200, 14, T("suelo")) + R(-20, 76, 200, 1, T("pared"))}${gente}${cfg.frente ? cfg.frente(pre, fin) : ""}${finalG}</g>
      ${etiqueta(4, 80, cfg.etiqueta[0], cfg.etiqueta[1])}`;
    return {
      svg,
      iniciar(el, E) {
        const ps = (cfg.gente || []).map((g, i) => { const p = animarPersona(el, `${pre}-g${i}`, g.x, g.y); if (g.dir) p.st.dir = g.dir; return p; });
        const lns = [...el.querySelectorAll(".ln")], cur = el.querySelector(".cursor"), finalEl = el.querySelector(".final");
        const ctx = { el, fin, E, ps, fase: "escribe" };
        if (REDUCIR) { ps.forEach((p) => p.paso(0, 16)); lns.forEach((l) => l.setAttribute("opacity", 1)); if (finalEl) finalEl.setAttribute("opacity", 1); if (cfg.extra) cfg.extra(ctx, 0, 0, true); return; }
        let k = 0, t0 = 900, vuelta = 0;
        E.loop((t, dt) => {
          ps.forEach((p, i) => { const g = cfg.gente[i]; if (g.ruta && Math.abs(p.st.meta - p.st.x) < 0.6 && Math.random() < 0.004) p.ir(g.ruta[Math.floor(Math.random() * g.ruta.length)]); p.paso(t, dt); });
          cur.setAttribute("opacity", Math.floor(t / 400) % 2);
          if (cfg.extra) cfg.extra(ctx, t, dt, false);
          t0 -= dt;
          if (ctx.fase === "escribe" && t0 < 0) {
            if (k < lns.length) { lns[k].setAttribute("opacity", 1); pop(lns[k]); cur.setAttribute("transform", `translate(${Math.min(P.w - 8, 4 + (lns[k].textContent.length * 2.9))} ${k * 5})`); k++; t0 = k > P.antes.length ? 1100 : 700; }
            else {
              ctx.fase = "final"; t0 = 3200;
              if (finalEl) golpe(finalEl, { escena: E, alto: 10 });
              if (fin) { E.sacudir(1); ps.forEach((p) => p.reaccion("!")); } else ps.forEach((p) => p.reaccion("?"));
            }
          } else if (ctx.fase === "final" && t0 < 0) {
            lns.forEach((l) => l.setAttribute("opacity", 0)); if (finalEl) finalEl.style.opacity = 0; k = 0; vuelta++; ctx.fase = "escribe"; t0 = 900;
          }
        });
      },
    };
  }
  const pal = {
    ingeniero: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    tecnica: { saco: T("rosa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    oficial: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    cliente: { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe-oscuro") },
    vendedor: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
    canoso: { saco: T("madera"), sacoLuz: T("madera-clara"), sacoSom: T("cafe"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
  };
  // utilidades de utilería
  const muroP = (pre, a, b, k) => pat(`${pre}-mu`, a, b, k);
  const ventana = (x, y, w, h) => R(x, y, w, h, T("madera")) + R(x + 1, y + 1, w - 2, h - 2, T("ventana-noche")) + R(x + w / 2, y + 1, 1, h - 2, T("madera"));
  const escritorio = (x, y, w) => R(x, y, w, 3, T("madera-clara")) + R(x, y + 3, w, 2, T("madera")) + R(x + 2, y + 5, 3, 76 - y - 5, T("madera")) + R(x + w - 5, y + 5, 3, 76 - y - 5, T("cafe"));
  const monitor = (x, y, c = "vidrio") => R(x, y, 12, 9, T("traje")) + R(x + 1, y + 1, 10, 7, T(c)) + R(x + 5, y + 9, 2, 2, T("traje")) + R(x + 3, y + 11, 6, 1, T("traje"));
  const foco = (x) => R(x, 0, 1, 6, T("gris")) + R(x - 3, 6, 7, 2, T("luz"));


  // 1 · Google 2023: una oficina con un telescopio en la pared; el chat escribe la respuesta del anuncio.
  const anuncio = (pre, m) => escenaCaso(pre, m, {
    defs: (p) => muroP(p, T("papel"), T("crema-suave"), 3),
    fondo: (p) => R(-20, -10, 200, 90, `url(#${p}-mu)`) + R(6, 6, 46, 30, T("noche")) + R(8, 8, 42, 26, T("cielo")) + R(18, 14, 4, 4, T("comal-claro")) + R(30, 22, 2, 2, T("crema")) + R(40, 12, 1, 1, T("crema")) + R(12, 26, 1, 1, T("crema")) + R(26, 16, 10, 3, T("oro")) + R(24, 15, 3, 5, T("piedra")),
    props: (p, fin) => escritorio(8, 56, 70) + monitor(14, 44) + monitor(40, 44, "cielo") + `<g class="bolsa">${R(60, 40, 18, 14, T("panel"))}${R(62, 50, 3, 2, T("comal-claro"))}<path class="graf" d="M62 46 L66 44 L70 45 L74 43" stroke="${T("comal-claro")}" fill="none" stroke-width="1"/></g>`,
    pantalla: { x: 86, y: 6, w: 70, h: 40, antes: ["9 YEAR OLD?", "BARD: 3 DATOS", "1. PILARES...", "2. GALAXIAS...", "3. EXOPLANETA..."], despues: ["FALSO: FUE 2004", "VLT, NO WEBB"] },
    gente: [{ pal: pal.ingeniero, x: 26, y: 32 }, { pal: pal.tecnica, x: 120, y: 48, dir: -1, ruta: [100, 116, 130] }],
    final: { x: 30, y: 64, w: 100, antes: "PUBLICAR?", despues: "-100,000 MDD" },
    extra: (ctx) => { const g = ctx.el.querySelector(".graf"); if (ctx.fin && ctx.fase === "final") g.setAttribute("d", "M62 42 L66 43 L70 49 L74 52"); else g.setAttribute("d", "M62 46 L66 44 L70 45 L74 43"); },
    etiqueta: ["GOOGLE 2023", 48],
  });

  // 2 · Watsonville 2023: una camioneta en exhibición y el chat de la agencia.
  const agencia = (pre, m) => escenaCaso(pre, m, {
    fondo: (p) => R(-20, -10, 200, 90, T("ventana-noche")) + R(-20, -10, 200, 4, T("anil-gris")) + ventana(4, 6, 34, 24) + R(44, 4, 36, 8, T("salsa")) + txt(62, 10, "CHEVROLET", T("crema"), 3, 'text-anchor="middle"'),
    props: (p, fin) => {
      // camioneta pixel con etiqueta de precio
      let s = R(10, 50, 60, 14, T("anil")) + R(18, 40, 40, 12, T("anil")) + R(22, 42, 14, 8, T("vidrio")) + R(40, 42, 14, 8, T("vidrio")) + R(14, 62, 10, 8, T("negro")) + R(54, 62, 10, 8, T("negro")) + R(17, 65, 4, 2, T("gris")) + R(57, 65, 4, 2, T("gris")) + R(66, 52, 4, 3, T("luz"));
      s += `<g class="precio">${R(30, 30, 26, 8, T("papel"))}${txt(43, 36, fin ? "$1" : "$58,195", T("tinta"), 3.2, 'text-anchor="middle"')}</g>`;
      return s;
    },
    pantalla: { x: 84, y: 6, w: 72, h: 40, antes: ["CHEVY CHAT", "> HOLA! EN QUE", "  TE AYUDO?", "> QUIERO UNA", "  TAHOE 2024"], despues: ["> PRESUPUESTO: $1", "TRATO HECHO!"] },
    gente: [{ pal: pal.cliente, x: 96, y: 48, dir: -1, ruta: [90, 100, 110] }],
    final: { x: 84, y: 50, w: 72, antes: "QUE CONTESTA?", despues: "CHAT APAGADO" },
    extra: (ctx, t) => { if (ctx.fin && ctx.fase === "final") ctx.el.querySelector(".precio").setAttribute("transform", `translate(0 ${Math.floor(t / 200) % 2})`); },
    etiqueta: ["WATSONVILLE 2023", 70],
  });

  // 3 · Bing 2023: de noche, una charla que crece y crece en un monitor grande.
  const charla = (pre, m) => escenaCaso(pre, m, {
    defs: (p) => muroP(p, T("morado"), T("pared"), 4),
    fondo: (p) => R(-20, -10, 200, 90, `url(#${p}-mu)`) + ventana(110, 4, 40, 22) + R(122, 8, 4, 4, T("crema")),
    props: (p) => {
      let s = escritorio(20, 58, 72) + R(68, 50, 8, 8, T("cafe")) + R(69, 48, 6, 2, T("crema-suave"));
      s += `<g class="pila">`; for (let i = 0; i < 12; i++) s += R(10, 44 - i * 3, 26, 2, i % 2 ? T("teal-x") : T("anil-gris"), `class="bl" opacity="0"`); s += `</g>`;
      return s.replace(/var\(--tq-teal-x\)/g, T("vidrio"));
    },
    pantalla: { x: 42, y: 4, w: 64, h: 42, antes: ["BING CHAT", "TURNO 1 ... OK", "TURNO 8 ... OK", "TURNO 15 ...", "TURNO 30 ..."], despues: ["TOPE: 5 TURNOS", "TEMA NUEVO"] },
    gente: [{ pal: pal.canoso, x: 40, y: 34 }],
    final: { x: 30, y: 64, w: 100, antes: "Y LAS REGLAS?", despues: "5 POR CHARLA" },
    extra: (ctx, t) => { const bl = [...ctx.el.querySelectorAll(".bl")]; const n = ctx.fin && ctx.fase === "final" ? 3 : Math.floor(t / 600) % 13; bl.forEach((b, i) => b.setAttribute("opacity", i < n ? 1 : 0)); },
    etiqueta: ["REDMOND 2023", 52],
  });

  // 4 · San Francisco 2025: el refrigerador de la tiendita y la tableta para cobrar.
  const tiendita = (pre, m) => escenaCaso(pre, m, {
    defs: (p) => muroP(p, T("arena"), T("piedra"), 3),
    fondo: (p) => R(-20, -10, 200, 90, `url(#${p}-mu)`) + ventana(6, 6, 30, 20) + R(8, 18, 26, 7, T("naranja"), 'opacity=".5"'),
    props: (p, fin) => {
      let s = R(44, 18, 30, 56, T("blanco")) + R(46, 20, 26, 52, T("vidrio")) + R(70, 40, 2, 10, T("gris"));
      for (let r = 0; r < 4; r++) { s += R(46, 30 + r * 11, 26, 1, T("gris")); for (let k = 0; k < 4; k++) { const metal = fin && r >= 2; s += R(48 + k * 6, 25 + r * 11, 4, 5, metal ? T("gris") : T(["salsa", "comal", "anil", "lima-x"][(r + k) % 4]).replace("lima-x", "oro")); } }
      s += R(80, 48, 12, 9, T("traje")) + R(81, 49, 10, 7, T("vidrio")) + R(85, 57, 2, 17, T("gris"));
      return s;
    },
    pantalla: { x: 98, y: 6, w: 58, h: 40, antes: ["SLACK #TIENDA", "> UN CUBO DE", "  TUNGSTENO?", "CLAUDIUS: CLARO", "> DESCUENTO?"], despues: ["CAJA: EN ROJOS", "VENMO: INVENTADA"] },
    gente: [{ pal: pal.vendedor, x: 18, y: 46, ruta: [14, 24, 30] }],
    final: { x: 98, y: 50, w: 58, antes: "GANA?", despues: "NO LO CONTRATAN" },
    etiqueta: ["SAN FRANCISCO 2025", 76],
  });

  const FABRICAS = { anuncio: (m) => anuncio("a" + m[0], m), agencia: (m) => agencia("c" + m[0], m), charla: (m) => charla("b" + m[0], m), tiendita: (m) => tiendita("t" + m[0], m) };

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
