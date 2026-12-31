/* Motor de voces de personajes: un pitido corto por letra, hecho en el navegador con Web Audio.
   Sin archivos de audio, sin proveedores y sin costo. Los sonidos son originales: no se copia ni se toma audio
   de ningún juego. Receta aprobada por el autor el 30 dic 2026 (ver references/receta-sonido.md).

   Uso en una página:
     const voces = VocesPersonajes.crear({ volumen: 0.6 });
     const cancelar = voces.hablar(texto, personaje, { alEscribir: (parcial) => …, alTerminar: () => … });
     voces.volumen(0.4); voces.detener();
   `personaje` = { hz, ms, vr, timbre } tal como vienen en personajes.json.
   Llama a hablar() solo desde un toque o clic: el navegador no deja sonar audio antes. */
(function (root) {
  'use strict';
  // Cuánto suena cada timbre: las ondas con muchos agudos van más bajas para que no lastimen.
  var FUERZA = { sine: 1, triangle: 0.75, square: 0.32, sawtooth: 0.38 };
  var LIMITES = { hz: [60, 900], ms: [20, 120], vr: [0, 30] };
  var PICO_BASE = 0.22;
  var VOCAL = /[AEIOUÁÉÍÓÚaeiouáéíóú]/;
  var LETRA = /[a-záéíóúñü0-9]/i;

  // Volumen máximo de un pitido antes del volumen general: sube con timbres suaves, baja con tonos altos.
  function pico(p) {
    return PICO_BASE * (FUERZA[p.timbre] || 0.5) * Math.min(1.1, Math.max(0.55, 260 / p.hz));
  }
  function duracion(p) { return Math.min(0.075, Math.max(0.03, p.ms / 1000 * 0.85)); }
  // Pausa después de cada carácter: puntos y signos de cierre ×6, comas ×3.
  function espera(c, p) { return /[.?!…]/.test(c) ? p.ms * 6 : /[,;:]/.test(c) ? p.ms * 3 : p.ms; }
  // ¿Suena esta letra? Con ritmo rápido, solo una de cada dos, para que no zumbe.
  function suena(c, i, p) { return LETRA.test(c) && (i % 2 === 0 || p.ms >= 55); }

  function crear(opciones) {
    var ac = null, master = null, vol = (opciones && opciones.volumen != null) ? opciones.volumen : 0.6, turno = 0;
    function asegurar() {
      if (ac) return true;
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      var comp = ac.createDynamicsCompressor();
      comp.threshold.value = -30; comp.ratio.value = 6; comp.knee.value = 12; comp.attack.value = 0.003; comp.release.value = 0.12;
      master = ac.createGain(); master.gain.value = vol;
      master.connect(comp); comp.connect(ac.destination);
      return true;
    }
    function pitido(c, p) {
      var t = ac.currentTime, osc = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
      var hz = p.hz * (1 + (Math.random() * 2 - 1) * p.vr / 100) * (VOCAL.test(c) ? 1.04 : 1);
      osc.type = p.timbre; osc.frequency.setValueAtTime(hz, t);
      f.type = 'lowpass'; f.frequency.value = Math.min(1800, Math.max(700, hz * 3)); f.Q.value = 0.3;
      var d = duracion(p), pk = pico(p);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(pk, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc.connect(f); f.connect(g); g.connect(master);
      osc.start(t); osc.stop(t + d + 0.03);
    }
    function hablar(texto, p, cb) {
      cb = cb || {};
      var mio = ++turno, i = 0, hayAudio = asegurar();
      if (hayAudio && ac.resume) ac.resume();
      var lento = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (lento) { if (cb.alEscribir) cb.alEscribir(texto); if (cb.alTerminar) cb.alTerminar(); return function () {}; }
      (function paso() {
        if (mio !== turno) return;
        if (i >= texto.length) { if (cb.alTerminar) cb.alTerminar(); return; }
        var c = texto[i];
        if (hayAudio && suena(c, i, p)) pitido(c, p);
        i++;
        if (cb.alEscribir) cb.alEscribir(texto.slice(0, i));
        setTimeout(paso, espera(c, p));
      })();
      return function () { if (mio === turno) turno++; };
    }
    return {
      hablar: hablar,
      detener: function () { turno++; },
      volumen: function (v) { vol = Math.min(1, Math.max(0, v)); if (master) master.gain.value = vol; return vol; }
    };
  }

  var api = { crear: crear, pico: pico, duracion: duracion, espera: espera, suena: suena, FUERZA: FUERZA, LIMITES: LIMITES };
  root.VocesPersonajes = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
