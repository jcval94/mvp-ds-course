// Encargos con asistente (lo agrega scripts/build_pages.py a cada página de labs/level-N/).
// Decisión del autor (25 dic 2026): la pregunta de cada concepto se vuelve un encargo de Don Juan.
// El alumno se lo pide al asistente (Delegar), revisa una por una las tres propuestas contra la
// evidencia, aceptando o rechazando cada una (Verificar), y firma su respuesta (Firmar).
// Las propuestas son las mismas opciones del laboratorio, con su misma retroalimentación: no se
// inventa contenido. Al firmar, la respuesta se registra en el laboratorio original, así que el avance,
// los bits y las medallas de labs-vivo.js siguen funcionando igual.
// En la portada del nivel, los temas se leen como una bandeja de encargos con su estado.
// Si algo falta en la página, no hace nada y el laboratorio queda como estaba.
(function () {
  const m = location.pathname.match(/labs\/level-(\d+)\/([^/]*)$/);
  if (!m) return;
  const NIVEL = Number(m[1]);
  const PAGINA = (m[2] || "index.html").replace(/\.html$/, "") || "index";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.prototype.slice.call(r.querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const LETRA = "ABCDEFGH";

  // ---------- adaptadores: cada plantilla de laboratorio guarda la pregunta a su manera ----------
  // Devuelven { pregunta, listo, items: [{ texto, correcta, retro, entregar() }], ocultar: [el], ancla }.
  function textoOpcion(boton) {
    const c = boton.cloneNode(true);
    $$(".option-dot", c).forEach((x) => x.remove());
    const primero = c.firstElementChild;
    if (primero && /^[A-H]$/.test(primero.textContent.trim())) primero.remove();
    return c.textContent.trim().replace(/^[A-H]\.\s+/, "");
  }

  // Nivel 1: botones .option con data-option; la respuesta correcta está en window.DCF_MODULES.
  function nivelUno() {
    const caja = $(".question .options");
    const datos = window.DCF_MODULES && window.DCF_MODULES[document.body.dataset.module];
    if (!caja || !datos) return null;
    const activa = $(".stepper .step.active button");
    const leccion = datos.lessons[activa ? Number(activa.dataset.lesson) : 0];
    if (!leccion || !leccion.practice) return null;
    const botones = $$("button.option", caja);
    if (!botones.length) return null;
    return {
      caja,
      pregunta: leccion.practice.question,
      listo: botones.every((b) => !b.disabled),
      items: botones.map((b) => {
        const o = leccion.practice.options[Number(b.dataset.option)] || {};
        return { texto: textoOpcion(b), correcta: !!o.correct, retro: o.feedback || "", entregar: () => b.click() };
      }),
      ocultar: [caja, $(".question > p"), $(".practice-panel .feedback") || $(".feedback")],
      ancla: caja,
    };
  }

  // Nivel 2: botones .option con data-correct y data-feedback dentro de #options.
  function nivelDos() {
    const caja = $("#options");
    const botones = caja ? $$("button.option", caja) : [];
    if (!botones.length || !botones[0].hasAttribute("data-correct")) return null;
    return {
      caja,
      pregunta: ($("#question") || {}).textContent || "",
      listo: botones.every((b) => !b.disabled),
      items: botones.map((b) => ({
        texto: textoOpcion(b),
        correcta: b.dataset.correct === "true",
        retro: decodeURIComponent(b.dataset.feedback || ""),
        entregar: () => b.click(),
      })),
      ocultar: [caja, $("#question"), $("#feedback")],
      ancla: caja,
    };
  }

  // Niveles 3 a 14: radios name=answer y botón #check; la respuesta correcta está en window.DCF_LEVEL.
  function estudio() {
    const caja = $("#options");
    const radios = caja ? $$('input[name="answer"]', caja) : [];
    const nivel = window.DCF_LEVEL;
    if (!radios.length || !nivel || !nivel.modules) return null;
    const bloqueEl = $("[data-block-id].active") || $("[data-block-id][aria-current]");
    const bloques = Object.keys(nivel.modules).map((k) => nivel.modules[k]);
    const bloque = (bloqueEl && nivel.modules[bloqueEl.dataset.blockId]) || bloques.find((b) => (b.href || "").replace(/\.html$/, "") === PAGINA);
    const concepto = $("[data-level-concepts] button.active");
    const leccion = bloque && concepto && bloque.lessons.find((l) => l.id === concepto.dataset.id);
    const ej = $("[data-ex].active");
    const ejercicio = leccion && leccion.exercises && leccion.exercises[ej ? Number(ej.dataset.ex) : 0];
    if (!ejercicio) return null;
    const comprobar = $("#check");
    return {
      caja,
      pregunta: ejercicio.question,
      listo: radios.every((r) => !r.disabled),
      items: radios.map((r) => {
        const o = ejercicio.options[Number(r.value)] || {};
        return {
          texto: o.text || r.parentElement.textContent.trim(),
          correcta: !!o.correct,
          retro: o.feedback || "",
          entregar: () => { r.checked = true; if (comprobar) { comprobar.disabled = false; comprobar.click(); } },
        };
      }),
      ocultar: [caja, $("#question"), comprobar, $("#feedback")],
      ancla: caja,
    };
  }

  const leer = () => nivelUno() || nivelDos() || estudio();

  // ---------- el encargo ----------
  const estados = new Map();
  let panel = null, actual = null, cajaVigilada = null;

  function clave(d) { return `${d.pregunta}|${d.items.map((i) => i.texto).join("|")}`; }

  function pintar() {
    const d = leer();
    if (!d) { if (panel) { panel.remove(); panel = null; } return; }
    actual = d;
    const k = clave(d);
    if (!estados.has(k)) estados.set(k, { delegado: false, veredictos: d.items.map(() => null), firmado: false, revisado: false });
    const s = estados.get(k);
    d.ocultar.forEach((el) => el && el.classList.add("enc-oculto"));
    if (!panel || !panel.isConnected) {
      panel = document.createElement("section");
      panel.className = "encargo";
      panel.setAttribute("aria-label", "Encargo de Don Juan");
      panel.addEventListener("click", alTocar);
    }
    if (panel.previousElementSibling !== d.ancla && panel.nextElementSibling !== d.ancla) d.ancla.insertAdjacentElement("beforebegin", panel);
    const juzgados = s.veredictos.every((v) => v !== null);
    const fase = s.firmado ? 3 : s.delegado ? 2 : 1;
    const chip = (n, t) => `<li class="${fase > n ? "hecha" : fase === n ? "activa" : ""}"${fase === n ? ' aria-current="step"' : ""}>${t}</li>`;
    let html = `<header class="enc-cab"><b>Encargo de Don Juan</b><ol class="enc-fases">${chip(1, "Delegar")}${chip(2, "Verificar")}${chip(3, "Firmar")}</ol></header>
      <div class="enc-msg enc-tu"><span class="enc-quien">Tú, al asistente</span><p>${esc(d.pregunta)}</p></div>`;
    if (!s.delegado) {
      html += `<button type="button" class="enc-btn enc-principal" data-enc="delegar">Pedirle ayuda al asistente</button>`;
    } else {
      html += `<div class="enc-msg enc-ia"><span class="enc-quien">Asistente</span><p>Tengo ${d.items.length} propuestas. Alguna puede estar mal: revisa cada una contra la evidencia antes de firmar.</p>
        <ul class="enc-props">${d.items.map((it, i) => {
          const v = s.veredictos[i];
          const fallo = s.revisado && v !== null && v !== it.correcta;
          return `<li class="enc-prop${v === true ? " acepta" : v === false ? " rechaza" : ""}${fallo ? " fallo" : ""}${s.firmado ? " cerrada" : ""}">
            <p><span class="enc-letra">${LETRA[i]}</span>${esc(it.texto)}</p>
            <div class="enc-veredicto" role="group" aria-label="Propuesta ${LETRA[i]}">
              <button type="button" data-enc="si" data-i="${i}" aria-pressed="${v === true}" ${!d.listo || s.firmado ? "disabled" : ""}><span aria-hidden="true">✓</span> Acepto</button>
              <button type="button" data-enc="no" data-i="${i}" aria-pressed="${v === false}" ${!d.listo || s.firmado ? "disabled" : ""}><span aria-hidden="true">✕</span> Rechazo</button>
            </div>
            ${fallo ? `<p class="enc-retro">${it.correcta ? "Esta sí se sostenía. " : ""}${esc(it.retro)}</p>` : ""}
            ${s.firmado && it.correcta ? `<p class="enc-retro bien">${esc(it.retro)}</p>` : ""}
          </li>`;
        }).join("")}</ul></div>`;
      if (!d.listo) html += `<p class="enc-aviso">Primero revisa la evidencia de arriba. Cuando esté completa, podrás verificar cada propuesta.</p>`;
      if (s.firmado) {
        html += `<div class="enc-firma hecha" role="status"><span class="enc-sello">Firmado</span><p>Don Juan recibió tu respuesta revisada.</p></div>`;
      } else {
        const aviso = s.revisado ? `<p class="enc-aviso mal" role="status">Don Juan te lo regresa: revisa las propuestas marcadas y vuelve a firmar.</p>` : "";
        html += `${aviso}<div class="enc-firma"><button type="button" class="enc-btn enc-principal" data-enc="firmar" ${d.listo && juzgados ? "" : "disabled"}>Firmar y entregar</button>
          <span>${juzgados ? "Tu firma dice que revisaste cada propuesta." : "Acepta o rechaza las tres para poder firmar."}</span></div>`;
      }
    }
    panel.innerHTML = html;
    vigilarCaja(d.caja);
  }

  function alTocar(e) {
    const b = e.target.closest("[data-enc]");
    if (!b || b.disabled || !actual) return;
    const s = estados.get(clave(actual));
    const accion = b.dataset.enc;
    if (accion === "delegar") s.delegado = true;
    else if (accion === "si" || accion === "no") { s.veredictos[Number(b.dataset.i)] = accion === "si"; s.revisado = false; }
    else if (accion === "firmar") firmar(s);
    pintar();
    const foco = accion === "delegar" ? $(".enc-prop button", panel)
      : accion === "firmar" ? $(".enc-firma", panel)
      : $(`[data-enc="${accion}"][data-i="${b.dataset.i}"]`, panel);
    if (foco) { if (!foco.matches("button")) foco.setAttribute("tabindex", "-1"); foco.focus({ preventScroll: accion !== "firmar" }); }
  }

  function firmar(s) {
    const d = actual;
    const bien = d.items.every((it, i) => s.veredictos[i] === it.correcta);
    s.revisado = true;
    if (bien) {
      s.firmado = true;
      const correcta = d.items.find((it) => it.correcta);
      if (correcta) correcta.entregar();
    } else {
      // El laboratorio original registra el intento fallido (así labs-vivo sabe que no fue a la primera).
      const aceptadaMal = d.items.find((it, i) => s.veredictos[i] === true && !it.correcta);
      const cualquiera = aceptadaMal || d.items.find((it) => !it.correcta);
      if (cualquiera) cualquiera.entregar();
    }
  }

  // Cuando el laboratorio vuelve a pintar las opciones (otro concepto, evidencia completa), se rehace el encargo.
  let obs = null;
  function vigilarCaja(caja) {
    if (cajaVigilada === caja) return;
    if (obs) obs.disconnect();
    cajaVigilada = caja;
    obs = new MutationObserver(() => pintar());
    obs.observe(caja, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled"] });
  }

  // ---------- portada del nivel: bandeja de encargos ----------
  function bandeja() {
    const tarjetas = $$(".module-card, .block-row, .cards .card");
    if (!tarjetas.length) return;
    let labs = {};
    try { labs = JSON.parse(localStorage.getItem("tads-labs-v1") || "{}") || {}; } catch (e) { labs = {}; }
    const conceptos = labs.conceptos || {}, medallas = labs.medallas || {};
    const lista = tarjetas[0].parentElement;
    if (lista && !$(".enc-bandeja-cab")) {
      lista.insertAdjacentHTML("beforebegin", `<div class="enc-bandeja-cab"><h2>Bandeja de encargos</h2><p>Cada tema es un encargo de Don Juan. Delegas en el asistente, verificas lo que propone y firmas.</p></div>`);
    }
    tarjetas.forEach((t) => {
      const enl = t.matches("a") ? t : $("a", t);
      const slug = enl ? (enl.getAttribute("href") || "").split("?")[0].replace(/\.html$/, "") : "";
      const n = Number((t.textContent.match(/(\d+)\s+(?:lecciones|conceptos)/) || [])[1]) || 0;
      const r = Object.keys(conceptos).filter((k) => k.startsWith(`N${NIVEL}/${slug}/`)).length;
      const estado = medallas[`N${NIVEL}/${slug}`] || (n && r >= n) ? ["firmado", "Firmado"] : r ? ["curso", `${Math.min(r, n || r)} de ${n || r} firmados`] : ["pendiente", "Pendiente"];
      t.classList.add("enc-tarjeta");
      t.insertAdjacentHTML("afterbegin", `<span class="enc-estado ${estado[0]}">${estado[1]}</span>`);
    });
    // Clase en la que se ve cada tema, de lecciones.json (la fecha vive en Mi avance).
    fetch("../../lecciones.json").then((r) => (r.ok ? r.json() : null)).then((datos) => {
      if (!datos || !datos.lecciones) return;
      const temas = datos.lecciones.filter((l) => l.nivel === NIVEL).sort((a, b) => a.tema - b.tema);
      tarjetas.forEach((t, i) => {
        const tema = temas[i];
        if (!tema || !tema.clases || !tema.clases.length || $(".enc-clase", t)) return;
        const c = tema.clases;
        t.insertAdjacentHTML("beforeend", `<span class="enc-clase">${c.length > 1 ? "Clases" : "Clase"} ${c.length > 1 ? c.slice(0, -1).join(", ") + " y " + c[c.length - 1] : c[0]}</span>`);
      });
    }).catch(() => {});
  }

  function iniciar() {
    if (PAGINA === "index") bandeja();
    else pintar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
  // Las plantillas pintan las opciones después de cargar: un segundo intento por si aún no estaban.
  if (PAGINA !== "index") window.addEventListener("load", () => { if (!panel) pintar(); });
})();
