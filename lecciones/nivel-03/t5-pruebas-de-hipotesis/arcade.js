// Capa arcade de «Pruebas de hipótesis»: Rothamsted, Londres 1710, la estreptoquinasa, la vacuna de 1954 y el CERN.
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


  // ---------- escenas de esta lección: el té de Rothamsted, los bautizos de Londres, la estreptoquinasa, la vacuna de 1954 y el CERN ----------
  const llego = (p) => Math.abs(p.st.meta - p.st.x) < 0.6;
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const suave = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const VERDE = "var(--teal-dark)", VERDE2 = "var(--teal)", LIMA = "var(--lime)";
  const lentes = R(5, 5, 3, 1, T("negro")) + R(8, 6, 1, 1, T("negro")) + R(9, 5, 3, 1, T("negro"));
  const pal = {
    fisher: { saco: T("cafe"), sacoLuz: T("madera-clara"), sacoSom: T("cafe-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), extra: lentes + R(5, 8, 6, 2, T("cafe-oscuro")) + R(6, 10, 4, 1, T("cafe-oscuro")) },
    bristol: { saco: T("morado-claro"), sacoLuz: T("rosa"), sacoSom: T("morado"), pant: T("piel"), pantSom: T("piel"), pelo: T("cafe"), falda: T("morado"), sombrero: T("rosa-oscuro"), sombreroLuz: T("rosa") },
    arbuthnot: { saco: T("anil-gris"), sacoLuz: T("anil"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema"), extra: R(3, 4, 2, 7, T("crema")) + R(11, 4, 2, 7, T("crema")) },
    medico: { saco: T("blanco"), sacoLuz: T("blanco"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("negro"), extra: lentes },
    enfermera: { saco: T("blanco"), sacoLuz: T("blanco"), sacoSom: T("crema-suave"), pant: T("piel"), pantSom: T("piel"), pelo: T("cafe"), falda: T("blanco"), sombrero: T("blanco"), sombreroLuz: T("crema") },
    fisica: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("piel"), pantSom: T("piel"), pelo: T("negro"), falda: T("tinta") },
    fisico: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
  };
  // Niño o voluntario pequeño de 6 x 15, con su sombra.
  const ROPAS = [T("salsa"), T("anil"), T("comal"), T("morado-claro"), T("vidrio"), T("rosa"), T("madera-clara"), T("anil-gris")], PELOS = [T("negro"), T("cafe-oscuro"), T("comal"), T("crema-suave")];
  const nino = (i, cls = "nino") => `<g class="${cls}" data-i="${i}"><g>${R(1, 1, 4, 4, T("piel"))}${R(1, 0, 4, 1, PELOS[i % 4])}${R(1, 1, 1, 2, PELOS[i % 4])}${R(2, 3, 1, 1, T("negro"))}${R(4, 3, 1, 1, T("negro"))}${R(0, 5, 6, 5, ROPAS[i % 8])}${R(1, 10, 2, 4, T("traje"))}${R(4, 10, 1, 4, T("traje"))}</g>${R(0, 14, 6, 1, T("sombra"), 'opacity=".45"')}</g>`;
  const cartel = (cls, x, y, w, s, size = 4.4) => `<g class="${cls}" opacity="0">${R(x, y, w, 12, T("tinta"))}${R(x, y, w, 1, T("comal"))}${R(x, y + 11, w, 1, T("comal"))}${R(x + 2, y + 2, 1, 1, T("oro"))}${R(x + w - 3, y + 2, 1, 1, T("oro"))}${txt(x + w / 2, y + 8, s, T("comal-claro"), size, 'text-anchor="middle"')}</g>`;

  // 1 · Rothamsted, hacia 1920: Fisher sirve 8 tazas (unas con leche primero), las baraja; Bristol las prueba y las separa; se revelan 8 aciertos.
  function te(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("vidrio"), T("luz"), -10, 42);
    const pasto = pat(`${pre}-pa`, VERDE, VERDE2, 3);
    const casa = R(96, 18, 50, 24, T("ladrillo")) + R(96, 18, 50, 1, T("rosa-oscuro")) + R(100, 10, 12, 8, T("ladrillo")) + R(130, 10, 12, 8, T("ladrillo")) + R(99, 8, 14, 2, T("cafe-oscuro")) + R(129, 8, 14, 2, T("cafe-oscuro")) + [0, 1, 2, 3, 4].map((k) => R(100 + k * 9, 26, 4, 6, T("ventana"))).join("") + R(118, 33, 6, 9, T("cafe-oscuro"));
    const arbol = (x, h) => R(x, 42 - h, 3, h, T("cafe")) + R(x - 7, 30 - h, 17, 12, VERDE) + R(x - 5, 26 - h, 13, 5, VERDE2) + R(x - 9, 34 - h, 4, 6, VERDE);
    const mesa = R(22, 56, 116, 3, T("blanco")) + R(22, 59, 116, 7, T("papel")) + R(22, 65, 116, 1, T("papel-sombra")) + R(26, 66, 3, 10, T("madera")) + R(131, 66, 3, 10, T("madera"));
    let tazas = ""; for (let i = 0; i < 8; i++) tazas += `<g class="taza" data-i="${i}">${R(0, 0, 5, 5, T("blanco"))}${R(0, 0, 5, 1, T("crema"))}${R(5, 1, 1, 2, T("blanco"))}${R(-1, 5, 7, 1, T("papel-sombra"))}<rect class="liq" x="1" y="1" width="3" height="1" fill="${T("vacio")}"/><g class="marca" opacity="0">${R(1, -8, 4, 5, T("salsa"))}${R(1, -3, 1, 3, T("cafe-oscuro"))}</g><g class="ok" opacity="0">${R(0, -16, 6, 6, T("crema"))}${R(1, -12, 1, 1, VERDE)}${R(2, -11, 1, 1, VERDE)}${R(3, -12, 1, 1, VERDE)}${R(4, -13, 1, 1, VERDE)}</g></g>`;
    const svg = `<defs>${c.defs}${pasto}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 60, T("vidrio"))}${c.rects}${R(20, 6, 8, 8, T("luz"))}${R(18, 8, 12, 4, T("luz"))}${casa}${R(-20, 40, 200, 6, VERDE)}</g>
      <g class="capa" data-f="0.6">${arbol(10, 6)}${arbol(78, 2)}${arbol(156, 4)}${R(-20, 42, 200, 10, VERDE)}${R(-20, 42, 200, 1, VERDE2)}</g>
      <g class="capa" data-f="1">${R(-20, 50, 200, 50, `url(#${pre}-pa)`)}
        <g class="sujeto">${persona(pre + "-f", pal.fisher)}${persona(pre + "-b", pal.bristol)}</g>
        ${mesa}<g class="tazas">${tazas}</g><rect class="chorro" x="0" y="38" width="1" height="12" fill="${T("blanco")}" opacity="0"/>
        ${cartel("cartel", 46, 26, 68, fin ? "8 DE 8" : "? DE 8")}</g>
      ${etiqueta(4, 4, "ROTHAMSTED", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const f = animarPersona(el, pre + "-f", 4, 30), b = animarPersona(el, pre + "-b", 140, 30);
        const tazas = [...el.querySelectorAll(".taza")], chorro = el.querySelector(".chorro"), cartelEl = el.querySelector(".cartel");
        const X = (pos) => 30 + pos * 13;
        let pos = tazas.map((_, i) => i), leche = [];
        const coloca = () => tazas.forEach((t, i) => t.setAttribute("transform", `translate(${X(pos[i])} 51)`));
        coloca();
        const liq = (i, color) => tazas[i].querySelector(".liq").setAttribute("fill", color);
        if (REDUCIR) { f.paso(0, 16); b.paso(0, 16); tazas.forEach((t, i) => { liq(i, T("madera-clara")); if (fin) t.querySelector(".ok").setAttribute("opacity", 1); }); cartelEl.setAttribute("opacity", 1); return; }
        let fase = "inicio", t0 = 600, k = 0, swap = null, nSwap = 0;
        const reiniciar = () => {
          const orden = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5); leche = tazas.map((_, i) => orden.indexOf(i) < 4);
          tazas.forEach((t, i) => { liq(i, T("vacio")); t.querySelector(".marca").setAttribute("opacity", 0); t.querySelector(".ok").setAttribute("opacity", 0); });
          cartelEl.style.opacity = 0; cartelEl.setAttribute("opacity", 0); k = 0;
        };
        const tazaEn = (p) => pos.indexOf(p);
        E.loop((t, dt) => {
          f.paso(t, dt); b.paso(t, dt); t0 -= dt;
          if (fase === "inicio" && t0 < 0) { reiniciar(); fase = "va"; f.ir(X(0) - 12); }
          else if (fase === "va" && llego(f)) { fase = "sirve1"; t0 = 260; const i = tazaEn(k); chorro.setAttribute("x", X(k) + 2); chorro.setAttribute("fill", leche[i] ? T("blanco") : T("cafe")); chorro.setAttribute("opacity", 1); liq(i, leche[i] ? T("blanco") : T("cafe")); }
          else if (fase === "sirve1" && t0 < 0) { fase = "sirve2"; t0 = 260; const i = tazaEn(k); chorro.setAttribute("fill", leche[i] ? T("cafe") : T("blanco")); }
          else if (fase === "sirve2" && t0 < 0) { chorro.setAttribute("opacity", 0); liq(tazaEn(k), T("madera-clara")); k++; if (k < 8) { fase = "va"; f.ir(X(k) - 12); } else { fase = "baraja"; f.ir(4); nSwap = 0; swap = null; } }
          else if (fase === "baraja") {
            if (!swap) { const a = ri(0, 7); let c2 = ri(0, 7); if (c2 === a) c2 = (a + 3) % 8; swap = { a, c: c2, pa: pos[a], pc: pos[c2], k: 0 }; }
            swap.k += dt / 420; const kk = Math.min(1, swap.k), s = suave(kk);
            tazas[swap.a].setAttribute("transform", `translate(${Math.round(lerp(X(swap.pa), X(swap.pc), s))} ${51 - Math.round(Math.sin(kk * Math.PI) * 7)})`);
            tazas[swap.c].setAttribute("transform", `translate(${Math.round(lerp(X(swap.pc), X(swap.pa), s))} 51)`);
            if (kk >= 1) { pos[swap.a] = swap.pc; pos[swap.c] = swap.pa; coloca(); swap = null; nSwap++; if (nSwap >= 4) { fase = "prueba"; k = 7; b.ir(X(7) + 5); } }
          } else if (fase === "prueba" && llego(b)) { fase = "sorbo"; t0 = 420; const i = tazaEn(k); if (tazas[i].animate) tazas[i].animate([{ transform: `translate(${X(k)}px,51px)` }, { transform: `translate(${X(k)}px,46px)` }, { transform: `translate(${X(k)}px,51px)` }], { duration: 400, easing: "steps(5,end)" }); }
          else if (fase === "sorbo" && t0 < 0) { const i = tazaEn(k); if (leche[i]) { const m = tazas[i].querySelector(".marca"); m.setAttribute("opacity", 1); pop(m); b.reaccion("!"); } k--; if (k >= 0) { fase = "prueba"; b.ir(X(k) + 5); } else { fase = "revela"; k = 0; t0 = 500; b.ir(140); } }
          else if (fase === "revela" && t0 < 0) { if (fin && k < 8) { const o = tazas[tazaEn(k)].querySelector(".ok"); o.setAttribute("opacity", 1); pop(o); k++; t0 = 170; } else { fase = "cartel"; t0 = 3400; golpe(cartelEl, { escena: E, alto: 12 }); f.reaccion("?"); } }
          else if (fase === "cartel" && t0 < 0) { fase = "inicio"; t0 = 300; }
        });
      },
    };
  }

  // 2 · Londres, 1710: el año corre de 1629 a 1710; cada año se dibuja una columna real (niños menos niñas) en el pizarrón y la moneda gira. 82 de 82.
  const ARB_M = [5218, 4858, 4422, 4994, 5158, 5035, 5106, 4917, 4703, 5359, 5366, 5518, 5470, 5460, 4793, 4107, 4047, 3768, 3796, 3363, 3079, 2890, 3231, 3220, 3196, 3441, 3655, 3668, 3396, 3157, 3209, 3724, 4748, 5216, 5411, 6041, 5114, 4678, 5616, 6073, 6506, 6278, 6449, 6443, 6073, 6113, 6058, 6552, 6423, 6568, 6247, 6548, 6822, 6909, 7577, 7575, 7484, 7575, 7737, 7487, 7604, 7909, 7662, 7602, 7676, 6985, 7263, 7632, 8062, 8426, 7911, 7578, 8102, 8031, 7765, 6113, 8366, 7952, 8379, 8239, 7840, 7640];
  const ARB_F = [4683, 4457, 4102, 4590, 4839, 4820, 4928, 4605, 4457, 4952, 4784, 5332, 5200, 4910, 4617, 3997, 3919, 3395, 3536, 3181, 2746, 2722, 2840, 2908, 2959, 3179, 3349, 3382, 3289, 3013, 2781, 3247, 4107, 4803, 4881, 5681, 4858, 4319, 5322, 5560, 5829, 5719, 6061, 6120, 5822, 5738, 5717, 5847, 6203, 6033, 6041, 6299, 6533, 6744, 7158, 7127, 7246, 7119, 7214, 7101, 7167, 7302, 7392, 7316, 7483, 6647, 6713, 7229, 7767, 7626, 7452, 7061, 7514, 7656, 7683, 5738, 7779, 7417, 7687, 7623, 7380, 7288];
  function bautizos(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("morado"), T("rosa-oscuro"), -10, 50);
    const piedra = pat(`${pre}-pi`, T("piedra-oscura"), T("piedra"), 3);
    const cupula = R(112, 34, 44, 16, T("tinta")) + R(118, 26, 32, 8, T("tinta")) + R(121, 22, 26, 4, T("tinta")) + R(123, 19, 22, 3, T("tinta")) + R(126, 16, 16, 3, T("tinta")) + R(130, 14, 8, 2, T("tinta")) + R(133, 8, 2, 6, T("tinta")) + R(131, 10, 6, 1, T("tinta")) + [0, 1, 2, 3, 4].map((k) => R(120 + k * 6, 28, 2, 4, T("ventana"), 'opacity=".7"')).join("");
    const techos = R(-20, 40, 200, 10, T("sombra")) + R(4, 34, 10, 6, T("sombra")) + R(30, 36, 8, 4, T("sombra")) + R(60, 32, 6, 8, T("sombra")) + R(90, 30, 3, 10, T("sombra")) + R(88, 28, 7, 2, T("sombra"));
    let ejes = ""; for (let i = 0; i <= 8; i++) ejes += R(8 + i * 10, 47, 1, 1, T("crema-suave"));
    const pizarron = R(4, 6, 90, 46, T("madera")) + R(6, 8, 86, 42, T("tinta")) + R(8, 46, 82, 1, T("crema-suave")) + ejes + txt(9, 14, "NINOS - NINAS", T("crema-suave"), 2.8, "") + txt(90, 14, "1629", T("comal-claro"), 3.4, 'class="anio" text-anchor="end"') + txt(90, 20, "0/82", T("crema"), 2.8, 'class="van" text-anchor="end"');
    const escritorio = R(98, 62, 58, 3, T("madera-clara")) + R(98, 65, 58, 10, T("madera")) + R(98, 75, 58, 1, T("cafe-oscuro")) + R(106, 56, 26, 6, T("papel")) + R(118, 56, 1, 6, T("papel-sombra")) + R(108, 58, 8, 1, T("papel-sombra")) + R(120, 58, 9, 1, T("papel-sombra")) + R(108, 60, 7, 1, T("papel-sombra")) + `<g class="pluma">${R(136, 50, 1, 8, T("crema"))}${R(135, 50, 2, 3, T("blanco"))}</g>` + R(140, 58, 4, 4, T("tinta"));
    const svg = `<defs>${c.defs}${piedra}</defs>
      <g class="capa" data-f="0.25">${R(-20, -10, 200, 70, T("morado"))}${c.rects}${R(150, 8, 5, 5, T("crema"))}${techos}${cupula}</g>
      <g class="capa" data-f="0.6">${R(-20, 50, 200, 30, `url(#${pre}-pi)`)}${R(-20, 50, 200, 1, T("piedra"))}${pizarron}<g class="cols"></g></g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 20, T("cafe-oscuro"))}
        <g class="sujeto">${persona(pre + "-a", pal.arbuthnot)}</g>${escritorio}
        <g class="moneda" transform="translate(140 30)">${R(0, 0, 6, 6, T("oro"))}${R(1, 1, 4, 4, T("comal-claro"))}${R(2, 2, 2, 2, T("oro"))}</g>
        ${cartel("cartel", 14, 22, 70, fin ? "ARTE, NO AZAR" : "82 DE 82", fin ? 3.8 : 4.4)}</g>
      ${etiqueta(100, 80, "LONDRES 1710", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", 114, 34);
        const cols = el.querySelector(".cols"), anio = el.querySelector(".anio"), van = el.querySelector(".van"), moneda = el.querySelector(".moneda"), cartelEl = el.querySelector(".cartel"), pluma = el.querySelector(".pluma");
        const columna = (i) => { const h = Math.max(1, Math.round((ARB_M[i] - ARB_F[i]) / 800 * 26)); cols.insertAdjacentHTML("beforeend", R(8 + i, 46 - h, 1, h, i % 2 ? T("comal") : T("comal-claro"))); return cols.lastChild; };
        if (REDUCIR) { a.paso(0, 16); for (let i = 0; i < 82; i++) columna(i); anio.textContent = "1710"; van.textContent = "82/82"; cartelEl.setAttribute("opacity", 1); return; }
        let i = 0, t0 = 700, fase = "corre", giro = 0;
        E.loop((t, dt) => {
          a.paso(t, dt); t0 -= dt; giro += dt;
          const w = Math.abs(Math.cos(giro / 90)) * 6;
          moneda.setAttribute("transform", `translate(${Math.round(140 + (6 - w) / 2)} ${30 - Math.round(Math.abs(Math.sin(giro / 300)) * 6)}) scale(${Math.max(0.2, w / 6).toFixed(2)} 1)`);
          pluma.setAttribute("transform", `translate(${Math.floor(t / 120) % 2} ${Math.floor(t / 180) % 2})`);
          if (fase === "corre" && t0 < 0) {
            const col = columna(i); if (col.animate) col.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
            i++; anio.textContent = String(1628 + i); van.textContent = `${i}/82`; t0 = 150;
            if (i % 20 === 0) a.reaccion("!");
            if (i >= 82) { fase = "cartel"; t0 = 3800; golpe(cartelEl, { escena: E, alto: 12 }); a.reaccion(fin ? "!" : "?"); }
          } else if (fase === "cartel" && t0 < 0) { cols.replaceChildren(); i = 0; fase = "corre"; t0 = 400; cartelEl.style.opacity = 0; cartelEl.setAttribute("opacity", 0); }
        });
      },
    };
  }

  // 3 · Hospital, 1959–1988: el monitor late, gotea el suero; caen 33 ensayos al escritorio, casi todos con sello NS. En 1973, juntos ya se nota.
  const ESTREP = [[1959, 0], [1963, 0], [1969, 0], [1971, 1], [1971, 0], [1971, 0], [1973, 0], [1973, 1], [1974, 0], [1975, 0], [1975, 0], [1976, 0], [1976, 0], [1977, 1], [1977, 0], [1977, 0], [1977, 0], [1977, 0], [1979, 0], [1986, 0], [1986, 1], [1986, 0], [1986, 0], [1986, 0], [1986, 0], [1986, 0], [1987, 0], [1987, 1], [1987, 0], [1988, 0], [1988, 0], [1988, 1], [1988, 0]];
  function infarto(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("noche"), T("ventana-noche"), 6, 30, 70, 96);
    const pared = pat(`${pre}-pa`, T("anil-gris"), T("gris"), 3);
    const monitor = R(8, 12, 34, 22, T("gris")) + R(10, 14, 30, 18, T("negro")) + R(24, 34, 2, 6, T("gris")) + R(20, 40, 10, 2, T("gris"));
    let traza = ""; for (let k = 0; k < 28; k++) traza += `<rect class="tz" x="${11 + k}" y="23" width="1" height="1" fill="${LIMA}"/>`;
    const cama = R(4, 58, 60, 4, T("blanco")) + R(4, 62, 60, 3, T("gris")) + R(6, 65, 2, 11, T("gris")) + R(60, 65, 2, 11, T("gris")) + R(4, 50, 3, 12, T("gris")) + R(8, 54, 12, 4, T("blanco")) + R(10, 51, 6, 5, T("piel")) + R(10, 51, 6, 1, T("cafe-oscuro")) + R(18, 55, 44, 4, T("anil")) + R(18, 55, 44, 1, T("vidrio"));
    const suero = R(68, 12, 1, 64, T("gris")) + R(64, 12, 9, 1, T("gris")) + R(65, 14, 7, 10, T("vidrio"), 'opacity=".8"') + R(66, 18, 5, 6, T("crema"), 'opacity=".7"') + txt(68.5, 22.5, "SK", T("tinta"), 2.2, 'text-anchor="middle"') + R(67, 24, 3, 5, T("vidrio")) + `<rect class="gota" x="68" y="25" width="1" height="1" fill="${T("blanco")}"/>` + R(68, 29, 1, 26, T("vidrio"), 'opacity=".6"');
    const ventana = R(70, 4, 28, 28, T("madera")) + R(72, 6, 24, 24, T("noche")) + R(83, 6, 2, 24, T("madera"));
    const escritorio = R(96, 62, 60, 3, T("madera-clara")) + R(96, 65, 60, 11, T("madera")) + R(100, 65, 1, 11, T("cafe-oscuro"));
    const calendario = R(130, 8, 24, 16, T("papel")) + R(130, 8, 24, 4, T("salsa")) + txt(142, 21, "1959", T("tinta"), 4, 'class="anio" text-anchor="middle"');
    const svg = `<defs>${c.defs}${pared}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 110, `url(#${pre}-pa)`)}${R(72, 6, 24, 24, T("noche"))}${c.rects}${R(88, 9, 3, 3, T("crema"))}</g>
      <g class="capa" data-f="0.6">${ventana}${monitor}${traza}${calendario}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 20, T("piedra-oscura"))}${R(-20, 76, 200, 1, T("piedra"))}${cama}${suero}
        <g class="sujeto">${persona(pre + "-m", pal.medico)}</g>${escritorio}<g class="pila"></g>
        <g class="sello" opacity="0">${R(0, 0, 13, 8, T("crema"))}<text class="st" x="6.5" y="6" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("salsa")}">NS</text></g>
        <g class="revista" opacity="0">${R(0, 0, 14, 2, T("papel"))}${R(0, 0, 2, 2, T("salsa"))}</g>
        ${cartel("cartel", 72, 36, 82, fin ? "JUNTOS: SI SE NOTA" : "1973: Y AHORA?", 3.4)}</g>
      ${etiqueta(4, 80, "1959-1988", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const m = animarPersona(el, pre + "-m", 136, 40);
        const tz = [...el.querySelectorAll(".tz")], gota = el.querySelector(".gota"), pila = el.querySelector(".pila"), sello = el.querySelector(".sello"), st = el.querySelector(".st"), revista = el.querySelector(".revista"), anio = el.querySelector(".anio"), cartelEl = el.querySelector(".cartel");
        const latido = (k) => { const ph = k % 28; return ph === 10 ? -5 : ph === 11 ? 4 : ph === 12 ? -2 : ph === 9 ? 1 : 0; };
        if (REDUCIR) { m.paso(0, 16); ESTREP.slice(0, fin ? ESTREP.length : 8).forEach((_, i) => pila.insertAdjacentHTML("beforeend", R(102, 61 - i, 14, 1, i % 2 ? T("papel") : T("crema-suave")))); anio.textContent = fin ? "1988" : "1973"; cartelEl.setAttribute("opacity", 1); return; }
        let i = 0, fase = "cae", k = 0, t0 = 600, fase2 = 0;
        E.loop((t, dt) => {
          m.paso(t, dt);
          const off = Math.floor(t / 60);
          tz.forEach((r, j) => r.setAttribute("y", 23 + latido(j + off)));
          gota.setAttribute("y", 25 + (Math.floor(t / 120) % 4));
          t0 -= dt;
          if (fase === "cae" && t0 < 0) {
            k += dt / 340; const kk = Math.min(1, k);
            revista.setAttribute("opacity", 1); revista.setAttribute("transform", `translate(102 ${Math.round(lerp(-6, 60 - i, kk * kk))})`);
            if (kk >= 1) {
              revista.setAttribute("opacity", 0);
              pila.insertAdjacentHTML("beforeend", `<g>${R(102, 60 - i, 14, 1, i % 2 ? T("papel") : T("crema-suave"))}${R(102, 60 - i, 1, 1, ESTREP[i][1] ? VERDE2 : T("salsa"))}</g>`);
              anio.textContent = String(ESTREP[i][0]);
              st.textContent = ESTREP[i][1] ? "SI" : "NS"; st.setAttribute("fill", ESTREP[i][1] ? VERDE : T("salsa"));
              sello.setAttribute("transform", `translate(118 ${Math.max(20, 52 - i)})`); sello.setAttribute("opacity", 1); pop(sello);
              m.reaccion(ESTREP[i][1] ? "!" : "?");
              fase = "sello"; t0 = 330; k = 0;
            }
          } else if (fase === "sello" && t0 < 0) {
            sello.setAttribute("opacity", 0); i++;
            if (i === 8 && fase2 === 0) { fase = fin ? "juntos" : "fin"; fase2 = 1; t0 = fin ? 2200 : 3200; golpe(cartelEl, { escena: E, alto: 10 }); m.reaccion(fin ? "!" : "?"); }
            else if (i >= ESTREP.length) { fase = "fin"; t0 = 2600; }
            else { fase = "cae"; t0 = 60; }
          } else if (fase === "juntos" && t0 < 0) { cartelEl.style.opacity = 0; cartelEl.setAttribute("opacity", 0); fase = "cae"; t0 = 60; }
          else if (fase === "fin" && t0 < 0) { cartelEl.style.opacity = 0; cartelEl.setAttribute("opacity", 0); pila.replaceChildren(); i = 0; fase2 = 0; fase = "cae"; t0 = 500; anio.textContent = "1959"; }
        });
      },
    };
  }

  // 4 · Estados Unidos, 1954: la fila de niños avanza a la mesa de la enfermera; el contador corre hasta 1,829,916 y en dos tableros aparecen los casos, raros: más en el de placebo.
  function vacuna(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("anil"), T("vidrio"), -10, 44);
    const escuela = R(6, 14, 62, 32, T("ladrillo")) + R(6, 14, 62, 1, T("rosa-oscuro")) + R(28, 6, 18, 8, T("ladrillo")) + R(26, 5, 22, 2, T("cafe-oscuro")) + R(34, 8, 6, 4, T("crema")) + R(36, 9, 1, 2, T("tinta")) + [0, 1, 2, 3, 4, 5].map((k) => R(10 + k * 9, 20, 5, 7, T("vidrio"))).join("") + [0, 1, 2, 3, 4, 5].map((k) => k === 2 || k === 3 ? "" : R(10 + k * 9, 32, 5, 7, T("vidrio"))).join("") + R(32, 32, 10, 14, T("cafe-oscuro")) + R(24, 28, 26, 3, T("papel")) + txt(37, 30.6, "ESCUELA", T("tinta"), 2.2, 'text-anchor="middle"');
    const tablero = (x, nom) => R(x, 4, 28, 26, T("sombra")) + R(x + 1, 5, 26, 18, T("tinta")) + txt(x + 14, 28, nom, T("crema"), 2.6, 'text-anchor="middle"');
    const mesa = R(104, 60, 30, 3, T("blanco")) + R(104, 63, 30, 5, T("papel")) + R(106, 68, 2, 8, T("gris")) + R(130, 68, 2, 8, T("gris")) + R(108, 56, 2, 4, T("vidrio")) + R(112, 56, 2, 4, T("vidrio")) + R(116, 57, 2, 3, T("vidrio"));
    let ninos = ""; for (let i = 0; i < 6; i++) ninos += nino(i);
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 70, T("anil"))}${c.rects}${R(150, 40, 20, 8, VERDE)}${escuela}${R(74, 20, 3, 26, T("cafe"))}${R(66, 12, 19, 10, VERDE)}${R(68, 9, 15, 4, VERDE2)}</g>
      <g class="capa" data-f="0.6">${R(-20, 44, 200, 6, VERDE)}${tablero(96, "VACUNA")}${tablero(128, "PLACEBO")}<g class="casos-v"></g><g class="casos-p"></g>
        ${R(96, 32, 60, 9, T("panel"))}${R(96, 32, 60, 1, T("anil-gris"))}${txt(126, 38.6, fin ? "NINOS 0" : "NINOS ?", T("comal-claro"), 3, 'class="cont" text-anchor="middle"')}</g>
      <g class="capa" data-f="1">${R(-20, 50, 200, 50, T("piedra"))}${R(-20, 50, 200, 1, T("crema-suave"))}${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => R(k * 24 - 8, 62, 14, 1, T("piedra-oscura"))).join("")}
        ${ninos}<g class="sujeto">${persona(pre + "-e", pal.enfermera)}</g>${mesa}<g class="brillo" opacity="0">${R(0, 0, 1, 1, T("blanco"))}${R(-1, 1, 3, 1, T("luz"))}${R(0, 2, 1, 1, T("blanco"))}</g>
        ${fin ? cartel("cartel", 20, 66, 120, "57 CONTRA 16 POR 100,000", 3.6) : ""}</g>
      ${etiqueta(4, 4, "EE.UU. 1954", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const enf = animarPersona(el, pre + "-e", 120, 32);
        const SLOT = (k) => 96 - k * 13;
        const ninos = [...el.querySelectorAll(".nino")].map((g, i) => ({ g, x: SLOT(i), meta: SLOT(i), salta: 0 }));
        let orden = ninos.map((_, i) => i);
        const cv = el.querySelector(".casos-v"), cp = el.querySelector(".casos-p"), cont = el.querySelector(".cont"), brillo = el.querySelector(".brillo"), cartelEl = el.querySelector(".cartel");
        const caso = (g, x0) => { g.insertAdjacentHTML("beforeend", R(x0 + 2 + ri(0, 23), 6 + ri(0, 15), 1, 1, T("salsa"))); const r = g.lastChild; if (r.animate) r.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 400, easing: "steps(4,end)" }); };
        const pon = (n) => n.g.setAttribute("transform", `translate(${Math.round(n.x)} ${52 - Math.round(n.salta)}) scale(1.4)`);
        ninos.forEach(pon);
        const TOTAL = 1829916;
        if (REDUCIR) { enf.paso(0, 16); if (fin) { for (let k = 0; k < 6; k++) caso(cv, 96); for (let k = 0; k < 20; k++) caso(cp, 128); cont.textContent = "NINOS " + TOTAL.toLocaleString("en-US"); cartelEl.setAttribute("opacity", 1); } return; }
        let n = 0, tv = 0, tp = 0, fase = "fila", t0 = 0, cola = "atiende", tc = 600;
        E.loop((t, dt) => {
          enf.paso(t, dt); t0 -= dt; tc -= dt;
          if (!fin) { /* antes: la fila avanza; ni conteo final ni casos */ }
          else if (fase === "fila") {
            n = Math.min(TOTAL, n + dt * 120); cont.textContent = "NINOS " + Math.round(n).toLocaleString("en-US");
            tp -= dt; tv -= dt;
            if (tp < 0) { caso(cp, 128); tp = 600 + Math.random() * 500; }
            if (tv < 0) { caso(cv, 96); tv = 2000 + Math.random() * 1800; }
            if (n >= TOTAL) { fase = "cartel"; t0 = 3600; golpe(cartelEl, { escena: E, alto: 12 }); enf.reaccion("!"); }
          } else if (fase === "cartel" && t0 < 0) { cv.replaceChildren(); cp.replaceChildren(); n = 0; fase = "fila"; cartelEl.style.opacity = 0; cartelEl.setAttribute("opacity", 0); }
          // la fila: el primero recibe la vacuna (destello), sale por la derecha y vuelve al final; los demás avanzan un lugar
          if (cola === "atiende" && tc < 0) {
            if (!brillo.dataset.on) { brillo.dataset.on = "1"; brillo.setAttribute("transform", "translate(104 49)"); brillo.setAttribute("opacity", 1); pop(brillo); tc = 450; }
            else { delete brillo.dataset.on; brillo.setAttribute("opacity", 0); cola = "avanza"; ninos[orden[0]].meta = 176; orden.slice(1).forEach((i, k) => (ninos[i].meta = SLOT(k))); }
          }
          ninos.forEach((o) => {
            const dx = o.meta - o.x;
            if (Math.abs(dx) > 0.3) { o.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.035); o.salta = Math.floor(o.x / 3) % 2; } else { o.x = o.meta; o.salta = 0; }
            pon(o);
          });
          if (cola === "avanza") {
            const fuera = ninos[orden[0]];
            if (fuera.x >= 175) { fuera.x = -14; fuera.meta = SLOT(orden.length - 1); orden = [...orden.slice(1), orden[0]]; }
            if (ninos.every((o) => o.x === o.meta)) { cola = "atiende"; tc = 250; }
          }
        });
      },
    };
  }

  // 5 · CERN, 2012: el detector, choques en el centro y un histograma que va mostrando su joroba; el contador de sigmas sube hasta 5 y estalla el anuncio.
  function cern(pre, modo) {
    const fin = modo === "despues";
    const roca = pat(`${pre}-ro`, T("tinta"), T("pared"), 3);
    const anillo = (x, y, w, h, color) => R(x + 4, y, w - 8, h, color) + R(x, y + 4, w, h - 8, color) + R(x + 2, y + 2, w - 4, h - 4, color);
    const detector = anillo(22, 18, 52, 52, T("anil-gris")) + anillo(26, 22, 44, 44, T("sombra")) + anillo(28, 24, 40, 40, T("comal")) + anillo(32, 28, 32, 32, T("tinta")) + anillo(34, 30, 28, 28, T("salsa")) + anillo(38, 34, 20, 20, T("tinta")) + anillo(40, 36, 16, 16, T("vidrio")) + anillo(43, 39, 10, 10, T("tinta")) +
      [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k / 8) * Math.PI * 2; return R(Math.round(48 + Math.cos(a) * 22) - 1, Math.round(44 + Math.sin(a) * 22) - 1, 3, 3, T("oro")); }).join("") + R(-20, 43, 140, 2, T("gris")) + R(-20, 43, 140, 1, T("crema-suave"));
    const andamio = R(4, 10, 2, 66, T("comal")) + R(88, 10, 2, 66, T("comal")) + [0, 1, 2, 3].map((k) => R(4, 16 + k * 16, 86, 1, T("comal"), 'opacity=".7"')).join("");
    let barras = ""; for (let k = 0; k < 20; k++) barras += `<rect class="hb" x="${109 + k * 2}" y="30" width="1" height="8" fill="${T("vidrio")}"/>`;
    const pantalla = R(102, 4, 54, 38, T("sombra")) + R(104, 6, 50, 34, T("panel")) + R(108, 38, 42, 1, T("crema-suave")) + barras + txt(110, 12, "GeV 110-150", T("crema-suave"), 2.4, "") + txt(151, 12.6, "0σ", T("comal-claro"), 4, 'class="sg" text-anchor="end"');
    let chispas = ""; for (let k = 0; k < 10; k++) chispas += R(0, 0, 1, 1, k % 2 ? T("luz") : T("blanco"), 'class="ch" opacity="0"');
    let haces = ""; for (let k = 0; k < 4; k++) haces += R(0, 43, 2, 2, T("luz"), 'class="hz" opacity="0"');
    const svg = `<defs>${pat(`${pre}-ro`, T("tinta"), T("pared"), 3)}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 110, `url(#${pre}-ro)`)}${R(-20, -10, 200, 4, T("sombra"))}${[20, 60, 100, 140].map((x) => R(x, -6, 10, 3, T("luz"), 'opacity=".5"')).join("")}</g>
      <g class="capa" data-f="0.6">${andamio}${detector}${haces}${chispas}${pantalla}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 20, T("gris"))}${R(-20, 76, 200, 1, T("anil-gris"))}
        <g class="sujeto">${persona(pre + "-g", pal.fisica)}${persona(pre + "-i", pal.fisico)}</g>
        ${cartel("cartel", 24, 56, 64, fin ? "5 SIGMAS" : "EXCESO?", 4.6)}</g>
      ${etiqueta(4, 80, "CERN 2012", 42)}`;
    return {
      svg,
      iniciar(el, E) {
        const g = animarPersona(el, pre + "-g", 110, 48), inc = animarPersona(el, pre + "-i", 132, 48);
        const hb = [...el.querySelectorAll(".hb")], sg = el.querySelector(".sg"), ch = [...el.querySelectorAll(".ch")], hz = [...el.querySelectorAll(".hz")], cartelEl = el.querySelector(".cartel");
        const fondo = (k) => 15 - k * 0.3; // fondo que baja con la masa
        const dibuja = (senal) => hb.forEach((r, k) => { const s = Math.exp(-((k - 7.5) ** 2) / 1.2) * senal; const h = Math.max(1, Math.round(fondo(k) + gauss() * 1.1 + s)); r.setAttribute("y", 38 - h); r.setAttribute("height", h); r.setAttribute("fill", s > 1.5 ? T("comal-claro") : T("vidrio")); });
        if (REDUCIR) { g.paso(0, 16); inc.paso(0, 16); dibuja(fin ? 9 : 5); sg.textContent = fin ? "5σ" : "3σ"; cartelEl.setAttribute("opacity", 1); return; }
        let senal = 0, fase = "junta", t0 = 0, choque = 0, haz = 0, cuadro = 0;
        const parts = ch.map((r) => ({ r, x: 0, y: 0, vx: 0, vy: 0, vida: 0 }));
        E.loop((t, dt) => {
          g.paso(t, dt); inc.paso(t, dt); t0 -= dt;
          haz += dt; const kk = (haz % 700) / 700;
          hz.forEach((r, k) => { const lado = k % 2 ? 1 : -1, x = 48 - lado * (1 - kk) * 60 - (k > 1 ? lado * 8 : 0); r.setAttribute("x", Math.round(x)); r.setAttribute("opacity", kk < 0.95 ? 1 : 0); });
          choque -= dt;
          if (choque < 0) { choque = 700; parts.forEach((o, k) => { const a = (k / parts.length) * Math.PI * 2 + Math.random() * 0.5; o.x = 48; o.y = 44; o.vx = Math.cos(a) * 0.05; o.vy = Math.sin(a) * 0.05; o.vida = 360; }); }
          parts.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r.setAttribute("x", Math.round(o.x)); o.r.setAttribute("y", Math.round(o.y)); o.r.setAttribute("opacity", o.vida > 0 ? 1 : 0); } });
          cuadro -= dt;
          if (fase === "junta") {
            senal = Math.min(fin ? 9 : 5.6, senal + dt * 0.0012);
            if (cuadro < 0) { cuadro = 160; dibuja(senal); }
            const s = Math.min(5, Math.floor(senal / 1.7)); sg.textContent = s + "σ";
            if (s >= 3 && s < 5 && Math.random() < 0.004) g.reaccion("?");
            if (!fin && senal >= 5.6) { fase = "anuncio"; t0 = 3600; golpe(cartelEl, { escena: E, alto: 12 }); g.reaccion("?"); }
            else if (s >= 5) { fase = "anuncio"; t0 = 3600; dibuja(9); golpe(cartelEl, { escena: E, alto: 12 }); g.reaccion("!"); setTimeout(() => inc.reaccion("!"), 220); }
          } else if (fase === "anuncio" && t0 < 0) { fase = "junta"; senal = 0; sg.textContent = "0σ"; cartelEl.style.opacity = 0; cartelEl.setAttribute("opacity", 0); }
        });
      },
    };
  }

  const FABRICAS = { te: (m) => te("t5a" + m[0], m), bautizos: (m) => bautizos("t5b" + m[0], m), infarto: (m) => infarto("t5c" + m[0], m), vacuna: (m) => vacuna("t5d" + m[0], m), cern: (m) => cern("t5e" + m[0], m) };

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
