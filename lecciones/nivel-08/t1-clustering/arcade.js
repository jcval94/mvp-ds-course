// Capa arcade de «Nivel 8 · Clustering». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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

  // ---------- escenas de Clustering ----------
  const pal = {
    examinador: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    cientifica: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("oro") },
    granjera: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("crema-suave") },
    biologo: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
  };
  // Huella dactilar de pixel: anillos con huecos alrededor de (cx, cy).
  function huella(cx, cy, n, f, hueco = 0) {
    let s = "";
    for (let i = 1; i <= n; i++) {
      const r = i * 2;
      s += R(cx - r, cy - r, 2 * r, 1, f) + R(cx - r, cy + r, 2 * r - (i % 2 ? 3 : 0), 1, f) + R(cx - r, cy - r, 1, 2 * r, f) + R(cx + r - 1, cy - r + (i === hueco ? 3 : 0), 1, 2 * r - (i === hueco ? 3 : 0), f);
    }
    return s;
  }

  // 1 · Laboratorio del FBI, 2004: la huella de Madrid y la lista de 20 candidatos.
  // "antes": el examinador va de la huella al candidato 4. "despues": llega la ficha de España y la línea se va al otro hombre.
  function huellas(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("anil-gris"), T("gris"), 4);
    const monitor = R(6, 12, 50, 40, T("tinta")) + R(8, 14, 46, 36, T("noche")) + `<g class="hu">${huella(31, 32, 6, T("crema"), 4)}</g>` + R(28, 52, 8, 6, T("tinta")) + R(20, 58, 24, 2, T("tinta")) + txt(9, 19, "MADRID", T("comal"), 3);
    let filas = ""; for (let i = 0; i < 9; i++) filas += `<g class="fila" data-i="${i}">${R(104, 14 + i * 5, 44, 4, i === 3 ? T("pared") : T("tinta"))}${txt(106, 17.5 + i * 5, `#${i + 1}`, T("crema-suave"), 2.6)}${R(116, 15.5 + i * 5, 20 + ((i * 7) % 9), 1, T("crema-suave"), 'opacity=".5"')}</g>`;
    const lista = R(100, 8, 52, 60, T("panel")) + R(100, 8, 52, 1, T("anil-gris")) + txt(103, 12.5, "20 MAS PARECIDAS", T("comal-claro"), 2.6) + filas + `<g class="cuatro" opacity="0">${R(104, 29, 44, 4, T("comal"), 'opacity=".35"')}${txt(117, 32.4, "MAYFIELD", T("crema"), 2.4)}</g>`;
    const ficha = fin ? `<g class="ficha" opacity="0">${R(66, 4, 32, 30, T("papel"))}${R(66, 4, 32, 1, T("blanco"))}${txt(68, 9, "ESPAÑA", T("salsa"), 2.6)}${huella(82, 20, 4, T("tinta"), 2)}${txt(68, 31.5, "DAOUD", T("tinta"), 3)}</g>` : "";
    const linea = `<line class="ln" x1="56" y1="31" x2="56" y2="31" stroke="${T("comal-claro")}" stroke-width="1"/>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 0, 200, 2, T("gris"))}</g>
      <g class="capa" data-f="0.7">${monitor}${lista}${ficha}${linea}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${R(58, 62, 40, 3, T("madera-clara"))}${R(60, 65, 3, 11, T("madera"))}${R(93, 65, 3, 11, T("madera"))}
        <g class="sujeto">${persona(pre + "-e", pal.examinador)}</g></g>
      ${etiqueta(4, 80, "FBI 2004", 38)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-e", 64, 48);
        const filas = [...el.querySelectorAll(".fila")], cuatro = el.querySelector(".cuatro"), ficha = el.querySelector(".ficha"), lin = el.querySelector(".ln"), hu = el.querySelector(".hu");
        let fase = "lista", t0 = 400, k = 0;
        const trazar = (x2, y2) => { lin.setAttribute("x2", x2); lin.setAttribute("y2", y2); };
        if (REDUCIR) { p.paso(0, 16); filas.forEach((f) => f.setAttribute("opacity", 1)); cuatro.setAttribute("opacity", 1); if (fin) { ficha.setAttribute("opacity", 1); trazar(70, 20); } else trazar(104, 31); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          hu.setAttribute("opacity", Math.floor(t / 500) % 6 === 0 ? 0.6 : 1);
          t0 -= dt;
          if (fase === "lista") { if (t0 < 0) { if (k < filas.length) { filas[k].setAttribute("opacity", 1); pop(filas[k]); k++; t0 = 160; } else { fase = "cuatro"; t0 = 500; } } }
          else if (fase === "cuatro" && t0 < 0) { cuatro.setAttribute("opacity", 1); golpe(cuatro, { escena: E, alto: 6 }); trazar(104, 31); p.ir(84); fase = "mira"; t0 = 1800; }
          else if (fase === "mira" && t0 < 0) { p.reaccion(fin ? "…" : "?"); if (fin) { ficha.style.opacity = 1; golpe(ficha, { escena: E, alto: 12 }); fase = "espana"; t0 = 900; } else { fase = "reinicia"; t0 = 2600; } }
          else if (fase === "espana" && t0 < 0) { trazar(72, 22); E.sacudir(1); p.reaccion("!"); p.ir(70); fase = "reinicia"; t0 = 3200; }
          else if (fase === "reinicia" && t0 < 0) { filas.forEach((f) => f.setAttribute("opacity", 0)); cuatro.setAttribute("opacity", 0); if (ficha) ficha.style.opacity = 0; trazar(56, 31); k = 0; p.ir(64); fase = "lista"; t0 = 600; }
        });
        filas.forEach((f) => f.setAttribute("opacity", 0));
      },
    };
  }

  // 2 · Lund, 2018: los puntos de pacientes se pintan de cinco colores. "despues": aparece la comparación de Exeter.
  function clinica(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 3);
    const COL = ["comal", "anil", "salsa", "vidrio", "rosa"];
    let pts = ""; for (let i = 0; i < 70; i++) { const a = (i * 2.399) % 6.283, r = 3 + ((i * 37) % 17); pts += R(Math.round(40 + Math.cos(a) * r * 1.5), Math.round(32 + Math.sin(a) * r * 0.9), 2, 2, T("crema-suave"), `class="pt" data-g="${Math.floor((a / 6.283) * 5) % 5}"`); }
    const pantalla = R(8, 6, 66, 52, T("madera")) + R(10, 8, 62, 48, T("noche")) + pts + txt(12, 14, "K = 5", T("comal-claro"), 3);
    const comp = fin ? `<g class="comp" opacity="0">${R(86, 8, 64, 40, T("panel"))}${R(86, 8, 64, 1, T("anil-gris"))}${txt(89, 14, "EXETER 2019", T("comal-claro"), 2.8)}${txt(89, 25, "GRUPOS", T("crema"), 2.6)}${R(112, 21, 0, 5, T("anil-gris"), 'class="b1"')}${txt(89, 37, "4 MEDIDAS", T("crema"), 2.6)}${R(112, 33, 0, 5, T("comal"), 'class="b2"')}${txt(89, 45, "HbA1c A 3 AÑOS", T("crema-suave"), 2.2)}</g>` : "";
    const tubos = R(100, 58, 30, 3, T("madera-clara")) + [0, 1, 2, 3, 4].map((i) => R(102 + i * 6, 48, 3, 10, T("vidrio")) + R(102 + i * 6, 53, 3, 5, T(COL[i]))).join("");
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="0.7">${pantalla}${comp}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("piedra-oscura"))}${R(-20, 76, 200, 1, T("piedra"))}${tubos}${R(96, 61, 40, 15, T("piedra"))}
        <g class="sujeto">${persona(pre + "-c", pal.cientifica)}</g></g>
      ${etiqueta(4, 80, "LUND 2018", 42)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-c", 78, 48); p.st.dir = -1;
        const pts = [...el.querySelectorAll(".pt")], comp = el.querySelector(".comp"), b1 = el.querySelector(".b1"), b2 = el.querySelector(".b2");
        let k = 0, t0 = 600, fase = "pinta", barra = 0;
        const pintar = (q) => q.setAttribute("fill", T(COL[+q.dataset.g]));
        if (REDUCIR) { p.paso(0, 16); pts.forEach(pintar); if (fin) { comp.setAttribute("opacity", 1); b1.setAttribute("width", 11); b2.setAttribute("width", 24); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "pinta" && t0 < 0) { for (let j = 0; j < 4 && k < pts.length; j++, k++) pintar(pts[k]); t0 = 70; if (k >= pts.length) { p.reaccion(fin ? "?" : "!"); fase = fin ? "comp" : "espera"; t0 = 1400; } }
          else if (fase === "comp" && t0 < 0) { comp.style.opacity = 1; golpe(comp, { escena: E, alto: 10 }); fase = "barras"; barra = 0; t0 = 600; }
          else if (fase === "barras") { barra = Math.min(1, barra + dt / 1800); b1.setAttribute("width", Math.round(11 * barra)); b2.setAttribute("width", Math.round(24 * barra)); if (barra >= 1 && t0 < -1800) { p.ir(70); p.reaccion("!"); fase = "espera"; t0 = 3000; } }
          else if (fase === "espera" && t0 < 0) { pts.forEach((q) => q.setAttribute("fill", T("crema-suave"))); if (comp) { comp.style.opacity = 0; b1.setAttribute("width", 0); b2.setAttribute("width", 0); } p.ir(78); k = 0; fase = "pinta"; t0 = 800; }
        });
      },
    };
  }

  // 3 · Kansas: el alfiler cae en el jardín de una granja. "despues": de noche, llegan autos con luces.
  function granja(pre, modo) {
    const fin = modo === "despues";
    const c = fin ? cielo(pre, T("noche"), T("cielo-bajo"), -10, 50) : cielo(pre, T("morado-claro"), T("naranja"), -10, 50);
    const casa = R(18, 34, 34, 26, T("papel")) + R(18, 34, 34, 2, T("blanco")) + `<polygon points="14,35 35,20 56,35" fill="${T("ladrillo")}"/>` + R(24, 42, 6, 6, fin ? T("ventana") : T("ventana-noche")) + R(40, 42, 6, 6, fin ? T("ventana") : T("ventana-noche")) + R(32, 48, 6, 12, T("madera")) + R(16, 58, 40, 2, T("madera-clara"));
    const granero = R(118, 30, 32, 30, T("salsa")) + `<polygon points="114,31 134,18 154,31" fill="${T("ladrillo")}"/>` + R(128, 42, 12, 18, T("rosa-oscuro")) + R(128, 42, 12, 1, T("blanco")) + R(133, 42, 1, 18, T("blanco"));
    const molino = R(96, 26, 2, 34, T("gris")) + `<g class="aspas">${R(91, 25, 12, 2, T("crema-suave"))}${R(96, 20, 2, 12, T("crema-suave"))}</g>`;
    let cerca = ""; for (let i = 0; i < 20; i++) cerca += R(i * 9 - 10, 62, 1, 6, T("madera")); cerca += R(-20, 63, 200, 1, T("madera")) + R(-20, 66, 200, 1, T("madera"));
    const alfiler = `<g class="pin">${R(64, 40, 8, 8, T("salsa"))}${R(66, 41, 3, 3, T("salsa-clara"))}${R(67, 48, 2, 8, T("gris"))}</g>`;
    const auto = (cls, x, f) => `<g class="${cls}" transform="translate(${x} 0)">${R(0, 64, 22, 6, f)}${R(4, 59, 12, 5, f)}${R(6, 60, 4, 3, T("vidrio"))}${R(2, 70, 4, 3, T("negro"))}${R(16, 70, 4, 3, T("negro"))}${cls === "patrulla" ? `<g class="torreta">${R(8, 57, 3, 2, T("salsa"))}${R(11, 57, 3, 2, T("anil"))}</g>` : ""}</g>`;
    const letrero = fin ? `<g class="letrero" opacity="0">${R(4, 54, 1, 14, T("madera"))}${R(0, 48, 30, 8, T("papel"))}${txt(1.5, 53.5, "NO HAY NADA", T("tinta"), 2.4)}</g>` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}${R(-20, 46, 200, 30, fin ? T("suelo") : T("arena"))}${fin ? "" : R(120, 6, 8, 8, T("comal-claro"))}</g>
      <g class="capa" data-f="0.7">${granero}${molino}${casa}</g>
      <g class="capa" data-f="1">${R(-20, 68, 200, 22, fin ? T("cafe-oscuro") : T("piedra-oscura"))}${cerca}${alfiler}
        <g class="sujeto">${persona(pre + "-g", pal.granjera)}</g>${fin ? auto("patrulla", 170, T("blanco")) + auto("otro", 200, T("anil-gris")) : ""}${letrero}
        <g class="cont">${R(60, 2, 96, 10, T("panel"))}${R(60, 2, 96, 1, T("anil-gris"))}<text class="ip" x="108" y="9" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("comal-claro")}">IP AQUI: 0</text></g></g>
      ${etiqueta(4, 80, "KANSAS 38N 97O", 60)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-g", 34, 40);
        const pin = el.querySelector(".pin"), ip = el.querySelector(".ip"), aspas = el.querySelector(".aspas"), patr = el.querySelector(".patrulla"), otro = el.querySelector(".otro"), tor = el.querySelector(".torreta"), letr = el.querySelector(".letrero");
        let fase = "cae", t0 = 500, n = 0, xa = 170, xb = 200;
        const meta = 600e6;
        if (REDUCIR) { p.paso(0, 16); ip.textContent = "IP AQUI: 600 000 000"; if (fin) { patr.setAttribute("transform", "translate(78 0)"); otro.setAttribute("transform", "translate(104 0)"); letr.setAttribute("opacity", 1); } return; }
        pin.style.opacity = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          aspas.setAttribute("transform", Math.floor(t / 300) % 2 ? "translate(0 0)" : "translate(0 1)");
          if (tor) tor.setAttribute("opacity", Math.floor(t / 200) % 2);
          if (fase === "cae" && t0 < 0) { pin.style.opacity = 1; golpe(pin, { escena: E, alto: 40 }); fase = "cuenta"; t0 = 600; }
          else if (fase === "cuenta") { n = Math.min(meta, n + dt * 120000 * (1 + n / 4e6)); ip.textContent = "IP AQUI: " + Math.round(n).toLocaleString("es-MX").replace(/,/g, " "); if (n >= meta) { p.reaccion(fin ? "!" : "?"); fase = fin ? "autos" : "espera"; t0 = 1800; } }
          else if (fase === "autos") { xa = Math.max(78, xa - dt * 0.05); xb = Math.max(104, xb - dt * 0.05); patr.setAttribute("transform", `translate(${Math.round(xa)} 0)`); otro.setAttribute("transform", `translate(${Math.round(xb)} 0)`); if (xa <= 78 && xb <= 104) { E.sacudir(1); p.reaccion("!"); letr.style.opacity = 1; golpe(letr, { escena: E, alto: 8 }); fase = "espera"; t0 = 3200; } }
          else if (fase === "espera" && t0 < 0) { n = 0; ip.textContent = "IP AQUI: 0"; pin.style.opacity = 0; if (patr) { xa = 170; xb = 200; patr.setAttribute("transform", "translate(170 0)"); otro.setAttribute("transform", "translate(200 0)"); letr.style.opacity = 0; } fase = "cae"; t0 = 900; }
        });
      },
    };
  }

  // 4 · Heidelberg, 2011: bacterias de colores caen en tres frascos. "despues": los frascos se van y queda un degradado.
  function frascos(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("crema-suave"), 3);
    const frasco = (x, l) => `<g class="fr">${R(x, 40, 18, 22, T("vidrio"), 'opacity=".45"')}${R(x, 40, 1, 22, T("blanco"))}${R(x + 17, 40, 1, 22, T("anil-gris"))}${R(x - 1, 38, 20, 3, T("gris"))}${R(x, 62, 18, 1, T("anil-gris"))}${txt(x + 7, 70, l, T("tinta"), 4)}</g>`;
    const COLS = ["comal", "oro", "salsa-clara", "rosa", "anil", "vidrio"];
    let bac = ""; for (let i = 0; i < 36; i++) bac += R(0, 0, 2, 2, T(COLS[i % 6]), `class="bac" data-c="${i % 6}"`);
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(110, 8, 40, 26, T("tinta"))}${R(112, 10, 36, 22, T("noche"))}${txt(114, 17, "NATURE", T("crema"), 2.8)}${txt(114, 25, fin ? "2017" : "2011", T("comal-claro"), 3)}</g>
      <g class="capa" data-f="1">${R(-20, 62, 200, 4, T("madera-clara"))}${R(-20, 66, 200, 24, T("madera"))}<g class="frascos">${frasco(28, "B")}${frasco(58, "P")}${frasco(88, "R")}</g>${bac}
        <g class="sujeto">${persona(pre + "-b", pal.biologo)}</g>
        <g class="letra" opacity="0">${R(20, 4, 86, 10, T("panel"))}${R(20, 4, 86, 1, T("anil-gris"))}${txt(63, 11, fin ? "2? 3? 4? DEGRADADO" : "3 ENTEROTIPOS?", T("comal-claro"), 3, 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "HEIDELBERG 2011", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-b", 132, 34); p.st.dir = -1;
        const bs = [...el.querySelectorAll(".bac")].map((b, i) => ({ b, c: +b.dataset.c, x: -10 - i * 7, y: 16 + ((i * 13) % 18), dx: 0 })), frs = el.querySelector(".frascos"), letra = el.querySelector(".letra");
        // destino: frasco según color (dos colores por frasco) o lugar en la franja del degradado
        bs.forEach((o, i) => { o.fx = 30 + Math.floor(o.c / 2) * 30 + (i % 7) * 2; o.fy = 50 + ((i * 3) % 10); o.gx = 22 + o.c * 14 + (i % 5) * 2; o.gy = 44 + ((i * 7) % 12); });
        let fase = "vuela", t0 = 0;
        if (REDUCIR) { p.paso(0, 16); bs.forEach((o) => { o.b.setAttribute("x", fin ? o.gx : o.fx); o.b.setAttribute("y", fin ? o.gy : o.fy); }); if (fin) frs.setAttribute("opacity", 0.15); letra.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "vuela" || fase === "degrada") {
            let quietas = 0;
            bs.forEach((o, i) => {
              const tx = fase === "vuela" ? o.fx : o.gx, ty = fase === "vuela" ? o.fy : o.gy;
              if (Math.abs(o.x - tx) > 0.5) o.x += Math.sign(tx - o.x) * Math.min(Math.abs(tx - o.x), dt * 0.04); else quietas++;
              o.y += (ty - o.y) * Math.min(1, dt * 0.004) + (o.x < tx - 2 ? Math.sin((t + i * 200) / 160) * 0.3 : 0);
              o.b.setAttribute("x", Math.round(o.x)); o.b.setAttribute("y", Math.round(o.y));
            });
            if (quietas === bs.length && t0 < 0) {
              if (fase === "vuela") { letra.style.opacity = 1; golpe(letra, { escena: E, alto: 8 }); p.reaccion("?"); if (fin) { fase = "pausa"; t0 = 1500; } else { fase = "espera"; t0 = 3000; } }
              else { p.reaccion("!"); fase = "espera"; t0 = 3400; }
            }
          } else if (fase === "pausa" && t0 < 0) { frs.style.transition = "opacity .6s steps(4,end)"; frs.style.opacity = 0.15; letra.style.opacity = 0; setTimeout(() => { letra.querySelector("text").textContent = "2? 3? 4? DEGRADADO"; letra.style.opacity = 1; }, 900); fase = "degrada"; t0 = 900; }
          else if (fase === "espera" && t0 < 0) { bs.forEach((o, i) => { o.x = -10 - i * 7; }); frs.style.opacity = 1; letra.style.opacity = 0; if (fin) letra.querySelector("text").textContent = "3 ENTEROTIPOS?"; fase = "vuela"; t0 = 0; }
        });
        if (fin) letra.querySelector("text").textContent = "3 ENTEROTIPOS?";
      },
    };
  }

  const FABRICAS = { huellas: (m) => huellas("h" + m[0], m), clinica: (m) => clinica("k" + m[0], m), granja: (m) => granja("g" + m[0], m), frascos: (m) => frascos("f" + m[0], m) };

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

