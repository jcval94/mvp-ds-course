// Capa arcade de N9·T3 A/B testing: escenas campana, sobres, salisbury y tablero.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor de la capa arcade copiado del modelo N3·T1 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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
          ${S}${p.extra || ""}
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

  // ---------- escenas de A/B testing ----------
  const pal = {
    siroker: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), extra: R(7, 10, 2, 6, T("anil")) },
    vis: [
      { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("ladrillo"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe") },
      { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("negro") },
      { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") } ],
    hill: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave"), extra: R(5, 5, 3, 2, T("vidrio"), 'opacity=".7"') + R(8, 5, 3, 2, T("vidrio"), 'opacity=".7"') },
    paciente: { saco: T("crema"), sacoLuz: T("blanco"), sacoSom: T("crema-suave"), pant: T("crema-suave"), pantSom: T("papel-sombra"), pelo: T("cafe") },
    lind: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("crema"), pantSom: T("crema-suave"), pelo: T("blanco"), sombrero: T("negro") },
    marinero: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("anil"), pantSom: T("anil-gris"), pelo: T("cafe-oscuro") },
    usuario: { saco: T("teal-pix"), sacoLuz: T("crema"), sacoSom: T("teal"), pant: T("gris"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
  };
  const sobre = (c = T("crema")) => `${R(0, 0, 7, 5, c)}${R(0, 0, 7, 1, T("papel-sombra"))}${R(1, 1, 1, 1, T("papel-sombra"))}${R(2, 2, 3, 1, T("papel-sombra"))}${R(5, 1, 1, 1, T("papel-sombra"))}`;
  const moverA = (el, x0, y0, x1, y1, ms, arco = 14) => new Promise((res) => {
    if (REDUCIR) { el.setAttribute("transform", `translate(${x1} ${y1})`); return res(); }
    const t0 = performance.now();
    const f = (t) => { const u = Math.min(1, (t - t0) / ms); el.setAttribute("transform", `translate(${Math.round(x0 + (x1 - x0) * u)} ${Math.round(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * arco)})`); if (u < 1) requestAnimationFrame(f); else res(); };
    requestAnimationFrame(f);
  });
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  // 1 · Chicago, 2007: una moneda manda a cada visitante a la puerta A o B; algunos dejan su correo en la urna.
  // "antes": las dos puertas se ven iguales y dejan correos parejo. "despues": la B es «Learn More» y deja más.
  function campana(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("cielo-bajo"), 3);
    const c = cielo(pre, T("cielo"), T("morado-claro"), 4, 40, 4, 62);
    let torres = ""; [[6, 18, 8], [15, 10, 7], [23, 22, 9], [33, 6, 6], [40, 16, 10], [51, 24, 8]].forEach(([x, y, w]) => { torres += R(x, y, w, 40 - y, T("tinta")); for (let yy = y + 2; yy < 38; yy += 4) for (let xx = x + 1; xx < x + w - 1; xx += 3) if ((xx * 7 + yy * 3) % 5 < 3) torres += R(xx, yy, 1, 2, T("ventana"), `class="luz" data-k="${(xx + yy) % 7}"`); });
    const ventana = `${R(2, 2, 62, 40, T("madera"))}${R(4, 4, 58, 36, T("cielo"))}${c.rects}${torres}${R(32, 4, 2, 36, T("madera"))}`;
    const monitor = `${R(74, 6, 48, 30, T("tinta"))}${R(76, 8, 44, 24, T("crema"))}${R(78, 10, 18, 14, T("anil-gris"), 'class="foto"')}${R(80, 18, 6, 6, T("piel"))}${R(87, 16, 6, 8, T("piel"))}${R(98, 11, 20, 2, T("anil"))}${R(98, 15, 16, 1, T("gris"))}${R(98, 18, 18, 1, T("gris"))}
      ${R(98, 22, 20, 7, T("salsa"), 'class="boton"')}<text class="btxt" x="108" y="27" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("blanco")}">${fin ? "SIGN UP" : "VERSION ?"}</text>${R(96, 36, 4, 4, T("gris"))}`;
    const urna = (x, l, col) => `${R(x, 56, 18, 16, T("tinta"))}${R(x, 56, 18, 2, col)}${R(x + 5, 56, 8, 1, T("negro"))}${txt(x + 6, 66, l, col, 5)}<text class="cnt-${l}" x="${x + 9}" y="53" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("crema")}">0</text>`;
    let vis = ""; [0, 1, 2].forEach((i) => (vis += `<g transform="translate(0 20) scale(.75)">${persona(`${pre}-v${i}`, pal.vis[i])}</g>`));
    const svg = `<defs>${muro}${c.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${ventana}${monitor}${R(128, 8, 26, 30, T("anil"))}${R(130, 10, 22, 2, T("blanco"))}${txt(132, 22, "VOTA", T("blanco"), 4)}${txt(132, 30, "2008", T("comal-claro"), 4)}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("suelo"))}${R(-20, 74, 200, 1, T("pared"))}${urna(104, "A", T("anil"))}${urna(134, "B", T("salsa"))}
        ${R(62, 70, 10, 4, T("gris"))}<g class="moneda" opacity="0">${R(0, 0, 5, 5, T("oro"))}${R(1, 1, 3, 3, T("comal-claro"))}</g>
        ${vis}<g class="sujeto">${persona(pre + "-s", pal.siroker)}</g><g class="carta" opacity="0">${sobre()}</g></g>
      ${etiqueta(4, 80, "CHICAGO DIC 2007", 70)}`;
    return {
      svg,
      iniciar(el, E) {
        const s = animarPersona(el, pre + "-s", 76, 44);
        const vs = [0, 1, 2].map((i) => animarPersona(el, `${pre}-v${i}`, -30, 44));
        const moneda = el.querySelector(".moneda"), carta = el.querySelector(".carta"), luces = [...el.querySelectorAll(".luz")];
        const boton = el.querySelector(".boton"), btxt = el.querySelector(".btxt"), cnt = { A: el.querySelector(".cnt-A"), B: el.querySelector(".cnt-B") }, n = { A: 0, B: 0 };
        let prox = 600, turno = 0, ocupado = [false, false, false];
        if (REDUCIR) { s.paso(0, 16); vs.forEach((v) => v.paso(0, 16)); return; }
        E.loop((t, dt) => {
          s.paso(t, dt); vs.forEach((v) => v.paso(t, dt));
          luces.forEach((l) => l.setAttribute("opacity", (Math.floor(t / 900) + +l.dataset.k) % 7 ? 1 : 0.2));
          prox -= dt; if (prox < 0) { prox = 2600; llega(); }
        });
        async function llega() {
          const i = ocupado.indexOf(false); if (i < 0) return; ocupado[i] = true;
          const v = vs[i], lado = Math.random() < 0.5 ? "A" : "B";
          v.st.x = -30; v.ir(84); // en coordenadas escaladas (0.75): la moneda queda cerca de x = 63
          await espera(1500);
          moneda.getAnimations().forEach((a) => a.cancel()); moneda.setAttribute("transform", "translate(64 60)"); moneda.style.opacity = 0;
          await golpe(moneda, { escena: E, alto: 12 });
          btxt.textContent = fin ? (lado === "A" ? "SIGN UP" : "LEARN MORE") : "VERSION " + lado; boton.setAttribute("fill", !fin ? T("gris") : lado === "A" ? T("salsa") : T("teal-pix")); pop(boton);
          setTimeout(() => (moneda.style.opacity = 0), 300);
          v.ir(lado === "A" ? 134 : 174);
          await espera(1300);
          const deja = Math.random() < (!fin ? 0.4 : lado === "A" ? 0.35 : 0.5); // ilustrativo; antes: parejo, sin pista del final
          if (deja) {
            const x0 = lado === "A" ? 108 : 138; carta.setAttribute("opacity", 1); carta.style.opacity = 1;
            await moverA(carta, x0, 40, x0 + 2, 52, 380, 10); carta.setAttribute("opacity", 0);
            n[lado]++; cnt[lado].textContent = n[lado]; pop(cnt[lado]); E.sacudir(0.5);
            s.reaccion(fin && lado === "B" ? "!" : "?");
          } else v.reaccion("?");
          await espera(500);
          v.ir(230); await espera(2200); v.st.x = -30; v.ir(-30); ocupado[i] = false;
          turno++; if (turno % 12 === 0) { n.A = 0; n.B = 0; cnt.A.textContent = 0; cnt.B.textContent = 0; }
        }
      },
    };
  }

  // 2 · Londres, 1947: el estadístico abre un sobre numerado; la tarjeta S o C manda al paciente a su cama.
  // "antes": solo el sorteo. "despues": aparece el marcador de los seis meses.
  function sobres(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("piedra"), 3);
    const cama = (x, col, l) => `${R(x, 58, 26, 4, T("blanco"))}${R(x, 62, 26, 3, T("gris"))}${R(x, 50, 3, 15, T("gris"))}${R(x + 24, 54, 2, 11, T("gris"))}${R(x + 3, 56, 6, 3, T("crema"))}${R(x + 4, 40, 18, 9, col)}${txt(x + 6, 47, l, T("blanco"), 4)}<text class="cn-${l}" x="${x + 13}" y="37" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("tinta")}">0</text>`;
    let pila = ""; for (let i = 0; i < 6; i++) pila += `<g transform="translate(${34 + (i % 2)} ${56 - i * 2})">${sobre(T("crema"))}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${R(4, 6, 38, 26, T("madera"))}${R(6, 8, 34, 22, T("crema"))}${txt(9, 15, "MRC", T("tinta"), 4)}${txt(9, 22, "1947", T("salsa"), 3.4)}${R(9, 25, 28, 1, T("gris"))}${R(-20, 32, 200, 1, T("piedra-oscura"))}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("madera"))}${[0, 1, 2, 3, 4].map((k) => R(-20 + k * 44, 74, 1, 20, T("cafe"))).join("")}
        ${R(24, 62, 30, 3, T("madera-clara"))}${R(26, 65, 3, 9, T("madera-clara"))}${R(49, 65, 3, 9, T("madera-clara"))}${pila}
        ${cama(98, T("teal-pix"), "S")}${cama(130, T("anil-gris"), "C")}
        <g class="sujeto">${persona(pre + "-h", pal.hill)}</g><g transform="translate(0 0)">${persona(pre + "-p", pal.paciente)}</g>
        <g class="tarjeta" opacity="0">${R(0, 0, 10, 12, T("blanco"))}${R(0, 0, 10, 1, T("gris"))}<text class="tl" x="5" y="9" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="6" fill="${T("salsa")}">S</text></g></g>
      ${etiqueta(4, 80, "LONDRES 1947", 58)}${fin ? `<g class="meses" opacity="0">${etiqueta(84, 4, "MURIERON S4 C14", 70)}</g>` : ""}`;
    return {
      svg,
      iniciar(el, E) {
        const meses = el.querySelector(".meses"); if (meses) setTimeout(() => { meses.setAttribute("opacity", 1); if (!REDUCIR) golpe(meses, { escena: E, alto: 8 }); }, REDUCIR ? 0 : 1800);
        const h = animarPersona(el, pre + "-h", 14, 44), p = animarPersona(el, pre + "-p", -30, 44);
        const tarj = el.querySelector(".tarjeta"), tl = el.querySelector(".tl"), cn = { S: el.querySelector(".cn-S"), C: el.querySelector(".cn-C") }, n = { S: 0, C: 0 };
        const SEQ = "SCCSCSSCCSCSSCSC"; let k = 0, ocupado = false, prox = 800;
        if (REDUCIR) { h.paso(0, 16); p.paso(0, 16); return; }
        E.loop((t, dt) => { h.paso(t, dt); p.paso(t, dt); prox -= dt; if (prox < 0 && !ocupado) { prox = 900; ronda(); } });
        async function ronda() {
          ocupado = true; const l = SEQ[k++ % SEQ.length];
          p.st.x = -30; p.ir(60); await espera(2400);
          h.ir(22); h.st.agacha = 1; await espera(400); h.st.agacha = 0;
          tl.textContent = l; tl.setAttribute("fill", l === "S" ? T("teal") : T("anil-gris"));
          tarj.getAnimations().forEach((a) => a.cancel()); tarj.setAttribute("transform", "translate(38 36)"); tarj.setAttribute("opacity", 1); tarj.style.opacity = 0;
          await golpe(tarj, { escena: E, alto: 10 });
          h.reaccion(l); p.reaccion(l === "S" ? "+" : "-");
          await espera(700); tarj.style.opacity = 0;
          p.ir(l === "S" ? 104 : 136); h.ir(14); await espera(2000);
          n[l]++; cn[l].textContent = n[l]; pop(cn[l]);
          p.st.agacha = 2; await espera(900); p.st.agacha = 0;
          p.ir(200); await espera(2000);
          if (k % 16 === 0) { n.S = 0; n.C = 0; cn.S.textContent = 0; cn.C.textContent = 0; }
          ocupado = false;
        }
      },
    };
  }

  // 3 · HMS Salisbury, 1747: la bodega se mece; Lind reparte remedios a seis parejas y cuenta los días.
  // "antes": Lind reparte y pasan los días; nadie se levanta. "despues": el marinero de los cítricos vuelve al trabajo el día 6.
  function salisbury(pre, modo) {
    const fin = modo === "despues";
    const tablas = pat(`${pre}-ta`, T("cafe"), T("madera"), 4);
    const TRAT = [["SIDRA", T("comal")], ["VITR", T("vidrio")], ["VINAG", T("rosa")], ["MAR", T("anil")], ["NARAN", T("naranja")], ["AJO", T("crema-suave")]];
    let hamacas = "";
    TRAT.forEach(([l, col], i) => {
      const x = 4 + i * 26;
      hamacas += `${R(x, 30, 1, 22, T("cafe-oscuro"))}${R(x + 22, 30, 1, 22, T("cafe-oscuro"))}${R(x + 1, 44, 21, 4, T("papel-sombra"))}${R(x + 2, 48, 19, 2, T("papel-sombra"))}
        <g class="enf" data-i="${i}">${R(x + 3, 41, 4, 3, T("piel"))}${R(x + 7, 42, 12, 3, T("blanco"))}${R(x + 12, 40, 4, 2, T("piel"))}</g>
        ${R(x + 1, 52, 21, 7, T("panel"))}${txt(x + 3, 57, l, col, 2.8)}`;
    });
    let lin = ""; for (let i = 0; i < 3; i++) lin += `<g class="farol" data-i="${i}">${R(20 + i * 56, 0, 1, 10, T("cafe-oscuro"))}${R(17 + i * 56, 10, 7, 8, T("cafe-oscuro"))}${R(18 + i * 56, 11, 5, 6, T("luz"))}</g>`;
    const svg = `<defs>${tablas}</defs>
      <g class="capa casco" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-ta)`)}${R(-20, 22, 200, 3, T("cafe-oscuro"))}${lin}${R(132, 26, 10, 10, T("negro"))}${R(133, 27, 8, 8, T("cielo-bajo"), 'class="ojo"')}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("cafe-oscuro"))}${R(-20, 74, 200, 1, T("madera-clara"))}${hamacas}
        <g class="sujeto">${persona(pre + "-l", pal.lind)}</g><g transform="translate(0 0)">${persona(pre + "-m", pal.marinero)}</g>
        <g class="fruta" opacity="0">${R(0, 1, 4, 3, T("naranja"))}${R(1, 0, 2, 5, T("naranja"))}${R(1, 0, 1, 1, T("teal-pix"))}</g>
        <g class="hud-dia">${R(126, 2, 32, 9, T("panel"))}<text class="dia" x="142" y="8.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("comal-claro")}">DIA 1</text></g></g>
      ${etiqueta(4, 80, "HMS SALISBURY 1747", 78)}`;
    return {
      svg,
      iniciar(el, E) {
        const l = animarPersona(el, pre + "-l", 10, 44), m = animarPersona(el, pre + "-m", -40, 44);
        const mundo = el.querySelector(".mundo"), fruta = el.querySelector(".fruta"), dia = el.querySelector(".dia"), faroles = [...el.querySelectorAll(".farol")];
        const enf = [...el.querySelectorAll(".enf")]; let d = 1, prox = 1400, fase = 0;
        if (REDUCIR) { l.paso(0, 16); m.paso(0, 16); return; }
        E.loop((t, dt) => {
          l.paso(t, dt); m.paso(t, dt);
          const a = Math.round(Math.sin(t / 1400) * 2) / 2; // el barco se mece
          el.querySelectorAll(".capa")[1].setAttribute("transform", `rotate(${a} 80 74)`);
          faroles.forEach((f, i) => f.setAttribute("transform", `rotate(${-a * 3} ${20 + i * 56} 0)`));
          prox -= dt; if (prox < 0) { prox = 1700; paso(); }
        });
        async function paso() {
          if (fase < 6) { // reparte remedios de hamaca en hamaca
            const x = 4 + fase * 26; l.ir(x + 4);
            if (fase === 4) { await espera(900); fruta.getAnimations().forEach((a) => a.cancel()); fruta.setAttribute("transform", `translate(${x + 10} 36)`); fruta.setAttribute("opacity", 1); fruta.style.opacity = 0; await golpe(fruta, { escena: E, alto: 8 }); setTimeout(() => (fruta.style.opacity = 0), 500); }
            fase++; return;
          }
          d++; dia.textContent = "DIA " + d; pop(dia);
          if (d === 6 && !fin) { l.reaccion("?"); }
          if (d === 6 && fin) { // un marinero de los cítricos se levanta y vuelve al trabajo
            enf[4].setAttribute("opacity", 0.25); m.st.x = 118; m.ir(118); E.destello(0.3); m.reaccion("!"); l.reaccion("!");
            await espera(1200); m.ir(200);
          }
          if (d === 14 && fin) { enf[0].setAttribute("opacity", 0.7); l.reaccion("?"); }
          if (d >= 16) { d = 1; fase = 0; dia.textContent = "DIA 1"; enf.forEach((e) => e.setAttribute("opacity", 1)); m.st.x = -40; m.ir(-40); l.ir(10); }
        }
        void mundo;
      },
    };
  }

  // 4 · Bing, 2012: un usuario busca y busca; en la pared, las gráficas de búsquedas e ingresos suben en verde.
  // "antes": el usuario busca; el tablero aún no da cifras. "despues": búsquedas e ingresos suben y las sesiones caen.
  function tablero(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("panel"), 2);
    const graf = (x, l, cls) => `${R(x, 6, 40, 30, T("negro"))}${R(x + 1, 7, 38, 28, T("panel"))}${txt(x + 3, 13, l, T("crema-suave"), 2.6)}<polyline class="${cls}" fill="none" stroke="${T("teal-pix")}" stroke-width="1.2" points=""/><text class="${cls}-v" x="${x + 37}" y="13" text-anchor="end" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">+0%</text>`;
    const escritorio = `${R(92, 58, 50, 3, T("madera-clara"))}${R(94, 61, 3, 13, T("madera"))}${R(136, 61, 3, 13, T("madera"))}${R(116, 40, 22, 16, T("negro"))}${R(117, 41, 20, 13, T("crema"))}${R(119, 43, 16, 3, T("blanco"))}${R(119, 43, 16, 3, "none", `stroke="${T("gris")}" stroke-width=".4"`)}<text class="qtxt" x="120" y="45.6" font-family="'Press Start 2P',monospace" font-size="2" fill="${T("tinta")}"></text>${R(119, 48, 14, 1, T("comal"), 'class="r1"')}${R(119, 50, 12, 1, T("gris"))}${R(119, 52, 10, 1, T("gris"))}${R(125, 56, 4, 2, T("gris"))}`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${graf(4, "BUSQ/USR", "g1")}${graf(48, "INGR/USR", "g2")}${R(4, 40, 84, 10, T("panel"))}${txt(7, 47, "SESIONES", T("crema-suave"), 2.6)}${R(40, 43, 44, 4, T("negro"))}${R(40, 43, 44, 4, T("teal-pix"), 'class="ses"')}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("suelo"))}${R(-20, 74, 200, 1, T("gris"))}${escritorio}<g class="sujeto">${persona(pre + "-u", pal.usuario)}</g></g>
      ${etiqueta(4, 80, "BING 2012", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const u = animarPersona(el, pre + "-u", 100, 44);
        const g1 = el.querySelector(".g1"), g2 = el.querySelector(".g2"), v1 = el.querySelector(".g1-v"), v2 = el.querySelector(".g2-v"), ses = el.querySelector(".ses"), q = el.querySelector(".qtxt"), r1 = el.querySelector(".r1");
        const QS = ["museo horario", "museo horario hoy", "museo abre domingo", "museo horas"];
        let p1 = [], p2 = [], k = 0, prox = 900, sesiones = 44;
        const pinta = () => {
          const pts = (arr, x) => arr.map((y, i) => `${x + 2 + i * 3},${33 - y}`).join(" ");
          g1.setAttribute("points", pts(p1, 4)); g2.setAttribute("points", pts(p2, 48));
          v1.textContent = fin ? "+" + Math.round(p1.length * 0.85) + "%" : "?"; v2.textContent = fin ? "+" + Math.round(p2.length * 2.5) + "%" : "?";
          if (!fin) { g1.setAttribute("points", ""); g2.setAttribute("points", ""); }
        };
        if (REDUCIR) { u.paso(0, 16); p1 = [2, 4, 6, 9, 12]; p2 = [2, 5, 9, 13, 18]; pinta(); return; }
        E.loop((t, dt) => { u.paso(t, dt); prox -= dt; if (prox < 0) { prox = 1500; teclea(); } });
        async function teclea() {
          const s = QS[k % QS.length]; q.textContent = "";
          for (let i = 0; i < s.length; i++) { q.textContent = s.slice(0, i + 1).toUpperCase(); await espera(40); }
          u.st.agacha = 1; setTimeout(() => (u.st.agacha = 0), 200);
          const anuncio = k % QS.length === 3; r1.setAttribute("fill", anuncio ? T("salsa") : T("comal"));
          await espera(300);
          if (anuncio && fin) { u.reaccion("$"); E.destello(0.2); p2.push(Math.min(24, (p2[p2.length - 1] || 0) + 4)); }
          else u.reaccion(k % 2 ? "?" : "#");
          p1.push(Math.min(24, (p1[p1.length - 1] || 0) + 2)); p2.push(Math.min(24, (p2[p2.length - 1] || 0) + 1));
          if (fin) sesiones = Math.max(10, sesiones - 3); ses.setAttribute("width", sesiones); if (sesiones < 20) ses.setAttribute("fill", T("salsa"));
          pinta(); k++;
          if (p1.length > 11) { p1 = []; p2 = []; sesiones = 44; ses.setAttribute("fill", T("teal-pix")); E.sacudir(0.6); }
        }
      },
    };
  }

  const FABRICAS = { campana: (m) => campana("s1" + m[0], m), sobres: (m) => sobres("s2" + m[0], m), salisbury: (m) => salisbury("s3" + m[0], m), tablero: (m) => tablero("s4" + m[0], m) };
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
