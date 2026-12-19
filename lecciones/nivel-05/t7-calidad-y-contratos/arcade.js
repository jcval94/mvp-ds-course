// Capa arcade de «Nivel 5 · Calidad y contratos». Escenas en dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
// Motor copiado del patrón N3·T3 Muestreo (personajes, golpes, HUD, mosaico, sello).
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


  // ---------- escenas de Calidad y contratos ----------
  const pal = {
    analista: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    ingeniero: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe-oscuro") },
    investigadora: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
  };
  const sello = (x, y, w, s) => `<g class="sl" opacity="0">${R(x, y, w, 11, T("tinta"), 'opacity=".85"')}${R(x, y, w, 1, T("salsa"))}${R(x, y + 10, w, 1, T("salsa"))}${R(x, y, 1, 11, T("salsa"))}${R(x + w - 1, y, 1, 11, T("salsa"))}${txt(x + w / 2, y + 7.6, s, T("salsa-clara"), 4, 'text-anchor="middle"')}</g>`;

  // 1 · Mayo de 2020: el mapa del registro se llena de puntos y el contador sube.
  // "antes": termina con la portada de la revista. "despues": Australia no cuadra y cae el sello.
  function registro(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("noche"), T("morado"), 3);
    const tierra = [[22, 14, 18, 10], [26, 24, 10, 12], [48, 13, 12, 8], [50, 22, 10, 14], [64, 12, 26, 12], [82, 28, 10, 7]];
    const conts = tierra.map(([x, y, w, h]) => R(x, y, w, h, T("anil-gris"), 'opacity=".75"')).join("");
    let pins = ""; for (let i = 0; i < 24; i++) { const [x, y, w, h] = tierra[i % tierra.length]; pins += R(x + 1 + ((i * 7) % (w - 2)), y + 1 + ((i * 5) % (h - 2)), 2, 2, T("comal-claro"), `class="pin" opacity="0"`); }
    const pantalla = R(16, 6, 84, 44, T("tinta")) + R(18, 8, 80, 36, T("panel")) + conts + pins + R(18, 44, 80, 5, T("sombra")) + `<text class="cnt" x="58" y="48" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("comal-claro")}">PACIENTES 0</text>`;
    const escritorio = R(104, 60, 50, 4, T("madera-clara")) + R(104, 64, 50, 3, T("madera")) + R(108, 67, 3, 9, T("madera")) + R(148, 67, 3, 9, T("cafe")) + R(124, 50, 16, 10, T("gris")) + R(125, 51, 14, 8, T("vidrio"), 'class="mon"') + R(130, 60, 4, 1, T("gris"));
    const revista = `<g class="rev" opacity="0">${R(104, 16, 34, 28, T("papel"))}${R(104, 16, 34, 6, T("salsa"))}${txt(121, 20.5, "THE LANCET", T("blanco"), 2.6, 'text-anchor="middle"')}${R(108, 26, 26, 1, T("tinta"), 'opacity=".5"')}${R(108, 29, 22, 1, T("tinta"), 'opacity=".5"')}${txt(121, 38, "22 MAY", T("tinta"), 3, 'text-anchor="middle"')}</g>`;
    const aus = fin ? `<g class="aus" opacity="0">${R(60, 52, 42, 20, T("panel"))}${R(60, 52, 42, 1, T("anil-gris"))}${txt(81, 58, "AUSTRALIA", T("comal-claro"), 2.8, 'text-anchor="middle"')}${txt(81, 64, "REGISTRO >", T("crema"), 2.6, 'text-anchor="middle"')}${txt(81, 69, "TODO EL PAIS", T("salsa-clara"), 2.6, 'text-anchor="middle"')}</g>` + sello(20, 28, 76, "RETRACTADO") : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${pantalla}${revista}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${escritorio}
        <g class="sujeto">${persona(pre + "-p", pal.analista)}</g>${aus}</g>
      ${etiqueta(4, 80, "MAYO 2020", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 112, 48); p.st.dir = 1;
        const pins = [...el.querySelectorAll(".pin")], cnt = el.querySelector(".cnt"), rev = el.querySelector(".rev"), mon = el.querySelector(".mon");
        const aus = el.querySelector(".aus"), sl = el.querySelector(".sl");
        let n = 0, t0 = 500, fase = "cuenta";
        if (REDUCIR) { p.paso(0, 16); pins.forEach((x) => x.setAttribute("opacity", 1)); cnt.textContent = "PACIENTES 96,032"; if (fin) { aus.setAttribute("opacity", 1); sl.setAttribute("opacity", 1); } else rev.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          mon.setAttribute("opacity", Math.floor(t / 300) % 2 ? 0.8 : 1);
          t0 -= dt;
          if (fase === "cuenta" && t0 < 0) {
            if (n < pins.length) { pins[n].setAttribute("opacity", 1); pop(pins[n]); n++; cnt.textContent = "PACIENTES " + Math.round(96032 * n / pins.length).toLocaleString("en-US"); t0 = 160; }
            else { fase = "remate"; t0 = 1200; if (fin) { golpe(aus, { escena: E, alto: 10 }); p.reaccion("!"); } else { golpe(rev, { escena: E, alto: 10 }); p.reaccion("?"); } }
          } else if (fase === "remate" && t0 < 0) {
            if (fin) { golpe(sl, { escena: E, alto: 14 }); E.sacudir(1); }
            fase = "fin"; t0 = 3000;
          } else if (fase === "fin" && t0 < 0) {
            pins.forEach((x) => x.setAttribute("opacity", 0)); n = 0; cnt.textContent = "PACIENTES 0";
            [rev, aus, sl].forEach((x) => x && (x.style.opacity = 0)); fase = "cuenta"; t0 = 600;
          }
        });
      },
    };
  }

  // 2 · Kurú, 1996: el cohete despega y el medidor de 16 bits sube con la velocidad horizontal.
  // "antes": sube hasta 30 s y la escena vuelve a empezar. "despues": el medidor revienta a los 37 s y el cohete estalla.
  function cohete(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("cielo"), T("anil-gris"), -10, 60);
    let selva = ""; for (let i = 0; i < 20; i++) { const x = -20 + i * 10, h = 6 + ((i * 7) % 5); selva += R(x, 66 - h, 10, h + 10, i % 2 ? T("morado") : T("sombra")); }
    const torre = R(36, 20, 4, 56, T("gris")) + R(40, 26, 8, 1, T("gris")) + R(40, 40, 8, 1, T("gris")) + R(40, 54, 8, 1, T("gris"));
    const cuerpo = `<g class="cohete"><g class="cuerpo-c">${R(55, 22, 8, 46, T("blanco"))}${R(55, 22, 2, 46, T("crema"))}${R(56, 16, 6, 6, T("blanco"))}${R(57, 13, 4, 3, T("crema"))}${R(51, 40, 4, 28, T("crema"))}${R(63, 40, 4, 28, T("crema"))}${R(51, 38, 4, 2, T("salsa"))}${R(63, 38, 4, 2, T("salsa"))}${R(56, 30, 6, 2, T("anil"))}
      <g class="llama" opacity="0">${R(52, 68, 3, 6, T("comal"))}${R(64, 68, 3, 6, T("comal"))}${R(56, 68, 6, 8, T("comal-claro"))}${R(57, 74, 4, 4, T("luz"))}</g></g></g>`;
    let chispas = ""; for (let i = 0; i < 14; i++) chispas += R(0, 0, 2, 2, i % 2 ? T("comal-claro") : T("salsa"), 'class="ch" opacity="0"');
    let humo = ""; for (let i = 0; i < 8; i++) humo += R(0, 0, 6, 4, T("crema-suave"), 'class="hu" opacity="0"');
    const medidor = `${R(98, 10, 58, 22, T("panel"))}${R(98, 10, 58, 1, T("anil-gris"))}${R(98, 31, 58, 1, T("sombra"))}${txt(102, 16, "BH · 16 BITS", T("comal-claro"), 2.8)}${R(102, 20, 50, 6, T("noche"))}${R(102, 20, 0, 6, T("comal"), 'class="bh"')}${R(142, 19, 1, 8, T("crema"))}<text class="tt" x="102" y="30.5" font-family="'Press Start 2P',monospace" font-size="2.8" fill="${T("crema")}">H0 + 0 s</text>`;
    const err = `<g class="err" opacity="0">${R(98, 34, 58, 9, T("salsa"))}${txt(127, 40.5, "OPERAND ERROR", T("blanco"), 3, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}${R(14, 8, 1, 1, T("blanco"))}${R(120, 50, 1, 1, T("blanco"))}${R(80, 4, 1, 1, T("blanco"))}</g>
      <g class="capa" data-f="0.6">${selva}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${R(44, 72, 30, 4, T("gris"))}${torre}${humo}${cuerpo}${chispas}</g>
      ${medidor}${err}
      ${etiqueta(4, 80, "KURU 1996", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const roc = el.querySelector(".cohete"), cc = el.querySelector(".cuerpo-c"), llama = el.querySelector(".llama"), bh = el.querySelector(".bh"), tt = el.querySelector(".tt"), err = el.querySelector(".err");
        const ch = [...el.querySelectorAll(".ch")].map((c) => ({ c, x: 0, y: 0, vx: 0, vy: 0 })), hu = [...el.querySelectorAll(".hu")];
        let t0 = 1600, fase = "cuenta", s = 0, y = 0;
        if (REDUCIR) { llama.setAttribute("opacity", 1); roc.setAttribute("transform", "translate(0 -30)"); bh.setAttribute("width", fin ? 50 : 30); tt.textContent = fin ? "H0 + 37 s" : "H0 + 30 s"; if (fin) err.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          t0 -= dt;
          if (fase === "cuenta") { tt.textContent = t0 > 1100 ? "3" : t0 > 600 ? "2" : t0 > 100 ? "1" : "H0"; if (t0 < 0) { fase = "sube"; llama.setAttribute("opacity", 1); E.sacudir(0.6); } }
          else if (fase === "sube") {
            s += dt / 140; y = -20 * Math.pow(s / 37, 1.4);
            roc.setAttribute("transform", `translate(${Math.round(s * 0.3)} ${Math.round(y)})`);
            llama.setAttribute("transform", `translate(0 ${Math.floor(t / 80) % 2})`);
            hu.forEach((h, i) => { const k = (s * 3 + i * 5) % 40; h.setAttribute("x", 46 + ((i * 9) % 26) - k * 0.3); h.setAttribute("y", 70 - k * 0.2); h.setAttribute("opacity", Math.max(0, 0.7 - k / 50)); });
            const w = Math.round(40 * Math.pow(s / 37, 2));
            bh.setAttribute("width", Math.min(w, 50)); tt.textContent = `H0 + ${Math.floor(s)} s`;
            if (!fin && s >= 30) { fase = "fin"; t0 = 2200; }
            if (fin && s >= 37) {
              fase = "boom"; t0 = 3200; bh.setAttribute("width", 50); bh.setAttribute("fill", T("salsa")); golpe(err, { escena: E, alto: 8 });
              E.destello(0.45); E.sacudir(2); llama.setAttribute("opacity", 0);
              const cx = 59 + s * 0.3, cy = 45 + y; ch.forEach((o, i) => { const a = (i / ch.length) * Math.PI * 2; o.x = cx; o.y = cy; o.vx = Math.cos(a) * 0.04; o.vy = Math.sin(a) * 0.04; o.c.setAttribute("opacity", 1); });
            }
          } else if (fase === "boom") {
            const ang = Math.min(60, (3200 - t0) / 20); cc.setAttribute("transform", `rotate(${ang} 59 45)`); roc.setAttribute("opacity", Math.max(0, t0 / 3200 - 0.3));
            ch.forEach((o) => { o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 0.00004 * dt; o.c.setAttribute("x", Math.round(o.x)); o.c.setAttribute("y", Math.round(o.y)); });
            if (t0 < 0) fase = "fin", t0 = 600;
          } else if (fase === "fin" && t0 < 0) {
            s = 0; y = 0; roc.setAttribute("transform", ""); roc.setAttribute("opacity", 1); cc.setAttribute("transform", ""); llama.setAttribute("opacity", 0);
            bh.setAttribute("width", 0); bh.setAttribute("fill", T("comal")); err.style.opacity = 0; ch.forEach((o) => o.c.setAttribute("opacity", 0)); hu.forEach((h) => h.setAttribute("opacity", 0));
            fase = "cuenta"; t0 = 1600;
          }
        });
      },
    };
  }

  // 3 · Durham: la hoja de muestras y etiquetas. "antes": se revisa fila por fila, todo en su lugar.
  // "despues": la columna de etiquetas se recorre un renglón, las filas se ponen rojas y cae el sello.
  function laboratorio(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 3);
    let tubos = ""; for (let i = 0; i < 8; i++) tubos += R(8 + i * 5, 26, 3, 8, [T("vidrio"), T("salsa-clara"), T("comal-claro"), T("anil")][i % 4]) + R(8 + i * 5, 25, 3, 1, T("blanco"));
    const estante = R(4, 34, 44, 2, T("madera")) + tubos + R(4, 50, 44, 2, T("madera"));
    const maquina = R(8, 54, 30, 22, T("gris")) + R(10, 56, 26, 8, T("tinta")) + R(12, 58, 6, 4, T("comal"), 'class="led"') + R(10, 66, 26, 2, T("anil-gris"));
    const ET = ["S", "R", "S", "R", "R", "S"];
    let filas = ""; for (let i = 0; i < 6; i++) filas += `<g class="fila" data-i="${i}">${R(72, 16 + i * 8, 70, 7, T("panel"), 'class="fbg"')}${txt(75, 21 + i * 8, "M" + (i + 1), T("crema"), 3)}${txt(96, 21 + i * 8, (i * 1.7 + 2).toFixed(1), T("crema-suave"), 3)}<text class="et" x="128" y="${21 + i * 8}" font-family="'Press Start 2P',monospace" font-size="3" fill="${ET[i] === "S" ? T("comal-claro") : T("vidrio")}">${ET[i]}</text></g>`;
    const hoja = R(68, 6, 78, 66, T("tinta")) + R(70, 8, 74, 7, T("anil-gris")) + txt(75, 13, "MUESTRA", T("blanco"), 2.6) + txt(96, 13, "GEN", T("blanco"), 2.6) + txt(122, 13, "ETIQ.", T("blanco"), 2.6) + filas + R(70, 15, 74, 1, T("comal"), 'class="cursor"');
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${estante}</g>
      <g class="capa" data-f="0.7">${hoja}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("piedra-oscura"))}${R(-20, 76, 200, 1, T("piedra"))}${maquina}
        <g class="sujeto">${persona(pre + "-p", pal.investigadora)}</g></g>
      ${fin ? sello(54, 36, 104, "ENSAYOS CERRADOS") : ""}
      ${etiqueta(4, 80, "DURHAM 2010", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 44, 48);
        const ets = [...el.querySelectorAll(".et")], bgs = [...el.querySelectorAll(".fbg")], cur = el.querySelector(".cursor"), led = el.querySelector(".led"), sl = el.querySelector(".sl");
        let k = 0, t0 = 900, fase = "revisa";
        const original = ets.map((e) => [e.textContent, e.getAttribute("fill")]);
        const recorrer = () => { for (let i = ets.length - 1; i >= 0; i--) { const src = i === 0 ? ["", T("crema")] : original[i - 1]; ets[i].textContent = src[0]; ets[i].setAttribute("fill", src[1]); if (ets[i].textContent !== original[i][0]) { bgs[i].setAttribute("fill", T("rosa-oscuro")); pop(ets[i]); } } };
        if (REDUCIR) { p.paso(0, 16); if (fin) { recorrer(); sl.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          led.setAttribute("fill", Math.floor(t / 250) % 2 ? T("comal") : T("luz"));
          t0 -= dt;
          if (fase === "revisa" && t0 < 0) {
            if (k < 6) { cur.setAttribute("y", 22 + k * 8); p.ir(k % 2 ? 50 : 56); k++; t0 = 420; }
            else { fase = "remate"; t0 = 900; if (fin) { recorrer(); p.reaccion("!"); } else p.reaccion("?"); }
          } else if (fase === "remate" && t0 < 0) { if (fin) { golpe(sl, { escena: E, alto: 14 }); E.sacudir(1); } fase = "fin"; t0 = 3000; }
          else if (fase === "fin" && t0 < 0) {
            ets.forEach((e, i) => { e.textContent = original[i][0]; e.setAttribute("fill", original[i][1]); bgs[i].setAttribute("fill", T("panel")); });
            if (sl) sl.style.opacity = 0; k = 0; fase = "revisa"; t0 = 900; p.ir(44);
          }
        });
      },
    };
  }

  const FABRICAS = { registro: (m) => registro("q1" + m[0], m), cohete: (m) => cohete("q2" + m[0], m), laboratorio: (m) => laboratorio("q3" + m[0], m) };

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
