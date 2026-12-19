// Capa arcade de «Nivel 12 · Empaquetado y entornos». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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


  // ---------- escenas de Empaquetado y entornos ----------
  const pal = {
    bodega: { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), sombrero: T("oro"), sombreroLuz: T("luz") },
    grua: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro"), sombrero: T("comal"), sombreroLuz: T("comal-claro") },
    tecnico: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
  };

  // 1 · Bodega de paquetes: por la banda llegan versiones.
  // "antes": llega una caja nueva envuelta, sin abrir. "despues": la caja se abre y la terminal se llena de LIBERTY.
  function npm(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("ladrillo"), T("cafe"), 4);
    let cajas = ""; ["1.3.3", "1.4.0", "1.4.0"].forEach((v, i) => (cajas += `<g class="cj">${R(0, 0, 18, 12, T("madera-clara"))}${R(0, 0, 18, 2, T("madera"))}${txt(9, 9, v, T("tinta"), 2.6, 'text-anchor="middle"')}</g>`));
    const nueva = `<g class="nvpos"><g class="nv">${R(0, 0, 18, 12, T("salsa"))}${R(8, 0, 2, 12, T("oro"))}${R(0, 5, 18, 2, T("oro"))}${txt(9, -2, "1.4.?", T("comal-claro"), 2.6, 'text-anchor="middle"')}</g></g>`;
    const terminal = R(100, 10, 54, 36, T("traje")) + R(102, 12, 50, 32, T("negro")) + `<g class="tl">${[0, 1, 2, 3, 4].map((i) => `<text class="tx" x="104" y="${18 + i * 6}" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("comal-claro")}">$ npm install</text>`).join("")}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(4, 8, 40, 30, T("madera"))}${R(6, 10, 36, 26, T("cafe-oscuro"))}${txt(24, 25, "npm", T("crema"), 4, 'text-anchor="middle"')}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${R(0, 58, 96, 4, T("gris"))}${R(0, 62, 96, 2, T("traje"))}${cajas}${nueva}${terminal}
        <g class="sujeto">${persona(pre + "-p", pal.bodega)}</g></g>
      ${etiqueta(4, 80, "ENERO 2022", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 108, 48); p.st.dir = -1;
        const cj = [...el.querySelectorAll(".cj")], nv = el.querySelector(".nv"), nvpos = el.querySelector(".nvpos"), tx = [...el.querySelectorAll(".tx")];
        const ZALGO = ["LIBERTY LIBERTY", "L̷I̷B̷E̷R̷T̷Y̷", "LIBERTY LIBERTY", "ẞ#%&LIBERTY", "LIBERTY LIBERTY"];
        let x = -20, t0 = 0, fase = "banda", k = 0;
        const colocar = () => { cj.forEach((c, i) => c.setAttribute("transform", `translate(${Math.round(x + i * 24)} 46)`)); nvpos.setAttribute("transform", `translate(${Math.round(x + 72)} 46)`); };
        if (REDUCIR) { p.paso(0, 16); x = 0; colocar(); if (fin) tx.forEach((t, i) => { t.textContent = ZALGO[i]; t.setAttribute("fill", T("salsa")); }); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "banda") { x += dt * 0.012; colocar(); if (x > 4) { fase = "llega"; t0 = 700; p.ir(92); } }
          else if (fase === "llega" && t0 < 0) { golpe(nv, { escena: E, alto: 8 }); p.reaccion(fin ? "!" : "?"); fase = fin ? "abre" : "fin"; t0 = fin ? 600 : 2800; }
          else if (fase === "abre" && t0 < 0) { const s = tx[k % 5]; s.textContent = ZALGO[(k + 1) % 5]; s.setAttribute("fill", T("salsa")); pop(s); k++; t0 = 160; if (k > 24) { E.sacudir(1); fase = "fin"; t0 = 2200; } }
          else if (fase === "fin" && t0 < 0) { tx.forEach((s) => { s.textContent = "$ npm install"; s.setAttribute("fill", T("comal-claro")); }); x = -20; k = 0; p.ir(108); fase = "banda"; }
        });
      },
    };
  }

  // 2 · Puerto de noche: la grúa carga contenedores con nombres conocidos.
  // "antes": se cargan tomcat y mysql. "despues": de cada uno salen monedas hacia una cartera.
  function puerto(pre, modo) {
    const fin = modo === "despues";
    const c1 = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 50);
    const NOMS = ["tomcat", "mysql", "tomcat11", "kk"], COL = ["salsa", "anil", "comal", "teal"];
    let conts = ""; NOMS.forEach((n, i) => { const x = 8 + i * 30; conts += `<g class="ct" opacity="0">${R(x, 52, 26, 14, COL[i] === "teal" ? "var(--teal)" : T(COL[i]))}${[4, 9, 14, 19].map((d) => R(x + d, 54, 1, 10, T("sombra"), 'opacity=".35"')).join("")}${txt(x + 13, 61, n, T("crema"), 2.4, 'text-anchor="middle"')}</g>`; });
    let monedas = ""; for (let i = 0; i < 8; i++) monedas += R(0, 0, 3, 3, T("oro"), 'class="mo" opacity="0"');
    const grua = R(130, 4, 3, 72, T("comal")) + R(60, 4, 76, 3, T("comal")) + R(96, 7, 1, 20, T("gris")) + `<g class="gancho">${R(92, 26, 9, 3, T("gris"))}</g>`;
    const cartera = fin ? `<g class="cart">${R(140, 30, 16, 12, T("cafe"))}${R(140, 30, 16, 3, T("cafe-oscuro"))}<text class="cn" x="148" y="50" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("oro")}">0 XMR</text></g>` : "";
    const svg = `<defs>${c1.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${c1.rects}</g>
      <g class="capa" data-f="0.7">${grua}</g>
      <g class="capa" data-f="1">${R(-20, 66, 200, 24, T("ventana-noche"))}${R(-20, 66, 200, 2, T("anil-gris"))}${R(0, 66, 128, 4, T("piedra-oscura"))}${conts}${monedas}${cartera}
        <g class="sujeto">${persona(pre + "-p", pal.grua)}</g></g>
      ${etiqueta(4, 80, "DOCKER HUB 2017", 64)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 110, 38); p.st.dir = -1;
        const cts = [...el.querySelectorAll(".ct")], mos = [...el.querySelectorAll(".mo")], cn = el.querySelector(".cn");
        let k = 0, t0 = 600, fase = "carga", xmr = 0;
        const vuelo = mos.map(() => ({ on: false, x: 0, y: 0, u: 0 }));
        if (REDUCIR) { p.paso(0, 16); cts.forEach((c) => c.setAttribute("opacity", 1)); if (fin) cn.textContent = "544 XMR"; return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "carga" && t0 < 0) { cts[k].setAttribute("opacity", 1); golpe(cts[k], { escena: E, alto: 10 }); k++; t0 = 700; if (k === 4) { p.reaccion(fin ? "!" : "…"); fase = fin ? "mina" : "fin"; t0 = fin ? 4800 : 2600; } }
          else if (fase === "mina") {
            vuelo.forEach((v, i) => {
              if (!v.on && Math.random() < 0.04) Object.assign(v, { on: true, x: 20 + (i % 4) * 30, y: 52, u: 0 });
              if (v.on) { v.u += dt / 900; const x = v.x + (146 - v.x) * v.u, y = v.y - Math.sin(v.u * Math.PI) * 26 + (34 - v.y) * v.u; mos[i].setAttribute("x", Math.round(x)); mos[i].setAttribute("y", Math.round(y)); mos[i].setAttribute("opacity", 1); if (v.u >= 1) { v.on = false; mos[i].setAttribute("opacity", 0); xmr = Math.min(544, xmr + 17); cn.textContent = xmr + " XMR"; } }
            });
            if (t0 < 0) { mos.forEach((m) => m.setAttribute("opacity", 0)); cts.forEach((c) => { c.style.opacity = 0; }); E.sacudir(1); fase = "fin"; t0 = 2000; }
          } else if (fase === "fin" && t0 < 0) { cts.forEach((c) => { c.setAttribute("opacity", 0); c.style.opacity = ""; }); vuelo.forEach((v) => (v.on = false)); xmr = 0; if (cn) cn.textContent = "0 XMR"; k = 0; fase = "carga"; t0 = 600; }
        });
      },
    };
  }

  // 3 · Fábrica de software: código → compilación → cajas selladas.
  // "antes": salen cajas con el sello. "despues": una mano cambia una pieza en la máquina y las cajas salen selladas, pero rojas por dentro.
  function fabrica(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("pared"), T("gris"), 3);
    const maquina = R(52, 28, 40, 30, T("tinta")) + R(52, 28, 40, 2, T("gris")) + R(58, 34, 28, 10, T("negro")) + `<text class="lg" x="72" y="41" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="var(--lime)">BUILD</text>` + R(60, 48, 6, 4, T("comal")) + R(78, 48, 6, 4, T("anil"));
    const fuente = R(6, 30, 24, 26, T("papel")) + [0, 1, 2, 3, 4].map((i) => R(9, 34 + i * 4, 16 - (i % 2) * 5, 1, T("tinta"))).join("") + txt(18, 62, "FUENTE", T("crema"), 2.4, 'text-anchor="middle"');
    let cajas = ""; for (let i = 0; i < 4; i++) cajas += `<g class="bx" opacity="0">${R(0, 0, 12, 10, T("madera-clara"))}${R(0, 0, 12, 2, T("madera"))}<g class="dentro">${R(3, 3, 6, 5, T("madera"))}</g>${R(7, 5, 4, 4, T("oro"))}</g>`;
    const mano = fin ? `<g class="mano" opacity="0">${R(70, 14, 4, 14, T("negro"))}${R(68, 12, 8, 4, T("negro"))}${R(66, 26, 12, 4, T("salsa"))}</g>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 0, 200, 4, T("traje"))}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${R(30, 58, 130, 3, T("gris"))}${R(30, 61, 130, 2, T("traje"))}${fuente}${R(30, 42, 22, 2, T("anil-gris"))}${maquina}${cajas}${mano}
        <g class="sujeto">${persona(pre + "-p", pal.tecnico)}</g></g>
      ${etiqueta(4, 80, "AUSTIN 2020", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 33, 48);
        const bxs = [...el.querySelectorAll(".bx")].map((b) => ({ b, x: 92, on: false })), mano = el.querySelector(".mano");
        let t0 = 400, n = 0, fase = "produce";
        if (REDUCIR) { p.paso(0, 16); bxs.forEach((o, i) => { o.b.setAttribute("transform", `translate(${96 + i * 15} 47)`); o.b.setAttribute("opacity", 1); if (fin) o.b.querySelector(".dentro rect").setAttribute("fill", T("salsa")); }); if (mano) mano.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          bxs.forEach((o) => { if (o.on) { o.x = Math.min(o.x + dt * 0.02, 150); o.b.setAttribute("transform", `translate(${Math.round(o.x)} 47)`); } });
          if (fase === "produce" && t0 < 0) {
            if (fin && n === 1 && mano.getAttribute("opacity") === "0") { mano.setAttribute("opacity", 1); golpe(mano, { escena: E, alto: 6 }); }
            if (n < 4) { const o = bxs[n]; o.on = true; o.x = 92; o.b.setAttribute("opacity", 1); if (fin && n >= 1) o.b.querySelector(".dentro rect").setAttribute("fill", T("salsa")); pop(o.b.querySelector(".dentro")); n++; t0 = 900; }
            else { p.reaccion(fin ? "!" : "…"); fase = "fin"; t0 = 2800; }
          } else if (fase === "fin" && t0 < 0) { bxs.forEach((o) => { o.on = false; o.b.setAttribute("opacity", 0); o.b.querySelector(".dentro rect").setAttribute("fill", T("madera")); }); if (mano) mano.setAttribute("opacity", 0); n = 0; fase = "produce"; t0 = 400; }
        });
      },
    };
  }

  const FABRICAS = { npm: (m) => npm("b1" + m[0], m), puerto: (m) => puerto("b2" + m[0], m), fabrica: (m) => fabrica("b3" + m[0], m) };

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
