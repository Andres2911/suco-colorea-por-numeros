// SUCO · Aprende a Dibujar — plataforma «YouTube Playables».
// Sustituye a app/plataforma.js en el paquete de YouTube (dibujar/playable/construir.js) con la misma interfaz,
// y cumple los requisitos de certificación de Playables:
//  · se arranca con firstFrameReady (pantalla de carga) y gameReady solo cuando ya se puede dibujar;
//  · la partida se guarda únicamente con ytgame.game.saveData, después de esperar a loadData;
//  · el idioma sale de ytgame.system.getLanguage (nunca de navigator.language) y no se guarda;
//  · onPause / onResume detienen TODO: animaciones, temporizadores, sonido y la entrada del usuario
//    (sin Page Visibility API);
//  · el sonido obedece a isAudioEnabled / onAudioEnabledChange;
//  · anuncios solo de YouTube (intersticial y recompensado) y puntuación con sendScore.
'use strict';
(() => {
  const yt = typeof ytgame !== 'undefined' ? ytgame : null;
  const enYouTube = !!(yt && yt.IN_PLAYABLES_ENV);
  // ?prueba: solo para las pruebas automáticas en local; dentro de YouTube no se activa nunca.
  const PRUEBA = !enYouTube && /[?&]prueba\b/.test(location.search);
  const avisar = (m) => { try { yt?.health?.logWarning?.(); } catch { /* */ } if (PRUEBA) console.info('[playable]', m); };

  // ---------- 1. Pausa total: reloj virtual, temporizadores y animaciones congelados ----------
  // Solo para el código del JUEGO: construir.js envuelve cada archivo del juego en una función que recibe estas
  // versiones como parámetros (setTimeout, requestAnimationFrame, performance…). Las de la página quedan intactas,
  // así el SDK de YouTube (anuncios, guardado, reanudar) sigue funcionando con normalidad mientras el juego está en pausa.
  const rafNativo = window.requestAnimationFrame.bind(window), cafNativo = window.cancelAnimationFrame.bind(window);
  const stNativo = window.setTimeout.bind(window), ctNativo = window.clearTimeout.bind(window);
  const siNativo = window.setInterval.bind(window), ciNativo = window.clearInterval.bind(window);
  const ahoraNativo = performance.now.bind(performance);
  let pausado = false, inicioPausa = 0, desfase = 0, sigId = 1;
  const ahora = () => (pausado ? inicioPausa : ahoraNativo()) - desfase;
  const relojJuego = { now: ahora };

  const rafs = new Map(), rafsEnEspera = new Set();
  function lanzarRaf(id) {
    rafs.get(id).h = rafNativo((t) => {
      const r = rafs.get(id); if (!r) return;
      if (pausado) { rafsEnEspera.add(id); return; }
      rafs.delete(id); r.cb(t - desfase);
    });
  }
  const rafJuego = (cb) => { const id = sigId++; rafs.set(id, { cb }); lanzarRaf(id); return id; };
  const cafJuego = (id) => { const r = rafs.get(id); if (r) { cafNativo(r.h); rafs.delete(id); } rafsEnEspera.delete(id); };

  const temps = new Map();
  function lanzarTemp(id, ms) {
    const r = temps.get(id);
    r.fin = ahora() + ms;
    r.h = stNativo(() => {
      const x = temps.get(id); if (!x) return;
      if (pausado) { x.resta = 0; return; }
      temps.delete(id);
      if (typeof x.cb === 'function') x.cb(...x.args);
    }, ms);
  }
  const stJuego = (cb, ms = 0, ...args) => { const id = sigId++; temps.set(id, { cb, args }); lanzarTemp(id, Math.max(0, +ms || 0)); return id; };
  const ctJuego = (id) => { const r = temps.get(id); if (r) { ctNativo(r.h); temps.delete(id); } else ctNativo(id); };
  const siJuego = (cb, ms = 0, ...args) => siNativo(() => { if (!pausado && typeof cb === 'function') cb(...args); }, ms);
  // Mismo orden que los parámetros del envoltorio de construir.js.
  Object.defineProperty(window, '__relojJuego', { value: Object.freeze([stJuego, ctJuego, siJuego, ciNativo, rafJuego, cafJuego, Object.freeze(relojJuego)]) });

  // Mientras está en pausa no se atiende ningún toque, clic ni tecla (Esc pasa sin preventDefault).
  const bloquear = (ev) => { if (!pausado) return; ev.stopImmediatePropagation(); if (ev.key !== 'Escape' && ev.cancelable) ev.preventDefault(); };
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'click', 'dblclick', 'keydown', 'keyup', 'wheel', 'touchstart', 'touchmove', 'contextmenu', 'input', 'change', 'submit']) {
    window.addEventListener(t, bloquear, { capture: true, passive: false });
  }

  const alPausar = [], alReanudar = [], alAudio = [];
  function pausar() {
    if (pausado) return;
    pausado = true; inicioPausa = ahoraNativo();
    // Los temporizadores pendientes se paran y guardan lo que les falta.
    for (const [, r] of temps) { ctNativo(r.h); r.resta = Math.max(0, r.fin - ahora()); }
    document.documentElement.classList.add('pausado');
    for (const f of alPausar) { try { f(); } catch (e) { avisar(e); } }
    guardarYa();
  }
  function reanudar() {
    if (!pausado) return;
    desfase += ahoraNativo() - inicioPausa;
    pausado = false;
    for (const [id, r] of temps) lanzarTemp(id, r.resta || 0);
    for (const id of rafsEnEspera) if (rafs.has(id)) lanzarRaf(id);
    rafsEnEspera.clear();
    document.documentElement.classList.remove('pausado');
    for (const f of alReanudar) { try { f(); } catch (e) { avisar(e); } }
  }

  // ---------- 2. Partida: un único bloque guardado con saveData ----------
  // { v, claves: { 'suco-dibujar': '…', 'suco-dibujar-borradores': '…' }, obras: [...], sigObra }
  const MAX_OBRAS = 10, LADO_OBRA = 360;
  const LIMITE = 1.4e6;     // caracteres: menos de 3 MiB incluso contados como UTF-16
  const OBJETIVO = 240000;  // ~ 470 KiB en UTF-16: lo recomendado (< 500 KiB)
  let datos = { v: 1, claves: {}, obras: [], sigObra: 1 };
  let cargado = false, guardando = null, pendiente = false, tGuardar = 0;

  function recortarBorradores(n) {
    try {
      const b = JSON.parse(datos.claves['suco-dibujar-borradores'] || '{}');
      const ks = Object.keys(b).sort((x, y) => (b[y].fecha || 0) - (b[x].fecha || 0));
      ks.slice(n).forEach((k) => delete b[k]);
      datos.claves['suco-dibujar-borradores'] = JSON.stringify(b);
    } catch { delete datos.claves['suco-dibujar-borradores']; }
  }
  function serializar() {
    let s = JSON.stringify(datos);
    // Si se pasa de lo recomendado, primero se quedan menos borradores y después menos dibujos (los más antiguos).
    if (s.length > OBJETIVO) { recortarBorradores(4); s = JSON.stringify(datos); }
    while (s.length > OBJETIVO && datos.obras.length > 6) { datos.obras.shift(); s = JSON.stringify(datos); }
    if (s.length > LIMITE) { recortarBorradores(1); s = JSON.stringify(datos); }
    while (s.length > LIMITE && datos.obras.length) { datos.obras.shift(); s = JSON.stringify(datos); }
    return s;
  }
  async function guardarYa() {
    if (!cargado) return;   // nunca se guarda antes de que loadData haya terminado
    ctNativo(tGuardar);
    if (guardando) { pendiente = true; return; }
    const s = serializar();
    window.__partidaPlayable = s;    // para las pruebas automáticas
    if (!yt) { if (window.SUCO_DEMO) window.SUCO_DEMO.guardar(s); return; }   // versión web de pruebas (demo.js)
    guardando = Promise.resolve().then(() => yt.game.saveData(s)).catch((e) => avisar('saveData: ' + (e && e.message)));
    await guardando;
    guardando = null;
    if (pendiente) { pendiente = false; guardarYa(); }
  }
  const programarGuardado = () => { ctNativo(tGuardar); tGuardar = stNativo(guardarYa, 1500); };

  function leerPartida(txt) {
    // Partidas vacías, antiguas o dañadas se leen sin fallar: se empieza de cero.
    if (!txt) return;
    try {
      const d = JSON.parse(txt);
      if (!d || typeof d !== 'object') return;
      datos.claves = d.claves && typeof d.claves === 'object' ? Object.fromEntries(Object.entries(d.claves).filter(([, v]) => typeof v === 'string')) : {};
      datos.obras = Array.isArray(d.obras) ? d.obras.filter((o) => o && typeof o.img === 'string' && /^data:image\//.test(o.img)) : [];
      datos.sigObra = Math.max(1, +d.sigObra || 1, ...datos.obras.map((o) => (+o.id || 0) + 1));
    } catch { avisar('partida dañada: se empieza de cero'); }
  }

  // Los dibujos del cuaderno se guardan pequeños (JPEG de 360 px) para que la partida siga siendo ligera.
  function reducir(url) {
    return new Promise((ok) => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, LADO_OBRA / Math.max(im.width, im.height));
        const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', 0.72));
      };
      im.onerror = () => ok(null);
      im.src = url;
    });
  }

  // ---------- 3. Textos propios de esta versión ----------
  const TEXTOS = {
    es: {
      imprimir: 'Hoja de pasos',
      modo_papel_desc: 'Sigue la animación con lápiz y papel. Puedes ver todos los pasos en una hoja.',
      hoja_pasos_txt: 'Todos los pasos juntos, para dibujar en tu papel a tu ritmo.',
      datos_locales: 'Tu progreso y tus dibujos se guardan con YouTube. El juego no pide datos personales ni se conecta a ningún otro sitio.',
      ayuda_html: `<h3>1. Elige nivel y lección</h3><p>Hay 8 niveles de técnica, del control de la línea a la obra completa. Cada lección está partida en pasos pequeños.</p>
<h3>2. Elige cómo practicar</h3>
<p><b>Calcar en pantalla:</b> el paso se dibuja solo y luego aparece una guía naranja. Repásala con el dedo, el lápiz o el ratón: el anillo del botón Siguiente se llena según lo bien que vas y te doy estrellas.</p>
<p><b>Copiar al lado:</b> el modelo está en un cuadro pequeño y tú dibujas en el lienzo en blanco. Al final te digo cuánto se parece.</p>
<p><b>En papel:</b> mira cómo se hace cada paso y dibújalo en tu papel. El botón de la hoja te enseña todos los pasos juntos.</p>
<h3>3. Líneas de ayuda</h3><p>Las líneas azules discontinuas son de ayuda: dibújalas muy suaves. En el paso «Borra con la goma» desaparecen solas.</p>
<h3>4. Mejora cada vez</h3><p>Al terminar un calco verás tu precisión, un consejo y el paso que más te conviene practicar.</p>
<h3>5. Colorea y guarda</h3><p>Puedes colorear tu dibujo con el cubo de pintura o el pincel. Tus últimos dibujos quedan en <b>Mi cuaderno</b>.</p>
<h3>Atajos</h3><p>Flechas ← → para cambiar de paso, Ctrl+Z para deshacer, E para la goma y Esc para cerrar las ventanas.</p>`,
    },
    en: {
      imprimir: 'Step sheet',
      modo_papel_desc: 'Follow the animation with pencil and paper. You can see every step on one sheet.',
      hoja_pasos_txt: 'Every step together, so you can draw on your paper at your own pace.',
      datos_locales: 'Your progress and drawings are saved with YouTube. The game never asks for personal data and connects to nothing else.',
      ayuda_html: `<h3>1. Pick a level and a lesson</h3><p>There are 8 levels of technique, from line control to finished work. Each lesson is split into small steps.</p>
<h3>2. Choose how to practise</h3>
<p><b>Trace on screen:</b> the step draws itself and then an orange guide appears. Go over it with your finger, stylus or mouse: the ring on the Next button fills up as you go and you earn stars.</p>
<p><b>Copy alongside:</b> the model sits in a small box and you draw on the blank canvas. At the end I tell you how close it is.</p>
<p><b>On paper:</b> watch how each step is done and draw it on your paper. The sheet button shows you every step together.</p>
<h3>3. Guide lines</h3><p>Dashed blue lines are guides: draw them very lightly. On the “Erase” step they fade away on their own.</p>
<h3>4. Improve every time</h3><p>After tracing you will see your accuracy, one tip and the step worth practising.</p>
<h3>5. Colour and keep</h3><p>You can colour your drawing with the paint bucket or the brush. Your latest drawings stay in <b>My sketchbook</b>.</p>
<h3>Shortcuts</h3><p>Arrow keys ← → change step, Ctrl+Z undoes, E toggles the eraser and Esc closes windows.</p>`,
    },
  };

  // ---------- 4. Interfaz para dibujar.js ----------
  let idioma = 'en', audio = true, ultimaPuntuacion = -1;
  const esperar = (p, ms, def) => Promise.race([Promise.resolve().then(() => p()).catch(() => def), new Promise((ok) => stNativo(() => ok(def), ms))]);

  window.PlataformaDibujar = {
    nombre: 'youtube',
    cap: { descargar: false, imprimir: false, privacidad: false, laminas: false, edades: false, botonSonido: false, elegirIdioma: false, borrarProgreso: false, anuncios: true },
    async iniciar(cb) {
      // La pantalla de carga ya está pintada: se avisa a YouTube (obligatorio antes de gameReady).
      try { yt?.game.firstFrameReady(); } catch (e) { avisar(e); }
      const [txt, len] = await Promise.all([
        yt ? esperar(() => yt.game.loadData(), 8000, '') : Promise.resolve(window.SUCO_DEMO ? window.SUCO_DEMO.cargar() : window.__partidaInicial || ''),
        yt ? esperar(() => yt.system.getLanguage(), 3000, 'en') : Promise.resolve(window.SUCO_DEMO ? window.SUCO_DEMO.idioma : new URLSearchParams(location.search).get('lang') || 'es'),
      ]);
      leerPartida(txt);
      cargado = true;
      if (!yt && window.SUCO_DEMO) window.SUCO_DEMO.alSalir = guardarYa;
      idioma = /^es\b/i.test(String(len)) ? 'es' : 'en';
      if (yt) {
        try { audio = yt.system.isAudioEnabled(); } catch { audio = true; }
        try { yt.system.onAudioEnabledChange((v) => { audio = !!v; for (const f of alAudio) f(audio); }); } catch (e) { avisar(e); }
        try { yt.system.onPause(pausar); yt.system.onResume(reanudar); } catch (e) { avisar(e); }
      }
      const I = window.I18N_DIBUJAR;
      if (I) for (const k of ['es', 'en']) Object.assign(I[k], TEXTOS[k]);
      // Tema guardado (claro, oscuro o automático) antes de enseñar nada.
      try {
        let tema = (JSON.parse(datos.claves['suco-dibujar'] || '{}').ajustes || {}).tema || 'auto';
        if (tema === 'auto') tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
        document.documentElement.setAttribute('data-tema', tema);
      } catch { /* */ }
      try { cb(); } catch (e) { avisar(e); throw e; }
    },
    // La app ya se puede usar: fuera la pantalla de carga y aviso a YouTube.
    listo() {
      const c = document.getElementById('carga');
      if (c) { c.classList.add('fuera'); stNativo(() => c.remove(), 400); }
      try { yt?.game.gameReady(); } catch (e) { avisar(e); }
    },
    leer: (clave) => (clave in datos.claves ? datos.claves[clave] : null),
    escribir(clave, texto) {
      if (datos.claves[clave] === texto) return;
      datos.claves[clave] = texto;
      programarGuardado();
    },
    idioma: () => idioma,
    obras: {
      async guardar(o) {
        const img = await reducir(o.img);
        if (!img) throw new Error('imagen no válida');
        const id = datos.sigObra++;
        const { trazos, ...resto } = o;  // los trazos completos no caben con holgura: el cuaderno guarda la imagen
        datos.obras.push({ ...resto, img, id });
        while (datos.obras.length > MAX_OBRAS) datos.obras.shift();
        guardarYa();
        return id;
      },
      listar: async () => datos.obras.slice(),
      leer: async (id) => datos.obras.find((o) => o.id === id),
      async borrar(id) { datos.obras = datos.obras.filter((o) => o.id !== id); guardarYa(); },
      async vaciar() { datos.obras = []; guardarYa(); },
    },
    alPausar: (fn) => alPausar.push(fn),
    alReanudar: (fn) => alReanudar.push(fn),
    audioPermitido: () => audio,
    alCambiarAudio: (fn) => alAudio.push(fn),
    puntuacion(xp) {
      const v = Math.max(0, Math.floor(+xp || 0));
      if (v <= ultimaPuntuacion) return;
      ultimaPuntuacion = v;
      if (yt) Promise.resolve().then(() => yt.engagement.sendScore({ value: v })).catch((e) => avisar('sendScore: ' + (e && e.message)));
    },
    anuncioIntersticial() {
      if (!yt) return Promise.resolve();
      return Promise.resolve().then(() => yt.ads.requestInterstitialAd()).catch(() => {});
    },
    // true si se completó, false si no; rechaza si no hay anuncios (dibujar.js regala la recompensa).
    anuncioRecompensado(id) {
      if (!yt) return PRUEBA && window.__anuncioPrueba != null ? Promise.resolve(window.__anuncioPrueba) : Promise.reject(new Error('sin SDK'));
      return Promise.resolve().then(() => yt.ads.requestRewardedAd(id)).then((v) => !!v);
    },
  };
  if (PRUEBA) window.__playable = { pausar, reanudar, guardarYa, datos: () => datos, cambiarAudio: (v) => { audio = v; for (const f of alAudio) f(v); } };
})();
