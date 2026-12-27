// Capa arcade de «SQL para preguntar»: la cifra diaria de Inglaterra (2020) y el hospital de Leeds (2013).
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

  // ---------- escenas de SQL para preguntar ----------
  const pal = {
    analista: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    medico: { saco: T("blanco"), sacoLuz: T("blanco"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("crema-suave") },
  };

  // 1 · Oficina de salud pública: el analista cruza dos listas y el tablero suma la cifra del día.
  // "antes": la cifra sube y sube, también con gente que se curó hace meses. "despues": se pausa, se pone el filtro de 28 días y baja.
  function cifra(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("cielo-bajo"), T("vacio"), 4), piso = pat(`${pre}-pi`, T("suelo"), T("pared"), 3);
    const tablero = `${R(100, 6, 54, 32, T("panel"))}${R(100, 6, 54, 1, T("anil-gris"))}${R(100, 37, 54, 1, T("sombra"))}${txt(127, 13, "CIFRA DEL DIA", T("comal-claro"), 2.8, 'text-anchor="middle"')}<g class="num"><text class="nt" x="127" y="29" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="8" fill="${T("crema")}">0</text></g>`;
    // dos listas en la pared: pruebas positivas y defunciones, con hilos que las cruzan
    let l1 = "", l2 = "";
    for (let i = 0; i < 7; i++) { l1 += R(10, 14 + i * 4, 20, 2, T("papel"), `class="r1" data-i="${i}"`); l2 += R(56, 14 + i * 4, 20, 2, T("papel"), `class="r2" data-i="${i}"`); }
    const listas = R(8, 6, 24, 44, T("madera")) + R(54, 6, 24, 44, T("madera")) + txt(10, 11, "PRUEBAS", T("crema"), 2.4) + txt(55, 11, "DEFUNC.", T("crema"), 2.4) + l1 + l2 + `<g class="hilos"></g>`;
    const sello = `<g class="filtro" opacity="0">${R(36, 52, 54, 11, T("comal"))}${R(36, 52, 54, 1, T("comal-claro"))}${txt(63, 59.5, "≤ 28 DIAS", T("comal-texto"), 3.2, 'text-anchor="middle"')}</g>`;
    const pausa = `<g class="pausa" opacity="0">${R(104, 42, 46, 10, T("salsa"))}${txt(127, 49, "EN PAUSA", T("blanco"), 3, 'text-anchor="middle"')}</g>`;
    const escritorio = R(84, 62, 44, 4, T("madera-clara")) + R(84, 66, 44, 2, T("madera")) + R(87, 68, 3, 8, T("madera")) + R(122, 68, 3, 8, T("cafe")) + R(98, 54, 14, 8, T("tinta")) + R(99, 55, 12, 6, T("vidrio"), 'class="pantalla"');
    const svg = `<defs>${muro}${piso}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${listas}</g>
      <g class="capa" data-f="0.7">${tablero}${pausa}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, `url(#${pre}-pi)`)}${R(-20, 76, 200, 1, T("pared"))}${escritorio}
        <g class="sujeto">${persona(pre + "-a", pal.analista)}</g>${sello}</g>
      ${etiqueta(4, 80, "INGLATERRA 2020", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", 40, 48);
        const nt = el.querySelector(".nt"), num = el.querySelector(".num"), hilos = el.querySelector(".hilos"), filtro = el.querySelector(".filtro"), pausaG = el.querySelector(".pausa");
        const r1 = [...el.querySelectorAll(".r1")], r2 = [...el.querySelectorAll(".r2")];
        let n = 0, cuenta = 0, fase = "cruza", t0 = 600;
        const hilo = (i, j, color) => { const y1 = 15 + i * 4, y2 = 15 + j * 4; const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); for (let k = 0; k <= 12; k++) { const x = 30 + k * 2, y = Math.round(y1 + (y2 - y1) * k / 12); g.insertAdjacentHTML("beforeend", R(x, y, 2, 1, color)); } hilos.appendChild(g); return g; };
        if (REDUCIR) { a.paso(0, 16); nt.textContent = fin ? "−5,377" : "?"; if (fin) filtro.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          a.paso(t, dt); t0 -= dt;
          if (fase === "cruza" && t0 < 0) {
            if (n < 7) {
              const j = (n * 3) % 7, viejo = n % 2 === 1;
              hilo(n, j, viejo ? T("oro") : T("salsa")); pop(r1[n]); pop(r2[j]);
              cuenta += 1; nt.textContent = String(cuenta * 1000 + (viejo ? 77 : 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); golpe(num, { escena: E, alto: 4 });
              a.ir(30 + (n % 2) * 24); n++; t0 = 700;
            } else { fase = "fin"; t0 = 800; }
          } else if (fase === "fin" && t0 < 0) {
            if (fin) {
              golpe(pausaG, { escena: E, alto: 8 });
              setTimeout(() => { golpe(filtro, { escena: E, alto: 10 }); [...hilos.children].forEach((h, k) => { if (k % 2 === 1) h.setAttribute("opacity", 0.15); }); nt.textContent = "−5,377"; golpe(num, { escena: E, alto: 6 }); E.sacudir(1); a.reaccion("!"); }, 900);
            } else { a.reaccion("?"); }
            fase = "espera"; t0 = 4200;
          } else if (fase === "espera" && t0 < 0) {
            hilos.replaceChildren(); filtro.style.opacity = 0; pausaG.style.opacity = 0; nt.textContent = "0"; n = 0; cuenta = 0; a.ir(40); fase = "cruza"; t0 = 600;
          }
        });
      },
    };
  }

  // 2 · Hospital: un monitor late y el tablero compara unidades; una barra sale muy alta.
  // "antes": la barra de Leeds alta y la duda. "despues": llegan las carpetas que faltaban y la barra baja al rango.
  function hospital(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("blanco"), T("vidrio"), 2), piso = pat(`${pre}-pi`, T("crema-suave"), T("piedra"), 5);
    const H0 = [9, 8, 10, 22, 9, 8];
    let barras = ""; H0.forEach((h, i) => { barras += R(12 + i * 10, 40 - h, 6, h, i === 3 ? T("salsa") : T("anil"), i === 3 ? 'class="bl"' : ""); });
    const tablero = R(8, 8, 66, 36, T("panel")) + R(8, 8, 66, 1, T("anil-gris")) + txt(11, 14, "MORTALIDAD", T("comal-claro"), 2.6) + barras + R(10, 31, 62, 1, T("crema"), 'opacity=".6"') + txt(42, 42.5, "LEEDS", T("crema"), 1.8) ;
    const monitor = R(96, 12, 30, 20, T("tinta")) + R(98, 14, 26, 16, T("noche")) + `<g class="ecg"></g>` + R(108, 32, 6, 6, T("gris"));
    let carpetas = ""; for (let i = 0; i < 5; i++) carpetas += R(0, 0, 8, 6, T("comal"), `class="cp" opacity="0"`);
    const cama = R(124, 56, 30, 6, T("blanco")) + R(124, 62, 30, 3, T("anil-gris")) + R(126, 65, 2, 11, T("gris")) + R(150, 65, 2, 11, T("gris")) + R(124, 50, 6, 6, T("crema"));
    const res = `<g class="res" opacity="0">${R(20, 48, 96, 11, T("panel"))}${R(20, 48, 96, 1, T("anil-gris"))}${txt(68, 55.5, fin ? "DATOS COMPLETOS: EN RANGO" : "¿EL DOBLE?", T("comal-claro"), 3, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}${piso}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 44, 200, 3, T("vidrio"))}${tablero}${monitor}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, `url(#${pre}-pi)`)}${R(-20, 76, 200, 1, T("piedra-oscura"))}${cama}
        <g class="sujeto">${persona(pre + "-d", pal.medico)}</g>${carpetas}${res}</g>
      ${etiqueta(4, 80, "LEEDS 2013", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const d = animarPersona(el, pre + "-d", 90, 48); d.st.dir = -1;
        const ecg = el.querySelector(".ecg"), bl = el.querySelector(".bl"), cps = [...el.querySelectorAll(".cp")], resG = el.querySelector(".res");
        let fase = "mira", t0 = 1800, k = 0;
        const latido = (t) => { let s = ""; for (let x = 0; x < 26; x++) { const f = (x + Math.floor(t / 70)) % 13; const y = f === 5 ? 17 : f === 6 ? 26 : f === 7 ? 20 : 22; s += R(98 + x, 14 + (y - 14) * 0.8, 1, 1, T("comal-claro")); } ecg.innerHTML = s; };
        const alto = (h) => { bl.setAttribute("y", 40 - h); bl.setAttribute("height", h); };
        if (REDUCIR) { d.paso(0, 16); latido(0); resG.setAttribute("opacity", 1); if (fin) alto(10); return; }
        E.loop((t, dt) => {
          d.paso(t, dt); latido(t); t0 -= dt;
          if (fase === "mira" && t0 < 0) { d.ir(44); fase = "llega"; }
          else if (fase === "llega" && Math.abs(d.st.x - 44) < 1) { golpe(resG, { escena: E, alto: 8 }); d.reaccion(fin ? "…" : "?"); fase = fin ? "carpetas" : "espera"; t0 = fin ? 900 : 3600; }
          else if (fase === "carpetas" && t0 < 0) {
            if (k < cps.length) {
              const c = cps[k]; c.setAttribute("opacity", 1); const x0 = 170, y0 = 30 + k * 6;
              c.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${30 + k * 4}px,${10}px)` }], { duration: 520, easing: "steps(8,end)", fill: "forwards" });
              alto(22 - (k + 1) * 2.4); k++; t0 = 520;
            } else { E.sacudir(1); d.reaccion("!"); resG.querySelector("text").textContent = "COMPLETOS: EN RANGO"; pop(resG); fase = "espera"; t0 = 3400; }
          } else if (fase === "espera" && t0 < 0) {
            resG.style.opacity = 0; cps.forEach((c) => { c.getAnimations().forEach((a) => a.cancel()); c.setAttribute("opacity", 0); }); alto(22); k = 0; d.ir(90); fase = "mira"; t0 = 1800;
            if (fin) resG.querySelector("text").textContent = "DATOS COMPLETOS: EN RANGO";
          }
        });
      },
    };
  }

  const FABRICAS = { cifra: (m) => cifra("b1" + m[0], m), hospital: (m) => hospital("b2" + m[0], m) };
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
