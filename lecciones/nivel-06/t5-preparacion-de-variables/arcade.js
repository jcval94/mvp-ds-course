// Capa arcade de «Nivel 6 · Preparación de variables». Escenas en dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
// Motor copiado del patrón N3·T3 Muestreo (personajes, golpes, HUD, mosaico, sello).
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


  // ---------- escenas de Preparación de variables ----------
  const pal = {
    laboratorista: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("negro") },
    paciente: { saco: T("vidrio"), sacoLuz: T("blanco"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    economista: { saco: T("rosa-oscuro"), sacoLuz: T("rosa"), sacoSom: T("morado-claro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    analista: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
  };

  // 1 · El laboratorio clínico: la impresora saca reportes y los pacientes esperan frente a la puerta de la lista.
  // "antes": el reporte con la casilla; nadie cruza. "despues": el reporte 2021 sin casilla y el paciente cruza con tiempo agregado.
  function clinica(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("crema-suave"), 3);
    const impresora = R(10, 50, 34, 14, T("gris")) + R(12, 52, 30, 3, T("tinta")) + R(10, 64, 34, 12, T("anil-gris")) + R(36, 57, 3, 2, T("comal"), 'class="led"');
    const hoja = `<g class="hoja">${R(14, 30, 26, 22, T("blanco"))}${R(14, 30, 26, 1, T("crema-suave"))}${txt(16, 35, "eGFR", T("tinta"), 2.8)}<text class="val" x="16" y="42" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("tinta")}">18</text>${fin ? txt(15.5, 49, "CKD-EPI 2021", T("anil"), 1.9) : R(16, 45, 4, 4, T("tinta")) + R(17, 46, 2, 2, T("blanco"), 'class="caja"') + txt(22, 48.5, "¿NEGRO?", T("tinta"), 2.2)}</g>`;
    const puerta = R(120, 30, 30, 46, T("madera")) + R(123, 33, 24, 43, T("madera-clara")) + R(143, 54, 2, 3, T("oro")) + R(112, 18, 46, 10, T("panel")) + txt(135, 22.5, "LISTA DE", T("comal-claro"), 2.6, 'text-anchor="middle"') + txt(135, 26.8, "TRASPLANTE", T("comal-claro"), 2.6, 'text-anchor="middle"');
    const reloj = `<g class="reloj" opacity="0">${R(60, 8, 44, 12, T("panel"))}${R(60, 8, 44, 1, T("anil-gris"))}${txt(82, 16, "+ TIEMPO", T("comal-claro"), 3, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 24, 200, 2, T("crema-suave"))}${puerta}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("piedra"))}${R(-20, 76, 200, 1, T("blanco"))}${impresora}${hoja}
        <g class="sujeto">${persona(pre + "-l", pal.laboratorista)}${persona(pre + "-p", pal.paciente)}</g>${reloj}</g>
      ${etiqueta(4, 80, fin ? "EE. UU. 2021" : "EE. UU. 2020", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const lab = animarPersona(el, pre + "-l", 46, 48), pac = animarPersona(el, pre + "-p", 70, 48);
        const hoja = el.querySelector(".hoja"), val = el.querySelector(".val"), caja = el.querySelector(".caja"), led = el.querySelector(".led"), reloj = el.querySelector(".reloj");
        let t0 = 900, fase = "imprime", y = 0;
        if (REDUCIR) { lab.paso(0, 16); pac.paso(0, 16); if (fin) reloj.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          lab.paso(t, dt); pac.paso(t, dt);
          led.setAttribute("fill", Math.floor(t / 300) % 2 ? T("comal") : T("luz"));
          t0 -= dt;
          if (fase === "imprime") { y = Math.max(0, 20 - (900 - t0) / 30); hoja.setAttribute("transform", `translate(0 ${Math.round(y)})`); if (t0 < 0) { fase = "lee"; t0 = 1200; pop(hoja); } }
          else if (fase === "lee" && t0 < 0) {
            if (fin) { val.textContent = "18"; pac.ir(124); golpe(reloj, { escena: E, alto: 10 }); pac.reaccion("!"); }
            else { if (caja) caja.setAttribute("fill", T("tinta")); val.textContent = "20.9"; pop(val); pac.ir(96); pac.reaccion("?"); }
            fase = "fin"; t0 = 3200;
          } else if (fase === "fin" && t0 < 0) {
            val.textContent = "18"; if (caja) caja.setAttribute("fill", T("blanco")); if (reloj) reloj.style.opacity = 0; pac.ir(70); fase = "imprime"; t0 = 900;
          }
        });
      },
    };
  }

  // 2 · Nueva York, 2010: una balanza con monedas de un lado y un reloj de arena del otro.
  // "antes": se mece sin decidirse. "despues": el letrero muestra cuánto vale un año de vida en dos países.
  function balanza(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("anil-gris"), T("vidrio"), 3);
    const sello = `${R(70, 4, 20, 14, T("vidrio"))}${R(74, 8, 12, 6, T("anil-gris"))}${R(79, 6, 2, 10, T("blanco"))}`;
    const poste = R(78, 30, 4, 40, T("oro")) + R(70, 68, 20, 4, T("oro")) + R(66, 72, 28, 4, T("cafe"));
    let monedas = ""; for (let i = 0; i < 5; i++) monedas += R(36, 42 - i * 2, 12, 2, i % 2 ? T("comal") : T("comal-claro"), 'class="mon"');
    const arena = R(114, 32, 10, 2, T("madera")) + R(115, 34, 8, 4, T("vidrio")) + R(117, 38, 4, 2, T("vidrio")) + R(115, 40, 8, 4, T("vidrio")) + R(116, 41, 6, 3, T("arena")) + R(114, 44, 10, 2, T("madera"));
    const brazo = `<g class="brazo">${R(40, 29, 80, 2, T("oro"))}${R(42, 31, 1, 12, T("crema-suave"))}${R(46, 31, 1, 12, T("crema-suave"))}${R(32, 43, 20, 2, T("oro"))}${monedas}${R(116, 31, 1, 12, T("crema-suave"))}${R(120, 31, 1, 12, T("crema-suave"))}${R(108, 46, 22, 2, T("oro"))}${arena}</g>`;
    const cartel = fin ? `<g class="cartel" opacity="0">${R(16, 54, 50, 18, T("panel"))}${R(16, 54, 50, 1, T("anil-gris"))}<text class="c1" x="41" y="61" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.8" fill="${T("comal-claro")}">ZIMBABUE</text><text class="c2" x="41" y="68" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("crema")}">1 AÑO=$0.51</text></g>` : `<g class="cartel" opacity="0">${R(16, 54, 50, 18, T("panel"))}${R(16, 54, 50, 1, T("anil-gris"))}${txt(41, 61, "IDH 2010", T("comal-claro"), 2.8, 'text-anchor="middle"')}${txt(41, 68, "$ CONTRA AÑOS", T("crema"), 2.6, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${sello}${R(-20, 20, 200, 1, T("blanco"), 'opacity=".4"')}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("tinta"))}${R(-20, 76, 200, 1, T("gris"))}${poste}${brazo}
        <g class="sujeto">${persona(pre + "-p", pal.economista)}</g>${cartel}</g>
      ${etiqueta(4, 80, "NUEVA YORK 2010", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 136, 48); p.st.dir = -1;
        const brazo = el.querySelector(".brazo"), cartel = el.querySelector(".cartel"), c1 = el.querySelector(".c1"), c2 = el.querySelector(".c2");
        let t0 = 2600, fase = "mece", lado = 0;
        if (REDUCIR) { p.paso(0, 16); cartel.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          const ang = fase === "mece" ? Math.round(Math.sin(t / 700) * 4) : lado ? 7 : -7;
          brazo.setAttribute("transform", `rotate(${ang} 80 30)`);
          t0 -= dt;
          if (fase === "mece" && t0 < 0) { fase = "cartel"; golpe(cartel, { escena: E, alto: 10 }); p.reaccion(fin ? "!" : "?"); t0 = 2400; lado = 0; }
          else if (fase === "cartel" && t0 < 0) {
            if (fin && lado === 0) { lado = 1; c1.textContent = "PAISES RICOS"; c2.textContent = "1 AÑO=$9,000"; pop(cartel); E.sacudir(0.8); t0 = 2600; }
            else { cartel.style.opacity = 0; if (fin) { c1.textContent = "ZIMBABUE"; c2.textContent = "1 AÑO=$0.51"; } fase = "mece"; t0 = 2600; p.ir(p.st.x === 136 ? 128 : 136); }
          }
        });
      },
    };
  }

  // 3 · El cuarto de pronósticos: un globo y un marcador de dos modelos.
  // "antes": el bosque aleatorio arrasa. "despues": baja un muro entre entrenamiento y prueba y las barras empatan.
  function pronostico(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("noche"), T("tinta"), 4);
    let globo = R(14, 22, 26, 26, T("anil"), 'rx="0"'); for (let i = 0; i < 6; i++) globo += R(16 + ((i * 7) % 20), 25 + ((i * 5) % 18), 5, 4, T("suadero"), 'class="tierra"');
    const base = R(24, 48, 6, 6, T("oro")) + R(18, 54, 18, 3, T("cafe"));
    const marcador = `${R(56, 8, 96, 50, T("panel"))}${R(56, 8, 96, 1, T("anil-gris"))}${R(56, 57, 96, 1, T("sombra"))}${txt(60, 15, "PRUEBA", T("comal-claro"), 3)}
      ${txt(60, 27, "BOSQUE", T("crema"), 2.8)}${R(90, 22, 0, 6, T("comal"), 'class="b1"')}${txt(60, 41, "LOGIT", T("crema"), 2.8)}${R(90, 36, 0, 6, T("anil"), 'class="b2"')}
      ${R(90, 47, 56, 1, T("gris"))}<text class="nota" x="60" y="54" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("crema-suave")}"> </text>`;
    const pared = fin ? `<g class="pared" opacity="0">${R(48, 8, 4, 50, T("ladrillo"))}${R(48, 8, 4, 1, T("salsa-clara"))}${txt(50, 64, "SEPARAR", T("salsa-clara"), 2.6, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${globo}${base}</g>
      <g class="capa" data-f="0.7">${marcador}${pared}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${R(100, 62, 50, 4, T("madera-clara"))}${R(104, 66, 3, 10, T("madera"))}${R(142, 66, 3, 10, T("madera"))}
        <g class="sujeto">${persona(pre + "-p", pal.analista)}</g></g>
      ${etiqueta(4, 80, fin ? "PRINCETON 2022" : "2016", fin ? 62 : 26)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 120, 48); p.st.dir = -1;
        const b1 = el.querySelector(".b1"), b2 = el.querySelector(".b2"), nota = el.querySelector(".nota"), pared = el.querySelector(".pared"), tierras = [...el.querySelectorAll(".tierra")];
        let t0 = 400, fase = "sube", k = 0;
        if (REDUCIR) { p.paso(0, 16); b1.setAttribute("width", fin ? 34 : 54); b2.setAttribute("width", 34); if (pared) pared.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          tierras.forEach((g, i) => g.setAttribute("x", 15 + ((i * 7 + Math.floor(t / 180)) % 22)));
          t0 -= dt;
          if (fase === "sube") { k = Math.min(1, k + dt / 1600); b1.setAttribute("width", Math.round(54 * k)); b2.setAttribute("width", Math.round(34 * k)); if (k >= 1 && t0 < 0) { fase = "lee"; t0 = 1300; nota.textContent = "BOSQUE GANA"; pop(nota); p.ir(104); p.reaccion(fin ? "?" : "!"); } }
          else if (fase === "lee" && t0 < 0) {
            if (fin) { fase = "baja"; golpe(pared, { escena: E, alto: 16 }); E.sacudir(1); t0 = 600; }
            else { fase = "fin"; t0 = 2600; }
          } else if (fase === "baja") { if (t0 < 0) { const w = +b1.getAttribute("width"); if (w > 34) b1.setAttribute("width", w - 1); else { nota.textContent = "EMPATE"; pop(nota); p.reaccion("!"); fase = "fin"; t0 = 3000; } } }
          else if (fase === "fin" && t0 < 0) { b1.setAttribute("width", 0); b2.setAttribute("width", 0); nota.textContent = " "; if (pared) pared.style.opacity = 0; k = 0; fase = "sube"; t0 = 400; p.ir(120); }
        });
      },
    };
  }

  const FABRICAS = { clinica: (m) => clinica("p1" + m[0], m), balanza: (m) => balanza("p2" + m[0], m), pronostico: (m) => pronostico("p3" + m[0], m) };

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
