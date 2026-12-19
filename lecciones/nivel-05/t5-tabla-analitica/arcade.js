// Capa arcade de «Tabla analítica»: Inglaterra 2018, Estados Unidos 2012, Míchigan 2019.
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


  // ---------- utilidades de escena del nivel 5 ----------
  const NS = "http://www.w3.org/2000/svg";
  function nodo(padre, html, clase = "") { const g = document.createElementNS(NS, "g"); if (clase) g.setAttribute("class", clase); g.innerHTML = html; padre.appendChild(g); return g; }
  // Objetos que vuelan en arco de un punto a otro (cheques, monedas, tarjetas).
  function volar(lista, el, x0, y0, x1, y1, dur, arco, fin) { lista.push({ el, x0, y0, x1, y1, t: 0, dur, arco, fin }); el.setAttribute("transform", `translate(${x0} ${y0})`); }
  function mover(lista, dt) {
    for (let i = lista.length - 1; i >= 0; i--) {
      const o = lista[i]; o.t += dt; const k = Math.min(1, o.t / o.dur);
      const x = o.x0 + (o.x1 - o.x0) * k, y = o.y0 + (o.y1 - o.y0) * k - Math.sin(Math.PI * k) * o.arco;
      o.el.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})`);
      if (k >= 1) { lista.splice(i, 1); if (o.fin) o.fin(); }
    }
  }
  const tx = (x, y, s, f, size, cls = "", ex = "") => `<text ${cls ? `class="${cls}"` : ""} x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  function tablero(x, y, w, titulo, cls, color = T("comal-claro")) {
    return `${R(x, y, w, 15, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y + 14, w, 1, T("sombra"))}${R(x + 2, y + 2, 1, 1, T("oro"))}${R(x + w - 3, y + 2, 1, 1, T("oro"))}${tx(x + w / 2, y + 6, titulo, T("crema-suave"), 2.6, "", 'text-anchor="middle"')}${tx(x + w / 2, y + 12.5, "0", color, 4.2, cls, 'text-anchor="middle"')}`;
  }
  const ROPA = [["anil", "vidrio", "anil-gris"], ["salsa", "salsa-clara", "rosa-oscuro"], ["comal", "comal-claro", "naranja"], ["rosa", "salsa-clara", "rosa-oscuro"], ["suadero", "madera-clara", "cafe"]];
  function vestir(svg, id, k) { const c = ROPA[k % ROPA.length], rs = svg.querySelectorAll(`#${id} .tronco > rect`); if (rs[0]) rs[0].setAttribute("fill", T(c[0])); if (rs[1]) rs[1].setAttribute("fill", T(c[1])); if (rs[2]) rs[2].setAttribute("fill", T(c[2])); }


  const pal = {
    cartero: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe"), sombrero: T("anil"), sombreroLuz: T("vidrio") },
    funcionario: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
    enfermera: { saco: T("vidrio"), sacoLuz: T("blanco"), sacoSom: T("anil-gris"), pant: T("vidrio"), pantSom: T("anil-gris"), pelo: T("cafe-oscuro") },
  };

  // 1 · Inglaterra: el cartero recorre la banda de edades y deja una invitación cada tres años.
  // "antes": al llegar a la orilla de los 70 se detiene con duda. "despues": aparece el 450,000, se tacha y queda ≈5,000.
  function cartas(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 3);
    const X = (a) => 10 + (a - 50) * 6.4;
    let regla = R(6, 74, 150, 2, T("madera-clara"));
    [50, 55, 60, 65, 70].forEach((a) => { regla += R(X(a), 72, 1, 4, T("cafe")) + tx(X(a), 70, String(a), T("cafe"), 2.6, "", 'text-anchor="middle"'); });
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 46, 200, 2, T("madera"))}
        ${R(6, 4, 46, 22, T("rosa"))}${R(8, 6, 42, 18, T("blanco"))}${tx(29, 13, "MASTOGRAFÍA", T("rosa-oscuro"), 2.4, "", 'text-anchor="middle"')}${tx(29, 21, "50 – 70", T("tinta"), 4.2, "", 'text-anchor="middle"')}
        <g class="duda" opacity="0">${R(52, 8, 16, 10, T("salsa"))}${tx(60, 15.5, "71?", T("blanco"), 3.2, "", 'text-anchor="middle"')}</g>
        ${R(-20, 34, 200, 2, T("madera-clara"))}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${regla}
        ${R(X(70), 30, 1, 46, T("salsa"), 'opacity=".5"')}
        <g class="sobres"></g><g class="sujeto">${persona(pre + "-p", pal.cartero)}</g><g class="vuelan"></g>
        <g class="fantasma" opacity="0">${R(X(70.6) - 3, 26, 7, 5, "none", `stroke="${T("salsa")}" stroke-width="1" stroke-dasharray="1 1"`)}${tx(X(70.6) + 1, 24, "?", T("salsa"), 3.6, "", 'text-anchor="middle"')}</g>
        <g class="b1" opacity="0">${R(70, 4, 82, 14, T("tinta"))}${R(70, 4, 82, 1, T("salsa"))}${tx(111, 13.5, "450,000", T("salsa"), 4.6, "", 'text-anchor="middle"')}<rect class="tacha" x="74" y="10" width="0" height="2" fill="${T("crema")}"/></g>
        <g class="b2" opacity="0">${R(86, 20, 66, 13, T("tinta"))}${R(86, 20, 66, 1, T("lime, #c8f36a"))}${tx(119, 29, "≈5,000", T("lime, #c8f36a"), 4.4, "", 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "INGLATERRA 2018", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const a0 = 51.2, edades = []; for (let a = a0; a < 70; a += 3) edades.push(a);
        const p = animarPersona(el, pre + "-p", X(a0) - 8, 48);
        const sobres = el.querySelector(".sobres"), vuelan = el.querySelector(".vuelan"), duda = el.querySelector(".duda"), fant = el.querySelector(".fantasma");
        const b1 = el.querySelector(".b1"), b2 = el.querySelector(".b2"), tacha = el.querySelector(".tacha"), aire = [];
        let k = 0, fase = "camina", t0 = 400;
        if (REDUCIR) { p.paso(0, 16); edades.forEach((a) => nodo(sobres, R(X(a) - 3, 28, 7, 5, T("blanco")) + R(X(a) - 3, 28, 7, 1, T("rosa")))); fant.setAttribute("opacity", 1); if (fin) { b1.setAttribute("opacity", 1); b2.setAttribute("opacity", 1); tacha.setAttribute("width", 74); } return; }
        p.ir(X(edades[0]) - 8);
        E.loop((t, dt) => {
          p.paso(t, dt); mover(aire, dt); t0 -= dt;
          if (fase === "camina" && Math.abs(p.st.x - (X(edades[k]) - 8)) < 1 && t0 < 0) {
            const a = edades[k], s = nodo(vuelan, R(0, 0, 7, 5, T("blanco")) + R(0, 0, 7, 1, T("rosa")) + R(3, 2, 1, 1, T("rosa")));
            volar(aire, s, X(a) - 3, 58, X(a) - 3, 28, 450, 10, () => { s.remove(); const q = nodo(sobres, R(X(a) - 3, 28, 7, 5, T("blanco")) + R(X(a) - 3, 28, 7, 1, T("rosa"))); pop(q); });
            k++; t0 = 600;
            if (k < edades.length) setTimeout(() => p.ir(X(edades[k]) - 8), 500); else { fase = "orilla"; setTimeout(() => p.ir(X(69.4) - 8), 500); }
          } else if (fase === "orilla" && Math.abs(p.st.x - (X(69.4) - 8)) < 1) {
            fant.setAttribute("opacity", 1); pop(fant); duda.setAttribute("opacity", 1); pop(duda); p.reaccion("?");
            fase = fin ? "anuncio" : "fin"; t0 = fin ? 900 : 3200;
          } else if (fase === "anuncio" && t0 < 0) { golpe(b1, { escena: E, alto: 10 }); E.sacudir(1); fase = "tacha"; t0 = 1300; }
          else if (fase === "tacha" && t0 < 0) { const w = Math.min(74, +tacha.getAttribute("width") + dt * 0.12); tacha.setAttribute("width", Math.round(w)); if (w >= 74) { golpe(b2, { escena: E, alto: 10 }); p.reaccion("!"); fase = "fin"; t0 = 3400; } }
          else if (fase === "fin" && t0 < 0) {
            sobres.replaceChildren(); fant.setAttribute("opacity", 0); duda.setAttribute("opacity", 0); b1.style.opacity = 0; b2.style.opacity = 0; tacha.setAttribute("width", 0);
            k = 0; p.st.x = X(a0) - 8; p.ir(X(edades[0]) - 8); fase = "camina"; t0 = 600;
          }
        });
      },
    };
  }

  // 2 · Padrones: tarjetas de dos estados se juntan en la máquina cuando coinciden nombre y fecha.
  // "antes": la pila de pares crece. "despues": los pares caen en tres botes y casi ninguno es voto doble.
  function padrones(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("pared"), 4);
    const archivero = (x, nom) => `${R(x, 40, 22, 36, T("piedra-oscura"))}${R(x, 40, 22, 1, T("piedra"))}${[0, 1, 2].map((i) => R(x + 2, 43 + i * 11, 18, 9, T("piedra")) + R(x + 9, 47 + i * 11, 4, 1, T("cafe"))).join("")}${tx(x + 11, 37, nom, T("crema-suave"), 2.4, "", 'text-anchor="middle"')}`;
    const botes = fin ? [[34, "OTRA", T("anil-gris")], [70, "MUDANZA", T("anil")], [106, "DOBLE", T("salsa")]] : [[64, "PARES", T("anil-gris")]];
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.5">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${tablero(58, 3, 44, "PARES", "cn1")}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        ${archivero(4, "ESTADO A")}${archivero(134, "ESTADO B")}
        <g class="maquina">${R(62, 24, 36, 24, T("anil-gris"))}${R(62, 24, 36, 2, T("vidrio"))}${R(66, 29, 28, 9, T("tinta"))}${tx(80, 35.5, "MATCH", T("comal-claro"), 3, "", 'text-anchor="middle"')}${R(68, 41, 3, 3, T("comal"), 'class="led"')}${R(89, 41, 3, 3, T("salsa"), 'class="led2"')}${R(76, 48, 8, 3, T("sombra"))}</g>
        ${botes.map(([x, n, c]) => `<g class="bote" data-n="${n}">${R(x, 62, 20, 14, c)}${R(x, 62, 20, 2, T("crema-suave"))}${tx(x + 10, 72, n, T("blanco"), 2.4, "", 'text-anchor="middle"')}<text class="bn" x="${x + 10}" y="60" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("crema")}">0</text></g>`).join("")}
        <g class="sujeto">${persona(pre + "-p", pal.funcionario)}</g><g class="vuelan"></g>
        <g class="banner" opacity="0">${R(36, 30, 88, 14, T("tinta"))}${R(36, 30, 88, 1, T("lime, #c8f36a"))}${tx(80, 39.5, "1 DE 4,000", T("lime, #c8f36a"), 4.2, "", 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "ESTADOS UNIDOS 2012", 82)}`;
    // reparto ilustrativo de la animación (no son cifras del estudio)
    const DESTINO = ["OTRA", "MUDANZA", "OTRA", "MUDANZA", "OTRA", "OTRA", "MUDANZA", "OTRA", "MUDANZA", "OTRA", "OTRA", "MUDANZA", "OTRA", "MUDANZA", "OTRA", "DOBLE"];
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 110, 48); p.st.dir = -1;
        const vuelan = el.querySelector(".vuelan"), cn1 = el.querySelector(".cn1"), banner = el.querySelector(".banner"), maq = el.querySelector(".maquina");
        const led = el.querySelector(".led"), led2 = el.querySelector(".led2"), botes = Object.fromEntries([...el.querySelectorAll(".bote")].map((b) => [b.dataset.n, b]));
        const aire = []; let k = 0, t0 = 500, fase = "junta"; const cuenta = {};
        if (REDUCIR) { p.paso(0, 16); cn1.textContent = "16"; if (fin) banner.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); mover(aire, dt); t0 -= dt;
          led.setAttribute("fill", Math.floor(t / 250) % 2 ? T("comal") : T("luz")); led2.setAttribute("fill", Math.floor(t / 330) % 2 ? T("salsa") : T("rosa"));
          if (fase === "junta" && t0 < 0) {
            t0 = 650;
            if (k < DESTINO.length) {
              const i = k++, carta = () => nodo(vuelan, R(0, 0, 6, 4, T("papel")) + R(1, 1, 4, 1, T("tinta")));
              const a = carta(), b = carta(); let llegan = 0;
              const llego = () => { if (++llegan < 2) return; pop(maq); cn1.textContent = String(i + 1);
                const dest = fin ? DESTINO[i] : "PARES", bx = +botes[dest].querySelector("rect").getAttribute("x");
                const par = nodo(vuelan, R(0, 0, 6, 4, T("papel")) + R(2, -2, 6, 4, T("papel")) + R(3, -1, 4, 1, T("salsa")));
                volar(aire, par, 77, 48, bx + 7, 62, 420, 6, () => { par.remove(); cuenta[dest] = (cuenta[dest] || 0) + 1; botes[dest].querySelector(".bn").textContent = cuenta[dest]; pop(botes[dest]); if (dest === "DOBLE") { E.destello(0.2); p.reaccion("!"); } });
              };
              volar(aire, a, 24, 44, 74, 30, 520, 12, () => { a.remove(); llego(); });
              volar(aire, b, 132, 44, 82, 30, 520, 12, () => { b.remove(); llego(); });
            } else { fase = "cierre"; t0 = 900; }
          } else if (fase === "cierre" && t0 < 0) {
            if (fin) { golpe(banner, { escena: E, alto: 10 }); E.sacudir(1); } else p.reaccion("?");
            fase = "fin"; t0 = 3400;
          } else if (fase === "fin" && t0 < 0) {
            banner.style.opacity = 0; k = 0; cn1.textContent = "0"; Object.keys(cuenta).forEach((n) => { cuenta[n] = 0; botes[n].querySelector(".bn").textContent = "0"; }); fase = "junta"; t0 = 600;
          }
        });
      },
    };
  }

  // 3 · Hospital: el monitor muestra el puntaje de riesgo; la enfermera hace su ronda.
  // "antes": el puntaje titubea sin relación visible con nada. "despues": solo sube después de que aparece la orden de cultivo.
  function hospital(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("teal-soft, #e2f2ef"), T("piedra"), 2), cielo1 = cielo(pre, T("cielo"), T("ventana-noche"), 8, 34, 112, 150);
    let barra = ""; for (let i = 0; i < 10; i++) barra += R(124 + i * 3, 30, 2, 0, i < 4 ? T("comal") : i < 7 ? T("naranja") : T("salsa"), `class="seg" data-i="${i}"`);
    const svg = `<defs>${muro}${cielo1.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${cielo1.rects}</g>
      <g class="capa" data-f="0.6">${R(-20, -10, 132, 86, `url(#${pre}-mu)`)}${R(150, -10, 40, 86, `url(#${pre}-mu)`)}${R(112, -10, 38, 18, `url(#${pre}-mu)`)}${R(112, 34, 38, 42, `url(#${pre}-mu)`)}
        ${R(110, 6, 42, 2, T("madera-clara"))}${R(110, 34, 42, 2, T("madera"))}
        ${R(8, 4, 92, 14, T("panel"))}${R(8, 4, 92, 1, T("anil-gris"))}${tx(12, 9, "HORA", T("crema-suave"), 2.2)}
        <rect class="reloj" x="12" y="12" width="0" height="3" fill="${T("anil-gris")}"/>
        <g class="ev-fiebre" opacity="0">${R(36, 11, 2, 5, T("comal"))}${tx(37, 9.5, "FIEBRE", T("comal"), 2, "", 'text-anchor="middle"')}</g>
        <g class="ev-cultivo" opacity="0">${R(62, 11, 2, 5, T("salsa"))}${tx(63, 9.5, "CULTIVO", T("salsa"), 2, "", 'text-anchor="middle"')}</g>
        <g class="ev-anti" opacity="0">${R(70, 11, 2, 5, T("salsa"))}${tx(84, 9.5, "ANTIB.", T("salsa"), 2, "", 'text-anchor="middle"')}</g></g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        ${R(30, 56, 58, 8, T("blanco"))}${R(30, 64, 58, 4, T("anil-gris"))}${R(30, 50, 4, 26, T("gris"))}${R(84, 52, 4, 24, T("gris"))}${R(34, 52, 14, 5, T("blanco"))}${R(36, 51, 8, 5, T("piel"))}${R(36, 50, 8, 2, T("cafe-oscuro"))}${R(44, 54, 40, 4, T("vidrio"))}
        ${R(118, 20, 36, 26, T("tinta"))}${R(118, 20, 36, 1, T("gris"))}${tx(136, 26, "RIESGO", T("crema-suave"), 2.4, "", 'text-anchor="middle"')}${barra}<text class="num" x="136" y="42" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("comal-claro")}">2</text>
        ${R(135, 46, 2, 30, T("gris"))}${R(128, 74, 16, 2, T("gris"))}
        <g class="frasco" opacity="0">${R(0, 0, 3, 5, T("salsa"))}${R(0, 0, 3, 1, T("blanco"))}</g>
        <g class="sujeto">${persona(pre + "-p", pal.enfermera)}</g>
        <g class="banner" opacity="0">${R(16, 24, 96, 14, T("tinta"))}${R(16, 24, 96, 1, T("salsa"))}${tx(64, 33.5, "53 % ANTES DEL CULTIVO", T("salsa"), 3, "", 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "MICHIGAN 2019", 58)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 96, 48); p.st.dir = -1;
        const segs = [...el.querySelectorAll(".seg")], num = el.querySelector(".num"), reloj = el.querySelector(".reloj"), banner = el.querySelector(".banner"), frasco = el.querySelector(".frasco");
        const evF = el.querySelector(".ev-fiebre"), evC = el.querySelector(".ev-cultivo"), evA = el.querySelector(".ev-anti");
        const pinta = (v) => { segs.forEach((s, i) => { const h = i < v ? 4 + i : 0; s.setAttribute("y", 44 - h - 2); s.setAttribute("height", h); }); num.textContent = String(v); };
        let h = 0, t0 = 0, fase = "ronda", v = 2, lt = 0;
        if (REDUCIR) { p.paso(0, 16); pinta(fin ? 9 : 4); if (fin) { [evF, evC, evA].forEach((e) => e.setAttribute("opacity", 1)); banner.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt; lt -= dt;
          if (fase === "ronda") {
            h += dt / 260; reloj.setAttribute("width", Math.min(84, Math.round(h * 2.3)));
            if (Math.floor(t / 2600) % 2) p.ir(70); else p.ir(96);
            if (h > 10 && evF.getAttribute("opacity") === "0") { evF.setAttribute("opacity", 1); pop(evF); }
            if (lt < 0) { lt = 500;
              if (fin) v = h < 10 ? 2 + (Math.random() < 0.3 ? 1 : 0) : 3 + (Math.random() < 0.4 ? 1 : 0);
              else v = Math.max(1, Math.min(7, v + (Math.random() < 0.5 ? -1 : 1)));
              pinta(v);
            }
            if (h > 22) { fase = "cultivo"; p.ir(56); t0 = 1800; }
          } else if (fase === "cultivo") {
            if (t0 < 0 && evC.getAttribute("opacity") === "0") {
              evC.setAttribute("opacity", 1); pop(evC); frasco.setAttribute("opacity", 1); frasco.setAttribute("transform", `translate(${Math.round(p.st.x) + 2} 58)`); pop(frasco);
              setTimeout(() => { evA.setAttribute("opacity", 1); pop(evA); }, 700);
              if (fin) { setTimeout(() => { pinta(9); E.destello(0.25); p.reaccion("!"); }, 1100); setTimeout(() => { golpe(banner, { escena: E, alto: 10 }); E.sacudir(1); }, 1900); }
              else { setTimeout(() => { pinta(Math.max(1, v + (Math.random() < 0.5 ? 1 : -1))); p.reaccion("?"); }, 1100); }
              fase = "fin"; t0 = 5200;
            }
          } else if (fase === "fin" && t0 < 0) {
            [evF, evC, evA].forEach((e) => e.setAttribute("opacity", 0)); frasco.setAttribute("opacity", 0); banner.style.opacity = 0; h = 0; v = 2; pinta(2); reloj.setAttribute("width", 0); fase = "ronda";
          }
        });
      },
    };
  }

  const FABRICAS = { cartas: (m) => cartas("t1" + m[0], m), padrones: (m) => padrones("t2" + m[0], m), hospital: (m) => hospital("t3" + m[0], m) };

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
