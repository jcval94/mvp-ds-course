// Capa arcade de «Error de regresión»: Acapulco 2023, Texas 2021.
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

  // ---------- escenas de Error de regresión ----------
  const pal = {
    meteorologo: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    operador: { saco: T("naranja"), sacoLuz: T("comal-claro"), sacoSom: T("ladrillo"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), sombrero: T("comal"), sombreroLuz: T("comal-claro") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;

  // 1 · Acapulco 2023: la bahía de noche, la tormenta gira mar adentro y el tablero del pronóstico.
  // "antes": tormenta chica y el tablero en 102 km/h. "despues": la tormenta crece, el tablero salta a 259 y las palmeras se doblan.
  function costa(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 44);
    const agua = pat(`${pre}-ag`, T("ventana-noche"), T("anil-gris"), 3);
    let brazos = ""; for (let k = 0; k < 30; k++) { const a = k * 0.62, r = 2 + k * 0.55; brazos += R(Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r * 0.6), 2, 2, k % 3 ? T("crema-suave") : T("blanco"), 'opacity=".85"'); brazos += R(Math.round(-Math.cos(a) * r), Math.round(-Math.sin(a) * r * 0.6), 2, 2, T("crema-suave"), 'opacity=".7"'); }
    const tormenta = `<g class="torm" transform="translate(118 24) scale(${fin ? 0.7 : 0.6})"><g class="giro">${brazos}${R(-1, -1, 2, 2, T("noche"))}</g></g>`;
    let edificios = "", ventanas = "";
    [[6, 30, 10], [18, 24, 9], [29, 34, 8], [39, 28, 9], [50, 36, 7]].forEach(([x, y, w]) => { edificios += R(x, y, w, 46 - y + 4, T("sombra")); for (let yy = y + 2; yy < 46; yy += 4) for (let xx = x + 1; xx < x + w - 1; xx += 3) ventanas += R(xx, yy, 1, 2, T("ventana"), 'class="vt"'); });
    const cerro = R(-20, 34, 90, 16, T("morado")) + R(-20, 30, 40, 6, T("morado")) + R(60, 40, 30, 10, T("morado"));
    const palma = (x, cls) => `${R(x, 52, 2, 22, T("madera"))}<g class="${cls}" data-x="${x}">${R(x - 6, 50, 6, 2, T("suadero"))}${R(x + 2, 50, 6, 2, T("suadero"))}${R(x - 4, 48, 4, 2, T("suadero"))}${R(x + 2, 48, 4, 2, T("suadero"))}${R(x, 47, 2, 3, T("suadero"))}</g>`;
    const tablero = `${R(92, 50, 52, 22, T("panel"))}${R(92, 50, 52, 1, T("anil-gris"))}${R(92, 71, 52, 1, T("sombra"))}${R(117, 72, 2, 4, T("gris"))}${txt(118, 56, "PRONOSTICO", T("comal-claro"), 2.8, 'text-anchor="middle"')}${texto("kmh", 118, 66, "102", T("crema"), 7, 'text-anchor="middle"')}${txt(138, 69, "KM/H", T("crema-suave"), 2.2, 'text-anchor="end"')}`;
    const lluvia = fin ? Array.from({ length: 14 }, () => R(0, 0, 1, 3, T("vidrio"), 'class="gota" opacity=".6"')).join("") : "";
    const svg = `<defs>${c.defs}${agua}</defs>
      <g class="capa" data-f="0.3">${c.rects}${tormenta}</g>
      <g class="capa" data-f="0.6">${R(-20, 44, 200, 32, `url(#${pre}-ag)`)}${cerro}${edificios}${ventanas}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 16, T("arena"))}${R(-20, 74, 200, 1, T("piedra-oscura"))}${palma(70, "fr")}${palma(84, "fr")}${tablero}
        <g class="sujeto">${persona(pre + "-p", pal.meteorologo)}</g>${lluvia}</g>
      ${etiqueta(4, 80, "ACAPULCO 2023", 58)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 146, 46); p.st.dir = -1;
        const giro = el.querySelector(".giro"), torm = el.querySelector(".torm"), kmh = el.querySelector(".kmh"), frs = [...el.querySelectorAll(".fr")], vts = [...el.querySelectorAll(".vt")];
        const gotas = [...el.querySelectorAll(".gota")].map((g) => ({ g, x: rnd(-10, 170), y: rnd(-5, 90) }));
        let t0 = 1200, esc = fin ? 0.7 : 0.6, fase = "mira", v = 102;
        if (REDUCIR) { p.paso(0, 16); if (fin) { kmh.textContent = "259"; torm.setAttribute("transform", "translate(110 30) scale(2)"); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          giro.setAttribute("transform", `rotate(${(-t / (fin ? 12 : 30)) % 360})`);
          torm.setAttribute("transform", `translate(${fin ? 118 - (esc - 0.7) * 6 : 118} ${24 + (fin ? (esc - 0.7) * 4 : 0)}) scale(${esc.toFixed(2)})`);
          const viento = fin ? Math.min(1, (esc - 0.7) / 1.3) : 0.15;
          frs.forEach((f, i) => { const x = +f.dataset.x + 1; f.setAttribute("transform", `rotate(${Math.round((Math.sin(t / (fin ? 120 : 600) + i) * 6 + viento * 18))} ${x} 50)`); });
          gotas.forEach((o) => { o.x -= dt * 0.06 * (0.3 + viento); o.y += dt * 0.12; if (o.y > 90) { o.y = -4; o.x = rnd(0, 190); } o.g.setAttribute("x", Math.round(o.x)); o.g.setAttribute("y", Math.round(o.y)); });
          t0 -= dt;
          if (!fin) { if (t0 < 0) { t0 = 2600; pop(kmh); p.ir(p.st.x > 140 ? 132 : 146); p.reaccion("?"); } return; }
          if (fase === "mira" && t0 < 0) { fase = "crece"; }
          else if (fase === "crece") {
            esc = Math.min(2, esc + dt / 2600); const nv = Math.round(102 + (esc - 0.7) / 1.3 * 157);
            if (nv - v >= 15 || (esc >= 2 && v !== 259)) { v = esc >= 2 ? 259 : nv; kmh.textContent = v; pop(kmh); }
            if (esc >= 2) { fase = "golpe"; golpe(kmh, { escena: E, alto: 6 }); E.sacudir(1.6); p.reaccion("!"); vts.forEach((w, i) => setTimeout(() => w.setAttribute("opacity", 0), 200 + i * 25)); t0 = 3600; }
          } else if (fase === "golpe" && t0 < 0) { esc = 0.7; v = 102; kmh.textContent = "102"; vts.forEach((w) => w.setAttribute("opacity", 1)); fase = "mira"; t0 = 1200; }
        });
      },
    };
  }

  // 2 · Texas 2021: un barrio bajo la nieve, la torre de transmisión y el medidor de demanda.
  // "antes": la aguja sube hacia el escenario extremo y se queda abajo. "despues": pasa la marca, alarma y las casas se apagan.
  function red(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("noche"), T("cielo"), -10, 50);
    let casas = "";
    for (let i = 0; i < 5; i++) { const x = 6 + i * 18; casas += `<g class="casa">${R(x, 56, 14, 12, T("pared"))}${R(x - 1, 52, 16, 4, T("ladrillo"))}${R(x - 1, 51, 16, 1, T("blanco"))}${R(x + 3, 59, 4, 4, T("ventana"), 'class="vn"')}${R(x + 9, 61, 3, 7, T("cafe-oscuro"))}</g>`; }
    const torre = R(104, 10, 2, 50, T("gris")) + R(98, 14, 14, 1, T("gris")) + R(100, 22, 10, 1, T("gris")) + R(101, 10, 1, 50, T("gris"), 'transform="skewX(-6)"') + R(-20, 15, 120, 1, T("anil-gris"), 'opacity=".6"') + R(112, 15, 70, 1, T("anil-gris"), 'opacity=".6"');
    const medidor = `${R(122, 8, 32, 56, T("panel"))}${R(122, 8, 32, 1, T("anil-gris"))}${R(122, 63, 32, 1, T("sombra"))}${txt(138, 14, "DEMANDA", T("comal-claro"), 2.6, 'text-anchor="middle"')}${R(128, 18, 8, 40, T("tinta"))}<rect class="nivel" x="129" y="57" width="6" height="0" fill="${T("comal")}"/>${R(126, 26, 12, 1, T("salsa"))}${txt(140, 28, "67", T("salsa"), 3)}${texto("gw", 146, 46, "50", T("crema"), 4.4, 'text-anchor="middle"')}${txt(146, 52, "GW", T("crema-suave"), 2.4, 'text-anchor="middle"')}`;
    let copos = ""; for (let i = 0; i < 16; i++) copos += R(0, 0, 1, 1, T("blanco"), 'class="copo"');
    const corte = `<g class="corte" opacity="0">${R(20, 30, 76, 11, T("panel"))}${R(20, 30, 76, 1, T("anil-gris"))}${R(20, 40, 76, 1, T("sombra"))}${txt(58, 37.5, fin ? "CORTES DE LUZ" : "ESCENARIO EXTREMO", T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}${torre}</g>
      <g class="capa" data-f="0.6">${casas}${medidor}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("blanco"))}${R(-20, 70, 200, 1, T("crema-suave"))}${R(-20, 74, 200, 2, T("crema-suave"), 'opacity=".5"')}
        <g class="sujeto">${persona(pre + "-p", pal.operador)}</g>${corte}${copos}</g>
      ${etiqueta(4, 80, "TEXAS 2021", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 100, 44);
        const nivel = el.querySelector(".nivel"), gw = el.querySelector(".gw"), corte = el.querySelector(".corte"), vns = [...el.querySelectorAll(".vn")];
        const copos = [...el.querySelectorAll(".copo")].map((c) => ({ c, x: rnd(-10, 170), y: rnd(-5, 90), v: rnd(0.008, 0.016) }));
        const pon = (v) => { const h = Math.max(0, Math.min(39, Math.round((v - 40) / 40 * 39))); nivel.setAttribute("y", 57 - h); nivel.setAttribute("height", h); nivel.setAttribute("fill", v > 67 ? T("salsa") : T("comal")); gw.textContent = Math.round(v); };
        let v = 45, fase = "sube", t0 = 0; const tope = fin ? 77 : 63;
        if (REDUCIR) { p.paso(0, 16); pon(tope); corte.setAttribute("opacity", 1); if (fin) vns.forEach((w) => w.setAttribute("fill", T("sombra"))); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          copos.forEach((o) => { o.y += o.v * dt * (fin ? 1.8 : 1); o.x += Math.sin((t + o.y * 80) / 600) * 0.03 - (fin ? 0.02 : 0); if (o.y > 90) { o.y = -2; o.x = rnd(-10, 170); } o.c.setAttribute("x", Math.round(o.x)); o.c.setAttribute("y", Math.round(o.y)); });
          if (fase === "sube") {
            v = Math.min(tope, v + dt / 180); pon(v);
            if (v >= tope) { fase = "llega"; t0 = 3400; if (fin) { golpe(corte, { escena: E, alto: 10 }); E.sacudir(1.2); p.reaccion("!"); vns.forEach((w, i) => setTimeout(() => w.setAttribute("fill", T("sombra")), 300 + i * 350)); } else { golpe(corte, { escena: E, alto: 8 }); p.reaccion("?"); } p.ir(110); }
          } else { t0 -= dt; if (fin && Math.floor(t / 200) % 2) nivel.setAttribute("fill", T("comal-claro")); else if (fin) nivel.setAttribute("fill", T("salsa")); if (t0 < 0) { v = 45; pon(v); corte.style.opacity = 0; vns.forEach((w) => w.setAttribute("fill", T("ventana"))); fase = "sube"; p.ir(100); } }
        });
      },
    };
  }

  const FABRICAS = { costa: (m) => costa("c" + m[0], m), red: (m) => red("e" + m[0], m) };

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
