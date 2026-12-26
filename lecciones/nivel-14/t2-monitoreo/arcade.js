// Capa arcade de «Nivel 14 · Monitoreo». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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


  // ---------- escenas de Monitoreo ----------
  const pal = {
    met: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    compra: { saco: "var(--teal)", sacoLuz: T("vidrio"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    seg: { saco: T("rosa-oscuro"), sacoLuz: T("rosa"), sacoSom: T("morado-claro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    med: { saco: "var(--teal)", sacoLuz: T("vidrio"), sacoSom: T("tinta"), pant: "var(--teal)", pantSom: T("tinta"), pelo: T("oro") },
  };
  const reiniciar = (els) => els.forEach((e) => { if (!e) return; e.getAnimations && e.getAnimations().forEach((a) => a.cancel()); e.style.opacity = ""; e.setAttribute("opacity", 0); });
  const avion = (x, y, cls) => `<g class="${cls}" data-x="${x}" data-y="${y}">${R(0, 2, 12, 2, T("crema"))}${R(4, 0, 3, 6, T("crema-suave"))}${R(10, 1, 2, 2, T("crema-suave"))}</g>`;

  // 1 · Cielo con aviones que mandan datos a una antena. "antes": muchos aviones y una línea de error plana.
  // "despues": los aviones desaparecen casi todos, aparecen satélite y globo, y la línea de error sigue plana.
  function aviones(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 60);
    const AV = [[10, 10], [40, 22], [70, 8], [100, 18], [130, 12], [20, 34], [90, 32], [140, 28]];
    const avs = AV.map(([x, y]) => avion(x, y, "av")).join("");
    const extra = fin ? `<g class="sat" opacity="0">${R(70, 2, 6, 4, T("oro"))}${R(64, 3, 5, 2, T("vidrio"))}${R(77, 3, 5, 2, T("vidrio"))}</g><g class="glo" opacity="0">${R(120, 36, 6, 6, T("crema"))}${R(122, 42, 1, 8, T("gris"))}</g>` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}</g>
      <g class="capa" data-f="0.8">${avs}${extra}</g>
      <g class="capa" data-f="1">${R(-20, 62, 200, 28, T("suelo"))}${R(8, 48, 3, 14, T("gris"))}${R(5, 46, 9, 3, T("gris"))}
        ${R(96, 50, 54, 22, T("tinta"))}${txt(123, 56, "ERROR", T("crema-suave"), 2.4, 'text-anchor="middle"')}<path class="err" d="M100 64 L146 64" stroke="var(--lime)" stroke-width="1" fill="none"/>
        <text class="cnt" x="60" y="58" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("crema")}">600K/DIA</text>
        <g class="sujeto">${persona(pre + "-p", pal.met)}</g></g>
      ${etiqueta(4, 80, "MARZO 2020", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 70, 36);
        const avs = [...el.querySelectorAll(".av")], sat = el.querySelector(".sat"), glo = el.querySelector(".glo"), cnt = el.querySelector(".cnt");
        let t0 = 2200, fase = "vuela", k = 0, off = 0;
        if (REDUCIR) { p.paso(0, 16); avs.forEach((a) => a.setAttribute("transform", `translate(${a.dataset.x} ${a.dataset.y})`)); if (fin) { avs.slice(2).forEach((a) => a.setAttribute("opacity", 0)); sat.setAttribute("opacity", 1); glo.setAttribute("opacity", 1); cnt.textContent = "150K/DIA"; } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt; off = (off + dt * 0.01) % 180;
          avs.forEach((a) => a.setAttribute("transform", `translate(${Math.round(((+a.dataset.x + off) % 180) - 10)} ${a.dataset.y})`));
          if (fase === "vuela" && t0 < 0) { if (!fin) { p.reaccion("?"); fase = "fin"; t0 = 2600; } else fase = "cae"; }
          else if (fase === "cae" && t0 < 0) { if (k < 6) { avs[2 + k].setAttribute("opacity", 0); cnt.textContent = Math.round(600 - k * 75) + "K/DIA"; k++; t0 = 350; } else { cnt.textContent = "150K/DIA"; p.reaccion("!"); fase = "llega"; t0 = 800; } }
          else if (fase === "llega" && t0 < 0) { golpe(sat, { escena: E, alto: 4 }); golpe(glo, { escena: E, alto: 4 }); fase = "fin"; t0 = 3200; }
          else if (fase === "fin" && t0 < 0) { avs.forEach((a) => a.setAttribute("opacity", 1)); reiniciar([sat, glo]); cnt.textContent = "600K/DIA"; k = 0; fase = "vuela"; t0 = 2200; }
        });
      },
    };
  }

  // 2 · Pasillo de súper. "antes": estantes llenos y la compradora marca «encontrado». "despues": los estantes se vacían, marca «no» y una gráfica baja y sube.
  function superm(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel-sombra"), T("arena"), 2);
    let prod = ""; for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) prod += R(8 + i * 12, 16 + r * 16, 8, 10, T(["salsa", "vidrio", "comal", "rosa"][(i + r) % 4]), `class="pr"`);
    const graf = fin ? `<g class="gr" opacity="0">${R(104, 2, 52, 12, T("panel"))}<text class="gt" x="130" y="10" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="var(--lime)">93%</text></g>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="1">${[0, 1, 2].map((r) => R(4, 26 + r * 16, 152, 2, T("madera"))).join("")}${prod}${R(-20, 70, 200, 20, T("piedra"))}
        <g class="marca" opacity="0">${R(66, 2, 30, 10, T("panel"))}<text class="mt" x="81" y="9" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="var(--lime)">OK</text></g>${graf}
        <g class="sujeto">${persona(pre + "-p", pal.compra)}</g></g>
      ${etiqueta(4, 80, "MARZO 2020", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 20, 44);
        const pr = [...el.querySelectorAll(".pr")], marca = el.querySelector(".marca"), mt = el.querySelector(".mt"), gr = el.querySelector(".gr"), gt = el.querySelector(".gt");
        let t0 = 600, fase = "camina", k = 0;
        if (REDUCIR) { p.paso(0, 16); if (fin) { pr.forEach((x, i) => i % 3 && x.setAttribute("opacity", 0)); gr.setAttribute("opacity", 1); gt.textContent = "61%"; } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "camina" && t0 < 0) { p.ir(120); fase = "marca"; t0 = 1400; }
          else if (fase === "marca" && t0 < 0) { mt.textContent = "OK"; mt.setAttribute("fill", "var(--lime)"); golpe(marca, { escena: E, alto: 3 }); fase = fin ? "vacia" : "fin"; t0 = fin ? 700 : 2600; }
          else if (fase === "vacia" && t0 < 0) { if (k < pr.length) { for (let j = 0; j < 4 && k < pr.length; j++, k++) if (k % 3) pr[k].setAttribute("opacity", 0); t0 = 90; } else { mt.textContent = "NO"; mt.setAttribute("fill", T("salsa")); pop(marca); p.reaccion("!"); golpe(gr, { escena: E, alto: 4 }); fase = "baja"; k = 93; t0 = 0; } }
          else if (fase === "baja" && t0 < 0) { k -= 4; if (k <= 61) { k = 61; fase = "sube"; t0 = 900; } else t0 = 90; gt.textContent = k + "%"; }
          else if (fase === "sube" && t0 < 0) { k += 3; gt.textContent = Math.min(85, k) + "%"; t0 = 120; if (k >= 85) { fase = "fin"; t0 = 2800; } }
          else if (fase === "fin" && t0 < 0) { pr.forEach((x) => x.setAttribute("opacity", 1)); reiniciar([marca, gr]); k = 0; p.st.x = 20; p.ir(20); fase = "camina"; t0 = 600; }
        });
      },
    };
  }

  // 3 · Dos salas de seguridad. "antes": llega una alerta y viaja de Bangalore a Minneapolis. "despues": la alerta queda sin atender,
  // vuelve a sonar y un hilo de datos sale del edificio; el contador llega a 40M.
  function soc(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("noche"), T("cielo-bajo"), -10, 40);
    const sala = (x, t) => `${R(x, 30, 56, 34, T("tinta"))}${R(x + 4, 36, 18, 12, T("panel"))}${R(x + 26, 36, 18, 12, T("panel"))}${txt(x + 28, 28, t, T("crema"), 2.6, 'text-anchor="middle"')}`;
    const al = `<g class="alp" transform="translate(12 38)"><g class="al" opacity="0">${R(0, 0, 16, 8, T("salsa"))}${txt(8, 5.5, "!", T("crema"), 4, 'text-anchor="middle"')}</g></g>`;
    const fuga = fin ? `<g class="fuga" opacity="0">${[0, 1, 2, 3, 4].map((i) => R(150 - i * 6, 20 + (i % 2) * 2, 4, 3, T("oro"))).join("")}</g><g class="cnt" opacity="0">${R(52, 4, 56, 11, T("panel"))}<text class="ct" x="80" y="11.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">0 TARJETAS</text></g>` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}</g>
      <g class="capa" data-f="1">${R(-20, 64, 200, 26, T("suelo"))}${sala(4, "BANGALORE")}${sala(100, "MINNEAPOLIS")}${al}${fuga}
        <g class="sujeto">${persona(pre + "-p", pal.seg)}</g></g>
      ${etiqueta(4, 80, "30 NOV 2013", 48)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 124, 36); p.st.dir = -1;
        const al = el.querySelector(".al"), alp = el.querySelector(".alp"), fuga = el.querySelector(".fuga"), cnt = el.querySelector(".cnt"), ct = el.querySelector(".ct");
        let t0 = 800, fase = "suena", ax = 12, n = 0;
        if (REDUCIR) { p.paso(0, 16); al.setAttribute("opacity", 1); alp.setAttribute("transform", "translate(110 38)"); if (fin) { fuga.setAttribute("opacity", 1); cnt.setAttribute("opacity", 1); ct.textContent = "40M TARJETAS"; } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "suena" && t0 < 0) { alp.setAttribute("transform", "translate(12 38)"); golpe(al, { escena: E, alto: 4 }); fase = "viaja"; ax = 12; t0 = 600; }
          else if (fase === "viaja" && t0 < 0) { ax = Math.min(110, ax + dt * 0.05); alp.setAttribute("transform", `translate(${Math.round(ax)} 38)`); if (ax >= 110) { fase = fin ? "nada" : "fin"; t0 = fin ? 800 : 2800; if (!fin) p.reaccion("?"); } }
          else if (fase === "nada" && t0 < 0) { al.setAttribute("opacity", Math.floor(t / 200) % 2 ? 1 : 0.3); if (t0 < -1400) { fuga.setAttribute("opacity", 1); golpe(cnt, { escena: E, alto: 4 }); fase = "cuenta"; t0 = 0; } }
          else if (fase === "cuenta" && t0 < 0) { n += 4; ct.textContent = n + "M TARJETAS"; fuga.setAttribute("transform", `translate(${(n % 12)} 0)`); t0 = 140; if (n >= 40) { E.sacudir(1); fase = "fin"; t0 = 3000; } }
          else if (fase === "fin" && t0 < 0) { reiniciar([al, fuga, cnt]); if (ct) ct.textContent = "0 TARJETAS"; n = 0; fase = "suena"; t0 = 800; }
        });
      },
    };
  }

  // 4 · Quirófano con monitor de riesgo. "antes": el monitor marca 8 % y una barra esperada. "despues": año tras año sube la barra esperada
  // y baja la observada, hasta 7.6 contra 2.8.
  function quirofano(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("vidrio"), T("crema-suave"), 2);
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(60, 0, 40, 6, T("luz"))}</g>
      <g class="capa" data-f="1">${R(-20, 66, 200, 24, T("piedra"))}${R(30, 52, 70, 8, T("crema"))}${R(32, 60, 4, 8, T("gris"))}${R(94, 60, 4, 8, T("gris"))}${R(34, 48, 14, 5, T("piel"))}
        ${R(110, 14, 44, 40, T("negro"))}${R(112, 16, 40, 36, T("panel"))}
        <text class="an" x="132" y="23" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("crema")}">2001</text>
        <rect class="be" x="118" y="48" width="10" height="0" fill="${T("comal")}"/><rect class="bo" x="136" y="48" width="10" height="0" fill="${T("crema")}"/>
        ${txt(123, 51.5, "E", T("negro"), 2.2, 'text-anchor="middle"')}${txt(141, 51.5, "O", T("negro"), 2.2, 'text-anchor="middle"')}
        <g class="sujeto">${persona(pre + "-p", pal.med)}</g></g>
      ${etiqueta(4, 80, fin ? "2001 A 2011" : "EUROSCORE", 48)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 70, 36);
        const be = el.querySelector(".be"), bo = el.querySelector(".bo"), an = el.querySelector(".an");
        const Y = fin ? [[2001, 5.6, 4.1], [2003, 5.9, 3.5], [2011, 7.6, 2.8]] : [[2001, 5.6, null]];
        const pon = (b, v) => { const h = v == null ? 0 : Math.round(v * 3.6); b.setAttribute("height", h); b.setAttribute("y", 48 - h); };
        let t0 = 800, k = 0;
        if (REDUCIR) { const u = Y[Y.length - 1]; an.textContent = u[0]; pon(be, u[1]); pon(bo, u[2]); p.paso(0, 16); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (t0 < 0) {
            if (k < Y.length) { const [a, e, o] = Y[k]; an.textContent = fin ? a : "RIESGO ?"; pon(be, e); pon(bo, o); pop(be); if (o != null) pop(bo); k++; t0 = 1300; if (k === Y.length && fin) { p.reaccion("!"); E.sacudir(0.6); } }
            else { if (!fin) p.reaccion("?"); k = 0; pon(be, 0); pon(bo, null); t0 = 2600; }
          }
        });
      },
    };
  }

  const FABRICAS = { aviones: (m) => aviones("m1" + m[0], m), super: (m) => superm("m2" + m[0], m), soc: (m) => soc("m3" + m[0], m), quirofano: (m) => quirofano("m4" + m[0], m) };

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
