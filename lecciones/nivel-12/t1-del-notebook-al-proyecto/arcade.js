// Capa arcade de «Nivel 12 · Del notebook al proyecto». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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

  // ---------- escenas de «Del notebook al proyecto» ----------
  const pal = {
    perito: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    investigadora: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    soldado: { saco: T("arena"), sacoLuz: T("piedra"), sacoSom: T("piedra-oscura"), pant: T("arena"), pantSom: T("piedra-oscura"), pelo: T("cafe"), sombrero: T("piedra-oscura") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  const cartel = (cls, x, y, w, s) => `<g class="${cls}" opacity="0">${R(x, y, w, 11, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y + 10, w, 1, T("sombra"))}${texto(cls + "-t", x + w / 2, y + 7.5, s, T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;

  // 1 · Oklahoma 2013: sala del juzgado, pantalla con las piezas del programa.
  // "antes": piezas sueltas con pocas líneas. "despues": se llenan de cruces, letrero 10,000+ GLOBALES y veredicto.
  function jurado(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("madera"), T("cafe"), 3);
    const cajas = [[70, 12], [96, 12], [122, 12], [70, 28], [96, 28], [122, 28], [83, 42], [109, 42]];
    const piezas = cajas.map(([x, y]) => R(x, y, 16, 8, T("anil-gris")) + R(x, y, 16, 1, T("vidrio"))).join("");
    const pantalla = R(64, 6, 82, 50, T("crema")) + R(64, 6, 82, 1, T("blanco")) + R(64, 55, 82, 1, T("papel-sombra")) + `<g class="hilos"></g>` + piezas;
    const estrado = R(4, 54, 46, 22, T("madera-clara")) + R(4, 54, 46, 2, T("oro")) + R(10, 46, 34, 8, T("madera")) + R(8, 60, 38, 1, T("madera"));
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 0, 200, 2, T("cafe-oscuro"))}</g>
      <g class="capa" data-f="0.7">${pantalla}${estrado}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        <g class="sujeto">${persona(pre + "-p", pal.perito)}</g>${cartel("c1", 66, 60, 78, "GLOBALES: 10,000+")}${cartel("c2", 56, 60, 98, "VEREDICTO: RESPONSABLE")}</g>
      ${etiqueta(4, 80, "OKLAHOMA 2013", 60)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 46, 48);
        const hilos = el.querySelector(".hilos"), c1 = el.querySelector(".c1"), c2 = el.querySelector(".c2");
        const centro = cajas.map(([x, y]) => [x + 8, y + 4]);
        const hilo = (col) => { const a = centro[ri(0, 7)], b = centro[ri(0, 7)]; if (a === b) return; const mx = ri(66, 144), my = ri(8, 54); hilos.insertAdjacentHTML("beforeend", `<path d="M${a[0]},${a[1]} L${mx},${a[1]} L${mx},${my} L${b[0]},${my} L${b[0]},${b[1]}" fill="none" stroke="${col}" stroke-width=".6"/>`); };
        const pocos = () => { hilos.innerHTML = ""; for (let i = 0; i < 4; i++) hilo(T("anil")); };
        if (REDUCIR) { p.paso(0, 16); pocos(); if (fin) { for (let i = 0; i < 60; i++) hilo(T("salsa")); c2.setAttribute("opacity", 1); } return; }
        let t0 = 900, fase = 0; pocos();
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (t0 > 0) return;
          if (!fin) { pocos(); p.ir(fase % 2 ? 46 : 58); if (fase % 2) p.reaccion("?"); fase++; t0 = 1600; return; }
          if (fase < 30) { hilo(T("salsa")); hilo(T("salsa")); fase++; t0 = 70; if (fase === 30) { c1.setAttribute("opacity", 1); golpe(c1, { escena: E, alto: 8 }); p.reaccion("!"); p.ir(58); t0 = 2200; } }
          else if (fase === 30) { c1.setAttribute("opacity", 0); c1.style.opacity = 0; c2.setAttribute("opacity", 1); golpe(c2, { escena: E, alto: 10 }); E.sacudir(1); fase++; t0 = 3200; }
          else { c2.setAttribute("opacity", 0); c2.style.opacity = 0; c1.style.opacity = ""; pocos(); fase = 0; t0 = 900; p.ir(46); }
        });
      },
    };
  }

  // 2 · GitHub 2018: pared de notebooks que se corren uno por uno.
  // "antes": cada uno parpadea mientras corre, sin resultado. "despues": la mayoría rojo, algunos amarillos, pocos verdes; letrero.
  function notebooks(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("noche"), T("morado"), 2);
    let iconos = "";
    for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) { const x = 24 + c * 13, y = 6 + r * 13; iconos += `<g class="nb">${R(x, y, 10, 11, T("papel"))}${R(x, y, 10, 2, T("comal"), 'class="cab"')}${R(x + 2, y + 4, 6, 1, T("papel-sombra"))}${R(x + 2, y + 6, 5, 1, T("papel-sombra"))}${R(x + 2, y + 8, 6, 1, T("papel-sombra"))}</g>`; }
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="0.7">${iconos}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        <g class="sujeto">${persona(pre + "-p", pal.investigadora)}</g>${cartel("c1", 40, 66, 96, "24% CORREN · 4% IGUAL")}</g>
      ${etiqueta(4, 80, "GITHUB 2018", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 8, 48);
        const nbs = [...el.querySelectorAll(".nb")], c1 = el.querySelector(".c1");
        const color = (g, col) => g.querySelectorAll("rect").forEach((r, i) => i > 1 && r.setAttribute("fill", col));
        const fate = nbs.map((_, i) => (i % 25 === 7 || i === 40 ? "v" : i % 5 === 2 ? "a" : "r"));
        const reset = () => nbs.forEach((g) => { g.firstChild.setAttribute("fill", T("papel")); color(g, T("papel-sombra")); });
        const pinta = (g, f) => { const col = f === "v" ? "var(--lime)" : f === "a" ? T("comal") : T("salsa"); g.firstChild.setAttribute("fill", col); color(g, T("tinta")); };
        if (REDUCIR) { p.paso(0, 16); if (fin) { nbs.forEach((g, i) => pinta(g, fate[i])); c1.setAttribute("opacity", 1); } return; }
        let t0 = 700, k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (t0 > 0) return;
          if (!fin) { reset(); const g = nbs[k % 50]; g.firstChild.setAttribute("fill", T("ventana")); pop(g); p.ir(10 + (k % 10) * 13); if (k % 7 === 3) p.reaccion("?"); k++; t0 = 520; return; }
          if (k < 50) { pinta(nbs[k], fate[k]); k++; t0 = 60; if (k === 50) { c1.setAttribute("opacity", 1); golpe(c1, { escena: E, alto: 8 }); p.reaccion("!"); t0 = 3400; } }
          else { reset(); c1.setAttribute("opacity", 0); c1.style.opacity = ""; k = 0; t0 = 800; }
          p.ir(10 + (k % 10) * 13);
        });
      },
    };
  }

  // 3 · Dhahran 1991: radar en el desierto y reloj de horas encendido.
  // "antes": el reloj avanza y el radar barre, sin misil. "despues": reloj a 100, cruza un Scud y la ventana queda corrida.
  function radar(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 60);
    let estrellas = ""; for (let i = 0; i < 14; i++) estrellas += R((i * 37) % 160, (i * 11) % 34, 1, 1, T("crema-suave"));
    const dunas = R(-20, 60, 200, 16, T("arena")) + R(-20, 60, 200, 1, T("piedra")) + R(20, 57, 40, 3, T("arena")) + R(110, 56, 50, 4, T("arena"));
    const camion = R(96, 48, 36, 12, T("gris")) + R(96, 48, 36, 1, T("anil-gris")) + R(100, 60, 6, 4, T("negro")) + R(122, 60, 6, 4, T("negro")) + R(108, 36, 14, 12, T("traje")) + R(110, 38, 10, 8, T("anil-gris"));
    const reloj = `${R(8, 6, 44, 17, T("panel"))}${R(8, 6, 44, 1, T("anil-gris"))}${R(8, 22, 44, 1, T("sombra"))}${txt(30, 12, "HORAS", T("comal-claro"), 2.8, 'text-anchor="middle"')}${texto("hrs", 30, 20, "000", T("crema"), 5, 'text-anchor="middle"')}`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}${estrellas}</g>
      <g class="capa" data-f="0.6">${reloj}<line class="barrido" x1="115" y1="40" x2="150" y2="10" stroke="var(--lime)" stroke-width=".8" opacity=".7"/>
        <g class="scud" opacity="0">${R(0, 0, 6, 2, T("crema"))}${R(-3, 0, 3, 2, T("comal"))}</g>
        <g class="ventana" opacity="0"><rect x="0" y="0" width="12" height="8" fill="none" stroke="var(--lime)" stroke-width=".7" stroke-dasharray="2 1"/></g></g>
      <g class="capa" data-f="1">${dunas}${camion}<g class="sujeto">${persona(pre + "-p", pal.soldado)}</g>${R(-20, 76, 200, 14, T("arena"))}${R(-20, 76, 200, 1, T("piedra-oscura"))}
        ${cartel("c1", 34, 64, 92, "0.34 s · 687 m")}</g>
      ${etiqueta(4, 80, "DHAHRAN 1991", 56)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 70, 48);
        const hrs = el.querySelector(".hrs"), bar = el.querySelector(".barrido"), scud = el.querySelector(".scud"), ven = el.querySelector(".ventana"), c1 = el.querySelector(".c1");
        const pon = (h) => (hrs.textContent = String(Math.floor(h)).padStart(3, "0"));
        if (REDUCIR) { p.paso(0, 16); pon(fin ? 100 : 40); if (fin) { scud.setAttribute("opacity", 1); scud.setAttribute("transform", "translate(70 20)"); ven.setAttribute("opacity", 1); ven.setAttribute("transform", "translate(94 26)"); c1.setAttribute("opacity", 1); } return; }
        let h = 0, fase = "cuenta", sx = -10, t0 = 0;
        E.loop((t, dt) => {
          p.paso(t, dt);
          const a = t / 700; bar.setAttribute("x2", 115 + 38 * Math.cos(a)); bar.setAttribute("y2", 40 - 30 * Math.abs(Math.sin(a)));
          if (fase === "cuenta") {
            h += dt * (fin ? 0.03 : 0.008); pon(h);
            if (Math.floor(t / 2600) % 2) p.ir(64); else p.ir(76);
            if (!fin && h > 72) { h = 0; p.reaccion("?"); }
            if (fin && h >= 100) { pon(100); fase = "scud"; sx = -10; scud.setAttribute("opacity", 1); ven.setAttribute("opacity", 1); p.reaccion("!"); }
          } else if (fase === "scud") {
            sx += dt * 0.05; const sy = 8 + sx * 0.32;
            scud.setAttribute("transform", `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
            ven.setAttribute("transform", `translate(${(sx + 24).toFixed(1)} ${(sy + 6).toFixed(1)})`);
            if (sx > 150) { fase = "fin"; scud.setAttribute("opacity", 0); ven.setAttribute("opacity", 0); c1.setAttribute("opacity", 1); golpe(c1, { escena: E, alto: 8 }); E.sacudir(1.2); t0 = 3400; }
          } else { t0 -= dt; if (t0 < 0) { c1.style.opacity = 0; setTimeout(() => (c1.style.opacity = ""), 60); c1.setAttribute("opacity", 0); h = 0; fase = "cuenta"; } }
        });
      },
    };
  }

  const FABRICAS = { jurado: (m) => jurado("j" + m[0], m), notebooks: (m) => notebooks("n" + m[0], m), radar: (m) => radar("r" + m[0], m) };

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
