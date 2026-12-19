// Capa arcade de «Nivel 14 · Entrega responsable». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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


  // ---------- escenas de Entrega responsable ----------
  const pal = {
    aclu: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    hosp: { saco: T("crema-suave"), sacoLuz: T("blanco"), sacoSom: T("piedra-oscura"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("oro") },
    ops: { saco: "var(--teal)", sacoLuz: T("vidrio"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    ms: { saco: T("naranja"), sacoLuz: T("comal-claro"), sacoSom: T("ladrillo"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
  };
  const carita = (x, y, cls, fill) => `<g class="${cls}">${R(x, y, 7, 8, fill)}${R(x + 1, y + 1, 5, 4, T("piel"))}${R(x + 2, y + 2, 1, 1, T("negro"))}${R(x + 4, y + 2, 1, 1, T("negro"))}${R(x + 1, y + 6, 5, 2, T("traje"))}</g>`;

  // 1 · Fila de retratos y pared de fotos de arresto.
  // "antes": un haz recorre los retratos. "despues": 28 de ellos se marcan en rojo.
  function caras(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("pared"), 2);
    let pared = ""; for (let i = 0; i < 18; i++) pared += carita(6 + (i % 6) * 9, 6 + Math.floor(i / 6) * 11, "mg", T("gris"));
    let fila = ""; for (let i = 0; i < 40; i++) fila += carita(66 + (i % 10) * 9, 6 + Math.floor(i / 10) * 11, "cg", T("anil-gris"));
    const cont = fin ? `<text class="cnt" x="110" y="56" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("salsa")}"></text>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, `url(#${pre}-mu)`)}${pared}${txt(10, 43, "ARRESTOS", T("crema-suave"), 2.6)}</g>
      <g class="capa" data-f="0.8">${fila}<rect class="haz" x="66" y="4" width="3" height="46" fill="var(--lime)" opacity=".6"/>${cont}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("suelo"))}${R(-20, 70, 200, 1, T("pared"))}<g class="sujeto">${persona(pre + "-p", pal.aclu)}</g></g>
      ${etiqueta(4, 80, "JULIO 2018", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 30, 42);
        const cs = [...el.querySelectorAll(".cg rect:first-child")], haz = el.querySelector(".haz"), cnt = el.querySelector(".cnt");
        const marcar = [1, 3, 4, 7, 9, 11, 12, 14, 16, 18, 19, 21, 22, 24, 25, 27, 28, 30, 31, 33, 34, 35, 36, 37, 38, 39, 5, 15];
        if (REDUCIR) { p.paso(0, 16); if (fin) { marcar.forEach((i) => cs[i].setAttribute("fill", T("salsa"))); cnt.textContent = "28 / 535"; } return; }
        let x = 66, fase = "barre", t0 = 0, k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "barre") { x += dt * 0.03; haz.setAttribute("x", Math.round(x)); if (x > 156) { x = 66; p.reaccion(fin ? "!" : "?"); fase = fin ? "marca" : "pausa"; t0 = fin ? 200 : 1600; } }
          else if (fase === "marca" && t0 < 0) { if (k < marcar.length) { cs[marcar[k]].setAttribute("fill", T("salsa")); k++; cnt.textContent = `${k} / 535`; t0 = 110; } else { E.sacudir(1); fase = "pausa"; t0 = 3200; } }
          else if (fase === "pausa" && t0 < 0) { cs.forEach((c) => c.setAttribute("fill", T("anil-gris"))); if (cnt) cnt.textContent = ""; k = 0; fase = "barre"; }
        });
      },
    };
  }

  // 2 · Archivo de expedientes y una cinta de bitácora.
  // "antes": alguien abre un expediente y aparece un periódico. "despues": la cinta corre, un usuario se ilumina y cae un sello con la multa.
  function expediente(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("cielo"), T("anil-gris"), 2);
    let arch = ""; for (let i = 0; i < 4; i++) arch += `${R(14, 18 + i * 13, 34, 12, T("piedra-oscura"))}${R(28, 22 + i * 13, 6, 2, T("tinta"))}`;
    const exp = `<g class="exp">${R(56, 40, 14, 10, T("papel"))}${R(58, 43, 10, 1, T("tinta"))}${R(58, 46, 8, 1, T("tinta"))}</g>`;
    const diario = `<g class="dia" opacity="0">${R(118, 8, 34, 24, T("papel"))}${R(120, 10, 30, 5, T("tinta"))}${txt(135, 14, "ENQUIRER", T("papel"), 2.4, 'text-anchor="middle"')}${R(121, 18, 28, 1, T("papel-sombra"))}${R(121, 21, 28, 1, T("papel-sombra"))}${R(121, 24, 20, 1, T("papel-sombra"))}</g>`;
    const US = ["U.0412", "U.1187", "U.0093", "U.2210", "U.0771", "U.1650"];
    const cinta = fin ? `${R(74, 50, 82, 18, T("negro"))}<g class="cin">${US.map((u, i) => `<text class="us" x="${78}" y="${56 + i * 6}" font-family="'Press Start 2P',monospace" font-size="2.6" fill="var(--lime)">${u} ABRIO EXP</text>`).join("")}</g><g class="multa" opacity="0">${R(100, 34, 54, 10, T("comal"))}${txt(127, 40.5, "865,500 USD", T("comal-texto"), 3, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${muro}<clipPath id="${pre}-cl"><rect x="74" y="50" width="82" height="18"/></clipPath></defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("suelo"))}${R(-20, 70, 200, 1, T("pared"))}${arch}${R(52, 50, 22, 20, T("madera"))}${exp}${diario}${cinta.replace('<g class="cin">', `<g clip-path="url(#${pre}-cl)"><g class="cin">`).replace('</g><g class="multa"', '</g></g><g class="multa"')}
        <g class="sujeto">${persona(pre + "-p", pal.hosp)}</g></g>
      ${etiqueta(4, 80, fin ? "2005-2008" : "LOS ANGELES", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 30, 42);
        const exp = el.querySelector(".exp"), dia = el.querySelector(".dia"), cin = el.querySelector(".cin"), us = [...el.querySelectorAll(".us")], multa = el.querySelector(".multa");
        if (REDUCIR) { p.paso(0, 16); dia.setAttribute("opacity", 1); if (fin) { us[3].setAttribute("fill", T("salsa")); multa.setAttribute("opacity", 1); } return; }
        let fase = "camina", t0 = 0, y = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "camina") { p.ir(46); if (Math.abs(p.st.x - 46) < 1) { pop(exp); exp.setAttribute("transform", "translate(0 -4)"); fase = "sale"; t0 = 800; } }
          else if (fase === "sale" && t0 < 0) { dia.setAttribute("opacity", 1); golpe(dia, { escena: E, alto: 8 }); p.reaccion("?"); fase = fin ? "cinta" : "pausa"; t0 = fin ? 600 : 3000; }
          else if (fase === "cinta") { y = Math.min(18, y + dt * 0.01); cin.setAttribute("transform", `translate(0 ${-Math.round(y)})`); if (y >= 18 && t0 < 0) { us[3].setAttribute("fill", T("salsa")); pop(us[3]); p.reaccion("!"); fase = "multa"; t0 = 900; } }
          else if (fase === "multa" && t0 < 0) { multa.setAttribute("opacity", 1); golpe(multa, { escena: E, alto: 10 }); fase = "pausa"; t0 = 3200; }
          else if (fase === "pausa" && t0 < 0) { dia.setAttribute("opacity", 0); dia.style.opacity = ""; exp.removeAttribute("transform"); if (cin) { cin.removeAttribute("transform"); us[3].setAttribute("fill", "var(--lime)"); multa.setAttribute("opacity", 0); multa.style.opacity = ""; } y = 0; p.ir(30); fase = "volver"; t0 = 1600; }
          else if (fase === "volver" && t0 < 0) fase = "camina";
        });
      },
    };
  }

  // 3 · Cuadrícula de sitios en la nube y un script.
  // "antes": el script avanza hacia los sitios. "despues": los sitios desaparecen y vuelven poco a poco mientras el contador va de día 1 a día 14.
  function sitios(pre, modo) {
    const fin = modo === "despues";
    const c1 = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 70);
    let cel = ""; for (let i = 0; i < 48; i++) cel += R(64 + (i % 12) * 7.5, 12 + Math.floor(i / 12) * 11, 6, 8, "var(--teal)", 'class="si"');
    const scr = `<g class="scr">${R(0, 0, 14, 18, T("papel"))}${R(0, 0, 14, 2, T("papel-sombra"))}${R(2, 4, 10, 1, T("tinta"))}${R(2, 7, 8, 1, T("tinta"))}${R(2, 10, 10, 1, T("tinta"))}${R(2, 13, 6, 1, T("tinta"))}</g>`;
    const dia = fin ? `<text class="dia" x="110" y="64" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("comal-claro")}"></text>` : "";
    const svg = `<defs>${c1.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${c1.rects}</g>
      <g class="capa" data-f="0.8">${cel}${dia}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("suelo"))}${R(-20, 70, 200, 1, T("pared"))}<g class="sp">${scr}</g>
        <g class="sujeto">${persona(pre + "-p", pal.ops)}</g></g>
      ${etiqueta(4, 80, "5 ABR 2022", 42)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 12, 42);
        const si = [...el.querySelectorAll(".si")], sp = el.querySelector(".sp"), dia = el.querySelector(".dia");
        const orden = si.map((_, i) => i).sort((a, b) => ((a * 37) % 48) - ((b * 37) % 48));
        if (REDUCIR) { p.paso(0, 16); sp.setAttribute("transform", "translate(40 30)"); if (fin) { orden.slice(0, 30).forEach((i) => si[i].setAttribute("opacity", 0.15)); dia.textContent = "DIA 14"; } return; }
        let x = 30, fase = "avanza", t0 = 0, k = 0, d = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "avanza") { x += dt * 0.012; sp.setAttribute("transform", `translate(${Math.round(x)} ${30 + Math.round(Math.sin(t / 200))})`); if (x > 48) { p.reaccion(fin ? "!" : "…"); fase = fin ? "borra" : "pausa"; t0 = fin ? 0 : 2400; } }
          else if (fase === "borra" && t0 < 0) { if (k < si.length) { si[orden[k]].setAttribute("opacity", 0.12); k++; t0 = 30; } else { E.sacudir(1.4); fase = "dias"; k = 0; d = 0; t0 = 500; } }
          else if (fase === "dias" && t0 < 0) { d++; dia.textContent = "DIA " + d; const meta = d < 3 ? 0 : Math.round((d - 2) / 12 * 48); while (k < meta) { si[orden[k]].setAttribute("opacity", 1); k++; } t0 = 320; if (d >= 14) { fase = "pausa"; t0 = 2800; } }
          else if (fase === "pausa" && t0 < 0) { si.forEach((s) => s.setAttribute("opacity", 1)); if (dia) dia.textContent = ""; x = 30; k = 0; fase = "avanza"; }
        });
      },
    };
  }

  // 4 · Taquilla de un servicio en la nube con un ícono de cara.
  // "antes": llegan peticiones de clientes. "despues": letrero de cerrado a nuevos, calendario hasta junio de 2023 y solo queda una ventanilla de accesibilidad.
  function taquilla(pre, modo) {
    const fin = modo === "despues";
    const c1 = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 50);
    const caseta = `${R(90, 18, 60, 52, T("ladrillo"))}${R(88, 14, 64, 6, T("salsa"))}${R(96, 26, 20, 16, T("vidrio"))}${R(124, 26, 20, 16, T("vidrio"))}${R(102, 30, 8, 8, T("piel"))}${R(104, 32, 1, 1, T("negro"))}${R(107, 32, 1, 1, T("negro"))}${R(104, 35, 4, 1, T("negro"))}${txt(134, 36, "A11Y", T("tinta"), 2.6, 'text-anchor="middle"')}`;
    let pet = ""; for (let i = 0; i < 4; i++) pet += R(0, 0, 4, 3, T("crema"), 'class="pt" opacity="0"');
    const cartel = fin ? `<g class="cer" opacity="0">${R(94, 46, 52, 9, T("crema"))}${txt(120, 52, "CERRADO A NUEVOS", T("salsa"), 2.4, 'text-anchor="middle"')}</g><g class="tapa" opacity="0">${R(96, 26, 20, 16, T("tinta"))}</g><text class="cal" x="120" y="64" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.8" fill="${T("crema")}"></text>` : "";
    const svg = `<defs>${c1.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${c1.rects}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("suelo"))}${R(-20, 70, 200, 1, T("pared"))}${caseta}${pet}${cartel}
        <g class="sujeto">${persona(pre + "-p", pal.ms)}</g></g>
      ${etiqueta(4, 80, "21 JUN 2022", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 30, 42);
        const pts = [...el.querySelectorAll(".pt")], cer = el.querySelector(".cer"), tapa = el.querySelector(".tapa"), cal = el.querySelector(".cal");
        const MES = ["JUN 2022", "SEP 2022", "DIC 2022", "MAR 2023", "30 JUN 2023"];
        if (REDUCIR) { p.paso(0, 16); if (fin) { cer.setAttribute("opacity", 1); tapa.setAttribute("opacity", 1); cal.textContent = MES[4]; } return; }
        let u = 0, fase = "llegan", t0 = 3000, k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt; u += dt / 1500;
          pts.forEach((q, i) => { const v = (u + i / 4) % 1, cortar = fase !== "llegan" && fin; q.setAttribute("x", Math.round(-4 + v * 100)); q.setAttribute("y", 34 + (i % 2) * 3); q.setAttribute("opacity", cortar && v > 0.9 && i % 4 !== 3 ? 0 : 1); if (cortar && i % 4 !== 3 && v > 0.85) q.setAttribute("opacity", 0); });
          if (fase === "llegan" && t0 < 0) { p.reaccion(fin ? "!" : "?"); fase = fin ? "cierra" : "pausa"; t0 = fin ? 400 : 2400; }
          else if (fase === "cierra" && t0 < 0) { cer.setAttribute("opacity", 1); golpe(cer, { escena: E, alto: 8 }); fase = "cal"; t0 = 900; }
          else if (fase === "cal" && t0 < 0) { cal.textContent = MES[k]; k++; t0 = 550; if (k === MES.length) { tapa.setAttribute("opacity", 1); pop(tapa); E.sacudir(0.8); fase = "pausa"; t0 = 3200; } }
          else if (fase === "pausa" && t0 < 0) { if (cer) { cer.setAttribute("opacity", 0); cer.style.opacity = ""; tapa.setAttribute("opacity", 0); cal.textContent = ""; } k = 0; fase = "llegan"; t0 = 3000; }
        });
      },
    };
  }

  const FABRICAS = { caras: (m) => caras("c1" + m[0], m), expediente: (m) => expediente("c2" + m[0], m), sitios: (m) => sitios("c3" + m[0], m), taquilla: (m) => taquilla("c4" + m[0], m) };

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
