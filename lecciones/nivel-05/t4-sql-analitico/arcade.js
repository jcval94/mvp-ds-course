// Capa arcade de «SQL analítico»: Londres 2012 (VaR), Sídney 2014 (tarifa dinámica) y Londres 2012 (PIB).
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

  // ---------- escenas de SQL analítico ----------
  const pal = {
    operador: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    oficinista: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
    estadistica: { saco: T("morado-claro"), sacoLuz: T("rosa"), sacoSom: T("morado"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
  };
  const medidor = (x, y) => `<g class="med">${R(x, y, 34, 20, T("panel"))}${R(x, y, 34, 1, T("anil-gris"))}${R(x, y + 19, 34, 1, T("sombra"))}${txt(x + 3, y + 6, "RIESGO", T("comal-claro"), 2.4)}${R(x + 3, y + 10, 28, 6, T("tinta"))}<rect class="aguja" x="${x + 4}" y="${y + 11}" width="20" height="4" fill="${T("salsa")}"/></g>`;

  // 1 · Piso de operaciones: tres hojas se pasan datos copiando y pegando; el medidor de riesgo baja a la mitad.
  // "antes": baja y nadie sabe por qué. "despues": aparece «÷ SUMA», el medidor se duplica y llegan las pérdidas.
  function mesa(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("panel"), 4), piso = pat(`${pre}-pi`, T("suelo"), T("tinta"), 4);
    const hoja = (x, i) => { let s = R(x, 40, 22, 16, T("papel")) + R(x, 40, 22, 3, T("anil-gris")); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) s += R(x + 2 + c * 7, 45 + r * 3, 5, 1, T("papel-sombra")); return `<g class="hoja" data-i="${i}">${s}</g>`; };
    let pantallas = ""; for (let i = 0; i < 5; i++) { const x = 6 + i * 30; pantallas += R(x, 10, 22, 14, T("noche")) + R(x + 1, 11, 20, 12, T("ventana-noche")) + `<g class="graf" data-i="${i}"></g>` + R(x + 9, 24, 4, 3, T("gris")); }
    const escritorio = R(8, 56, 112, 4, T("madera-clara")) + R(8, 60, 112, 2, T("madera")) + R(12, 62, 3, 14, T("madera")) + R(112, 62, 3, 14, T("cafe"));
    const pegote = `<g class="pegote" opacity="0">${R(0, 0, 6, 4, T("comal-claro"))}</g>`;
    const error = `<g class="err" opacity="0">${R(34, 28, 52, 10, T("salsa"))}${txt(60, 35, "÷ SUMA", T("blanco"), 3.6, 'text-anchor="middle"')}</g>`;
    const perdida = `<g class="per" opacity="0">${R(88, 62, 66, 11, T("panel"))}${R(88, 62, 66, 1, T("anil-gris"))}${txt(121, 69.5, fin ? "PERDIDAS 6,200 MDD" : "", T("comal-claro"), 2.8, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}${piso}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${pantallas}</g>
      <g class="capa" data-f="0.7">${medidor(122, 32)}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, `url(#${pre}-pi)`)}${escritorio}${hoja(14, 0)}${hoja(50, 1)}${hoja(86, 2)}
        <g class="sujeto">${persona(pre + "-o", pal.operador)}</g>${pegote}${error}${perdida}</g>
      ${etiqueta(4, 80, "LONDRES 2012", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const o = animarPersona(el, pre + "-o", 30, 27);
        const graf = [...el.querySelectorAll(".graf")], aguja = el.querySelector(".aguja"), peg = el.querySelector(".pegote"), hojas = [...el.querySelectorAll(".hoja")];
        const err = el.querySelector(".err"), per = el.querySelector(".per"), med = el.querySelector(".med");
        let fase = "copia", k = 0, t0 = 600, lt = 0, ag = 20;
        const pinta = (t) => graf.forEach((g, i) => { let s = ""; for (let x = 0; x < 18; x++) { const y = 6 + Math.round(Math.sin((x + t / 300 + i * 3) / 2.4) * 3 + Math.sin((x * 3 + i) / 1.7)); s += R(7 + i * 30 + x, 10 + y, 1, 1, x % 5 ? T("comal-claro") : T("salsa-clara")); } g.innerHTML = s; });
        const aguja2 = (w) => { ag = w; aguja.setAttribute("width", Math.round(w)); };
        if (REDUCIR) { o.paso(0, 16); pinta(0); aguja2(fin ? 26 : 10); if (fin) { err.setAttribute("opacity", 1); per.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          o.paso(t, dt); lt -= dt; if (lt < 0) { pinta(t); lt = 160; }
          t0 -= dt;
          if (fase === "copia" && t0 < 0) {
            if (k < 2) {
              const x0 = 20 + k * 36; o.ir(x0 + 18); peg.setAttribute("opacity", 1);
              peg.animate([{ transform: `translate(${x0 + 8}px,44px)` }, { transform: `translate(${x0 + 26}px,34px)` }, { transform: `translate(${x0 + 44}px,44px)` }], { duration: 700, easing: "steps(10,end)", fill: "forwards" })
                .finished.then(() => { peg.setAttribute("opacity", 0); pop(hojas[k]); });
              k++; t0 = 1100;
            } else { fase = "baja"; t0 = 200; }
          } else if (fase === "baja") {
            aguja2(Math.max(10, ag - dt * 0.012));
            if (ag <= 10.01 && t0 < 0) { pop(med); o.reaccion(fin ? "…" : "?"); fase = fin ? "error" : "espera"; t0 = fin ? 1200 : 3400; }
          } else if (fase === "error" && t0 < 0) {
            golpe(err, { escena: E, alto: 10 }); fase = "sube"; t0 = 900;
          } else if (fase === "sube") {
            if (t0 < 0) { aguja2(Math.min(26, ag + dt * 0.02)); if (ag >= 25.99) { E.sacudir(1.5); o.reaccion("!"); golpe(per, { escena: E, alto: 8 }); fase = "espera"; t0 = 3600; } }
          } else if (fase === "espera" && t0 < 0) {
            err.style.opacity = 0; per.style.opacity = 0; aguja2(20); k = 0; o.ir(30); fase = "copia"; t0 = 800;
          }
        });
      },
    };
  }

  // 2 · Centro de Sídney: la gente sale con el teléfono y el multiplicador sube en la pantalla grande.
  // "antes": sube y se queda la duda. "despues": llega a 4× y aparece «GRATIS».
  function sidney(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("vidrio"), T("crema"), -10, 40);
    let torres = "", vent = "";
    [[0, 20, 16], [20, 8, 14], [38, 14, 18], [60, 4, 12], [76, 18, 20], [100, 10, 14], [118, 22, 16], [138, 6, 22]].forEach(([x, y, w]) => {
      torres += R(x, y, w, 60 - y, T("anil-gris")) + R(x, y, w, 1, T("vidrio"));
      for (let yy = y + 4; yy < 56; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) vent += R(xx, yy, 2, 2, T("ventana-noche"), 'opacity=".6"');
    });
    let gente = ""; for (let i = 0; i < 9; i++) gente += `<g class="gt" data-i="${i}">${R(0, 0, 2, 2, T("piel"))}${R(-1, 2, 4, 4, T(["salsa", "anil", "comal", "rosa", "traje"][i % 5]))}${R(3, 2, 1, 2, T("vidrio"))}</g>`;
    let coches = ""; for (let i = 0; i < 3; i++) coches += `<g class="co" data-i="${i}">${R(0, 0, 14, 4, T("tinta"))}${R(3, -3, 8, 3, T("tinta"))}${R(4, -2, 6, 2, T("vidrio"))}${R(2, 4, 3, 2, T("negro"))}${R(9, 4, 3, 2, T("negro"))}</g>`;
    const tel = `${R(116, 6, 38, 40, T("negro"))}${R(118, 9, 34, 34, T("panel"))}${txt(135, 16, "TARIFA", T("comal-claro"), 2.6, 'text-anchor="middle"')}<g class="mu"><text class="mt" x="135" y="32" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="8" fill="${T("crema")}">1.0×</text></g>`;
    const gratis = `<g class="gr" opacity="0">${R(114, 34, 42, 10, T("comal"))}${txt(135, 41.5, "GRATIS", T("comal-texto"), 3.6, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}${torres}${vent}</g>
      <g class="capa" data-f="0.7">${tel}${gratis}</g>
      <g class="capa" data-f="1">${R(-20, 60, 200, 10, T("piedra"))}${R(-20, 70, 200, 20, T("tinta"))}${R(-20, 74, 200, 1, T("oro"), 'opacity=".6"')}${gente}${coches}
        <g class="sujeto">${persona(pre + "-u", pal.oficinista)}</g></g>
      ${etiqueta(4, 80, "SIDNEY 2014", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const u = animarPersona(el, pre + "-u", 60, 32);
        const gts = [...el.querySelectorAll(".gt")].map((g, i) => ({ g, x: 4 + i * 11, v: 0.004 + (i % 3) * 0.002 })), cos = [...el.querySelectorAll(".co")].map((g, i) => ({ g, x: -20 - i * 60 }));
        const mt = el.querySelector(".mt"), mu = el.querySelector(".mu"), gr = el.querySelector(".gr");
        let m = 1, fase = "sube", t0 = 400;
        if (REDUCIR) { u.paso(0, 16); gts.forEach((p) => p.g.setAttribute("transform", `translate(${p.x} 54)`)); mt.textContent = fin ? "4.0×" : "?"; if (fin) gr.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          u.paso(t, dt);
          gts.forEach((p) => { p.x += p.v * dt * (fase === "sube" ? 1.6 : 0.8); if (p.x > 112) p.x = -6; p.g.setAttribute("transform", `translate(${Math.round(p.x)} ${54 - (Math.floor(t / 180 + p.x) % 2)})`); });
          cos.forEach((p) => { p.x += dt * 0.03; if (p.x > 170) p.x = -30; p.g.setAttribute("transform", `translate(${Math.round(p.x)} 64)`); });
          t0 -= dt;
          if (fase === "sube" && t0 < 0) {
            const tope = fin ? 4 : 2.6;
            if (m < tope) { m = Math.min(tope, m + 0.2); mt.textContent = num1(m) + "×"; pop(mu); t0 = 360; if (m >= 3) mt.setAttribute("fill", T("salsa-clara")); }
            else { if (fin) { E.sacudir(1); u.reaccion("!"); fase = "gratis"; t0 = 1600; } else { mt.textContent = "?.?×"; u.reaccion("?"); fase = "espera"; t0 = 3200; } }
          } else if (fase === "gratis" && t0 < 0) { golpe(gr, { escena: E, alto: 10 }); mt.textContent = "0×"; mt.setAttribute("fill", T("crema")); fase = "espera"; t0 = 3400; }
          else if (fase === "espera" && t0 < 0) { gr.style.opacity = 0; m = 1; mt.textContent = "1.0×"; mt.setAttribute("fill", T("crema")); fase = "sube"; t0 = 600; }
        });
      },
    };
  }
  const num1 = (x) => x.toFixed(1);

  // 3 · Oficina de estadística: barras trimestrales en la pared, dos bajo la línea.
  // "antes": el titular con signo de pregunta. "despues": un año después, la barra de T1 sube a cero.
  function ons(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("piedra"), 3), piso = pat(`${pre}-pi`, T("madera"), T("cafe"), 4);
    const V = [3, 2, 1, -3, -2];
    let barras = ""; V.forEach((v, i) => { const x = 14 + i * 12, h = Math.abs(v) * 3; barras += R(x, v >= 0 ? 30 - h : 30, 8, Math.max(1, h), v < 0 ? T("salsa") : T("anil"), `class="bq" data-i="${i}" opacity="0"`); });
    const mural = R(8, 8, 80, 40, T("panel")) + R(8, 8, 80, 1, T("anil-gris")) + txt(12, 14, "PIB TRIMESTRAL", T("comal-claro"), 2.6) + R(10, 30, 76, 1, T("crema")) + barras + txt(58, 46, "T1 2012", T("crema"), 2) ;
    const diario = `<g class="dia" opacity="0">${R(100, 10, 52, 26, T("papel"))}${R(100, 10, 52, 1, T("blanco"))}${txt(126, 16, "EDICION DEL DIA", T("tinta"), 2.2, 'text-anchor="middle"')}${R(102, 17, 48, 1, T("tinta"))}${txt(126, 25, "¿RECESION", T("tinta"), 3.6, 'text-anchor="middle"')}${txt(126, 32, "OTRA VEZ?", T("tinta"), 3.6, 'text-anchor="middle"')}</g>`;
    const rev = `<g class="rev" opacity="0">${R(98, 40, 58, 11, T("comal"))}${txt(127, 47.5, "JUNIO 2013: 0.0 %", T("comal-texto"), 2.8, 'text-anchor="middle"')}</g>`;
    const mesaS = R(96, 60, 50, 4, T("madera-clara")) + R(99, 64, 3, 12, T("madera")) + R(140, 64, 3, 12, T("madera")) + R(104, 54, 14, 6, T("papel")) + R(120, 55, 10, 5, T("papel-sombra"));
    const svg = `<defs>${muro}${piso}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${mural}</g>
      <g class="capa" data-f="0.7">${diario}${rev}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, `url(#${pre}-pi)`)}${mesaS}
        <g class="sujeto">${persona(pre + "-e", pal.estadistica)}</g></g>
      ${etiqueta(4, 80, "LONDRES 2012", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const e = animarPersona(el, pre + "-e", 80, 48); e.st.dir = -1;
        const bq = [...el.querySelectorAll(".bq")], dia = el.querySelector(".dia"), revG = el.querySelector(".rev");
        let k = 0, fase = "barras", t0 = 500;
        if (REDUCIR) { e.paso(0, 16); bq.forEach((b) => b.setAttribute("opacity", 1)); dia.setAttribute("opacity", 1); if (fin) revG.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          e.paso(t, dt); t0 -= dt;
          if (fase === "barras" && t0 < 0) {
            if (k < bq.length) { bq[k].setAttribute("opacity", 1); pop(bq[k]); e.ir(14 + k * 12); k++; t0 = 520; }
            else { fase = "titular"; t0 = 500; }
          } else if (fase === "titular" && t0 < 0) { golpe(dia, { escena: E, alto: 12 }); e.ir(80); e.reaccion("?"); fase = fin ? "revisa" : "espera"; t0 = fin ? 2000 : 3600; }
          else if (fase === "revisa" && t0 < 0) {
            const b = bq[4]; b.setAttribute("y", 29); b.setAttribute("height", 1); b.setAttribute("fill", T("crema")); pop(b);
            golpe(revG, { escena: E, alto: 8 }); E.sacudir(1); e.reaccion("!"); fase = "espera"; t0 = 3600;
          } else if (fase === "espera" && t0 < 0) {
            bq.forEach((b) => b.setAttribute("opacity", 0)); const b = bq[4]; b.setAttribute("y", 30); b.setAttribute("height", 6); b.setAttribute("fill", T("salsa"));
            dia.style.opacity = 0; revG.style.opacity = 0; k = 0; fase = "barras"; t0 = 600;
          }
        });
      },
    };
  }

  const FABRICAS = { mesa: (m) => mesa("c1" + m[0], m), sidney: (m) => sidney("c2" + m[0], m), ons: (m) => ons("c3" + m[0], m) };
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
