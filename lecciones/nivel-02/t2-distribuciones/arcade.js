// Capa arcade de «Distribuciones» (ajuste de estilo v2).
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

  // =================== Escenas del Tema 2 · Distribuciones ===================

  // 1 · Sumo, día 15: los dos llegan 7-7; carga, choque, uno saca al otro y el marcador pasa a 8-7.
  function escSumo(pre, modo) {
    const fin = modo === "despues";
    const techo = R(20, 6, 120, 6, T("ladrillo")) + R(16, 12, 128, 3, T("cafe-oscuro")) + R(24, 4, 112, 2, T("salsa-clara")) + R(26, 15, 2, 6, T("anil")) + R(132, 15, 2, 6, T("salsa"));
    const ring = R(10, 62, 140, 12, T("arena")) + R(10, 62, 140, 1, T("crema")) + R(30, 64, 100, 1, T("papel")) + R(16, 72, 128, 2, T("piedra-oscura"));
    const luchador = (cls, flip, faja) => `<g class="${cls}"><g ${flip ? 'transform="translate(26 0) scale(-1 1)"' : ""}>${R(4, 34, 18, 18, T("piel"))}${R(2, 38, 22, 12, T("piel"))}${R(6, 26, 10, 9, T("piel"))}${R(6, 25, 10, 3, T("negro"))}${R(10, 22, 4, 3, T("negro"))}${R(13, 29, 1, 1, T("negro"))}${R(2, 48, 22, 6, faja)}${R(5, 54, 6, 8, T("piel"))}${R(15, 54, 6, 8, T("piel"))}${R(20, 38, 8, 4, T("piel"))}</g></g>`;
    let publico = ""; for (let i = 0; i < 30; i++) publico += R(-4 + i * 6, 50 + (i % 2) * 3, 4, 4, i % 3 ? T("gris") : T("pared"), `class="pub" data-i="${i}"`);
    let barras = ""; (fin ? [2, 4, 7, 9, 11, 12, 5, 13, 8, 6] : [2, 4, 7, 10, 12, 13, 13, 12, 10, 7]).forEach((h, i) => (barras += `<rect class="hb" data-i="${i}" data-h="${h}" x="${44 + i * 7}" y="${44 - h}" width="5" height="${h}" fill="${i === 6 ? T("salsa") : i === 7 ? T("comal") : T("anil-gris")}" opacity=".55"/>`));
    const svg = capas({
      defs: pat(`${pre}-mu`, T("noche"), T("morado"), 3),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + barras + publico,
      medio: techo,
      frente: ring + luchador("w1", false, T("anil")) + luchador("w2", true, T("salsa")) + `<g class="tk">${caja(60, 18, 40, 12, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="80" y="26.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4.4" fill="${T("comal-claro")}">7-7</text></g>`,
      etiqueta: "DIA 15 · 1989-2000",
    });
    return {
      svg,
      iniciar(el, E) {
        const w1 = el.querySelector(".w1"), w2 = el.querySelector(".w2"), tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt"), pub = [...el.querySelectorAll(".pub")], hb = [...el.querySelectorAll(".hb")];
        const st = { a: 38, b: 96, fase: "acecha", t: 0 };
        const coloca = () => { pon(w1, st.a, 0); pon(w2, st.b, 0); };
        if (REDUCIR) { rotulo(tkt, fin ? "8-7" : "7-7"); coloca(); return; }
        coloca();
        const crecer = (i, k) => { const h = +hb[i].dataset.h + k; hb[i].dataset.h = h; hb[i].setAttribute("y", 44 - h); hb[i].setAttribute("height", h); };
        E.loop((t, dt) => {
          st.t += dt;
          if (st.fase === "acecha") { st.a = 38 - Math.min(4, st.t / 300); st.b = 96 + Math.min(4, st.t / 300); if (st.t > 1600) { st.fase = "carga"; st.t = 0; } }
          else if (st.fase === "carga") { st.a += dt * 0.05; st.b -= dt * 0.05; if (st.b - st.a < 22) { st.fase = "choque"; st.t = 0; E.sacudir(1.2); E.destello(0.3); } }
          else if (st.fase === "choque") { const v = Math.sin(st.t / 60) * 1.5; st.a += v * 0.2; st.b += v * 0.2; if (st.t > 1200) { st.t = 0; if (fin) st.fase = "empuja"; else { st.fase = "fuera"; rotulo(tkt, "¿?"); pop(tk); } } }
          else if (st.fase === "empuja") { st.a += dt * 0.04; st.b += dt * 0.04; if (st.b > 128) { st.fase = "fuera"; st.t = 0; rotulo(tkt, "8-7"); golpe(tk, { escena: E, alto: 10 }); crecer(7, 2); crecer(6, -1); } }
          else if (st.fase === "fuera") { if (st.t > (fin ? 3000 : 1800)) { st.fase = "vuelve"; st.t = 0; rotulo(tkt, "7-7"); pop(tk); } }
          else if (st.fase === "vuelve") { st.a += (38 - st.a) * Math.min(1, dt / 300); st.b += (96 - st.b) * Math.min(1, dt / 300); if (st.t > 1400) { st.fase = "acecha"; st.t = 0; if (fin && +hb[7].dataset.h > 26) { hb.forEach((h) => { h.dataset.h = Math.max(2, +h.dataset.h - 6); }); hb[7].dataset.h = 13; hb[6].dataset.h = 5; } } }
          coloca();
          pub.forEach((p, i) => p.setAttribute("transform", `translate(0 ${st.fase === "fuera" && (i + Math.floor(st.t / 120)) % 2 ? -2 : 0})`));
        });
      },
    };
  }

  // 2 · Exámenes Regents: la maestra toma un 64, lo vuelve 65, y en el pizarrón la barra del 65 crece mientras la del 64 se hunde.
  function escRegents(pre, modo) {
    const fin = modo === "despues";
    let bancas = ""; for (let i = 0; i < 4; i++) bancas += R(14 + i * 22, 62, 14, 3, T("madera-clara")) + R(16 + i * 22, 65, 2, 9, T("madera")) + R(24 + i * 22, 65, 2, 9, T("madera"));
    let hist = ""; [6, 8, 10, 12, 13, 13, 12].forEach((h, i) => (hist += `<rect class="bh" data-i="${i}" x="${96 + i * 7}" y="${42 - h}" width="5" height="${h}" fill="${i === 5 ? T("comal") : T("crema")}"/>`));
    const svg = capas({
      defs: pat(`${pre}-mu`, T("piedra"), T("arena"), 3),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + R(8, 10, 20, 26, T("vidrio")) + R(17, 10, 1, 26, T("madera")),
      medio: caja(90, 10, 60, 40, T("tinta"), T("madera"), T("cafe")) + txt(120, 17, "APRUEBA: 65", T("crema"), 3, 'text-anchor="middle"') + hist + txt(99, 47, "60", T("crema-suave"), 2.4) + txt(130, 47, "65", T("comal-claro"), 2.4),
      frente: R(-20, 74, 200, 30, T("madera")) + R(-20, 74, 200, 1, T("madera-clara")) + bancas + R(40, 50, 34, 3, T("madera-clara")) + R(42, 53, 2, 21, T("madera")) + R(70, 53, 2, 21, T("cafe")) + `<g class="pila">${R(44, 46, 10, 4, T("papel"))}${R(44, 45, 10, 1, T("blanco"))}</g>` + `<g class="sujeto">${persona(pre + "-m", PAL2.rosa)}</g>` + `<g class="hoja" opacity="0">${caja(0, 0, 16, 12, T("papel"), T("blanco"), T("papel-sombra"))}<text class="nota" x="8" y="9" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("salsa")}">64</text></g>`,
      etiqueta: "NUEVA YORK 2004-2010",
    });
    return {
      svg,
      iniciar(el, E) {
        const m = animarPersona(el, pre + "-m", 58, 22), hoja = el.querySelector(".hoja"), nota = el.querySelector(".nota"), bh = [...el.querySelectorAll(".bh")];
        const alto = [6, 8, 10, 12, 13, 13, 12];
        const pinta = () => bh.forEach((b, i) => { b.setAttribute("y", 42 - alto[i]); b.setAttribute("height", alto[i]); });
        if (REDUCIR) { m.paso(0, 16); if (fin) { alto[4] = 4; alto[5] = 28; } pinta(); return; }
        let n = 0;
        const g = guion(fin ? [
          [1400, () => { hoja.setAttribute("opacity", 1); rotulo(nota, "64"); nota.setAttribute("fill", T("salsa")); pon(hoja, 54, 30); pop(hoja); }],
          [1200, () => { m.reaccion("?"); }],
          [900, async () => { rotulo(nota, "65"); nota.setAttribute("fill", T("anil")); await golpe(hoja, { escena: E, alto: 6 }); }],
          [1500, () => { hoja.setAttribute("opacity", 0); alto[4] = Math.max(3, alto[4] - 2); alto[5] += 3; n++; pinta(); pop(bh[5]); if (n % 4 === 0) { E.sacudir(0.6); } if (n === 6) { n = 0; alto.splice(0, 7, 6, 8, 10, 12, 13, 13, 12); setTimeout(pinta, 1200); } }],
        ] : [
          [1400, () => { hoja.setAttribute("opacity", 1); rotulo(nota, "64"); nota.setAttribute("fill", T("salsa")); pon(hoja, 54, 30); pop(hoja); }],
          [1600, () => { m.reaccion("?"); }],
          [1400, () => { pop(hoja); }],
          [1200, () => { hoja.setAttribute("opacity", 0); }],
        ]);
        E.loop((t, dt) => { m.paso(t, dt); g(dt); });
      },
    };
  }

  // 3 · Redmond, 2013: el jefe acomoda gente en una curva fija 10-70-20; llega el correo de recursos humanos y la curva se borra.
  function escCurva(pre, modo) {
    const fin = modo === "despues";
    let curva = ""; for (let i = 0; i < 24; i++) { const z = (i - 11.5) / 4.2, h = Math.round(22 * Math.exp(-z * z / 2)) + 1; const col = i < 3 ? T("salsa") : i >= 19 ? T("comal") : T("anil"); curva += R(36 + i * 3, 46 - h, 3, h, col, 'class="cb"'); }
    const sobre = `<g class="sobre" opacity="0">${R(0, 0, 12, 8, T("papel"))}${R(0, 0, 12, 1, T("blanco"))}${R(1, 1, 5, 3, T("papel-sombra"))}${R(6, 1, 5, 3, T("papel-sombra"))}</g>`;
    const svg = capas({
      defs: pat(`${pre}-mu`, T("anil-gris"), T("vidrio"), 2),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + R(120, 8, 34, 26, T("vidrio")) + R(136, 8, 1, 26, T("blanco")) + cerros(34, T("anil-gris"), [[120, 34, 6]]),
      medio: caja(30, 6, 82, 46, T("blanco"), T("crema"), T("papel-sombra")) + `<g class="curva">${curva}</g>` + txt(36, 50.5, "10%", T("salsa"), 2.8) + txt(64, 50.5, "70%", T("anil"), 2.8) + txt(94, 50.5, "20%", T("comal"), 2.8) + `<g class="no" opacity="0">${caja(40, 22, 62, 12, T("panel"), T("anil-gris"), T("sombra"))}${txt(71, 30, "NO MAS CURVA", T("comal-claro"), 3.6, 'text-anchor="middle"')}</g>`,
      frente: R(-20, 74, 200, 30, T("suelo")) + R(-20, 74, 200, 1, T("pared")) + `<g class="sujeto">${persona(pre + "-j", PAL2.traje)}</g><g class="sujeto">${persona(pre + "-a", PAL2.anil)}</g><g class="sujeto">${persona(pre + "-b", PAL2.comal)}</g><g class="sujeto">${persona(pre + "-h", PAL2.rubia)}</g>` + sobre,
      etiqueta: "REDMOND 2013",
    });
    return {
      svg,
      iniciar(el, E) {
        const j = animarPersona(el, pre + "-j", 116, 46), a = animarPersona(el, pre + "-a", 10, 46), b = animarPersona(el, pre + "-b", 140, 46), h = animarPersona(el, pre + "-h", 190, 46);
        const cb = [...el.querySelectorAll(".cb")], no = el.querySelector(".no"), sobre = el.querySelector(".sobre");
        if (REDUCIR) { [j, a, b, h].forEach((p) => p.paso(0, 16)); if (fin) { cb.forEach((c) => c.setAttribute("opacity", 0.2)); no.setAttribute("opacity", 1); } return; }
        let vuelo = null;
        const g = guion([
          [1800, () => { a.ir(40); }],
          [1600, () => { a.reaccion("?"); j.ir(46); }],
          [1400, () => { cb.slice(0, 3).forEach((c) => pop(c)); a.ir(10); }],
          [1800, () => { b.ir(98); }],
          [1600, () => { cb.slice(19).forEach((c) => pop(c)); b.ir(140); j.ir(116); }],
          [1800, () => { h.ir(150); }],
          ...(fin ? [] : [[2400, () => { h.reaccion("?"); j.reaccion("?"); }], [1600, () => { h.ir(190); }]]),
          ...(fin ? [[900, () => { vuelo = { t: 0 }; sobre.setAttribute("opacity", 1); }],
          [1200, () => { cb.forEach((c, i) => setTimeout(() => c.setAttribute("opacity", 0.15), i * 35)); }],
          [3000, async () => { await golpe(no, { escena: E, alto: 10 }); j.reaccion("!"); a.reaccion("!"); }],
          [1200, () => { h.ir(190); }],
          [600, () => { no.style.opacity = 0; cb.forEach((c) => c.setAttribute("opacity", 1)); }]] : []),
        ]);
        E.loop((t, dt) => {
          [j, a, b, h].forEach((p) => p.paso(t, dt)); g(dt);
          if (vuelo) { vuelo.t += dt / 900; const k = Math.min(1, vuelo.t); pon(sobre, 150 - 80 * k, 50 - Math.sin(k * Math.PI) * 26 - 20 * k); if (k >= 1) { vuelo = null; sobre.setAttribute("opacity", 0); E.destello(0.2); } }
        });
      },
    };
  }

  // 4 · Boston, 1982: Gould lee «mediana de 8 meses», dibuja la curva y descubre la cola larga a la derecha.
  function escGould(pre, modo) {
    const fin = modo === "despues";
    let libros = ""; for (let f = 0; f < 4; f++) for (let i = 0; i < 9; i++) libros += R(4 + i * 3, 12 + f * 12, 2, 8 - ((i + f) % 3), [T("salsa"), T("anil"), T("comal"), T("madera-clara")][(i + f) % 4]);
    const estante = libros + [0, 1, 2, 3].map((f) => R(2, 20 + f * 12, 30, 2, T("madera"))).join("") + R(2, 8, 2, 58, T("cafe")) + R(30, 8, 2, 58, T("cafe"));
    const svg = capas({
      defs: pat(`${pre}-mu`, T("cafe-oscuro"), T("cafe"), 3),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + estante + R(130, 8, 26, 58, T("madera")) + R(132, 10, 22, 54, T("cafe-oscuro")),
      medio: caja(46, 10, 80, 44, T("tinta"), T("madera"), T("cafe")) + R(52, 46, 70, 1, T("crema-suave")) + R(52, 16, 1, 30, T("crema-suave")) + `<polyline class="curva" fill="none" stroke="${T("crema")}" stroke-width="1.2" points=""/><g class="med" opacity="0">${R(63, 18, 1, 28, T("comal"))}${txt(64, 16, "8 MESES", T("comal-claro"), 2.6)}</g><g class="cola" opacity="0">${txt(104, 40, "COLA", T("salsa-clara"), 3, 'text-anchor="middle"')}${R(98, 42, 14, 1, T("salsa-clara"))}${R(110, 41, 2, 3, T("salsa-clara"))}</g>`,
      frente: R(-20, 74, 200, 30, T("madera")) + R(-20, 74, 200, 1, T("madera-clara")) + R(84, 58, 40, 2, T("madera-clara")) + R(86, 60, 2, 14, T("madera")) + R(120, 60, 2, 14, T("cafe")) + R(96, 55, 12, 3, T("papel")) + `<g class="lamp">${R(110, 50, 6, 3, T("salsa"))}${R(112, 53, 2, 5, T("gris"))}</g>` + `<g class="sujeto">${persona(pre + "-g", PAL2.traje)}</g>` + `<g class="tk">${caja(44, 60, 34, 10, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="61" y="67" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">JULIO 1982</text></g>`,
      etiqueta: "BOSTON 1982",
    });
    // Curva con sesgo a la derecha: piso en cero, pico pronto, cola larga.
    const f = (x) => Math.exp(-Math.pow(Math.log(x / 6), 2) / (2 * 0.65 * 0.65)) / x;
    const pts = []; let mx = 0; for (let i = 1; i <= 60; i++) { const v = f(i * 0.8); mx = Math.max(mx, v); pts.push(v); }
    return {
      svg,
      iniciar(el, E) {
        const gg = animarPersona(el, pre + "-g", 140, 46), curva = el.querySelector(".curva"), med = el.querySelector(".med"), cola = el.querySelector(".cola"), tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt");
        const dibuja = (k) => { let p = ""; const n = Math.round(60 * k); for (let i = 0; i < n; i++) p += `${53 + i * 1.15},${(46 - (pts[i] / mx) * 26).toFixed(1)} `; curva.setAttribute("points", p); };
        if (REDUCIR) { gg.paso(0, 16); dibuja(fin ? 1 : 0.3); med.setAttribute("opacity", 1); if (fin) cola.setAttribute("opacity", 1); rotulo(tkt, fin ? "20 AÑOS MAS" : "MEDIANA 8 MESES"); return; }
        let traza = null, tope = fin ? 1 : 0.3;
        const g = guion(fin ? [
          [1600, () => { gg.ir(100); rotulo(tkt, "JULIO 1982"); }],
          [2000, async () => { rotulo(tkt, "MEDIANA 8 MESES"); await golpe(tk, { escena: E, alto: 8 }); gg.reaccion("?"); }],
          [1400, () => { med.setAttribute("opacity", 1); pop(med); gg.ir(80); traza = 0; }],
          [3000, () => { cola.setAttribute("opacity", 1); pop(cola); gg.reaccion("!"); }],
          [2400, async () => { rotulo(tkt, "COLA: AÑOS"); await golpe(tk, { escena: E, alto: 8 }); }],
          [3200, async () => { rotulo(tkt, "20 AÑOS MAS"); await golpe(tk, { escena: E, alto: 8 }); gg.reaccion("!"); }],
          [1200, () => { gg.ir(140); }],
          [800, () => { curva.setAttribute("points", ""); med.setAttribute("opacity", 0); cola.setAttribute("opacity", 0); }],
        ] : [
          [1600, () => { gg.ir(100); rotulo(tkt, "JULIO 1982"); }],
          [2000, async () => { rotulo(tkt, "MEDIANA 8 MESES"); await golpe(tk, { escena: E, alto: 8 }); gg.reaccion("?"); }],
          [2600, () => { med.setAttribute("opacity", 1); pop(med); gg.ir(80); traza = 0; }],
          [2200, () => { gg.reaccion("?"); }],
          [1200, () => { gg.ir(140); }],
          [800, () => { curva.setAttribute("points", ""); med.setAttribute("opacity", 0); }],
        ]);
        E.loop((t, dt) => { gg.paso(t, dt); g(dt); if (traza !== null) { traza = Math.min(tope, traza + dt / 2200); dibuja(traza); if (traza === tope) traza = null; } });
      },
    };
  }

  // 5 · La fecha probable: las hojas del calendario pasan, los nacimientos caen alrededor del 280 y casi ninguno en el 280.
  function escCalendario(pre, modo) {
    const fin = modo === "despues";
    let cal = ""; for (let i = 0; i < 35; i++) cal += R(98 + (i % 7) * 7, 20 + Math.floor(i / 7) * 6, 5, 4, i === 17 ? T("salsa") : T("blanco"), i === 17 ? 'class="d280"' : "");
    let gotas = ""; for (let i = 0; i < 14; i++) gotas += R(0, 0, 2, 2, T("comal"), 'class="bebe" opacity="0"');
    const svg = capas({
      defs: pat(`${pre}-mu`, T("rosa"), T("salsa-clara"), 2),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + R(10, 10, 26, 24, T("vidrio")) + R(23, 10, 1, 24, T("blanco")) + R(10, 22, 26, 1, T("blanco")),
      medio: caja(94, 12, 54, 46, T("papel"), T("blanco"), T("papel-sombra")) + R(94, 12, 54, 6, T("salsa")) + `<text class="mes" x="121" y="16.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("crema")}">DIA 266</text>` + cal + R(30, 60, 52, 1, T("crema")) + `<g class="col">${[...Array(23)].map((_, i) => `<rect class="cn" data-i="${i}" x="${30 + i * 2}" y="60" width="2" height="0" fill="${i === 11 ? T("salsa") : i === 0 || i === 22 ? T("anil-gris") : T("anil")}"/>`).join("")}</g>` + txt(53, 66, "280", T("tinta"), 2.6, 'text-anchor="middle"'),
      frente: R(-20, 74, 200, 30, T("madera")) + R(-20, 74, 200, 1, T("madera-clara")) + gotas + `<g class="sujeto">${persona(pre + "-p", PAL2.anil)}</g>` + `<g class="tk">${caja(8, 40, 44, 10, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="30" y="47" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">${fin ? "EL 280: 0 DE 0" : "META: DIA 280"}</text></g>`,
      etiqueta: "REGLA DE NAEGELE",
    });
    // Un día por columna del 270 al 290; las orillas juntan lo que nace antes o después. Duración ~ campana de 280 ± 10 días.
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 70, 46), mes = el.querySelector(".mes"), d280 = el.querySelector(".d280"), cns = [...el.querySelectorAll(".cn")], bebes = [...el.querySelectorAll(".bebe")].map((n) => ({ n, v: false })), tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt");
        const alto = Array(23).fill(0); let total = 0, c280 = 0;
        const pinta = () => cns.forEach((c, i) => { c.setAttribute("y", 60 - alto[i]); c.setAttribute("height", alto[i]); });
        if (REDUCIR && !fin) { p.paso(0, 16); return; }
        if (REDUCIR) { p.paso(0, 16); alto.forEach((_, i) => (alto[i] = i === 0 || i === 22 ? 12 : Math.round(16 * Math.exp(-((i - 11) ** 2) / 200)))); pinta(); rotulo(tkt, "EN EL 280: 4%"); return; }
        let dia = 266, prox = 400, pausa = 0;
        const elegir = () => { let u = 0, w = 0; while (!u) u = Math.random(); while (!w) w = Math.random(); const d = Math.round(10 * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w)); return Math.max(0, Math.min(22, d + 11)); };
        E.loop((t, dt) => {
          p.paso(t, dt);
          d280.setAttribute("opacity", Math.floor(t / 400) % 2 ? 1 : 0.4);
          if (pausa > 0) { pausa -= dt; if (pausa <= 0) { alto.fill(0); total = 0; c280 = 0; dia = 266; pinta(); rotulo(tkt, "EL 280: 0 DE 0"); } return; }
          prox -= dt;
          if (!fin) { if (prox < 0) { prox = 320; dia = dia >= 294 ? 266 : dia + 1; rotulo(mes, `DIA ${dia}`); if (dia === 280) { p.reaccion("?"); pop(tk); } } return; }
          if (prox < 0) {
            prox = 260; dia = dia >= 294 ? 266 : dia + 1; rotulo(mes, `DIA ${dia}`);
            const b = bebes.find((o) => !o.v); if (b) { b.v = true; b.i = elegir(); b.x = 120; b.y = 40; b.t = 0; b.n.setAttribute("opacity", 1); }
          }
          bebes.forEach((o) => { if (!o.v) return; o.t += dt / 700; const k = Math.min(1, o.t), x2 = 30 + o.i * 2; pon(o.n, o.x + (x2 - o.x) * k, o.y + (58 - alto[o.i] - o.y) * k - Math.sin(k * Math.PI) * 8);
            if (k >= 1) { o.v = false; o.n.setAttribute("opacity", 0); alto[o.i] = Math.min(24, alto[o.i] + 1); total++; pinta(); if (o.i === 11) { c280++; p.reaccion("!"); } rotulo(tkt, `EL 280: ${c280} DE ${total}`);
              if (total >= 75) { rotulo(tkt, "EN EL 280: 4%"); golpe(tk, { escena: E, alto: 8 }); pausa = 3400; } } });
        });
      },
    };
  }

  // 6 · Yellowstone, 1938: Woodward cronometra; una erupción corta anuncia espera corta, una larga, espera larga.
  function escGeiser(pre, modo) {
    const fin = modo === "despues";
    const k = cielo(pre, T("anil"), T("vidrio"), -10, 50);
    let chorro = ""; for (let i = 0; i < 16; i++) chorro += R(0, 0, 3, 3, i % 3 ? T("blanco") : T("vidrio"), 'class="go" opacity="0"');
    const svg = capas({
      defs: k.defs,
      fondo: R(-20, -10, 200, 110, T("anil")) + k.rects + nube2(20, 6, 0) + nube2(110, 10, 1) + cerros(54, T("anil-gris"), [[-20, 60, 10], [40, 70, 14], [120, 60, 9]]) + [0, 1, 2, 3, 4, 5, 6].map((i) => R(8 + i * 22, 44, 3, 12, T("gris")) + R(5 + i * 22, 40, 9, 5, T("gris"))).join(""),
      medio: R(-20, 56, 200, 18, T("piedra")) + R(64, 60, 30, 6, T("arena")) + R(70, 58, 18, 3, T("crema")) + R(77, 57, 4, 2, T("piedra-oscura")),
      frente: R(-20, 74, 200, 30, T("arena")) + R(-20, 74, 200, 1, T("piedra-oscura")) + R(118, 64, 26, 2, T("madera")) + R(120, 66, 2, 8, T("madera")) + R(140, 66, 2, 8, T("madera")) + chorro + `<g class="sujeto">${persona(pre + "-w", PAL2.guarda)}</g><g class="sujeto">${persona(pre + "-v", PAL2.comal)}</g>` + `<g class="tk">${caja(10, 58, 46, 12, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="33" y="63.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("crema")}">DURO ?</text><text class="tk2" x="33" y="68" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("comal-claro")}">SIGUIENTE ?</text></g>`,
      etiqueta: "YELLOWSTONE 1938",
    });
    return {
      svg,
      iniciar(el, E) {
        const w = animarPersona(el, pre + "-w", 40, 46), v = animarPersona(el, pre + "-v", 124, 46), gotas = [...el.querySelectorAll(".go")].map((n) => ({ n, x: 79, y: 57, vx: 0, vy: 0, vida: 0 })), tkt = el.querySelector(".tkt"), tk2 = el.querySelector(".tk2"), tk = el.querySelector(".tk"), nub = nubesAndan(el);
        if (REDUCIR) { w.paso(0, 16); v.paso(0, 16); rotulo(tkt, "DURO 4 MIN"); rotulo(tk2, fin ? "SIGUIENTE ~80" : "SIGUIENTE ?"); return; }
        let erupcion = 0, fuerza = 1, larga = false, cuenta = 0;
        const arranca = (lg) => () => { larga = lg; fuerza = lg ? 1.25 : 0.7; erupcion = lg ? 4200 : 2200; cuenta = 0; rotulo(tkt, "DURO ..."); rotulo(tk2, "SIGUIENTE ?"); v.reaccion("!"); E.sacudir(0.6); };
        const anuncia = async () => { rotulo(tkt, larga ? "DURO 4 MIN" : "DURO 2 MIN"); rotulo(tk2, fin ? (larga ? "SIGUIENTE ~80" : "SIGUIENTE ~55") : "SIGUIENTE ?"); w.reaccion(fin ? "!" : "?"); await golpe(tk, { escena: E, alto: 8 }); };
        const g = guion([[1800, () => w.ir(60)], [400, arranca(false)], [3800, anuncia], [2600, () => w.ir(40)], [1200, () => w.ir(60)], [400, arranca(true)], [5600, anuncia], [3000, () => w.ir(40)]]);
        E.loop((t, dt) => {
          w.paso(t, dt); v.paso(t, dt); g(dt); nub(t);
          if (erupcion > 0) { erupcion -= dt; cuenta += dt; }
          gotas.forEach((o) => {
            if (o.vida <= 0 && erupcion > 0) { o.x = 78 + Math.random() * 2; o.y = 57; o.vx = (Math.random() - 0.5) * 0.02; o.vy = -(0.07 + Math.random() * 0.05) * fuerza; o.vida = 900; }
            if (o.vida > 0) { o.vida -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 0.00012 * dt; o.n.setAttribute("opacity", o.vida > 0 ? 0.9 : 0); pon(o.n, o.x, o.y); }
          });
        });
      },
    };
  }

  const FABRICAS = { sumo: (m) => escSumo("n1" + m[0], m), regents: (m) => escRegents("n2" + m[0], m), curva: (m) => escCurva("n3" + m[0], m), gould: (m) => escGould("n4" + m[0], m), calendario: (m) => escCalendario("n5" + m[0], m), geiser: (m) => escGeiser("n6" + m[0], m) };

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
