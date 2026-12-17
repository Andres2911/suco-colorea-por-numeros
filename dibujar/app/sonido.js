;(function (setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance) {
// Sonido de SUCO: efectos y música relajante sintetizados con Web Audio.
// No usa archivos de audio (sin descargas ni licencias de terceros).
// Los navegadores solo permiten sonar tras un gesto del usuario: el audio se activa con el primer toque.
'use strict';
window.SonidoSUCO = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, busFx = null, busMus = null;
  const cfg = { efectos: true, volEfectos: 0.6, musica: false, volMusica: 0.35 };
  let desbloqueado = false, oculto = false;
  let temporizador = null, ultimoAcorde = 0;

  function asegurar() {
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC(); } catch { return null; }
      busFx = ctx.createGain();
      busMus = ctx.createGain();
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass'; filtro.frequency.value = 2400;
      busFx.connect(ctx.destination);
      busMus.connect(filtro).connect(ctx.destination);
      aplicarVolumen(true);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  // Curva cuadrática: el control de volumen se percibe más natural.
  const nivel = (v) => Math.max(0, Math.min(1, v)) ** 2;
  function aplicarVolumen(inmediato) {
    if (!ctx) return;
    const t = ctx.currentTime, k = inmediato ? 0.001 : 0.08;
    busFx.gain.setTargetAtTime(cfg.efectos ? nivel(cfg.volEfectos) : 0, t, k);
    busMus.gain.setTargetAtTime(cfg.musica ? nivel(cfg.volMusica) * 0.55 : 0, t, k * 4);
  }

  // Nota con envolvente: frecuencia inicial f, final f2 (opcional), duración en segundos.
  function tono({ f, f2 = null, t0 = 0, dur = 0.15, tipo = 'sine', vol = 0.3, ataque = 0.005, destino = busFx }) {
    const t = ctx.currentTime + t0;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(destino);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  let bufferRuido = null;
  function ruido({ t0 = 0, dur = 0.2, vol = 0.12, f = 1800, q = 0.8 }) {
    if (!bufferRuido) {
      bufferRuido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = bufferRuido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime + t0;
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = bufferRuido;
    bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp).connect(g).connect(busFx);
    s.start(t);
    s.stop(t + dur + 0.05);
  }
  const nota = (n) => 440 * 2 ** ((n - 69) / 12); // número MIDI -> Hz

  const EFECTOS = {
    tap: () => tono({ f: 720, dur: 0.05, tipo: 'triangle', vol: 0.08 }),
    gota: () => tono({ f: 900, f2: 1500, dur: 0.09, vol: 0.12 }),
    pop: () => { tono({ f: 300, f2: 760, dur: 0.14, vol: 0.28 }); tono({ f: 1200, dur: 0.08, t0: 0.05, tipo: 'triangle', vol: 0.05 }); },
    pincel: () => ruido({ dur: 0.18, vol: 0.06, f: 2600, q: 0.6 }),
    difuminar: () => ruido({ dur: 0.3, vol: 0.05, f: 900, q: 0.5 }),
    deshacer: () => tono({ f: 820, f2: 380, dur: 0.14, tipo: 'triangle', vol: 0.12 }),
    acierto: () => { tono({ f: nota(76), dur: 0.16, vol: 0.18 }); tono({ f: nota(83), dur: 0.22, t0: 0.07, vol: 0.14 }); },
    error: () => { tono({ f: 190, f2: 150, dur: 0.22, tipo: 'triangle', vol: 0.16 }); },
    color: () => [72, 76, 79, 84].forEach((n, i) => tono({ f: nota(n), dur: 0.3, t0: i * 0.08, vol: 0.15, tipo: 'triangle' })),
    fin: () => {
      [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => tono({ f: nota(n), dur: 0.45, t0: i * 0.09, vol: 0.14, tipo: 'triangle' }));
      [72, 76, 79].forEach((n) => tono({ f: nota(n), dur: 1.4, t0: 0.7, vol: 0.08, ataque: 0.05 }));
    },
    abrir: () => { ruido({ dur: 0.35, vol: 0.05, f: 1400, q: 0.4 }); tono({ f: nota(79), dur: 0.35, t0: 0.12, vol: 0.07 }); },
    prueba: () => [67, 71, 74].forEach((n, i) => tono({ f: nota(n), dur: 0.25, t0: i * 0.1, vol: 0.14, tipo: 'triangle' })),
  };

  function tocar(nombre) {
    if (!cfg.efectos || cfg.volEfectos <= 0 || !desbloqueado || oculto) return;
    if (!asegurar()) return;
    try { EFECTOS[nombre]?.(); } catch { /* sin audio */ }
  }

  // Música generativa en escala pentatónica: notas suaves y acordes largos, nunca se repite igual.
  const ESCALA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81];
  const ACORDES = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];
  let proxNota = 0, acorde = 0;
  function tickMusica() {
    if (!ctx || !cfg.musica || cfg.volMusica <= 0 || oculto) return;
    const ahora = ctx.currentTime;
    if (ahora - ultimoAcorde > 7.5) {
      ultimoAcorde = ahora;
      acorde = (acorde + 1 + (Math.random() < 0.3 ? 1 : 0)) % ACORDES.length;
      for (const n of ACORDES[acorde]) tono({ f: nota(n), dur: 8, vol: 0.05, ataque: 1.6, destino: busMus, tipo: 'sine' });
    }
    if (ahora >= proxNota) {
      const n = ESCALA[Math.floor(Math.random() * ESCALA.length)];
      tono({ f: nota(n), dur: 2.6, vol: 0.07, ataque: 0.02, destino: busMus, tipo: 'triangle' });
      if (Math.random() < 0.35) tono({ f: nota(n + 12), dur: 1.8, t0: 0.02, vol: 0.02, destino: busMus });
      proxNota = ahora + 0.9 + Math.random() * 1.8;
    }
  }
  function actualizarMusica() {
    const debe = cfg.musica && cfg.volMusica > 0 && desbloqueado && !oculto;
    if (debe && !temporizador) {
      if (!asegurar()) return;
      ultimoAcorde = -10; proxNota = ctx.currentTime + 0.4;
      temporizador = setInterval(tickMusica, 250);
    } else if (!debe && temporizador) {
      clearInterval(temporizador); temporizador = null;
    }
  }

  function configurar(nueva) {
    Object.assign(cfg, nueva);
    aplicarVolumen(false);
    actualizarMusica();
  }
  // Primer gesto del usuario: a partir de aquí el navegador permite reproducir sonido.
  const desbloquear = () => {
    desbloqueado = true;
    if (cfg.efectos || cfg.musica) asegurar();
    actualizarMusica();
  };
  for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, desbloquear, { capture: true, passive: true });
  function pausar(estado) {
    oculto = estado;
    if (ctx) { if (estado) ctx.suspend().catch(() => {}); else if (cfg.efectos || cfg.musica) ctx.resume().catch(() => {}); }
    actualizarMusica();
  }
  // (YouTube Playables: la pausa llega por PlataformaDibujar.alPausar, no por la visibilidad de la página.)

  return { tocar, configurar, pausar, disponible: !!AC, get config() { return { ...cfg }; } };
})();

}).apply(this, typeof window !== 'undefined' && window.__relojJuego ? window.__relojJuego : [globalThis.setTimeout, globalThis.clearTimeout, globalThis.setInterval, globalThis.clearInterval, globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.performance]);
