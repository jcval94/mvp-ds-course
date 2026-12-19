// Capa arcade de «Valores atípicos» (ajuste de estilo v2).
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

  // =================== Escenas del Tema 4 · Valores atípicos ===================

  // 1 · Tokio, 8 de diciembre de 2005: el operador teclea, los campos se cruzan, la orden pasa y la gráfica se desploma.
  function escTokio(pre, modo) {
    const fin = modo === "despues";
    let mons = ""; for (let i = 0; i < 3; i++) mons += monitor(8 + i * 22, 30, 18, 13, `<polyline class="mini" data-i="${i}" fill="none" stroke="${T("vidrio")}" stroke-width="1" points=""/>`);
    const pant = caja(76, 8, 80, 44, T("tinta"), T("gris"), T("sombra")) + R(77, 9, 78, 42, T("noche")) + `<text class="l1" x="116" y="17" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("crema")}">VENDER</text><text class="l2" x="116" y="24" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("comal-claro")}">1 X 610,000</text><polyline class="precio" fill="none" stroke="${T("comal-claro")}" stroke-width="1.2" points=""/><g class="alarma" opacity="0">${R(77, 9, 78, 42, T("salsa"), 'opacity=".25"')}</g>`;
    const svg = capas({
      defs: pat(`${pre}-mu`, T("noche"), T("tinta"), 4),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + edificio(4, -6, 22, 30, T("panel"), T("ventana-noche")) + edificio(44, -4, 18, 28, T("panel"), T("ventana-noche")),
      medio: mons + pant + R(-20, 52, 200, 3, T("madera")) + R(-20, 52, 200, 1, T("madera-clara")),
      frente: R(-20, 74, 200, 30, T("tinta")) + R(-20, 74, 200, 1, T("gris")) + R(24, 50, 20, 2, T("gris")) + `<g class="sujeto">${persona(pre + "-o", PAL2.traje)}</g><g class="sujeto">${persona(pre + "-j", PAL2.anil)}</g>` + `<g class="tk" opacity="0">${caja(80, 56, 72, 12, T("panel"), T("anil-gris"), T("sombra"))}${txt(116, 64, "PERDIDA ¥40,700 M", T("salsa-clara"), 3.2, 'text-anchor="middle"')}</g>`,
      etiqueta: "TOKIO 2005",
    });
    return {
      svg,
      iniciar(el, E) {
        const o = animarPersona(el, pre + "-o", 26, 46), jj = animarPersona(el, pre + "-j", -20, 46), l2 = el.querySelector(".l2"), precio = el.querySelector(".precio"), alarma = el.querySelector(".alarma"), tk = el.querySelector(".tk"), minis = [...el.querySelectorAll(".mini")];
        if (REDUCIR) { o.paso(0, 16); jj.paso(0, 16); rotulo(l2, "610,000 X 1"); if (fin) tk.setAttribute("opacity", 1); return; }
        let caida = 0, meta = 0, teclea = false, alarmaOn = false;
        const g = guion(fin ? [
          [1600, () => { teclea = true; rotulo(l2, "1 X 610,000"); l2.setAttribute("fill", T("comal-claro")); }],
          [1400, () => { teclea = false; rotulo(l2, "1 X"); }],
          [500, () => { rotulo(l2, "610,000 X 1"); l2.setAttribute("fill", T("salsa-clara")); pop(l2); }],
          [900, () => { meta = 1; alarmaOn = true; E.sacudir(1.4); E.destello(0.35); o.reaccion("!"); }],
          [1600, () => { jj.ir(56); }],
          [2600, async () => { await golpe(tk, { escena: E, alto: 10 }); jj.reaccion("!"); }],
          [3000, () => { jj.ir(-20); }],
          [800, () => { meta = 0; alarmaOn = false; tk.style.opacity = 0; rotulo(l2, ""); }],
        ] : [
          [1600, () => { teclea = true; rotulo(l2, "1 X 610,000"); l2.setAttribute("fill", T("comal-claro")); }],
          [1400, () => { teclea = false; rotulo(l2, "1 X"); }],
          [500, () => { rotulo(l2, "610,000 X 1"); l2.setAttribute("fill", T("salsa-clara")); pop(l2); }],
          [2400, () => { o.reaccion("?"); }],
          [800, () => { rotulo(l2, ""); }],
        ]);
        E.loop((t, dt) => {
          o.paso(t, dt); jj.paso(t, dt); g(dt);
          if (teclea) o.st.dir = 1;
          caida += (meta - caida) * Math.min(1, dt / 250);
          let p = ""; for (let k = 0; k <= 36; k++) { const y = 36 + Math.sin(k * 0.8 + t / 350) * 1.5 + (k > 18 ? (k - 18) / 18 * caida * 12 : 0); p += `${78 + k * 2.1},${Math.min(50, y).toFixed(1)} `; } precio.setAttribute("points", p);
          minis.forEach((l, i) => { let q = ""; for (let k = 0; k <= 8; k++) q += `${10 + i * 22 + k * 1.8},${(38 + Math.sin(k + i + t / 400) + (k > 4 ? caida * (k - 4) : 0)).toFixed(1)} `; l.setAttribute("points", q); });
          alarma.setAttribute("opacity", alarmaOn && Math.floor(t / 250) % 2 ? 1 : 0);
        });
      },
    };
  }

  // 2 · Cambridge, 1967: la pluma traza, Bell recorre el papel; el garabato vuelve cada noche unos minutos antes y el letrero pasa de RUIDO a LGM-1.
  function escCambridge(pre, modo) {
    const fin = modo === "despues";
    const k = cielo(pre, T("noche"), T("morado"), -10, 44);
    let est = ""; for (let i = 0; i < 14; i++) est += R(((i * 41 + 7) % 170) - 8, 2 + ((i * 19) % 30), 1, 1, T("crema"), 'class="est"');
    let antenas = ""; for (let i = 0; i < 18; i++) antenas += R(-10 + i * 10, 40, 1, 10, T("gris")) + R(-12 + i * 10, 40, 5, 1, T("gris"));
    const svg = capas({
      defs: k.defs,
      fondo: R(-20, -10, 200, 110, T("noche")) + k.rects + est + `<g class="fuente">${R(0, 0, 2, 2, T("luz"))}</g>`,
      medio: R(-20, 50, 200, 24, T("cielo-bajo")) + antenas,
      frente: R(-20, 74, 200, 30, T("suelo")) + R(-20, 74, 200, 1, T("pared")) + caja(40, 56, 110, 14, T("papel"), T("blanco"), T("papel-sombra")) + `<polyline class="traza" fill="none" stroke="${T("tinta")}" stroke-width=".8" points=""/>` + `<g class="sujeto">${persona(pre + "-b", PAL2.rubia)}</g>` + `<g class="tk">${caja(102, 8, 52, 10, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="128" y="15" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("comal-claro")}">NOCHE 1: RUIDO?</text></g>`,
      etiqueta: "CAMBRIDGE 1967",
    });
    return {
      svg,
      iniciar(el, E) {
        const b = animarPersona(el, pre + "-b", 20, 46), traza = el.querySelector(".traza"), tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt"), fuente = el.querySelector(".fuente");
        if (REDUCIR) { b.paso(0, 16); rotulo(tkt, fin ? "LGM-1" : "NOCHE 1: RUIDO?"); return; }
        let noche = 1, avance = 0, ruido = [], pausa = 0, marco = false;
        const nueva = () => { ruido = Array.from({ length: 6 }, () => 44 + Math.random() * 100); avance = 0; marco = false; };
        nueva();
        E.loop((t, dt) => {
          b.paso(t, dt);
          const hora = 128 - noche * 9; // el garabato llega cada noche un poco antes en el papel
          pon(fuente, 140 - ((t / 40) % 160), 14 + Math.sin(t / 900) * 2);
          if (pausa > 0) { pausa -= dt; if (pausa <= 0) { noche = noche >= 4 ? 1 : noche + 1; if (noche === 1) rotulo(tkt, "NOCHE 1: RUIDO?"); nueva(); } return; }
          avance = Math.min(110, avance + dt * 0.03);
          let p = ""; for (let x = 0; x <= avance; x += 1) { const X = 40 + x; let y = 63 + Math.sin(X * 1.7 + noche) * 0.6; ruido.forEach((r) => { if (Math.abs(X - r) < 1) y -= 2 + (r % 3); }); if (Math.abs(X - hora) < 2) y -= 4 * Math.sin(X * 3); p += `${X},${y.toFixed(1)} `; }
          traza.setAttribute("points", p);
          b.ir(Math.max(20, 40 + avance - 16));
          if (!marco && 40 + avance > hora + 3) { marco = true; b.reaccion(!fin || noche < 3 ? "?" : "!"); if (!fin) { rotulo(tkt, `NOCHE ${noche}: RUIDO?`); pop(tk); } else if (noche >= 2) { rotulo(tkt, noche >= 3 ? "MISMA HORA SIDERAL" : `NOCHE ${noche}: OTRA VEZ`); pop(tk); } }
          if (avance >= 110) { pausa = 1400; if (fin && noche === 4) { rotulo(tkt, "LGM-1"); golpe(tk, { escena: E, alto: 8 }); E.destello(0.3); pausa = 3400; } }
        });
      },
    };
  }

  // 3 · Draupner, 1 de enero de 1995: olas de unos 12 m pasan bajo el láser; a las 15:24 llega una de 25.6 m.
  function escDraupner(pre, modo) {
    const fin = modo === "despues";
    const k = cielo(pre, T("gris"), T("anil-gris"), -10, 46);
    const plataforma = R(96, 10, 50, 6, T("salsa")) + R(96, 10, 50, 1, T("salsa-clara")) + R(100, 16, 3, 58, T("gris")) + R(138, 16, 3, 58, T("gris")) + R(118, 16, 3, 58, T("gris")) + R(102, 30, 36, 1, T("gris")) + R(108, 4, 10, 6, T("papel")) + R(112, 16, 2, 3, T("salsa"));
    let gotas = ""; for (let i = 0; i < 10; i++) gotas += R(0, 0, 2, 2, T("blanco"), 'class="esp" opacity="0"');
    const svg = capas({
      defs: k.defs,
      fondo: R(-20, -10, 200, 110, T("gris")) + k.rects,
      medio: plataforma + `<line class="laser" x1="113" y1="19" x2="113" y2="60" stroke="${T("salsa-clara")}" stroke-width=".6" stroke-dasharray="1 1"/>`,
      frente: `<path class="mar" fill="${T("anil")}" d=""/><path class="espuma" fill="none" stroke="${T("vidrio")}" stroke-width="1" d=""/>` + gotas + `<g class="tk">${caja(6, 14, 50, 12, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="31" y="22" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("comal-claro")}">OLA 11 M</text></g>` + `<g>${caja(6, 28, 50, 9, T("panel"), T("anil-gris"), T("sombra"))}${txt(31, 34.5, "HS 12 M", T("crema"), 3, 'text-anchor="middle"')}</g>`,
      etiqueta: "DRAUPNER 1995",
    });
    const OLAS = [10, 12, 9, 13, 11, 14, 10, 12, 25.6]; // la última es la ola anómala
    return {
      svg,
      iniciar(el, E) {
        const mar = el.querySelector(".mar"), espuma = el.querySelector(".espuma"), laser = el.querySelector(".laser"), tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt"), esp = [...el.querySelectorAll(".esp")].map((n) => ({ n, x: 0, y: 0, vx: 0, vy: 0, vida: 0 }));
        const Hpx = (h) => h * 1.1; // metros a pixeles
        let fase = 0, i = 0, x0 = 200, pausa = 0;
        const dibuja = (t) => {
          const h = Hpx(OLAS[i]); let d = "M-20,96 ", e = "";
          for (let x = -20; x <= 180; x += 2) { const base = 66 + Math.sin(x / 9 + t / 500) * 1.2, dx = x - x0, cresta = h * Math.exp(-(dx * dx) / (2 * (OLAS[i] > 20 ? 9 : 12) ** 2)); const y = base - cresta * 0.55; d += `L${x},${y.toFixed(1)} `; e += `${e ? "L" : "M"}${x},${y.toFixed(1)} `; if (Math.abs(x - 113) < 1) laser.setAttribute("y2", y.toFixed(1)); }
          mar.setAttribute("d", d + "L180,96Z"); espuma.setAttribute("d", e);
        };
        if (REDUCIR) { i = 8; x0 = 113; dibuja(0); rotulo(tkt, fin ? "CONFIRMADA" : "FALLA?"); return; }
        E.loop((t, dt) => {
          if (pausa > 0) { pausa -= dt; dibuja(t); if (pausa <= 0) { i = (i + 1) % OLAS.length; x0 = 200; fase = 0; } return; }
          x0 -= dt * (OLAS[i] > 20 ? 0.05 : 0.06);
          if (!fase && x0 < 113) { fase = 1; rotulo(tkt, `OLA ${String(OLAS[i]).replace(".", ".")} M`); if (OLAS[i] > 20) { setTimeout(() => { rotulo(tkt, fin ? "CONFIRMADA" : "FALLA?"); pop(tk); }, 1800); golpe(tk, { escena: E, alto: 10 }); E.sacudir(1.6); E.destello(0.35); esp.forEach((o) => { o.x = 104 + Math.random() * 18; o.y = 40; o.vx = (Math.random() - 0.5) * 0.06; o.vy = -0.05 - Math.random() * 0.04; o.vida = 900; }); } else pop(tk); }
          if (x0 < -30) pausa = OLAS[i] > 20 ? 2400 : 200;
          esp.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 0.00015 * dt; pon(o.n, o.x, o.y); o.n.setAttribute("opacity", o.vida > 0 ? 0.9 : 0); } });
          dibuja(t);
        });
      },
    };
  }

  // 4 · Florida, 2000: los puntos de los condados caen en el pizarrón; Palm Beach salta arriba, Miami-Dade llega solo a la derecha, y la pendiente cambia de verdad.
  function escFlorida(pre, modo) {
    const fin = modo === "despues";
    const PTS = [[34, 262], [115, 570], [177, 789], [176, 836], [152, 650], [184, 1010], [134, 446], [90, 538], [83, 305], [106, 305], [57, 272], [55, 563], [68, 570], [12, 90], [40, 186], [5, 65], [30, 270]]; // miles de votos por Bush, votos por Buchanan
    const X = (b) => 64 + (b / 300) * 84, Y = (v) => 58 - (v / 3600) * 46;
    const puntos = PTS.map(([b, v], i) => `<rect class="fp" data-i="${i}" x="${(X(b) - 1).toFixed(1)}" y="${(Y(v) - 1).toFixed(1)}" width="2" height="2" fill="${T("crema")}" opacity="0"/>`).join("");
    const boleta = caja(8, 20, 34, 30, T("papel"), T("blanco"), T("papel-sombra")) + [0, 1, 2, 3, 4].map((i) => R(11, 24 + i * 5, 10, 2, T("papel-sombra")) + R(29, 26 + i * 5, 10, 2, T("papel-sombra")) + R(24, 25 + i * 5, 2, 2, T("tinta"))).join("") + `<rect class="hoyo" x="24" y="35" width="2" height="2" fill="${T("salsa")}" opacity="0"/>`;
    const svg = capas({
      defs: pat(`${pre}-mu`, T("anil-gris"), T("gris"), 3),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`),
      medio: boleta + caja(58, 6, 96, 58, T("tinta"), T("madera"), T("cafe")) + R(64, 58, 86, 1, T("crema-suave")) + R(64, 10, 1, 48, T("crema-suave")) + puntos + `<rect class="pb" x="${X(152.8) - 1.5}" y="${Y(3407) - 1.5}" width="3" height="3" fill="${T("salsa")}" opacity="0"/><rect class="dd" x="${X(289.5) - 1.5}" y="${Y(561) - 1.5}" width="3" height="3" fill="${T("comal")}" opacity="0"/><line class="recta" x1="64" y1="58" x2="150" y2="58" stroke="${T("comal-claro")}" stroke-width="1" opacity="${fin ? 1 : 0}"/>`,
      frente: R(-20, 74, 200, 30, T("suelo")) + R(-20, 74, 200, 1, T("pared")) + `<g class="sujeto">${persona(pre + "-v", PAL2.anil)}</g>` + `<g class="tk">${caja(72, 64, 72, 10, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="108" y="71" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">${fin ? "PENDIENTE ..." : "67 CONDADOS"}</text></g>`,
      etiqueta: "FLORIDA 2000",
    });
    // Pendientes calculadas con los 67 condados (votos por Buchanan por cada 1,000 por Bush).
    const ESTADOS = [["todos", 4.9, "PENDIENTE 4.9"], ["sinPB", 3.5, "SIN P.BEACH 3.5"], ["sinDD", 6.4, "SIN M.DADE 6.4"], ["todos", 4.9, "LOS DOS JALAN"]];
    return {
      svg,
      iniciar(el, E) {
        const v = animarPersona(el, pre + "-v", 30, 46), fps = [...el.querySelectorAll(".fp")], pb = el.querySelector(".pb"), dd = el.querySelector(".dd"), recta = el.querySelector(".recta"), tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt"), hoyo = el.querySelector(".hoyo");
        let pend = 0, meta = 4.9;
        const traza = () => { const a = 45; recta.setAttribute("y1", Y(a).toFixed(1)); recta.setAttribute("y2", Y(a + pend * 300).toFixed(1)); };
        if (REDUCIR) { v.paso(0, 16); fps.forEach((p) => p.setAttribute("opacity", 1)); pb.setAttribute("opacity", 1); dd.setAttribute("opacity", 1); pend = 4.9; traza(); rotulo(tkt, fin ? "PENDIENTE 4.9" : "67 CONDADOS"); return; }
        let k = 0;
        const estado = (n) => async () => { const [, p, s] = ESTADOS[n]; meta = p; rotulo(tkt, s); pb.setAttribute("opacity", n === 1 ? 0.25 : 1); dd.setAttribute("opacity", n === 2 ? 0.25 : 1); if (n === 3) { await golpe(tk, { escena: E, alto: 8 }); v.reaccion("!"); } else pop(tk); };
        const g = guion([
          [1400, () => { v.ir(18); hoyo.setAttribute("opacity", 1); pop(hoyo); }],
          [2600, () => { fps.forEach((p, i) => setTimeout(() => { p.setAttribute("opacity", 1); pop(p); }, i * 110)); meta = 4.9; }],
          [1500, async () => { pb.setAttribute("opacity", 1); await golpe(pb, { escena: E, alto: 8 }); v.reaccion("?"); }],
          [1500, () => { dd.setAttribute("opacity", 1); pop(dd); }],
          ...(fin ? [[2000, estado(0)], [2600, estado(1)], [2600, estado(2)], [3200, estado(3)]] : [[2600, () => { v.reaccion("?"); }]]),
          [800, () => { fps.forEach((p) => p.setAttribute("opacity", 0)); pb.setAttribute("opacity", 0); dd.setAttribute("opacity", 0); hoyo.setAttribute("opacity", 0); rotulo(tkt, fin ? "PENDIENTE ..." : "67 CONDADOS"); v.ir(30); }],
        ]);
        E.loop((t, dt) => { v.paso(t, dt); g(dt); pend += (meta - pend) * Math.min(1, dt / 400); traza(); k += dt; });
      },
    };
  }

  const FABRICAS = { tokio: (m) => escTokio("n1" + m[0], m), cambridge: (m) => escCambridge("n2" + m[0], m), draupner: (m) => escDraupner("n3" + m[0], m), florida: (m) => escFlorida("n4" + m[0], m) };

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
