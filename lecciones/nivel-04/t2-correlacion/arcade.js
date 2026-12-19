// Capa arcade de «Correlación»: Dean 1942, Google 2013, Messerli 2012, el sorteo de 1969 y Anscombe 1973.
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


  // ---------- escenas de Correlación ----------
  const pal = {
    dean: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"),
      extra: R(6, 2, 4, 2, T("oro")) + R(7, 2, 2, 1, T("luz")) },
    nino: [
      { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("ladrillo"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe") },
      { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("oro") },
      { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") } ],
    bock: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
    cand: { saco: T("teal-pix"), sacoLuz: T("crema"), sacoSom: T("teal"), pant: T("gris"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    messerli: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave"),
      extra: R(6, 10, 1, 6, T("gris")) + R(9, 10, 1, 6, T("gris")) + R(7, 15, 3, 2, T("anil-gris")) },
    oficial: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("gris"),
      extra: R(7, 10, 2, 6, T("salsa")) },
    anscombe: { saco: T("cafe"), sacoLuz: T("madera"), sacoSom: T("cafe-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave"),
      extra: R(5, 5, 3, 2, T("vidrio"), 'opacity=".7"') + R(8, 5, 3, 2, T("vidrio"), 'opacity=".7"') },
  };
  const diente = (tipo) => `${R(0, 0, 7, 5, T("blanco"))}${R(0, 5, 3, 3, T("blanco"))}${R(4, 5, 3, 3, T("blanco"))}${R(0, 0, 7, 1, T("crema"))}${
    tipo === "caries" ? R(3, 1, 2, 2, T("negro")) + R(2, 2, 1, 1, T("cafe-oscuro")) : R(1, 1, 2, 1, T("madera")) + R(4, 3, 2, 1, T("madera")) + R(2, 4, 1, 1, T("cafe"))}`;

  // 1 · Escuela, 1942: Dean revisa a una fila de niños; el tanque de agua cambia de flúor y cambian los dientes que aparecen.
  function consultorio(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("papel-sombra"), 2);
    const cielo_ = cielo(pre, T("vidrio"), T("crema"), 6, 40, 104, 154);
    const tanque = `${R(118, 14, 22, 12, T("piedra-oscura"))}${R(118, 14, 22, 2, T("piedra"))}${R(116, 12, 26, 2, T("gris"))}${R(120, 26, 2, 14, T("gris"))}${R(136, 26, 2, 14, T("gris"))}${R(126, 26, 2, 14, T("gris"))}
      <text class="ppm" x="129" y="22.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("tinta")}">${fin ? "F 0.1" : "F ?"}</text>`;
    const ventana = `${R(102, 4, 54, 38, T("madera"))}${R(104, 6, 50, 34, T("vidrio"))}${cielo_.rects}${tanque}${R(128, 6, 2, 34, T("madera"))}${R(104, 22, 50, 1, T("madera"))}`;
    const silla = R(80, 56, 14, 4, T("salsa")) + R(80, 46, 3, 12, T("salsa")) + R(86, 60, 2, 12, T("gris")) + R(82, 71, 10, 2, T("gris"));
    const marc = (x, rot, cl) => `${R(x, 50, 22, 12, T("panel"))}${R(x, 50, 22, 1, T("anil-gris"))}${txt(x + 2, 54.5, rot, cl, 2.6)}<text class="cn-${rot === "CARIES" ? "c" : "m"}" x="${x + 11}" y="60.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4.4" fill="${T("crema")}">0</text>`;
    let ninos = ""; [0, 1, 2].forEach((i) => (ninos += persona(`${pre}-n${i}`, pal.nino[i])));
    const svg = `<defs>${muro}${cielo_.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${ventana}${R(-20, 64, 200, 2, T("madera"))}${R(6, 10, 36, 22, T("tinta"))}${R(5, 9, 38, 1, T("madera"))}${txt(9, 18, "ABRE", T("crema"), 3.4)}${txt(9, 25, "GRANDE", T("crema"), 3.4)}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("madera-clara"))}${[0, 1, 2, 3, 4, 5].map((k) => R(-20 + k * 34, 74, 1, 20, T("madera"))).join("")}${silla}
        <g transform="translate(0 30) scale(.65)">${ninos}</g>
        <g class="sujeto">${persona(pre + "-d", pal.dean)}</g>
        <g class="diente" opacity="0" transform="translate(84 34)">${diente("caries")}</g>
        ${marc(112, "CARIES", T("salsa-clara"))}${marc(136, "MANCHAS", T("comal-claro"))}</g>
      ${etiqueta(4, 80, "21 CIUDADES 1942", 72)}`;
    return {
      svg,
      iniciar(el, E) {
        const d = animarPersona(el, pre + "-d", 96, 44);
        const SLOTS = [52, 28, 4], EXAMEN = 104, ninos = [0, 1, 2].map((i) => animarPersona(el, `${pre}-n${i}`, SLOTS[i], 40));
        const dt_ = el.querySelector(".diente"), ppm = el.querySelector(".ppm"), cc = el.querySelector(".cn-c"), cm = el.querySelector(".cn-m");
        let fila = [0, 1, 2], prox = 1200, ciudad = 0, nC = 0, nM = 0, turnos = 0;
        const NIVELES = [["F 0.1", 0.85], ["F 1.0", 0.4], ["F 2.6", 0.1]]; // probabilidad de caries en cada ciudad (ilustrativa)
        if (REDUCIR) { d.paso(0, 16); ninos.forEach((n) => n.paso(0, 16)); return; }
        E.loop((t, dt) => {
          d.paso(t, dt); ninos.forEach((n) => n.paso(t, dt));
          prox -= dt;
          if (prox < 0) { prox = 2900; turno(); }
        });
        function turno() {
          const f = fila.shift(); ninos[f].ir(EXAMEN);
          fila.forEach((k, i) => ninos[k].ir(SLOTS[i]));
          setTimeout(async () => {
            d.st.agacha = 1; setTimeout(() => (d.st.agacha = 0), 400);
            const caries = Math.random() < (fin ? NIVELES[ciudad][1] : 0.5); // antes: sin patrón
            dt_.innerHTML = diente(caries ? "caries" : "manchas");
            if (caries) { nC++; cc.textContent = nC; } else { nM++; cm.textContent = nM; }
            dt_.getAnimations().forEach((a) => a.cancel()); dt_.style.opacity = 0;
            await golpe(dt_, { escena: E, alto: 10 });
            d.reaccion(caries ? "!" : "?");
          }, 1100);
          setTimeout(() => { dt_.getAnimations().forEach((a) => a.cancel()); dt_.style.opacity = 0; ninos[f].ir(170); fila.push(f); setTimeout(() => { ninos[f].st.x = -30; ninos[f].ir(SLOTS[fila.indexOf(f)]); }, 3600); }, 2300);
          turnos++; if (fin && turnos % 4 === 0) { ciudad = (ciudad + 1) % 3; ppm.textContent = NIVELES[ciudad][0]; pop(ppm); nC = 0; nM = 0; cc.textContent = 0; cm.textContent = 0; }
        }
      },
    };
  }

  // 2 · Oficina, 2013: las boletas de calificaciones vuelan una por una al bote; el acertijo del pizarrón se borra.
  function entrevista(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("crema"), T("teal-pix"), 1);
    let franjas = R(-20, -10, 200, 6, T("teal-pix")) + R(-20, -4, 200, 2, T("comal"));
    const pizarron = `${R(8, 12, 44, 30, T("blanco"))}${R(7, 11, 46, 1, T("gris"))}${R(7, 42, 46, 2, T("gris"))}<g class="acertijo">${txt(14, 24, "¿CUANTAS", T("anil"), 3.2)}${txt(14, 30, "PELOTAS", T("anil"), 3.2)}${txt(14, 36, "CABEN?", T("anil"), 3.2)}${txt(42, 32, "?", T("salsa"), 8)}</g>${R(0, 0, 6, 4, T("salsa"), 'class="borra" opacity="0"')}`;
    const escritorio = R(56, 58, 60, 3, T("madera-clara")) + R(56, 61, 60, 2, T("madera")) + R(60, 63, 3, 11, T("madera")) + R(108, 63, 3, 11, T("madera"));
    let pila = ""; for (let i = 0; i < 6; i++) pila += `<g class="hoja" data-i="${i}">${R(0, 0, 10, 2, T("papel"))}${R(0, 1, 10, 1, T("papel-sombra"))}</g>`;
    const bote = `<g class="bote">${R(136, 60, 14, 14, T("gris"))}${R(135, 58, 16, 2, T("anil-gris"))}${R(139, 62, 1, 10, T("tinta"))}${R(143, 62, 1, 10, T("tinta"))}${R(147, 62, 1, 10, T("tinta"))}</g>`;
    const volando = `<g class="vuela" opacity="0">${R(-5, -3, 10, 7, T("papel"))}${R(-5, -3, 10, 1, T("blanco"))}${txt(0, 1.6, "GPA", T("salsa"), 2.6, 'text-anchor="middle"')}${txt(0, 3.8, "3.9", T("tinta"), 2.2, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${franjas}${pizarron}${R(120, 10, 30, 22, T("vidrio"))}${R(120, 10, 30, 1, T("blanco"))}${R(134, 10, 1, 22, T("blanco"))}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("gris"))}${R(-20, 74, 200, 1, T("anil-gris"))}${escritorio}<g transform="translate(66 52)">${pila}</g>
        <g class="sujeto">${persona(pre + "-b", pal.bock)}${persona(pre + "-c", pal.cand)}</g>${bote}${volando}</g>
      ${etiqueta(4, 80, "MOUNTAIN VIEW 2013", 80)}`;
    return {
      svg,
      iniciar(el, E) {
        const b = animarPersona(el, pre + "-b", 92, 44), c = animarPersona(el, pre + "-c", 30, 44);
        const hojas = [...el.querySelectorAll(".hoja")], vuela = el.querySelector(".vuela"), bote = el.querySelector(".bote"), acert = el.querySelector(".acertijo"), borra = el.querySelector(".borra");
        hojas.forEach((h, i) => h.setAttribute("transform", `translate(0 ${-i * 2})`));
        c.st.dir = 1; b.st.dir = -1;
        let quedan = hojas.length, prox = 1400, fase = 0;
        if (REDUCIR) { b.paso(0, 16); c.paso(0, 16); return; }
        E.loop((t, dt) => {
          b.paso(t, dt); c.paso(t, dt);
          prox -= dt;
          if (fin && prox < 0) { prox = 1700; if (quedan > 0) lanzar(); else if (fase === 0) { fase = 1; borrar(); prox = 2600; } else { fase = 0; quedan = hojas.length; hojas.forEach((h) => h.setAttribute("opacity", 1)); acert.setAttribute("opacity", 1); prox = 1600; } }
        });
        function lanzar() {
          quedan--; hojas[quedan].setAttribute("opacity", 0);
          const x0 = 71, y0 = 52 - quedan * 2, x1 = 143, y1 = 58, dur = 700;
          vuela.setAttribute("opacity", 1); const t0 = performance.now();
          const paso = (t) => {
            const k = Math.min(1, (t - t0) / dur), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 26;
            vuela.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(k * 540 / 45) * 45})`);
            if (k < 1) requestAnimationFrame(paso);
            else { vuela.setAttribute("opacity", 0); E.sacudir(0.7); bote.animate([{ transform: "translate(0px,0px)" }, { transform: "translate(1px,-2px)" }, { transform: "translate(-1px,0px)" }, { transform: "translate(0px,0px)" }], { duration: 300, easing: "steps(4,end)" }); if (quedan === 0) c.reaccion("!"); }
          };
          requestAnimationFrame(paso);
          b.st.agacha = 1; setTimeout(() => (b.st.agacha = 0), 250);
        }
        function borrar() {
          borra.setAttribute("opacity", 1); b.reaccion("?");
          borra.animate([{ transform: "translate(10px,16px)" }, { transform: "translate(44px,20px)" }, { transform: "translate(10px,26px)" }, { transform: "translate(44px,32px)" }], { duration: 1100, easing: "steps(10,end)" }).finished.then(() => { borra.setAttribute("opacity", 0); acert.setAttribute("opacity", 0); });
        }
      },
    };
  }

  // 3 · Estudio, 2012: cuadros de chocolate saltan a la gráfica, aparece la recta y la medalla gira.
  const PUNTOS_CH = [[6, 8], [10, 12], [14, 9], [18, 17], [22, 14], [26, 20], [30, 18], [34, 25], [38, 23], [42, 30]];
  function chocolate(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("tinta"), 4);
    const luz = pat(`${pre}-l1`, "", T("luz"), 4) + pat(`${pre}-l2`, "", T("luz"), 2);
    let libros = ""; for (let i = 0; i < 14; i++) libros += R(6 + i * 3, 18 - (i % 3), 3, 10 + (i % 3), [T("salsa"), T("anil"), T("comal"), T("teal-pix"), T("rosa")][i % 5]);
    for (let i = 0; i < 14; i++) libros += R(6 + i * 3, 34 - (i % 2), 3, 10 + (i % 2), [T("anil-gris"), T("oro"), T("ladrillo"), T("vidrio")][i % 4]);
    const repisa = R(4, 28, 46, 2, T("madera")) + R(4, 44, 46, 2, T("madera")) + libros;
    const tablero = `${R(96, 8, 56, 40, T("papel"))}${R(96, 8, 56, 1, T("blanco"))}${R(102, 12, 1, 32, T("gris"))}${R(102, 43, 46, 1, T("gris"))}<line class="recta" x1="104" y1="41" x2="146" y2="14" stroke="${T("salsa")}" stroke-width="1" opacity="0"/><g class="rr" opacity="0">${R(118, 10, 28, 7, T("comal"))}${txt(132, 15.2, "R=0.79", T("comal-texto"), 3.4, 'text-anchor="middle"')}</g>`;
    let puntos = ""; PUNTOS_CH.forEach(([x, y], i) => (puntos += R(102 + x, 42 - y, 2, 2, T("cafe-oscuro"), `class="pc" data-i="${i}" opacity="0"`)));
    let barra = ""; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) barra += R(60 + i * 4, 55 + j * 3, 3, 2, T("cafe"), `class="cu" data-i="${i * 2 + j}"`);
    const medalla = `<g class="medalla">${R(-3, -4, 6, 8, T("oro"))}${R(-4, -3, 8, 6, T("oro"))}${R(-2, -3, 2, 2, T("luz"))}${R(-1, -10, 2, 6, T("salsa"))}</g>`;
    const svg = `<defs>${muro}${luz}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${repisa}${tablero}${puntos}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("cafe-oscuro"))}${R(52, 60, 48, 3, T("madera-clara"))}${R(52, 63, 48, 2, T("madera"))}${R(56, 65, 3, 9, T("madera"))}${R(93, 65, 3, 9, T("madera"))}
        ${R(56, 54, 24, 6, T("cafe-oscuro"))}${barra}${R(84, 44, 1, 16, T("gris"))}${R(80, 42, 8, 3, T("gris"))}
        <g class="cono">${R(78, 45, 12, 6, `url(#${pre}-l1)`)}${R(74, 51, 20, 9, `url(#${pre}-l2)`)}</g>
        <g class="sujeto">${persona(pre + "-m", pal.messerli)}</g><g transform="translate(140 64)">${medalla}</g>
        <g class="salta" opacity="0">${R(0, 0, 3, 2, T("cafe"))}</g></g>
      ${etiqueta(4, 80, "NUEVA YORK 2012", 70)}`;
    return {
      svg,
      iniciar(el, E) {
        const m = animarPersona(el, pre + "-m", 34, 44);
        const pcs = [...el.querySelectorAll(".pc")], cus = [...el.querySelectorAll(".cu")], salta = el.querySelector(".salta"), recta = el.querySelector(".recta"), rr = el.querySelector(".rr"), med = el.querySelector(".medalla"), cono = el.querySelector(".cono");
        if (REDUCIR) { m.paso(0, 16); pcs.forEach((p) => p.setAttribute("opacity", 1)); recta.setAttribute("opacity", 1); rr.setAttribute("opacity", 1); return; }
        let k = 0, prox = 1000, giro = 1, fin = 0;
        E.loop((t, dt) => {
          m.paso(t, dt);
          const s = Math.cos(t / (420 / giro)); med.setAttribute("transform", `scale(${(Math.round(s * 4) / 4) || 0.25} 1)`);
          cono.setAttribute("opacity", Math.random() < 0.05 ? 0.6 : 0.9);
          prox -= dt;
          if (prox < 0) {
            if (k < PUNTOS_CH.length) { prox = 650; lanzar(k++); }
            else if (!fin) { fin = 1; prox = 3200; cerrar(); }
            else { fin = 0; k = 0; giro = 1; prox = 1200; pcs.forEach((p) => p.setAttribute("opacity", 0)); cus.forEach((c) => c.setAttribute("opacity", 1)); recta.setAttribute("opacity", 0); rr.getAnimations().forEach((a) => a.cancel()); rr.style.opacity = 0; }
          }
        });
        function lanzar(i) {
          const cu = cus[i % cus.length]; cu.setAttribute("opacity", 0);
          const x0 = +cu.getAttribute("x"), y0 = +cu.getAttribute("y"), x1 = 102 + PUNTOS_CH[i][0] - 2, y1 = 42 - PUNTOS_CH[i][1] - 2, t0 = performance.now();
          salta.setAttribute("opacity", 1);
          const paso = (t) => { const u = Math.min(1, (t - t0) / 520); salta.setAttribute("transform", `translate(${Math.round(x0 + (x1 - x0) * u)} ${Math.round(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 18)})`); if (u < 1) requestAnimationFrame(paso); else { salta.setAttribute("opacity", 0); pcs[i].setAttribute("opacity", 1); pop(pcs[i]); } };
          requestAnimationFrame(paso);
        }
        async function cerrar() {
          recta.setAttribute("opacity", 1); recta.animate([{ strokeDasharray: "0 60" }, { strokeDasharray: "60 0" }], { duration: 500, easing: "steps(10,end)" });
          await new Promise((r) => setTimeout(r, 520)); rr.style.opacity = 0; await golpe(rr, { escena: E, alto: 10 }); m.reaccion(fin ? "!" : "?"); giro = fin ? 3 : 1;
        }
      },
    };
  }

  // 4 · Washington, 1 de diciembre de 1969: una mano saca cápsulas de arriba (las de diciembre) y el tablero se llena.
  const SACADAS = [["SEP 14", "001"], ["ABR 24", "002"], ["DIC 30", "003"], ["FEB 14", "004"], ["OCT 18", "005"], ["SEP 06", "006"], ["OCT 26", "007"], ["SEP 07", "008"], ["NOV 22", "009"], ["DIC 06", "010"]];
  const HUES = ["anil", "vidrio", "teal-pix", "crema", "luz", "comal", "naranja", "salsa", "rosa", "morado-claro", "anil-gris", "salsa-clara"];
  function sorteo(pre, modo) {
    const fin = modo === "despues";
    const telon = pat(`${pre}-te`, T("ladrillo"), T("rosa-oscuro"), 5);
    let pliegues = ""; for (let i = 0; i < 12; i++) pliegues += R(-10 + i * 16, -10, 2, 84, T("morado-claro"), 'opacity=".5"');
    let caps = ""; for (let m = 0; m < 12; m++) for (let j = 0; j < 4; j++) caps += R(64 + j * 5 + (m % 2) * 2, 58 - m * 1.6, 3, 1, T(HUES[m]), `class="cap" data-m="${m}"`);
    const bol = `${R(60, 36, 30, 2, T("vidrio"), 'opacity=".6"')}${R(58, 38, 2, 20, T("vidrio"), 'opacity=".5"')}${R(90, 38, 2, 20, T("vidrio"), 'opacity=".5"')}${R(60, 58, 30, 3, T("vidrio"), 'opacity=".6"')}${R(62, 40, 26, 18, T("vidrio"), 'opacity=".12"')}${caps}${R(68, 61, 14, 3, T("madera"))}${R(64, 64, 22, 10, T("madera-clara"))}${R(64, 64, 22, 1, T("crema"))}`;
    const tablero = `${R(104, 8, 52, 50, T("panel"))}${R(104, 8, 52, 1, T("anil-gris"))}${R(155, 8, 1, 50, T("sombra"))}${txt(108, 15, "FECHA", T("crema-suave"), 2.6)}${txt(140, 15, "NUM", T("crema-suave"), 2.6)}
      ${[0, 1, 2, 3].map((k) => `<g class="fila" data-k="${k}" opacity="0"><text class="fd" x="108" y="${24 + k * 9}" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("crema")}"></text><text class="fn" x="152" y="${24 + k * 9}" text-anchor="end" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("comal-claro")}"></text></g>`).join("")}`;
    const camara = `${R(4, 40, 18, 10, T("tinta"))}${R(20, 42, 6, 6, T("gris"))}${R(6, 42, 3, 3, T("salsa"), 'class="tally"')}${R(10, 50, 2, 24, T("gris"))}${R(4, 72, 14, 2, T("gris"))}`;
    const svg = `<defs>${telon}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-te)`)}${pliegues}${tablero}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("tinta"))}${R(-20, 74, 200, 1, T("gris"))}${bol}${camara}
        <g class="sujeto">${persona(pre + "-o", pal.oficial)}</g><g class="capsula" opacity="0">${R(0, 0, 4, 2, T("anil"))}</g></g>
      ${etiqueta(4, 4, "WASHINGTON 1969", 70)}`;
    return {
      svg,
      iniciar(el, E) {
        const o = animarPersona(el, pre + "-o", 40, 44);
        const caps = [...el.querySelectorAll(".cap")], cap = el.querySelector(".capsula"), filas = [...el.querySelectorAll(".fila")], tally = el.querySelector(".tally");
        // Las cápsulas de arriba (diciembre) salen más seguido: la mezcla no alcanzó.
        const arriba = () => { const vivas = caps.filter((c) => c.getAttribute("opacity") !== "0"); if (!fin) return vivas[Math.floor(Math.random() * vivas.length)]; // antes: cualquier cápsula
          vivas.sort((a, b) => +b.dataset.m - +a.dataset.m); return vivas[Math.min(vivas.length - 1, Math.floor(Math.random() * Math.random() * 10))]; };
        let k = 0, prox = 1200;
        if (REDUCIR) { o.paso(0, 16); SACADAS.slice(0, 4).forEach((s, i) => { filas[i].setAttribute("opacity", 1); filas[i].querySelector(".fd").textContent = s[0]; filas[i].querySelector(".fn").textContent = s[1]; }); return; }
        E.loop((t, dt) => {
          o.paso(t, dt);
          tally.setAttribute("opacity", Math.floor(t / 500) % 2 ? 1 : 0.3);
          prox -= dt;
          if (prox < 0) { prox = 2300; sacar(); }
        });
        function sacar() {
          if (k === SACADAS.length) { k = 0; caps.forEach((c) => c.setAttribute("opacity", 1)); filas.forEach((f) => f.setAttribute("opacity", 0)); }
          const c = arriba(); if (!c) return;
          o.st.agacha = 1; o.ir(54);
          const x0 = +c.getAttribute("x"), y0 = +c.getAttribute("y"); c.setAttribute("opacity", 0);
          cap.querySelector("rect").setAttribute("fill", c.getAttribute("fill")); cap.setAttribute("opacity", 1);
          const t0 = performance.now(), x1 = 104, y1 = 20 + Math.min(3, k) * 9;
          const paso = (t) => { const u = Math.min(1, (t - t0) / 800); cap.setAttribute("transform", `translate(${Math.round(x0 + (x1 - x0) * u)} ${Math.round(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 24)})`); if (u < 1) requestAnimationFrame(paso); else { cap.setAttribute("opacity", 0); escribir(); } };
          requestAnimationFrame(paso);
          setTimeout(() => { o.st.agacha = 0; o.ir(40); }, 500);
        }
        async function escribir() {
          if (k >= 4) { for (let i = 0; i < 3; i++) { const a = filas[i].querySelectorAll("text"), b = filas[i + 1].querySelectorAll("text"); a[0].textContent = b[0].textContent; a[1].textContent = b[1].textContent; } }
          const f = filas[Math.min(3, k)]; f.querySelector(".fd").textContent = SACADAS[k][0]; f.querySelector(".fn").textContent = SACADAS[k][1];
          f.getAnimations().forEach((a) => a.cancel()); f.style.opacity = 0; f.setAttribute("opacity", 1);
          const dic = SACADAS[k][0].startsWith("DIC"); k++;
          await golpe(f, { escena: E, alto: 6 });
          if (fin && dic) o.reaccion("!");
        }
      },
    };
  }

  // 5 · Sala de cómputo, 1973: la impresora repite r = 0.816 y en el pizarrón aparecen cuatro nubes distintas.
  const MINI = [
    [[10, 8.04], [8, 6.95], [13, 7.58], [9, 8.81], [11, 8.33], [14, 9.96], [6, 7.24], [4, 4.26], [12, 10.84], [7, 4.82], [5, 5.68]],
    [[10, 9.14], [8, 8.14], [13, 8.74], [9, 8.77], [11, 9.26], [14, 8.1], [6, 6.13], [4, 3.1], [12, 9.13], [7, 7.26], [5, 4.74]],
    [[10, 7.46], [8, 6.77], [13, 12.74], [9, 7.11], [11, 7.81], [14, 8.84], [6, 6.08], [4, 5.39], [12, 8.15], [7, 6.42], [5, 5.73]],
    [[8, 6.58], [8, 5.76], [8, 7.71], [8, 8.84], [8, 8.47], [8, 7.04], [8, 5.25], [19, 12.5], [8, 5.56], [8, 7.91], [8, 6.89]] ];
  function computo(pre, modo) {
    const fin = modo === "despues";
    const piso = pat(`${pre}-pi`, T("gris"), T("anil-gris"), 3);
    const cinta = (x) => `${R(x, 8, 18, 40, T("piedra"))}${R(x, 8, 18, 1, T("crema"))}${R(x + 17, 8, 1, 40, T("piedra-oscura"))}<g class="rollo" data-x="${x + 5}">${R(x + 3, 12, 6, 6, T("tinta"))}${R(x + 5, 12, 2, 6, T("gris"), 'class="ra"')}</g><g class="rollo" data-x="${x + 5}">${R(x + 9, 12, 6, 6, T("tinta"))}${R(x + 11, 12, 2, 6, T("gris"), 'class="ra"')}</g>${[0, 1, 2, 3].map((k) => R(x + 3 + k * 3, 30, 2, 2, T("salsa"), `class="foco" data-k="${k}"`)).join("")}`;
    const impresora = `${R(40, 52, 26, 14, T("piedra"))}${R(40, 52, 26, 1, T("crema"))}${R(44, 66, 3, 8, T("gris"))}${R(59, 66, 3, 8, T("gris"))}
      <svg x="43" y="24" width="20" height="29" overflow="hidden"><g class="papel">${R(0, 0, 20, 80, T("papel"))}${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => txt(1.5, 6 + k * 9, "R=.816", T("tinta"), 2.8)).join("")}</g></svg>`;
    let pizarra = `${R(80, 6, 76, 52, T("tinta"))}${R(79, 5, 78, 1, T("madera"))}${R(79, 58, 78, 2, T("madera"))}`;
    MINI.forEach((pts, k) => {
      const ox = 84 + (k % 2) * 36, oy = 9 + Math.floor(k / 2) * 24;
      pizarra += `<g class="mini" data-k="${k}" opacity="0">${R(ox, oy + 20, 32, 1, T("crema-suave"))}${R(ox, oy, 1, 21, T("crema-suave"))}${txt(ox + 28, oy + 5, ["I", "II", "III", "IV"][k], T("comal-claro"), 3)}${pts.map(([x, y], i) => R(Math.round(ox + 1 + (x - 3) * 1.8), Math.round(oy + 19 - (y - 3) * 1.7), 1.5, 1.5, (k === 3 && i === 7) || (k === 2 && i === 2) ? T("naranja") : T("crema"), (k === 3 && i === 7) ? 'class="solo"' : "")).join("")}</g>`;
    });
    const svg = `<defs>${piso}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, T("pared"))}${cinta(2)}${cinta(20)}${pizarra}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, `url(#${pre}-pi)`)}${impresora}<g class="sujeto">${persona(pre + "-a", pal.anscombe)}</g></g>
      ${etiqueta(4, 80, "1973", 26)}`;
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", 66, 44);
        const papel = el.querySelector(".papel"), minis = [...el.querySelectorAll(".mini")], solo = el.querySelector(".solo"), focos = [...el.querySelectorAll(".foco")], ras = [...el.querySelectorAll(".ra")];
        if (REDUCIR) { a.paso(0, 16); if (fin) minis.forEach((m) => m.setAttribute("opacity", 1)); return; }
        let scroll = 0, fase = "imprime", t0 = 0, k = 0;
        E.loop((t, dt) => {
          a.paso(t, dt);
          focos.forEach((f, i) => f.setAttribute("fill", Math.floor(t / 180 + i * 3) % 4 ? T("salsa") : T("luz")));
          ras.forEach((r, i) => { const g = Math.floor(t / 150 + i) % 2; r.setAttribute("width", g ? 2 : 6); r.setAttribute("height", g ? 6 : 2); r.setAttribute("x", +r.parentNode.dataset.x - 2 + (i % 2) * 6 + (g ? 2 : 0)); r.setAttribute("y", g ? 12 : 14); });
          if (!t0) t0 = t;
          if (fase === "imprime") { scroll = (scroll + dt * 0.012) % 36; papel.setAttribute("transform", `translate(0 ${-Math.round(scroll)})`); if (fin && t - t0 > 2600) { fase = "grafica"; t0 = t; a.ir(76); } }
          else if (fase === "grafica" && t - t0 > 900 * (k + 1) && k < 4) { mostrar(k++); }
          else if (fase === "grafica" && k >= 4 && t - t0 > 7800) { fase = "imprime"; t0 = t; k = 0; minis.forEach((m) => { m.getAnimations().forEach((x) => x.cancel()); m.style.opacity = 0; }); a.ir(66); }
          if (k >= 4) solo.setAttribute("opacity", Math.floor(t / 250) % 2 ? 1 : 0.2);
        });
        async function mostrar(i) { minis[i].setAttribute("opacity", 1); minis[i].style.opacity = 0; await golpe(minis[i], { escena: E, alto: 8 }); if (i === 3) { a.reaccion("!"); E.sacudir(0.8); } }
      },
    };
  }

  const FABRICAS = { consultorio: (m) => consultorio("s1" + m[0], m), entrevista: (m) => entrevista("s2" + m[0], m), chocolate: (m) => chocolate("s3" + m[0], m), sorteo: (m) => sorteo("s4" + m[0], m), computo: (m) => computo("s5" + m[0], m) };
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
