// Capa arcade de N9·T4 Experimentación: escenas azules, zodiaco y muro.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor de la capa arcade copiado del modelo N3·T1 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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
          ${S}${p.extra || ""}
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

  // ---------- escenas de Experimentación ----------
  const pal = {
    bowman: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("cafe-oscuro"), extra: R(5, 5, 3, 2, T("negro"), 'opacity=".8"') + R(8, 5, 3, 2, T("negro"), 'opacity=".8"') },
    mayer: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("ladrillo"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
    peto: { saco: T("cafe"), sacoLuz: T("madera"), sacoSom: T("cafe-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
    lector: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("gris"), pantSom: T("tinta"), pelo: T("negro") },
  };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const azulP = (i) => `hsl(${200 + i * 0.75} 80% 40%)`;

  // 1 · Mountain View, 2009: un cursor recorre 41 azules; cada tono suma clics; el diseñador se va con su caja.
  // "antes": el cursor recorre los azules y el contador no dice cuánto vale. "despues": cae el sello de +$200M al año.
  function azules(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("crema"), T("papel"), 2);
    let tira = ""; for (let i = 0; i < 41; i++) tira += R(20 + i * 3, 12, 3, 10, azulP(i));
    const monitor = `${R(102, 34, 34, 22, T("negro"))}${R(104, 36, 30, 17, T("blanco"))}${R(106, 40, 22, 2, azulP(0), 'class="enl"')}${R(106, 44, 16, 1, T("teal-pix"))}${R(106, 47, 24, 1, T("gris"))}${R(117, 56, 4, 4, T("gris"))}`;
    const escritorio = `${R(96, 60, 48, 3, T("madera-clara"))}${R(98, 63, 3, 11, T("madera"))}${R(139, 63, 3, 11, T("madera"))}`;
    const caja = `<g class="caja" opacity="0">${R(0, 0, 10, 7, T("madera-clara"))}${R(0, 0, 10, 1, T("madera"))}${R(2, -2, 2, 3, T("vidrio"))}${R(6, -3, 2, 4, T("salsa"))}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${R(-20, -10, 200, 6, T("anil"))}${R(-20, -4, 200, 2, T("salsa"))}${R(-20, -2, 200, 2, T("comal"))}${R(-20, 0, 200, 2, T("teal-pix"))}
        ${R(16, 8, 131, 18, T("panel"))}${tira}<g class="cursor">${R(0, 0, 3, 3, T("blanco"))}${R(1, 3, 1, 2, T("blanco"))}</g>${txt(18, 31, "41 AZULES", T("tinta"), 3.4)}
        ${R(110, 2, 46, 9, T("panel"))}<text class="din" x="154" y="8.5" text-anchor="end" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("comal-claro")}">${fin ? "$0" : "$?"}</text></g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("piedra"))}${R(-20, 74, 200, 1, T("blanco"))}${escritorio}${monitor}
        <g class="sujeto">${persona(pre + "-b", pal.bowman)}</g>${persona(pre + "-m", pal.mayer)}${caja}
        <g class="sello200" opacity="0">${R(0, 0, 40, 12, T("tinta"))}${R(1, 1, 38, 10, "none", `stroke="${T("comal")}" stroke-width="1"`)}${txt(4, 8.5, "+$200M/AÑO", T("comal-claro"), 3.6)}</g></g>
      ${etiqueta(4, 80, "MOUNTAIN VIEW 2009", 78)}`;
    return {
      svg,
      iniciar(el, E) {
        const b = animarPersona(el, pre + "-b", 84, 44), m = animarPersona(el, pre + "-m", 30, 44);
        const cur = el.querySelector(".cursor"), enl = el.querySelector(".enl"), din = el.querySelector(".din"), caja = el.querySelector(".caja"), sello = el.querySelector(".sello200");
        let i = 0, prox = 600, fase = 0;
        cur.setAttribute("transform", "translate(20 22)");
        if (REDUCIR) { b.paso(0, 16); m.paso(0, 16); return; }
        E.loop((t, dt) => { b.paso(t, dt); m.paso(t, dt); prox -= dt; if (prox < 0) { prox = fase === 0 ? 260 : 900; tic(); } });
        async function tic() {
          if (fase === 0) {
            cur.setAttribute("transform", `translate(${20 + i * 3} 22)`); enl.setAttribute("fill", azulP(i)); pop(enl);
            din.textContent = fin ? "$" + Math.round((i / 40) * 200) + "M" : "$?";
            if (i % 8 === 0) { m.ir(20 + i * 2); m.reaccion(i ? "+" : "!"); }
            if (i === 12) b.reaccion("?");
            if (++i > 40) { fase = 1; i = 0; }
            return;
          }
          if (fase === 1) {
            fase = 2; sello.getAnimations().forEach((a) => a.cancel()); sello.setAttribute("transform", "translate(40 30)"); sello.setAttribute("opacity", 1); sello.style.opacity = 0;
            if (fin) { await golpe(sello, { escena: E, alto: 16 }); m.reaccion("$"); } else { sello.setAttribute("opacity", 0); m.reaccion("?"); }
            await espera(600); b.reaccion("#"); caja.setAttribute("opacity", 1);
            b.ir(190); const t0 = performance.now();
            const lleva = () => { caja.setAttribute("transform", `translate(${Math.round(b.st.x + 3)} 56)`); if (performance.now() - t0 < 4200) requestAnimationFrame(lleva); };
            requestAnimationFrame(lleva);
            await espera(4600);
            caja.setAttribute("opacity", 0); sello.style.opacity = 0; b.st.x = -30; b.ir(84); m.ir(30); din.textContent = fin ? "$0" : "$?"; fase = 0;
          }
        }
      },
    };
  }

  // 2 · Oxford, 1988: la computadora reparte los resultados en doce signos; dos se encienden en rojo y Peto se ríe.
  // "antes": los doce signos se encienden parejo. "despues": Géminis y Libra se encienden en rojo.
  function zodiaco(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("piedra"), T("piedra-oscura"), 3);
    const SIG = ["ARI", "TAU", "GEM", "CAN", "LEO", "VIR", "LIB", "ESC", "SAG", "CAP", "ACU", "PIS"];
    let tablero = `${R(76, 6, 80, 46, T("panel"))}${R(76, 6, 80, 1, T("anil-gris"))}`;
    SIG.forEach((s, k) => { const x = 80 + (k % 4) * 19, y = 10 + Math.floor(k / 4) * 13; tablero += `<g class="sg" data-k="${k}">${R(x, y, 17, 10, T("tinta"), 'class="fondo"')}${txt(x + 2, y + 6.5, s, T("crema"), 3)}</g>`; });
    const compu = `${R(4, 30, 26, 44, T("crema-suave"))}${R(4, 30, 26, 1, T("blanco"))}${R(8, 34, 8, 8, T("negro"))}${R(18, 34, 8, 8, T("negro"))}<g class="rd1">${R(11, 37, 2, 2, T("gris"))}${R(9, 35, 1, 1, T("gris"))}</g><g class="rd2">${R(21, 37, 2, 2, T("gris"))}${R(19, 35, 1, 1, T("gris"))}</g>${R(8, 48, 18, 2, T("gris"))}${R(8, 52, 3, 2, T("salsa"), 'class="led"')}`;
    const impresora = `${R(36, 58, 26, 10, T("crema-suave"))}${R(36, 58, 26, 1, T("blanco"))}${R(38, 68, 22, 6, T("gris"))}<g class="hoja">${R(40, 50, 18, 8, T("blanco"))}${R(42, 52, 12, 1, T("gris"))}${R(42, 54, 10, 1, T("gris"))}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${R(4, 6, 60, 18, T("madera"))}${R(6, 8, 56, 14, T("crema"))}${txt(9, 14, "ISIS-2", T("tinta"), 3.6)}${txt(9, 20, "17,187", T("salsa"), 3.2)}${tablero}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("cafe"))}${R(-20, 74, 200, 1, T("madera-clara"))}${compu}${impresora}
        <g class="sujeto">${persona(pre + "-p", pal.peto)}</g></g>
      ${etiqueta(4, 80, "OXFORD 1988", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 66, 44);
        const sg = [...el.querySelectorAll(".sg .fondo")], hoja = el.querySelector(".hoja"), led = el.querySelector(".led"), r1 = el.querySelector(".rd1"), r2 = el.querySelector(".rd2");
        let k = 0, prox = 700, vuelta = 0;
        if (REDUCIR) { p.paso(0, 16); if (fin) { sg[2].setAttribute("fill", T("salsa")); sg[6].setAttribute("fill", T("salsa")); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          const a = Math.floor(t / 120) % 4; r1.setAttribute("transform", `rotate(${a * 90} 12 38)`); r2.setAttribute("transform", `rotate(${-a * 90} 22 38)`);
          led.setAttribute("opacity", Math.floor(t / 300) % 2 ? 1 : 0.3);
          hoja.setAttribute("transform", `translate(0 ${-((t / 90) % 6)})`);
          prox -= dt; if (prox < 0) { prox = 420; paso(); }
        });
        async function paso() {
          if (k < 12) {
            const f = sg[k], mal = fin && (k === 2 || k === 6);
            f.setAttribute("fill", mal ? T("salsa") : fin ? T("teal") : T("anil-gris")); pop(f.parentNode);
            if (mal) { E.sacudir(0.8); p.reaccion("!"); p.ir(76 + (k % 4) * 19 - 4); }
            k++; return;
          }
          if (k === 12) { k++; prox = 1800; p.reaccion("?"); p.st.agacha = 1; setTimeout(() => (p.st.agacha = 0), 300); return; }
          sg.forEach((f) => f.setAttribute("fill", T("tinta"))); k = 0; vuelta++; p.ir(66);
          if (vuelta % 2) { E.destello(0.2); }
        }
      },
    };
  }

  // 3 · Menlo Park, 2012: las publicaciones alegres desaparecen del muro; el ánimo y lo que escribe la persona se apagan.
  // "antes": el muro esconde publicaciones alegres; aún no se ve qué escribe la persona. "despues": lo que escribe y su ánimo se apagan.
  function muro(pre, modo) {
    const fin = modo === "despues";
    const pared = pat(`${pre}-mu`, T("ventana-noche"), T("morado"), 2);
    const post = (k) => `<g class="post" data-k="${k}">${R(0, 0, 34, 9, T("blanco"))}${R(1, 1, 7, 7, T("comal-claro"), 'class="cara"')}${R(3, 3, 1, 1, T("tinta"))}${R(5, 3, 1, 1, T("tinta"))}<g class="boca">${R(2, 5, 1, 1, T("tinta"))}${R(3, 6, 3, 1, T("tinta"))}${R(6, 5, 1, 1, T("tinta"))}</g>${R(10, 2, 20, 1, T("gris"))}${R(10, 5, 14, 1, T("gris"))}</g>`;
    let posts = ""; for (let k = 0; k < 4; k++) posts += post(k);
    const pantalla = `${R(86, 4, 46, 46, T("negro"))}${R(88, 6, 42, 40, T("anil-gris"))}${R(88, 6, 42, 4, T("anil"))}<g class="feed">${posts}</g>${R(104, 50, 8, 6, T("gris"))}${R(96, 56, 24, 2, T("gris"))}`;
    const svg = `<defs>${pared}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${R(6, 6, 52, 26, T("panel"))}${txt(9, 13, "ESCRIBE", T("crema-suave"), 3)}${R(9, 17, 46, 4, T("negro"))}${R(9, 17, 46, 4, T("teal-pix"), 'class="pal"')}${txt(9, 28, "689,003", T("comal-claro"), 3.4)}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("suelo"))}${R(-20, 74, 200, 1, T("pared"))}${R(80, 58, 60, 3, T("madera-clara"))}${R(82, 61, 3, 13, T("madera"))}${R(135, 61, 3, 13, T("madera"))}${pantalla}
        <g class="sujeto">${persona(pre + "-l", pal.lector)}</g><g class="nube" opacity="1">${R(0, 0, 9, 7, T("crema"))}${R(1, 7, 2, 2, T("crema"))}${R(2, 2, 5, 3, T("comal"), 'class="animo"')}</g>
        <g class="puff" opacity="0">${R(0, 2, 2, 2, T("crema"))}${R(4, 0, 2, 2, T("crema"))}${R(8, 3, 2, 2, T("crema"))}${R(3, 5, 2, 2, T("crema"))}</g></g>
      ${etiqueta(4, 80, "MENLO PARK 2012", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const l = animarPersona(el, pre + "-l", 64, 44);
        const posts = [...el.querySelectorAll(".post")], palb = el.querySelector(".pal"), animo = el.querySelector(".animo"), nube = el.querySelector(".nube"), puff = el.querySelector(".puff");
        const est = posts.map((p, k) => ({ p, y: 12 + k * 10, feliz: k % 2 === 0 }));
        const pinta = (e) => { e.p.setAttribute("transform", `translate(92 ${Math.round(e.y)})`); e.p.querySelector(".cara").setAttribute("fill", e.feliz ? T("comal-claro") : T("vidrio")); e.p.querySelector(".boca").setAttribute("transform", e.feliz ? "" : "translate(0 7) scale(1 -1) translate(0 -5)"); };
        est.forEach(pinta);
        nube.setAttribute("transform", "translate(70 30)");
        let escribe = 46, prox = 1200, ciclo = 0;
        if (REDUCIR) { l.paso(0, 16); return; }
        E.loop((t, dt) => {
          l.paso(t, dt);
          est.forEach((e) => { e.y -= dt * 0.006; if (e.y < 2) { e.y = 42; e.feliz = Math.random() < 0.6; e.p.setAttribute("opacity", 1); } pinta(e); e.p.setAttribute("visibility", e.y > 41 || e.y < 5 ? "hidden" : "visible"); });
          prox -= dt; if (prox < 0) { prox = 1500; filtro(); }
        });
        async function filtro() {
          const e = est.find((x) => x.feliz && x.y > 12 && x.y < 34 && x.p.getAttribute("opacity") !== "0.15");
          if (e) {
            puff.setAttribute("transform", `translate(${100} ${Math.round(e.y)})`); puff.setAttribute("opacity", 1); pop(puff); setTimeout(() => puff.setAttribute("opacity", 0), 350);
            e.feliz = false; e.p.setAttribute("opacity", 0.15);
            if (fin) { escribe = Math.max(30, escribe - 1.6); palb.setAttribute("width", Math.round(escribe)); pop(palb); }
            animo.setAttribute("fill", escribe > 40 ? T("comal") : escribe > 34 ? T("comal-claro") : T("vidrio"));
            if (fin && escribe < 36) l.reaccion("-"); else if (!fin) l.reaccion("?");
          } else l.reaccion("?");
          ciclo++; if (ciclo % 16 === 0) { escribe = 46; palb.setAttribute("width", 46); animo.setAttribute("fill", T("comal")); E.destello(0.15); }
        }
      },
    };
  }

  const FABRICAS = { azules: (m) => azules("s1" + m[0], m), zodiaco: (m) => zodiaco("s2" + m[0], m), muro: (m) => muro("s3" + m[0], m) };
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
