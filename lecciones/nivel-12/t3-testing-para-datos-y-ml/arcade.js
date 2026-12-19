// Capa arcade de «Nivel 12 · Testing para datos y ML». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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

  // ---------- escenas de «Testing para datos y ML» ----------
  const pal = {
    operadora: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe") },
    profesor: { saco: T("madera"), sacoLuz: T("madera-clara"), sacoSom: T("cafe"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
    tecnico: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("ladrillo"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  const cartel = (cls, x, y, w, s) => `<g class="${cls}" opacity="0">${R(x, y, w, 11, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y + 10, w, 1, T("sombra"))}${texto(cls + "-t", x + w / 2, y + 7.5, s, T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;
  const ocultar = (c) => { c.setAttribute("opacity", 0); c.style.opacity = ""; };

  // 1 · Tyler 1986: consola de la operadora y el cabezal del acelerador.
  // "antes": MODE X → MODE E → BEAM READY, en ciclo. "despues": tras BEAM READY, destello y MALFUNCTION 54 en rojo.
  function consola(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("piedra"), T("piedra-oscura"), 2);
    const maquina = R(104, 4, 44, 16, T("crema")) + R(104, 4, 44, 1, T("blanco")) + R(118, 20, 16, 14, T("crema-suave")) + R(120, 34, 12, 4, T("gris")) + R(100, 52, 56, 6, T("crema-suave")) + R(100, 52, 56, 1, T("blanco")) + R(108, 58, 4, 18, T("gris")) + R(144, 58, 4, 18, T("gris"));
    const haz = `<g class="haz" opacity="0">${R(124, 38, 4, 14, "var(--lime)", 'opacity=".6"')}</g>`;
    const terminal = R(8, 36, 44, 24, T("traje")) + R(10, 38, 40, 18, T("negro")) + R(4, 60, 52, 4, T("gris")) + R(26, 64, 8, 12, T("traje")) +
      texto("l1", 13, 44, "MODE: X", "var(--lime)", 3) + texto("l2", 13, 52, "", "var(--lime)", 3);
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(70, -10, 4, 86, T("piedra-oscura"))}</g>
      <g class="capa" data-f="0.7">${maquina}${haz}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${terminal}
        <g class="sujeto">${persona(pre + "-p", pal.operadora)}</g>${cartel("c1", 74, 62, 80, "6 ACCIDENTES")}</g>
      ${etiqueta(4, 80, "TYLER 1986", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 54, 48); p.st.dir = -1;
        const l1 = el.querySelector(".l1"), l2 = el.querySelector(".l2"), haz = el.querySelector(".haz"), c1 = el.querySelector(".c1");
        const pon = (a, b, col) => { l1.textContent = a; l2.textContent = b; l1.setAttribute("fill", col); l2.setAttribute("fill", col); };
        if (REDUCIR) { p.paso(0, 16); if (fin) { pon("MALFUNCTION", "54", T("salsa")); c1.setAttribute("opacity", 1); } else pon("MODE: E", "BEAM READY", "var(--lime)"); return; }
        let k = 0, t0 = 900;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (k === 5 && fin) { l1.setAttribute("opacity", Math.floor(t / 200) % 2 ? 1 : 0.3); }
          if (t0 > 0) return;
          k++;
          if (k === 1) { pon("MODE: X", "", "var(--lime)"); t0 = 900; }
          else if (k === 2) { pon("MODE: E", "", "var(--lime)"); p.reaccion("!"); t0 = 350; }
          else if (k === 3) { pon("MODE: E", "BEAM READY", "var(--lime)"); t0 = 900; }
          else if (k === 4) { haz.setAttribute("opacity", 1); t0 = fin ? 120 : 700; if (fin) E.destello(0.45); }
          else if (k === 5) { haz.setAttribute("opacity", 0); if (fin) { pon("MALFUNCTION", "54", T("salsa")); E.sacudir(1.3); p.reaccion("?"); t0 = 1800; } else { pon("TREAT", "COMPLETE", "var(--lime)"); t0 = 1500; } }
          else if (k === 6 && fin) { golpe(c1, { escena: E, alto: 8 }); t0 = 2800; }
          else { l1.setAttribute("opacity", 1); ocultar(c1); k = 0; t0 = 700; }
        });
      },
    };
  }

  // 2 · Lynchburg 1994: dos monitores dividen lo mismo y comparan.
  // "antes": divisiones al azar que coinciden. "despues": 4195835/3145727 no coincide; letrero 475 M.
  function division(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 3);
    const monitor = (x, nombre, cls) => R(x, 14, 46, 30, T("crema-suave")) + R(x + 2, 16, 42, 24, T("tinta")) + R(x + 19, 44, 8, 5, T("crema-suave")) + R(x + 12, 49, 22, 2, T("papel-sombra")) +
      txt(x + 23, 21, nombre, T("comal-claro"), 3, 'text-anchor="middle"') + texto(cls, x + 23, 33, "-", T("crema"), 3.4, 'text-anchor="middle"');
    const mesa = R(4, 51, 124, 3, T("madera-clara")) + R(4, 54, 124, 2, T("madera")) + R(8, 56, 3, 20, T("madera")) + R(121, 56, 3, 20, T("cafe"));
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(132, 6, 24, 30, T("ventana"))}${R(143, 6, 2, 30, T("madera"))}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("madera"))}${R(-20, 76, 200, 1, T("madera-clara"))}${mesa}
        ${monitor(10, "486", "va")}${monitor(70, "PENTIUM", "vb")}${texto("op", 63, 8, "", T("tinta"), 3.4, 'text-anchor="middle"')}${texto("eq", 63, 33, "=", T("tinta"), 6, 'text-anchor="middle"')}
        <g class="sujeto">${persona(pre + "-p", pal.profesor)}</g>${cartel("c1", 50, 62, 70, "475 M USD")}</g>
      ${etiqueta(4, 80, "LYNCHBURG 1994", 62)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 128, 48); p.st.dir = -1;
        const va = el.querySelector(".va"), vb = el.querySelector(".vb"), op = el.querySelector(".op"), eq = el.querySelector(".eq"), c1 = el.querySelector(".c1");
        const igual = () => { const a = ri(100, 999), b = ri(11, 97); op.textContent = `${a}/${b}`; const r = (a / b).toFixed(4); va.textContent = r; vb.textContent = r; eq.textContent = "="; eq.setAttribute("fill", T("tinta")); };
        const falla = () => { op.textContent = "4195835/3145727"; va.textContent = "1.333820"; vb.textContent = "1.333739"; eq.textContent = "≠"; eq.setAttribute("fill", T("salsa")); };
        if (REDUCIR) { p.paso(0, 16); if (fin) { falla(); c1.setAttribute("opacity", 1); } else igual(); return; }
        let k = 0, t0 = 600;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (t0 > 0) return;
          k++;
          if (!fin || k < 4) { igual(); pop(eq); p.ir(k % 2 ? 122 : 134); t0 = 1100; if (!fin && k % 5 === 0) p.reaccion("?"); }
          else if (k === 4) { falla(); golpe(eq, { escena: E, alto: 6 }); p.reaccion("!"); t0 = 1800; }
          else if (k === 5) { golpe(c1, { escena: E, alto: 8 }); E.sacudir(1); t0 = 2800; }
          else { ocultar(c1); k = 0; t0 = 500; }
        });
      },
    };
  }

  // 3 · 19 de julio de 2024: computadoras y tablero de salidas.
  // "antes": se descarga el archivo y todo sigue normal. "despues": las pantallas se vuelven azules y el tablero dice CANCELADO.
  function pantallas(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("noche"), T("tinta"), 2);
    let pcs = ""; for (let i = 0; i < 6; i++) { const x = 6 + i * 25; pcs += `<g class="pc">${R(x, 44, 20, 14, T("traje"))}${R(x + 1, 45, 18, 12, T("ventana-noche"), 'class="scr"')}${R(x + 3, 48, 10, 1, "var(--lime)", 'class="ui"')}${R(x + 3, 51, 7, 1, "var(--lime)", 'class="ui"')}${R(x + 8, 58, 4, 3, T("traje"))}</g>`; }
    const tablero = R(28, 4, 104, 28, T("negro")) + R(28, 4, 104, 1, T("gris")) + txt(80, 10, "SALIDAS", T("comal-claro"), 3, 'text-anchor="middle"') +
      [0, 1, 2].map((k) => txt(32, 17 + k * 6, ["MEX 06:10", "CUN 06:45", "GDL 07:20"][k], T("crema"), 3) + texto("est", 128, 17 + k * 6, "A TIEMPO", "var(--lime)", 3, 'text-anchor="end"')).join("");
    const barra = `<g class="bar">${R(40, 36, 80, 5, T("panel"))}${R(41, 37, 0, 3, T("comal"), 'class="fill"')}${txt(80, 35, "CH-291", T("comal-claro"), 2.6, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="0.7">${tablero}${barra}</g>
      <g class="capa" data-f="1">${R(-20, 61, 200, 3, T("gris"))}${pcs}${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        <g class="sujeto">${persona(pre + "-p", pal.tecnico)}</g>${cartel("c1", 46, 64, 80, "8.5 M EQUIPOS")}</g>
      ${etiqueta(4, 80, "19 JUL 2024", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 150, 48); p.st.dir = -1;
        const scr = [...el.querySelectorAll(".scr")], ui = [...el.querySelectorAll(".ui")], est = [...el.querySelectorAll(".est")], fill = el.querySelector(".fill"), c1 = el.querySelector(".c1");
        const normal = () => { scr.forEach((s) => s.setAttribute("fill", T("ventana-noche"))); ui.forEach((u) => u.setAttribute("opacity", 1)); est.forEach((e) => { e.textContent = "A TIEMPO"; e.setAttribute("fill", "var(--lime)"); }); fill.setAttribute("width", 0); };
        const azul = (i) => { scr[i].setAttribute("fill", T("anil")); ui[i * 2].setAttribute("opacity", 0); ui[i * 2 + 1].setAttribute("opacity", 0); };
        if (REDUCIR) { p.paso(0, 16); if (fin) { scr.forEach((_, i) => azul(i)); est.forEach((e) => { e.textContent = "CANCELADO"; e.setAttribute("fill", T("salsa")); }); c1.setAttribute("opacity", 1); } return; }
        let fase = "baja", w = 0, k = 0, t0 = 0;
        E.loop((t, dt) => {
          p.paso(t, dt);
          if (fase === "baja") { w = Math.min(78, w + dt * 0.03); fill.setAttribute("width", w.toFixed(1)); if (w >= 78) { fase = fin ? "cae" : "espera"; t0 = fin ? 300 : 2200; k = 0; } }
          else if (fase === "espera") { t0 -= dt; p.ir(Math.floor(t / 2000) % 2 ? 140 : 150); if (t0 < 0) { normal(); w = 0; fase = "baja"; } }
          else if (fase === "cae") { t0 -= dt; if (t0 < 0) { if (k < 6) { azul(k); pop(scr[k]); k++; t0 = 260; if (k === 3) p.reaccion("!"); } else { est.forEach((e) => { e.textContent = "CANCELADO"; e.setAttribute("fill", T("salsa")); }); golpe(c1, { escena: E, alto: 8 }); E.sacudir(1.2); fase = "fin"; t0 = 3200; } } }
          else if (fase === "fin") { t0 -= dt; if (t0 < 0) { ocultar(c1); normal(); w = 0; fase = "baja"; } }
        });
      },
    };
  }

  const FABRICAS = { consola: (m) => consola("c" + m[0], m), division: (m) => division("d" + m[0], m), pantallas: (m) => pantallas("s" + m[0], m) };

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
