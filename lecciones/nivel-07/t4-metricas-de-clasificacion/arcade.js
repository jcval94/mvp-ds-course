// Capa arcade de «Métricas de clasificación»: Chicago 2021, Illinois 1988.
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

  // ---------- escenas de Métricas de clasificación ----------
  const pal = {
    policia: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), sombrero: T("traje"), sombreroLuz: T("anil-gris") },
    oficinista: { saco: T("madera-clara"), sacoLuz: T("piedra"), sacoSom: T("madera"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    novia: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("blanco"), pantSom: T("crema-suave"), pelo: T("cafe") },
    novio: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  const LIME = (s) => s.replace(/var\(--tq-lime-x\)/g, "var(--lime)");

  // 1 · Chicago de noche: un sensor en un poste oye estruendos; la patrulla llega a cada alerta.
  // "antes": cuenta alertas sin decir qué encontró. "despues": la patrulla casi siempre se va con «?» y el tablero marca 9 de 100.
  function chicago(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("noche"), T("cielo-bajo"), -10, 50);
    let edif = "", vent = "";
    [[0, 18, 30], [32, 26, 22], [56, 10, 26], [84, 30, 20], [106, 16, 30], [138, 24, 30]].forEach(([x, y, w]) => {
      edif += R(x, y, w, 76 - y, T("pared"));
      for (let yy = y + 4; yy < 66; yy += 7) for (let xx = x + 3; xx < x + w - 3; xx += 6) vent += R(xx, yy, 3, 4, Math.random() < 0.3 ? T("ventana") : T("ventana-noche"), 'class="vn"');
    });
    const poste = R(44, 30, 2, 46, T("gris")) + R(40, 28, 10, 5, T("tinta")) + R(41, 29, 8, 3, T("anil-gris")) + R(44, 29, 2, 1, T("salsa"), 'class="led"');
    let bangs = ""; for (let i = 0; i < 3; i++) bangs += `<g class="bang" opacity="0">${R(-3, -1, 7, 3, T("comal-claro"))}${R(-1, -3, 3, 7, T("comal-claro"))}${R(0, 0, 1, 1, T("blanco"))}</g>`;
    const auto = `<g class="auto">${R(0, 4, 26, 7, T("blanco"))}${R(4, 0, 16, 5, T("blanco"))}${R(6, 1, 5, 3, T("ventana-noche"))}${R(13, 1, 5, 3, T("ventana-noche"))}${R(0, 7, 26, 2, T("anil"))}${R(3, 10, 5, 4, T("negro"))}${R(18, 10, 5, 4, T("negro"))}${R(9, -2, 3, 2, T("salsa"), 'class="t1"')}${R(12, -2, 3, 2, T("anil"), 'class="t2"')}</g>`;
    const marca = `<g class="marca" opacity="0">${R(0, 0, 9, 9, T("panel"))}${texto("mt", 4.5, 7, "?", T("crema"), 6, 'text-anchor="middle"')}</g>`;
    const tablero = `${R(110, 4, 46, 20, T("panel"))}${R(110, 4, 46, 1, T("anil-gris"))}${R(110, 23, 46, 1, T("sombra"))}${txt(133, 10.5, fin ? "CON EVIDENCIA" : "ALERTAS", T("comal-claro"), 2.6, 'text-anchor="middle"')}${texto("cnt", 133, 19.5, "0", T("crema"), 4.6, 'text-anchor="middle"')}`;
    const svg = LIME(`<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}</g>
      <g class="capa" data-f="0.6">${edif}${vent}${tablero}</g>
      <g class="capa" data-f="1">${R(-20, 72, 200, 18, T("suelo"))}${R(-20, 72, 200, 1, T("pared"))}${R(-20, 80, 200, 1, T("crema-suave"), 'opacity=".25"')}${poste}${bangs}${auto}${marca}
        <g class="sujeto">${persona(pre + "-p", pal.policia)}</g></g>
      ${etiqueta(4, 80, "CHICAGO 2021", 52)}`);
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", -30, 44);
        const bangs = [...el.querySelectorAll(".bang")], auto = el.querySelector(".auto"), t1 = el.querySelector(".t1"), t2 = el.querySelector(".t2");
        const led = el.querySelector(".led"), cnt = el.querySelector(".cnt"), marca = el.querySelector(".marca"), mt = el.querySelector(".mt"), vn = [...el.querySelectorAll(".vn")];
        let fase = "espera", t0 = 900, ax = 180, meta = 80, alertas = 0, conEv = 0;
        const colocarAuto = () => auto.setAttribute("transform", `translate(${Math.round(ax)} 60)`);
        colocarAuto();
        if (REDUCIR) { p.paso(0, 16); cnt.textContent = fin ? "9 DE 100" : "16"; return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          const on = Math.floor(t / 180) % 2; t1.setAttribute("fill", on ? T("salsa") : T("sombra")); t2.setAttribute("fill", on ? T("sombra") : T("anil"));
          if (Math.random() < 0.01) { const v = vn[ri(0, vn.length - 1)]; v.setAttribute("fill", v.getAttribute("fill") === T("ventana") ? T("ventana-noche") : T("ventana")); }
          t0 -= dt;
          if (fase === "espera" && t0 < 0) {
            meta = ri(60, 120);
            bangs.forEach((b, i) => { b.setAttribute("transform", `translate(${meta + ri(-6, 10)} ${ri(30, 60)})`); setTimeout(() => { b.setAttribute("opacity", 1); pop(b); setTimeout(() => b.setAttribute("opacity", 0), 160); }, i * 200); });
            setTimeout(() => { led.setAttribute("fill", T("comal-claro")); E.destello(0.15); }, 600);
            fase = "llega"; t0 = 900;
          } else if (fase === "llega") {
            if (t0 < 0) { ax += (meta - ax) * Math.min(1, dt * 0.004); colocarAuto(); if (Math.abs(ax - meta) < 1) { p.st.x = meta - 6; p.ir(meta - 14); fase = "busca"; t0 = 1400; } }
          } else if (fase === "busca" && t0 < 0) {
            alertas++;
            const hay = fin && Math.random() < 0.091; if (hay) conEv++;
            mt.textContent = !fin ? "?" : hay ? "✓" : "·"; mt.setAttribute("fill", hay ? "var(--lime)" : T("crema"));
            marca.setAttribute("transform", `translate(${meta - 18} 30)`); marca.setAttribute("opacity", 1); pop(marca);
            p.reaccion(hay ? "!" : "?");
            if (fin) { cnt.textContent = alertas >= 100 ? "9 DE 100" : `${conEv} DE ${alertas}`; if (alertas >= 100) { golpe(cnt, { escena: E, alto: 6 }); alertas = 0; conEv = 0; } }
            else { cnt.textContent = alertas; pop(cnt); }
            fase = "sale"; t0 = 1300;
          } else if (fase === "sale" && t0 < 0) {
            marca.setAttribute("opacity", 0); led.setAttribute("fill", T("salsa")); p.st.x = -30; p.ir(-30);
            ax -= dt * 0.08; colocarAuto(); if (ax < -40) { ax = 180; colocarAuto(); fase = "espera"; t0 = ri(500, 1200); }
          }
        });
      },
    };
  }

  // 2 · Registro civil de Illinois, 1988: fila de parejas, laboratorio con tubos.
  // "antes": los tubos salen con «?». "despues": casi todos negativos, la fila se va al estado vecino y el letrero marca 8 de 70,846.
  function registro(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 4);
    let tubos = ""; for (let i = 0; i < 8; i++) tubos += `<g class="tubo" data-i="${i}">${R(8 + i * 5, 34, 3, 10, T("vidrio"), 'opacity=".7"')}${R(8 + i * 5, 39, 3, 5, T("salsa-clara"), 'class="liq"')}${R(7 + i * 5, 33, 5, 1, T("crema-suave"))}</g>`;
    const lab = R(4, 30, 44, 2, T("madera")) + R(4, 44, 44, 3, T("madera-clara")) + R(6, 47, 2, 29, T("madera")) + R(44, 47, 2, 29, T("madera")) + tubos + R(14, 20, 24, 8, T("panel")) + txt(26, 25.5, "LAB", T("comal-claro"), 3, 'text-anchor="middle"');
    const escritorio = R(84, 54, 40, 4, T("madera-clara")) + R(84, 58, 40, 18, T("madera")) + R(98, 6, 40, 9, T("panel")) + txt(118, 12.5, "LICENCIAS", T("comal-claro"), 3, 'text-anchor="middle"');
    const letrero = `<g class="letrero" opacity="0">${R(52, 18, 44, 20, T("panel"))}${R(52, 18, 44, 1, T("anil-gris"))}${R(52, 37, 44, 1, T("sombra"))}${txt(74, 25, "POSITIVOS", T("comal-claro"), 2.6, 'text-anchor="middle"')}${txt(74, 33.5, "8 / 70,846", T("crema"), 3.4, 'text-anchor="middle"')}</g>`;
    const flecha = fin ? `${R(140, 30, 20, 10, T("panel"))}${txt(150, 37, "→", T("comal-claro"), 5, 'text-anchor="middle"')}${txt(150, 45, "VECINO", T("crema-suave"), 2.4, 'text-anchor="middle"')}` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 50, 200, 2, T("madera"))}${flecha}</g>
      <g class="capa" data-f="0.7">${lab}${escritorio}${letrero}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("madera"))}${R(-20, 76, 200, 1, T("madera-clara"))}
        <g class="sujeto">${persona(pre + "-c", pal.oficinista)}${persona(pre + "-a", pal.novia)}${persona(pre + "-b", pal.novio)}</g></g>
      ${etiqueta(4, 80, "ILLINOIS 1988", 58)}`;
    return {
      svg,
      iniciar(el, E) {
        const c = animarPersona(el, pre + "-c", 102, 26), a = animarPersona(el, pre + "-a", 170, 48), b = animarPersona(el, pre + "-b", 186, 48);
        const tubos = [...el.querySelectorAll(".tubo")], letrero = el.querySelector(".letrero");
        let fase = "entra", t0 = 600, k = 0, parejas = 0;
        if (REDUCIR) { [c, a, b].forEach((x) => x.paso(0, 16)); if (fin) letrero.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          c.paso(t, dt); a.paso(t, dt); b.paso(t, dt);
          t0 -= dt;
          if (fase === "entra") { a.ir(66); b.ir(52); a.st.dir = 1; if (t0 < 0 && Math.abs(a.st.x - 66) < 1) { fase = "prueba"; t0 = 500; c.reaccion("?"); } }
          else if (fase === "prueba" && t0 < 0) {
            const tb = tubos[k % tubos.length], liq = tb.querySelector(".liq"); k++;
            liq.setAttribute("fill", fin ? T("anil-gris") : T("comal")); pop(tb);
            a.reaccion(fin ? "…" : "?"); fase = "sale"; t0 = 900; parejas++;
            if (fin && parejas % 3 === 0) { setTimeout(() => golpe(letrero, { escena: E, alto: 8 }), 300); setTimeout(() => (letrero.style.opacity = 0), 2400); }
          } else if (fase === "sale" && t0 < 0) {
            const dest = fin ? 190 : -40; a.ir(dest); b.ir(dest - (fin ? 14 : -14));
            if (Math.abs(a.st.x - dest) < 1) { a.st.x = 170; b.st.x = 186; a.st.meta = 170; b.st.meta = 186; fase = "entra"; t0 = 700; if (k % tubos.length === 0) tubos.forEach((x) => x.querySelector(".liq").setAttribute("fill", T("salsa-clara"))); }
          }
        });
      },
    };
  }

  const FABRICAS = { chicago: (m) => chicago("ch" + m[0], m), registro: (m) => registro("rg" + m[0], m) };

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
