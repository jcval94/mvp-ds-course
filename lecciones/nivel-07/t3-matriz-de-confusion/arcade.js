// Capa arcade de «Matriz de confusión»: Alemania 2007, aeropuertos de Estados Unidos 2015.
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

  // ---------- escenas de Matriz de confusión ----------
  const pal = {
    profesor: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
    agente: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;

  // 1 · Curso de 2007: pizarrón con la mamografía positiva y el público de médicos.
  // "antes": el pizarrón con la pregunta. "despues": 1,000 mujeres en puntos; quedan 98 positivas y 9 con cáncer.
  function consultorio(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 4);
    let puntos = ""; for (let r = 0; r < 10; r++) for (let c = 0; c < 20; c++) puntos += R(46 + c * 3, 14 + r * 3, 2, 2, T("anil-gris"), 'class="pt" opacity="0"');
    const pizarron = R(40, 6, 72, 44, T("madera")) + R(42, 8, 68, 40, T("tinta")) + puntos;
    const hoja = `<g class="hoja">${R(10, 14, 22, 28, T("papel"))}${R(10, 14, 22, 1, T("blanco"))}${R(13, 18, 16, 12, T("crema-suave"))}${R(17, 21, 8, 6, T("blanco"), 'opacity=".7"')}${txt(21, 37, "+", T("salsa"), 6, 'text-anchor="middle"')}</g>`;
    const preg = `<g class="preg">${txt(76, 32, "?", T("comal-claro"), 14, 'text-anchor="middle"')}</g>`;
    let publico = ""; for (let i = 0; i < 7; i++) { const x = 4 + i * 22; publico += `<g class="cab" data-x="${x}">${R(x + 4, 66, 8, 8, T(["cafe-oscuro", "negro", "crema-suave", "cafe", "oro", "negro", "cafe-oscuro"][i]))}${R(x + 2, 72, 12, 8, T(["anil-gris", "blanco", "rosa", "traje", "blanco", "vidrio", "gris"][i]))}</g>`; }
    const letrero = `<g class="letrero" opacity="0">${R(116, 8, 40, 20, T("panel"))}${R(116, 8, 40, 1, T("anil-gris"))}${R(116, 27, 40, 1, T("sombra"))}${texto("l1", 136, 15.5, "98 POS", T("comal-claro"), 3.2, 'text-anchor="middle"')}${texto("l2", 136, 23.5, "9 CANCER", T("lime-x"), 3.2, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${pizarron}${hoja}${preg}</g>
      <g class="capa" data-f="0.7">${R(-20, 58, 200, 18, T("madera-clara"))}<g class="sujeto">${persona(pre + "-p", pal.profesor)}</g>${letrero}</g>
      <g class="capa" data-f="1">${publico}</g>
      ${etiqueta(4, 80, "CURSO 2007", 46)}`.replace('fill="var(--tq-lime-x)"', 'fill="var(--lime)"');
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 118, 30); p.st.dir = -1;
        const pts = [...el.querySelectorAll(".pt")], preg = el.querySelector(".preg"), letrero = el.querySelector(".letrero"), cabs = [...el.querySelectorAll(".cab")];
        // 200 puntos = 1,000 mujeres (cada punto, 5): 2 con cáncer y positivas, ~18 sanas positivas
        const orden = pts.map((_, i) => i).sort(() => Math.random() - 0.5), tpI = new Set(orden.slice(0, 2)), fpI = new Set(orden.slice(2, 20));
        let t0 = 900, fase = "pregunta", k = 0;
        if (REDUCIR) { p.paso(0, 16); if (fin) { preg.setAttribute("opacity", 0); pts.forEach((x, i) => { x.setAttribute("opacity", tpI.has(i) || fpI.has(i) ? 1 : 0.3); x.setAttribute("fill", tpI.has(i) ? "var(--lime)" : fpI.has(i) ? T("comal") : T("anil-gris")); }); letrero.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          cabs.forEach((c, i) => c.setAttribute("transform", `translate(0 ${(Math.floor(t / 500) + i * 3) % 7 === 0 ? -1 : 0})`));
          t0 -= dt;
          if (!fin) { preg.setAttribute("transform", `translate(0 ${Math.floor(t / 400) % 2})`); if (t0 < 0) { t0 = 2200; pop(preg); p.ir(p.st.x > 116 ? 104 : 120); p.reaccion("?"); } return; }
          if (fase === "pregunta" && t0 < 0) { preg.setAttribute("opacity", 0); fase = "llena"; t0 = 0; }
          else if (fase === "llena" && t0 < 0) { for (let j = 0; j < 10 && k < pts.length; j++, k++) pts[k].setAttribute("opacity", 1); t0 = 60; if (k >= pts.length) { fase = "prueba"; t0 = 700; } }
          else if (fase === "prueba" && t0 < 0) { pts.forEach((x, i) => { x.setAttribute("fill", tpI.has(i) ? "var(--lime)" : fpI.has(i) ? T("comal") : T("anil-gris")); x.setAttribute("opacity", tpI.has(i) || fpI.has(i) ? 1 : 0.25); }); golpe(letrero, { escena: E, alto: 8 }); p.reaccion("!"); fase = "fin"; t0 = 3600; }
          else if (fase === "fin" && t0 < 0) { pts.forEach((x) => { x.setAttribute("opacity", 0); x.setAttribute("fill", T("anil-gris")); }); letrero.style.opacity = 0; preg.setAttribute("opacity", 1); k = 0; fase = "pregunta"; t0 = 1200; }
        });
      },
    };
  }

  // 2 · Filtro de aeropuerto 2015: banda, máquina de rayos X y arco detector.
  // "antes": las maletas pasan con palomita verde. "despues": las del equipo rojo pasan sin alarma y el marcador llega a 67 de 70.
  function aeropuerto(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("piedra"), T("piedra-oscura"), 3);
    const banda = R(-20, 56, 120, 4, T("traje")) + R(-20, 60, 120, 2, T("tinta"));
    const maquina = R(30, 38, 30, 20, T("gris")) + R(30, 38, 30, 2, T("anil-gris")) + R(34, 44, 22, 12, T("sombra")) + R(36, 46, 18, 8, T("ventana-noche"), 'class="rx"');
    const arco = R(104, 22, 3, 54, T("gris")) + R(122, 22, 3, 54, T("gris")) + R(104, 20, 21, 4, T("anil-gris")) + R(113, 16, 3, 3, T("lime-x"), 'class="foco"');
    let maletas = ""; for (let i = 0; i < 5; i++) maletas += `<g class="mal" data-i="${i}">${R(0, 0, 10, 7, T("madera"))}${R(3, -2, 4, 2, T("cafe-oscuro"))}${R(0, 6, 10, 1, T("cafe-oscuro"))}</g>`;
    const marcador = `${R(128, 6, 30, 24, T("panel"))}${R(128, 6, 30, 1, T("anil-gris"))}${R(128, 29, 30, 1, T("sombra"))}${txt(143, 12, fin ? "SIN ALARMA" : "REVISADAS", T("comal-claro"), 2.4, 'text-anchor="middle"')}${texto("mc", 143, 22.5, "0", T("crema"), 5.5, 'text-anchor="middle"')}${fin ? txt(143, 27.5, "DE 70", T("crema-suave"), 2.4, 'text-anchor="middle"') : ""}`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 0, 200, 4, T("anil-gris"))}${marcador}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${banda}${maquina}${maletas}${arco}
        <g class="sujeto">${persona(pre + "-p", pal.agente)}</g><g class="ok" opacity="0">${txt(80, 50, "OK", T("lime-x"), 4, 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "AEROPUERTO 2015", 62)}`.replace(/var\(--tq-lime-x\)/g, "var(--lime)");
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 84, 48);
        const mal = [...el.querySelectorAll(".mal")].map((g, i) => ({ g, x: -20 - i * 26, roja: false })), mc = el.querySelector(".mc"), rx = el.querySelector(".rx"), ok = el.querySelector(".ok"), foco = el.querySelector(".foco");
        let n = 0, t0 = 0;
        if (REDUCIR) { p.paso(0, 16); mc.textContent = fin ? "67" : "1000"; mal.forEach((m, i) => m.g.setAttribute("transform", `translate(${10 + i * 18} 49)`)); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          rx.setAttribute("fill", Math.floor(t / 300) % 2 ? T("ventana-noche") : T("anil-gris"));
          mal.forEach((m) => {
            m.x += dt * 0.025;
            if (m.x > 100) {
              m.x -= 26 * 5;
              n = fin ? (n >= 67 ? 0 : n + 1) : n + 1; mc.textContent = n; pop(mc);
              if (fin && n === 67) { golpe(mc, { escena: E, alto: 6 }); E.sacudir(1.2); p.reaccion("!"); }
              m.roja = fin && Math.random() < 0.6; m.g.querySelector("rect").setAttribute("fill", m.roja ? T("salsa") : T("madera"));
              ok.setAttribute("opacity", 1); pop(ok); t0 = 500; foco.setAttribute("fill", "var(--lime)");
            }
            m.g.setAttribute("transform", `translate(${Math.round(m.x)} 49)`);
          });
          t0 -= dt; if (t0 < 0) ok.setAttribute("opacity", 0);
          if (!fin && Math.random() < 0.003) p.reaccion("?");
        });
      },
    };
  }

  const FABRICAS = { consultorio: (m) => consultorio("k" + m[0], m), aeropuerto: (m) => aeropuerto("a" + m[0], m) };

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
