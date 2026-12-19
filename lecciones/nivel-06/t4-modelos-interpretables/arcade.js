// Capa arcade de «Modelos interpretables»: urgencias en San Diego, un consultorio de 2001 y un laboratorio de cómputo de los noventa. Motor copiado del patrón N3·T3.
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

  // ---------- kit de escenas del Nivel 6 ----------
  const pal = {
    traje: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    economista: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    bata: { saco: T("papel"), sacoLuz: T("blanco"), sacoSom: T("papel-sombra"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("negro") },
    bataGris: { saco: T("papel"), sacoLuz: T("blanco"), sacoSom: T("papel-sombra"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
    sueter: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe-oscuro") },
    verde: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
    morado: { saco: T("morado-claro"), sacoLuz: T("rosa"), sacoSom: T("morado"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
  };
  // Panel de HUD dentro de la escena, oculto hasta que golpe() lo muestra.
  function cartel(cls, x, y, w, h, lineas, color = T("comal-claro")) {
    let t = "";
    lineas.forEach((s, i) => { t += txt(x + w / 2, y + 7 + i * 6, s, i ? T("crema") : color, 3.2, 'text-anchor="middle"'); });
    return `<g class="${cls}" opacity="0">${R(x, y, w, h, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y + h - 1, w, 1, T("sombra"))}${R(x + 2, y + 2, 1, 1, T("oro"))}${R(x + w - 3, y + 2, 1, 1, T("oro"))}${t}</g>`;
  }
  // Escritorio genérico con papeles.
  const escritorio = (x, y, w) => R(x, y, w, 4, T("madera-clara")) + R(x, y + 4, w, 3, T("madera")) + R(x + 4, y + 7, 4, 76 - y - 7, T("madera")) + R(x + w - 8, y + 7, 4, 76 - y - 7, T("cafe"));
  const piso = (c1 = T("madera"), c2 = T("madera-clara")) => R(-20, 76, 200, 14, c1) + R(-20, 76, 200, 1, c2);
  const pared = (pre, a, b, k) => ({ defs: pat(`${pre}-mu`, a, b, k), rect: R(-20, -10, 200, 86, `url(#${pre}-mu)`) });
  // Ciclo de escena por tiempos: [ms, fn] en orden; al terminar vuelve a empezar.
  function guion(pasos) {
    let i = 0, t0 = pasos[0][0];
    return (dt) => { t0 -= dt; if (t0 <= 0) { pasos[i][1](); i = (i + 1) % pasos.length; t0 = pasos[i][0]; } };
  }

  // ---------- escenas de Modelos interpretables ----------
  // 1 · San Diego: sala de cardiología con un pizarrón.
  // "antes": el pizarrón lista 19 datos. "despues": el árbol de tres preguntas se ilumina paso a paso.
  function urgencias(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("papel"), T("vidrio"), 2);
    const cama = R(8, 56, 46, 6, T("blanco")) + R(8, 54, 10, 3, T("crema")) + R(8, 62, 46, 2, T("gris")) + R(10, 64, 2, 12, T("gris")) + R(50, 64, 2, 12, T("gris")) + R(18, 52, 30, 5, T("anil")) + R(12, 52, 6, 4, T("piel"));
    const monitor = R(14, 26, 24, 16, T("tinta")) + R(16, 28, 20, 12, T("negro")) + `<polyline class="ecg" fill="none" stroke="${T("comal-claro")}" stroke-width=".8" points=""/>` + R(25, 42, 2, 12, T("gris"));
    const piz = R(92, 4, 64, 50, T("madera")) + R(94, 6, 60, 46, T("tinta"));
    let lista = ""; for (let i = 0; i < 7; i++) lista += R(98, 12 + i * 5, 20 + ((i * 13) % 26), 1.5, T("crema-suave"), 'opacity=".7"');
    const datos = fin ? "" : `<g>${lista}${txt(124, 49, "19 DATOS", T("comal-claro"), 3, 'text-anchor="middle"')}</g>`;
    const nodo = (cls, x, y, s) => `<g class="${cls}" opacity=".25">${R(x, y, 26, 8, T("anil-gris"))}${txt(x + 13, y + 5.6, s, T("crema"), 2.3, 'text-anchor="middle"')}</g>`;
    const arbol = fin ? nodo("n0", 111, 9, "PA > 91?") + R(123, 17, 1, 4, T("crema-suave")) + nodo("n1", 111, 21, "EDAD>62.5") + R(123, 29, 1, 4, T("crema-suave")) + nodo("n2", 111, 33, "TAQUI?") + R(123, 41, 1, 3, T("crema-suave")) + `<g class="n3" opacity=".25">${R(111, 44, 26, 7, T("salsa"))}${txt(124, 49, "ALTO", T("crema"), 2.6, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}${monitor}${piz}${datos}${arbol}</g>
      <g class="capa" data-f="1">${piso(T("piedra-oscura"), T("piedra"))}${cama}<g class="sujeto">${persona(pre + "-p", pal.bata)}</g></g>
      ${etiqueta(4, 80, "SAN DIEGO", 42)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 66, 48);
        const ecg = el.querySelector(".ecg"), nodos = ["n0", "n1", "n2", "n3"].map((c) => el.querySelector("." + c)).filter(Boolean);
        const dibujar = (t) => { const pts = []; for (let j = 0; j <= 20; j++) { const ph = (j + Math.floor(t / 70)) % 10; pts.push(`${16 + j},${36 - (ph === 3 ? 5 : ph === 4 ? -1 : 0)}`); } ecg.setAttribute("points", pts.join(" ")); };
        dibujar(0);
        if (REDUCIR) { p.paso(0, 16); nodos.forEach((n) => n.setAttribute("opacity", 1)); return; }
        let t0 = 1200, k = 0, ida = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); dibujar(t); t0 -= dt;
          if (t0 < 0) {
            t0 = 900;
            if (fin) { if (k < nodos.length) { nodos[k].setAttribute("opacity", 1); pop(nodos[k]); if (k === nodos.length - 1) { E.sacudir(0.6); p.reaccion("!"); } k++; } else { nodos.forEach((n) => n.setAttribute("opacity", 0.25)); k = 0; t0 = 1600; } }
            else { ida = 1 - ida; p.ir(ida ? 84 : 60); if (ida) p.reaccion("?"); t0 = 1800; }
          }
        });
      },
    };
  }

  // 2 · Consultorio 2001: la tarjeta de cinco letras suma puntos.
  // "antes": las casillas se marcan y el total queda en duda. "despues": el letrero con las tasas de 0 y 6 puntos.
  function consultorio(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("crema"), T("arena"), 3);
    const L = ["C", "H", "A", "D", "S2"];
    let tarjeta = R(92, 8, 60, 44, T("papel")) + R(92, 8, 60, 2, T("salsa")) + txt(122, 16, "PUNTOS", T("tinta"), 3, 'text-anchor="middle"');
    L.forEach((l, i) => { const y = 19 + i * 6; tarjeta += txt(97, y + 3.5, l, T("tinta"), 3) + R(140, y, 5, 5, T("papel-sombra")) + `<rect class="ck" data-i="${i}" x="141" y="${y + 1}" width="3" height="3" fill="${T("salsa")}" opacity="0"/>`; });
    tarjeta += `<text class="tot" x="122" y="${fin ? 51 : 51}" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("tinta")}">TOTAL 0</text>`;
    const cart = fin ? cartel("cart", 20, 4, 66, 20, ["0 PTS: 1.9", "6 PTS: 18.2"]) : "";
    const silla = R(56, 58, 14, 3, T("madera")) + R(57, 61, 2, 15, T("madera")) + R(67, 61, 2, 15, T("madera")) + R(66, 46, 3, 12, T("madera"));
    const paciente = `<g transform="translate(55 38)">${R(4, 0, 6, 6, T("piel"))}${R(4, 0, 6, 2, T("crema-suave"))}${R(3, 6, 8, 12, T("anil-gris"))}${R(3, 18, 12, 3, T("traje"))}${R(12, 21, 3, 17, T("traje"))}</g>`;
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}${R(4, 10, 30, 22, T("vidrio"))}${R(4, 10, 30, 2, T("madera"))}${R(18, 10, 2, 22, T("madera"))}</g>
      <g class="capa" data-f="0.7">${tarjeta}</g>
      <g class="capa" data-f="1">${piso()}<g class="sujeto">${persona(pre + "-p", pal.bata)}</g>${silla}${paciente}${cart}</g>
      ${etiqueta(4, 80, "SAN LUIS 2001", 56)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 24, 48);
        const ck = [...el.querySelectorAll(".ck")], tot = el.querySelector(".tot"), cart = el.querySelector(".cart");
        if (REDUCIR) { p.paso(0, 16); if (cart) cart.setAttribute("opacity", 1); return; }
        let t0 = 900, k = 0, suma = 0, marcas = [];
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (t0 < 0) {
            if (k === 0) { marcas = ck.map(() => (Math.random() < 0.45 ? 1 : 0)); suma = 0; ck.forEach((c) => c.setAttribute("opacity", 0)); tot.textContent = "TOTAL 0"; p.ir(36); }
            if (k < ck.length) { if (marcas[k]) { ck[k].setAttribute("opacity", 1); pop(ck[k]); suma += k === 4 ? 2 : 1; tot.textContent = "TOTAL " + suma; } k++; t0 = 450; }
            else { if (fin) golpe(cart, { escena: E, alto: 10 }); p.reaccion(fin ? "!" : "?"); k = 0; t0 = 3000; setTimeout(() => { if (cart) cart.style.opacity = 0; p.ir(24); }, 2600); }
          }
        });
      },
    };
  }

  // 3 · Laboratorio de los noventa: el modelo muestra el peso de cada variable.
  // "antes": las barras crecen sin alarma. "despues": la barra del asma cae del lado de menor riesgo y el cartel descarta la red.
  function neumonia(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("pared"), T("gris"), 4);
    const crt = R(70, 6, 84, 54, T("piedra-oscura")) + R(74, 10, 76, 44, T("noche")) + R(102, 60, 20, 6, T("piedra-oscura")) + R(92, 66, 40, 3, T("piedra"));
    const vars = ["EDAD", "PRESION", "FIEBRE", "ASMA"];
    let barras = R(118, 13, 1, 38, T("crema-suave"));
    vars.forEach((v, i) => { const y = 15 + i * 9; barras += txt(77, y + 4, v, T("crema"), 2.4) + `<rect class="bv" data-i="${i}" x="119" y="${y}" width="0" height="5" fill="${T("comal")}"/>`; });
    const torre = R(36, 36, 16, 40, T("piedra")) + R(38, 40, 12, 2, T("piedra-oscura")) + R(38, 46, 12, 2, T("piedra-oscura")) + `<rect class="led" x="40" y="66" width="2" height="2" fill="${T("salsa")}"/>`;
    const cart = fin ? cartel("cart", 74, 64, 80, 14, ["RED NEURONAL: NO"]) : "";
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}${R(-20, 30, 200, 2, T("gris"))}</g>
      <g class="capa" data-f="1">${piso(T("suelo"), T("pared"))}${R(30, 72, 130, 4, T("madera-clara"))}${torre}${crt}${barras}<g class="sujeto">${persona(pre + "-p", pal.morado)}</g>${cart}</g>
      ${etiqueta(4, 80, "EE. UU. 1995", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 10, 48);
        const bv = [...el.querySelectorAll(".bv")], led = el.querySelector(".led"), cart = el.querySelector(".cart");
        const meta = [22, 26, 12, fin ? -18 : 0];
        const poner = (i, w) => { const r = bv[i]; if (w >= 0) { r.setAttribute("x", 119); r.setAttribute("width", Math.round(w)); r.setAttribute("fill", T("comal")); } else { r.setAttribute("x", Math.round(118 + w)); r.setAttribute("width", Math.round(-w)); r.setAttribute("fill", T("anil")); } };
        if (REDUCIR) { p.paso(0, 16); meta.forEach((m, i) => poner(i, Math.max(-28, Math.min(30, m)))); if (cart) cart.setAttribute("opacity", 1); return; }
        let t = 0, fase = 0, t0 = 600;
        E.loop((tt, dt) => {
          p.paso(tt, dt); led.setAttribute("opacity", Math.floor(tt / 160) % 2);
          t0 -= dt;
          if (fase === 0 && t0 < 0) { fase = 1; t = 0; p.ir(50); }
          else if (fase === 1) { t = Math.min(1, t + dt / 2200); meta.forEach((m, i) => poner(i, Math.max(-28, Math.min(30, m)) * Math.min(1, Math.max(0, t * 4 - i)))); if (t >= 1) { fase = 2; t0 = 3200; p.reaccion(fin ? "!" : "?"); if (fin) { E.sacudir(1); golpe(cart, { escena: E, alto: 10 }); } } }
          else if (fase === 2 && t0 < 0) { meta.forEach((_, i) => poner(i, 0)); if (cart) cart.style.opacity = 0; p.ir(10); fase = 0; t0 = 1400; }
        });
      },
    };
  }

  const FABRICAS = { urgencias: (m) => urgencias("d1" + m[0], m), consultorio: (m) => consultorio("d2" + m[0], m), neumonia: (m) => neumonia("d3" + m[0], m) };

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
