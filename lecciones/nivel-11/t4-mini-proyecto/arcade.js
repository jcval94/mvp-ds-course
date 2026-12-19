// Capa arcade de «Nivel 11 · Mini-proyecto». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
// Motor copiado del modelo N3/N7 (personajes, golpes, HUD, mosaico, sello) + escena genérica con utilería propia de cada caso.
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

  // ---------- escena genérica del Nivel 11 ----------
  // Cada caso aporta su utilería (fondo, medio, frente), su personaje, su rótulo y su cartel.
  // "antes": la utilería con .pulso late, el personaje duda y el cartel plantea la pregunta.
  // "despues": las piezas .marca aparecen una por una con golpe y el cartel muestra el desenlace.
  const pal = {
    bata: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    azul: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    rosa: { saco: T("rosa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("gris"), pantSom: T("traje"), pelo: T("cafe-oscuro") },
    verde: { saco: "var(--lime)", sacoLuz: T("crema"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
    traje: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
    naranja: { saco: T("naranja"), sacoLuz: T("comal-claro"), sacoSom: T("ladrillo"), pant: T("tinta"), pantSom: T("traje"), pelo: T("negro") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  const cruz = (x, y, s = 8) => `<g class="marca" opacity="0">${R(x, y + s / 2 - 1, s, 2, T("salsa"), `transform="rotate(45 ${x + s / 2} ${y + s / 2})"`)}${R(x, y + s / 2 - 1, s, 2, T("salsa"), `transform="rotate(-45 ${x + s / 2} ${y + s / 2})"`)}</g>`;
  function escena(c) {
    const fin = c.fin, pre = c.pre, cx = c.cx ?? 30, cy = c.cy ?? 63, cw = c.cw ?? 100;
    const muro = pat(`${pre}-mu`, c.muro[0], c.muro[1], c.muro[2]);
    const cartel = `<g class="cartel" opacity="0">${R(cx, cy, cw, 11, T("panel"))}${R(cx, cy, cw, 1, T("anil-gris"))}${R(cx, cy + 10, cw, 1, T("sombra"))}${texto("ct", cx + cw / 2, cy + 7.5, fin ? c.cartel[1] : c.cartel[0], T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}${c.defs || ""}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${c.fondo || ""}</g>
      <g class="capa" data-f="0.7">${c.medio || ""}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, c.suelo || T("suelo"))}${R(-20, 76, 200, 1, c.borde || T("pared"))}${c.frente || ""}
        <g class="sujeto">${persona(pre + "-p", c.pal)}</g>${cartel}</g>
      ${etiqueta(4, 80, c.tag[0], c.tag[1])}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", c.x0, 48);
        const marcas = [...el.querySelectorAll(".marca")], pulsos = [...el.querySelectorAll(".pulso")], cart = el.querySelector(".cartel");
        if (REDUCIR) { p.paso(0, 16); cart.setAttribute("opacity", 1); if (fin) marcas.forEach((m) => m.setAttribute("opacity", 1)); if (c.quieto) c.quieto(el, fin); return; }
        let t0 = 900, k = 0, ida = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); if (c.tic) c.tic(el, t, fin, k);
          t0 -= dt;
          if (t0 >= 0) return;
          if (!fin) {
            if (k < 3) { const q = pulsos[k % Math.max(1, pulsos.length)]; if (q) pop(q); p.reaccion("?"); t0 = 1200; }
            else if (k === 3) { cart.setAttribute("opacity", 1); golpe(cart, { escena: E, alto: 8 }); t0 = 2800; }
            else { cart.style.opacity = 0; k = -1; t0 = 900; }
          } else {
            if (k < marcas.length) { const m = marcas[k]; m.setAttribute("opacity", 1); golpe(m, { escena: E, alto: 6 }); t0 = 650; }
            else if (k === marcas.length) { cart.setAttribute("opacity", 1); golpe(cart, { escena: E, alto: 10 }); p.reaccion("!"); t0 = 3400; }
            else { marcas.forEach((m) => (m.style.opacity = 0)); cart.style.opacity = 0; k = -1; t0 = 900; }
          }
          k++; ida = 1 - ida; p.ir(ida ? c.x1 : c.x0);
        });
      },
    };
  }


  // 1 · Nueva York 2003: cuadras vistas desde arriba; algunas se vuelven doradas.
  function cuadras(pre, modo) { const fin = modo === "despues";
    let b = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const x = 30 + c * 15, y = 4 + r * 13; b += R(x, y, 12, 10, T("pared"), (r + c) % 5 ? "" : 'class="pulso"'); if ((r * 8 + c) % 7 === 3) b += `<g class="marca" opacity="0">${R(x, y, 12, 10, T("comal-claro"))}${txt(x + 3.5, y + 7.5, "$", T("tinta"), 5)}</g>`; }
    return escena({ fin, pre, muro: [T("tinta"), T("gris"), 2], pal: pal.bata, x0: 6, x1: 24, tag: ["NUEVA YORK 2003", 62], cartel: ["DONDE VIVEN? CUANTO CUESTA?", "$1 MILLON POR CUADRA"], cw: 112, cx: 40,
      fondo: R(26, 0, 126, 58, T("traje")) + b }); }
  // 2 · Washington 2015: corcho que se llena de tarjetas.
  function conteo(pre, modo) { const fin = modo === "despues";
    let t = ""; for (let i = 0; i < 10; i++) { const x = 72 + (i % 5) * 16, y = 12 + Math.floor(i / 5) * 18; t += `<g class="marca" opacity="0">${R(x, y, 12, 14, T("papel"))}${R(x + 5, y - 1, 2, 2, T("salsa"))}${R(x + 2, y + 4, 8, 1, T("papel-sombra"))}${R(x + 2, y + 7, 6, 1, T("papel-sombra"))}</g>`; }
    return escena({ fin, pre, muro: [T("anil-gris"), T("tinta"), 3], pal: pal.naranja, x0: 20, x1: 48, tag: ["WASHINGTON 2015", 62], cartel: ["CIFRA OFICIAL?", "990 EN 2015"],
      fondo: R(4, 10, 44, 28, T("ventana-noche")) + R(22, 18, 8, 20, T("tinta")),
      medio: R(66, 6, 88, 46, T("madera")) + R(68, 8, 84, 42, T("madera-clara")) + `<g class="pulso">${R(72, 12, 20, 10, T("blanco"))}${txt(73.5, 18.5, "FBI", T("tinta"), 3.4)}</g>` + t,
      frente: R(80, 58, 70, 4, T("madera")) + R(84, 62, 4, 14, T("cafe")) + R(142, 62, 4, 14, T("cafe")) + R(100, 50, 18, 8, T("traje")) }); }
  // 3 · 29 equipos: cancha de futbol con tarjetas rojas a distintas alturas.
  function tarjetas(pre, modo) { const fin = modo === "despues";
    let k = ""; [30, 20, 26, 14, 34, 24, 18, 28].forEach((y, i) => { k += `<g class="marca" opacity="0">${R(70 + i * 10, y, 5, 7, T("salsa"))}</g>`; });
    let p = ""; for (let i = 0; i < 8; i++) p += R(70 + i * 10, 44, 5, 5, T("crema"), 'class="pulso"');
    return escena({ fin, pre, muro: [T("cielo"), T("noche"), 4], pal: pal.traje, x0: 18, x1: 44, tag: ["29 EQUIPOS 2018", 62], cartel: ["MISMOS DATOS, 1 PREGUNTA", "DE 0.89 A 2.93"], suelo: "var(--teal-dark)", borde: T("crema"), cw: 108, cx: 40,
      fondo: R(-20, 50, 200, 26, "var(--teal)") + R(-20, 62, 200, 1, T("crema")) + R(78, 50, 1, 26, T("crema")),
      medio: p + k + R(64, 54, 90, 1, T("crema"), 'opacity=".4"') }); }
  // 4 · Tailandia: clínica con cámara de fondo de ojo, ventana luminosa y fotos.
  function retina(pre, modo) { const fin = modo === "despues";
    let f = ""; for (let i = 0; i < 5; i++) { const x = 96 + i * 12; f += `<g class="pulso">${R(x, 14, 10, 10, T("ladrillo"))}${R(x + 3, 17, 4, 4, T("naranja"))}</g>` + (i % 2 === 0 ? cruz(x + 1, 15, 8) : ""); }
    return escena({ fin, pre, muro: [T("crema"), T("vidrio"), 3], pal: pal.bata, x0: 24, x1: 46, tag: ["TAILANDIA 2020", 58], cartel: ["90% EN PRUEBAS INTERNAS", "MAS DE 1 DE 5 FUERA"], cw: 106, cx: 30,
      fondo: R(4, 4, 36, 34, T("luz")) + R(21, 4, 2, 34, T("blanco")) + R(4, 20, 36, 2, T("blanco")),
      medio: R(92, 10, 62, 18, T("traje")) + f,
      frente: R(60, 58, 30, 4, T("gris")) + R(64, 46, 14, 12, T("traje")) + R(76, 50, 6, 4, T("negro")) + R(66, 62, 4, 14, T("gris")) + R(82, 62, 4, 14, T("gris")) }); }
  // 5 · Londres 2020: pantalla con curvas rectas en escala log; lectores con dudas.
  function log(pre, modo) { const fin = modo === "despues";
    let c = ""; [[2, "salsa"], [3, "comal-claro"], [4, "anil"], [5, "rosa"]].forEach(([m, col]) => { for (let i = 0; i < 12; i++) c += R(96 + i * 4, 40 - i * m / 2.2, 3, 2, T(col)); });
    let q = ""; for (let i = 0; i < 4; i++) { const x = 92 + i * 16; q += R(x, 62, 10, 14, T(["anil", "rosa", "naranja", "gris"][i])) + R(x + 2, 56, 6, 6, T("piel")) + `<g class="marca" opacity="0">${R(x + 1, 46, 8, 8, T("crema"))}${txt(x + 3, 52.5, "?", T("salsa"), 5)}</g>`; }
    return escena({ fin, pre, muro: [T("noche"), T("morado"), 2], pal: pal.azul, x0: 20, x1: 52, tag: ["LONDRES 2020", 50], cartel: ["FT, MARZO 2020", "41% CONTRA 84%"], cy: 28, cx: 6, cw: 80,
      fondo: R(88, 4, 68, 42, T("traje")) + R(90, 6, 64, 38, T("panel")) + `<g class="pulso">${c}</g>` + txt(92, 12, "LOG", T("crema"), 2.8),
      frente: q }); }
  const FABRICAS = { cuadras: (m) => cuadras("q" + m[0], m), conteo: (m) => conteo("w" + m[0], m), tarjetas: (m) => tarjetas("t" + m[0], m), retina: (m) => retina("r" + m[0], m), log: (m) => log("l" + m[0], m) };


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
    const vigia = new IntersectionObserver((e) => { const v = e[0].isIntersecting; if (v && !activo) { activo = true; ult = 0; raf = requestAnimationFrame(cuadro); } else if (!v && activo) { activo = false; cancelAnimationFrame(raf); } });
    vigia.observe(div);
  }
  const arrancar = () => document.querySelectorAll(".escena[data-escena]").forEach(montar);
  if (document.fonts && document.fonts.load) document.fonts.load("8px 'Press Start 2P'").then(arrancar, arrancar); else arrancar();
})();
