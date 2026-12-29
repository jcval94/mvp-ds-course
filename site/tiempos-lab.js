// Aviso de tiempo estimado en cada bloque de un nivel (lo agrega scripts/build_pages.py).
// Lee catalog.json; si algo falla no muestra nada ni toca la página.
// Va en la barra de arriba de la página, junto a HOME, para no quitarle alto al contenido (pedido del autor,
// 29 dic 2026). En pantallas angostas solo dice el total; el detalle por concepto lo siguen leyendo los lectores
// de pantalla. Si la página no trae barra, queda como antes: dentro del contenido, arriba.
(function () {
  const m = location.pathname.match(/labs\/level-(\d+)\//);
  const bloque = document.body && document.body.dataset.module;
  if (!m || !bloque) return;
  const dur = (min) => { min = Math.round(min / 5) * 5; return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`; };
  const CSS = ".tiempo-lab{display:flex;align-items:center;gap:6px;width:fit-content;max-width:calc(100% - 24px);margin:12px;padding:8px 12px;border-radius:var(--r-control,12px);font:600 12px/1.45 var(--font,system-ui,sans-serif);background:var(--text,#0e0a07);color:var(--surface,#fff);box-shadow:0 4px 18px rgba(0,0,0,.25)}"
    + ".tiempo-lab button{margin-left:2px;border:0;background:none;color:inherit;font:inherit;cursor:pointer;padding:0 2px}"
    + ".tiempo-lab.en-cabecera{flex:0 1 auto;min-width:0;max-width:52%;margin:0 12px 0 auto;padding:5px 10px;border-radius:999px;font-size:12px;line-height:1.3;box-shadow:none}"
    + ".tiempo-lab.en-cabecera .tiempo-lab-texto{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
    + "@media (max-width:1180px){.tiempo-lab.en-cabecera .tiempo-lab-detalle{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}}"
    + "@media (max-width:560px){.tiempo-lab.en-cabecera{flex-shrink:0;margin-right:6px;padding:4px 8px;font-size:11px}.tiempo-lab.en-cabecera button{display:none}.tiempo-lab.en-cabecera .tiempo-lab-bloque{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}}";
  function barra() {
    for (const s of ["#app > header", "body > header", ".app-header", "header.header"]) {
      const h = document.querySelector(s);
      if (h && !h.closest("main")) return h;
    }
    return null;
  }
  fetch("../../catalog.json").then((r) => (r.ok ? r.json() : null)).then((c) => {
    if (!c || !c.timing) return;
    const nivel = c.levels.find((l) => String(l.level) === m[1]);
    const b = nivel && nivel.blocks.find((x) => x.id === bloque);
    if (!b || !b.minutes) return;
    const p = c.timing.per_concept, conTransfer = Number(m[1]) >= c.timing.transfer_from_level;
    if (!document.getElementById("tiempo-lab-estilo")) {
      const st = document.createElement("style");
      st.id = "tiempo-lab-estilo"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    const chip = document.createElement("aside");
    chip.className = "tiempo-lab";
    chip.setAttribute("aria-label", "Tiempo estimado");
    const texto = document.createElement("span");
    texto.className = "tiempo-lab-texto";
    const total = document.createElement("span");
    const bloqueTxt = document.createElement("span");
    bloqueTxt.className = "tiempo-lab-bloque";
    bloqueTxt.textContent = "Este bloque ";
    total.append(bloqueTxt, `≈ ${dur(b.minutes)}`);
    const detalle = document.createElement("span");
    detalle.className = "tiempo-lab-detalle";
    detalle.textContent = ` · por concepto: lección ${p.aprender} min, ejercicio guiado ${p.ejercicio_guiado} min${conTransfer ? `, transferencia ${p.transferencia} min` : ""}`;
    texto.append(total, detalle);
    const cerrar = document.createElement("button");
    cerrar.type = "button"; cerrar.textContent = "×"; cerrar.setAttribute("aria-label", "Ocultar tiempo estimado");
    let cerrado = false;
    cerrar.addEventListener("click", () => { cerrado = true; chip.remove(); });
    chip.append(texto, cerrar);
    function colocar() {
      if (cerrado || chip.isConnected) return;
      const cab = barra();
      if (cab) {
        chip.classList.add("en-cabecera");
        // Antes de los botones de la derecha (HOME, bits); si no hay grupo de botones, antes del último.
        const acciones = cab.querySelector(":scope > .header-actions") || cab.lastElementChild;
        cab.insertBefore(chip, acciones);
      } else {
        chip.classList.remove("en-cabecera");
        (document.querySelector("main") || document.body).prepend(chip);
      }
    }
    colocar();
    // Algunos laboratorios vuelven a dibujar la barra al cambiar de concepto: el aviso regresa a su lugar.
    let pendiente = false;
    new MutationObserver(() => {
      if (pendiente || cerrado || chip.isConnected) return;
      pendiente = true;
      requestAnimationFrame(() => { pendiente = false; colocar(); });
    }).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {});
})();
