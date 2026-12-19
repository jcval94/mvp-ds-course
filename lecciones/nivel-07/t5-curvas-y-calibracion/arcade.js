// Capa arcade de «Curvas y calibración»: YouTube 2020, Atlanta 2005, Oahu 1941.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor de la capa arcade copiado del modelo N3 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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

  // ---------- escenas de Curvas y calibración ----------
  const pal = {
    ingeniera: { saco: T("rosa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    meteo: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    soldado: { saco: T("madera"), sacoLuz: T("madera-clara"), sacoSom: T("cafe"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("cafe-oscuro"), sombrero: T("madera"), sombreroLuz: T("madera-clara") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;

  // 1 · Sala de moderación en 2020: sillas vacías, banda de videos y un brazo que quita.
  // "antes": quita unos y deja otros. "despues": quita casi todo y crece la pila de apelaciones.
  function moderacion(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("panel"), 3);
    let puestos = ""; for (let i = 0; i < 3; i++) { const x = 8 + i * 30; puestos += R(x, 30, 20, 14, T("sombra")) + R(x + 2, 32, 16, 10, T("ventana-noche")) + R(x + 8, 44, 4, 4, T("gris")) + R(x - 2, 48, 24, 3, T("madera")) + R(x + 6, 54, 10, 10, T("gris"), 'opacity=".8"') + R(x + 6, 52, 10, 3, T("anil-gris")); }
    let vids = ""; for (let i = 0; i < 6; i++) vids += `<g class="vd">${R(0, 0, 12, 8, T("crema"))}${R(4, 2, 1, 4, T("salsa"))}${R(5, 3, 1, 2, T("salsa"))}${R(6, 4, 1, 1, T("salsa"))}</g>`;
    const banda = R(-20, 70, 200, 3, T("traje")) + R(-20, 73, 200, 2, T("tinta"));
    const brazo = `<g class="brazo">${R(104, 0, 4, 10, T("gris"))}<g class="garra">${R(103, 10, 6, 24, T("anil-gris"))}${R(100, 34, 12, 3, T("comal"))}${R(100, 37, 2, 3, T("comal"))}${R(110, 37, 2, 3, T("comal"))}</g></g>`;
    let pila = ""; for (let i = 0; i < 12; i++) pila += R(136 + (i % 2), 66 - i * 3, 16, 2, i % 2 ? T("papel") : T("papel-sombra"), 'class="ap" opacity="0"');
    const cartel = `${R(118, 4, 40, 18, T("panel"))}${R(118, 4, 40, 1, T("anil-gris"))}${txt(138, 10.5, fin ? "QUITADOS" : "REVISADOS", T("comal-claro"), 2.4, 'text-anchor="middle"')}${texto("cq", 138, 19, "0", T("crema"), 4.2, 'text-anchor="middle"')}`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${puestos}${cartel}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${banda}${vids}${brazo}${pila}
        ${fin ? txt(144, 30, "APELA", T("crema-suave"), 2.4, 'text-anchor="middle" class="apt" opacity="0"') : ""}
        <g class="sujeto">${persona(pre + "-p", pal.ingeniera)}</g></g>
      ${etiqueta(4, 80, "YOUTUBE 2020", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 72, 44); p.st.dir = 1;
        const vd = [...el.querySelectorAll(".vd")].map((g, i) => ({ g, x: -20 - i * 28, y: 62, fuera: false, malo: Math.random() < 0.25 }));
        const garra = el.querySelector(".garra"), ap = [...el.querySelectorAll(".ap")], cq = el.querySelector(".cq"), apt = el.querySelector(".apt");
        let n = 0, baja = 0, napel = 0;
        if (REDUCIR) { p.paso(0, 16); vd.forEach((v, i) => v.g.setAttribute("transform", `translate(${8 + i * 18} 62)`)); if (fin) ap.forEach((a) => a.setAttribute("opacity", 1)); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          baja = Math.max(0, baja - dt);
          garra.setAttribute("transform", `translate(0 ${baja > 0 ? Math.round(18 * Math.sin((1 - baja / 500) * Math.PI)) : 0})`);
          vd.forEach((v) => {
            const antes = v.x; v.x += dt * 0.022;
            if (antes < 100 && v.x >= 100 && !v.fuera) {
              const quita = fin ? Math.random() < 0.85 : v.malo || Math.random() < 0.1;
              n++; cq.textContent = fin ? Math.round(n * 0.85) : n;
              if (quita) {
                v.fuera = true; baja = 500; E.destello(0.1);
                if (fin && !v.malo) { napel++; const a = ap[(napel - 1) % ap.length]; a.setAttribute("opacity", 1); pop(a); if (apt) apt.setAttribute("opacity", 1); if (napel % ap.length === 0) { ap.forEach((x) => x.setAttribute("opacity", 0)); p.reaccion("!"); E.sacudir(1); } }
                else p.reaccion(fin ? "…" : "?");
              }
            }
            if (v.fuera) v.y -= dt * 0.03;
            if (v.x > 170) { v.x -= 28 * 6; v.y = 62; v.fuera = false; v.malo = Math.random() < 0.25; }
            v.g.setAttribute("transform", `translate(${Math.round(v.x)} ${Math.round(v.y)})`);
            v.g.setAttribute("opacity", v.y < 30 ? 0 : 1);
          });
        });
      },
    };
  }

  // 2 · Estudio del clima: mapa, meteorólogo y el número en pantalla.
  // "antes": el número titubea entre 5 y 20. "despues": dice 20 % y la cuenta de días con lluvia se queda en ~5 de 100.
  function clima(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("pared"), 4);
    const c = cielo(pre, T("vidrio"), T("anil-gris"), 10, 40, 116, 152);
    let mapa = R(20, 8, 76, 44, T("sombra")) + R(22, 10, 72, 40, T("anil-gris"));
    [[30, 16, 20, 10], [44, 24, 30, 14], [62, 14, 18, 10], [34, 34, 16, 8]].forEach(([x, y, w, h]) => (mapa += R(x, y, w, h, T("piedra-oscura"))));
    mapa += `<g class="nube">${R(52, 18, 16, 6, T("vidrio"), 'opacity=".8"')}${R(56, 15, 8, 3, T("vidrio"), 'opacity=".8"')}</g>`;
    const pantalla = `${R(26, 40, 40, 10, T("panel"))}${txt(30, 47, "LLUVIA", T("comal-claro"), 2.6)}${texto("pc", 62, 47.5, fin ? "20%" : "?", T("crema"), 3.6, 'text-anchor="end"')}`;
    let gotas = ""; for (let i = 0; i < 8; i++) gotas += R(0, 0, 1, 3, T("anil"), 'class="gota" opacity="0"');
    const cuenta = `${R(118, 46, 36, 18, T("panel"))}${R(118, 46, 36, 1, T("anil-gris"))}${txt(136, 52, fin ? "LLOVIO" : "DIAS", T("comal-claro"), 2.4, 'text-anchor="middle"')}${texto("cl", 136, 60.5, "0", T("crema"), 3.4, 'text-anchor="middle"')}`;
    const svg = `<defs>${muro}${c.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${c.rects}${gotas}</g>
      <g class="capa" data-f="0.6">${R(-20, -10, 136, 86, `url(#${pre}-mu)`)}${R(152, -10, 30, 86, `url(#${pre}-mu)`)}${R(116, -10, 36, 20, `url(#${pre}-mu)`)}${R(116, 40, 36, 36, `url(#${pre}-mu)`)}
        ${R(114, 8, 40, 2, T("madera-clara"))}${R(114, 40, 40, 2, T("madera"))}${R(114, 8, 2, 34, T("madera-clara"))}${R(152, 8, 2, 34, T("madera"))}${mapa}${pantalla}${cuenta}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${R(80, 60, 6, 16, T("gris"))}${R(78, 58, 10, 3, T("traje"))}
        <g class="sujeto">${persona(pre + "-p", pal.meteo)}</g></g>
      ${etiqueta(4, 80, "ATLANTA 2005", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 92, 48); p.st.dir = -1;
        const pc = el.querySelector(".pc"), cl = el.querySelector(".cl"), nube = el.querySelector(".nube");
        const gotas = [...el.querySelectorAll(".gota")].map((g) => ({ g, x: rnd(118, 150), y: rnd(10, 40) }));
        let t0 = 1200, dias = 0, llovio = 0, lluvia = 0;
        if (REDUCIR) { p.paso(0, 16); cl.textContent = fin ? "5/100" : "0"; return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          nube.setAttribute("transform", `translate(${Math.round(Math.sin(t / 1500) * 6)} 0)`);
          lluvia = Math.max(0, lluvia - dt);
          gotas.forEach((o) => { o.y += dt * 0.05; if (o.y > 40) { o.y = 10; o.x = rnd(118, 150); } o.g.setAttribute("x", Math.round(o.x)); o.g.setAttribute("y", Math.round(o.y)); o.g.setAttribute("opacity", lluvia > 0 ? 1 : 0); });
          t0 -= dt;
          if (t0 < 0) {
            t0 = 700; dias++;
            if (!fin) { pc.textContent = Math.random() < 0.5 ? "5%" : "20%"; pop(pc); p.ir(p.st.x > 90 ? 70 : 96); if (dias % 4 === 0) p.reaccion("?"); cl.textContent = dias; }
            else {
              const ll = Math.random() < 0.055; if (ll) { llovio++; lluvia = 600; p.reaccion("!"); }
              cl.textContent = `${llovio}/${dias}`;
              if (dias >= 100) { golpe(cl, { escena: E, alto: 6 }); p.reaccion("?"); dias = 0; llovio = 0; t0 = 2200; }
            }
          }
        });
      },
    };
  }

  // 3 · Opana, 7 de diciembre de 1941: antena que gira, pantalla verde y una mancha que crece.
  // "antes": aparece la mancha y suena el teléfono. "despues": la mancha se acerca, se pierde, y el letrero marca 7:02 y 7:55.
  function radar(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("morado-claro"), T("naranja"), -10, 46);
    const colina = R(-20, 56, 200, 20, T("cafe")) + R(10, 48, 90, 10, T("cafe")) + R(30, 42, 50, 8, T("cafe")) + R(-20, 56, 200, 1, T("madera"));
    const camion = R(36, 30, 30, 12, T("madera")) + R(36, 30, 30, 2, T("madera-clara")) + R(40, 42, 6, 4, T("negro")) + R(58, 42, 6, 4, T("negro"));
    const antena = `<g class="antena">${R(50, 14, 2, 16, T("gris"))}<g class="aspas">${R(42, 12, 18, 3, T("anil-gris"))}${R(42, 8, 18, 1, T("gris"))}</g></g>`;
    const pantalla = `${R(104, 10, 50, 36, T("tinta"))}${R(104, 10, 50, 1, T("anil-gris"))}${R(106, 12, 46, 32, T("sombra"))}${R(128, 12, 1, 32, T("lime-x"), 'opacity=".25"')}${R(106, 28, 46, 1, T("lime-x"), 'opacity=".25"')}<g class="barrido">${R(128, 12, 1, 16, T("lime-x"))}</g><g class="blip" opacity="0">${R(0, 0, 4, 4, T("lime-x"))}${R(-1, 1, 6, 2, T("lime-x"), 'opacity=".5"')}</g>`;
    const letrero = fin ? `<g class="letrero" opacity="0">${R(100, 50, 58, 20, T("panel"))}${R(100, 50, 58, 1, T("anil-gris"))}${texto("lt1", 129, 57.5, "AVISO 7:02", T("comal-claro"), 3, 'text-anchor="middle"')}${texto("lt2", 129, 66, "ATAQUE 7:55", T("salsa"), 3, 'text-anchor="middle"')}</g>` : "";
    let aviones = ""; for (let i = 0; i < 5; i++) aviones += `<g class="av" opacity="0">${R(0, 1, 8, 1, T("sombra"))}${R(3, 0, 2, 3, T("sombra"))}</g>`;
    const tel = `<g class="tel">${R(84, 52, 8, 5, T("negro"))}${R(85, 50, 6, 2, T("negro"))}</g>`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}${aviones}</g>
      <g class="capa" data-f="0.6">${colina}${camion}${antena}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(80, 57, 16, 3, T("madera-clara"))}${R(82, 60, 2, 16, T("madera"))}${R(92, 60, 2, 16, T("madera"))}${tel}${pantalla}${letrero}
        <g class="sujeto">${persona(pre + "-p", pal.soldado)}</g></g>
      ${etiqueta(4, 80, "OAHU 1941", 42)}`.replace(/var\(--tq-lime-x\)/g, "var(--lime)");
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 64, 48);
        const aspas = el.querySelector(".aspas"), barrido = el.querySelector(".barrido"), blip = el.querySelector(".blip"), tel = el.querySelector(".tel"), letrero = el.querySelector(".letrero");
        const av = [...el.querySelectorAll(".av")];
        let fase = "busca", t0 = 1500, d = 0;
        if (REDUCIR) { p.paso(0, 16); blip.setAttribute("opacity", 1); blip.setAttribute("transform", "translate(127 16)"); if (letrero) letrero.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          aspas.setAttribute("transform", `translate(${Math.floor(t / 200) % 2 ? 0 : 1} 0) scale(${Math.floor(t / 400) % 2 ? 1 : 0.999} 1)`);
          aspas.setAttribute("opacity", Math.floor(t / 250) % 3 === 0 ? 0.6 : 1);
          const ang = (t / 900) % (2 * Math.PI);
          barrido.setAttribute("transform", `rotate(${(ang * 180 / Math.PI).toFixed(0)} 128.5 28)`);
          t0 -= dt;
          if (fase === "busca" && t0 < 0) { fase = "mancha"; d = 0; blip.setAttribute("opacity", 1); pop(blip); p.ir(90); p.reaccion("!"); t0 = 1600; }
          else if (fase === "mancha") {
            d += dt;
            const y = fin ? 13 + Math.min(12, d / 400) : 14; blip.setAttribute("transform", `translate(127 ${Math.round(y)}) scale(${1 + Math.min(1, d / 3000)})`);
            tel.setAttribute("transform", `translate(${Math.floor(t / 80) % 2} 0)`);
            if (t0 < 0) { p.reaccion(fin ? "…" : "?"); fase = "espera"; t0 = fin ? 3200 : 2400; }
          } else if (fase === "espera") {
            if (fin) { d += dt; blip.setAttribute("transform", `translate(127 ${Math.round(13 + Math.min(14, d / 400))}) scale(2)`); }
            if (t0 < 0) {
              blip.setAttribute("opacity", 0); tel.removeAttribute("transform");
              if (fin) { golpe(letrero, { escena: E, alto: 8 }); av.forEach((a, i) => { a.setAttribute("opacity", 1); a.setAttribute("transform", `translate(${-10 - i * 14} ${6 + (i % 3) * 6})`); }); fase = "aviones"; t0 = 4000; }
              else { p.ir(64); fase = "busca"; t0 = 2200; }
            }
          } else if (fase === "aviones") {
            av.forEach((a, i) => { const x = -10 - i * 14 + (4000 - t0) * 0.05; a.setAttribute("transform", `translate(${Math.round(x)} ${6 + (i % 3) * 6})`); });
            if (t0 < 1600 && t0 + dt >= 1600) { E.sacudir(1.5); E.destello(0.3); p.reaccion("!"); }
            if (t0 < 0) { av.forEach((a) => a.setAttribute("opacity", 0)); letrero.style.opacity = 0; p.ir(64); fase = "busca"; t0 = 1800; }
          }
        });
      },
    };
  }

  const FABRICAS = { moderacion: (m) => moderacion("md" + m[0], m), clima: (m) => clima("cl" + m[0], m), radar: (m) => radar("rd" + m[0], m) };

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
