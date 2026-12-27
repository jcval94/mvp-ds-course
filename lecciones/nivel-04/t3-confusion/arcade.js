// Capa arcade de «Confusión»: CARET (Seattle 1996), la lamparita (Filadelfia 1999) y las piedras del riñón (1986).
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
          ${S}${p.extra || ""}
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


  // ---------- escenas de Confusión ----------
  const pal = {
    omenn: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("gris"),
      extra: R(5, 5, 3, 2, T("vidrio"), 'opacity=".75"') + R(8, 5, 3, 2, T("vidrio"), 'opacity=".75"') + R(7, 10, 2, 5, T("anil")) },
    papa: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("cafe-oscuro"),
      extra: `<g class="lentes">${R(5, 5, 3, 3, T("negro"))}${R(8, 5, 3, 3, T("negro"))}${R(6, 6, 1, 1, T("vidrio"))}${R(9, 6, 1, 1, T("vidrio"))}</g>` },
    uro: { saco: T("vidrio"), sacoLuz: T("crema"), sacoSom: T("anil-gris"), pant: T("vidrio"), pantSom: T("anil-gris"), pelo: T("negro"),
      extra: R(4, 1, 8, 2, T("vidrio")) + R(5, 7, 6, 3, T("crema")) },
  };

  // 1 · Laboratorio en Seattle: llueve, las pastillas naranjas caen al frasco y la gráfica de la pared avanza.
  // "antes": las dos líneas van juntas y el resultado queda en «?». "despues": la de la pastilla se despega y aparece el ALTO de enero de 1996.
  function laboratorio(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("pared"), 4);
    const c = cielo(pre, T("cielo"), T("ventana-noche"), 6, 40, 8, 52);
    let gotas = ""; for (let i = 0; i < 12; i++) gotas += R(0, 0, 1, 3, T("vidrio"), 'class="gota" opacity=".6"');
    // Silueta de la torre de Seattle y edificios en la ventana
    const torre = R(30, 20, 1, 20, T("sombra")) + R(26, 18, 9, 2, T("sombra")) + R(28, 16, 5, 2, T("sombra")) + R(30, 12, 1, 4, T("sombra")) + R(30, 11, 1, 1, T("salsa"), 'class="faro"');
    const edificios = R(10, 30, 6, 10, T("sombra")) + R(17, 26, 5, 14, T("sombra")) + R(38, 28, 6, 12, T("sombra")) + R(45, 32, 6, 8, T("sombra")) + R(12, 32, 1, 1, T("ventana")) + R(19, 29, 1, 1, T("ventana")) + R(40, 31, 1, 1, T("ventana"));
    const ventana = `${R(6, 4, 48, 38, T("madera"))}${c.rects}${edificios}${torre}${gotas}${R(29, 6, 2, 36, T("madera"))}${R(8, 22, 44, 1, T("madera"))}`;
    // Repisa con frascos: naranjas (betacaroteno) y blancos (placebo)
    let frascos = ""; for (let i = 0; i < 7; i++) { const x = 60 + i * 6, nar = i % 2 === 0; frascos += R(x, 15, 4, 6, nar ? T("comal") : T("blanco")) + R(x, 14, 4, 1, T("gris")) + R(x + 1, 17, 2, 2, nar ? T("comal-claro") : T("crema-suave")); }
    const repisa = R(58, 21, 46, 2, T("madera-clara")) + R(58, 23, 46, 1, T("cafe-oscuro")) + frascos;
    // Gráfica de la pared
    const graf = `${R(108, 8, 48, 36, T("panel"))}${R(108, 8, 48, 1, T("anil-gris"))}${R(108, 43, 48, 1, T("sombra"))}${R(112, 14, 1, 26, T("crema-suave"))}${R(112, 39, 40, 1, T("crema-suave"))}
      ${txt(114, 13, "CANCER PULMON", T("crema"), 2.4)}<g class="lp"></g><g class="lr"></g>
      ${txt(140, 23, "PASTILLA", T("salsa-clara"), 2.2)}${txt(140, 36, "PLACEBO", T("vidrio"), 2.2)}`;
    const alto = fin
      ? `<g class="alto" opacity="0">${R(112, 18, 40, 14, T("salsa"))}${R(112, 18, 40, 1, T("salsa-clara"))}${R(112, 31, 40, 1, T("ladrillo"))}${txt(132, 25.5, "ALTO", T("blanco"), 5, 'text-anchor="middle"')}${txt(132, 30.2, "ENE 1996", T("crema"), 2.6, 'text-anchor="middle"')}</g>`
      : `<g class="alto" opacity="0">${R(118, 18, 28, 12, T("panel"))}${R(118, 18, 28, 1, T("anil-gris"))}${R(118, 29, 28, 1, T("sombra"))}${txt(132, 26.5, "? ? ?", T("comal-claro"), 4, 'text-anchor="middle"')}</g>`;
    const mesa = R(40, 60, 60, 3, T("madera-clara")) + R(40, 63, 60, 2, T("madera")) + R(44, 65, 3, 10, T("madera")) + R(93, 65, 3, 10, T("madera"));
    const frasco = `${R(70, 50, 12, 10, T("vidrio"), 'opacity=".55"')}${R(69, 49, 14, 2, T("gris"))}<g class="nivel">${R(71, 58, 10, 1, T("comal"))}</g>`;
    const botella = `<g class="botella">${R(0, 0, 6, 9, T("comal"))}${R(1, -2, 4, 2, T("blanco"))}${R(1, 2, 2, 4, T("comal-claro"))}</g>`;
    let pas = ""; for (let i = 0; i < 6; i++) pas += R(0, 0, 2, 1, T("comal-claro"), 'class="pas" opacity="0"');
    const svg = `<defs>${muro}${c.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${ventana}</g>
      <g class="capa" data-f="0.6">${repisa}${graf}${alto}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("suelo"))}${R(-20, 74, 200, 1, T("pared"))}${mesa}${frasco}${pas}
        <g class="sujeto">${persona(pre + "-o", pal.omenn)}</g>${botella}</g>
      ${etiqueta(4, 80, fin ? "SEATTLE 1996" : "SEATTLE 1985", 58)}`;
    return {
      svg,
      iniciar(el, E) {
        const o = animarPersona(el, pre + "-o", 84, 44);
        const lp = el.querySelector(".lp"), lr = el.querySelector(".lr"), altoG = el.querySelector(".alto"), faro = el.querySelector(".faro");
        const gotas = [...el.querySelectorAll(".gota")].map((g) => ({ g, x: rnd(8, 52), y: rnd(6, 40), v: rnd(0.03, 0.05) }));
        const pas = [...el.querySelectorAll(".pas")].map((p) => ({ p, x: 0, y: 0, vy: 0, vivo: false }));
        const bot = el.querySelector(".botella"), nivel = el.querySelector(".nivel");
        let prog = 0, fase = "dibuja", espera = 0, avisado = false, prox = 600, llenado = 0;
        // Curvas acumuladas (forma ilustrativa). Antes: van juntas. Después: la de la pastilla termina 28 % más arriba.
        const yPl = (k) => 38 - 15 * k, yPa = fin ? (k) => 38 - 15 * k * (k < 0.35 ? 1 : 1 + 0.28 * ((k - 0.35) / 0.65) * 1.6) : (k) => 37 - 15 * k;
        const traza = (g, f, k, color) => { let s = ""; const n = Math.floor(k * 36); for (let i = 0; i <= n; i++) s += R(113 + i, Math.round(f(i / 36)), 1, 1, color); g.innerHTML = s; };
        bot.setAttribute("transform", "translate(64 42)");
        if (REDUCIR) { o.paso(0, 16); traza(lp, yPl, 1, T("vidrio")); traza(lr, yPa, 1, T("salsa")); altoG.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          o.paso(t, dt);
          faro.setAttribute("opacity", Math.floor(t / 500) % 2 ? 1 : 0.2);
          gotas.forEach((d) => { d.y += d.v * dt; if (d.y > 40) { d.y = 6; d.x = rnd(8, 52); } d.g.setAttribute("x", Math.round(d.x)); d.g.setAttribute("y", Math.round(d.y)); });
          pas.forEach((p) => { if (!p.vivo) return; p.vy += 0.0006 * dt; p.y += p.vy * dt; if (p.y > 57 - llenado) { p.vivo = false; p.p.setAttribute("opacity", 0); llenado = Math.min(7, llenado + 0.25); nivel.innerHTML = R(71, Math.round(58 - llenado), 10, Math.round(llenado) + 1, T("comal")); } else { p.p.setAttribute("x", Math.round(p.x)); p.p.setAttribute("y", Math.round(p.y)); } });
          prox -= dt;
          if (prox < 0 && fase === "dibuja") { prox = 900; servir(); }
          if (fase === "dibuja") {
            prog = Math.min(1, prog + dt / 7000);
            traza(lp, yPl, prog, T("vidrio")); traza(lr, yPa, prog, T("salsa"));
            if (prog > 0.62 && !avisado) { avisado = true; o.ir(112); setTimeout(() => o.reaccion(fin ? "!" : "?"), 900); }
            if (prog >= 1) { fase = "alto"; golpe(altoG, { escena: E, alto: 12 }).then(() => { fase = "espera"; espera = 3200; }); }
          } else if (fase === "espera") {
            espera -= dt;
            if (espera < 0) { fase = "dibuja"; prog = 0; avisado = false; altoG.style.opacity = 0; altoG.getAnimations().forEach((a) => a.cancel()); o.ir(84); llenado = 0; nivel.innerHTML = R(71, 58, 10, 1, T("comal")); }
          }
        });
        function servir() {
          bot.animate([{ transform: "translate(64px,42px) rotate(0deg)" }, { transform: "translate(66px,40px) rotate(60deg)" }, { transform: "translate(66px,40px) rotate(60deg)" }, { transform: "translate(64px,42px) rotate(0deg)" }], { duration: 700, easing: "steps(7,end)" });
          setTimeout(() => { const p = pas.find((q) => !q.vivo); if (p) { p.vivo = true; p.x = 74 + ri(0, 4); p.y = 44; p.vy = 0; p.p.setAttribute("opacity", 1); } }, 260);
        }
      },
    };
  }

  // 2 · Cuarto de bebé, Filadelfia, 1999: un papá de lentes gruesos apaga y prende la lamparita; el bebé se asoma.
  // "antes": solo la luz que se prende y se apaga. "despues": tras la luz cae el letrero HERENCIA junto a los lentes del papá.
  function cuarto(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("cielo-bajo"), 3);
    const c = cielo(pre, T("noche"), T("ventana-noche"), 8, 38, 100, 140);
    const luz1 = pat(`${pre}-l1`, "", T("luz"), 6), luz2 = pat(`${pre}-l2`, "", T("luz"), 3), luz3 = pat(`${pre}-l3`, "", T("luz"), 1);
    let est = ""; for (let i = 0; i < 5; i++) est += R(102 + ((i * 13) % 36), 10 + ((i * 7) % 20), 1, 1, T("crema"), `class="est"`);
    const ventana = `${R(98, 6, 44, 34, T("madera-clara"))}${c.rects}${est}${R(128, 12, 6, 6, T("crema"))}${R(130, 12, 4, 4, T("cielo"))}${R(119, 8, 2, 30, T("madera-clara"))}${R(100, 22, 40, 1, T("madera-clara"))}`;
    // Cartilla de agudeza visual
    const cartilla = `${R(14, 10, 18, 24, T("blanco"))}${txt(23, 18, "E", T("negro"), 6, 'text-anchor="middle"')}${txt(23, 25, "F P", T("negro"), 3, 'text-anchor="middle"')}${txt(23, 30, "T O Z", T("negro"), 2, 'text-anchor="middle"')}`;
    const cuna = R(60, 50, 40, 2, T("madera-clara")) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => R(60 + k * 5, 52, 1, 14, T("madera-clara"))).join("") + R(60, 64, 40, 3, T("madera")) + R(61, 67, 2, 7, T("madera")) + R(97, 67, 2, 7, T("madera"));
    const bebe = `<g class="bebe">${R(70, 59, 22, 5, T("anil"))}${R(66, 58, 5, 5, T("piel"))}${R(67, 60, 1, 1, T("negro"))}${R(69, 60, 1, 1, T("negro"))}</g>`;
    const movil = `<g class="movil">${R(80, 24, 1, 10, T("gris"))}${R(72, 34, 18, 1, T("gris"))}${R(72, 35, 1, 3, T("gris"))}${R(89, 35, 1, 3, T("gris"))}${R(70, 38, 4, 4, T("luz"))}${R(87, 38, 4, 4, T("salsa-clara"))}</g>`;
    const lampara = `${R(128, 58, 6, 6, T("crema-suave"))}<g class="foco">${R(129, 55, 4, 4, T("luz"))}${R(130, 56, 2, 2, T("blanco"))}</g>`;
    const cono = `<g class="cono">${R(120, 48, 22, 20, `url(#${pre}-l1)`)}${R(110, 40, 42, 34, `url(#${pre}-l2)`)}${R(96, 30, 64, 44, `url(#${pre}-l3)`)}</g>`;
    const oscuro = `<rect class="oscuro" x="-20" y="-10" width="200" height="110" fill="${T("sombra")}" opacity="0"/>`;
    const svg = `<defs>${muro}${c.defs}${luz1}${luz2}${luz3}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${ventana}${cartilla}${R(-20, 66, 200, 2, T("morado-claro"))}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("suelo"))}${[0, 1, 2, 3, 4, 5].map((k) => R(-20 + k * 36, 74, 1, 20, T("pared"))).join("")}${cuna}${bebe}${movil}${lampara}
        <g class="sujeto">${persona(pre + "-p", pal.papa)}</g></g>
      ${oscuro}${cono}
      <g class="destello" opacity="0">${R(0, 0, 2, 1, T("blanco"))}${R(1, -1, 1, 3, T("blanco"))}</g>
      ${fin ? `<g class="hered" opacity="0">${R(40, 8, 52, 12, T("panel"))}${R(40, 8, 52, 1, T("anil-gris"))}${R(40, 19, 52, 1, T("sombra"))}${txt(66, 16, "HERENCIA", T("comal-claro"), 4, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 80, "FILADELFIA 1999", 70)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 8, 44);
        const cono = el.querySelector(".cono"), foco = el.querySelector(".foco"), oscuro = el.querySelector(".oscuro"), movil = el.querySelector(".movil"), bebe = el.querySelector(".bebe"), dest = el.querySelector(".destello");
        const ests = [...el.querySelectorAll(".est")], hered = el.querySelector(".hered");
        let prender = true, fase = 0, prox = 1600, parpa = 0;
        const fijar = (on) => { cono.setAttribute("opacity", on ? 0.55 : 0); foco.setAttribute("opacity", on ? 1 : 0.25); oscuro.setAttribute("opacity", on ? 0 : 0.35); };
        fijar(true);
        if (REDUCIR) { p.paso(0, 16); if (hered) hered.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          movil.setAttribute("transform", `translate(${Math.round(Math.sin(t / 900) * 2)} 0)`);
          ests.forEach((s, i) => s.setAttribute("opacity", (Math.floor(t / 700 + i * 1.3) % 3 ? 1 : 0.3)));
          if (prender) { parpa -= dt; if (parpa < 0) { parpa = 120; cono.setAttribute("opacity", (Math.random() < 0.1 ? 0.4 : 0.55).toFixed(2)); } }
          prox -= dt;
          if (prox > 0) return;
          if (fase === 0) { p.ir(112); fase = 1; prox = 2600; }
          else if (fase === 1) { // se agacha, ve de cerca el interruptor; brillan los lentes
            p.st.agacha = 1; brillo(); setTimeout(() => (p.st.agacha = 0), 400);
            prender = !prender; fijar(prender); E.sacudir(0.4);
            setTimeout(() => { bebe.animate([{ transform: "translate(0px,0px)" }, { transform: "translate(0px,-2px)" }, { transform: "translate(0px,0px)" }], { duration: 400, easing: "steps(3,end)" }); }, 300);
            fase = prender ? 2 : 3; prox = 1800;
          } else if (fase === 3) { p.reaccion("?"); fase = 1; prox = 1600; }
          else if (fase === 2) { p.reaccion(fin ? "!" : "?"); if (hered) golpe(hered, { escena: E, alto: 10 }); p.ir(8); fase = 4; prox = 4200; }
          else if (fase === 4) { if (hered) hered.style.opacity = 0; fase = 0; prox = 800; }
        });
        function brillo() {
          const x = Math.round(p.st.x) + 8, y = Math.round(p.st.y) + 6;
          dest.setAttribute("transform", `translate(${x} ${y})`); dest.setAttribute("opacity", 1); pop(dest);
          setTimeout(() => dest.setAttribute("opacity", 0), 380);
        }
      },
    };
  }

  // 3 · 1986: las piedras caen por dos rampas; la balanza favorece a la percutánea hasta que una compuerta separa chicas de grandes.
  // "antes": solo los totales, con la corona en la percutánea. "despues": la compuerta separa por tamaño y la corona cambia de lado.
  function piedras(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("vidrio"), T("anil-gris"), 1);
    const rampa = (x, rot) => `${R(x, 10, 26, 3, T("gris"))}${R(x + 11, 13, 4, 22, T("anil-gris"))}${R(x + 11, 13, 1, 22, T("vidrio"))}${txt(x + 13, 8, rot, T("crema"), 2.8, 'text-anchor="middle"')}`;
    const charola = (x, c) => `<g class="cha-${c}">${R(x, 52, 34, 2, T("crema"))}${R(x, 40, 2, 14, T("crema"))}${R(x + 32, 40, 2, 14, T("crema"))}<g class="div" opacity="0">${R(x + 16, 38, 2, 16, T("comal"))}</g></g>`;
    const marcador = (x, c) => `${R(x, 18, 34, 14, T("panel"))}${R(x, 18, 34, 1, T("anil-gris"))}<text class="m-${c}" x="${x + 17}" y="28" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("comal-claro")}">--</text><text class="s-${c}" x="${x + 17}" y="22.6" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.4" fill="${T("crema")}">TOTAL</text>`;
    let rocas = ""; for (let i = 0; i < 16; i++) rocas += `<g class="roca" opacity="0"></g>`;
    const corona = `<g class="corona" opacity="0">${R(0, 2, 9, 3, T("oro"))}${R(0, 0, 1, 2, T("oro"))}${R(4, 0, 1, 2, T("oro"))}${R(8, 0, 1, 2, T("oro"))}${R(4, 3, 1, 1, T("salsa"))}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${R(-20, 60, 200, 14, T("crema-suave"))}${R(-20, 60, 200, 1, T("blanco"))}</g>
      <g class="capa" data-f="0.7">${rampa(24, "ABIERTA")}${rampa(108, "PERCUT.")}${marcador(4, "a")}${marcador(122, "p")}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("piedra"))}${R(-20, 74, 200, 1, T("blanco"))}${charola(20, "a")}${charola(104, "p")}${rocas}
        <g class="sujeto">${persona(pre + "-u", pal.uro)}</g>${corona}</g>
      ${fin ? `<g class="compuerta" opacity="0">${R(56, 40, 48, 10, T("panel"))}${R(56, 40, 48, 1, T("anil-gris"))}${txt(80, 47, "SEPARAR", T("comal-claro"), 4, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 80, "1986 · 700 PACIENTES", 86)}`;
    // Tasas reales; los lanzamientos de la escena son ilustrativos.
    const RT = { a: { ch: 0.93, gr: 0.73, pgr: 0.75 }, p: { ch: 0.87, gr: 0.69, pgr: 0.23 } };
    return {
      svg,
      iniciar(el, E) {
        const u = animarPersona(el, pre + "-u", 72, 44);
        const rocas = [...el.querySelectorAll(".roca")], comp = el.querySelector(".compuerta"), corona = el.querySelector(".corona");
        const mA = el.querySelector(".m-a"), mP = el.querySelector(".m-p"), sA = el.querySelector(".s-a"), sP = el.querySelector(".s-p");
        const divs = [...el.querySelectorAll(".div")];
        let n = 0, fase = "cae", prox = 700, espera = 0; const pila = { a: [], p: [] };
        const ponCorona = (lado) => { corona.setAttribute("transform", `translate(${lado === "a" ? 33 : 117} 9)`); corona.setAttribute("opacity", 1); pop(corona); };
        if (REDUCIR) { u.paso(0, 16); if (fin) { mA.textContent = "93/73"; mP.textContent = "87/69"; mA.setAttribute("font-size", 4.2); mP.setAttribute("font-size", 4.2); sA.textContent = "CH  /  GR"; sP.textContent = "CH  /  GR"; ponCorona("a"); } else { mA.textContent = "78%"; mP.textContent = "83%"; ponCorona("p"); } return; }
        E.loop((t, dt) => {
          u.paso(t, dt);
          prox -= dt; if (prox > 0) return;
          if (fase === "cae") {
            if (n < rocas.length) { soltar(n); n++; prox = 520; u.ir(n % 2 ? 50 : 94); }
            else { fase = "total"; prox = 900; }
          } else if (fase === "total") {
            mA.textContent = "78%"; mP.textContent = "83%"; pop(mP); ponCorona("p"); u.reaccion("!"); fase = fin ? "separa" : "espera"; espera = 4200; prox = 2600;
          } else if (fase === "separa") {
            golpe(comp, { escena: E, alto: 10 }).then(() => {
              divs.forEach((d) => d.setAttribute("opacity", 1));
              ["a", "p"].forEach((l) => pila[l].forEach((r, k) => { const izq = r.tam === "ch"; const x0 = (l === "a" ? 22 : 106) + (izq ? 1 : 18) + (r.slot % 3) * 5, y0 = 46 - Math.floor(r.slot / 3) * 4; r.g.animate([{ transform: `translate(${r.x}px,${r.y}px)` }, { transform: `translate(${x0}px,${y0 - 8}px)` }, { transform: `translate(${x0}px,${y0}px)` }], { duration: 420, delay: k * 40, easing: "steps(6,end)", fill: "forwards" }); }));
              sA.textContent = "CH  /  GR"; sP.textContent = "CH  /  GR"; mA.textContent = "93/73"; mP.textContent = "87/69"; mA.setAttribute("font-size", 4.2); mP.setAttribute("font-size", 4.2);
              setTimeout(() => { ponCorona("a"); E.sacudir(1); u.reaccion("?"); }, 700);
            });
            fase = "espera"; espera = 5200; prox = 0;
          } else if (fase === "espera") {
            espera -= 520; if (espera > 0) { prox = 500; return; }
            if (comp) { comp.style.opacity = 0; comp.getAnimations().forEach((a) => a.cancel()); } corona.setAttribute("opacity", 0); divs.forEach((d) => d.setAttribute("opacity", 0));
            rocas.forEach((r) => { r.getAnimations().forEach((a) => a.cancel()); r.setAttribute("opacity", 0); });
            pila.a = []; pila.p = []; n = 0; mA.textContent = "--"; mP.textContent = "--"; sA.textContent = "TOTAL"; sP.textContent = "TOTAL"; mA.setAttribute("font-size", 5); mP.setAttribute("font-size", 5);
            fase = "cae"; prox = 800;
          }
        });
        function soltar(i) {
          const lado = i % 2 ? "p" : "a", rt = RT[lado], tam = Math.random() < rt.pgr ? "gr" : "ch";
          const ok = Math.random() < rt[tam], g = rocas[i], s = tam === "gr" ? 4 : 2;
          g.innerHTML = R(0, 0, s, s, tam === "gr" ? T("cafe") : T("piedra-oscura")) + R(0, 0, s, 1, T("arena")) + R(s - 1, -3, 3, 3, ok ? T("vidrio") : T("salsa"), 'class="ok" opacity="0"');
          const slot = pila[lado].length;
          const x = (lado === "a" ? 36 : 120), xf = (lado === "a" ? 22 : 106) + 2 + (slot % 6) * 5, yf = 50 - s - Math.floor(slot / 6) * 4;
          pila[lado].push({ g, tam, slot, x: xf, y: yf });
          g.setAttribute("opacity", 1);
          g.animate([{ transform: `translate(${x}px,8px)` }, { transform: `translate(${x}px,34px)` }, { transform: `translate(${xf}px,${yf - 6}px)` }, { transform: `translate(${xf}px,${yf}px)` }, { transform: `translate(${xf}px,${yf - 1}px)` }, { transform: `translate(${xf}px,${yf}px)` }], { duration: 640, easing: "steps(10,end)", fill: "forwards" })
            .finished.then(() => { g.setAttribute("transform", `translate(${xf} ${yf})`); const m = g.querySelector(".ok"); m.setAttribute("opacity", 1); pop(m); });
        }
      },
    };
  }

  const FABRICAS = { caret: (m) => laboratorio("s1" + m[0], m), cuarto: (m) => cuarto("s2" + m[0], m), piedras: (m) => piedras("s3" + m[0], m) };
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
