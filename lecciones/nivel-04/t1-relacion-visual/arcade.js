// Capa arcade de «Relación visual»: Mount Wilson 1929, Mauna Loa 1958, Washington 2015 y la carretera de 1973.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor común: escenas pixel con capas y parallax, personajes, golpes, HUD con odómetro, mosaico y sello.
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


  // ---------- escenas de Relación visual ----------
  const pal = {
    hubble: { saco: T("cafe"), sacoLuz: T("madera"), sacoSom: T("cafe-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"),
      extra: R(11, 8, 4, 1, T("madera-clara")) + R(14, 6, 2, 2, T("madera-clara")) + R(14, 5, 1, 1, T("crema-suave"), 'class="humo"') },
    keeling: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"),
      extra: `<g class="matraz">${R(14, 17, 3, 4, T("vidrio"), 'class="vidrio"')}${R(15, 15, 1, 2, T("crema"))}</g>` },
    analista: { saco: T("anil-gris"), sacoLuz: T("anil"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    analista2: { saco: T("morado-claro"), sacoLuz: T("rosa"), sacoSom: T("morado"), pant: T("gris"), pantSom: T("tinta"), pelo: T("cafe") },
  };

  // 1 · Mount Wilson, 1929: el telescopio apunta, la luz se corre al rojo y las nebulosas se alejan más rápido cuanto más lejos están.
  function observatorio(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("sombra"), T("cielo"), -10, 62);
    let est = ""; for (let i = 0; i < 34; i++) est += R((i * 47) % 176 - 8, (i * 29) % 56, 1, 1, T("crema"), `class="est" data-i="${i}" opacity=".7"`);
    const NEB = [[0.18, 200], [0.32, 40], [0.45, 290], [0.6, 120], [0.75, 330], [0.9, 250], [1, 20]];
    let nebs = ""; NEB.forEach((n, i) => (nebs += `<g class="neb" data-i="${i}"><g class="cuerpo">${R(-2, 0, 5, 1, T("crema"))}${R(-1, -1, 3, 3, T("crema"))}${R(-3, 1, 2, 1, T("anil"), 'class="b1"')}${R(2, -1, 2, 1, T("anil"), 'class="b2"')}</g></g>`));
    const andro = `<g class="andro">${R(-3, 0, 7, 1, T("crema"))}${R(-1, -1, 3, 3, T("blanco"))}${R(-4, 1, 3, 1, T("vidrio"))}${R(2, -1, 3, 1, T("vidrio"))}</g>`;
    let cerro = ""; [[-20, 64, 50, 26], [24, 60, 40, 30], [58, 66, 60, 24], [110, 58, 70, 32]].forEach(([x, y, w, h]) => (cerro += R(x, y, w, h, T("morado"))));
    let pinos = ""; for (let i = 0; i < 12; i++) { const x = -6 + i * 15, h = 6 + (i * 7) % 5; pinos += R(x + 2, 72 - h, 1, h, T("sombra")) + R(x, 72 - h + 2, 5, 2, T("sombra")) + R(x + 1, 72 - h, 3, 2, T("sombra")); }
    let domo = ""; for (let k = 0; k < 9; k++) { const w = Math.round(30 * Math.sqrt(1 - (k / 9) ** 2)); domo += R(40 - w / 2, 46 - k * 1.6, w, 2, k % 3 ? T("piedra") : T("piedra-oscura")); }
    const edificio = R(25, 46, 30, 26, T("papel")) + R(25, 46, 30, 1, T("blanco")) + R(53, 46, 2, 26, T("papel-sombra")) + R(37, 60, 6, 12, T("tinta")) + R(28, 52, 4, 4, T("ventana")) + R(47, 52, 4, 4, T("ventana")) + domo;
    const espectro = ["anil", "vidrio", "crema", "luz", "comal", "naranja", "salsa", "rosa-oscuro"].map((k, i) => R(108 + i * 6, 80, 6, 5, T(k))).join("");
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.15">${c.rects}${est}</g>
      <g class="capa" data-f="0.3">${nebs}<g class="andro-w" transform="translate(58 22)">${andro}</g></g>
      <g class="capa" data-f="0.55">${cerro}${pinos}</g>
      <g class="haz" opacity="0"><line class="hz" x1="40" y1="34" x2="40" y2="34" stroke="${T("luz")}" stroke-width="1" stroke-dasharray="2 1"/></g>
      <g class="capa" data-f="1">${R(-20, 72, 200, 22, T("suelo"))}${R(-20, 72, 200, 1, T("piedra-oscura"), 'opacity=".5"')}
        <g class="tubo" transform="translate(40 34) rotate(-40)">${R(0, -2, 16, 4, T("gris"))}${R(0, -2, 16, 1, T("anil-gris"))}${R(14, -3, 3, 6, T("tinta"))}</g>
        ${R(38, 30, 4, 4, T("tinta"))}${edificio}
        <g class="sujeto">${persona(pre + "-p", pal.hubble)}</g></g>
      <g pointer-events="none">${R(104, 76, 52, 12, T("panel"))}${R(104, 76, 52, 1, T("anil-gris"))}${R(104, 87, 52, 1, T("sombra"))}${espectro}<rect class="linea" x="130" y="79" width="1" height="7" fill="${T("negro")}"/>${txt(108, 79, "ESPECTRO", T("crema-suave"), 2.6)}</g>
      ${etiqueta(4, 4, "MT WILSON 1929", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 60, 44);
        const tubo = el.querySelector(".tubo"), haz = el.querySelector(".haz"), hz = el.querySelector(".hz"), linea = el.querySelector(".linea");
        const est = [...el.querySelectorAll(".est")], humo = el.querySelector(".humo"), aw = el.querySelector(".andro-w");
        // Cada nebulosa se aleja del centro con velocidad proporcional a su distancia (flujo de Hubble).
        const C = { x: 96, y: 30 };
        const neb = [...el.querySelectorAll(".neb")].map((g, i) => ({ g, a: NEB[i][1] * Math.PI / 180, d: 6 + NEB[i][0] * 44, b: [...g.querySelectorAll(".b1,.b2")] }));
        const pon = (o) => { const x = C.x + Math.cos(o.a) * o.d * 1.4, y = C.y + Math.sin(o.a) * o.d * 0.6; o.x = x; o.y = y; o.g.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})`); const rojo = o.d > 36; o.b.forEach((b) => b.setAttribute("fill", rojo ? T("salsa") : o.d > 22 ? T("rosa") : T("anil"))); };
        neb.forEach(pon);
        let ang = -40, meta = -40, prox = 1800, turno = 0, andX = 58, lx = 0;
        if (REDUCIR) { p.paso(0, 16); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          est.forEach((s, i) => s.setAttribute("opacity", Math.floor(t / 700 + i * 1.3) % 5 ? 0.75 : 0.25));
          humo.setAttribute("y", 5 - (Math.floor(t / 300) % 3)); humo.setAttribute("opacity", Math.floor(t / 300) % 3 === 2 ? 0 : 0.7);
          if (fin) neb.forEach((o) => { o.d *= 1 + dt * 0.000045 * 1.6; if (o.d > 64) o.d = 6 + Math.random() * 4; pon(o); });
          andX = 58 - ((t / 9000) % 1) * 3; aw.setAttribute("transform", `translate(${Math.round(andX)} 22)`);
          if (Math.abs(meta - ang) > 0.3) { ang += Math.sign(meta - ang) * Math.min(Math.abs(meta - ang), dt * 0.05); tubo.setAttribute("transform", `translate(40 34) rotate(${Math.round(ang)})`); }
          prox -= dt;
          if (prox < 0) { prox = 3400; apuntar(); }
        });
        function apuntar() {
          turno++;
          const andromeda = turno % 3 === 0;
          const o = andromeda ? { x: andX, y: 22, d: 8 } : neb.reduce((m, n) => (turno % 2 ? n.d > m.d : n.d < m.d) ? n : m, neb[0]);
          meta = Math.max(-80, Math.min(-8, Math.atan2(o.y - 34, o.x - 40) * 180 / Math.PI));
          setTimeout(async () => {
            hz.setAttribute("x2", Math.round(o.x)); hz.setAttribute("y2", Math.round(o.y));
            haz.animate([{ opacity: 0 }, { opacity: 0.9 }, { opacity: 0.4 }, { opacity: 0 }], { duration: 900, easing: "steps(6,end)" });
            if (!andromeda) pop(o.g.firstChild);
            // La raya oscura del espectro se corre al rojo si se aleja, al azul si se acerca.
            const x = andromeda ? 112 : fin ? Math.round(118 + Math.min(1, o.d / 60) * 30) : ri(108, 150); // antes: la raya brinca sin patrón
            linea.getAnimations().forEach((a) => a.cancel());
            linea.animate([{ transform: `translate(${lx}px,0)` }, { transform: `translate(${x - 130}px,0)` }], { duration: 520, easing: "steps(8,end)", fill: "forwards" }); lx = x - 130;
            await new Promise((r) => setTimeout(r, 560));
            p.reaccion(andromeda || !fin ? "?" : "!");
            if (fin && !andromeda && o.d > 36) E.sacudir(0.6);
          }, 700);
        }
      },
    };
  }

  // 2 · Mauna Loa, 1958: Keeling llena un matraz junto al mástil y la pluma del registrador traza la curva real, mes a mes.
  const CO2 = [315.71,317.45,317.51,317.27,315.87,314.93,313.21,312.42,313.33,314.67,315.58,316.49,316.65,317.72,318.29,318.15,316.54,314.8,313.84,313.33,314.81,315.58,316.43,316.98,317.58,319.03,320.03,319.58,318.18,315.9,314.17,313.83,315,316.19,316.89,317.7,318.54,319.48,320.58,319.77,318.56,316.79,314.99,315.31,316.1,317.01,317.94,318.55,319.68,320.57,321.02,320.62,319.61,317.4,316.24,315.42,316.69,317.7,318.74,319.07,319.86,321.38,322.24,321.49,319.74,317.77,316.21,315.99,317.07,318.35,319.57,320.04,320.75,321.84,322.25,321.89,320.44,318.69,316.71,316.87,317.68,318.71,319.44,320.44,320.89,322.14,322.17,321.87,321.21,318.87,317.82,317.3,318.87,319.42];
  function mauna(pre, modo) {
    const fin = modo === "despues", N = fin ? CO2.length : 14; // antes: solo los primeros 14 meses
    const c = cielo(pre, T("morado"), T("naranja"), -10, 48);
    const papel = pat(`${pre}-pp`, T("papel"), T("papel-sombra"), 1);
    let nubes = ""; for (let i = 0; i < 9; i++) nubes += `<g class="nb" data-i="${i}">${R(0, 0, 22, 3, T("crema"))}${R(4, -2, 12, 2, T("crema"))}${R(0, 3, 22, 1, T("crema-suave"))}</g>`;
    let ladera = ""; for (let k = 0; k < 10; k++) ladera += R(-20 + k * 2, 62 - k * 0.8 + 6, 200 - k * 4, 3, k % 2 ? T("ladrillo") : T("cafe"));
    const choza = R(14, 50, 26, 14, T("papel")) + R(14, 50, 26, 1, T("blanco")) + R(38, 50, 2, 14, T("papel-sombra")) + R(12, 47, 30, 3, T("gris")) + R(24, 56, 5, 8, T("tinta")) + R(17, 53, 4, 3, T("ventana")) + R(32, 53, 4, 3, T("ventana"));
    const mastil = R(56, 26, 1, 38, T("gris")) + R(54, 24, 5, 3, T("anil-gris")) + `<g class="bandera">${R(57, 28, 6, 3, T("salsa"))}</g>`;
    let aire = ""; for (let i = 0; i < 6; i++) aire += R(0, 0, 1, 1, T("crema"), 'class="ai" opacity="0"');
    const reg = `${R(96, 34, 60, 42, T("panel"))}${R(96, 34, 60, 1, T("anil-gris"))}${R(96, 34, 1, 42, T("anil-gris"))}${R(155, 34, 1, 42, T("sombra"))}${R(96, 75, 60, 1, T("sombra"))}
      ${R(100, 40, 52, 30, `url(#${pre}-pp)`)}${[0, 1, 2, 3].map((k) => R(100, 44 + k * 7, 52, 1, T("papel-sombra"))).join("")}
      <polyline class="traza" points="" fill="none" stroke="${T("salsa")}" stroke-width="1"/>${R(0, 0, 2, 2, T("tinta"), 'class="pluma"')}
      ${txt(100, 39, "CO2 · PPM", T("crema-suave"), 2.8)}<g class="anio" opacity="0">${R(130, 36, 22, 6, T("comal"))}<text class="at" x="141" y="40.6" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("comal-texto")}">1958</text></g>`;
    const svg = `<defs>${c.defs}${papel}</defs>
      <g class="capa" data-f="0.15">${c.rects}<g class="sol">${R(126, 0, 10, 10, T("luz"))}${R(124, 2, 14, 6, T("luz"))}</g></g>
      <g class="capa" data-f="0.4">${R(-20, 44, 200, 20, T("cielo-bajo"))}${nubes}</g>
      <g class="capa" data-f="1">${ladera}${R(-20, 64, 200, 30, T("cafe-oscuro"))}${choza}${mastil}${aire}
        <g class="sujeto">${persona(pre + "-p", pal.keeling)}</g></g>
      <g class="capa" data-f="1.1">${reg}</g>
      ${etiqueta(4, 4, "MAUNA LOA 1958", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 30, 36);
        const traza = el.querySelector(".traza"), pluma = el.querySelector(".pluma"), anio = el.querySelector(".anio"), at = el.querySelector(".at");
        const nubes = [...el.querySelectorAll(".nb")], bandera = el.querySelector(".bandera"), sol = el.querySelector(".sol"), vidrio = el.querySelector(".vidrio");
        const ai = [...el.querySelectorAll(".ai")].map((n) => ({ n, x: 0, y: 0, vida: 0 }));
        const X = (k, k0) => 100 + (k - k0) * 1.1, Y = (v) => 69 - (v - 311.5) / 11.5 * 28;
        const dibuja = (k) => { const k0 = Math.max(0, k - 46); let s = ""; for (let i = k0; i <= k; i++) s += `${X(i, k0).toFixed(1)},${Y(CO2[i]).toFixed(1)} `; traza.setAttribute("points", s); pluma.setAttribute("x", Math.round(X(k, k0)) - 1); pluma.setAttribute("y", Math.round(Y(CO2[k])) - 1); };
        if (REDUCIR) { p.paso(0, 16); dibuja(N - 1); return; }
        let k = 0, acc = 0, ida = 0, prox = 1400;
        dibuja(0);
        E.loop((t, dt) => {
          p.paso(t, dt);
          nubes.forEach((n, i) => { const x = ((i * 26 + t * 0.003 * (1 + (i % 3) * 0.3)) % 210) - 30; n.setAttribute("transform", `translate(${Math.round(x)} ${48 + (i % 3) * 4})`); });
          bandera.setAttribute("transform", `translate(0 ${Math.floor(t / 220) % 2})`);
          sol.setAttribute("transform", `translate(0 ${Math.round(14 - ((t / 40000) % 1) * 12)})`);
          acc += dt; if (acc > 150) { acc = 0; k = (k + 1) % N; dibuja(k); if ((k + 2) % 12 === 0) cambioAnio(1958 + (k + 2) / 12); if (k === 0) traza.setAttribute("points", ""); }
          ai.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.y += dt * 0.01; o.x += Math.sin(o.vida / 80) * 0.1; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); o.n.setAttribute("opacity", o.vida > 0 ? 0.8 : 0); } });
          prox -= dt;
          if (prox < 0) {
            prox = 3200; ida = 1 - ida; p.ir(ida ? 44 : 22);
            if (ida) setTimeout(() => { ai.forEach((o, i) => { o.x = 55 + (i % 3); o.y = 22 - i; o.vida = 700 + i * 90; }); vidrio.setAttribute("fill", T("luz")); p.reaccion("!"); setTimeout(() => vidrio.setAttribute("fill", T("vidrio")), 1300); }, 1500);
          }
        });
        async function cambioAnio(a) { at.textContent = String(a); anio.getAnimations().forEach((x) => x.cancel()); anio.style.opacity = 0; await golpe(anio, { escena: E, alto: 8 }); }
      },
    };
  }

  // 3 · Washington, 2016: en la pantalla, los dos grupos de 1962 se vuelven una sola nube y el letrero de «dos mundos» se cae.
  const MUESTRA = [[3,5.96,64.8,1.78,78],[3,2.8,69.5,1.5,81.3],[1,6.46,61.2,2.6,71.7],[3,2.21,69.5,1.57,74.8],[0,6.29,41.8,6.04,57.4],[0,7.5,39.5,4.76,59.1],[1,6.65,55.4,2.5,75.9],[3,2.66,68.8,1.86,80.9],[3,2.22,69.1,1.55,81],[2,5.18,68.5,1.17,83.7],[2,3.83,69.1,2.86,82.1],[2,7.31,63.8,2.55,80.3],[3,2.46,69.5,1.55,75.2],[0,6.75,30.1,6.81,60.2],[3,3.31,65.2,1.65,77.2],[1,7.18,52.4,2.42,78],[1,6.47,67,2.8,74.4],[3,2.34,68.5,1.61,71],[2,5.27,65.7,1.3,82],[1,6.88,58.5,1.87,74.8],[2,6.31,58,3.75,72.4],[2,6.18,48.5,2,79.2],[2,6.78,60.2,2.25,71.8],[0,6.9,44,4.4,64]];
  const COLCONT = ["comal", "salsa", "anil", "madera-clara", "rosa"];
  function banco(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("panel"), 3);
    const noche = cielo(pre, T("sombra"), T("ventana-noche"), 6, 36, 4, 56);
    let ciudad = R(8, 26, 6, 10, T("sombra")) + R(18, 22, 8, 14, T("sombra")) + R(40, 24, 10, 12, T("sombra")) + R(28, 14, 2, 22, T("piedra-oscura")) + R(28, 12, 2, 2, T("luz"));
    ciudad += R(32, 28, 12, 8, T("piedra-oscura")) + R(35, 24, 6, 4, T("piedra-oscura")) + R(37, 21, 2, 3, T("piedra-oscura"));
    let luces = ""; for (let i = 0; i < 10; i++) luces += R(9 + (i * 5) % 44, 28 + (i * 3) % 7, 1, 1, T("ventana"), `class="lz" data-i="${i}"`);
    let burb = ""; MUESTRA.forEach((m, i) => (burb += `<rect class="bb" data-i="${i}" width="2" height="2" fill="${T(COLCONT[m[0]])}"/>`));
    const pantalla = `${R(66, 10, 88, 54, T("anil-gris"))}${R(68, 12, 84, 50, T("noche"))}${R(74, 16, 1, 40, T("gris"))}${R(74, 55, 74, 1, T("gris"))}${burb}
      <text class="yr" x="146" y="20" text-anchor="end" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("comal-claro")}">1962</text>`;
    const letrero = `<g class="letrero">${R(84, 0, 1, 5, T("gris"))}${R(134, 0, 1, 5, T("gris"))}${R(80, 5, 58, 9, T("papel"))}${R(80, 13, 58, 1, T("papel-sombra"))}${txt(109, 11.4, "DOS MUNDOS", T("salsa"), 4, 'text-anchor="middle"')}</g>`;
    let polvo = ""; for (let i = 0; i < 8; i++) polvo += R(0, 0, 2, 2, T("piedra"), 'class="pv" opacity="0"');
    const svg = `<defs>${muro}${noche.defs}</defs>
      <g class="capa" data-f="0.2">${R(-20, -10, 200, 110, `url(#${pre}-mu)`)}${R(4, 6, 52, 30, T("sombra"))}${noche.rects}${ciudad}${luces}${R(4, 20, 52, 1, T("madera"))}${R(29, 6, 1, 30, T("madera"))}</g>
      <g class="capa" data-f="0.7">${pantalla}${letrero}</g>
      <g class="capa" data-f="1">${R(-20, 72, 200, 22, T("suelo"))}${R(4, 60, 52, 3, T("madera-clara"))}${R(4, 63, 52, 2, T("madera"))}${R(8, 65, 3, 8, T("madera"))}${R(48, 65, 3, 8, T("madera"))}${R(18, 54, 10, 6, T("gris"))}${R(19, 55, 8, 4, T("vidrio"), 'class="mon"')}
        <g class="sujeto">${persona(pre + "-a", pal.analista)}${persona(pre + "-b", pal.analista2)}</g>${polvo}</g>
      ${etiqueta(4, 80, "WASHINGTON 2016", 70)}`;
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", 30, 44), b = animarPersona(el, pre + "-b", 50, 44);
        const bb = [...el.querySelectorAll(".bb")], yr = el.querySelector(".yr"), letrero = el.querySelector(".letrero"), luces = [...el.querySelectorAll(".lz")];
        const pv = [...el.querySelectorAll(".pv")].map((n) => ({ n, x: 0, y: 0, vx: 0, vy: 0, vida: 0 }));
        const X = (f) => 75 + (f - 1) / 7.5 * 72, Y = (l) => 54 - (l - 25) / 60 * 40;
        const pon = (k) => bb.forEach((r, i) => { const m = MUESTRA[i], f = m[1] + (m[3] - m[1]) * k, l = m[2] + (m[4] - m[2]) * k; r.setAttribute("x", Math.round(X(f))); r.setAttribute("y", Math.round(Y(l))); });
        if (REDUCIR) { pon(fin ? 1 : 0); yr.textContent = fin ? "2015" : "1962"; letrero.setAttribute("opacity", fin ? 0 : 1); a.paso(0, 16); b.paso(0, 16); return; }
        pon(0);
        let fase = "espera", t0 = 0, cae = 0;
        E.loop((t, dt) => {
          a.paso(t, dt); b.paso(t, dt);
          luces.forEach((l, i) => l.setAttribute("opacity", Math.floor(t / 900 + i * 2.1) % 6 ? 1 : 0.2));
          if (!fin) { /* antes: la foto de 1962 se queda; las burbujas solo titilan */ if (Math.random() < 0.02) pon(0); }
          else if (fase === "espera") { if (!t0) t0 = t; if (t - t0 > 1600) { fase = "avanza"; t0 = t; } }
          else if (fase === "avanza") {
            const k = Math.min(1, (t - t0) / 5200), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            pon(e); yr.textContent = String(Math.round(1962 + 53 * k));
            if (k >= 1) { fase = "cae"; cae = 0; a.reaccion("!"); setTimeout(() => b.reaccion("!"), 250); }
          } else if (fase === "cae") {
            cae += dt; const y = Math.min(58, 0.00012 * cae * cae), rot = Math.min(14, cae * 0.02);
            letrero.setAttribute("transform", `translate(0 ${Math.round(y)}) rotate(${Math.round(rot)} 134 5)`);
            if (y >= 58) { fase = "suelo"; t0 = t; E.sacudir(1.2); E.destello(0.3); levantar(); }
          } else if (fase === "suelo") {
            if (t - t0 > 2600) { fase = "regresa"; t0 = t; }
          } else if (fase === "regresa") {
            const k = Math.min(1, (t - t0) / 1400);
            pon(1 - k); yr.textContent = String(Math.round(2015 - 53 * k));
            letrero.setAttribute("transform", `translate(0 ${Math.round(-20 + 20 * k)})`);
            if (k >= 1) { fase = "espera"; t0 = t; letrero.setAttribute("transform", ""); }
          }
          pv.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 0.0004 * dt; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); o.n.setAttribute("opacity", Math.max(0, o.vida / 500).toFixed(2)); } });
        });
        function levantar() { pv.forEach((o, i) => { o.x = 96 + i * 4; o.y = 70; o.vx = (i % 2 ? -1 : 1) * rnd(0.01, 0.03); o.vy = -rnd(0.01, 0.03); o.vida = 500; }); }
      },
    };
  }

  // 4 · Carretera, 1974: fila en la gasolinera, el letrero de 55 cae de golpe y el auto baja la velocidad.
  function carretera(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("morado-claro"), T("naranja"), -10, 52);
    let mesas = R(-20, 40, 40, 14, T("morado")) + R(-14, 36, 26, 4, T("morado")) + R(110, 38, 60, 16, T("morado")) + R(118, 34, 30, 4, T("morado")) + R(60, 46, 50, 8, T("morado-claro"));
    let rayas = ""; for (let i = 0; i < 9; i++) rayas += R(0, 0, 8, 1, T("ventana"), `class="ry" data-i="${i}"`);
    const auto = (cl, cl2) => `${R(0, 4, 22, 6, cl)}${R(0, 4, 22, 1, cl2)}${R(5, 0, 12, 5, cl)}${R(6, 1, 4, 3, T("vidrio"))}${R(12, 1, 4, 3, T("vidrio"))}${R(3, 9, 4, 4, T("negro"))}${R(15, 9, 4, 4, T("negro"))}`;
    const gas = `${R(4, 40, 46, 3, T("salsa"))}${R(4, 43, 46, 2, T("blanco"))}${R(8, 45, 2, 20, T("gris"))}${R(44, 45, 2, 20, T("gris"))}${R(18, 54, 4, 11, T("blanco"))}${R(19, 56, 2, 2, T("salsa"))}${R(30, 54, 4, 11, T("blanco"))}${R(31, 56, 2, 2, T("salsa"))}
      ${R(52, 30, 2, 36, T("gris"))}<g class="sinGas">${R(46, 24, 26, 9, T("papel"))}${R(46, 32, 26, 1, T("papel-sombra"))}${txt(59, 30.4, "SIN GAS", T("salsa"), 3.6, 'text-anchor="middle"')}</g>`;
    let fila = ""; [[T("anil"), T("vidrio")], [T("vidrio"), T("crema")], [T("rosa"), T("crema")]].forEach(([a, b], i) => (fila += `<g class="fa" data-i="${i}">${auto(a, b)}</g>`));
    const letrero = `<g class="l55" opacity="0">${R(126, 46, 1, 22, T("gris"))}${R(118, 30, 17, 18, T("blanco"))}${R(119, 31, 15, 16, T("negro"))}${R(120, 32, 13, 14, T("blanco"))}${txt(126.5, 37, "LIMITE", T("negro"), 2.2, 'text-anchor="middle"')}${txt(126.5, 44.5, "55", T("negro"), 6, 'text-anchor="middle"')}</g>`;
    let humo = ""; for (let i = 0; i < 6; i++) humo += R(0, 0, 2, 2, T("crema-suave"), 'class="hm" opacity="0"');
    const vel = `${R(130, 4, 26, 16, T("panel"))}${R(130, 4, 26, 1, T("anil-gris"))}${R(130, 19, 26, 1, T("sombra"))}<text class="mph" x="143" y="13" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("comal-claro")}">70</text>${txt(143, 18, "MPH", T("crema-suave"), 2.6, 'text-anchor="middle"')}`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.15">${c.rects}${R(70, 44, 18, 6, T("luz"))}${R(72, 42, 14, 2, T("luz"))}</g>
      <g class="capa" data-f="0.4">${mesas}</g>
      <g class="capa" data-f="1">${R(-20, 54, 200, 14, T("arena"))}${R(-20, 66, 200, 16, T("tinta"))}${R(-20, 66, 200, 1, T("gris"))}${rayas}${R(-20, 82, 200, 12, T("arena"))}${gas}${fila}
        <g class="auto">${auto(T("comal"), T("comal-claro"))}</g>${humo}${letrero}</g>
      ${vel}${etiqueta(4, 4, "EE UU 1974", 48)}`;
    return {
      svg,
      iniciar(el, E) {
        const ry = [...el.querySelectorAll(".ry")], car = el.querySelector(".auto"), l55 = el.querySelector(".l55"), mph = el.querySelector(".mph"), fila = [...el.querySelectorAll(".fa")], sg = el.querySelector(".sinGas");
        const hm = [...el.querySelectorAll(".hm")].map((n) => ({ n, x: 0, y: 0, vida: 0 }));
        fila.forEach((f, i) => f.setAttribute("transform", `translate(${14 + i * 26} 55) scale(.8)`));
        car.setAttribute("transform", "translate(86 64)");
        if (REDUCIR) { if (fin) { l55.setAttribute("opacity", 1); mph.textContent = "55"; } return; }
        let v = 70, meta = 70, off = 0, fase = "rapido", t0 = 0, humoT = 0, filaT = 4000;
        E.loop((t, dt) => {
          if (!t0) t0 = t;
          v += Math.sign(meta - v) * Math.min(Math.abs(meta - v), dt * 0.01);
          mph.textContent = String(Math.round(v));
          off = (off + dt * v * 0.0011) % 22;
          ry.forEach((r, i) => { r.setAttribute("x", Math.round(i * 22 - off - 10)); r.setAttribute("y", 73); });
          car.setAttribute("transform", `translate(86 ${64 + (Math.floor(t / (2600 / v)) % 2)})`);
          sg.setAttribute("opacity", Math.floor(t / 500) % 4 ? 1 : 0.5);
          humoT -= dt;
          if (humoT < 0) { humoT = 1400 / v * 10; const o = hm.find((h) => h.vida <= 0); if (o) { o.x = 84; o.y = 70; o.vida = 600; } }
          hm.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.x -= dt * v * 0.0006; o.y -= dt * 0.004; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); o.n.setAttribute("opacity", Math.max(0, o.vida / 600 * (v / 90)).toFixed(2)); } });
          filaT -= dt;
          if (filaT < 0) { filaT = 4200; fila.forEach((f, i) => f.animate([{ transform: `translate(${14 + i * 26}px,55px) scale(.8)` }, { transform: `translate(${14 + i * 26 - 4}px,55px) scale(.8)` }, { transform: `translate(${14 + i * 26}px,55px) scale(.8)` }], { duration: 900, delay: i * 120, easing: "steps(6,end)" })); }
          if (fin && fase === "rapido" && t - t0 > 2600) { fase = "letrero"; caer(); }
          else if (fase === "lento" && t - t0 > 4200) { fase = "quita"; t0 = t; l55.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: "steps(5,end)", fill: "forwards" }); meta = 70; }
          else if (fase === "quita" && t - t0 > 2200) { fase = "rapido"; t0 = t; }
        });
        async function caer() { l55.getAnimations().forEach((a) => a.cancel()); l55.style.opacity = 0; await golpe(l55, { escena: E, alto: 22 }); E.sacudir(1); meta = 55; fase = "lento"; t0 = performance.now(); }
      },
    };
  }

  const FABRICAS = { observatorio: (m) => observatorio("s1" + m[0], m), mauna: (m) => mauna("s2" + m[0], m), banco: (m) => banco("s3" + m[0], m), carretera: (m) => carretera("s4" + m[0], m) };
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
