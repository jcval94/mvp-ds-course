// Capa arcade de «Nivel 8 · Detección de anomalías». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
// Motor copiado del patrón N3·T3 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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

  // ---------- escenas de Detección de anomalías ----------
  const pal = {
    astronoma: { saco: T("morado-claro"), sacoLuz: T("rosa"), sacoSom: T("morado"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    enfermera: { saco: T("vidrio"), sacoLuz: T("blanco"), sacoSom: T("anil-gris"), pant: T("vidrio"), pantSom: T("anil-gris"), pelo: T("negro") },
    analista: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
  };

  // 1 · Observatorio: la curva de luz de una estrella cae de forma irregular. "despues": pasa una nube de polvo que tapa más el azul.
  function observatorio(pre, modo) {
    const fin = modo === "despues";
    let estrellas = ""; for (let i = 0; i < 30; i++) estrellas += R((i * 37) % 160, (i * 23) % 40, 1, 1, T("crema"), `class="tw"`);
    const domo = `<polygon points="10,50 20,36 34,36 44,50" fill="${T("gris")}"/>` + R(10, 50, 34, 16, T("pared")) + R(25, 36, 4, 14, T("noche"));
    const pantalla = R(56, 8, 76, 40, T("tinta")) + R(58, 10, 72, 36, T("noche")) + txt(60, 15, "KIC 8462852", T("comal-claro"), 2.6);
    let curva = ""; for (let i = 0; i < 70; i++) curva += R(59 + i, 22, 1, 1, T("crema"), `class="cu" data-i="${i}"`);
    const estrella = `<g class="astro">${R(138, 10, 10, 10, T("luz"))}${R(136, 12, 14, 6, T("luz"))}${R(140, 8, 6, 14, T("luz"))}</g>`;
    const polvo = pat(`${pre}-po`, "", T("cafe"), 6);
    const nube = fin ? `<g class="nube">${R(0, 4, 22, 22, `url(#${pre}-po)`)}</g>` : "";
    const colores = fin ? `<g class="col" opacity="0">${R(134, 28, 22, 18, T("panel"))}${txt(136, 33, "AZUL", T("vidrio"), 2.4)}${R(136, 35, 6, 2, T("vidrio"), 'class="az"')}${txt(136, 41, "ROJO", T("salsa"), 2.4)}${R(136, 43, 16, 2, T("salsa"))}</g>` : "";
    const svg = `<defs>${polvo}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${estrellas}${estrella}</g>
      <g class="capa" data-f="0.7">${domo}${pantalla}${curva}${colores}</g>
      <g class="capa" data-f="1">${R(-20, 66, 200, 24, T("suelo"))}${R(-20, 66, 200, 1, T("pared"))}
        <g class="sujeto">${persona(pre + "-a", pal.astronoma)}</g>${nube}</g>
      ${etiqueta(4, 80, "KEPLER", 34)}`;
    // caídas de la curva (irregulares): posiciones y profundidad en pixeles
    const CAIDAS = [[16, 4], [17, 6], [18, 4], [40, 3], [41, 9], [42, 12], [43, 8], [44, 5], [45, 3], [52, 2], [53, 5], [54, 3]];
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-a", 40, 38);
        const cu = [...el.querySelectorAll(".cu")], tw = [...el.querySelectorAll(".tw")], nube = el.querySelector(".nube"), col = el.querySelector(".col"), az = el.querySelector(".az"), astro = el.querySelector(".astro");
        const prof = new Array(70).fill(0); CAIDAS.forEach(([i, d]) => (prof[i] = d));
        let k = 0, t0 = 300, fase = "dibuja", nx = 108;
        if (REDUCIR) { p.paso(0, 16); cu.forEach((q, i) => q.setAttribute("y", 22 + prof[i])); if (fin) { col.setAttribute("opacity", 1); nube.setAttribute("transform", "translate(132 0)"); } return; }
        cu.forEach((q) => q.setAttribute("opacity", 0));
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          tw.forEach((s, i) => s.setAttribute("opacity", (Math.floor(t / 300) + i) % 7 ? 1 : 0.3));
          if (fase === "dibuja" && t0 < 0) { for (let j = 0; j < 2 && k < cu.length; j++, k++) { cu[k].setAttribute("opacity", 1); cu[k].setAttribute("y", 22 + prof[k] + (Math.random() < 0.3 ? 1 : 0)); if (prof[k] > 8) { E.sacudir(0.4); p.reaccion("?"); } } t0 = 70; if (k >= cu.length) { fase = fin ? "polvo" : "espera"; t0 = 2600; } }
          else if (fase === "polvo") { nx = Math.min(132, nx + dt * 0.012); nube.setAttribute("transform", `translate(${Math.round(nx)} 0)`); astro.setAttribute("opacity", nx > 124 ? 0.6 : 1); if (nx >= 132 && t0 < 0) { col.style.opacity = 1; golpe(col, { escena: E, alto: 8 }); p.reaccion("!"); fase = "espera"; t0 = 3000; } }
          else if (fase === "espera" && t0 < 0) { cu.forEach((q) => q.setAttribute("opacity", 0)); k = 0; if (fin) { nx = 108; nube.setAttribute("transform", "translate(108 0)"); col.style.opacity = 0; astro.setAttribute("opacity", 1); } fase = "dibuja"; t0 = 600; }
        });
        if (nube) nube.setAttribute("transform", "translate(108 0)");
      },
    };
  }

  // 2 · Terapia intensiva: monitores que pitan. "despues": el contador se dispara y la enfermera ya no voltea.
  function uci(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("vidrio"), 2);
    const cama = (x) => R(x, 56, 30, 6, T("blanco")) + R(x, 54, 8, 3, T("crema")) + R(x, 62, 2, 8, T("gris")) + R(x + 28, 62, 2, 8, T("gris")) + R(x + 9, 52, 18, 5, T("anil-gris"));
    const monitor = (x, i) => `${R(x, 22, 26, 18, T("tinta"))}${R(x + 1, 23, 24, 16, T("noche"))}<g class="onda" data-i="${i}">${Array.from({ length: 22 }, (_, j) => R(x + 2 + j, 31, 1, 1, T("comal-claro"), `class="op"`)).join("")}</g><g class="foco" data-i="${i}">${R(x + 22, 18, 4, 3, T("salsa"))}</g>${R(x + 12, 40, 2, 14, T("gris"))}`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="0.7">${[8, 62, 116].map((x, i) => monitor(x, i)).join("")}</g>
      <g class="capa" data-f="1">${R(-20, 68, 200, 22, T("piedra"))}${R(-20, 68, 200, 1, T("blanco"))}${[4, 58, 112].map(cama).join("")}
        <g class="sujeto">${persona(pre + "-n", pal.enfermera)}</g>
        <g class="cont">${R(40, 2, 80, 11, T("panel"))}${R(40, 2, 80, 1, T("anil-gris"))}<text class="ct" x="80" y="9.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("comal-claro")}">ALARMAS: 0</text></g></g>
      ${etiqueta(4, 80, "UCSF 2013", 40)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-n", 40, 40);
        const ondas = [...el.querySelectorAll(".onda")].map((g) => [...g.querySelectorAll(".op")]), focos = [...el.querySelectorAll(".foco")], ct = el.querySelector(".ct");
        let n = 0, t0 = 900, fase = "turno", activo = -1, prisa = 0;
        const meta = 2558760;
        if (REDUCIR) { p.paso(0, 16); ct.textContent = fin ? "ALARMAS: 2 558 760" : "ALARMAS: 12"; return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          ondas.forEach((o, i) => o.forEach((q, j) => { const f = (Math.floor(t / 60) + j * 1 + i * 5) % 22; q.setAttribute("y", 31 - (f === 0 ? 5 : f === 1 ? -2 : 0) - (activo === i && j % 3 === 0 ? 2 : 0)); }));
          focos.forEach((f, i) => f.setAttribute("opacity", (activo === i || prisa) && Math.floor(t / 150) % 2 ? 1 : 0.15));
          if (fase === "turno" && t0 < 0) {
            activo = ri(0, 2); n++; ct.textContent = "ALARMAS: " + n; pop(focos[activo]);
            if (n < 6) { p.ir([16, 70, 124][activo]); p.reaccion("!"); } else if (n < 9) p.reaccion("…");
            t0 = n < 6 ? 1400 : 700;
            if (n >= 9) { fase = fin ? "prisa" : "espera"; t0 = 2000; }
          } else if (fase === "prisa") { prisa = 1; n = Math.min(meta, n + dt * 900 * (1 + n / 2e4)); ct.textContent = "ALARMAS: " + Math.round(n).toLocaleString("es-MX").replace(/,/g, " "); p.ir(80); if (n >= meta) { p.reaccion("…"); fase = "espera"; t0 = 3200; } }
          else if (fase === "espera" && t0 < 0) { n = 0; prisa = 0; activo = -1; ct.textContent = "ALARMAS: 0"; fase = "turno"; t0 = 900; }
        });
      },
    };
  }

  // 3 · Fed de Nueva York y Dhaka: llegan 35 órdenes. "despues": salen cinco pagos; el de Colombo regresa y 30 quedan retenidas.
  function fed(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("piedra"), T("piedra-oscura"), 3);
    const terminal = R(20, 30, 34, 24, T("tinta")) + R(22, 32, 30, 20, T("noche")) + txt(24, 38, "SWIFT", T("comal-claro"), 2.6) + `<text class="mt" x="24" y="46" font-family="'Press Start 2P',monospace" font-size="2.8" fill="${T("crema")}">$0 M</text>` + R(30, 54, 14, 3, T("gris"));
    const dhaka = R(120, 22, 38, 34, T("papel")) + `<polygon points="118,23 139,12 160,23" fill="${T("salsa")}"/>` + R(124, 30, 6, 6, T("ventana-noche")) + R(146, 30, 6, 6, T("ventana-noche")) + R(134, 40, 10, 16, T("madera")) + R(122, 58, 34, 8, T("panel")) + txt(124, 63.5, "CERRADO", T("salsa-clara"), 2.6) + txt(122, 20, "DHAKA", T("tinta"), 2.6);
    let sobres = ""; for (let i = 0; i < 12; i++) sobres += `<g class="sobre" opacity="0">${R(0, 0, 6, 4, T("papel"))}<polygon points="0,0 3,2 6,0" fill="${T("papel-sombra")}"/></g>`;
    let monedas = ""; if (fin) for (let i = 0; i < 5; i++) monedas += `<g class="moneda" opacity="0">${R(0, 0, 4, 4, T("oro"))}${R(1, 1, 2, 2, T("comal-claro"))}</g>`;
    const destinos = fin ? txt(62, 8, "MANILA", T("crema"), 2.6) + txt(62, 16, "COLOMBO", T("crema"), 2.6) + `<g class="ret" opacity="0">${R(60, 56, 46, 9, T("panel"))}${txt(62, 62, "30 RETENIDAS", T("comal-claro"), 2.6)}</g><g class="fan" opacity="0">${R(96, 10, 22, 8, T("papel"))}${txt(97, 15.5, "FANDATION?", T("salsa"), 1.9)}</g>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 0, 200, 3, T("piedra-oscura"))}${dhaka}</g>
      <g class="capa" data-f="0.7">${terminal}${destinos}</g>
      <g class="capa" data-f="1">${R(-20, 68, 200, 22, T("madera"))}${R(-20, 68, 200, 1, T("madera-clara"))}${R(14, 56, 46, 4, T("madera-clara"))}${R(16, 60, 3, 8, T("madera"))}${R(54, 60, 3, 8, T("madera"))}${sobres}${monedas}
        <g class="sujeto">${persona(pre + "-f", pal.analista)}</g></g>
      ${etiqueta(4, 80, "NUEVA YORK 2016", 64)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-f", 60, 40); p.st.dir = -1;
        const sob = [...el.querySelectorAll(".sobre")].map((g) => ({ g, x: 120, y: 30, on: false })), mon = [...el.querySelectorAll(".moneda")].map((g, i) => ({ g, x: 40, y: 34, tx: 70, ty: i === 4 ? 13 : 5 })), mt = el.querySelector(".mt"), ret = el.querySelector(".ret"), fan = el.querySelector(".fan");
        let n = 0, t0 = 300, fase = "llegan", tot = 0;
        if (REDUCIR) { p.paso(0, 16); mt.textContent = "$951 M"; if (fin) { ret.setAttribute("opacity", 1); fan.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          sob.forEach((o) => { if (o.on) { o.x += (36 - o.x) * Math.min(1, dt * 0.004); o.y += (40 - o.y) * Math.min(1, dt * 0.004) + Math.sin(t / 90) * 0.2; o.g.setAttribute("transform", `translate(${Math.round(o.x)} ${Math.round(o.y)})`); if (o.x < 38) { o.on = false; o.g.setAttribute("opacity", 0); } } });
          if (fase === "llegan" && t0 < 0) {
            const o = sob[n % sob.length]; o.x = 120; o.y = 28 + (n % 4) * 3; o.on = true; o.g.setAttribute("opacity", 1); n++; tot = Math.min(951, Math.round(n * 951 / 35)); mt.textContent = `$${tot} M`; t0 = 160;
            if (n >= 35) { p.reaccion("?"); fase = fin ? "pagan" : "espera"; t0 = fin ? 1000 : 3000; }
          } else if (fase === "pagan" && t0 < 0) { mon.forEach((m) => { m.x = 40; m.y = 34; m.g.setAttribute("opacity", 1); }); fase = "vuelan"; t0 = 1800; }
          else if (fase === "vuelan") {
            mon.forEach((m) => { m.x += (m.tx - m.x) * Math.min(1, dt * 0.003); m.y += (m.ty - m.y) * Math.min(1, dt * 0.003); m.g.setAttribute("transform", `translate(${Math.round(m.x)} ${Math.round(m.y)})`); });
            if (t0 < 0) { fan.style.opacity = 1; golpe(fan, { escena: E, alto: 6 }); mon[4].tx = 40; mon[4].ty = 34; ret.style.opacity = 1; golpe(ret, { escena: E, alto: 8 }); p.reaccion("!"); fase = "fin"; t0 = 3400; }
          }
          else if (fase === "fin") { const m = mon[4]; m.x += (m.tx - m.x) * Math.min(1, dt * 0.003); m.y += (m.ty - m.y) * Math.min(1, dt * 0.003); m.g.setAttribute("transform", `translate(${Math.round(m.x)} ${Math.round(m.y)})`); if (t0 < 0) { mon.forEach((q, i) => { q.g.setAttribute("opacity", 0); q.tx = 70; q.ty = i === 4 ? 13 : 5; }); ret.style.opacity = 0; fan.style.opacity = 0; fase = "espera"; t0 = 200; } }
          else if (fase === "espera" && t0 < 0) { n = 0; mt.textContent = "$0 M"; fase = "llegan"; t0 = 600; }
        });
      },
    };
  }

  const FABRICAS = { observatorio: (m) => observatorio("o" + m[0], m), uci: (m) => uci("u" + m[0], m), fed: (m) => fed("f" + m[0], m) };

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

