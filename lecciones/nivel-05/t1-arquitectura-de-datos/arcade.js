// Capa arcade de «Arquitectura de datos»: el censo de 1930 y la tienda de Minneapolis.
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

  // ---------- escenas de Arquitectura de datos ----------
  const pal = {
    sociologo: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), sombrero: T("cafe"), sombreroLuz: T("madera") },
    clienta: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("negro") },
  };

  // 1 · Oficina de estadística: el sociólogo lleva tarjetas del archivero al escritorio y el mural por estados crece.
  // "antes": el mural por estado y la pregunta abierta. "despues": el mural se voltea a personas y aparecen las dos cifras.
  function censo(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 4), piso = pat(`${pre}-pi`, T("madera"), T("madera-clara"), 3);
    let barras = "", gente = "";
    for (let i = 0; i < 6; i++) {
      const x = 14 + i * 11, h = 8 + i * 3;
      barras += R(x, 42 - h, 7, h, T("anil"), `class="bar" data-h="${h}"`);
      for (let k = 0; k <= i; k++) gente += R(x + (k % 3) * 2, 42 - h - 3 - Math.floor(k / 3) * 3, 1, 2, T("salsa"), 'class="inm"');
    }
    const mural = R(8, 6, 76, 42, T("panel")) + R(8, 6, 76, 1, T("anil-gris")) + R(8, 47, 76, 1, T("sombra")) + txt(12, 12, "POR ESTADO", T("comal-claro"), 3) +
      `<g class="vistaE">${barras}${gente}${R(14, 36, 64, 1, T("salsa"), 'opacity=".0" class="tend"')}</g>` +
      `<g class="vistaP" opacity="0">${R(20, 22, 16, 20, T("salsa"))}${R(52, 16, 16, 26, T("anil"))}${txt(18, 46, "INMIG.", T("crema"), 2.6)}${txt(50, 46, "NACIDOS", T("crema"), 2.6)}</g>`;
    let cajones = ""; for (let i = 0; i < 4; i++) cajones += R(124, 32 + i * 11, 22, 9, T("madera-clara")) + R(133, 35 + i * 11, 4, 2, T("oro"));
    const archivero = R(122, 30, 26, 46, T("madera")) + cajones;
    const escritorio = R(56, 62, 46, 4, T("madera-clara")) + R(56, 66, 46, 2, T("madera")) + R(59, 68, 3, 8, T("madera")) + R(96, 68, 3, 8, T("cafe"));
    let pila = ""; for (let i = 0; i < 8; i++) pila += R(64, 60 - i, 12, 1, i % 2 ? T("papel") : T("crema"), `class="pl" opacity="0"`);
    const lampara = R(88, 50, 2, 12, T("gris")) + R(84, 48, 10, 3, T("comal"));
    const svg = `<defs>${muro}${piso}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 52, 200, 2, T("madera"))}${mural}${R(92, 8, 22, 16, T("ventana-noche"))}${R(92, 8, 22, 16, T("vidrio"), 'opacity=".25"')}${R(102, 8, 1, 16, T("madera"))}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, `url(#${pre}-pi)`)}${R(-20, 76, 200, 1, T("madera-clara"))}${archivero}${escritorio}${pila}${lampara}
        <g class="sujeto">${persona(pre + "-p", pal.sociologo)}</g>
        <g class="tarjeta" opacity="0">${R(0, 0, 5, 3, T("crema"))}${R(1, 1, 3, 1, T("salsa"))}</g>
        <g class="res" opacity="0">${R(22, 50, 116, 11, T("panel"))}${R(22, 50, 116, 1, T("anil-gris"))}${R(22, 60, 116, 1, T("sombra"))}${txt(80, 57.5, fin ? "ESTADO −0.53 · PERSONA +0.12" : "¿Y CADA PERSONA?", T("comal-claro"), 3.2, 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "CENSO DE 1930", 58)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 100, 48);
        const pl = [...el.querySelectorAll(".pl")], tj = el.querySelector(".tarjeta"), res = el.querySelector(".res");
        const vE = el.querySelector(".vistaE"), vP = el.querySelector(".vistaP"), tend = el.querySelector(".tend"), bars = [...el.querySelectorAll(".bar")];
        let n = 0, fase = "ir", t0 = 500;
        if (REDUCIR) { p.paso(0, 16); pl.forEach((x) => x.setAttribute("opacity", 1)); res.setAttribute("opacity", 1); if (fin) { vE.setAttribute("opacity", 0); vP.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          const lleva = fase === "vuelve";
          tj.setAttribute("opacity", lleva ? 1 : 0);
          tj.setAttribute("transform", `translate(${Math.round(p.st.x + (p.st.dir > 0 ? 12 : -1))} ${Math.round(p.st.y + 16)})`);
          t0 -= dt;
          if (fase === "ir" && t0 < 0) { p.ir(118); fase = "toma"; }
          else if (fase === "toma" && Math.abs(p.st.x - 118) < 1) { fase = "vuelve"; p.ir(70); }
          else if (fase === "vuelve" && Math.abs(p.st.x - 70) < 1) {
            if (n < pl.length) { pl[n].setAttribute("opacity", 1); pop(pl[n]); const b = bars[n % 6]; pop(b); n++; }
            if (n >= pl.length) { fase = "res"; t0 = 300; tend.setAttribute("opacity", 0.8); } else { fase = "ir"; t0 = 200; }
          } else if (fase === "res" && t0 < 0) {
            golpe(res, { escena: E, alto: 10 });
            if (fin) { setTimeout(() => { vE.setAttribute("opacity", 0); vP.setAttribute("opacity", 1); pop(vP); E.sacudir(1); p.reaccion("!"); }, 700); }
            else p.reaccion("?");
            fase = "espera"; t0 = 3600;
          } else if (fase === "espera" && t0 < 0) {
            res.style.opacity = 0; pl.forEach((x) => x.setAttribute("opacity", 0)); tend.setAttribute("opacity", 0); vE.setAttribute("opacity", 1); vP.setAttribute("opacity", 0); n = 0; fase = "ir"; t0 = 600;
          }
        });
      },
    };
  }

  // 2 · Tienda: la clienta recorre el pasillo; cada compra vuela a la misma tarjeta de cliente.
  // "antes": al final llega un folleto cerrado con un signo de pregunta. "despues": el folleto trae la podadora junto a los pañales.
  function tienda(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("crema"), T("crema-suave"), 3), piso = pat(`${pre}-pi`, T("piedra"), T("piedra-oscura"), 6);
    const COL = ["anil", "comal", "rosa", "vidrio", "suadero", "oro", "salsa-clara", "anil-gris"];
    let repisas = "";
    for (let r = 0; r < 3; r++) {
      repisas += R(0, 14 + r * 14, 104, 2, T("madera-clara"));
      for (let i = 0; i < 16; i++) { const h = 4 + ((i * 7 + r * 3) % 4); repisas += R(2 + i * 6.4, 14 + r * 14 - h, 5, h, T(COL[(i + r * 3) % COL.length])); }
    }
    // tres productos señal: loción, calcio, algodón (se iluminan y vuelan al carrito)
    const SEN = [{ x: 30, y: 36, c: "blanco" }, { x: 60, y: 22, c: "comal-claro" }, { x: 88, y: 36, c: "crema" }];
    const senales = SEN.map((s, i) => `<g class="sen" data-i="${i}">${R(s.x, s.y, 5, 6, T(s.c))}${R(s.x, s.y, 5, 1, T("blanco"))}</g>`).join("");
    const carrito = `<g class="carro">${R(0, 0, 14, 8, T("gris"))}${R(1, 1, 12, 6, T("anil-gris"))}${R(-2, -3, 2, 4, T("gris"))}${R(1, 9, 3, 3, T("negro"))}${R(10, 9, 3, 3, T("negro"))}</g>`;
    const ficha = `<g class="ficha">${R(118, 6, 38, 22, T("panel"))}${R(118, 6, 38, 1, T("anil-gris"))}${R(118, 27, 38, 1, T("sombra"))}${txt(121, 13, "CLIENTE", T("comal-claro"), 2.8)}${txt(121, 20, "C-104", T("crema"), 3.6)}<g class="pts">${R(121, 23, 3, 2, T("vacio"))}${R(126, 23, 3, 2, T("vacio"))}${R(131, 23, 3, 2, T("vacio"))}</g></g>`;
    const folleto = fin
      ? `<g class="fol" opacity="0">${R(112, 34, 44, 30, T("papel"))}${R(112, 34, 44, 1, T("blanco"))}${txt(134, 40, "OFERTAS", T("salsa"), 3, 'text-anchor="middle"')}${R(116, 44, 16, 8, T("anil"))}${R(118, 52, 3, 3, T("negro"))}${R(127, 52, 3, 3, T("negro"))}${R(130, 40, 1, 6, T("gris"))}${R(138, 45, 14, 9, T("blanco"))}${R(140, 47, 10, 2, T("vidrio"))}${txt(124, 61, "PODADORA", T("tinta"), 1.8, 'text-anchor="middle"')}${txt(145, 61, "PAÑALES", T("tinta"), 1.8, 'text-anchor="middle"')}</g>`
      : `<g class="fol" opacity="0">${R(116, 38, 36, 24, T("papel"))}${R(116, 38, 36, 1, T("blanco"))}${R(116, 38, 18, 12, T("papel-sombra"), 'opacity=".5"')}${txt(134, 56, "?", T("salsa"), 8, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}${piso}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, -10, 200, 3, T("salsa"))}${repisas}${R(0, 44, 104, 3, T("madera"))}</g>
      <g class="capa" data-f="0.7">${ficha}</g>
      <g class="capa" data-f="1">${R(-20, 64, 200, 26, `url(#${pre}-pi)`)}${R(-20, 64, 200, 1, T("piedra-oscura"))}${senales}
        <g class="sujeto">${persona(pre + "-c", pal.clienta)}</g>${carrito}${folleto}</g>
      ${etiqueta(4, 80, "MINNEAPOLIS", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const c = animarPersona(el, pre + "-c", 4, 38);
        const carro = el.querySelector(".carro"), sen = [...el.querySelectorAll(".sen")], pts = [...el.querySelectorAll(".pts rect")], fol = el.querySelector(".fol"), ficha = el.querySelector(".ficha");
        let k = 0, fase = "camina", t0 = 400;
        const ubicar = () => carro.setAttribute("transform", `translate(${Math.round(c.st.x + 17)} ${Math.round(c.st.y + 19)})`);
        if (REDUCIR) { c.paso(0, 16); ubicar(); pts.forEach((p) => p.setAttribute("fill", T("comal-claro"))); fol.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          c.paso(t, dt); ubicar(); t0 -= dt;
          if (fase === "camina" && t0 < 0) { c.ir(96); fase = "compra"; }
          if (fase === "compra") {
            if (k < SEN.length && c.st.x + 20 > SEN[k].x) {
              const g = sen[k], s = SEN[k], i = k; k++;
              const dx = Math.round(c.st.x + 21 - s.x), dy = Math.round(c.st.y + 19 - s.y);
              g.animate([{ transform: "translate(0,0)" }, { transform: `translate(${dx / 2}px,${dy - 14}px)` }, { transform: `translate(${dx}px,${dy}px)`, opacity: 0 }], { duration: 520, easing: "steps(8,end)", fill: "forwards" })
                .finished.then(() => { pts[i].setAttribute("fill", T("comal-claro")); pop(pts[i]); pop(ficha); });
            }
            if (Math.abs(c.st.x - 96) < 1) { fase = "folleto"; t0 = 900; }
          } else if (fase === "folleto" && t0 < 0) {
            golpe(fol, { escena: E, alto: 14 }); c.reaccion(fin ? "!" : "?"); if (fin) E.sacudir(1);
            fase = "espera"; t0 = 3400;
          } else if (fase === "espera" && t0 < 0) {
            fol.style.opacity = 0; sen.forEach((g) => g.getAnimations().forEach((a) => a.cancel())); pts.forEach((p) => p.setAttribute("fill", T("vacio")));
            c.st.x = 4; c.ir(4); k = 0; fase = "camina"; t0 = 500;
          }
        });
      },
    };
  }

  const FABRICAS = { censo: (m) => censo("a1" + m[0], m), tienda: (m) => tienda("a2" + m[0], m) };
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
