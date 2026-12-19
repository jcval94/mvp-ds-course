// Capa arcade de «Nivel 13 · Interoperabilidad y delegación». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
// Motor copiado del modelo N3·T1 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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


  // ---------- escenas de Interoperabilidad y delegación ----------
  const pal = {
    bata: { saco: T("crema-suave"), sacoLuz: T("blanco"), sacoSom: T("papel-sombra"), pant: "var(--teal)", pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    bata2: { saco: T("crema-suave"), sacoLuz: T("blanco"), sacoSom: T("papel-sombra"), pant: T("anil-gris"), pantSom: T("tinta"), pelo: T("negro") },
    bombero: { saco: T("tinta"), sacoLuz: T("anil-gris"), sacoSom: T("negro"), pant: T("traje"), pantSom: T("negro"), pelo: T("negro"), sombrero: T("negro"), sombreroLuz: T("gris") },
  };
  const reiniciar = (els) => els.forEach((e) => { if (!e) return; e.getAnimations && e.getAnimations().forEach((a) => a.cancel()); e.style.opacity = ""; e.setAttribute("opacity", 0); });

  // 1 · Pasillo de hospital de noche. "antes": la residente entrega una hoja y aparece un «?».
  // "despues": la hoja se vuelve tarjeta de cinco casillas que se encienden y una barra de errores baja.
  function guardia(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("ventana-noche"), T("pared"), 4);
    let puertas = ""; [8, 58, 108].forEach((x) => (puertas += R(x, 22, 22, 40, T("tinta")) + R(x + 2, 26, 18, 10, T("vidrio"), 'opacity=".35"')));
    const casillas = ["I", "P", "A", "S", "S"].map((l, i) => `<g class="cas" opacity="0">${R(52 + i * 12, 4, 10, 10, "var(--teal)")}${txt(55 + i * 12, 11.5, l, T("crema"), 4)}</g>`).join("");
    const barra = fin ? `${R(124, 6, 30, 26, T("panel"))}${txt(127, 12, "ERR", T("crema"), 2.6)}<rect class="err" x="128" y="14" width="22" height="4" fill="${T("salsa")}"/>${txt(127, 26, "x100 ING.", T("crema-suave"), 2.2)}` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${puertas}${R(-20, 16, 200, 2, T("luz"), 'opacity=".5"')}</g>
      <g class="capa" data-f="1">${R(-20, 72, 200, 18, T("suelo"))}${R(-20, 72, 200, 1, T("piedra-oscura"))}
        <g class="hoja">${R(74, 50, 7, 9, T("papel"))}${R(75, 52, 5, 1, T("tinta"))}${R(75, 54, 4, 1, T("tinta"))}</g>
        ${casillas}${barra}
        <g class="s1">${persona(pre + "-a", pal.bata)}</g><g class="s2">${persona(pre + "-b", pal.bata2)}</g></g>
      ${etiqueta(4, 80, "PASE DE GUARDIA", 64)}`;
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", 56, 44), b = animarPersona(el, pre + "-b", 140, 44); b.st.dir = -1;
        const hoja = el.querySelector(".hoja"), cas = [...el.querySelectorAll(".cas")], err = el.querySelector(".err");
        let t0 = 1200, fase = "llega", k = 0;
        if (REDUCIR) { a.paso(0, 16); b.paso(0, 16); if (fin) { cas.forEach((c) => c.setAttribute("opacity", 1)); err.setAttribute("width", 17); } return; }
        E.loop((t, dt) => {
          a.paso(t, dt); b.paso(t, dt); t0 -= dt;
          if (fase === "llega" && t0 < 0) { b.ir(84); fase = "entrega"; t0 = 2600; }
          else if (fase === "entrega" && t0 < 0) { pop(hoja); hoja.setAttribute("transform", "translate(6 0)"); fase = fin ? "casillas" : "duda"; t0 = 600; }
          else if (fase === "duda" && t0 < 0) { b.reaccion("?"); a.ir(10); fase = "fin"; t0 = 3200; }
          else if (fase === "casillas" && t0 < 0) { if (k < 5) { golpe(cas[k], { escena: E, alto: 4 }); k++; t0 = 380; } else { b.reaccion("!"); fase = "baja"; t0 = 1600; } }
          else if (fase === "baja") { const w = Math.max(17, 22 - (1600 - t0) / 300); err.setAttribute("width", Math.round(w)); if (t0 < 0) { a.ir(10); fase = "fin"; t0 = 2600; } }
          else if (fase === "fin" && t0 < 0) { reiniciar(cas); k = 0; hoja.removeAttribute("transform"); if (err) err.setAttribute("width", 22); a.ir(56); b.ir(140); fase = "llega"; t0 = 2600; }
        });
      },
    };
  }

  // 2 · Calle de Baltimore en 1904. "antes": llega un tren con una bomba y un bombero camina al hidrante.
  // "despues": la manguera no entra (X), el fuego avanza de cuadra en cuadra y aparece la rosca de 1905.
  function incendio(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("noche"), T("ladrillo"), -10, 50);
    let edif = ""; for (let i = 0; i < 7; i++) { const x = -4 + i * 24, h = 26 + ((i * 7) % 12); edif += `<g class="ed">${R(x, 60 - h, 22, h, T(i % 2 ? "ladrillo" : "madera"))}${R(x + 4, 66 - h, 4, 5, T("ventana"), 'class="vn"')}${R(x + 13, 66 - h, 4, 5, T("ventana"), 'class="vn"')}</g><g class="fu" opacity="${i < 2 ? 1 : 0}">${R(x + 3, 52 - h, 16, 8, T("salsa"))}${R(x + 6, 46 - h, 10, 6, T("comal"))}${R(x + 9, 42 - h, 4, 4, T("luz"))}</g>`; }
    const tren = `<g class="tren">${R(0, 52, 34, 12, T("tinta"))}${R(26, 44, 8, 8, T("tinta"))}${R(4, 64, 6, 6, T("negro"))}${R(22, 64, 6, 6, T("negro"))}${R(10, 48, 12, 4, T("oro"))}${txt(5, 59, "WASH.", T("crema"), 2.4)}</g>`;
    const hidrante = `${R(128, 60, 6, 12, T("salsa"))}${R(126, 58, 10, 3, T("salsa-clara"))}${R(134, 64, 3, 3, T("oro"))}`;
    const x = `<g class="nofit" opacity="0">${txt(130, 54, "X", T("salsa"), 7)}</g>`;
    const rosca = fin ? `<g class="rosca" opacity="0">${R(52, 2, 56, 11, T("panel"))}${txt(80, 9.5, "1905: ROSCA NFPA", "var(--lime)", 2.6, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}</g>
      <g class="capa" data-f="0.7">${edif}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("piedra-oscura"))}${R(-20, 70, 200, 1, T("arena"))}${tren}${hidrante}${x}${rosca}
        ${R(96, 66, 30, 2, T("crema-suave"), 'class="manguera" opacity="0"')}
        <g class="sujeto">${persona(pre + "-p", pal.bombero)}</g></g>
      ${etiqueta(4, 80, "7 FEB 1904", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 30, 42);
        const tren = el.querySelector(".tren"), fu = [...el.querySelectorAll(".fu")], nofit = el.querySelector(".nofit"), mang = el.querySelector(".manguera"), rosca = el.querySelector(".rosca");
        let t0 = 800, fase = "tren", tx = -40, k = 2;
        if (REDUCIR) { p.paso(0, 16); if (fin) { fu.forEach((f) => f.setAttribute("opacity", 1)); nofit.setAttribute("opacity", 1); rosca.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          fu.forEach((f, i) => f.setAttribute("transform", `translate(0 ${Math.floor(t / 180 + i) % 2})`));
          if (fase === "tren") { tx = Math.min(0, tx + dt * 0.03); tren.setAttribute("transform", `translate(${Math.round(tx)} 0)`); if (tx >= 0 && t0 < 0) { p.ir(108); fase = "camina"; t0 = 3200; } }
          else if (fase === "camina" && t0 < 0) { mang.setAttribute("opacity", 1); fase = fin ? "nofit" : "espera"; t0 = 700; }
          else if (fase === "espera" && t0 < 0) { p.reaccion("?"); fase = "fin"; t0 = 3000; }
          else if (fase === "nofit" && t0 < 0) { golpe(nofit, { escena: E, alto: 6 }); p.reaccion("!"); fase = "avanza"; t0 = 900; }
          else if (fase === "avanza" && t0 < 0) { if (k < fu.length) { fu[k].setAttribute("opacity", 1); pop(fu[k]); E.sacudir(0.6); k++; t0 = 500; } else { golpe(rosca, { escena: E, alto: 6 }); fase = "fin"; t0 = 3200; } }
          else if (fase === "fin" && t0 < 0) { fu.forEach((f, i) => f.setAttribute("opacity", i < 2 ? 1 : 0)); reiniciar([nofit, rosca]); mang.setAttribute("opacity", 0); k = 2; tx = -40; p.st.x = 30; p.ir(30); fase = "tren"; t0 = 800; }
        });
      },
    };
  }

  // 3 · Calle de casas holandesas. "antes": una caja negra conectada a oficinas escanea las ventanas y marca algunas.
  // "despues": un mazo de juez golpea, la caja se abre sin nada legible y su luz se apaga.
  function syri(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 40);
    let casas = ""; for (let i = 0; i < 6; i++) { const x = 4 + i * 26; casas += `${R(x, 30, 22, 30, T(i % 2 ? "ladrillo" : "madera"))}<path d="M${x} 30 L${x + 11} 18 L${x + 22} 30 Z" fill="${T(i % 2 ? "ladrillo" : "madera")}"/>${R(x + 4, 36, 5, 6, T("ventana"), `class="vt" data-i="${i}"`)}${R(x + 13, 36, 5, 6, T("ventana"))}${R(x + 8, 48, 6, 12, T("cafe-oscuro"))}`; }
    const caja = `<g class="caja">${R(66, 62, 28, 14, T("negro"))}${R(66, 62, 28, 1, T("gris"))}<rect class="luz" x="78" y="65" width="4" height="2" fill="var(--lime)"/>${txt(80, 73, "SYRI", T("crema-suave"), 2.6, 'text-anchor="middle"')}</g>`;
    const cables = [10, 40, 120, 150].map((x) => R(Math.min(x, 80), 69, Math.abs(80 - x), 1, T("gris"))).join("") + [10, 40, 120, 150].map((x) => R(x - 5, 70, 10, 8, T("anil-gris"))).join("");
    const mazo = fin ? `<g class="mazo" opacity="0">${R(104, 4, 18, 6, T("madera"))}${R(112, 10, 2, 12, T("madera-clara"))}</g><g class="sello2" opacity="0">${R(40, 4, 52, 11, T("panel"))}${txt(66, 11.5, "ART. 8 CEDH", T("comal-claro"), 2.8, 'text-anchor="middle"')}</g><g class="vacio" opacity="0">${R(68, 54, 24, 8, T("papel"))}${txt(80, 60, "???", T("tinta"), 3, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}</g>
      <g class="capa" data-f="0.7">${casas}</g>
      <g class="capa" data-f="1">${R(-20, 60, 200, 30, T("piedra-oscura"))}${cables}${caja}${mazo}</g>
      ${etiqueta(4, 80, "LA HAYA 2020", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const vts = [...el.querySelectorAll(".vt")], luz = el.querySelector(".luz"), mazo = el.querySelector(".mazo"), sello = el.querySelector(".sello2"), vacio = el.querySelector(".vacio");
        const MARCA = [1, 3, 4]; let t0 = 600, fase = "escanea", k = 0;
        if (REDUCIR) { MARCA.forEach((i) => vts[i].setAttribute("fill", T("salsa"))); if (fin) { luz.setAttribute("fill", T("gris")); mazo.setAttribute("opacity", 1); sello.setAttribute("opacity", 1); vacio.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          t0 -= dt;
          if (fase === "escanea") { const a = Math.floor(t / 220) % 6; vts.forEach((v, i) => { if (!v.dataset.m) v.setAttribute("fill", i === a ? T("vidrio") : T("ventana")); }); if (t0 < 0) { if (k < MARCA.length) { const v = vts[MARCA[k]]; v.dataset.m = 1; v.setAttribute("fill", T("salsa")); pop(v); k++; t0 = 700; } else { fase = fin ? "mazo" : "fin"; t0 = fin ? 600 : 2600; } } }
          else if (fase === "mazo" && t0 < 0) { golpe(mazo, { escena: E, alto: 8 }); E.sacudir(1); fase = "abre"; t0 = 900; }
          else if (fase === "abre" && t0 < 0) { golpe(vacio, { escena: E, alto: 4 }); luz.setAttribute("fill", T("gris")); golpe(sello, { escena: E, alto: 4 }); fase = "fin"; t0 = 3200; }
          else if (fase === "fin" && t0 < 0) { vts.forEach((v) => { delete v.dataset.m; v.setAttribute("fill", T("ventana")); }); luz.setAttribute("fill", "var(--lime)"); reiniciar([mazo, sello, vacio]); k = 0; fase = "escanea"; t0 = 600; }
        });
      },
    };
  }

  // 4 · Mesa de negociación. "antes": dos robots con libros, sombreros y pelotas, globos en inglés normal.
  // "despues": los globos degeneran en «i i i» y «to me to me»; aparece una etiqueta EN y vuelven a frases normales.
  function trato(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("morado-claro"), 2);
    const robot = (x) => `${R(x, 40, 16, 14, T("anil-gris"))}${R(x + 3, 44, 3, 3, "var(--lime)")}${R(x + 10, 44, 3, 3, "var(--lime)")}${R(x + 7, 36, 2, 4, T("gris"))}${R(x + 2, 54, 12, 12, T("gris"))}`;
    const obj = `${R(62, 56, 8, 6, T("rosa"))}${R(63, 54, 6, 2, T("rosa-oscuro"))}${R(74, 55, 10, 3, T("negro"))}${R(76, 52, 6, 3, T("negro"))}${R(88, 56, 4, 4, T("comal"))}${R(94, 56, 4, 4, T("comal"))}`;
    const globo = (x, cls) => `${R(x, 8, 58, 14, T("papel"))}${R(x + (cls === "g1" ? 8 : 44), 22, 4, 3, T("papel"))}<text class="${cls}" x="${x + 29}" y="17" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("tinta")}"></text>`;
    const en = fin ? `<g class="en" opacity="0">${R(68, 28, 24, 10, "var(--teal)")}${txt(80, 35, "EN", T("crema"), 3.4, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 100, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="1">${R(-20, 66, 200, 24, T("suelo"))}${R(40, 62, 80, 6, T("madera"))}${obj}${robot(18)}${robot(126)}${globo(4, "g1")}${globo(98, "g2")}${en}</g>
      ${etiqueta(4, 80, "JUNIO 2017", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const g1 = el.querySelector(".g1"), g2 = el.querySelector(".g2"), en = el.querySelector(".en");
        const NORMAL = [["I WANT THE BOOKS", "YOU CAN HAVE ONE"], ["DEAL IF I GET HATS", "OK, DEAL"]];
        const RARO = [["I CAN I I EVERYTHING", "BALLS HAVE ZERO TO ME"], ["I I I I CAN I", "TO ME TO ME TO ME"]];
        let t0 = 800, fase = "habla", k = 0;
        const di = (par) => { g1.textContent = par[0]; g2.textContent = par[1]; pop(g1); pop(g2); };
        if (REDUCIR) { di(fin ? RARO[1] : NORMAL[0]); if (fin) en.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          t0 -= dt;
          if (fase === "habla" && t0 < 0) { if (k < 2) { di(NORMAL[k]); k++; t0 = 1500; } else { k = 0; fase = fin ? "raro" : "fin"; t0 = fin ? 0 : 1800; } }
          else if (fase === "raro" && t0 < 0) { if (k < 2) { di(RARO[k]); E.sacudir(0.4); k++; t0 = 1500; } else { golpe(en, { escena: E, alto: 6 }); di(NORMAL[1]); fase = "fin"; t0 = 2600; } }
          else if (fase === "fin" && t0 < 0) { reiniciar([en]); k = 0; g1.textContent = ""; g2.textContent = ""; fase = "habla"; t0 = 800; }
        });
      },
    };
  }

  const FABRICAS = { guardia: (m) => guardia("i1" + m[0], m), incendio: (m) => incendio("i2" + m[0], m), syri: (m) => syri("i3" + m[0], m), trato: (m) => trato("i4" + m[0], m) };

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
