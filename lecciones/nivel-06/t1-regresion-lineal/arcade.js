// Capa arcade de «Regresión lineal»: Burdeos, Washington, Canadá, Berlín y Houston.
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

  // ---------- escenas de Regresión lineal ----------
  const pal = {
    ashen: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave"),
      extra: R(5, 5, 3, 2, T("vidrio"), 'opacity=".7"') + R(8, 5, 3, 2, T("vidrio"), 'opacity=".7"') },
    okun: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro"),
      extra: R(7, 10, 2, 6, T("anil")) + R(5, 5, 3, 2, T("negro"), 'opacity=".6"') + R(8, 5, 3, 2, T("negro"), 'opacity=".6"') },
    fila: [
      { saco: T("cafe"), sacoLuz: T("madera"), sacoSom: T("cafe-oscuro"), pant: T("gris"), pantSom: T("tinta"), pelo: T("negro"), sombrero: T("tinta"), sombreroLuz: T("gris") },
      { saco: T("ladrillo"), sacoLuz: T("salsa-clara"), sacoSom: T("cafe"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("oro") },
      { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("cafe") },
      { saco: T("piedra-oscura"), sacoLuz: T("piedra"), sacoSom: T("madera"), pant: T("traje"), pantSom: T("tinta"), pelo: T("gris"), sombrero: T("cafe-oscuro"), sombreroLuz: T("cafe") } ],
    medico: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"),
      extra: R(4, 14, 2, 4, T("anil")) + R(5, 12, 1, 3, T("gris")) },
    galle: { saco: T("tinta"), sacoLuz: T("gris"), sacoSom: T("sombra"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe"),
      extra: R(4, 8, 8, 2, T("cafe")) },
    cartero: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), sombrero: T("anil-gris"), sombreroLuz: T("vidrio") },
    ing: [
      { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe"), extra: R(7, 10, 2, 7, T("anil")) },
      { saco: T("teal-pix"), sacoLuz: T("crema"), sacoSom: T("teal"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") } ],
  };
  const anim = (el, kf, o) => (REDUCIR || !el.animate ? null : el.animate(kf, o));
  const vuelo = (el, x0, y0, x1, y1, dur, alto, fin) => {
    const t0 = performance.now();
    const paso = (t) => { const u = Math.min(1, (t - t0) / dur); el.setAttribute("transform", `translate(${Math.round(x0 + (x1 - x0) * u)} ${Math.round(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * alto)})`); if (u < 1) requestAnimationFrame(paso); else if (fin) fin(); };
    requestAnimationFrame(paso);
  };

  // 1 · Bodega de Burdeos: sale el sol o llueve, el termómetro sube o baja y cada botella cae en el estante a la altura de su precio.
  const COSECHAS = [[17.1, 7.5], [16.1, 7.0], [17.5, 8.1], [15.4, 6.3], [17.3, 8.5], [16.2, 6.2], [16.8, 7.2], [15.0, 6.2], [17.7, 7.1]];
  // "antes": solo las botellas en su estante. "despues": la recta las cruza y aparece la placa R2.
  function bodega(pre, modo) {
    const fin = modo === "despues";
    const piedra = pat(`${pre}-pi`, T("cafe-oscuro"), T("cafe"), 3);
    const sol = cielo(pre + "s", T("vidrio"), T("luz"), 8, 32, 52, 80);
    const botella = (c) => `${R(1, 0, 2, 3, T("tinta"))}${R(0, 3, 4, 8, c)}${R(0, 3, 1, 8, T("salsa-clara"), 'opacity=".5"')}${R(0, 6, 4, 2, T("papel"))}`;
    const rejas = `${R(92, 8, 64, 50, T("madera-clara"), 'opacity=".25"')}${[0, 1, 2, 3, 4].map((k) => R(92, 12 + k * 11, 64, 1, T("madera"))).join("")}${R(92, 8, 1, 50, T("madera"))}${R(155, 8, 1, 50, T("madera"))}`;
    let estante = ""; COSECHAS.forEach((_, i) => (estante += `<g class="bo" data-i="${i}" opacity="0">${botella(T("rosa-oscuro"))}</g>`));
    const barrica = (x) => `${R(x, 58, 22, 16, T("madera"))}${R(x, 58, 22, 2, T("madera-clara"))}${R(x + 4, 58, 2, 16, T("gris"))}${R(x + 16, 58, 2, 16, T("gris"))}${R(x + 9, 64, 4, 4, T("cafe-oscuro"))}`;
    const termo = `${R(40, 12, 6, 40, T("crema"))}${R(41, 13, 4, 38, T("blanco"))}<rect class="mercurio" x="42" y="30" width="2" height="21" fill="${T("salsa")}"/>${R(40, 50, 6, 6, T("salsa"))}`;
    const svg = `<defs>${piedra}${sol.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-pi)`)}${R(50, 6, 32, 28, T("madera"))}<g class="ventana">${sol.rects}</g>${R(52, 8, 28, 24, T("vidrio"), 'class="vidrio" opacity="0"')}
        <g class="sol">${R(62, 14, 8, 8, T("comal-claro"))}${R(60, 16, 12, 4, T("comal"))}</g><g class="lluvia" opacity="0">${[0, 1, 2, 3, 4, 5].map((k) => R(54 + k * 4, 10 + (k % 3) * 6, 1, 4, T("blanco"))).join("")}</g>
        ${R(65, 6, 2, 28, T("madera"))}${termo}${rejas}<line class="recta" x1="94" y1="52" x2="154" y2="14" stroke="${T("teal-pix")}" stroke-width="1.5" opacity="0"/>${estante}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("cafe-oscuro"))}${R(-20, 74, 200, 1, T("cafe"))}${barrica(2)}${barrica(26)}
        <g class="sujeto">${persona(pre + "-a", pal.ashen)}</g><g class="vuela" opacity="0">${botella(T("rosa-oscuro"))}</g>
        <g class="placa" opacity="0">${R(118, 60, 34, 10, T("comal"))}${R(118, 60, 34, 1, T("comal-claro"))}${txt(135, 67, "R2=0.83", T("comal-texto"), 3.6, 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "BURDEOS 1952-1980", 76)}`;
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", 66, 44);
        const bos = [...el.querySelectorAll(".bo")], vuela = el.querySelector(".vuela"), merc = el.querySelector(".mercurio"), solG = el.querySelector(".sol"), lluvia = el.querySelector(".lluvia"), vidrio = el.querySelector(".vidrio"), recta = el.querySelector(".recta"), placa = el.querySelector(".placa");
        const pos = ([t, p]) => [94 + ((t - 14.8) / 3.1) * 56, 54 - ((p - 6) / 2.7) * 44];
        bos.forEach((b, i) => { const [x, y] = pos(COSECHAS[i]); b.setAttribute("transform", `translate(${Math.round(x - 2)} ${Math.round(y - 11)})`); });
        if (REDUCIR) { a.paso(0, 16); bos.forEach((b) => b.setAttribute("opacity", 1)); if (fin) { recta.setAttribute("opacity", 1); placa.setAttribute("opacity", 1); } return; }
        let k = 0, prox = 900, fin = 0, gota = 0;
        E.loop((t, dt) => {
          a.paso(t, dt);
          gota += dt; if (gota > 120) { gota = 0; [...lluvia.children].forEach((r) => r.setAttribute("y", 10 + ((+r.getAttribute("y") - 10 + 3) % 20))); }
          prox -= dt;
          if (prox < 0) {
            if (k < COSECHAS.length) { prox = 1500; cosecha(k++); }
            else if (!fin) { fin = 1; prox = 3600; cerrar(); }
            else { fin = 0; k = 0; prox = 1000; bos.forEach((b) => b.setAttribute("opacity", 0)); recta.setAttribute("opacity", 0); placa.getAnimations().forEach((x) => x.cancel()); placa.style.opacity = 0; a.ir(66); }
          }
        });
        function cosecha(i) {
          const [temp] = COSECHAS[i], calor = (temp - 14.8) / 3.1;
          const llueve = calor < 0.45; solG.setAttribute("opacity", llueve ? 0.25 : 1); lluvia.setAttribute("opacity", llueve ? 1 : 0); vidrio.setAttribute("opacity", llueve ? 0.55 : 0);
          const h = Math.round(6 + calor * 30); merc.setAttribute("y", 51 - h); merc.setAttribute("height", h); pop(merc);
          a.ir(i % 2 ? 60 : 72); a.st.agacha = 1; setTimeout(() => (a.st.agacha = 0), 260);
          const [x, y] = pos(COSECHAS[i]);
          setTimeout(() => { vuela.setAttribute("opacity", 1); vuelo(vuela, 14, 50, x - 2, y - 11, 620, 24, async () => { vuela.setAttribute("opacity", 0); bos[i].setAttribute("opacity", 1); await golpe(bos[i], { escena: E, alto: 6 }); }); }, 420);
        }
        async function cerrar() {
          a.ir(84);
          if (!fin) { a.reaccion("?"); return; }
          recta.setAttribute("opacity", 1); anim(recta, [{ strokeDasharray: "0 80" }, { strokeDasharray: "80 0" }], { duration: 700, easing: "steps(12,end)" });
          await new Promise((r) => setTimeout(r, 760)); placa.style.opacity = 0; await golpe(placa, { escena: E, alto: 10 }); a.reaccion("!");
        }
      },
    };
  }

  // 2 · Washington, 1962: la barra de producción sube de tres en tres bloques y cada vez una persona de la fila sale contratada.
  // "antes": la fila y la barra de producción. "despues": además cae el letrero del recorte de 1964.
  function consejo(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("tinta"), 3);
    const capitolio = `${R(16, 26, 26, 8, T("crema-suave"))}${R(22, 18, 14, 8, T("crema-suave"))}${R(26, 14, 6, 4, T("crema-suave"))}${R(28, 11, 2, 3, T("crema"))}${[0, 1, 2, 3, 4].map((k) => R(18 + k * 5, 27, 1, 7, T("gris"))).join("")}`;
    const ventana = `${R(8, 6, 42, 30, T("madera"))}${R(10, 8, 38, 26, T("ventana-noche"))}${capitolio}${R(28, 8, 1, 26, T("madera"))}`;
    let bloques = ""; for (let i = 0; i < 12; i++) bloques += R(66, 52 - i * 3.6, 12, 3, T("teal-pix"), `class="bl" data-i="${i}" opacity="0"`);
    const pizarra = `${R(58, 6, 56, 50, T("tinta"))}${R(57, 5, 58, 1, T("madera"))}${R(57, 56, 58, 2, T("madera"))}${txt(61, 12, "PRODUCCION", T("crema"), 2.8)}${txt(84, 30, "3", T("comal-claro"), 7)}${txt(92, 30, ":", T("crema"), 5)}${txt(98, 30, "1", T("comal-claro"), 7)}${txt(84, 38, "%", T("crema-suave"), 2.6)}${txt(96, 38, "PTO", T("crema-suave"), 2.6)}${bloques}`;
    const puerta = `${R(140, 30, 18, 44, T("cafe-oscuro"))}${R(142, 32, 14, 42, T("madera"))}${R(153, 52, 2, 2, T("oro"))}${txt(140, 27, "EMPLEO", T("comal-claro"), 2.8)}`;
    let fila = ""; [0, 1, 2, 3].forEach((i) => (fila += persona(`${pre}-f${i}`, pal.fila[i])));
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${ventana}${pizarra}${puerta}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("anil-gris"))}${R(-20, 74, 200, 1, T("vidrio"))}
        <g class="sujeto">${persona(pre + "-o", pal.okun)}</g><g transform="translate(0 0)">${fila}</g>
        <g class="tiza" opacity="0">${R(0, 0, 2, 1, T("blanco"))}</g></g>
      ${fin ? `<g class="ley" opacity="0">${R(4, 40, 48, 12, T("panel"))}${R(4, 40, 48, 1, T("anil-gris"))}${R(4, 51, 48, 1, T("sombra"))}${txt(28, 47.5, "RECORTE 1964", T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 80, "WASHINGTON 1962", 70)}`;
    return {
      svg,
      iniciar(el, E) {
        const o = animarPersona(el, pre + "-o", 40, 44);
        const SL = [124, 110, 96, 82], fila = [0, 1, 2, 3].map((i) => animarPersona(el, `${pre}-f${i}`, SL[i], 44));
        fila.forEach((f) => (f.st.dir = 1));
        const bls = [...el.querySelectorAll(".bl")], ley = el.querySelector(".ley");
        if (REDUCIR) { o.paso(0, 16); fila.forEach((f) => f.paso(0, 16)); bls.slice(0, 6).forEach((b) => b.setAttribute("opacity", 1)); if (ley) ley.setAttribute("opacity", 1); return; }
        let orden = [0, 1, 2, 3], n = 0, prox = 1100, sub = 0;
        E.loop((t, dt) => {
          o.paso(t, dt); fila.forEach((f) => f.paso(t, dt));
          prox -= dt;
          if (prox < 0) {
            if (n >= 12) { prox = 1500; n = 0; bls.forEach((b) => b.setAttribute("opacity", 0)); if (ley) { ley.style.opacity = 0; ley.getAnimations().forEach((x) => x.cancel()); } return; }
            if (ley && n === 6) { ley.setAttribute("opacity", 1); ley.style.opacity = 0; golpe(ley, { escena: E, alto: 8 }); }
            prox = 700; bloque(n++); sub++;
            if (sub === 3) { sub = 0; prox = 1600; setTimeout(contrata, 450); }
          }
        });
        async function bloque(i) {
          o.ir(50 + (i % 2) * 4); o.st.agacha = 1; setTimeout(() => (o.st.agacha = 0), 200);
          bls[i].setAttribute("opacity", 1); bls[i].style.opacity = 0; await golpe(bls[i], { alto: 5 });
        }
        function contrata() {
          const sale = orden.shift(), f = fila[sale];
          f.reaccion("$"); f.ir(170); o.reaccion("!");
          orden.forEach((k, j) => fila[k].ir(SL[j]));
          setTimeout(() => { f.st.x = 60; f.ir(SL[3]); f.st.dir = 1; orden.push(sale); }, 2600);
          setTimeout(() => { orden.forEach((k, j) => fila[k].ir(SL[j])); }, 2700);
        }
      },
    };
  }

  // 3 · Laboratorio, 1976: aparecen pacientes en la gráfica; la recta se estira hasta un bebé con «?» y hasta el 140.
  // "antes": pacientes y recta dentro de sus datos. "despues": la recta se estira hasta el bebé y el 140.
  function clinica(pre, modo) {
    const fin = modo === "despues";
    const azulejo = pat(`${pre}-az`, T("crema"), T("vidrio"), 1);
    let frascos = ""; for (let i = 0; i < 8; i++) frascos += `${R(6 + i * 6, 18, 4, 7, T("papel"))}${R(6 + i * 6, 21 - (i % 3), 4, 4 + (i % 3), T("comal-claro"), 'opacity=".7"')}${R(7 + i * 6, 16, 2, 2, T("gris"))}`;
    const repisa = R(4, 25, 50, 2, T("madera")) + frascos;
    const graf = `${R(64, 6, 92, 56, T("papel"))}${R(64, 6, 92, 1, T("blanco"))}${R(72, 10, 1, 46, T("gris"))}${R(72, 55, 80, 1, T("gris"))}${R(80, 10, 50, 45, T("teal-pix"), 'opacity=".15"')}
      ${txt(74, 61, "0", T("tinta"), 2.6)}${(fin ? txt(140, 61, "140", T("tinta"), 2.6) : "")}${txt(66, 16, "28", T("salsa"), 2.6, 'class="v28" opacity="0"')}
      <line class="rbase" x1="80" y1="26" x2="130" y2="44" stroke="${T("teal")}" stroke-width="1.2" opacity="0"/>
      <line class="rizq" x1="80" y1="26" x2="80" y2="26" stroke="${T("salsa")}" stroke-width="1" stroke-dasharray="2 1"/>
      <line class="rder" x1="130" y1="44" x2="130" y2="44" stroke="${T("salsa")}" stroke-width="1" stroke-dasharray="2 1"/>`;
    let puntos = ""; for (let i = 0; i < 18; i++) { const ed = 18 + (i / 17) * 74, x = 80 + ((ed - 18) / 74) * 50, y = 26 + ((ed - 18) / 74) * 18 + ((i * 7) % 5) - 2; puntos += R(Math.round(x), Math.round(y), 1, 1, T("tinta"), `class="pt" opacity="0"`); }
    const bebe = `<g class="bebe" opacity="0">${R(0, 4, 8, 5, T("blanco"))}${R(1, 0, 5, 5, T("piel"))}${R(2, 2, 1, 1, T("negro"))}${R(4, 2, 1, 1, T("negro"))}${R(-1, 9, 10, 1, T("crema-suave"))}</g><g class="preg" opacity="0">${txt(0, 0, "?", T("salsa"), 6)}</g>`;
    const svg = `<defs>${azulejo}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-az)`)}${repisa}${graf}${puntos}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("piedra-oscura"))}${R(-20, 74, 200, 1, T("piedra"))}${R(4, 58, 40, 3, T("gris"))}${R(8, 61, 2, 13, T("gris"))}${R(38, 61, 2, 13, T("gris"))}${R(12, 52, 6, 6, T("vidrio"))}${R(22, 50, 4, 8, T("comal-claro"), 'opacity=".7"')}
        <g class="sujeto">${persona(pre + "-d", pal.medico)}</g><g transform="translate(58 47)">${bebe}</g></g>
      ${etiqueta(4, 80, "CANADA 1976", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const d = animarPersona(el, pre + "-d", 30, 44);
        const pts = [...el.querySelectorAll(".pt")], base = el.querySelector(".rbase"), izq = el.querySelector(".rizq"), der = el.querySelector(".rder"), bebe = el.querySelector(".bebe"), preg = el.querySelector(".preg"), v28 = el.querySelector(".v28");
        const extiende = (k) => { izq.setAttribute("x2", 80 - 8 * k); izq.setAttribute("y2", 26 - 2.9 * k); der.setAttribute("x2", 130 + 20 * k); der.setAttribute("y2", 44 + 7.3 * k); };
        if (REDUCIR) { d.paso(0, 16); pts.forEach((p) => p.setAttribute("opacity", 1)); base.setAttribute("opacity", 1); if (fin) { extiende(1); bebe.setAttribute("opacity", 1); } return; }
        let fase = 0, i = 0, prox = 700, k = 0;
        E.loop((t, dt) => {
          d.paso(t, dt); prox -= dt;
          if (fase === 1) { k = Math.min(1, k + dt / 1600); extiende(Math.floor(k * 8) / 8); if (k >= 1) { fase = 2; prox = 200; } }
          if (prox > 0) return;
          if (fase === 0) { if (i < pts.length) { pts[i].setAttribute("opacity", 1); pop(pts[i]); i++; prox = 160; d.ir(36 + (i % 3) * 3); } else { base.setAttribute("opacity", 1); anim(base, [{ strokeDasharray: "0 60" }, { strokeDasharray: "60 0" }], { duration: 500, easing: "steps(8,end)" }); fase = fin ? 1 : 3; prox = fin ? 0 : 3200; k = 0; d.ir(50); if (!fin) d.reaccion("?"); } }
          else if (fase === 2) { fase = 3; prox = 3200; aparece(); }
          else if (fase === 3) { fase = 0; i = 0; prox = 900; pts.forEach((p) => p.setAttribute("opacity", 0)); base.setAttribute("opacity", 0); extiende(0); [bebe, preg, v28].forEach((x) => { x.getAnimations().forEach((a) => a.cancel()); x.style.opacity = 0; x.setAttribute("opacity", 0); }); d.ir(30); }
        });
        async function aparece() {
          v28.setAttribute("opacity", 1); pop(v28);
          bebe.setAttribute("opacity", 1); bebe.style.opacity = 0; await golpe(bebe, { escena: E, alto: 8 });
          preg.setAttribute("transform", "translate(3 -2)"); preg.setAttribute("opacity", 1); pop(preg); d.reaccion("?");
        }
      },
    };
  }

  // 4 · Berlín, 23 de septiembre de 1846: Urano se aparta de su marca; llega la carta, gira el telescopio y aparece Neptuno.
  // "antes": Urano se aparta de su marca y nadie sabe por qué. "despues": llega la carta, gira el telescopio y aparece Neptuno.
  function urano(pre, modo) {
    const fin = modo === "despues";
    let estrellas = ""; for (let i = 0; i < 34; i++) estrellas += R((i * 47) % 156 + 2, (i * 29) % 46 + 2, 1, 1, i % 5 ? T("crema-suave") : T("blanco"), `class="es" data-i="${i}"`);
    const cuerpo = cielo(pre, T("noche"), T("cielo-bajo"), -10, 60);
    const domo = `${R(110, 30, 44, 44, T("piedra-oscura"))}${R(110, 30, 44, 2, T("piedra"))}${R(114, 20, 36, 10, T("piedra"))}${R(118, 14, 28, 6, T("piedra"))}${R(124, 10, 16, 4, T("piedra"))}${R(130, 10, 4, 20, T("tinta"))}${R(126, 54, 12, 20, T("cafe-oscuro"))}${R(116, 40, 6, 6, T("ventana"))}`;
    const tubo = `<g class="tubo" transform="rotate(-40 132 22)">${R(130, 8, 4, 16, T("gris"))}${R(130, 6, 4, 2, T("crema-suave"))}</g>`;
    const svg = `<defs>${cuerpo.defs}</defs>
      <g class="capa" data-f="0.2">${cuerpo.rects}${estrellas}
        <g class="pred">${R(-2, 0, 5, 1, T("comal"))}${R(0, -2, 1, 5, T("comal"))}</g>
        <line class="res" x1="0" y1="0" x2="0" y2="0" stroke="${T("salsa")}" stroke-width="1"/>
        <g class="ura">${R(-1, -1, 3, 3, T("vidrio"))}${R(0, 0, 1, 1, T("blanco"))}</g>
        ${fin ? `<g class="nep" opacity="0">${R(-2, -2, 4, 4, T("anil"))}${R(-1, -1, 1, 1, T("blanco"))}${txt(5, 1, "NEPTUNO", T("crema"), 2.8)}</g>` : ""}</g>
      <g class="capa" data-f="0.6">${R(-20, 56, 200, 18, T("tinta"))}${R(-20, 56, 200, 1, T("gris"))}${domo}${tubo}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("cafe-oscuro"))}${R(-20, 74, 200, 1, T("cafe"))}
        <g class="sujeto">${persona(pre + "-g", pal.galle)}${persona(pre + "-c", pal.cartero)}</g>
        <g class="carta" opacity="0">${R(0, 0, 7, 5, T("papel"))}${R(0, 0, 7, 1, T("papel-sombra"))}${R(3, 2, 1, 1, T("salsa"))}</g></g>
      ${etiqueta(4, 80, fin ? "BERLIN 1846" : "URANO 1845", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const g = animarPersona(el, pre + "-g", 96, 44), c = animarPersona(el, pre + "-c", -24, 44);
        const pred = el.querySelector(".pred"), ura = el.querySelector(".ura"), res = el.querySelector(".res"), nep = el.querySelector(".nep"), tubo = el.querySelector(".tubo"), carta = el.querySelector(".carta"), es = [...el.querySelectorAll(".es")];
        const lugar = (u) => { const px = 12 + u * 80, py = 30 - Math.sin(u * 3.1) * 16, dv = Math.round(-5 * Math.sin(u * 5.5) * u - 3 * u); pred.setAttribute("transform", `translate(${Math.round(px)} ${Math.round(py)})`); ura.setAttribute("transform", `translate(${Math.round(px)} ${Math.round(py + dv)})`); res.setAttribute("x1", Math.round(px)); res.setAttribute("y1", Math.round(py)); res.setAttribute("x2", Math.round(px)); res.setAttribute("y2", Math.round(py + dv)); };
        if (REDUCIR) { g.paso(0, 16); c.paso(0, 16); lugar(0.8); if (nep) { nep.setAttribute("transform", "translate(104 14)"); nep.setAttribute("opacity", 1); } return; }
        let u = 0, fase = 0, prox = 0, brillo = 0;
        E.loop((t, dt) => {
          g.paso(t, dt); c.paso(t, dt);
          brillo += dt; if (brillo > 260) { brillo = 0; es[Math.floor(Math.random() * es.length)].setAttribute("opacity", Math.random() < 0.5 ? 0.3 : 1); }
          if (fase === 0) { u = Math.min(1, u + dt / 7000); lugar(Math.floor(u * 40) / 40); if (u >= 0.55 && !prox) { prox = 1; if (fin) llega(); else { g.reaccion("?"); setTimeout(reinicia, 4200); } } }
          if (fase === 2) { fase = 3; setTimeout(reinicia, 4200); }
        });
        function llega() {
          c.ir(80);
          setTimeout(() => { carta.setAttribute("opacity", 1); vuelo(carta, 92, 52, 100, 52, 300, 6, () => { c.reaccion("!"); g.reaccion("!"); c.ir(-30); setTimeout(apunta, 700); }); }, 2500);
        }
        async function apunta() {
          carta.setAttribute("opacity", 0); g.ir(118);
          for (let a = -40; a <= -12; a += 4) { tubo.setAttribute("transform", `rotate(${a} 132 22)`); await new Promise((r) => setTimeout(r, 90)); }
          nep.setAttribute("transform", "translate(104 14)"); nep.setAttribute("opacity", 1); nep.style.opacity = 0;
          await golpe(nep, { escena: E, alto: 6 }); E.destello(0.3); g.reaccion("!"); fase = 2;
        }
        function reinicia() { if (nep) { nep.getAnimations().forEach((a) => a.cancel()); nep.style.opacity = 0; nep.setAttribute("opacity", 0); } tubo.setAttribute("transform", "rotate(-40 132 22)"); u = 0; prox = 0; fase = 0; g.ir(96); c.st.x = -24; c.ir(-24); }
      },
    };
  }

  // 5 · Houston, enero de 2003: en una pantalla la espuma golpea el ala; en otra, la recta corta se estira hasta salirse.
  // "antes": el impacto y la recta corta. "despues": la recta se estira fuera de sus datos y queda la placa STS-107.
  function control(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("panel"), 3);
    const pantalla = (x, w) => `${R(x, 6, w, 34, T("sombra"))}${R(x + 2, 8, w - 4, 30, T("ventana-noche"))}${R(x, 6, w, 1, T("anil-gris"))}`;
    const nave = `<g class="nave">${R(20, 22, 26, 4, T("blanco"))}${R(18, 23, 4, 2, T("crema-suave"))}${R(30, 26, 10, 3, T("crema-suave"), 'class="ala"')}${R(44, 20, 4, 3, T("blanco"))}</g><g class="espuma" opacity="0">${R(0, 0, 3, 2, T("comal"))}</g><g class="chispa" opacity="0">${R(33, 27, 4, 1, T("luz"))}${R(34, 26, 1, 3, T("luz"))}</g>`;
    let pts = ""; for (let i = 0; i < 7; i++) pts += R(92 + i * 2, 32 - i * 1.2 - (i % 2), 1, 1, T("crema"));
    const graf = `${R(88, 12, 1, 24, T("crema-suave"))}${R(88, 35, 62, 1, T("crema-suave"))}${pts}<line class="ext" x1="92" y1="32" x2="106" y2="24" stroke="${T("teal-pix")}" stroke-width="1"/>${R(104, 12, 46, 23, T("salsa"), 'opacity=".12"')}${txt(110, 17, "SIN DATOS", T("salsa-clara"), 2.6)}<g class="pq" opacity="0">${txt(146, 12, "?", T("comal-claro"), 6)}</g>`;
    const consola = (x) => `${R(x, 58, 34, 4, T("gris"))}${R(x, 62, 34, 12, T("tinta"))}${R(x + 4, 50, 12, 8, T("sombra"))}${R(x + 5, 51, 10, 6, T("teal"), 'class="mon"')}${R(x + 20, 50, 10, 8, T("sombra"))}${R(x + 21, 51, 8, 6, T("anil"), 'class="mon"')}`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${pantalla(10, 64)}${nave}${pantalla(84, 70)}${graf}${R(-20, 44, 200, 2, T("anil-gris"))}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("gris"))}${R(-20, 74, 200, 1, T("anil-gris"))}${consola(14)}${consola(96)}
        <g class="sujeto">${persona(pre + "-a", pal.ing[0])}${persona(pre + "-b", pal.ing[1])}</g></g>
      ${fin ? `<g class="placa5" opacity="0">${R(40, 44, 80, 10, T("panel"))}${R(40, 44, 80, 1, T("anil-gris"))}${txt(80, 50.5, "STS-107  1 FEB 2003", T("crema"), 3, 'text-anchor="middle"')}</g>` : ""}
      ${etiqueta(4, 80, "HOUSTON ENE 2003", 72)}`;
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", 52, 44), b = animarPersona(el, pre + "-b", 132, 44);
        b.st.dir = -1;
        const placa5 = el.querySelector(".placa5"), esp = el.querySelector(".espuma"), chispa = el.querySelector(".chispa"), ext = el.querySelector(".ext"), pq = el.querySelector(".pq"), mons = [...el.querySelectorAll(".mon")];
        if (REDUCIR) { a.paso(0, 16); b.paso(0, 16); if (fin) { ext.setAttribute("x2", 150); ext.setAttribute("y2", 6); placa5.setAttribute("opacity", 1); } return; }
        let prox = 1200, fase = 0, parp = 0;
        E.loop((t, dt) => {
          a.paso(t, dt); b.paso(t, dt);
          parp += dt; if (parp > 400) { parp = 0; mons.forEach((m) => m.setAttribute("opacity", Math.random() < 0.15 ? 0.6 : 1)); }
          prox -= dt; if (prox > 0) return;
          if (fase === 0) { fase = 1; prox = 2400; impacto(); }
          else if (fase === 1) { fase = 2; prox = 3600; if (fin) estira(); else b.reaccion("?"); }
          else { fase = 0; prox = 1500; ext.setAttribute("x2", 106); ext.setAttribute("y2", 24); pq.setAttribute("opacity", 0); if (placa5) placa5.setAttribute("opacity", 0); a.ir(52); }
        });
        function impacto() {
          esp.setAttribute("opacity", 1);
          vuelo(esp, 14, 16, 33, 25, 520, 4, () => { esp.setAttribute("opacity", 0); chispa.setAttribute("opacity", 1); E.sacudir(0.6); setTimeout(() => chispa.setAttribute("opacity", 0), 300); a.reaccion("!"); });
        }
        async function estira() {
          a.ir(90);
          for (let k = 1; k <= 11; k++) { ext.setAttribute("x2", 106 + k * 4); ext.setAttribute("y2", Math.round(24 - k * 2.4)); await new Promise((r) => setTimeout(r, 110)); }
          pq.setAttribute("opacity", 1); pq.style.opacity = 0; await golpe(pq, { alto: 6 }); b.reaccion("?"); placa5.setAttribute("opacity", 1); placa5.style.opacity = 0; golpe(placa5, { escena: E, alto: 8 });
        }
      },
    };
  }

  const FABRICAS = { bodega: (m) => bodega("s1" + m[0], m), consejo: (m) => consejo("s2" + m[0], m), clinica: (m) => clinica("s3" + m[0], m), urano: (m) => urano("s4" + m[0], m), control: (m) => control("s5" + m[0], m) };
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
