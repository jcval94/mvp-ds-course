// Capa arcade de «Comparación visual» (ajuste de estilo v2).
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Núcleo común: escenas pixel con capas y parallax, personajes con reposo, golpes con coreografía,
// cifras en marcos de HUD con odómetro, transición de mosaico tramado y sello. Cada escena de abajo
// tiene su propio guion (fases, entradas, salidas y letreros que cambian con lo que pasa en el caso).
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
    const st = { x, y, meta: x, dist: 0, dir: 1, frena: 0, parpadeo: rnd(3000, 5000), reac: 0 };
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
        tronco.setAttribute("transform", `translate(0 ${f[4]})`);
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
    const txt = String(valor), prev = el.dataset.v;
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
  // ---------- utilidades de escena (estructura, no coreografía) ----------
  const PAL2 = {
    anil: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    comal: { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    traje: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("tinta"), pantSom: T("sombra"), pelo: T("cafe-oscuro") },
    salsa: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    bata: { saco: T("papel"), sacoLuz: T("blanco"), sacoSom: T("papel-sombra"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("crema-suave") },
    sombrero: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("tinta"), pantSom: T("sombra"), pelo: T("crema-suave"), sombrero: T("tinta"), sombreroLuz: T("gris") },
    granjero: { saco: T("madera"), sacoLuz: T("madera-clara"), sacoSom: T("cafe"), pant: T("cafe-oscuro"), pantSom: T("sombra"), pelo: T("negro"), sombrero: T("cafe-oscuro"), sombreroLuz: T("madera-clara") },
    rosa: { saco: T("rosa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    guarda: { saco: T("madera-clara"), sacoLuz: T("arena"), sacoSom: T("madera"), pant: T("cafe-oscuro"), pantSom: T("sombra"), pelo: T("cafe"), sombrero: T("cafe"), sombreroLuz: T("madera-clara") },
    rubia: { saco: T("morado-claro"), sacoLuz: T("rosa"), sacoSom: T("morado"), pant: T("traje"), pantSom: T("tinta"), pelo: T("ventana") },
  };
  const caja = (x, y, w, h, f, luz, som) => R(x, y, w, h, f) + (luz ? R(x, y, w, 1, luz) + R(x, y, 1, h, luz) : "") + (som ? R(x, y + h - 1, w, 1, som) + R(x + w - 1, y, 1, h, som) : "");
  function edificio(x, y, w, h, col, vent = T("ventana")) {
    let s = R(x, y, w, h, col) + R(x, y, 1, h, T("pared"));
    for (let yy = y + 3; yy < y + h - 3; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4)
      s += R(xx, yy, 2, 2, (xx * 7 + yy * 3) % 5 ? vent : T("ventana-noche"), 'class="vent"');
    return s;
  }
  function monitor(x, y, w, h, dentro = "") {
    return caja(x, y, w, h, T("tinta"), T("gris"), T("sombra")) + R(x + 1, y + 1, w - 2, h - 2, T("noche")) + dentro + R(x + w / 2 - 1, y + h, 2, 2, T("gris")) + R(x + w / 2 - 3, y + h + 2, 6, 1, T("gris"));
  }
  const nube2 = (x, y, i) => `<g class="nube" data-x="${x}" data-y="${y}" data-i="${i}" transform="translate(${x} ${y})">${R(0, 0, 18, 4, T("crema"))}${R(4, -3, 10, 3, T("crema"))}${R(0, 3, 18, 1, T("crema-suave"))}</g>`;
  const cerros = (y, col, picos) => picos.map(([x, w, h]) => R(x, y - h, w, h, col) + R(x + 2, y - h - 2, w - 4, 2, col) + R(x + 5, y - h - 4, Math.max(2, w - 10), 2, col)).join("");
  const pon = (el, x, y, ex = "") => el.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})${ex}`);
  const rotulo = (el, s) => { if (el.textContent !== s) { el.textContent = s; return true; } return false; };
  // Capas con parallax: fondo, medio, frente y primer plano, más el rótulo de lugar y fecha.
  function capas(c) {
    return `<defs>${c.defs || ""}</defs>
      <g class="capa" data-f="0.3">${c.fondo || ""}</g>
      <g class="capa" data-f="0.6">${c.medio || ""}</g>
      <g class="capa" data-f="1">${c.frente || ""}</g>
      <g class="capa" data-f="1.35">${c.primer || ""}</g>
      ${c.etiqueta ? etiqueta(4, 4, c.etiqueta, Math.ceil(c.etiqueta.length * 3.8 + 10)) : ""}`;
  }
  // Reloj de guion: cada escena escribe sus propios pasos [duración, acción] y el reloj los recorre en ciclo.
  function guion(pasos) {
    let i = 0, t = 0;
    return (dt) => { t += dt; while (t >= pasos[i][0]) { t -= pasos[i][0]; const f = pasos[i][1]; i = (i + 1) % pasos.length; f(); } };
  }
  const nubesAndan = (el) => { const ns = [...el.querySelectorAll(".nube")]; return (t) => ns.forEach((n) => { const x = ((+n.dataset.x + t * 0.002 * (1 + +n.dataset.i * 0.35)) % 200) - 20; n.setAttribute("transform", `translate(${Math.round(x)} ${n.dataset.y})`); }); };

  // =================== Escenas del Tema 3 · Comparación visual ===================

  // 1 · Londres, 1786: sin serie de años, la pluma de Playfair traza una barra por lugar, todas desde la misma base.
  function escPlayfair(pre, modo) {
    const fin = modo === "despues";
    const DATOS = [["IRLANDA", 501], ["ANTILLAS", 311], ["AMERICA", 233], ["RUSIA", 215], ["FLANDES", 102], ["DINAMARCA", 63]]; // miles de libras, comercio total
    const barras = DATOS.map(([n, v], i) => `<g class="fb" data-i="${i}">${txt(60, 24 + i * 7, n, T("tinta"), 2.2, 'text-anchor="end"')}<rect class="fr" x="62" y="${21 + i * 7 + (fin ? 0 : 2)}" width="0" height="${fin ? 4 : 1}" fill="${fin ? (i === 0 ? T("salsa") : T("anil-gris")) : T("tinta")}"/></g>`).join("");
    const llama = `<g class="llama">${R(18, 40, 3, 5, T("comal"))}${R(19, 41, 1, 3, T("luz"))}</g>`;
    const svg = capas({
      defs: pat(`${pre}-mu`, T("morado"), T("pared"), 4),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + R(128, 8, 24, 30, T("ventana-noche")) + R(139, 8, 1, 30, T("madera")) + R(128, 22, 24, 1, T("madera")),
      medio: caja(30, 12, 94, 50, T("papel"), T("blanco"), T("papel-sombra")) + txt(77, 18, "ESCOCIA 1780-81", T("tinta"), 2.6, 'text-anchor="middle"') + R(62, 20, 1, 42, T("tinta")) + barras,
      frente: R(-20, 62, 200, 40, T("madera")) + R(-20, 62, 200, 1, T("madera-clara")) + R(16, 45, 7, 17, T("crema")) + R(14, 60, 11, 2, T("oro")) + llama + `<g class="pluma">${R(0, -10, 1, 10, T("blanco"))}${R(-1, -12, 3, 3, T("crema"))}${R(0, 0, 1, 1, T("negro"))}</g>` + `<g class="tk">${caja(126, 64, 30, 10, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="141" y="71" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">${fin ? "BARRA 0" : "CIFRA 0"}</text></g>`,
      etiqueta: "LONDRES 1786",
    });
    return {
      svg,
      iniciar(el, E) {
        const frs = [...el.querySelectorAll(".fr")], pluma = el.querySelector(".pluma"), llama = el.querySelector(".llama"), tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt");
        const L = fin ? (v) => (v / 501) * 56 : (v) => 8 + (v % 3) * 2; // antes: solo anota cifras, sin largo proporcional
        if (REDUCIR) { frs.forEach((r, i) => r.setAttribute("width", L(DATOS[i][1]))); rotulo(tkt, fin ? "BARRA 6" : "CIFRA 6"); pon(pluma, 118, 22); return; }
        let i = 0, w = 0, pausa = 0;
        E.loop((t, dt) => {
          llama.setAttribute("transform", `translate(0 ${Math.random() < 0.08 ? 1 : 0})`);
          if (pausa > 0) { pausa -= dt; if (pausa <= 0) { i = 0; w = 0; frs.forEach((r) => r.setAttribute("width", 0)); rotulo(tkt, fin ? "BARRA 0" : "CIFRA 0"); } pon(pluma, 62 + L(DATOS[5][1]), 52 + Math.sin(t / 300)); return; }
          const meta = L(DATOS[i][1]); w = Math.min(meta, w + dt * 0.03);
          frs[i].setAttribute("width", w.toFixed(1)); pon(pluma, 62 + w, 25 + i * 7 + (Math.floor(t / 90) % 2));
          if (w >= meta) { rotulo(tkt, `${fin ? "BARRA" : "CIFRA"} ${i + 1}`); pop(tk); i++; w = 0; if (fin && i === 1) E.sacudir(0.5); if (i === DATOS.length) { if (fin) golpe(frs[0].parentNode, { escena: E, alto: 4 }); pausa = 3800; } }
        });
      },
    };
  }

  // 2 · Annapolis, 1879: el espejo gira, el haz va y vuelve, y cada vuelta anota una medición real; todas caen arriba de la línea de hoy.
  function escAnnapolis(pre, modo) {
    const fin = modo === "despues";
    const k = cielo(pre, T("noche"), T("morado"), -10, 48);
    let estrellas = ""; for (let i = 0; i < 12; i++) estrellas += R(((i * 37 + 11) % 175) - 8, 2 + ((i * 23) % 34), 1, 1, T("crema"), 'class="est"');
    let puntos = ""; for (let i = 0; i < 20; i++) puntos += `<rect class="mp" data-i="${i}" x="${100 + i * 2.6}" y="0" width="2" height="2" fill="${T("comal-claro")}" opacity="0"/>`;
    const svg = capas({
      defs: k.defs,
      fondo: R(-20, -10, 200, 110, T("noche")) + k.rects + estrellas + R(-20, 46, 200, 8, T("anil-gris")) + `<g class="lejos">${R(148, 36, 4, 10, T("gris"))}${R(147, 34, 6, 3, T("vidrio"))}</g>`,
      medio: R(-20, 54, 200, 20, T("tinta")) + [0, 1, 2, 3, 4, 5].map((i) => R(-10 + i * 30, 60, 14, 1, T("anil"), 'opacity=".6"')).join("") + caja(96, 8, 58, 30, T("panel"), T("anil-gris"), T("sombra")) + (fin ? R(99, 30, 52, 1, T("salsa-clara")) : "") + txt(125, 14, "KM/S - 299,000", T("crema-suave"), 2.2, 'text-anchor="middle"') + puntos,
      frente: R(-20, 74, 200, 30, T("piedra-oscura")) + R(-20, 74, 200, 1, T("piedra")) + R(22, 56, 12, 18, T("madera")) + `<g class="espejo">${R(-3, -4, 6, 8, T("vidrio"))}${R(-3, -4, 1, 8, T("blanco"))}</g>` + `<line class="haz" x1="28" y1="50" x2="28" y2="50" stroke="${T("luz")}" stroke-width="1"/>` + `<g class="sujeto">${persona(pre + "-m", PAL2.traje)}</g>` + `<g class="tk">${caja(38, 62, 44, 10, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="60" y="69" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("comal-claro")}">MEDICION 0</text></g>`,
      etiqueta: "ANNAPOLIS 1879",
    });
    const MED = [850, 740, 900, 1070, 930, 850, 950, 980, 980, 880, 1000, 980, 930, 650, 760, 810, 1000, 1000, 960, 960]; // primer grupo de 20, conjunto morley
    return {
      svg,
      iniciar(el, E) {
        const m = animarPersona(el, pre + "-m", 6, 46), esp = el.querySelector(".espejo"), haz = el.querySelector(".haz"), mps = [...el.querySelectorAll(".mp")], tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt");
        const Y = (v) => 30 - ((v - 734.5) / 400) * 20; // la línea roja es 734.5, el valor de comparación
        mps.forEach((p, i) => p.setAttribute("y", Y(MED[i]).toFixed(1)));
        pon(esp, 28, 50);
        if (REDUCIR) { m.paso(0, 16); mps.forEach((p) => p.setAttribute("opacity", 1)); rotulo(tkt, fin ? "299,944 +-51" : "MEDICION 20"); return; }
        let n = 0, viaje = -1, pausa = 0;
        E.loop((t, dt) => {
          m.paso(t, dt);
          esp.setAttribute("transform", `translate(28 50) scale(${Math.cos(t / 60) > 0 ? 1 : -1} 1)`);
          if (pausa > 0) { pausa -= dt; if (pausa <= 0) { n = 0; mps.forEach((p) => p.setAttribute("opacity", 0)); rotulo(tkt, "MEDICION 0"); } return; }
          if (viaje < 0) viaje = 0;
          viaje += dt / 700; const k = viaje < 1 ? viaje : 2 - viaje, x = 28 + (150 - 28) * Math.max(0, k), y = 50 - (50 - 36) * Math.max(0, k);
          haz.setAttribute("x2", x.toFixed(1)); haz.setAttribute("y2", y.toFixed(1)); haz.setAttribute("x1", (28 + (x - 28) * (viaje < 1 ? 0 : 1 - (viaje - 1))).toFixed(1));
          if (viaje >= 2) { viaje = 0; haz.setAttribute("x1", 28); mps[n].setAttribute("opacity", 1); pop(mps[n]); rotulo(tkt, `${MED[n]}`); n++; if (n % 5 === 0) m.reaccion("?");
            if (n === 20) { if (fin) { rotulo(tkt, "299,944 +-51"); golpe(tk, { escena: E, alto: 8 }); E.destello(0.25); } else m.reaccion("?"); pausa = 3600; } }
        });
      },
    };
  }

  // 3 · Autodesk Research, 2017: en la pantalla los puntos cambian de forma y la caja no se mueve ni un pixel.
  function escMismaCaja(pre, modo) {
    const fin = modo === "despues";
    let pts = ""; for (let i = 0; i < 24; i++) pts += `<rect class="pt" data-i="${i}" x="0" y="0" width="2" height="2" fill="${T("comal-claro")}"/>`;
    const svg = capas({
      defs: pat(`${pre}-mu`, T("tinta"), T("panel"), 2),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + edificio(4, 4, 18, 40, T("panel"), T("ventana-noche")) + edificio(138, 0, 20, 44, T("panel"), T("ventana-noche")),
      medio: caja(30, 6, 100, 54, T("noche"), T("gris"), T("sombra")) + R(42, 52, 76, 1, T("anil-gris")) + `<g class="caja">${R(58, 25, 10, 15, T("vidrio"), 'opacity=".35"')}${R(58, 25, 10, 1, T("vidrio"))}${R(58, 40, 10, 1, T("vidrio"))}${R(58, 33, 10, 1, T("comal"))}${R(62, 14, 1, 11, T("vidrio"))}${R(62, 41, 1, 9, T("vidrio"))}${R(60, 14, 5, 1, T("vidrio"))}${R(60, 50, 5, 1, T("vidrio"))}</g>` + pts + `<g class="tk">${caja(82, 10, 44, 10, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="104" y="17" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">${fin ? "MISMA CAJA" : "CAJA ?"}</text></g>`,
      frente: R(-20, 74, 200, 30, T("suelo")) + R(-20, 74, 200, 1, T("pared")) + `<g class="sujeto">${persona(pre + "-j", PAL2.anil)}</g><g class="sujeto">${persona(pre + "-g", PAL2.traje)}</g>`,
      etiqueta: "TORONTO 2017",
    });
    // Tres formas con el mismo mínimo, cuartiles y máximo (14, 24, 31, 39, 50): campana, dos montañas, sesgada.
    const FORMAS = [
      [14, 19, 21, 22, 23, 24, 24, 26, 28, 29, 30, 31, 31, 32, 33, 35, 37, 39, 39, 40, 42, 44, 47, 50],
      [14, 20, 22, 23, 24, 24, 24, 24, 25, 25, 26, 31, 31, 36, 37, 38, 38, 39, 39, 39, 39, 40, 44, 50],
      [14, 22, 23, 23, 24, 24, 24, 25, 26, 27, 29, 31, 31, 33, 35, 37, 38, 39, 39, 41, 43, 45, 48, 50],
    ];
    const NOMBRE = ["CAMPANA", "DOS MONTANAS", "SESGADA"];
    return {
      svg,
      iniciar(el, E) {
        const j = animarPersona(el, pre + "-j", 20, 46), gg = animarPersona(el, pre + "-g", 136, 46), pts = [...el.querySelectorAll(".pt")], tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt");
        const pos = FORMAS[0].map((v, i) => ({ x: 80 + ((i * 7) % 5) * 3, y: v }));
        const coloca = () => pts.forEach((p, i) => pon(p, pos[i].x, 64 - pos[i].y));
        coloca();
        if (REDUCIR) { j.paso(0, 16); gg.paso(0, 16); return; }
        let forma = 0, morf = null;
        const g = guion(fin ? [
          [2400, () => { j.ir(40); }],
          [2600, () => { forma = (forma + 1) % 3; morf = { de: pos.map((p) => p.y), t: 0 }; rotulo(tkt, NOMBRE[forma]); pop(tk); }],
          [1600, async () => { rotulo(tkt, "MISMA CAJA"); await golpe(tk, { escena: E, alto: 8 }); j.reaccion("!"); }],
          [2400, () => { gg.ir(116); setTimeout(() => gg.reaccion("?"), 1800); }],
          [1400, () => { j.ir(20); gg.ir(136); }],
        ] : [
          [2400, () => { j.ir(40); }],
          [2000, () => { pop(tk); j.reaccion("?"); }],
          [2400, () => { gg.ir(116); setTimeout(() => gg.reaccion("?"), 1600); }],
          [1400, () => { j.ir(20); gg.ir(136); }],
        ]);
        E.loop((t, dt) => {
          j.paso(t, dt); gg.paso(t, dt); g(dt);
          if (morf) { morf.t = Math.min(1, morf.t + dt / 900); const k = 1 - Math.pow(1 - morf.t, 3); pos.forEach((p, i) => (p.y = morf.de[i] + (FORMAS[forma][i] - morf.de[i]) * k)); if (morf.t === 1) morf = null; }
          pos.forEach((p, i) => (p.x = 80 + ((i * 7) % 5) * 3 + Math.round(Math.sin(t / 700 + i) * 0.6)));
          coloca();
        });
      },
    };
  }

  // 4 · Gran Bretaña, 2019: cada tren llega con su retraso; con la regla vieja casi todos son «puntuales», con la nueva no.
  function escTren(pre, modo) {
    const fin = modo === "despues";
    const k = cielo(pre, T("anil-gris"), T("vidrio"), -10, 40);
    const tren = `<g class="tren">${R(0, 0, 70, 16, T("anil"))}${R(0, 0, 70, 2, T("vidrio"))}${[0, 1, 2, 3, 4].map((i) => R(6 + i * 13, 4, 8, 6, T("ventana"))).join("")}${R(0, 13, 70, 3, T("tinta"))}${R(68, 6, 2, 4, T("luz"))}</g>`;
    const svg = capas({
      defs: k.defs,
      fondo: R(-20, -10, 200, 110, T("anil-gris")) + k.rects + edificio(0, 14, 24, 30, T("ladrillo")) + edificio(130, 10, 30, 34, T("ladrillo")),
      medio: R(-20, 44, 200, 6, T("gris")) + R(30, 4, 2, 40, T("gris")) + caja(82, 6, 76, 22, T("tinta"), T("gris"), T("sombra")) + `<text class="ret" x="120" y="13" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("crema")}">RETRASO 0:40</text><text class="vie" x="120" y="19.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("comal-claro")}">REGLA 5 MIN: SI</text><text class="nue" x="120" y="25" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("comal-claro")}">${fin ? "REGLA 1 MIN: SI" : "REGLA 1 MIN: ?"}</text>` + `<g class="reloj">${R(64, 14, 12, 12, T("crema"))}${R(69, 16, 1, 4, T("tinta"))}<rect class="aguja" x="69" y="19" width="4" height="1" fill="${T("salsa")}"/></g>`,
      frente: R(-20, 50, 200, 4, T("piedra")) + R(-20, 54, 200, 20, T("tinta")) + R(-20, 58, 200, 1, T("gris")) + tren + R(-20, 72, 200, 2, T("gris")) + R(-20, 74, 200, 30, T("piedra-oscura")) + `<g class="sujeto">${persona(pre + "-p", PAL2.comal)}</g>`,
      primer: R(-20, 78, 200, 20, T("piedra")),
      etiqueta: "GRAN BRETANA 2019",
    });
    const LLEGADAS = [0.6, 2.2, 0.3, 4.1, 0.9, 1.5, 7.0]; // minutos de retraso de siete paradas de muestra
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 120, 22), tren = el.querySelector(".tren"), ret = el.querySelector(".ret"), vie = el.querySelector(".vie"), nue = el.querySelector(".nue"), aguja = el.querySelector(".aguja");
        const muestra = (m) => { const s = Math.round(m * 60); rotulo(ret, `RETRASO ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`); rotulo(vie, `REGLA 5 MIN: ${m < 5 ? "SI" : "NO"}`); if (fin) { rotulo(nue, `REGLA 1 MIN: ${m < 1 ? "SI" : "NO"}`); nue.setAttribute("fill", m < 1 ? T("comal-claro") : T("salsa-clara")); } else rotulo(nue, "REGLA 1 MIN: ?"); vie.setAttribute("fill", m < 5 ? T("comal-claro") : T("salsa-clara")); };
        pon(tren, 40, 40);
        if (REDUCIR) { p.paso(0, 16); muestra(2.2); return; }
        let i = 0, x = -90, fase = "entra", espera = 0;
        E.loop((t, dt) => {
          p.paso(t, dt);
          aguja.setAttribute("transform", `rotate(${(t / 30) % 360} 69.5 19.5)`);
          if (fase === "entra") { x += Math.max(0.03, (40 - x) * 0.004) * dt; if (x >= 39.5) { x = 40; fase = "para"; espera = 2600; muestra(LLEGADAS[i]); if (fin && LLEGADAS[i] >= 1) { p.reaccion(LLEGADAS[i] >= 5 ? "!" : "?"); E.sacudir(0.5); } else if (!fin && LLEGADAS[i] >= 5) p.reaccion("!"); } }
          else if (fase === "para") { espera -= dt; if (espera < 0) fase = "sale"; }
          else { x += dt * 0.08; if (x > 170) { x = -90; fase = "entra"; i = (i + 1) % LLEGADAS.length; } }
          pon(tren, x, 40);
        });
      },
    };
  }

  const FABRICAS = { playfair: (m) => escPlayfair("n1" + m[0], m), annapolis: (m) => escAnnapolis("n2" + m[0], m), mismacaja: (m) => escMismaCaja("n3" + m[0], m), tren: (m) => escTren("n4" + m[0], m) };

  function montar(div) {
    const fab = FABRICAS[div.dataset.escena];
    if (!fab) return;
    const esc = fab(div.dataset.modo === "despues" ? "despues" : "antes");
    div.innerHTML = `<svg viewBox="0 0 160 90" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${div.dataset.alt}"><g class="mundo">${esc.svg}</g></svg>`;
    const svg = div.firstChild, mundo = svg.querySelector(".mundo"), capasEl = [...svg.querySelectorAll(".capa")];
    let loopFn = null, raf = 0, ult = 0, activo = false, choque = 0;
    const E = {
      loop: (fn) => (loopFn = fn),
      sacudir: (a = 1.5) => { choque = 300 * a; },
      destello: (a) => { const f = document.createElementNS("http://www.w3.org/2000/svg", "rect"); ["x", "y"].forEach((k) => f.setAttribute(k, -20)); f.setAttribute("width", 200); f.setAttribute("height", 130); f.setAttribute("fill", T("blanco")); svg.appendChild(f); f.animate([{ opacity: Math.min(0.5, a) }, { opacity: 0 }], { duration: 260 }).finished.then(() => f.remove()); },
    };
    function cuadro(t) {
      const dt = Math.min(50, t - (ult || t)); ult = t;
      const pan = Math.round(Math.sin(t / 5200) * 3); // cámara que respira
      capasEl.forEach((c) => c.setAttribute("transform", `translate(${Math.round(-pan * +c.dataset.f)} 0)`));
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
