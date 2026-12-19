// Capa arcade de «Regresión múltiple»: Boston 1990, una farmacia de 1990, una escuela de 1965. Motor copiado del patrón N3·T3.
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

  // ---------- kit de escenas del Nivel 6 ----------
  const pal = {
    traje: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    economista: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    bata: { saco: T("papel"), sacoLuz: T("blanco"), sacoSom: T("papel-sombra"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("negro") },
    bataGris: { saco: T("papel"), sacoLuz: T("blanco"), sacoSom: T("papel-sombra"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
    sueter: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe-oscuro") },
    verde: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
    morado: { saco: T("morado-claro"), sacoLuz: T("rosa"), sacoSom: T("morado"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
  };
  // Panel de HUD dentro de la escena, oculto hasta que golpe() lo muestra.
  function cartel(cls, x, y, w, h, lineas, color = T("comal-claro")) {
    let t = "";
    lineas.forEach((s, i) => { t += txt(x + w / 2, y + 7 + i * 6, s, i ? T("crema") : color, 3.2, 'text-anchor="middle"'); });
    return `<g class="${cls}" opacity="0">${R(x, y, w, h, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y + h - 1, w, 1, T("sombra"))}${R(x + 2, y + 2, 1, 1, T("oro"))}${R(x + w - 3, y + 2, 1, 1, T("oro"))}${t}</g>`;
  }
  // Escritorio genérico con papeles.
  const escritorio = (x, y, w) => R(x, y, w, 4, T("madera-clara")) + R(x, y + 4, w, 3, T("madera")) + R(x + 4, y + 7, 4, 76 - y - 7, T("madera")) + R(x + w - 8, y + 7, 4, 76 - y - 7, T("cafe"));
  const piso = (c1 = T("madera"), c2 = T("madera-clara")) => R(-20, 76, 200, 14, c1) + R(-20, 76, 200, 1, c2);
  const pared = (pre, a, b, k) => ({ defs: pat(`${pre}-mu`, a, b, k), rect: R(-20, -10, 200, 86, `url(#${pre}-mu)`) });
  // Ciclo de escena por tiempos: [ms, fn] en orden; al terminar vuelve a empezar.
  function guion(pasos) {
    let i = 0, t0 = pasos[0][0];
    return (dt) => { t0 -= dt; if (t0 <= 0) { pasos[i][1](); i = (i + 1) % pasos.length; t0 = pasos[i][0]; } };
  }

  // ---------- escenas de Regresión múltiple ----------
  // 1 · Boston 1990: expedientes de dos grupos caen en las charolas SI y NO.
  // "antes": el letrero pregunta por la brecha. "despues": 2.7 a 1 sin variables, 1.6 a 1 con variables.
  function banco(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("papel"), T("piedra"), 3);
    let ciudad = ""; [[6, 18, 8, 22], [15, 12, 7, 28], [23, 20, 9, 20], [33, 15, 6, 25]].forEach(([x, y, w, h]) => { ciudad += R(x, y, w, h, T("anil-gris")); for (let yy = y + 3; yy < 38; yy += 5) ciudad += R(x + 2, yy, 2, 2, T("ventana")); });
    const ventana = R(4, 8, 40, 32, T("ventana-noche")) + ciudad + R(4, 8, 40, 2, T("madera")) + R(4, 38, 40, 2, T("madera")) + R(23, 8, 2, 32, T("madera"));
    let folders = ""; for (let i = 0; i < 10; i++) folders += `<g class="fo" opacity="0">${R(0, 0, 9, 6, i % 3 === 0 ? T("anil") : T("comal"))}${R(0, 0, 9, 1, T("blanco"), 'opacity=".5"')}</g>`;
    const charolas = R(104, 58, 22, 3, T("gris")) + R(132, 58, 22, 3, T("gris")) + txt(115, 66, "SI", T("crema"), 3.4, 'text-anchor="middle"') + txt(143, 66, "NO", T("salsa-clara"), 3.4, 'text-anchor="middle"');
    const pila = R(48, 50, 12, 6, T("papel")) + R(48, 48, 12, 2, T("papel-sombra"));
    const cart = fin ? cartel("cart", 60, 6, 96, 20, ["SIN VARIABLES 2.7 A 1", "CON VARIABLES 1.6 A 1"]) : cartel("cart", 80, 8, 70, 14, ["BRECHA: ?"]);
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}${ventana}${R(60, 30, 36, 14, T("madera"))}${txt(78, 39, "BOSTON FED", T("oro"), 3, 'text-anchor="middle"')}</g>
      <g class="capa" data-f="1">${piso()}<g class="sujeto">${persona(pre + "-p", pal.economista)}</g>${escritorio(30, 56, 70)}${pila}${charolas}${folders}${cart}</g>
      ${etiqueta(4, 80, "BOSTON 1990", 48)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 56, 28);
        const fos = [...el.querySelectorAll(".fo")], cart = el.querySelector(".cart");
        const vuelos = fos.map((f, i) => ({ f, azul: i % 3 === 0, t: -1, dest: 0 }));
        const pilas = { si: 0, no: 0 };
        if (REDUCIR) { p.paso(0, 16); cart.setAttribute("opacity", 1); return; }
        let k = 0, t0 = 700, fase = "reparte";
        E.loop((t, dt) => {
          p.paso(t, dt);
          vuelos.forEach((v) => {
            if (v.t < 0) return;
            v.t = Math.min(1, v.t + dt / 650);
            const x0 = 50, y0 = 46, x1 = v.dest ? 138 : 110, y1 = 52 - (v.dest ? pilas.no : pilas.si) * 0;
            const x = x0 + (x1 - x0) * v.t, y = y0 + (y1 - y0) * v.t - Math.sin(v.t * Math.PI) * 16;
            v.f.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})`);
          });
          t0 -= dt;
          if (fase === "reparte" && t0 < 0) {
            if (k < vuelos.length) {
              const v = vuelos[k]; v.t = 0; v.dest = Math.random() < (v.azul ? 0.6 : 0.2) ? 1 : 0;
              v.dest ? pilas.no++ : pilas.si++;
              v.f.setAttribute("opacity", 1); p.st.agacha = 1; setTimeout(() => (p.st.agacha = 0), 200);
              k++; t0 = 650;
            } else { fase = "cartel"; golpe(cart, { escena: E, alto: 10 }); p.reaccion(fin ? "!" : "?"); t0 = 3200; }
          } else if (fase === "cartel" && t0 < 0) {
            vuelos.forEach((v) => { v.t = -1; v.f.setAttribute("opacity", 0); }); pilas.si = pilas.no = 0; cart.style.opacity = 0; k = 0; fase = "reparte"; t0 = 800;
          }
        });
      },
    };
  }

  // 2 · Farmacia 1990: dos frascos sobre el mostrador y un monitor de electrocardiograma.
  // "antes": cuando se juntan, solo una duda. "despues": el trazo se desordena y aparece el retiro de 1997.
  function farmacia(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("papel"), T("arena"), 4);
    let repisas = ""; for (let r = 0; r < 2; r++) { repisas += R(6, 20 + r * 14, 70, 2, T("madera")); for (let i = 0; i < 9; i++) repisas += R(9 + i * 7.5, 13 + r * 14, 5, 7, T(["salsa", "anil", "comal", "vidrio", "rosa"][(i + r) % 5])); }
    const monitor = R(100, 8, 54, 32, T("tinta")) + R(102, 10, 50, 26, T("negro")) + R(100, 8, 54, 1, T("gris")) + txt(104, 15, "ECG", T("comal-claro"), 2.6);
    const frascoA = `<g class="fa">${R(0, 0, 8, 10, T("blanco"))}${R(0, -2, 8, 2, T("salsa"))}${R(1, 3, 6, 3, T("anil"))}</g>`;
    const frascoB = `<g class="fb">${R(0, 0, 8, 10, T("naranja"))}${R(0, -2, 8, 2, T("traje"))}${R(1, 3, 6, 3, T("papel"))}</g>`;
    const cart = cartel("cart", 30, 2, 100, 20, ["SELDANE", "RETIRO 1997"]);
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}${repisas}${monitor}<polyline class="traza" fill="none" stroke="var(--tq-comal-claro)" stroke-width="1" points=""/></g>
      <g class="capa" data-f="1">${piso(T("suelo"), T("pared"))}<g class="sujeto">${persona(pre + "-p", pal.bata)}</g>${R(14, 56, 132, 4, T("madera-clara"))}${R(14, 60, 132, 16, T("madera"))}${R(14, 60, 132, 1, T("cafe"))}${frascoA}${frascoB}${fin ? cart : ""}</g>
      ${etiqueta(4, 80, "FARMACIA 1990", 56)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 70, 28); p.st.dir = -1;
        const fa = el.querySelector(".fa"), fb = el.querySelector(".fb"), traza = el.querySelector(".traza"), cart = el.querySelector(".cart");
        let xa = 30, xb = 124, fase = "solo", t0 = 2200, caos = 0;
        const dibujar = (t) => {
          const pts = [];
          for (let i = 0; i <= 48; i++) {
            const x = 103 + i, ph = (i + Math.floor(t / 40)) % 16;
            const yN = 26 - (ph === 4 ? 9 : ph === 5 ? -3 : ph === 9 ? 2 : 0);
            const yC = 23 - Math.sin((i + t / 30) / 1.6) * 9 * Math.abs(Math.sin((i + t / 25) / 9));
            const y = yN * (1 - caos) + yC * caos;
            pts.push(`${x},${Math.round(Math.max(11, Math.min(35, y)))}`);
          }
          traza.setAttribute("points", pts.join(" "));
        };
        const colocar = () => { fa.setAttribute("transform", `translate(${Math.round(xa)} 46)`); fb.setAttribute("transform", `translate(${Math.round(xb)} 46)`); };
        colocar(); dibujar(0);
        if (REDUCIR) { p.paso(0, 16); if (cart) cart.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); dibujar(t); t0 -= dt;
          if (fase === "solo" && t0 < 0) { fase = "junta"; p.ir(90); }
          else if (fase === "junta") { xa += (66 - xa) * dt / 500; xb += (76 - xb) * dt / 500; colocar(); if (Math.abs(xa - 66) < 1) { fase = "efecto"; t0 = 3400; if (fin) { E.sacudir(1); p.reaccion("!"); } else p.reaccion("?"); } }
          else if (fase === "efecto") { if (fin) caos = Math.min(1, caos + dt / 600); if (t0 < 2000 && cart && cart.style.opacity !== "1") golpe(cart, { escena: E, alto: 10 }); if (t0 < 0) { fase = "separa"; t0 = 1600; } }
          else if (fase === "separa") { caos = Math.max(0, caos - dt / 400); xa += (30 - xa) * dt / 400; xb += (124 - xb) * dt / 400; colocar(); if (t0 < 0) { fase = "solo"; t0 = 2200; p.ir(70); if (cart) cart.style.opacity = 0; } }
        });
      },
    };
  }

  // 3 · Escuela 1965: el encuestador recoge cuestionarios; las barras FAMILIA y ESCUELA suben y bajan juntas.
  // "antes": el contador de cuestionarios. "despues": el letrero con la frase del reporte.
  function escuela(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("piedra"), T("arena"), 5);
    const pizarron = R(8, 8, 58, 28, T("madera")) + R(10, 10, 54, 24, T("tinta")) + txt(14, 18, "ESCUELA 1965", T("crema-suave"), 2.8) + R(14, 24, 36, 1, T("crema-suave"), 'opacity=".5"') + R(14, 28, 26, 1, T("crema-suave"), 'opacity=".5"');
    const panel = R(96, 6, 58, 40, T("panel")) + R(96, 6, 58, 1, T("anil-gris")) + R(96, 45, 58, 1, T("sombra")) + R(106, 40, 1, 0, "none") + txt(112, 44, "FAM", T("crema"), 2.6, 'text-anchor="middle"') + txt(138, 44, "ESC", T("crema"), 2.6, 'text-anchor="middle"') + R(105, 12, 14, 26, T("tinta")) + R(131, 12, 14, 26, T("tinta")) + R(105, 0, 14, 0, T("comal"), 'class="bf"') + R(131, 0, 14, 0, T("anil"), 'class="be"');
    let alumnos = ""; for (let i = 0; i < 5; i++) { const x = 10 + i * 17; alumnos += `<g transform="translate(${x} 58)">${R(3, 0, 5, 5, T("piel"))}${R(3, 0, 5, 1, T(["cafe-oscuro", "negro", "oro", "cafe", "negro"][i]))}${R(2, 5, 7, 4, T(["anil", "salsa", "comal", "rosa", "vidrio"][i]))}</g>${R(x, 66, 14, 2, T("madera-clara"))}${R(x + 2, 68, 2, 8, T("madera"))}`; }
    const contador = `<g class="cont">${R(96, 50, 58, 10, T("panel"))}<text class="ct" x="125" y="57" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("comal-claro")}">0</text></g>`;
    const cart = fin ? cartel("cart", 24, 6, 112, 20, ["POCA INFLUENCIA", "INDEPENDIENTE DEL ORIGEN"]) : "";
    let hojas = ""; for (let i = 0; i < 4; i++) hojas += R(0, 0, 4, 5, T("papel"), 'class="hj" opacity="0"');
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}${pizarron}${panel}</g>
      <g class="capa" data-f="1">${piso()}${alumnos}<g class="sujeto">${persona(pre + "-p", pal.traje)}</g>${R(140, 66, 14, 10, T("madera"))}${R(140, 64, 14, 2, T("papel"))}${hojas}${contador}${cart}</g>
      ${etiqueta(4, 80, "EE. UU. 1965", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 100, 48);
        const bf = el.querySelector(".bf"), be = el.querySelector(".be"), ct = el.querySelector(".ct"), cart = el.querySelector(".cart");
        const hj = [...el.querySelectorAll(".hj")].map((h) => ({ h, t: -1, x0: 0 }));
        let nivel = 0.5, cuenta = 0, t0 = 1200, ida = 0, tc = 0;
        const barrasAl = (v) => { const a = Math.round(4 + v * 22), b = Math.round(4 + Math.max(0, Math.min(1, v + (Math.random() - 0.5) * 0.12)) * 22); bf.setAttribute("y", 38 - a); bf.setAttribute("height", a); be.setAttribute("y", 38 - b); be.setAttribute("height", b); };
        barrasAl(nivel);
        if (REDUCIR) { p.paso(0, 16); ct.textContent = "567148"; if (cart) cart.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          if (Math.floor(t / 500) !== Math.floor((t - dt) / 500)) { nivel = Math.max(0.05, Math.min(0.95, nivel + (Math.random() - 0.5) * 0.35)); barrasAl(nivel); }
          hj.forEach((o) => { if (o.t < 0) return; o.t = Math.min(1, o.t + dt / 600); const x = o.x0 + (144 - o.x0) * o.t, y = 56 - Math.sin(o.t * Math.PI) * 14 + o.t * 6; o.h.setAttribute("x", Math.round(x)); o.h.setAttribute("y", Math.round(y)); if (o.t >= 1) { o.t = -1; o.h.setAttribute("opacity", 0); } });
          t0 -= dt;
          if (t0 < 0) {
            t0 = 1400; ida = 1 - ida; p.ir(ida ? 20 + Math.random() * 60 : 120);
            const libre = hj.find((o) => o.t < 0); if (libre) { libre.t = 0; libre.x0 = Math.round(p.st.x + 8); libre.h.setAttribute("opacity", 1); }
            cuenta = Math.min(567148, cuenta + 47000 + Math.round(Math.random() * 20000)); ct.textContent = cuenta.toLocaleString("en-US");
            if (cuenta >= 567148) { if (cart) { golpe(cart, { escena: E, alto: 10 }); } p.reaccion(fin ? "!" : "?"); tc = 3400; cuenta = 0; }
          }
          if (tc > 0) { tc -= dt; if (tc <= 0 && cart) cart.style.opacity = 0; }
        });
      },
    };
  }

  const FABRICAS = { banco: (m) => banco("b1" + m[0], m), farmacia: (m) => farmacia("b2" + m[0], m), escuela: (m) => escuela("b3" + m[0], m) };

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
