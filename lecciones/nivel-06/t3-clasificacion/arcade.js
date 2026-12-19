// Capa arcade de «Clasificación»: un celular de 2015, una oficina hipotecaria de 1995, un buzón de 2002 y un laboratorio clínico de 1994. Motor copiado del patrón N3·T3.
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

  // ---------- escenas de Clasificación ----------
  // Íconos de 10x8 para la galería del celular (solo animales y cosas).
  const ICONOS = {
    GATO: R(2, 2, 6, 5, T("comal")) + R(2, 0, 2, 2, T("comal")) + R(6, 0, 2, 2, T("comal")) + R(3, 3, 1, 1, T("negro")) + R(6, 3, 1, 1, T("negro")),
    PERRO: R(2, 2, 6, 5, T("madera-clara")) + R(1, 2, 2, 4, T("cafe")) + R(7, 2, 2, 4, T("cafe")) + R(4, 5, 2, 1, T("negro")),
    BICI: R(1, 5, 3, 3, T("anil")) + R(6, 5, 3, 3, T("anil")) + R(3, 3, 4, 1, T("salsa")),
    PLAYA: R(0, 5, 10, 3, T("vidrio")) + R(6, 1, 3, 3, T("ventana")),
    PASTEL: R(2, 3, 6, 4, T("rosa")) + R(2, 3, 6, 1, T("crema")) + R(4, 1, 1, 2, T("ventana")),
    PANDA: R(2, 1, 6, 6, T("blanco")) + R(2, 1, 2, 2, T("negro")) + R(6, 1, 2, 2, T("negro")) + R(3, 3, 1, 1, T("negro")) + R(6, 3, 1, 1, T("negro")),
  };
  // 1 · Celular 2015: la galería se ordena sola con etiquetas.
  // "antes": las fotos reciben etiqueta y la última queda en duda. "despues": una búsqueda de una etiqueta vetada da 0 resultados.
  function celular(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("morado"), T("pared"), 4);
    const tel = R(56, 4, 52, 72, T("negro")) + R(58, 10, 48, 60, T("panel")) + R(76, 6, 12, 2, T("traje")) + R(78, 71, 8, 3, T("traje"));
    const claves = Object.keys(ICONOS);
    let tiles = "";
    for (let i = 0; i < 6; i++) { const x = 61 + (i % 3) * 15, y = 22 + Math.floor(i / 3) * 20; tiles += `<g class="ti" opacity="0" transform="translate(${x} ${y})">${R(0, 0, 13, 11, T("tinta"))}<g transform="translate(1.5 1.5)">${ICONOS[claves[i]]}</g>${R(0, 12, 13, 4, T("comal"))}<text x="6.5" y="15.2" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2" fill="${T("comal-texto")}">${claves[i]}</text></g>`; }
    const barra = `${R(60, 13, 44, 6, T("blanco"))}<text class="bq" x="62" y="17.6" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("tinta")}">${fin ? "" : "FOTOS"}</text>`;
    const cart = fin ? cartel("cart", 112, 24, 46, 20, ["GORILA", "0 RESULTADOS"]) : cartel("cart", 112, 28, 40, 14, ["ETIQUETA ?"]);
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}${R(-20, 50, 200, 26, T("morado"))}</g>
      <g class="capa" data-f="1">${piso(T("suelo"), T("pared"))}<g class="sujeto">${persona(pre + "-p", pal.sueter)}</g>${tel}${barra}${tiles}${cart}</g>
      ${etiqueta(4, 80, "EE. UU. 2015", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 22, 48);
        const ti = [...el.querySelectorAll(".ti")], cart = el.querySelector(".cart"), bq = el.querySelector(".bq");
        if (REDUCIR) { p.paso(0, 16); ti.forEach((t) => t.setAttribute("opacity", 1)); cart.setAttribute("opacity", 1); if (fin) bq.textContent = "GORILA"; return; }
        let k = 0, t0 = 600, fase = "llena", letras = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "llena" && t0 < 0) { if (k < ti.length) { ti[k].setAttribute("opacity", 1); pop(ti[k]); k++; t0 = 450; } else { fase = fin ? "busca" : "duda"; t0 = 300; } }
          else if (fase === "busca" && t0 < 0) { const s = "GORILA"; letras++; bq.textContent = s.slice(0, letras); t0 = 180; if (letras >= s.length) { ti.forEach((x) => x.setAttribute("opacity", 0.25)); golpe(cart, { escena: E, alto: 10 }); p.reaccion("!"); fase = "fin"; t0 = 3200; } }
          else if (fase === "duda" && t0 < 0) { golpe(cart, { escena: E, alto: 10 }); p.reaccion("?"); fase = "fin"; t0 = 3000; }
          else if (fase === "fin" && t0 < 0) { ti.forEach((x) => x.setAttribute("opacity", 0)); cart.style.opacity = 0; bq.textContent = fin ? "" : "FOTOS"; letras = 0; k = 0; fase = "llena"; t0 = 700; }
        });
      },
    };
  }

  // 2 · Oficina de hipotecas 1995: un medidor de 300 a 850 y expedientes de papel.
  // "antes": la aguja busca el número. "despues": aparecen los cortes 620 y 660 y la carta.
  function hipotecas(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("anil-gris"), T("gris"), 5);
    let archiveros = ""; for (let i = 0; i < 2; i++) { const x = 4 + i * 16; archiveros += R(x, 30, 14, 46, T("gris")) + R(x, 30, 14, 1, T("vidrio")); for (let j = 0; j < 3; j++) archiveros += R(x + 2, 34 + j * 14, 10, 10, T("anil-gris")) + R(x + 5, 38 + j * 14, 4, 1, T("oro")); }
    // medidor: semicírculo de bloques de color; la aguja gira
    let arco = ""; for (let i = 0; i < 12; i++) { const a = Math.PI * (1 - i / 11), x = 118 + Math.cos(a) * 22, y = 34 - Math.sin(a) * 22; const v = 300 + i * 50; arco += R(Math.round(x) - 2, Math.round(y) - 2, 4, 4, fin ? (v < 620 ? T("salsa") : v < 660 ? T("comal") : T("anil")) : T("crema-suave")); }
    const medidor = R(92, 6, 52, 34, T("panel")) + R(92, 6, 52, 1, T("anil-gris")) + arco + txt(96, 38, "300", T("crema"), 2.4) + txt(140, 38, "850", T("crema"), 2.4, 'text-anchor="end"') + `<line class="aguja" x1="118" y1="34" x2="118" y2="16" stroke="${T("salsa")}" stroke-width="1.5"/>` + `<text class="num" x="118" y="30" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("comal-claro")}">700</text>`;
    let papeles = ""; for (let i = 0; i < 6; i++) papeles += R(70, 52 - i * 1.5, 14, 2, i % 2 ? T("papel") : T("papel-sombra"), 'class="pp"');
    const cart = fin ? cartel("cart", 30, 4, 58, 20, ["11 JUL 1995", "620 · 660"]) : "";
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}${archiveros}${medidor}</g>
      <g class="capa" data-f="1">${piso()}<g class="sujeto">${persona(pre + "-p", pal.traje)}</g>${escritorio(44, 56, 60)}${papeles}${cart}</g>
      ${etiqueta(4, 80, "EE. UU. 1995", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 50, 28);
        const ag = el.querySelector(".aguja"), num = el.querySelector(".num"), pp = [...el.querySelectorAll(".pp")], cart = el.querySelector(".cart");
        let v = 700, meta = 700, t0 = 1200, n = 0;
        const poner = () => { const a = Math.PI * (1 - (v - 300) / 550); ag.setAttribute("x2", (118 + Math.cos(a) * 18).toFixed(1)); ag.setAttribute("y2", (34 - Math.sin(a) * 18).toFixed(1)); num.textContent = Math.round(v); };
        poner();
        if (REDUCIR) { p.paso(0, 16); if (cart) cart.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); v += (meta - v) * Math.min(1, dt / 300); poner(); t0 -= dt;
          if (t0 < 0) {
            t0 = 1500; n++;
            meta = Math.round(480 + Math.random() * 340);
            pp.forEach((x, i) => x.setAttribute("opacity", i < 6 - (n % 6) ? 1 : 0));
            p.ir(n % 2 ? 60 : 50);
            if (fin) { setTimeout(() => p.reaccion(meta < 620 ? "!" : meta < 660 ? "?" : "✓"), 700); if (n % 4 === 0) { golpe(cart, { escena: E, alto: 10 }); setTimeout(() => (cart.style.opacity = 0), 2800); } }
            else setTimeout(() => p.reaccion("?"), 700);
          }
        });
      },
    };
  }

  // 3 · Buzón 2002: los correos caen, el medidor de probabilidad sube o baja, y van a BANDEJA o a SPAM.
  // "antes": el medidor decide sin cartel. "despues": el cartel con el resultado de Graham.
  function buzon(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("cielo"), T("cielo-bajo"), 6);
    const monitor = R(30, 4, 100, 60, T("piedra-oscura")) + R(34, 8, 92, 50, T("noche")) + R(70, 64, 20, 6, T("piedra-oscura")) + R(60, 70, 40, 3, T("piedra"));
    const carpetas = R(40, 44, 30, 12, T("anil-gris")) + txt(55, 52, "BANDEJA", T("crema"), 2.6, 'text-anchor="middle"') + R(90, 44, 30, 12, T("salsa")) + txt(105, 52, "SPAM", T("crema"), 2.6, 'text-anchor="middle"');
    const medidor = R(118, 12, 5, 28, T("tinta")) + R(118, 12, 5, 0, T("comal"), 'class="mp"') + txt(120.5, 43, "P", T("crema"), 2.6, 'text-anchor="middle"');
    const sobre = `<g class="sobre">${R(0, 0, 10, 7, T("papel"))}${R(0, 0, 10, 1, T("papel-sombra"))}${R(1, 1, 4, 3, T("papel-sombra"))}${R(5, 1, 4, 3, T("papel-sombra"))}</g>`;
    const cart = fin ? cartel("cart", 38, 12, 74, 20, ["SE ESCAPAN", "MENOS DE 5 DE 1000"]) : "";
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}</g>
      <g class="capa" data-f="1">${piso()}${R(10, 73, 140, 3, T("madera-clara"))}${monitor}${carpetas}${medidor}${sobre}<g class="sujeto">${persona(pre + "-p", pal.verde)}</g>${cart}</g>
      ${etiqueta(4, 80, "EE. UU. 2002", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 134, 48); p.st.dir = -1;
        const so = el.querySelector(".sobre"), mp = el.querySelector(".mp"), cart = el.querySelector(".cart");
        let x = 75, y = 6, fase = "cae", t0 = 0, prob = 0, n = 0, dest = 0;
        const medir = (v) => { const h = Math.round(v * 28); mp.setAttribute("y", 40 - h); mp.setAttribute("height", h); };
        if (REDUCIR) { p.paso(0, 16); so.setAttribute("transform", "translate(75 20)"); if (cart) cart.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          if (fase === "cae") { y = Math.min(24, y + dt * 0.03); if (y >= 24) { fase = "mide"; t0 = 900; prob = Math.random() < 0.5 ? 0.92 + Math.random() * 0.08 : Math.random() * 0.08; } }
          else if (fase === "mide") { t0 -= dt; medir(prob * (1 - Math.max(0, t0) / 900)); if (t0 < 0) { fase = "va"; dest = prob > 0.9 ? 105 : 55; } }
          else if (fase === "va") { x += (dest - 5 - x) * Math.min(1, dt / 160); y += (44 - y) * Math.min(1, dt / 160); if (Math.abs(x - dest + 5) < 0.6) { n++; p.reaccion(prob > 0.9 ? "!" : "✓"); fase = "pausa"; t0 = 700; if (fin && n % 4 === 0) { golpe(cart, { escena: E, alto: 10 }); t0 = 2800; } } }
          else if (fase === "pausa") { t0 -= dt; if (t0 < 0) { if (cart) cart.style.opacity = 0; x = 75; y = 6; medir(0); fase = "cae"; } }
          so.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})`);
        });
      },
    };
  }

  // 4 · Laboratorio clínico: los tubos pasan por el analizador; arriba del corte van a BIOPSIA, abajo, a CASA.
  // "antes": el corte está en duda. "despues": el corte 4.0 y algunos tubos de CASA parpadean en rojo (cáncer que se escapó).
  function laboratorio(pre, modo) {
    const fin = modo === "despues";
    const mu = pared(pre, T("papel"), T("vidrio"), 3);
    const analizador = R(60, 22, 40, 34, T("piedra")) + R(60, 22, 40, 2, T("blanco")) + R(66, 28, 28, 12, T("tinta")) + `<text class="val" x="80" y="36.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4.2" fill="${T("comal-claro")}">0.0</text>` + R(64, 44, 32, 8, T("piedra-oscura"));
    const banda = R(10, 56, 140, 3, T("gris")) + R(10, 59, 140, 1, T("tinta"));
    const charolas = R(6, 66, 34, 4, T("anil-gris")) + txt(23, 74.5, "CASA", T("crema"), 2.6, 'text-anchor="middle"') + R(120, 66, 34, 4, T("salsa")) + txt(137, 74.5, "BIOPSIA", T("crema"), 2.6, 'text-anchor="middle"');
    let tubos = ""; for (let i = 0; i < 8; i++) tubos += `<g class="tb" opacity="0">${R(0, 0, 3, 9, T("blanco"))}${R(0, 0, 3, 2, T("anil"))}<rect class="sg" x="0.5" y="4" width="2" height="5" fill="${T("salsa")}"/></g>`;
    const corte = `<g>${R(104, 6, 50, 12, T("panel"))}${R(104, 6, 50, 1, T("anil-gris"))}${txt(129, 14, fin ? "CORTE 4.0" : "CORTE ?", T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;
    const cart = fin ? cartel("cart", 4, 4, 90, 20, ["DEBAJO DE 4.0", "15 % CON CANCER"]) : "";
    const svg = `<defs>${mu.defs}</defs>
      <g class="capa" data-f="0.4">${mu.rect}${R(-20, 40, 200, 2, T("vidrio"))}${corte}</g>
      <g class="capa" data-f="1">${piso(T("piedra-oscura"), T("piedra"))}${banda}${analizador}${charolas}${tubos}<g class="sujeto">${persona(pre + "-p", pal.bataGris)}</g>${cart}</g>
      ${etiqueta(4, 80, "SAN LUIS 1994", 56)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 104, 48); p.st.dir = -1;
        const tbs = [...el.querySelectorAll(".tb")].map((g) => ({ g, x: 0, y: 47, fase: -1, v: 0, enf: 0, dx: 0 })), val = el.querySelector(".val"), cart = el.querySelector(".cart");
        if (REDUCIR) { p.paso(0, 16); if (cart) cart.setAttribute("opacity", 1); return; }
        let t0 = 400, k = 0, casaN = 0, bioN = 0, ronda = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (t0 < 0 && k < tbs.length) {
            const o = tbs[k]; o.fase = 0; o.x = 12; o.y = 47; o.enf = Math.random() < 0.3 ? 1 : 0;
            o.v = o.enf ? 2 + Math.random() * 8 : 0.4 + Math.random() * 5; o.g.setAttribute("opacity", 1); k++; t0 = 1100;
          }
          tbs.forEach((o) => {
            if (o.fase === 0) { o.x += dt * 0.05; if (o.x >= 78) { o.fase = 1; o.t = 700; val.textContent = o.v.toFixed(1); } }
            else if (o.fase === 1) { o.t -= dt; if (o.t < 0) { o.fase = 2; const bio = o.v > 4; o.dx = bio ? 124 + (bioN++ % 4) * 7 : 10 + (casaN++ % 4) * 7; if (!bio && o.enf && fin) p.reaccion("!"); } }
            else if (o.fase === 2) { o.x += (o.dx - o.x) * Math.min(1, dt / 200); o.y += (56 - o.y) * Math.min(1, dt / 200); }
            o.g.setAttribute("transform", `translate(${Math.round(o.x)} ${Math.round(o.y)})`);
            const sg = o.g.querySelector(".sg"); sg.setAttribute("fill", fin && o.fase === 2 && o.enf && o.v <= 4 && Math.floor(t / 250) % 2 ? T("ventana") : T("salsa"));
          });
          if (k === tbs.length && tbs.every((o) => o.fase === 2) && t0 < -1500) {
            if (fin && ronda % 2 === 0 && cart.style.opacity !== "1") { golpe(cart, { escena: E, alto: 10 }); t0 = 0; }
            if (t0 < -4500) { tbs.forEach((o) => { o.fase = -1; o.g.setAttribute("opacity", 0); }); if (cart) cart.style.opacity = 0; k = 0; casaN = bioN = 0; ronda++; t0 = 400; val.textContent = "0.0"; if (!fin) p.reaccion("?"); }
          }
        });
      },
    };
  }

  const FABRICAS = { celular: (m) => celular("c1" + m[0], m), hipotecas: (m) => hipotecas("c2" + m[0], m), buzon: (m) => buzon("c3" + m[0], m), laboratorio: (m) => laboratorio("c4" + m[0], m) };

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
