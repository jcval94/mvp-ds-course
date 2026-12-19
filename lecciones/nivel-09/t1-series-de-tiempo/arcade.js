// Capa arcade de «Series de tiempo»: Noroeste 1974, Londres 1952, Asheville 1948, Francia 2003.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor copiado del patrón N3·T3 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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

  // ---------- escenas de Series de tiempo ----------
  const pal = {
    ingeniero: { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), sombrero: T("ventana"), sombreroLuz: T("blanco") },
    oficinista: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro"), sombrero: T("tinta"), sombreroLuz: T("gris") },
    vendedor: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe"), sombrero: T("blanco"), sombreroLuz: T("crema") },
    doctora: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("papel-sombra"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe-oscuro") },
  };
  const MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

  // 1 · Noroeste de EE. UU.: dos torres de enfriamiento crecen junto a un tablero de demanda que se duplica.
  // "antes": las torres suben y el tablero termina en «?». "despues": la demanda real se aplana, la obra se detiene y cae el letrero.
  function planta(pre, modo) {
    const fin = modo === "despues";
    const cl = cielo(pre, T("cielo"), T("morado-claro"), 0, 50);
    const lomas = pat(`${pre}-lo`, T("gris"), T("anil-gris"), 3);
    let torres = "";
    [[18, "a"], [48, "b"]].forEach(([x0, k]) => {
      for (let i = 0; i < 12; i++) { const w = 22 - Math.round(Math.abs(i - 7) * 0.9), x = x0 + (24 - w) / 2; torres += R(x, 72 - i * 3, w, 3, i % 2 ? T("piedra") : T("piedra-oscura"), `class="t${k}" data-i="${i}" opacity="0"`); }
    });
    const grua = `<g class="grua">${R(82, 20, 2, 54, T("comal"))}${R(64, 20, 34, 2, T("comal"))}${R(96, 22, 1, 10, T("tinta"))}${R(94, 32, 5, 3, T("gris"))}</g>`;
    let barras = ""; for (let i = 0; i < 5; i++) barras += R(112 + i * 8, 48, 6, 0, T("vidrio"), `class="dm" data-i="${i}"`);
    const tablero = `${R(108, 10, 46, 42, T("panel"))}${R(108, 10, 46, 1, T("anil-gris"))}${R(108, 51, 46, 1, T("sombra"))}${txt(131, 17, "DEMANDA", T("comal-claro"), 3, 'text-anchor="middle"')}${barras}<text class="dq" x="148" y="44" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("salsa")}" opacity="0">?</text>`;
    const letrero = fin ? `<g class="letrero" opacity="0">${R(20, 30, 56, 14, T("papel"))}${R(20, 30, 56, 1, T("blanco"))}${R(20, 43, 56, 1, T("papel-sombra"))}${txt(48, 39.5, "WHOOPS", T("salsa"), 5, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${cl.defs}${lomas}</defs>
      <g class="capa" data-f="0.3">${cl.rects}${R(130, 6, 2, 2, T("crema"))}${R(20, 8, 1, 1, T("crema"))}${R(60, 4, 1, 1, T("crema"))}</g>
      <g class="capa" data-f="0.6">${R(-20, 50, 200, 26, `url(#${pre}-lo)`)}${R(-20, 70, 200, 6, T("anil"), 'opacity=".6"')}${tablero}</g>
      <g class="capa" data-f="1">${R(-20, 75, 200, 15, T("suelo"))}${R(-20, 75, 200, 1, T("pared"))}${torres}${grua}
        <g class="sujeto">${persona(pre + "-p", pal.ingeniero)}</g>${letrero}</g>
      ${etiqueta(4, 80, "NOROESTE 1974", 60)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 86, 47);
        const ta = [...el.querySelectorAll(".ta")], tb = [...el.querySelectorAll(".tb")], dm = [...el.querySelectorAll(".dm")];
        const dq = el.querySelector(".dq"), grua = el.querySelector(".grua"), letrero = el.querySelector(".letrero");
        // demanda que se duplica cada 10 años (alturas 4, 8, 16, 32); en "despues" la real se queda abajo de la promesa
        const prom = [3, 5, 9, 17, 32], real = [3, 5, 9, 13, 15];
        let k = 0, t0 = 700, fase = "sube";
        const pinta = (alts, n) => dm.forEach((b, i) => { const h = i < n ? alts[i] : 0; b.setAttribute("y", 49 - h); b.setAttribute("height", h); });
        if (REDUCIR) { p.paso(0, 16); ta.concat(tb).forEach((x) => x.setAttribute("opacity", +x.dataset.i < (fin ? 6 : 12) ? 1 : 0)); pinta(fin ? real : prom, fin ? 5 : 4); if (!fin) dq.setAttribute("opacity", 1); else letrero.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          t0 -= dt;
          if (fase === "sube" && t0 < 0) {
            const tope = fin ? 7 : 12;
            if (k < tope) { [ta[k], tb[k]].forEach((x) => { x.setAttribute("opacity", 1); pop(x); }); grua.setAttribute("transform", `translate(${k % 2 ? -1 : 0} 0)`); if (k % 3 === 0) p.ir(k % 2 ? 70 : 92); if (k % 3 === 2) { const n = Math.min(5, Math.floor(k / 3) + 2); pinta(prom, fin ? Math.min(n, 3) : Math.min(n, 4)); } k++; t0 = 420; }
            else {
              if (fin) { pinta(real, 5); dm.slice(3).forEach((b) => b.setAttribute("fill", T("salsa"))); golpe(letrero, { escena: E, alto: 10 }); p.reaccion("!"); }
              else { pinta(prom, 4); dq.setAttribute("opacity", 1); pop(dq); p.reaccion("?"); }
              fase = "espera"; t0 = 3200;
            }
          } else if (fase === "espera" && t0 < 0) {
            ta.concat(tb).forEach((x) => x.setAttribute("opacity", 0)); pinta(prom, 0); dm.forEach((b) => b.setAttribute("fill", T("vidrio")));
            dq.setAttribute("opacity", 0); if (letrero) letrero.style.opacity = 0; k = 0; fase = "sube"; t0 = 700;
          }
        });
      },
    };
  }

  // 2 · Londres, diciembre de 1952: chimeneas, niebla que llega y se va, y un tablero de muertes por semana.
  // "antes": la niebla se va y las semanas siguientes quedan en gris con «?». "despues": las barras siguen altas en enero y febrero.
  function niebla(pre, modo) {
    const fin = modo === "despues";
    const bruma = pat(`${pre}-b1`, "", T("crema-suave"), 6) + pat(`${pre}-b2`, "", T("crema-suave"), 3);
    let casas = "";
    [[-6, 30, 22], [14, 24, 18], [30, 34, 20], [48, 28, 16], [62, 22, 24]].forEach(([x, y, w], i) => { casas += R(x, y, w, 76 - y, i % 2 ? T("ladrillo") : T("cafe")) + R(x + 4, y - 6, 3, 6, T("cafe-oscuro")) + R(x + w - 7, y - 6, 3, 6, T("cafe-oscuro")); for (let v = 0; v < 3; v++) casas += R(x + 3 + v * 6, y + 8, 3, 4, T("ventana"), 'class="vt" opacity=".8"'); });
    let humo = ""; for (let i = 0; i < 8; i++) humo += R(0, 0, 3, 2, T("gris"), 'class="hu" opacity=".7"');
    let barras = ""; for (let i = 0; i < 12; i++) barras += R(98 + i * 4.5, 52, 3, 0, T("comal"), `class="sm" data-i="${i}"`);
    const tablero = `${R(94, 10, 60, 46, T("panel"))}${R(94, 10, 60, 1, T("anil-gris"))}${R(94, 55, 60, 1, T("sombra"))}${txt(124, 17, "MUERTES/SEMANA", T("comal-claro"), 2.6, 'text-anchor="middle"')}${R(97, 52, 54, 1, T("crema-suave"))}${barras}${txt(98, 28, "DIC", T("crema-suave"), 2.4)}${txt(116, 28, "ENE", T("crema-suave"), 2.4)}${txt(134, 28, "FEB", T("crema-suave"), 2.4)}<text class="nq" x="138" y="46" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("salsa")}" opacity="0">?</text>`;
    const farol = R(84, 40, 2, 36, T("tinta")) + R(81, 36, 8, 5, T("tinta")) + `<g class="foco">${R(82, 37, 6, 3, T("luz"))}</g>`;
    const svg = `<defs>${bruma}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("anil-gris"))}${R(-20, -10, 200, 30, T("gris"))}</g>
      <g class="capa" data-f="0.6">${casas}${humo}${tablero}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${farol}
        <g class="sujeto">${persona(pre + "-p", pal.oficinista)}</g></g>
      <g class="neblina" opacity="0">${R(-20, -10, 110, 100, `url(#${pre}-b1)`)}${R(-20, 20, 110, 70, `url(#${pre}-b2)`)}</g>
      <g class="cal">${R(4, 4, 26, 10, T("papel"))}${R(4, 4, 26, 2, T("salsa"))}<text class="ct" x="17" y="12.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("tinta")}">5 DIC</text></g>
      ${etiqueta(4, 80, "LONDRES 1952", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 70, 48);
        const sm = [...el.querySelectorAll(".sm")], ct = el.querySelector(".ct"), neb = el.querySelector(".neblina"), nq = el.querySelector(".nq");
        const humo = [...el.querySelectorAll(".hu")].map((h, i) => ({ h, x: [-2, 18, 34, 52, 66, 10, 26, 58][i], y: 20, v: rnd(0.005, 0.01) }));
        // semanas simuladas: base 4 px; pico de la niebla en la semana 1; "despues" deja el exceso por semanas
        const conEfecto = [5, 22, 12, 9, 8, 8, 7, 7, 6, 6, 5, 5], sinVer = [5, 22, 8];
        const etiquetas = ["5 DIC", "9 DIC", "20 DIC", "1 ENE", "10 ENE", "20 ENE", "1 FEB", "10 FEB", "20 FEB", "28 FEB", "MAR", "MAR"];
        let k = 0, t0 = 800, fase = "semanas";
        if (REDUCIR) { p.paso(0, 16); sm.forEach((b, i) => { const h = fin ? conEfecto[i] : i < 3 ? sinVer[i] : 3; b.setAttribute("y", 52 - h); b.setAttribute("height", h); if (!fin && i >= 3) b.setAttribute("fill", T("gris")); }); if (!fin) nq.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          humo.forEach((o) => { o.y -= o.v * dt; if (o.y < 2) o.y = 20; o.h.setAttribute("x", Math.round(o.x + Math.sin((t + o.x * 50) / 600) * 2)); o.h.setAttribute("y", Math.round(o.y)); });
          const nebOp = k === 0 || k === 1 ? Math.min(0.95, (+neb.getAttribute("opacity") || 0) + dt / 1500) : Math.max(0, (+neb.getAttribute("opacity") || 0) - dt / 1200);
          neb.setAttribute("opacity", nebOp.toFixed(2));
          t0 -= dt;
          if (fase === "semanas" && t0 < 0) {
            if (k < sm.length) {
              const h = fin ? conEfecto[k] : k < 3 ? sinVer[k] : 3;
              sm[k].setAttribute("y", 52 - h); sm[k].setAttribute("height", h); sm[k].setAttribute("fill", !fin && k >= 3 ? T("gris") : T("comal")); pop(sm[k]);
              ct.textContent = etiquetas[k]; if (k === 1) p.reaccion("!"); if (k === 3) p.ir(54);
              k++; t0 = k < 3 ? 1300 : 520;
            } else { if (!fin) { nq.setAttribute("opacity", 1); pop(nq); p.reaccion("?"); } else { E.sacudir(1); p.reaccion("!"); } fase = "espera"; t0 = 3000; }
          } else if (fase === "espera" && t0 < 0) { sm.forEach((b) => b.setAttribute("height", 0)); nq.setAttribute("opacity", 0); k = 0; ct.textContent = "5 DIC"; p.ir(70); fase = "semanas"; t0 = 800; }
        });
      },
    };
  }

  // 3 · Asheville, 1948: carrito de helados bajo el sol y un tablero con dos curvas que suben y bajan con los meses.
  // "antes": las dos curvas suben juntas hasta agosto y aparece «?». "despues": llega la dieta, las dos bajan en otoño… y al otro verano la polio vuelve a subir.
  function verano(pre, modo) {
    const fin = modo === "despues";
    const cl = cielo(pre, T("vidrio"), T("anil"), 0, 40);
    const carrito = R(18, 56, 30, 14, T("blanco")) + R(18, 56, 30, 2, T("crema")) + R(20, 60, 26, 4, T("rosa")) + txt(33, 63.5, "HELADOS", T("blanco"), 2.4, 'text-anchor="middle"') + R(22, 70, 6, 6, T("tinta")) + R(40, 70, 6, 6, T("tinta")) + R(31, 40, 2, 16, T("gris")) + R(20, 36, 26, 5, T("salsa")) + R(20, 36, 26, 1, T("salsa-clara"));
    const tablero = `${R(78, 8, 76, 48, T("panel"))}${R(78, 8, 76, 1, T("anil-gris"))}${R(78, 55, 76, 1, T("sombra"))}${R(82, 50, 68, 1, T("crema-suave"))}<g class="pts"></g>${txt(82, 14, "HELADO", T("comal-claro"), 2.6)}${txt(116, 14, "POLIO", T("salsa-clara"), 2.6)}<text class="mt" x="148" y="14" text-anchor="end" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("crema")}">ENE</text><text class="vq" x="140" y="34" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("salsa")}" opacity="0">?</text>`;
    const dieta = fin ? `<g class="dieta" opacity="0">${R(48, 14, 28, 12, T("papel"))}${R(48, 14, 28, 1, T("blanco"))}${txt(62, 22, "DIETA", T("salsa"), 3.4, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${cl.defs}</defs>
      <g class="capa" data-f="0.3">${cl.rects}<g class="sol">${R(54, 6, 10, 10, T("ventana"))}${R(56, 4, 6, 14, T("ventana"))}${R(52, 8, 14, 6, T("ventana"))}</g></g>
      <g class="capa" data-f="0.6">${R(-20, 40, 200, 36, T("ladrillo"))}${R(-20, 40, 200, 2, T("cafe"))}${tablero}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("arena"))}${R(-20, 76, 200, 1, T("piedra"))}${carrito}
        <g class="sujeto">${persona(pre + "-p", pal.vendedor)}</g>${dieta}</g>
      ${etiqueta(4, 80, "ASHEVILLE 1948", 60)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 50, 48);
        const pts = el.querySelector(".pts"), mt = el.querySelector(".mt"), vq = el.querySelector(".vq"), dieta = el.querySelector(".dieta"), sol = el.querySelector(".sol");
        const NS = "http://www.w3.org/2000/svg";
        // estacionalidad simulada: las dos curvas siguen al calor (pico en agosto); nada causa nada
        const calor = (m) => 0.5 - 0.5 * Math.cos(((m - 1.5) / 12) * 2 * Math.PI);
        let m = 0, t0 = 500, fase = "meses";
        const tope = fin ? 24 : 8;
        const punto = (i, v, c) => { const r = document.createElementNS(NS, "rect"); r.setAttribute("x", 83 + i * 2.8); r.setAttribute("y", Math.round(49 - v * 30)); r.setAttribute("width", 2); r.setAttribute("height", 2); r.setAttribute("fill", c); pts.appendChild(r); return r; };
        const dibuja = (i) => { const c = calor(i % 12); punto(i, 0.15 + 0.75 * c + rnd(-0.04, 0.04) - (fin && i >= 7 && i < 12 ? 0.08 : 0), T("comal-claro")); punto(i, 0.05 + 0.6 * c * c + rnd(-0.03, 0.03), T("salsa-clara")); };
        if (REDUCIR) { p.paso(0, 16); for (let i = 0; i < tope; i++) dibuja(i); mt.textContent = MESES[(tope - 1) % 12]; if (!fin) vq.setAttribute("opacity", 1); else dieta.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          sol.setAttribute("transform", `translate(0 ${Math.round(6 - calor(m % 12) * 6)})`);
          t0 -= dt;
          if (fase === "meses" && t0 < 0) {
            if (m < tope) { dibuja(m); mt.textContent = MESES[m % 12] + (m >= 12 ? " 49" : ""); if (fin && m === 7) { golpe(dieta, { escena: E, alto: 8 }); p.reaccion("!"); p.ir(30); } if (fin && m === 18) p.reaccion("?"); m++; t0 = 420; }
            else { if (!fin) { vq.setAttribute("opacity", 1); pop(vq); p.reaccion("?"); } fase = "espera"; t0 = 3000; }
          } else if (fase === "espera" && t0 < 0) { pts.replaceChildren(); vq.setAttribute("opacity", 0); if (dieta) dieta.style.opacity = 0; m = 0; p.ir(50); fase = "meses"; t0 = 500; }
        });
      },
    };
  }

  // 4 · Francia, agosto de 2003: techos de zinc, un termómetro que sube y una pantalla con la línea de muertes contra la banda esperada.
  // "antes": la línea se dibuja hasta el 8 de agosto y aparece «?». "despues": la línea se dispara muy por encima de la banda y suena la alarma.
  function calor(pre, modo) {
    const fin = modo === "despues";
    const cl = cielo(pre, T("naranja"), T("comal-claro"), 0, 46);
    let techos = ""; for (let i = 0; i < 6; i++) { const x = -4 + i * 16, y = 46 + (i % 3) * 4; techos += R(x, y, 16, 30, i % 2 ? T("piedra") : T("arena")) + R(x - 1, y - 4, 18, 4, T("anil-gris")) + R(x + 5, y + 8, 4, 6, T("ventana-noche")) + R(x + 11, y - 8, 2, 4, T("ladrillo")); }
    const termo = R(4, 10, 6, 30, T("blanco")) + R(5, 11, 4, 28, T("crema-suave")) + `<rect class="mercurio" x="5" y="38" width="4" height="1" fill="${T("salsa")}"/>` + R(3, 38, 8, 6, T("salsa"));
    const pantalla = `${R(76, 6, 78, 46, T("panel"))}${R(76, 6, 78, 1, T("anil-gris"))}${R(76, 51, 78, 1, T("sombra"))}${txt(80, 12, "MUERTES POR DIA", T("comal-claro"), 2.6)}${R(80, 32, 70, 8, T("anil-gris"), 'opacity=".45"')}${txt(150, 46, "ESPERADO", T("crema-suave"), 2.2, 'text-anchor="end"')}<path class="linea" d="" fill="none" stroke="${T("comal-claro")}" stroke-width="1.2"/><text class="cq" x="140" y="24" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("salsa")}" opacity="0">?</text><g class="alarma" opacity="0">${R(118, 14, 32, 9, T("salsa"))}${txt(134, 20.5, "ALERTA", T("blanco"), 3, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${cl.defs}</defs>
      <g class="capa" data-f="0.3">${cl.rects}${R(40, 8, 10, 10, T("ventana"))}</g>
      <g class="capa" data-f="0.6">${techos}${pantalla}${termo}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("piedra-oscura"))}${R(-20, 76, 200, 1, T("piedra"))}
        <g class="sujeto">${persona(pre + "-p", pal.doctora)}</g></g>
      <g class="cal">${R(14, 4, 24, 10, T("papel"))}${R(14, 4, 24, 2, T("salsa"))}<text class="ct" x="26" y="12.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("tinta")}">1 AGO</text></g>
      ${etiqueta(4, 80, "FRANCIA 2003", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 100, 47);
        const linea = el.querySelector(".linea"), cq = el.querySelector(".cq"), al = el.querySelector(".alarma"), ct = el.querySelector(".ct"), mer = el.querySelector(".mercurio");
        // forma simulada: dentro de la banda hasta el día 4, luego sube y vuelve hacia el día 19
        const exceso = (d) => d < 4 ? 0 : d <= 12 ? (d - 3) / 9 : d <= 19 ? (19 - d) / 7 : 0;
        const tope = fin ? 24 : 8;
        let d = 1, t0 = 300, fase = "dias", path = "", parp = 0;
        const y = (dd) => Math.round(36 - exceso(dd) * 24 + rnd(-1.5, 1.5));
        const sigue = () => { path += (path ? "L" : "M") + (80 + (d - 1) * 3) + "," + y(d); linea.setAttribute("d", path); ct.textContent = d + " AGO"; const h = Math.round(6 + Math.min(1, d / 12) * 20 - (d > 14 ? (d - 14) * 1.5 : 0)); mer.setAttribute("y", 39 - h); mer.setAttribute("height", h); };
        if (REDUCIR) { p.paso(0, 16); for (d = 1; d <= tope; d++) sigue(); if (fin) al.setAttribute("opacity", 1); else cq.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          if (fase === "alarma") { parp -= dt; if (parp < 0) { parp = 300; al.style.opacity = al.style.opacity === "1" ? "0.3" : "1"; } }
          t0 -= dt;
          if (fase === "dias" && t0 < 0) {
            if (d <= tope) { sigue(); if (fin && d === 10) { p.reaccion("!"); E.sacudir(1); p.ir(84); fase = "dias"; } d++; t0 = 360; }
            else if (fin) { fase = "alarma"; t0 = 3400; golpe(al, { escena: E, alto: 6 }); }
            else { cq.setAttribute("opacity", 1); pop(cq); p.reaccion("?"); fase = "espera"; t0 = 3000; }
          } else if ((fase === "espera" || fase === "alarma") && t0 < 0) { path = ""; linea.setAttribute("d", ""); cq.setAttribute("opacity", 0); al.style.opacity = "0"; d = 1; p.ir(100); fase = "dias"; t0 = 300; }
        });
      },
    };
  }

  const FABRICAS = { planta: (m) => planta("e1" + m[0], m), niebla: (m) => niebla("e2" + m[0], m), verano: (m) => verano("e3" + m[0], m), calor: (m) => calor("e4" + m[0], m) };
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
