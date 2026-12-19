// Capa arcade de «Partición de datos»: Cambridge 2020, Pekín 2015, Ámsterdam 2002.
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

  // ---------- escenas de Partición de datos ----------
  const pal = {
    investigadora: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    ingeniero: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    biologa: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("papel-sombra"), pant: T("gris"), pantSom: T("traje"), pelo: T("oro") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;

  // 1 · Cambridge 2020: radiografías que pasan por el negatoscopio y un monitor con exactitudes.
  // "antes": exactitudes con signo de interrogación. "despues": cada radiografía se descarta y queda 0 de 62.
  function rayos(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("anil-gris"), 3);
    let placas = "";
    for (let i = 0; i < 3; i++) {
      const x = 10 + i * 20;
      let cost = ""; for (let k = 0; k < 5; k++) cost += R(x + 3, 16 + k * 4, 6, 1, T("crema-suave"), 'opacity=".75"') + R(x + 11, 16 + k * 4, 6, 1, T("crema-suave"), 'opacity=".75"');
      placas += `<g class="placa" data-i="${i}">${R(x, 12, 18, 26, T("negro"))}${R(x + 9, 13, 1, 24, T("crema-suave"), 'opacity=".5"')}${cost}<g class="marca" opacity="0">${R(x + 2, 23, 14, 3, T("salsa"), `transform="rotate(45 ${x + 9} 25)"`)}${R(x + 2, 23, 14, 3, T("salsa"), `transform="rotate(-45 ${x + 9} 25)"`)}</g></g>`;
    }
    const negatoscopio = R(6, 8, 66, 34, T("crema")) + R(6, 8, 66, 1, T("blanco")) + R(6, 41, 66, 1, T("papel-sombra")) + placas;
    const monitor = R(96, 10, 52, 30, T("traje")) + R(98, 12, 48, 24, T("panel")) + R(119, 40, 6, 6, T("traje")) + R(112, 46, 20, 2, T("traje")) +
      texto("", 100, 19, "EXACTITUD", T("comal-claro"), 3) + texto("val", 122, 31, "--", T("crema"), 7, 'text-anchor="middle"');
    const escritorio = R(84, 58, 70, 4, T("madera-clara")) + R(84, 62, 70, 3, T("madera")) + R(88, 65, 4, 11, T("madera")) + R(146, 65, 4, 11, T("cafe"));
    const total = `<g class="total" opacity="0">${R(30, 46, 100, 11, T("panel"))}${R(30, 46, 100, 1, T("anil-gris"))}${R(30, 56, 100, 1, T("sombra"))}${txt(80, 53.5, fin ? "UTILES EN CLINICA: 0 DE 62" : "62 ESTUDIOS A REVISAR", T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${negatoscopio}</g>
      <g class="capa" data-f="0.7">${monitor}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${escritorio}
        <g class="sujeto">${persona(pre + "-p", pal.investigadora)}</g>${total}</g>
      ${etiqueta(4, 80, "CAMBRIDGE 2020", 62)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 60, 48);
        const val = el.querySelector(".val"), placas = [...el.querySelectorAll(".placa")], total = el.querySelector(".total");
        let t0 = 900, k = 0, ida = 0;
        if (REDUCIR) { p.paso(0, 16); val.textContent = fin ? "0/62" : "9?%"; total.setAttribute("opacity", 1); if (fin) placas.forEach((x) => x.querySelector(".marca").setAttribute("opacity", 1)); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (t0 < 0) {
            t0 = 1300; const pl = placas[k % 3];
            if (!fin) { val.textContent = `${ri(91, 99)}%`; if (k % 2) val.textContent = "9?%"; pop(pl); p.reaccion("?"); }
            else if (k < 6) { const m = pl.querySelector(".marca"); m.setAttribute("opacity", 1); golpe(m, { escena: E, alto: 6 }); val.textContent = "NO"; }
            else if (k === 6) { val.textContent = "0/62"; golpe(total, { escena: E, alto: 10 }); p.reaccion("!"); t0 = 3200; }
            else { placas.forEach((x) => (x.querySelector(".marca").style.opacity = 0, x.querySelector(".marca").setAttribute("opacity", 0))); total.style.opacity = 0; k = -1; val.textContent = "--"; }
            if (!fin && k === 5) { golpe(total, { escena: E, alto: 8 }); }
            if (!fin && k === 8) { total.style.opacity = 0; k = -1; }
            k++; ida = 1 - ida; p.ir(ida ? 100 : 60);
          }
        });
      },
    };
  }

  // 2 · ImageNet 2015: racks del servidor, contador de envíos y la regla de dos por semana.
  // "antes": el contador avanza despacio. "despues": se dispara a 200, alarma y pausa de 12 meses.
  function servidor(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("noche"), T("morado"), 2);
    let racks = "";
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 22; racks += R(x, 14, 18, 58, T("tinta")) + R(x, 14, 18, 1, T("gris")) + R(x + 17, 14, 1, 58, T("sombra"));
      for (let k = 0; k < 8; k++) racks += R(x + 2, 17 + k * 7, 14, 5, T("traje")) + R(x + 12, 19 + k * 7, 2, 1, "var(--lime)", 'class="led"');
    }
    const regla = `${R(78, 8, 40, 12, T("papel"))}${R(78, 8, 40, 1, T("blanco"))}${txt(98, 13, "REGLA", T("tinta"), 2.6, 'text-anchor="middle"')}${txt(98, 18.5, "2 / SEMANA", T("salsa"), 3, 'text-anchor="middle"')}`;
    const contador = `${R(122, 8, 34, 22, T("panel"))}${R(122, 8, 34, 1, T("anil-gris"))}${R(122, 29, 34, 1, T("sombra"))}${txt(139, 14, "ENVIOS", T("comal-claro"), 2.8, 'text-anchor="middle"')}${texto("cnt", 139, 25, "000", T("crema"), 6, 'text-anchor="middle"')}`;
    const terminal = R(104, 52, 30, 6, T("traje")) + R(108, 40, 22, 13, T("traje")) + R(110, 42, 18, 9, T("ventana-noche")) + R(112, 44, 10, 1, "var(--lime)", 'class="cursor"') + R(116, 58, 6, 18, T("traje"));
    const alarma = `<g class="alarma" opacity="0">${R(-20, -10, 200, 100, T("salsa"), 'opacity=".18"')}</g>`;
    const pausa = `<g class="pausa" opacity="0">${R(70, 30, 84, 12, T("panel"))}${R(70, 30, 84, 1, T("anil-gris"))}${R(70, 41, 84, 1, T("sombra"))}${txt(112, 38, fin ? "PAUSA: 12 MESES" : "MEJOR ERROR: ?", T("comal-claro"), 3.4, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${racks}</g>
      <g class="capa" data-f="0.7">${regla}${contador}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${terminal}
        <g class="sujeto">${persona(pre + "-p", pal.ingeniero)}</g>${pausa}</g>${alarma}
      ${etiqueta(4, 80, "IMAGENET 2015", 58)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 140, 48); p.st.dir = -1;
        const leds = [...el.querySelectorAll(".led")], cnt = el.querySelector(".cnt"), alarma = el.querySelector(".alarma"), pausa = el.querySelector(".pausa"), cursor = el.querySelector(".cursor");
        let n = 0, t0 = 800, fase = "envia";
        const pon = (v) => (cnt.textContent = String(v).padStart(3, "0"));
        if (REDUCIR) { p.paso(0, 16); pon(fin ? 200 : 2); pausa.setAttribute("opacity", 1); return; }
        p.ir(124);
        E.loop((t, dt) => {
          p.paso(t, dt);
          leds.forEach((l, i) => l.setAttribute("opacity", (Math.floor(t / 180) + i * 7) % 5 ? 1 : 0.2));
          cursor.setAttribute("width", Math.floor(t / 300) % 2 ? 10 : 4);
          t0 -= dt;
          if (fase === "envia" && t0 < 0) {
            if (!fin) { n += 1; pon(n); pop(cnt); t0 = 1400; if (n >= 2) { fase = "espera"; t0 = 2400; golpe(pausa, { escena: E, alto: 8 }); p.reaccion("?"); } }
            else { n = Math.min(200, n + ri(3, 9)); pon(n); t0 = 90; if (n >= 200) { fase = "alarma"; t0 = 600; alarma.setAttribute("opacity", 1); E.sacudir(1.4); p.reaccion("!"); } }
          } else if (fase === "alarma" && t0 < 0) { fase = "espera"; golpe(pausa, { escena: E, alto: 10 }); t0 = 3200; }
          else if (fase === "alarma") alarma.setAttribute("opacity", Math.floor(t / 150) % 2 ? 1 : 0);
          else if (fase === "espera" && t0 < 0) { alarma.setAttribute("opacity", 0); pausa.style.opacity = 0; n = 0; pon(0); fase = "envia"; t0 = 900; }
        });
      },
    };
  }

  // 3 · Ámsterdam 2002: el chip de genes; se encienden los de la firma.
  // "antes": una sola firma que parpadea. "despues": cada sorteo enciende genes distintos y queda 14 de 70.
  function genes(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 3);
    let celdas = ""; const COL = ["salsa", "anil", "comal", "lime", "rosa"];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 18; c++) celdas += R(64 + c * 5, 10 + r * 5, 4, 4, T(COL[(r * 7 + c * 3) % 5] === "lime" ? "anil-gris" : COL[(r * 7 + c * 3) % 5]), `class="cg" opacity=".55"`);
    const chip = R(60, 6, 96, 52, T("traje")) + R(62, 8, 92, 48, T("tinta")) + celdas;
    const mesa = R(4, 60, 60, 4, T("madera-clara")) + R(4, 64, 60, 3, T("madera")) + R(8, 67, 4, 9, T("madera")) + R(56, 67, 4, 9, T("cafe")) + R(14, 52, 6, 8, T("vidrio")) + R(15, 50, 4, 2, T("crema")) + R(26, 54, 18, 6, T("crema-suave"));
    const letrero = `<g class="letrero" opacity="0">${R(70, 62, 80, 11, T("panel"))}${R(70, 62, 80, 1, T("anil-gris"))}${R(70, 72, 80, 1, T("sombra"))}${texto("lt", 110, 69.5, fin ? "SORTEO 1" : "FIRMA: 70 GENES", T("comal-claro"), 3.4, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 0, 200, 2, T("papel-sombra"))}</g>
      <g class="capa" data-f="0.7">${chip}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("madera"))}${R(-20, 76, 200, 1, T("madera-clara"))}${mesa}
        <g class="sujeto">${persona(pre + "-p", pal.biologa)}</g>${letrero}</g>
      ${etiqueta(4, 80, "AMSTERDAM 2002", 62)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 36, 48);
        const cg = [...el.querySelectorAll(".cg")], letrero = el.querySelector(".letrero"), lt = el.querySelector(".lt");
        const fija = Array.from({ length: 14 }, () => ri(0, cg.length - 1));
        let t0 = 900, sorteo = 0, actual = fija;
        const encender = (set) => { cg.forEach((c) => { c.setAttribute("opacity", ".35"); c.removeAttribute("stroke"); }); set.forEach((i) => { cg[i].setAttribute("opacity", "1"); cg[i].setAttribute("fill", "var(--lime)"); }); };
        const apagar = () => cg.forEach((c, i) => { const COL = ["salsa", "anil", "comal", "anil-gris", "rosa"]; c.setAttribute("fill", T(COL[i % 5])); c.setAttribute("opacity", ".55"); });
        if (REDUCIR) { p.paso(0, 16); encender(fija); letrero.setAttribute("opacity", 1); if (fin) lt.textContent = "14 DE 70"; return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (t0 < 0) {
            if (!fin) {
              if (sorteo % 2 === 0) { encender(fija); golpe(letrero, { escena: E, alto: 6 }); p.ir(46); p.reaccion("!"); } else { apagar(); letrero.style.opacity = 0; p.ir(30); }
              sorteo++; t0 = 2200;
            } else {
              sorteo++;
              if (sorteo <= 6) { apagar(); actual = Array.from({ length: 14 }, (_, k) => (k < 4 ? fija[k] : ri(0, cg.length - 1))); encender(actual); lt.textContent = `SORTEO ${sorteo}`; letrero.style.opacity = 1; letrero.setAttribute("opacity", 1); pop(letrero); p.ir(sorteo % 2 ? 46 : 30); t0 = 1100; }
              else if (sorteo === 7) { lt.textContent = "14 DE 70"; golpe(letrero, { escena: E, alto: 10 }); p.reaccion("!"); t0 = 3200; }
              else { apagar(); letrero.style.opacity = 0; sorteo = 0; t0 = 900; }
            }
          }
        });
      },
    };
  }

  const FABRICAS = { rayos: (m) => rayos("r" + m[0], m), servidor: (m) => servidor("v" + m[0], m), genes: (m) => genes("g" + m[0], m) };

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
