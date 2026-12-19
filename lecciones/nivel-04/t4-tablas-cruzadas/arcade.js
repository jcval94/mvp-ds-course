// Capa arcade de «Tablas cruzadas»: Glasgow 1867, la planta de Merck en 2004 y Londres 1948.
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


  // ---------- escenas de Tablas cruzadas ----------
  const pal = {
    lister: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe"),
      extra: R(7, 10, 2, 3, T("blanco")) + R(4, 8, 1, 2, T("cafe")) + R(11, 8, 1, 2, T("cafe")) },
    ejecutivo: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave"),
      extra: R(7, 10, 2, 6, T("salsa")) },
    doll: { saco: T("cafe"), sacoLuz: T("madera-clara"), sacoSom: T("cafe-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"),
      sombrero: T("cafe-oscuro"), sombreroLuz: T("madera") },
  };

  // 1 · Sala de amputados, Glasgow: Lister rocía fenol cama por cama.
  // "antes": el pizarrón solo cuenta muertes (16 y 6). "despues": muertes entre amputados (16/35 y 6/40).
  function glasgow(pre, modo) {
    const fin = modo === "despues", N0 = fin ? "16/35" : "16", N1 = fin ? "6/40" : "6";
    const muro = pat(`${pre}-mu`, T("piedra-oscura"), T("piedra"), 3);
    const luz = pat(`${pre}-lz`, "", T("luz"), 2);
    const ventana = (x) => `${R(x, 8, 14, 24, T("madera"))}${R(x + 1, 9, 12, 22, T("ventana-noche"))}${R(x + 7, 9, 1, 22, T("madera"))}${R(x + 1, 19, 12, 1, T("madera"))}`;
    const cama = (x, i) => `<g class="cama" data-i="${i}" transform="translate(${x} 58)">${R(0, 4, 22, 2, T("madera"))}${R(0, -2, 2, 12, T("madera"))}${R(20, 1, 2, 9, T("madera"))}${R(2, 1, 5, 3, T("papel"))}<g class="manta">${R(7, 1, 13, 4, T("crema"))}</g>${R(1, 10, 1, 2, T("cafe-oscuro"))}${R(20, 10, 1, 2, T("cafe-oscuro"))}</g>`;
    let camas = ""; [6, 36, 92, 122].forEach((x, i) => (camas += cama(x, i)));
    const lampara = (x) => `${R(x, 0, 1, 14, T("gris"))}${R(x - 2, 14, 5, 3, T("oro"))}<g class="flama">${R(x - 1, 12, 3, 2, T("luz"))}</g>${R(x - 10, 17, 21, 14, `url(#${pre}-lz)`, 'class="halo"')}`;
    const pizarron = `${R(60, 10, 40, 28, T("madera"))}${R(62, 12, 36, 24, T("tinta"))}${txt(80, 18, fin ? "AMPUTADOS" : "MUERTES", T("crema"), 2.6, 'text-anchor="middle"')}<text class="pz-t" x="80" y="25" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">1864-66</text><text class="pz-n" x="80" y="32.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("crema")}">${N0}</text>`;
    const atomizador = `<g class="atom">${R(0, 0, 4, 5, T("oro"))}${R(1, -2, 2, 2, T("gris"))}${R(4, 1, 4, 1, T("gris"))}</g>`;
    let niebla = ""; for (let i = 0; i < 10; i++) niebla += R(0, 0, 2, 2, T("vidrio"), 'class="nb" opacity="0"');
    const svg = `<defs>${muro}${luz}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${ventana(16)}${ventana(128)}${pizarron}${R(-20, 50, 200, 1, T("piedra"))}</g>
      <g class="capa" data-f="0.6">${lampara(48)}${lampara(112)}</g>
      <g class="capa" data-f="1">${R(-20, 72, 200, 22, T("madera"))}${[0, 1, 2, 3, 4, 5, 6].map((k) => R(-20 + k * 30, 72, 1, 22, T("cafe-oscuro"))).join("")}${camas}
        <g class="sujeto">${persona(pre + "-l", pal.lister)}</g>${atomizador}${niebla}</g>
      ${etiqueta(4, 80, "GLASGOW 1867", 58)}`;
    return {
      svg,
      iniciar(el, E) {
        const l = animarPersona(el, pre + "-l", 70, 44);
        const camas = [...el.querySelectorAll(".cama")], atom = el.querySelector(".atom"), pzT = el.querySelector(".pz-t"), pzN = el.querySelector(".pz-n");
        const flamas = [...el.querySelectorAll(".flama")], halos = [...el.querySelectorAll(".halo")];
        const nb = [...el.querySelectorAll(".nb")].map((n) => ({ n, x: 0, y: 0, vx: 0, vy: 0, vida: 0 }));
        const XS = [6, 36, 92, 122]; let fase = 0, prox = 1200, cama = 0, rociando = 0, fenol = false;
        const ponAtom = () => { const x = Math.round(l.st.x) + (l.st.dir > 0 ? 14 : -6), y = Math.round(l.st.y) + 17; atom.setAttribute("transform", `translate(${x} ${y})${l.st.dir > 0 ? "" : " scale(-1 1) translate(-4 0)"}`); };
        if (REDUCIR) { l.paso(0, 16); ponAtom(); return; }
        E.loop((t, dt) => {
          l.paso(t, dt); ponAtom();
          flamas.forEach((f, i) => f.setAttribute("transform", `translate(0 ${Math.floor(t / 140 + i) % 3 === 0 ? 1 : 0})`));
          halos.forEach((h, i) => h.setAttribute("opacity", Math.floor(t / 180 + i * 2) % 5 === 0 ? 0.5 : 0.8));
          if (rociando > 0) { rociando -= dt; const o = nb.find((q) => q.vida <= 0); if (o && Math.random() < 0.5) { const ax = Math.round(l.st.x) + (l.st.dir > 0 ? 22 : -6); o.x = ax; o.y = Math.round(l.st.y) + 17; o.vx = l.st.dir * rnd(0.01, 0.03); o.vy = rnd(-0.01, 0.012); o.vida = 700; } }
          nb.forEach((o) => { if (o.vida > 0) { o.vida -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); o.n.setAttribute("opacity", (Math.max(0, o.vida) / 700 * 0.8).toFixed(2)); } });
          prox -= dt; if (prox > 0) return;
          if (fase === 0) { // camina a la siguiente cama
            const x = XS[cama]; l.ir(x < 70 ? x + 22 : x - 16); fase = 1; prox = 2000;
          } else if (fase === 1) { // rocía y la manta cambia
            l.st.dir = XS[cama] < 70 ? -1 : 1; rociando = 900; l.st.agacha = 1; setTimeout(() => (l.st.agacha = 0), 700);
            const m = camas[cama].querySelector(".manta");
            setTimeout(() => { m.innerHTML = R(7, 1, 13, 4, T("teal-pix")) + R(7, 1, 13, 1, T("crema")); pop(m); }, 600);
            cama++; fase = cama < 4 ? 0 : 2; prox = 1300;
          } else if (fase === 2) { // el pizarrón cambia de periodo
            fenol = true; pzT.textContent = "1867-69"; pzN.textContent = N1; pzN.style.opacity = 0;
            golpe(pzN, { escena: E, alto: 8 }); l.reaccion(fin ? "!" : "?"); l.ir(70); fase = 3; prox = 4200;
          } else if (fase === 3) { // reinicio
            camas.forEach((c) => (c.querySelector(".manta").innerHTML = R(7, 1, 13, 4, T("crema"))));
            pzT.textContent = "1864-66"; pzN.textContent = N0; pzN.getAnimations().forEach((a) => a.cancel()); pzN.style.opacity = 1;
            fenol = false; cama = 0; fase = 0; prox = 1200;
          }
          void fenol;
        });
      },
    };
  }

  // 2 · Planta de Merck, septiembre de 2004: frascos por la banda y dos tableros cuentan eventos.
  // "antes": el analgésico sin nombre y sin sello. "despues": el tablero dice VIOXX y cae el sello de RETIRADO.
  function planta(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("crema-suave"), T("papel-sombra"), 2);
    let frascos = ""; for (let i = 0; i < 6; i++) frascos += `<g class="fr" data-i="${i}">${R(0, 0, 7, 9, T("blanco"))}${R(0, 0, 7, 2, T("salsa"))}${R(1, 4, 5, 3, T("anil"))}${R(2, 5, 3, 1, T("blanco"))}</g>`;
    const banda = R(-20, 62, 200, 4, T("gris")) + R(-20, 66, 200, 2, T("tinta")) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => R(-16 + k * 20, 63, 2, 2, T("anil-gris"), 'class="rod"')).join("");
    const tablero = (x, rot, n) => `${R(x, 6, 40, 34, T("panel"))}${R(x, 6, 40, 1, T("anil-gris"))}${R(x, 39, 40, 1, T("sombra"))}${txt(x + 20, 12, rot, T("crema"), 2.8, 'text-anchor="middle"')}<g class="pts-${n}"></g><text class="cn-${n}" x="${x + 20}" y="38" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("comal-claro")}">0</text>`;
    const sello = !fin ? "" : `<g class="sello-r" opacity="0">${R(44, 22, 72, 22, T("salsa"))}${R(46, 24, 68, 18, T("crema"))}${R(48, 26, 64, 14, T("salsa"))}${txt(80, 34, "RETIRADO", T("blanco"), 6, 'text-anchor="middle"')}${txt(80, 39, "30 SEP 2004", T("crema"), 3, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${tablero(8, fin ? "VIOXX" : "ANALGESICO", "a")}${tablero(112, "PLACEBO", "b")}${R(-20, 46, 200, 2, T("anil-gris"))}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("gris"))}${R(-20, 74, 200, 1, T("anil-gris"))}${banda}${R(10, 68, 4, 6, T("tinta"))}${R(146, 68, 4, 6, T("tinta"))}${frascos}
        <g class="sujeto">${persona(pre + "-e", pal.ejecutivo)}</g></g>
      ${sello}
      ${etiqueta(4, 80, "SEPT 2004", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const e = animarPersona(el, pre + "-e", 72, 44);
        const frs = [...el.querySelectorAll(".fr")], rods = [...el.querySelectorAll(".rod")], sello = el.querySelector(".sello-r");
        const ptsA = el.querySelector(".pts-a"), ptsB = el.querySelector(".pts-b"), cnA = el.querySelector(".cn-a"), cnB = el.querySelector(".cn-b");
        let off = 0, corre = true, nA = 0, nB = 0, prox = 500, fase = "cuenta", espera = 0;
        // Los tableros reparten 46 y 26 eventos al ritmo de los conteos reales (en proporción).
        const punto = (g, k, color) => { const x = (g === ptsA ? 12 : 116) + (k % 16) * 2, y = 15 + Math.floor(k / 16) * 3; g.insertAdjacentHTML("beforeend", R(x, y, 1, 2, color)); };
        if (REDUCIR) { e.paso(0, 16); if (sello) sello.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          e.paso(t, dt);
          if (corre) off = (off + dt * 0.02) % 200;
          frs.forEach((f, i) => f.setAttribute("transform", `translate(${Math.round(((i * 34 + off) % 200) - 20)} 53)`));
          rods.forEach((r, i) => r.setAttribute("x", Math.round(((-16 + i * 20 + off) % 200 + 200) % 200 - 20)));
          prox -= dt; if (prox > 0) return;
          if (fase === "cuenta") {
            prox = 110;
            if (nA < 46) { punto(ptsA, nA, T("salsa")); nA++; cnA.textContent = nA; }
            if (nB < 26 && nA * 26 / 46 >= nB) { punto(ptsB, nB, T("salsa-clara")); nB++; cnB.textContent = nB; }
            if (nA === 23) e.ir(40);
            if (nA >= 46 && nB >= 26) { fase = "decide"; prox = 900; e.reaccion(fin ? "!" : "?"); }
          } else if (fase === "decide") {
            corre = !fin; e.ir(72); if (sello) golpe(sello, { escena: E, alto: 18 }); fase = "espera"; espera = 4600; prox = 0;
          } else if (fase === "espera") {
            espera -= 400; prox = 400;
            if (espera <= 0) { if (sello) { sello.style.opacity = 0; sello.getAnimations().forEach((a) => a.cancel()); } ptsA.innerHTML = ""; ptsB.innerHTML = ""; nA = 0; nB = 0; cnA.textContent = 0; cnB.textContent = 0; corre = true; fase = "cuenta"; prox = 800; }
          }
        });
      },
    };
  }

  // 3 · Londres, 1948: la aplanadora echa vapor, pasa un auto; Doll fuma junto al pizarrón que marca 647/649.
  // "antes": Doll duda y sigue fumando. "despues": tira el cigarro.
  function londres(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("anil-gris"), T("crema-suave"), -10, 44);
    const niebla = pat(`${pre}-nb`, "", T("crema-suave"), 3);
    const lad = pat(`${pre}-la`, T("ladrillo"), T("cafe"), 3);
    const edificio = (x, w, h) => `${R(x, 46 - h, w, h, `url(#${pre}-la)`)}${[...Array(Math.floor(w / 6))].map((_, k) => R(x + 2 + k * 6, 50 - h, 3, 4, T("ventana")) + R(x + 2 + k * 6, 58 - h, 3, 4, T("ventana-noche"))).join("")}`;
    const reloj = `${R(138, 2, 10, 44, T("piedra-oscura"))}${R(136, 0, 14, 3, T("piedra"))}${R(140, 8, 6, 6, T("crema"))}${R(143, 9, 1, 3, T("negro"))}${R(143, 11, 2, 1, T("negro"))}`;
    const aplanadora = `<g class="apl">${R(0, 6, 16, 8, T("salsa"))}${R(2, 0, 8, 6, T("tinta"))}${R(4, 1, 4, 3, T("vidrio"))}${R(12, 1, 2, 5, T("gris"))}${R(-6, 8, 8, 8, T("gris"))}${R(-6, 8, 8, 1, T("crema-suave"))}${R(10, 12, 6, 6, T("negro"))}</g>`;
    let vapor = ""; for (let i = 0; i < 8; i++) vapor += R(0, 0, 3, 3, T("blanco"), 'class="vp" opacity="0"');
    let humo = ""; for (let i = 0; i < 6; i++) humo += R(0, 0, 1, 1, T("crema"), 'class="hm" opacity="0"');
    const auto = `<g class="auto">${R(0, 4, 22, 6, T("tinta"))}${R(5, 0, 12, 5, T("tinta"))}${R(7, 1, 4, 3, T("vidrio"))}${R(12, 1, 4, 3, T("vidrio"))}${R(2, 9, 5, 5, T("negro"))}${R(15, 9, 5, 5, T("negro"))}${R(21, 6, 1, 2, T("luz"))}</g>`;
    let escape = ""; for (let i = 0; i < 5; i++) escape += R(0, 0, 3, 2, T("gris"), 'class="es" opacity="0"');
    const pizarra = `<g class="piz" opacity="0">${R(96, 30, 36, 20, T("madera"))}${R(98, 32, 32, 16, T("tinta"))}${txt(114, 38, "FUMAN", T("crema"), 2.6, 'text-anchor="middle"')}${txt(114, 45, "647/649", T("comal-claro"), 4, 'text-anchor="middle"')}${R(112, 50, 4, 12, T("madera"))}</g>`;
    const colilla = `<g class="col" opacity="0">${R(0, 0, 3, 1, T("blanco"))}${R(3, 0, 1, 1, T("comal"))}</g>`;
    const svg = `<defs>${c.defs}${niebla}${lad}</defs>
      <g class="capa" data-f="0.2">${c.rects}</g>
      <g class="capa" data-f="0.45">${edificio(-10, 30, 30)}${edificio(24, 24, 22)}${edificio(54, 30, 34)}${edificio(92, 26, 26)}${reloj}${edificio(152, 26, 24)}</g>
      <g class="capa" data-f="0.7">${R(-20, 20, 200, 30, `url(#${pre}-nb)`, 'class="neb"')}${pizarra}</g>
      <g class="capa" data-f="1">${R(-20, 60, 200, 14, T("piedra-oscura"))}${R(-20, 60, 200, 1, T("piedra"))}${R(-20, 74, 200, 20, T("tinta"))}${R(-20, 74, 200, 1, T("gris"))}
        ${aplanadora}${vapor}${auto}${escape}<g class="sujeto">${persona(pre + "-d", pal.doll)}</g>${humo}${colilla}</g>
      ${etiqueta(4, 80, "LONDRES 1948", 56)}`;
    return {
      svg,
      iniciar(el, E) {
        const d = animarPersona(el, pre + "-d", 60, 34);
        const apl = el.querySelector(".apl"), auto = el.querySelector(".auto"), piz = el.querySelector(".piz"), col = el.querySelector(".col"), neb = el.querySelector(".neb");
        const vp = [...el.querySelectorAll(".vp")].map((n) => ({ n, x: 0, y: 0, vida: 0 })), hm = [...el.querySelectorAll(".hm")].map((n) => ({ n, x: 0, y: 0, vida: 0 })), es = [...el.querySelectorAll(".es")].map((n) => ({ n, x: 0, y: 0, vida: 0 }));
        let aplX = 150, autoX = -40, fuma = true, fase = 0, prox = 3800, sopla = 0;
        const particula = (lista, x, y, vida) => { const o = lista.find((q) => q.vida <= 0); if (o) { o.x = x; o.y = y; o.vida = vida; } };
        if (REDUCIR) { d.paso(0, 16); piz.setAttribute("opacity", 1); apl.setAttribute("transform", "translate(150 52)"); auto.setAttribute("transform", "translate(20 66)"); return; }
        E.loop((t, dt) => {
          d.paso(t, dt);
          neb.setAttribute("transform", `translate(${Math.round(Math.sin(t / 3000) * 4)} 0)`);
          aplX -= dt * 0.004; if (aplX < -30) aplX = 170; apl.setAttribute("transform", `translate(${Math.round(aplX)} 52)`);
          if (Math.random() < dt / 260) particula(vp, aplX + 12, 50, 1100);
          autoX += dt * 0.05; if (autoX > 190) autoX = -60; auto.setAttribute("transform", `translate(${Math.round(autoX)} 62)`);
          if (Math.random() < dt / 180) particula(es, autoX - 2, 70, 700);
          sopla -= dt; if (fuma && sopla < 0) { sopla = 520; particula(hm, Math.round(d.st.x) + (d.st.dir > 0 ? 15 : 0), Math.round(d.st.y) + 19, 1400); }
          const mover = (lista, vx, vy, vmax, op) => lista.forEach((o) => { if (o.vida <= 0) return; o.vida -= dt; o.x += vx * dt + Math.sin((t + o.vida) / 300) * 0.02; o.y += vy * dt; o.n.setAttribute("x", Math.round(o.x)); o.n.setAttribute("y", Math.round(o.y)); o.n.setAttribute("opacity", (Math.max(0, o.vida) / vmax * op).toFixed(2)); });
          mover(vp, 0.002, -0.012, 1100, 0.8); mover(hm, 0.001, -0.008, 1400, 0.9); mover(es, -0.01, -0.004, 700, 0.6);
          prox -= dt; if (prox > 0) return;
          if (fase === 0) { d.ir(100); d.reaccion("?"); fase = 1; prox = 2600; }              // mira la aplanadora: ¿será el asfalto?
          else if (fase === 1) { d.ir(78); fase = 2; prox = 1700; }
          else if (fase === 2) { piz.style.opacity = 0; golpe(piz, { escena: E, alto: 12 }); fase = 3; prox = 1400; }
          else if (fase === 3 && !fin) { d.reaccion("?"); fase = 4; prox = 4200; }
          else if (fase === 3) { // tira el cigarro
            d.reaccion("!"); fuma = false; const x0 = Math.round(d.st.x) + 14, y0 = Math.round(d.st.y) + 19;
            col.setAttribute("opacity", 1);
            col.animate([{ transform: `translate(${x0}px,${y0}px) rotate(0deg)` }, { transform: `translate(${x0 + 6}px,${y0 - 6}px) rotate(180deg)` }, { transform: `translate(${x0 + 12}px,${y0 + 9}px) rotate(360deg)` }, { transform: `translate(${x0 + 13}px,${y0 + 8}px) rotate(360deg)` }], { duration: 700, easing: "steps(9,end)", fill: "forwards" })
              .finished.then(() => { E.sacudir(0.5); d.st.agacha = 1; setTimeout(() => (d.st.agacha = 0), 300); });
            fase = 4; prox = 4200;
          } else if (fase === 4) { // reinicio
            piz.style.opacity = 0; piz.getAnimations().forEach((a) => a.cancel()); col.getAnimations().forEach((a) => a.cancel()); col.setAttribute("opacity", 0);
            fuma = true; d.ir(60); fase = 0; prox = 3000;
          }
        });
      },
    };
  }

  const FABRICAS = { glasgow: (m) => glasgow("s1" + m[0], m), planta: (m) => planta("s2" + m[0], m), londres: (m) => londres("s3" + m[0], m) };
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
