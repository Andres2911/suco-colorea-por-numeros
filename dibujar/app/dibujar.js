;(function (setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance) {
// SUCO · Aprende a Dibujar — aplicación (sin dependencias, sin conexión, sin recoger datos).
// Todo lo que depende de dónde se ejecuta (guardar, idioma, pausas, sonido externo, anuncios) pasa por
// window.PlataformaDibujar: app/plataforma.js en la web y las apps, plataforma-youtube.js en YouTube Playables.
'use strict';
window.PlataformaDibujar.iniciar(() => {
  const PLAT = window.PlataformaDibujar, CAP = PLAT.cap;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const SND = window.SonidoSUCO || { tocar() {}, configurar() {}, disponible: false };
  const I18N = window.I18N_DIBUJAR;
  const TR = window.Trazos;

  // ---------- Datos y ajustes ----------
  const CLAVE = 'suco-dibujar', CLAVE_BORR = 'suco-dibujar-borradores';
  const leerJSON = (k, def) => { try { return JSON.parse(PLAT.leer(k)) || def; } catch { return def; } };
  const DB = Object.assign({ ajustes: {}, progreso: {}, vistos: {}, xp: 0, logros: {}, racha: { dias: 0, ultimo: '', mejor: 0 }, juegos: {}, retos: {} }, leerJSON(CLAVE, {}));
  const AJ = Object.assign({
    idioma: PLAT.idioma(), tema: 'auto', efectos: true, musica: false,
    vibracion: true, grosor: 'medio', avanceAuto: true, modo: 'calcar', color: '#2a2733', grosorN: 0, ayuda: 'mucha', mascota: true,
  }, DB.ajustes);
  // Donde el idioma lo decide la plataforma (YouTube), no se guarda ni se elige dentro del juego.
  if (!CAP.elegirIdioma) AJ.idioma = PLAT.idioma();
  if (!AJ.grosorN) AJ.grosorN = { fino: 5, medio: 8, grueso: 11 }[AJ.grosor] || 8;
  DB.ajustes = AJ;
  let BORR = leerJSON(CLAVE_BORR, {});
  const guardarDB = () => {
    const ajustes = CAP.elegirIdioma ? AJ : { ...AJ, idioma: undefined };
    PLAT.escribir(CLAVE, JSON.stringify({ ...DB, ajustes }));
    PLAT.puntuacion(DB.xp || 0);
  };
  const guardarBorr = () => PLAT.escribir(CLAVE_BORR, JSON.stringify(BORR));

  // ---------- Idioma ----------
  const T = (k, v) => {
    let s = (I18N[AJ.idioma] && I18N[AJ.idioma][k]) ?? I18N.es[k] ?? k;
    if (v) s = s.replace(/\{(\w+)\}/g, (_, n) => (v[n] ?? ''));
    return s;
  };
  const TA = (k) => { const v = (I18N[AJ.idioma] && I18N[AJ.idioma][k]) || I18N.es[k]; return Array.isArray(v) ? v : [String(v ?? k)]; };
  const TL = (par) => (Array.isArray(par) ? (AJ.idioma === 'en' ? par[1] ?? par[0] : par[0]) : par || '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function aplicarI18n(r = document) {
    document.documentElement.lang = AJ.idioma;
    $$('[data-i18n]', r).forEach((el) => { el.textContent = T(el.dataset.i18n); });
    $$('[data-i18n-title]', r).forEach((el) => { el.title = T(el.dataset.i18nTitle); });
    $$('[data-i18n-aria]', r).forEach((el) => { el.setAttribute('aria-label', T(el.dataset.i18nAria)); });
  }

  // ---------- Catálogo ----------
  const DID = window.Didactica;
  const NIVELES = DID.NIVELES;
  const CATS = {
    fundamentos: { n: ['Fundamentos', 'Basics'], e: '' }, animales: { n: ['Animales', 'Animals'], e: '' },
    personas: { n: ['Personas', 'People'], e: '' }, naturaleza: { n: ['Naturaleza', 'Nature'], e: '' },
    objetos: { n: ['Objetos', 'Objects'], e: '' }, fantasia: { n: ['Fantasía', 'Fantasy'], e: '' },
    mandalas: { n: ['Mandalas y patrones', 'Mandalas & patterns'], e: '' }, laminas: { n: ['Láminas SUCO', 'SUCO pages'], e: '' },
  };
  // Láminas de los libros de SUCO para copiar con el método de la cuadrícula.
  const LAMINAS = [
    ['dias-acogedores-de-la-conejita', 'Días Acogedores de la Conejita'],
    ['aventura-prehistorica-con-dinosaurios', 'Aventura Prehistórica con Dinosaurios'],
    ['el-oso-panadero-hygge', 'El Oso Panadero Hygge'],
    ['bosque-magico-de-casitas-seta', 'Bosque Mágico de Casitas Seta'],
    ['polillas-luna-en-el-jardin-botanico', 'Polillas Luna en el Jardín Botánico'],
    ['mandalas-de-flores-y-mariposas', 'Mandalas de Flores y Mariposas'],
  ];
  const LECS = window.Lecciones.LECCIONES.slice();
  for (const [carpeta, libro] of CAP.laminas ? LAMINAS : []) {
    LECS.push({
      id: 'lamina-' + carpeta, tipo: 'lamina', nivel: 5, cat: 'laminas', libro,
      titulo: [`Copia una lámina: ${libro}`, `Copy a page: ${libro}`],
      desc: ['El método de la cuadrícula: copia una página de tu libro casilla a casilla.', 'The grid method: copy a page from your book, square by square.'],
      img: `laminas/${carpeta}.png`, mini: `laminas/mini-${carpeta}.webp`, cols: 2, filas: 3, pasos: null,
    });
  }
  DID.aplicar(LECS);
  const porId = (id) => LECS.find((l) => l.id === id);
  const numPasos = (l) => (l.tipo === 'lamina' ? l.cols * l.filas + 2 : l.pasos.length);

  // ---------- Utilidades ----------
  const dpr = () => Math.min(2.5, window.devicePixelRatio || 1);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let tAviso = 0;
  function aviso(msg, ms = 2400) {
    const a = $('#aviso');
    a.textContent = msg; a.hidden = false;
    requestAnimationFrame(() => a.classList.add('visible'));
    clearTimeout(tAviso);
    tAviso = setTimeout(() => { a.classList.remove('visible'); setTimeout(() => { a.hidden = true; }, 250); }, ms);
  }
  const vibrar = (p) => { if (AJ.vibracion && navigator.vibrate && matchMedia('(pointer: coarse)').matches) try { navigator.vibrate(p); } catch { /* sin vibración */ } };
  const sonar = (n) => SND.tocar(n);
  const estrellasHTML = (n, total = 3) => `<span class="estrellas" aria-label="${T('estrellas_n', { n })}">${'★'.repeat(n)}<i>${'★'.repeat(Math.max(0, total - n))}</i></span>`;

  function aplicarTema() {
    let t = AJ.tema;
    if (t === 'auto') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
    document.documentElement.setAttribute('data-tema', t);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = t === 'oscuro' ? '#17161c' : '#f7f2e9';
  }
  const aplicarSonido = () => {
    const permitido = PLAT.audioPermitido();
    SND.configurar({ efectos: AJ.efectos && permitido, musica: AJ.musica && permitido });
    $$('.boton-sonido').forEach((b) => {
      b.innerHTML = AJ.efectos
        ? '<svg class="ico" viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 010 7"/><path d="M19 5a10 10 0 010 14"/></svg>'
        : '<svg class="ico" viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M23 9l-6 6M17 9l6 6"/></svg>';
      b.setAttribute('aria-pressed', String(AJ.efectos));
    });
  };

  // ---------- Dibujo de trazos en un lienzo ----------
  const COLORES_LAPIZ = ['#2a2733', '#000000', '#1f5fbf', '#3fa7d6', '#2a9d4b', '#f77f00', '#d62828', '#e75480', '#7a4fb0', '#8b5a2b'];
  const COL = { tinta: '#2a2733', guia: '#7aa6d8', acento: '#e4572e', tenue: '#cfc6b8', lapizGuia: '#8fa7c6', papel: '#fffdf8' };
  function trazoSuave(ctx, t) {
    if (t.length < 2) { if (t.length === 1) { ctx.moveTo(t[0][0], t[0][1]); ctx.lineTo(t[0][0] + 0.01, t[0][1]); } return; }
    ctx.moveTo(t[0][0], t[0][1]);
    for (let i = 1; i < t.length - 1; i++) ctx.quadraticCurveTo(t[i][0], t[i][1], (t[i][0] + t[i + 1][0]) / 2, (t[i][1] + t[i + 1][1]) / 2);
    ctx.lineTo(t[t.length - 1][0], t[t.length - 1][1]);
  }
  // Pinta trazos del alumno ({g, c, pts}) agrupados por color y grosor.
  function pintarMios(ctx, lista, f = 1, alfa = 1) {
    const m = new Map();
    for (const t of lista) { const k = (t.c || COL.tinta) + '|' + t.g * f; if (!m.has(k)) m.set(k, []); m.get(k).push(t.pts); }
    for (const [k, ts] of m) { const [c, g] = k.split('|'); pintarTrazos(ctx, ts, c, +g, null, alfa); }
  }
  function pintarPuntos(ctx, trazos, sep, radio, color, alfa = 1) {
    ctx.save(); ctx.globalAlpha = alfa; ctx.fillStyle = color; ctx.beginPath();
    for (const t of trazos) {
      let acc = sep;
      for (let i = 0; i < t.length; i++) {
        if (i) acc += TR.dist(t[i - 1], t[i]);
        if (acc >= sep || i === t.length - 1) { ctx.moveTo(t[i][0] + radio, t[i][1]); ctx.arc(t[i][0], t[i][1], radio, 0, Math.PI * 2); acc = 0; }
      }
    }
    ctx.fill(); ctx.restore();
  }
  function pintarTrazos(ctx, trazos, color, ancho, discontinuo = null, alfa = 1) {
    if (!trazos.length) return;
    ctx.save();
    ctx.globalAlpha = alfa; ctx.strokeStyle = color; ctx.lineWidth = ancho;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash(discontinuo || []);
    ctx.beginPath();
    for (const t of trazos) trazoSuave(ctx, t);
    ctx.stroke();
    ctx.restore();
  }
  // Trazos parciales: dibuja solo la fracción «f» de la longitud total (animación del paso).
  function recortarLongitud(trazos, f) {
    const largos = trazos.map(TR.longitud), total = largos.reduce((a, b) => a + b, 0);
    let resto = total * f;
    const out = []; let punta = null;
    for (let i = 0; i < trazos.length && resto > 0; i++) {
      const t = trazos[i];
      if (largos[i] <= resto) { out.push(t); resto -= largos[i]; punta = t[t.length - 1]; continue; }
      const parte = [t[0]];
      for (let k = 1; k < t.length; k++) {
        const d = TR.dist(t[k - 1], t[k]);
        if (d >= resto) { const u = resto / (d || 1); const p = [t[k - 1][0] + (t[k][0] - t[k - 1][0]) * u, t[k - 1][1] + (t[k][1] - t[k - 1][1]) * u]; parte.push(p); punta = p; break; }
        parte.push(t[k]); resto -= d;
      }
      out.push(parte); resto = 0;
    }
    return { trazos: out, punta, total };
  }

  // ---------- Láminas (cuadrícula) ----------
  const cacheImg = new Map();
  function cargarImagen(src) {
    if (cacheImg.has(src)) return cacheImg.get(src);
    const p = new Promise((ok, mal) => { const im = new Image(); im.onload = () => ok(im); im.onerror = mal; im.src = src; });
    cacheImg.set(src, p);
    return p;
  }
  // Prepara la lámina: tamaño del modelo, pasos y puntos de línea para evaluar.
  async function prepararLamina(l) {
    if (l.pasos) return l;
    const im = await cargarImagen(l.img);
    l.alto = 1000; l.ancho = Math.round((1000 * im.naturalWidth) / im.naturalHeight);
    const W = l.ancho, H = l.alto, cw = W / l.cols, ch = H / l.filas;
    const rejilla = [...TR.rect(0, 0, W, H)];
    for (let c = 1; c < l.cols; c++) rejilla.push(...TR.linea(c * cw, 0, c * cw, H));
    for (let f = 1; f < l.filas; f++) rejilla.push(...TR.linea(0, f * ch, W, f * ch));
    l.pasos = [{ t: [`Con trazo suave, dibuja una cuadrícula de ${l.cols} columnas y ${l.filas} filas.`, `With a light stroke, draw a grid of ${l.cols} columns and ${l.filas} rows.`], d: rejilla, tipo: 'guia' }];
    const letras = 'ABCDEF';
    for (let f = 0; f < l.filas; f++) for (let c = 0; c < l.cols; c++) {
      const nombre = letras[c] + (f + 1);
      l.pasos.push({ t: [`Casilla ${nombre}: copia solo lo que hay dentro de esta casilla, fijándote dónde cortan las líneas los bordes.`, `Square ${nombre}: copy only what is inside this square, noticing where the lines cross its edges.`], d: [], tipo: 'tinta', celda: [c * cw, f * ch, cw, ch] });
    }
    l.pasos.push({ t: ['Borra la cuadrícula y repasa las uniones entre casillas.', 'Erase the grid and touch up the joins between squares.'], d: [], tipo: 'borrar', borrar: true });
    // Puntos de línea (para comprobar el calco). Si el navegador no deja leer la imagen, no se evalúa.
    try {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); cx.drawImage(im, 0, 0, W, H);
      const d = cx.getImageData(0, 0, W, H).data, pts = [];
      for (let y = 2; y < H; y += 6) for (let x = 2; x < W; x += 6) if (d[(y * W + x) * 4] < 150) pts.push([x, y]);
      l.puntosLinea = pts;
    } catch { l.puntosLinea = null; }
    return l;
  }

  // ---------- Pintar el modelo de una lección ----------
  // estilo: 'calcar' (debajo del dibujo del alumno), 'limpio' (modelo para copiar o papel), 'final' (miniatura).
  function pintarModelo(ctx, l, { hasta, actual = -1, progreso = 1, estilo = 'limpio', s = 1, fundidoGuias = 1, ayuda = 'mucha', alfaActual = 1 }) {
    const minW = (px) => px / s;
    // Paso actual al calcar: línea entera (mucha ayuda), solo puntos (poca) o se ve y se esconde (sin ayuda).
    const actualCalcar = (d, halo) => {
      if (ayuda === 'poca' && progreso >= 1) { pintarPuntos(ctx, d, Math.max(34, minW(18)), Math.max(4.5, minW(2.8)), COL.acento, 0.9); return; }
      const a = ayuda === 'sin' && progreso >= 1 ? alfaActual : 1;
      if (a <= 0) return;
      if (halo) pintarTrazos(ctx, d, COL.acento, halo, null, 0.13 * a);
      pintarTrazos(ctx, d, COL.acento, Math.max(3, minW(2)), [minW(8), minW(6)], 0.95 * a);
    };
    const borradoEn = l.pasos.findIndex((p, k) => p.borrar && k <= hasta);
    const borrado = borradoEn >= 0;
    if (l.tipo === 'lamina') return pintarLamina(ctx, l, { hasta, actual, estilo, s, borrado, fundidoGuias });
    let punta = null;
    l.pasos.forEach((p, k) => {
      if (k > hasta || p.borrar || !p.d.length) return;
      const esActual = k === actual;
      let d = p.det && estilo === 'final' ? p.d.concat(p.det) : p.d;
      // Versión esencial: el detalle fino se enseña ya dibujado (con menos ayuda, solo al pasar al siguiente paso).
      if (p.det && estilo !== 'final' && (!esActual || ayuda === 'mucha')) pintarDetalle(ctx, p, Math.max(3, minW(1.1)), 0.5 * (esActual ? progreso : 1));
      if (esActual && progreso < 1) { const r = recortarLongitud(d, progreso); d = r.trazos; punta = r.punta; }
      if (p.tipo === 'guia') {
        if (borrado && k < borradoEn && fundidoGuias <= 0) return;
        const a = borrado && k < borradoEn ? fundidoGuias : 1;
        if (esActual && estilo === 'calcar') actualCalcar(d, 0);
        else pintarTrazos(ctx, d, esActual ? COL.acento : COL.guia, Math.max(2.5, minW(1.4)), [minW(8), minW(6)], (estilo === 'calcar' ? 0.75 : 1) * a);
        return;
      }
      const ancho = p.tipo === 'sombra' ? Math.max(2.2, minW(1)) : Math.max(5, minW(2));
      if (estilo === 'calcar') {
        if (esActual) actualCalcar(d, tolerancia(l) * 1.5);
        else pintarTrazos(ctx, d, COL.tenue, ancho * 0.8, null, 0.9);
      } else pintarTrazos(ctx, d, esActual ? COL.acento : COL.tinta, ancho);
    });
    if (punta && progreso < 1) {
      ctx.save(); ctx.fillStyle = COL.acento; ctx.beginPath(); ctx.arc(punta[0], punta[1], Math.max(9, minW(6)), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(punta[0], punta[1], Math.max(3.5, minW(2.4)), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  const pintarDetalle = (ctx, p, ancho, alfa) => pintarTrazos(ctx, p.det, COL.tinta, p.tipo === 'sombra' ? ancho * 0.6 : ancho, null, alfa);
  // Detalle fino de todos los pasos hasta «hasta» (para el dibujo terminado, la repetición y el mapa de mejora).
  const pintarDetalles = (ctx, l, hasta = Infinity, ancho = 5, alfa = 0.75) => l.pasos.forEach((p, k) => { if (p.det && k <= hasta) pintarDetalle(ctx, p, ancho, alfa); });
  function pintarLamina(ctx, l, { hasta, actual, estilo, s, borrado, fundidoGuias }) {
    const im = l._img; if (!im) return;
    const W = l.ancho, H = l.alto;
    const celda = l.pasos[actual]?.celda;
    ctx.save();
    if (estilo === 'final') { ctx.drawImage(im, 0, 0, W, H); ctx.restore(); return; }
    if (estilo === 'rejilla') { ctx.restore(); } else {
    ctx.globalAlpha = estilo === 'calcar' ? 0.16 : 1;
    ctx.drawImage(im, 0, 0, W, H);
    if (celda) {
      // Atenúa todo menos la casilla actual.
      ctx.globalAlpha = 1;
      if (estilo === 'calcar') { ctx.save(); ctx.beginPath(); ctx.rect(...celda); ctx.clip(); ctx.globalAlpha = 0.5; ctx.drawImage(im, 0, 0, W, H); ctx.restore(); }
      else { ctx.fillStyle = 'rgba(255,253,248,.72)'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(celda[0], celda[1] + celda[3], celda[2], -celda[3]); ctx.fill('evenodd'); }
    }
    ctx.restore();
    }
    // Cuadrícula (paso 0, que se borra al final) y casilla resaltada.
    const rej = l.pasos[0];
    if (hasta >= 0 && !(borrado && fundidoGuias <= 0)) pintarTrazos(ctx, rej.d, actual === 0 ? COL.acento : COL.guia, Math.max(2.5, 1.6 / s), [8 / s, 6 / s], borrado ? fundidoGuias : 1);
    if (celda) {
      ctx.save(); ctx.strokeStyle = COL.acento; ctx.lineWidth = Math.max(4, 3 / s); ctx.strokeRect(...celda); ctx.restore();
      ctx.save(); ctx.fillStyle = COL.acento; ctx.font = `800 ${Math.max(26, 15 / s)}px system-ui, sans-serif`;
      ctx.fillText(String(l.pasos[actual].t[0]).match(/[A-F]\d/)[0], celda[0] + 10, celda[1] + Math.max(30, 18 / s)); ctx.restore();
    }
  }

  // Miniatura del dibujo terminado (o la mini de la lámina).
  const cacheMini = new Map();
  function miniatura(l, lado = 360) {
    if (l.tipo === 'lamina') return Promise.resolve(l.mini);
    if (cacheMini.has(l.id)) return Promise.resolve(cacheMini.get(l.id));
    const W = l.ancho || 1000, H = l.alto || 1000, k = lado / Math.max(W, H);
    const cv = document.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = COL.papel; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    pintarModelo(ctx, l, { hasta: l.pasos.length - 1, estilo: 'final', s: k * 1.6, fundidoGuias: 0 });
    const url = cv.toDataURL('image/png');
    cacheMini.set(l.id, url);
    return Promise.resolve(url);
  }

  // ---------- Estado ----------
  const E = {
    vista: 'inicio', nivel: 0, cat: '', leccion: null, modo: 'calcar', paso: 0, trazos: [], notas: {},
    herramienta: 'lapiz', anim: null, fundido: 1, ayuda: 'mucha', alfaGuia: 1, pista: null,
  };
  const tolerancia = (l) => ({ 1: 34, 2: 30, 3: 27, 4: 25, 5: 23, 6: 22, 7: 21, 8: 20 }[l.nivel] || 24) * (l.tipo === 'lamina' ? 0.9 : 1);
  // Lecciones con muchos trazos: versión «esencial» (ligera.js) o «completo». Sin elegir, esencial en pantallas
  // pequeñas (teléfono) y completo en tableta y ordenador; la elección se recuerda por separado para cada tamaño.
  const LIG = window.Ligera;
  const prefDetalle = () => (Math.min(innerWidth, innerHeight) < 600 ? 'detalleMovil' : 'detalleGrande');
  const detallePreferido = () => AJ[prefDetalle()] || (prefDetalle() === 'detalleMovil' ? 'esencial' : 'completo');
  const tieneLigera = (l) => l.tipo !== 'lamina' && LIG.esDensa(l);
  const AYUDAS = ['mucha', 'poca', 'sin'];
  const MEDALLA = { mucha: 1, poca: 2, sin: 3 };
  const medallaHTML = (n) => (n ? `<span class="medalla m${n}" title="${T('medalla_' + n)}">${['', '◔', '◑', '●'][n]}</span>` : '');
  const pasoActual = () => E.leccion.pasos[E.paso];
  const borradoActivo = () => E.leccion.pasos.findIndex((p, k) => p.borrar && k <= E.paso);

  // ---------- Vistas ----------
  function mostrarVista(v) {
    E.vista = v;
    for (const id of ['inicio', 'leccion', 'colorear', 'cuaderno', 'juego']) $('#vista-' + id).hidden = id !== v;
    document.body.classList.toggle('en-app', v === 'leccion' || v === 'colorear' || v === 'juego');
    if (v !== 'leccion' && v !== 'juego') cerrarPopLapiz();
    window.scrollTo(0, 0);
  }

  // ---------- XP, rangos, logros, racha y reto del día ----------
  const RANGOS = [['aprendiz', 0, 'I'], ['dibujante', 60, 'II'], ['ilustrador', 180, 'III'], ['artista', 400, 'IV'], ['maestro', 800, 'V'], ['gran_maestro', 1500, 'VI']];
  const rangoDe = (xp) => { let i = 0; while (i < RANGOS.length - 1 && xp >= RANGOS[i + 1][1]) i++; return i; };
  const LOGROS = [['primer_trazo', '◆'], ['tres_estrellas', '◆'], ['sin_ayuda', '◆'], ['colorista', '◆'], ['papel', '◆'], ['copion', '◆'],
    ['todos_modos', '◆'], ['nivel_completo', '◆'], ['coleccionista', '◆'], ['gran_coleccion', '◆'], ['racha3', '◆'], ['racha7', '◆'],
    ['jugador', '◆'], ['pulso', '◆'], ['memoria', '◆'], ['simetria', '◆'], ['creativo', '◆'], ['reto_dia', '◆'], ['arcoiris', '◆'], ['galeria', '◆'], ['zen', '◆'], ['maestro', '◆']];
  const colaLogros = []; let tLogro = 0;
  function logro(id) {
    if (DB.logros[id]) return false;
    DB.logros[id] = Date.now(); guardarDB();
    colaLogros.push(id);
    if (colaLogros.length === 1) mostrarLogro();
    return true;
  }
  function mostrarLogro() {
    const id = colaLogros[0]; if (!id) return;
    const e = (LOGROS.find((x) => x[0] === id) || [])[1] || '◆', [nombre] = TA('l_' + id);
    const t = $('#toast-logro');
    t.innerHTML = `<span class="tl-emoji">${e}</span><span class="tl-texto"><small>${T('logro_nuevo')}</small><strong>${esc(nombre)}</strong></span>`;
    t.hidden = false; requestAnimationFrame(() => t.classList.add('visible'));
    sonar('acierto'); vibrar([12, 40, 12]);
    clearTimeout(tLogro);
    tLogro = setTimeout(() => { t.classList.remove('visible'); setTimeout(() => { t.hidden = true; colaLogros.shift(); mostrarLogro(); }, 300); }, 2600);
  }
  function ganarXP(n) {
    n = Math.max(0, Math.round(n));
    const antes = rangoDe(DB.xp || 0);
    DB.xp = (DB.xp || 0) + n; guardarDB();
    const despues = rangoDe(DB.xp);
    if (despues >= 4) logro('maestro');
    renderRango();
    return { n, subio: despues > antes ? T('r_' + RANGOS[despues][0]) : null };
  }
  const hoyStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const ayerStr = () => { const d = new Date(); d.setDate(d.getDate() - 1); return hoyStr(d); };
  function actividad() {
    const r = DB.racha, hoy = hoyStr();
    if (r.ultimo === hoy) return;
    r.dias = r.ultimo === ayerStr() ? (r.dias || 0) + 1 : 1;
    r.ultimo = hoy; r.mejor = Math.max(r.mejor || 0, r.dias); guardarDB();
    if (r.dias >= 3) logro('racha3');
    if (r.dias >= 7) logro('racha7');
    renderRango();
  }
  const rachaViva = () => (DB.racha.ultimo === hoyStr() || DB.racha.ultimo === ayerStr() ? DB.racha.dias || 0 : 0);
  function infoRango() {
    const xp = DB.xp || 0, i = rangoDe(xp), sig = RANGOS[i + 1];
    return { xp, i, sig, f: sig ? (xp - RANGOS[i][1]) / (sig[1] - RANGOS[i][1]) : 1 };
  }
  function renderRango() {
    const el = $('#rango'); if (!el) return;
    const { xp, i, f } = infoRango(), racha = rachaViva();
    el.innerHTML = `<span class="rg-emoji">${RANGOS[i][2]}</span><span class="rg-texto"><strong>${T('r_' + RANGOS[i][0])} <small>${xp} XP</small></strong><span class="barra-prog"><i style="width:${f * 100}%"></i></span></span>`
      + `${racha ? `<span class="rg-chip">${T('racha_n', { n: racha })}</span>` : ''}<span class="rg-chip">◆ ${Object.keys(DB.logros).length}</span>`;
  }
  function abrirLogros() {
    const { xp, i, sig, f } = infoRango(), n = Object.keys(DB.logros).length;
    abrirDialogo(`<button type="button" class="cerrar-dlg" data-accion="cerrar" aria-label="${T('cerrar')}">✕</button>
      <h2 class="titulo-dlg">${T('logros')}</h2>
      <div class="rango-grande"><span class="rg-emoji">${RANGOS[i][2]}</span><div><strong>${T('r_' + RANGOS[i][0])}</strong>
        <small>${xp} XP · ${sig ? T('rango_sig', { n: sig[1] - xp, r: T('r_' + sig[0]) }) : T('rango_max')}</small><span class="barra-prog"><i style="width:${f * 100}%"></i></span></div></div>
      <div class="rangos">${RANGOS.map(([id, , e], k) => `<span class="${k <= i ? 'on' : ''}">${e}<small>${T('r_' + id)}</small></span>`).join('')}</div>
      <p class="racha-grande"><b>${rachaViva() === 1 ? T('racha_dia1') : T('racha_dias', { n: rachaViva() })}</b> · ${T('racha_mejor', { n: DB.racha.mejor || 0 })}</p>
      <h3>${T('logros_n', { a: n, b: LOGROS.length })}</h3>
      <div class="logros">${LOGROS.map(([id, e]) => { const [nom, desc] = TA('l_' + id); return `<div class="logro${DB.logros[id] ? ' on' : ''}"><span>${e}</span><strong>${esc(nom)}</strong><small>${esc(desc)}</small></div>`; }).join('')}</div>`, 'dlg-logros');
  }
  const hashTxt = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const nivelAlumno = () => Math.max(1, ...LECS.filter((l) => progresoDe(l.id)).map((l) => l.nivel));
  function retoDelDia() {
    const h = hashTxt('suco-' + hoyStr());
    const J = window.JuegosDibujar;
    if (J && h % 4 === 0) { const js = J.LISTA.filter((j) => j !== 'caleido'); return { tipo: 'juego', id: js[(h >>> 3) % js.length] }; }
    const n = nivelAlumno();
    const cand = LECS.filter((l) => l.tipo !== 'lamina' && l.nivel >= n - 1 && l.nivel <= n + 1);
    const l = cand[(h >>> 4) % cand.length];
    const v = (h >>> 9) % 4;
    return v === 3 ? { tipo: 'leccion', id: l.id, modo: 'libre' } : { tipo: 'leccion', id: l.id, modo: 'calcar', ayuda: AYUDAS[v] };
  }
  // Si lo terminado es el reto de hoy, se apunta (una vez al día) y da 30 XP.
  function cumplirReto(tipo, id, modo, ayuda) {
    const r = retoDelDia(), hoy = hoyStr();
    if (DB.retos[hoy] || r.tipo !== tipo || r.id !== id) return 0;
    if (tipo === 'leccion' && (r.modo !== modo || (modo === 'calcar' && MEDALLA[ayuda] < MEDALLA[r.ayuda]))) return 0;
    DB.retos[hoy] = 1;
    Object.keys(DB.retos).sort().slice(0, -30).forEach((k) => delete DB.retos[k]);
    guardarDB(); logro('reto_dia');
    return 30;
  }
  function htmlRetoDia() {
    const r = retoDelDia(), hecho = DB.retos[hoyStr()];
    let txt, btn;
    if (r.tipo === 'juego') { txt = T('reto_juego', { t: T('j_' + r.id) }); btn = `data-juego="${r.id}"`; } else {
      const l = porId(r.id);
      txt = T('reto_leccion_' + (r.modo === 'calcar' ? 'calcar_' + r.ayuda : r.modo), { t: TL(l.titulo) });
      btn = `data-abrir="${l.id}" data-modo-reto="${r.modo}" data-ayuda-reto="${r.ayuda || ''}"`;
    }
    return `<div class="reto-dia${hecho ? ' hecho' : ''}"><span class="rd-emoji">${hecho ? '✓' : '◇'}</span>
      <span class="rd-texto"><small>${T('reto_dia')}${hecho ? '' : ' · ' + T('reto_dia_bonus')}</small><strong>${esc(hecho ? T('reto_dia_hecho') : txt)}</strong></span>
      ${hecho ? '' : `<button type="button" class="btn primario" ${btn}>${T('ir')}</button>`}</div>`;
  }
  // ---------- Rincón de calma: dibujar también sirve para descansar la mente ----------
  function htmlCalma() {
    const c = DB.calma || {};
    return `<div class="calma-caja${AJ.calma ? ' activa' : ''}"><div class="calma-txt"><h2 class="titulo-seccion">${T('calma_titulo')}</h2><p>${T('calma_txt')}</p></div>
      <div class="calma-botones">
        <button type="button" class="btn secundario" data-accion="respirar">${T('respirar_btn')}</button>
        <button type="button" class="btn ${AJ.calma ? 'primario' : 'secundario'}" data-accion="modo-calma" aria-pressed="${!!AJ.calma}">${T(AJ.calma ? 'calma_on' : 'calma_off')}</button>
        <button type="button" class="btn secundario" data-accion="dibujo-tranquilo">${T('dibujo_tranquilo')}</button>
      </div>
      ${c.respiraciones || c.lecciones ? `<small class="calma-cuenta">${T('calma_cuenta', { r: c.respiraciones || 0, l: c.lecciones || 0 })}</small>` : ''}</div>`;
  }
  function aplicarCalma() {
    document.body.classList.toggle('calma', !!AJ.calma);
    if (AJ.calma && !AJ.musica) { AJ.musica = true; AJ._musicaPorCalma = true; }
    if (!AJ.calma && AJ._musicaPorCalma) { AJ.musica = false; delete AJ._musicaPorCalma; }
    aplicarSonido();
  }
  // Respiración guiada: el círculo crece al inspirar y se encoge al soltar el aire (4 s + 4 s).
  let tResp = 0;
  function respirar(ciclos = 6, luego = null) {
    clearTimeout(tResp);
    let capa = $('#respira');
    if (!capa) { capa = document.createElement('div'); capa.id = 'respira'; capa.className = 'respira'; document.body.appendChild(capa); }
    capa.innerHTML = `<div class="resp-circulo"><span></span></div><p class="resp-fase" aria-live="polite"></p><p class="resp-cuenta"></p>
      <button type="button" class="btn texto" data-accion="respira-fin">${T(luego ? 'resp_saltar' : 'resp_terminar')}</button>`;
    capa.hidden = false; capa._luego = luego;
    let n = 0, dentro = false;
    const fase = () => {
      if (!dentro && n >= ciclos) return terminarRespirar(true);
      dentro = !dentro; if (dentro) n++;
      capa.classList.toggle('dentro', dentro);
      $('.resp-fase', capa).textContent = T(dentro ? 'resp_inspira' : 'resp_suelta');
      $('.resp-cuenta', capa).textContent = `${n} / ${ciclos}`;
      tResp = setTimeout(fase, 4000);
    };
    requestAnimationFrame(fase);
  }
  function terminarRespirar(completa) {
    clearTimeout(tResp);
    const capa = $('#respira'); if (!capa || capa.hidden) return;
    const luego = capa._luego; capa.hidden = true; capa.classList.remove('dentro');
    if (completa) {
      DB.calma = DB.calma || {}; DB.calma.respiraciones = (DB.calma.respiraciones || 0) + 1; guardarDB();
      if (DB.calma.respiraciones >= 5) logro('zen');
      if (!luego) { ganarXP(3); aviso(T('resp_bien'), 2600); renderInicio(); }
    }
    if (luego) luego();
  }

  function htmlJuegos() {
    const J = window.JuegosDibujar; if (!J) return '';
    return `<h2 class="titulo-seccion">${T('juegos')}</h2><div class="tira tira-juegos">${J.LISTA.map((id) => `
      <button type="button" class="tarjeta-juego" data-juego="${id}" style="--c:${J.COLOR[id]}"><span class="tj-emoji">${J.EMOJI[id]}</span>
      <strong>${T('j_' + id)}</strong><small>${T('j_' + id + '_desc')}</small>${DB.juegos[id]?.record != null ? `<em>${T('record', { n: DB.juegos[id].record })}</em>` : ''}</button>`).join('')}</div>`;
  }
  // Un juego terminado: récord, XP, racha, reto y logros.
  function terminarJuego(id, puntos) {
    const g = DB.juegos[id] = DB.juegos[id] || {};
    const nuevoRecord = puntos != null && (g.record == null || puntos > g.record);
    if (nuevoRecord) g.record = puntos;
    g.veces = (g.veces || 0) + 1; guardarDB();
    E.finesSinAnuncio = (E.finesSinAnuncio || 0) + 1;
    actividad();
    const extra = cumplirReto('juego', id);
    const r = ganarXP(5 + (puntos != null ? puntos / 10 : 5) + extra);
    const J = window.JuegosDibujar;
    if (J && J.LISTA.every((j) => DB.juegos[j]?.veces)) logro('jugador');
    const umbral = { pulso: 85, memoria: 70, simetria: 75 }[id];
    if (umbral && puntos >= umbral) logro(id);
    return { ...r, nuevoRecord, record: g.record, reto: extra };
  }

  // ---------- Inicio ----------
  function progresoDe(id) { return DB.progreso[id] || null; }
  function siguienteRecomendada() {
    const orden = LECS.slice().sort((a, b) => a.nivel - b.nivel);
    const filtro = E.nivel ? orden.filter((l) => l.nivel === E.nivel) : orden;
    return filtro.find((l) => !progresoDe(l.id)) || filtro[0];
  }
  function borradoresRecientes() {
    return Object.entries(BORR).map(([k, b]) => ({ k, ...b, l: porId(k.split('|')[0]), modo: k.split('|')[1] }))
      .filter((b) => b.l && b.trazos?.length).sort((a, b) => b.fecha - a.fecha);
  }
  function renderInicio() {
    const hechas = LECS.filter((l) => progresoDe(l.id)).length;
    const estrellas = LECS.reduce((a, l) => a + (progresoDe(l.id)?.estrellas || 0), 0);
    $('#resumen').textContent = T('resumen', { n: LECS.length, h: hechas, e: estrellas });
    renderRango();
    $('#reto-dia').innerHTML = htmlRetoDia();
    $('#juegos').innerHTML = htmlJuegos();
    $('#calma').innerHTML = htmlCalma();
    // Destacado: seguir un dibujo a medias o la siguiente lección recomendada.
    const borr = borradoresRecientes();
    const d = $('#destacado');
    const b0 = borr[0];
    const l = b0 ? b0.l : siguienteRecomendada();
    d.innerHTML = `<div class="destacado-img"><img alt="" data-mini="${l.id}"></div>
      <div class="destacado-texto">
        <span class="etiqueta">${b0 ? T('sigue_dibujando') : hechas >= LECS.length ? '' + T('todo_completado') : (hechas ? T('tu_siguiente') : T('empieza_aqui'))}</span>
        ${!b0 && hechas >= LECS.length ? `<p class="nota-panel todo-hecho">${T('todo_completado_txt')}</p>` : ''}
        <h2>${esc(TL(l.titulo))}</h2>
        <p>${esc(TL(l.desc))}</p>
        <p class="meta">${nivelChip(l.nivel)} <span>${CATS[l.cat].e} ${esc(TL(CATS[l.cat].n))}</span>
          ${b0 ? `<span>${T('paso_de', { a: (b0.paso || 0) + 1, b: numPasos(l) })} · ${esc(T('modo_' + b0.modo))}</span>` : `<span>${T('n_pasos', { n: numPasos(l) })}</span>`}</p>
        <button type="button" class="btn primario grande" data-abrir="${l.id}" ${b0 ? `data-modo="${b0.modo}" data-seguir="1"` : ''}>${b0 ? T('continuar') : T('empezar')} <svg class="ico" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg></button>
      </div>`;
    // Más dibujos a medias.
    const s = $('#seguir');
    const otros = borr.slice(1, 8);
    s.hidden = !otros.length;
    s.innerHTML = otros.length ? `<h2 class="titulo-seccion">${T('a_medias')}</h2><div class="tira">${otros.map((b) => `
      <button type="button" class="tarjeta-mini" data-abrir="${b.l.id}" data-modo="${b.modo}" data-seguir="1">
        <img alt="" data-mini="${b.l.id}"><span>${esc(TL(b.l.titulo))}</span><small>${T('paso_de', { a: (b.paso || 0) + 1, b: numPasos(b.l) })}</small></button>`).join('')}</div>` : '';
    // Niveles.
    $('#niveles').innerHTML = [{ n: 0, color: 'var(--verde)' }, ...NIVELES].map((nv) => {
      const ls = nv.n ? LECS.filter((x) => x.nivel === nv.n) : LECS;
      const h = ls.filter((x) => progresoDe(x.id)).length;
      return `<button type="button" role="tab" class="nivel${E.nivel === nv.n ? ' activo' : ''}" data-nivel="${nv.n}" aria-selected="${E.nivel === nv.n}" style="--c:${nv.color || 'var(--tinta)'}">
        <span class="nivel-num">${nv.n || '★'}</span><strong>${nv.n ? esc(TL(nv.nombre)) : T('todos')}</strong>
        ${CAP.edades ? `<small>${nv.n ? esc(TL(nv.edad)) : T('todas_edades')}</small>` : ''}
        <span class="barra-prog"><i style="width:${(h / ls.length) * 100}%"></i></span><small>${h}/${ls.length}</small></button>`;
    }).join('');
    // Categorías presentes en el nivel elegido.
    const enNivel = LECS.filter((x) => !E.nivel || x.nivel === E.nivel);
    const cats = Object.keys(CATS).filter((c) => enNivel.some((x) => x.cat === c));
    if (E.cat && !cats.includes(E.cat)) E.cat = '';
    const nm = $('#nivel-meta');
    nm.hidden = !E.nivel;
    if (E.nivel) nm.innerHTML = `<b style="color:${NIVELES[E.nivel - 1].color}">${esc(TL(NIVELES[E.nivel - 1].nombre))}</b> · ${esc(TL(NIVELES[E.nivel - 1].meta))}`;
    $('#categorias').innerHTML = [`<button type="button" class="chip${!E.cat ? ' activo' : ''}" data-cat="">${T('todas')}</button>`,
      ...cats.map((c) => `<button type="button" class="chip${E.cat === c ? ' activo' : ''}" data-cat="${c}">${CATS[c].e} ${esc(TL(CATS[c].n))}</button>`)].join('');
    // Rejilla de lecciones.
    const lista = enNivel.filter((x) => !E.cat || x.cat === E.cat);
    $('#rejilla').innerHTML = lista.map((x) => {
      const p = progresoDe(x.id);
      return `<button type="button" class="tarjeta" data-abrir="${x.id}">
        <span class="tarjeta-img"><img alt="" loading="lazy" data-mini="${x.id}">${p ? `<span class="hecha">✓</span>` : x.ilustrada ? `<span class="nueva">${T('nueva')}</span>` : ''}</span>
        <span class="tarjeta-texto"><strong>${esc(TL(x.titulo))}</strong>
        <small>${nivelChip(x.nivel)} ${T('n_pasos', { n: numPasos(x) })}</small>
        <span class="fila-logro">${p ? estrellasHTML(p.estrellas || 0) : `<span class="estrellas vacias">${estrellasHTML(0)}</span>`}${p ? medallaHTML(p.medalla) : ''}</span></span></button>`;
    }).join('');
    cargarMinis(document);
  }
  const nivelChip = (n) => { const nv = NIVELES[n - 1]; return `<span class="chip-nivel" style="--c:${nv.color}">${T('nivel_n', { n })}</span>`; };
  let observador = null;
  function cargarMinis(raiz) {
    const imgs = $$('img[data-mini]', raiz).filter((im) => !im.src);
    const cargar = (im) => miniatura(porId(im.dataset.mini)).then((u) => { im.src = u; });
    if (!('IntersectionObserver' in window)) { imgs.forEach(cargar); return; }
    observador = observador || new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { observador.unobserve(e.target); cargar(e.target); } }), { rootMargin: '300px' });
    imgs.forEach((im) => observador.observe(im));
  }

  // ---------- Diálogo genérico ----------
  const dlg = () => $('#dlg');
  function abrirDialogo(html, clase = '') {
    const d = dlg();
    d.className = 'dialogo ' + clase;
    $('#dlg-cuerpo').innerHTML = html;
    aplicarI18n(d);
    if (!d.open) d.showModal();
    cargarMinis(d);
    return d;
  }
  const cerrarDialogo = () => { const d = dlg(); if (d.open) d.close(); };
  // Confirmación con el diálogo propio (sin confirm(): los navegadores en «sandbox» lo bloquean).
  let resolverConfirmar = null;
  function confirmar(msg) {
    resolverConfirmar?.(false);
    return new Promise((ok) => {
      resolverConfirmar = (v) => { resolverConfirmar = null; ok(v); };
      abrirDialogo(`<div class="fin confirmar"><h2>${esc(msg)}</h2>
        <div class="botones"><button type="button" class="btn texto" data-confirmar="0">${T('cancelar')}</button>
        <button type="button" class="btn primario peligro" data-confirmar="1">${T('borrar')}</button></div></div>`, 'dlg-fin');
      dlg().addEventListener('close', () => resolverConfirmar?.(false), { once: true });
    });
  }

  // ---------- Presentación de una lección ----------
  async function abrirIntro(id, modoPedido, ayudaPedida) {
    const l = porId(id); if (!l) return;
    sonar('abrir');
    const modo = modoPedido || DB.vistos[id]?.modo || AJ.modo;
    const ayuda = ayudaPedida || AJ.ayuda || 'mucha';
    const p = progresoDe(id);
    const iconos = {
      calcar: '<svg class="ico" viewBox="0 0 24 24"><path d="M17 3a2.8 2.8 0 014 4L7.5 20.5 2 22l1.5-5.5z"/><path d="M3 12h4M9 8h3" stroke-dasharray="2 2"/></svg>',
      libre: '<svg class="ico" viewBox="0 0 24 24"><rect x="2" y="4" width="8" height="14" rx="2"/><rect x="14" y="4" width="8" height="14" rx="2"/><path d="M10 11h4"/></svg>',
      papel: '<svg class="ico" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M8 15l3-3 2 2 3-3"/></svg>',
    };
    const opcion = (m) => {
      const b = BORR[id + '|' + m];
      return `<label class="opcion-modo"><input type="radio" name="modo" value="${m}" ${m === modo ? 'checked' : ''}>
        <span class="om-ico">${iconos[m]}</span><span class="om-texto"><strong>${T('modo_' + m)}</strong><small>${T('modo_' + m + '_desc')}</small>
        ${b?.trazos?.length ? `<em>${T('a_medias_paso', { n: (b.paso || 0) + 1 })}</em>` : ''}${p?.modos?.[m] ? '<em class="ok">✓</em>' : ''}</span></label>`;
    };
    abrirDialogo(`<button type="button" class="cerrar-dlg" data-accion="cerrar" aria-label="${T('cerrar')}">✕</button>
      <div class="intro">
        <div class="intro-img"><img alt="" data-mini="${id}"></div>
        <div class="intro-texto">
          <p class="meta">${nivelChip(l.nivel)} <span>${CATS[l.cat].e} ${esc(TL(CATS[l.cat].n))}</span> <span>${T('n_pasos', { n: numPasos(l) })}</span></p>
          <h2>${esc(TL(l.titulo))}</h2>
          <p>${esc(TL(l.desc))}</p>
          ${l.libro ? `<p class="libro">${T('del_libro', { t: esc(l.libro) })}</p>` : ''}
          ${p ? `<p class="logro">${estrellasHTML(p.estrellas || 0)} ${medallaHTML(p.medalla)} ${T('ya_hecha')}</p>` : ''}
        </div>
      </div>
      ${l.concepto ? `<p class="concepto"><b>${T('aprenderas')}</b> ${esc(TL(l.concepto))}</p>` : ''}
      <div class="modos-intro" data-id="${id}">
        <h3>${T('como_practicar')}</h3>
        ${['calcar', 'libre', 'papel'].map(opcion).join('')}
        <p class="nota-papel" ${modo === 'papel' ? '' : 'hidden'}>${T('materiales')}</p>
        ${l.tipo !== 'lamina' ? `<div class="ayuda-calcar" ${modo === 'calcar' ? '' : 'hidden'}><h3>${T('ayuda_calcar')}</h3><div class="opciones-ayuda">${AYUDAS.map((a) => `
          <label class="opcion-ayuda"><input type="radio" name="ayuda" value="${a}" ${a === ayuda ? 'checked' : ''}><span class="oa-medalla">${['◔', '◑', '●'][MEDALLA[a] - 1]}</span>
          <strong>${T('ayuda_' + a)}</strong><small>${T('ayuda_' + a + '_desc')}</small></label>`).join('')}</div></div>` : ''}
        ${tieneLigera(l) ? `<div class="detalle-dibujo" ${modo === 'papel' ? 'hidden' : ''}><h3>${T('detalle_titulo')}</h3><div class="opciones-ayuda dos">${['esencial', 'completo'].map((d) => `
          <label class="opcion-ayuda"><input type="radio" name="detalle" value="${d}" ${d === detallePreferido() ? 'checked' : ''}>
          <strong>${T('detalle_' + d)}</strong><small>${T('detalle_' + d + '_desc', { n: LIG.trazosDe(d === 'esencial' ? LIG.aligerar(l) : l) })}</small></label>`).join('')}</div></div>` : ''}
        <div class="botones">
          <button type="button" class="btn primario grande" data-accion="intro-empezar">${T('empezar')}</button>
          <button type="button" class="btn texto" data-accion="intro-nuevo" ${Object.keys(BORR).some((k) => k.startsWith(id + '|')) ? '' : 'hidden'}>${T('empezar_de_nuevo')}</button>
        </div>
      </div>`, 'dlg-intro');
  }

  // ---------- Lección ----------
  async function empezarLeccion(id, modo, nuevo = false, ayuda = null, detalle = null) {
    let l = porId(id); if (!l) return;
    if (l.tipo === 'lamina') {
      aviso(T('cargando'), 1200);
      try { await prepararLamina(l); l._img = await cargarImagen(l.img); } catch { aviso(T('error_lamina')); return; }
    }
    cerrarDialogo();
    // En papel se enseña siempre el dibujo completo. Un dibujo a medias sigue con el detalle con que se empezó.
    if (modo !== 'papel' && tieneLigera(l) && (detalle || (!nuevo && BORR[id + '|' + modo]?.detalle) || detallePreferido()) === 'esencial') l = LIG.aligerar(l);
    E.leccion = l; E.modo = modo; E.herramienta = 'lapiz';
    if (ayuda && l.tipo !== 'lamina') AJ.ayuda = ayuda;
    E.ayuda = l.tipo === 'lamina' ? 'mucha' : ayuda || AJ.ayuda || 'mucha';
    const clave = id + '|' + modo;
    if (nuevo) delete BORR[clave];
    const b = BORR[clave];
    E.paso = b ? clamp(b.paso || 0, 0, l.pasos.length - 1) : 0;
    E.trazos = b ? descomprimir(b.trazos) : [];
    E.notas = b?.notas || {};
    DB.vistos[id] = { modo, fecha: Date.now() }; AJ.modo = modo; guardarDB();
    if (b) aviso(T('seguimos'));
    mostrarVista('leccion');
    E.inicioCalma = AJ.calma ? Date.now() : 0;
    if (AJ.calma && modo !== 'papel' && !b) setTimeout(() => respirar(3, () => { if (E.leccion === l) animarPaso(); }), 300);
    $('#lec-titulo').textContent = TL(l.titulo);
    $('#lec-modos').innerHTML = ['calcar', 'libre', 'papel'].map((m) => `<button type="button" role="radio" aria-checked="${m === modo}" data-modo-lec="${m}">${T('modo_' + m + '_corto')}</button>`).join('');
    document.body.dataset.modo = modo;
    document.body.dataset.forma = (l.alto || 1000) > (l.ancho || 1000) * 1.1 ? 'alta' : 'cuadrada';
    $('#marco-modelo').hidden = modo !== 'libre';
    $('#c-usuario').style.pointerEvents = modo === 'papel' ? 'none' : '';
    marcarHerramienta();
    requestAnimationFrame(() => { ajustarLienzos(); irPaso(E.paso, true); });
  }
  // Los trazos se guardan con números redondeados para ocupar poco.
  const comprimir = (tr) => tr.map((t) => ({ p: t.p, g: t.g, c: t.c, pts: t.pts.map(([x, y]) => [Math.round(x), Math.round(y)]) }));
  const descomprimir = (tr) => (tr || []).map((t) => ({ p: t.p, g: t.g || 8, c: t.c || COL.tinta, pts: t.pts }));
  let tBorr = 0;
  function guardarBorrador(ya = false) {
    if (!E.leccion || E.modo === 'papel') return;
    clearTimeout(tBorr);
    // Se captura el estado ahora: al salir de la lección E.leccion deja de existir.
    const clave = E.leccion.id + '|' + E.modo, paso = E.paso, trazos = E.trazos, notas = E.notas, detalle = E.leccion.ligera ? 'esencial' : 'completo';
    const escribir = () => {
      if (!trazos.length) delete BORR[clave];
      else BORR[clave] = { paso, trazos: comprimir(trazos), notas, detalle, fecha: Date.now() };
      // Solo los 8 más recientes.
      const ks = Object.keys(BORR).sort((a, b) => BORR[b].fecha - BORR[a].fecha);
      ks.slice(8).forEach((k) => delete BORR[k]);
      guardarBorr();
    };
    if (ya) escribir(); else tBorr = setTimeout(escribir, 250);
  }

  // Tamaño de los lienzos: encajan el modelo (W×H) en el hueco disponible.
  const L_ = { s: 1, w: 0, h: 0, sm: 1 };
  function encajar(marco, canvases, W, H) {
    const r = marco.getBoundingClientRect();
    const pad = 8;
    const s = Math.max(0.05, Math.min((r.width - pad * 2) / W, (r.height - pad * 2) / H));
    const w = Math.floor(W * s), h = Math.floor(H * s), k = dpr();
    for (const c of canvases) {
      c.style.width = w + 'px'; c.style.height = h + 'px';
      c.width = Math.round(w * k); c.height = Math.round(h * k);
    }
    return { s, w, h };
  }
  function ajustarLienzos() {
    if (!E.leccion || E.vista !== 'leccion') return;
    const W = E.leccion.ancho || 1000, H = E.leccion.alto || 1000;
    if (E.modo === 'libre') {
      const r = encajar($('#marco-modelo'), [$('#c-modelo')], W, H); L_.sm = r.s;
    }
    const r = encajar($('#marco-lienzo'), [$('#c-guia'), $('#c-usuario')], W, H);
    L_.s = r.s; L_.w = r.w; L_.h = r.h;
    pintarTodo();
  }
  const ctxDe = (c, s) => { const ctx = c.getContext('2d'); const k = dpr(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.setTransform(s * k, 0, 0, s * k, 0, 0); return ctx; };

  function pintarTodo(progreso = 1) {
    const l = E.leccion; if (!l) return;
    const guia = ctxDe($('#c-guia'), L_.s);
    const hasta = E.paso;
    if (E.modo === 'calcar') pintarModelo(guia, l, { hasta, actual: E.paso, progreso, estilo: 'calcar', s: L_.s, fundidoGuias: E.fundido, ayuda: E.ayuda, alfaActual: E.alfaGuia });
    else if (E.modo === 'papel') pintarModelo(guia, l, { hasta, actual: E.paso, progreso, estilo: 'limpio', s: L_.s, fundidoGuias: E.fundido });
    else {
      if (l.tipo === 'lamina') pintarLamina(guia, l, { hasta, actual: E.paso, estilo: 'rejilla', s: L_.s, borrado: borradoActivo() >= 0, fundidoGuias: E.fundido });
      const m = ctxDe($('#c-modelo'), L_.sm);
      pintarModelo(m, l, { hasta, actual: E.paso, progreso, estilo: 'limpio', s: L_.sm, fundidoGuias: E.fundido });
    }
    if (E.pista) dibujarPista(guia);
    pintarUsuario();
  }
  function pintarUsuario() {
    const l = E.leccion;
    const ctx = ctxDe($('#c-usuario'), L_.s);
    const bIdx = borradoActivo();
    const grupos = { tinta: [], guia: [], sombra: [] };
    for (const t of E.trazos) {
      const tipo = l.pasos[t.p]?.tipo || 'tinta';
      if (tipo === 'guia' && bIdx >= 0 && t.p < bIdx) { if (E.fundido > 0) grupos.guia.push(t); continue; }
      (grupos[tipo] || grupos.tinta).push(t);
    }
    pintarMios(ctx, grupos.guia, 0.55, (bIdx >= 0 ? E.fundido : 1) * 0.5);
    pintarMios(ctx, grupos.sombra, 0.42, 0.85);
    pintarMios(ctx, grupos.tinta, 1);
  }

  function irPaso(k, inicial = false) {
    const l = E.leccion;
    E.paso = clamp(k, 0, l.pasos.length - 1);
    const p = pasoActual();
    const tipoAntes = E.tipoPaso;
    E.tipoPaso = p.borrar ? 'borrar' : p.tipo;
    E.fundido = 1; E.alfaGuia = 1;
    clearTimeout(tAvance); clearTimeout(tOcultar); quitarPista();
    $('#lec-paso').textContent = T('paso_de', { a: E.paso + 1, b: l.pasos.length })
      + (E.modo === 'calcar' && l.tipo !== 'lamina' ? ` · ${['◔', '◑', '●'][MEDALLA[E.ayuda] - 1]}` : '');
    $('#instruccion').innerHTML = `<b>${E.paso + 1}</b> ${esc(TL(p.t))}`;
    $('#lec-puntos').innerHTML = l.pasos.map((_, i) => `<i class="${i < E.paso ? 'hecho' : i === E.paso ? 'actual' : ''}${E.notas[i] ? ' n' + E.notas[i] : ''}"></i>`).join('');
    $('#btn-anterior').disabled = E.paso === 0;
    const ultimo = E.paso === l.pasos.length - 1;
    $('#txt-siguiente').textContent = ultimo ? T('terminar') : T('siguiente');
    $('#btn-siguiente').classList.remove('listo');
    ponerAnillo(E.notas[E.paso] ? 1 : 0);
    ocultarNota();
    if (!inicial) sonar('tap');
    guardarBorrador();
    // Lápiz Suco habla al empezar, al cambiar de tipo de paso o para enseñar el selector de color.
    if (l.ligera && !DB.vistoLigera && E.paso === 0) { DB.vistoLigera = 1; guardarDB(); consejo(T('detalle_aviso')); }
    else if (E.paso === 1 && !DB.vistoColor && E.modo !== 'papel') consejo(T('consejo_color'));
    else if (E.paso === 0 || inicial || tipoAntes !== E.tipoPaso) consejo(consejoDelPaso());
    else ocultarConsejo();
    ultimoConsejo = consejoDelPaso();
    if (p.borrar) { animarBorrado(); return; }
    animarPaso();
  }
  // ---------- Lápiz Suco (mascota con consejos) ----------
  let tConsejo = 0, ultimoConsejo = '';
  function consejo(txt, ms = 5200) {
    if (!AJ.mascota || !txt) return;
    const b = $('#bocadillo'); b.textContent = txt; b.hidden = false;
    requestAnimationFrame(() => b.classList.add('visible'));
    $('#mascota').classList.add('habla');
    clearTimeout(tConsejo);
    tConsejo = setTimeout(ocultarConsejo, ms);
  }
  function ocultarConsejo() {
    const b = $('#bocadillo'); if (!b) return;
    b.classList.remove('visible'); $('#mascota').classList.remove('habla');
    setTimeout(() => { if (!b.classList.contains('visible')) b.hidden = true; }, 260);
  }
  function consejoDelPaso() {
    const l = E.leccion, p = pasoActual();
    if (E.paso === 0 && l.concepto) return '' + T('aprenderas') + ' ' + TL(l.concepto);
    const tipo = p.borrar ? 'borrar' : p.celda ? 'celda' : p.tipo === 'tinta' && E.modo !== 'calcar' ? E.modo : p.tipo;
    const lista = TA('t_' + tipo);
    return lista[(E.paso * 7 + hashTxt(l.id)) % lista.length];
  }
  // Sin ayuda: el paso se enseña animado y después se esconde.
  let tOcultar = 0;
  function ocultarGuiaLuego() {
    clearTimeout(tOcultar);
    if (E.modo !== 'calcar' || E.ayuda !== 'sin') return;
    tOcultar = setTimeout(() => {
      const t0 = performance.now();
      const paso = () => { const f = clamp((performance.now() - t0) / 700, 0, 1); E.alfaGuia = 1 - f; pintarTodo(1); if (f < 1) E.anim = requestAnimationFrame(paso); };
      cancelAnimationFrame(E.anim); E.anim = requestAnimationFrame(paso);
    }, 900);
  }
  // Pista: señala la parte del paso que aún falta por calcar.
  let tPista = 0, rafPista = 0;
  function programarPista(faltan) { clearTimeout(tPista); tPista = setTimeout(() => mostrarPista(faltan), 1800); }
  function mostrarPista(faltan) {
    if (E.vista !== 'leccion' || puntero.activo !== null || !faltan.length) return;
    const sel = [];
    for (const q of faltan) if (sel.every((r) => TR.dist(q, r) > 90)) { sel.push(q); if (sel.length >= 6) break; }
    E.pista = { pts: sel, t0: performance.now() };
    mostrarNota(T('pista_falta'), 'pista');
    cancelAnimationFrame(rafPista);
    const paso = () => {
      if (!E.pista) return;
      if (performance.now() - E.pista.t0 < 2600) { pintarTodo(1); rafPista = requestAnimationFrame(paso); } else { E.pista = null; pintarTodo(1); }
    };
    rafPista = requestAnimationFrame(paso);
  }
  function quitarPista() { clearTimeout(tPista); if (E.pista) { E.pista = null; cancelAnimationFrame(rafPista); pintarTodo(1); } }
  function dibujarPista(ctx) {
    const t = (performance.now() - E.pista.t0) / 1000, s = L_.s || 1;
    const a = t > 2.1 ? clamp((2.6 - t) / 0.5, 0, 1) : 1;
    ctx.save();
    for (const [x, y] of E.pista.pts) {
      const r = (16 + 9 * Math.sin(t * 6)) / s;
      ctx.globalAlpha = 0.22 * a; ctx.fillStyle = COL.acento; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95 * a; ctx.strokeStyle = COL.acento; ctx.lineWidth = 3 / s; ctx.stroke();
    }
    ctx.restore();
  }
  function animarPaso() {
    cancelAnimationFrame(E.anim);
    const l = E.leccion, p = pasoActual();
    const largo = p.d.reduce((a, t) => a + TR.longitud(t), 0);
    if (!largo || l.tipo === 'lamina') { pintarTodo(1); ocultarGuiaLuego(); return; }
    const dur = clamp(largo / 1100, 0.8, 3.2) * 1000 * (AJ.calma ? 1.6 : 1);
    const t0 = performance.now();
    const paso = () => {
      const f = clamp((performance.now() - t0) / dur, 0, 1);
      pintarTodo(1 - (1 - f) ** 2);
      if (f < 1) E.anim = requestAnimationFrame(paso);
      else ocultarGuiaLuego();
    };
    E.anim = requestAnimationFrame(paso);
  }
  function animarBorrado() {
    cancelAnimationFrame(E.anim);
    sonar('difuminar');
    const t0 = performance.now(), dur = 900;
    const paso = () => {
      const f = clamp((performance.now() - t0) / dur, 0, 1);
      E.fundido = 1 - f;
      pintarTodo(1);
      if (f < 1) E.anim = requestAnimationFrame(paso);
      else mostrarNota('' + T('ayudas_borradas'), 'ok');
    };
    E.anim = requestAnimationFrame(paso);
    $('#btn-siguiente').classList.add('listo');
  }

  // ---------- Nota del calco ----------
  function ponerAnillo(f) { $('#anillo').style.setProperty('--p', String(clamp(f, 0, 1))); }
  let tNota = 0;
  function mostrarNota(html, tipo = '') {
    const n = $('#nota');
    n.innerHTML = html; n.className = 'nota ' + tipo; n.hidden = false;
    clearTimeout(tNota);
    tNota = setTimeout(ocultarNota, 2600);
  }
  function ocultarNota() { $('#nota').hidden = true; }

  // Rejilla espacial para buscar puntos cercanos rápido.
  function rejillaDe(pts, celda) {
    const m = new Map();
    for (const p of pts) { const k = Math.floor(p[0] / celda) + ',' + Math.floor(p[1] / celda); if (!m.has(k)) m.set(k, []); m.get(k).push(p); }
    return { m, celda };
  }
  function hayCerca(rej, x, y, r) {
    const c = rej.celda, ix = Math.floor(x / c), iy = Math.floor(y / c), n = Math.ceil(r / c), r2 = r * r;
    for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) {
      const l = rej.m.get((ix + a) + ',' + (iy + b)); if (!l) continue;
      for (const p of l) { const dx = p[0] - x, dy = p[1] - y; if (dx * dx + dy * dy <= r2) return true; }
    }
    return false;
  }
  const remuestrear = (trazos, cada = 6) => {
    const out = [];
    for (const t of trazos) {
      out.push(t[0]);
      let acc = 0;
      for (let i = 1; i < t.length; i++) { acc += TR.dist(t[i - 1], t[i]); if (acc >= cada) { out.push(t[i]); acc = 0; } }
      out.push(t[t.length - 1]);
    }
    return out;
  };
  function objetivoDelPaso(l, p) {
    if (p.celda) {
      const [x, y, w, h] = p.celda;
      return l.puntosLinea ? l.puntosLinea.filter(([a, b]) => a >= x && a < x + w && b >= y && b < y + h) : null;
    }
    return remuestrear(p.d, 6);
  }
  // Líneas sobre las que está bien dibujar: las del paso y, en la versión esencial, también su detalle fino.
  const conDetalle = (obj, p) => (p.det ? obj.concat(remuestrear(p.det, 6)) : obj);
  function evaluarPaso() {
    const l = E.leccion, p = pasoActual();
    if (E.modo !== 'calcar' || p.borrar) return;
    const objetivo = objetivoDelPaso(l, p);
    const mios = remuestrear(E.trazos.filter((t) => t.p === E.paso).map((t) => t.pts), 5);
    if (!objetivo || !objetivo.length) { if (mios.length > 20) { $('#btn-siguiente').classList.add('listo'); ponerAnillo(1); } return; }
    const tol = tolerancia(l) * (p.tipo === 'sombra' ? 1.7 : 1) * (p.celda ? 1.2 : 1) * { mucha: 1, poca: 1.12, sin: 1.25 }[E.ayuda];
    const rm = rejillaDe(mios, tol);
    const cub = objetivo.filter(([x, y]) => hayCerca(rm, x, y, tol)).length / objetivo.length;
    const ro = rejillaDe(conDetalle(objetivo, p), tol);
    const prec = mios.length ? mios.filter(([x, y]) => hayCerca(ro, x, y, tol * 1.6)).length / mios.length : 0;
    const umbral = p.celda ? 0.5 : p.tipo === 'sombra' ? 0.55 : 0.82;
    ponerAnillo(cub / umbral);
    if (cub >= umbral && prec >= 0.5) {
      const punt = (cub / umbral) * 0.65 + prec * 0.35;
      const n = punt >= 0.97 ? 3 : punt >= 0.85 ? 2 : 1;
      const antes = E.notas[E.paso] || 0;
      E.notas[E.paso] = Math.max(antes, n);
      $('#btn-siguiente').classList.add('listo');
      if (!antes) {
        const frases = { 3: 'genial', 2: 'muy_bien', 1: 'bien' };
        mostrarNota(`${T(frases[n])} ${estrellasHTML(n)}`, 'ok');
        sonar('acierto'); vibrar([10, 30, 18]);
        irPuntos();
        if (E.practica && E.paso === E.practica.k) setTimeout(mostrarPractica, 900);
        else if (AJ.avanceAuto && !AJ.calma && E.paso < l.pasos.length - 1) programarAvance();
      }
    } else if (prec < 0.4 && mios.length > 30) {
      mostrarNota(T('pista_linea'), 'pista');
    } else if (cub >= 0.3 && E.ayuda !== 'sin') {
      programarPista(objetivo.filter(([x, y]) => !hayCerca(rm, x, y, tol)));
    }
    guardarBorrador();
  }
  function irPuntos() { $$('#lec-puntos i')[E.paso]?.classList.add('n' + E.notas[E.paso]); }
  let tAvance = 0;
  function programarAvance() {
    clearTimeout(tAvance);
    const paso = E.paso;
    tAvance = setTimeout(() => { if (E.vista === 'leccion' && E.paso === paso && !puntero.activo) irPaso(paso + 1); }, 1100);
  }

  // ---------- Entrada: lápiz y goma ----------
  const puntero = { activo: null, trazo: null, hayLapiz: false, ultimo: null };
  function aModelo(ev) {
    const r = $('#c-usuario').getBoundingClientRect();
    return [(ev.clientX - r.left) / L_.s, (ev.clientY - r.top) / L_.s];
  }
  function iniciarEntrada() {
    const c = $('#c-usuario');
    c.addEventListener('pointerdown', (ev) => {
      if (E.modo === 'papel' || pasoActual()?.borrar) return;
      if (ev.pointerType === 'pen') puntero.hayLapiz = true;
      if (ev.pointerType === 'touch' && puntero.hayLapiz) return; // la palma no pinta si se usa lápiz
      if (puntero.activo !== null) { // segundo dedo: se cancela el trazo
        if (puntero.trazo) { E.trazos.pop(); puntero.trazo = null; pintarUsuario(); }
        return;
      }
      ev.preventDefault();
      clearTimeout(tAvance); quitarPista(); cerrarPopLapiz();
      puntero.activo = ev.pointerId;
      try { c.setPointerCapture(ev.pointerId); } catch { /* sin captura */ }
      const p = aModelo(ev);
      if (E.herramienta === 'goma') { borrarEn(p); puntero.ultimo = p; return; }
      puntero.trazo = { p: E.paso, g: AJ.grosorN, c: AJ.color, pts: [p] };
      E.trazos.push(puntero.trazo);
      puntero.ultimo = p;
      pintarUsuario();
    });
    c.addEventListener('pointermove', (ev) => {
      if (ev.pointerId !== puntero.activo) return;
      ev.preventDefault();
      const evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
      for (const e of evs.length ? evs : [ev]) {
        const p = aModelo(e);
        if (TR.dist(p, puntero.ultimo) < 1.6) continue;
        if (E.herramienta === 'goma') borrarEn(p);
        else if (puntero.trazo) {
          // Suavizado ligero: media con el punto anterior.
          const a = puntero.trazo.pts[puntero.trazo.pts.length - 1];
          puntero.trazo.pts.push([a[0] * 0.35 + p[0] * 0.65, a[1] * 0.35 + p[1] * 0.65]);
        }
        puntero.ultimo = p;
      }
      pintarUsuario();
    });
    const fin = (ev) => {
      if (ev.pointerId !== puntero.activo) return;
      puntero.activo = null;
      if (puntero.trazo) {
        const t = puntero.trazo; puntero.trazo = null;
        const p = aModelo(ev); if (TR.dist(p, t.pts[t.pts.length - 1]) > 1) t.pts.push(p);
        pintarUsuario();
        evaluarPaso();
      } else { pintarUsuario(); evaluarPaso(); }
      guardarBorrador();
    };
    c.addEventListener('pointerup', fin);
    c.addEventListener('pointercancel', fin);
    c.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  // Goma: quita los puntos cercanos y parte los trazos.
  function borrarEn([x, y]) {
    const r = 26, r2 = r * r, nuevos = [];
    for (const t of E.trazos) {
      let actual = [];
      const partes = [];
      for (const p of t.pts) {
        if ((p[0] - x) ** 2 + (p[1] - y) ** 2 <= r2) { if (actual.length) partes.push(actual); actual = []; }
        else actual.push(p);
      }
      if (actual.length) partes.push(actual);
      if (partes.length === 1 && partes[0].length === t.pts.length) nuevos.push(t);
      else for (const pts of partes) if (pts.length > 1) nuevos.push({ p: t.p, g: t.g, c: t.c, pts });
    }
    E.trazos = nuevos;
  }
  function deshacer() {
    // Quita el último trazo del paso actual (o, si no hay, el último de todos).
    let i = -1;
    for (let k = E.trazos.length - 1; k >= 0; k--) if (E.trazos[k].p === E.paso) { i = k; break; }
    if (i < 0) i = E.trazos.length - 1;
    if (i < 0) return;
    E.trazos.splice(i, 1);
    sonar('deshacer');
    pintarUsuario(); guardarBorrador();
  }
  function marcarHerramienta() {
    $$('#herramientas [data-herr]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.herr === E.herramienta)));
    $('#c-usuario').classList.toggle('con-goma', E.herramienta === 'goma');
  }

  // ---------- Terminar la lección ----------
  function parecido() {
    const l = E.leccion;
    return parecidoEntre(remuestrear(l.pasos.filter((p) => p.tipo === 'tinta').flatMap((p) => p.d.concat(p.det || [])), 8),
      remuestrear(E.trazos.filter((t) => l.pasos[t.p]?.tipo !== 'guia').map((t) => t.pts), 6));
  }
  // Compara dos dibujos (listas de puntos) encajando los dos en la misma caja: 0–100.
  function parecidoEntre(modelo, mios) {
    if (modelo.length < 5 || mios.length < 5) return 0;
    const norm = (pts) => {
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1, h = Math.max(...ys) - y0 || 1, k = 1 / Math.max(w, h);
      return pts.map(([x, y]) => [(x - x0 - w / 2) * k, (y - y0 - h / 2) * k]);
    };
    const a = norm(modelo), b = norm(mios), tol = 0.06;
    const rb = rejillaDe(b, tol), ra = rejillaDe(a, tol);
    const cub = a.filter(([x, y]) => hayCerca(rb, x, y, tol)).length / a.length;
    const prec = b.filter(([x, y]) => hayCerca(ra, x, y, tol * 1.4)).length / b.length;
    return Math.round((cub * 0.6 + prec * 0.4) * 100);
  }
  function imagenDelDibujo(lado = 1000, conModelo = false) {
    const l = E.leccion, W = l.ancho || 1000, H = l.alto || 1000, k = lado / Math.max(W, H);
    const cv = document.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    if (conModelo) pintarModelo(ctx, l, { hasta: l.pasos.length - 1, estilo: 'final', s: k, fundidoGuias: 0 });
    else {
      if (E.modo === 'calcar') pintarDetalles(ctx, l);
      const tipo = (t) => l.pasos[t.p]?.tipo;
      pintarMios(ctx, E.trazos.filter((t) => tipo(t) === 'sombra'), 0.42, 0.85);
      pintarMios(ctx, E.trazos.filter((t) => tipo(t) !== 'guia' && tipo(t) !== 'sombra'), 1);
    }
    return cv;
  }
  // Entrenador: analiza el calco paso a paso (cuánto del modelo se cubrió, cuánto trazo cayó sobre la línea,
  // hacia dónde se desvió y si el pulso temblaba) para dar UN consejo concreto y una precisión global 0-100.
  function analizarCalco(l) {
    const tol = tolerancia(l) * { mucha: 1, poca: 1.12, sin: 1.25 }[E.ayuda];
    const giro = (pts) => { let g = 0, d = 0; for (let i = 2; i < pts.length; i++) { const a = Math.atan2(pts[i - 1][1] - pts[i - 2][1], pts[i - 1][0] - pts[i - 2][0]), b = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]); g += Math.abs(((b - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); d += TR.dist(pts[i - 1], pts[i]); } return d ? g / d : 0; };
    const pasos = [];
    l.pasos.forEach((p, i) => {
      if (p.borrar || p.celda) return;
      const obj = objetivoDelPaso(l, p); if (!obj || !obj.length) return;
      const trazosP = E.trazos.filter((t) => t.p === i).map((t) => t.pts);
      const mios = remuestrear(trazosP, 5);
      const t = p.tipo === 'sombra' ? tol * 1.7 : tol;
      const valido = conDetalle(obj, p), rm = rejillaDe(mios, t), ro = rejillaDe(valido, t);
      const falta = obj.filter(([x, y]) => !hayCerca(rm, x, y, t));
      const cub = 1 - falta.length / obj.length;
      const prec = mios.length ? mios.filter(([x, y]) => hayCerca(ro, x, y, t * 1.6)).length / mios.length : 0;
      // Desvío medio: del punto del alumno al punto del modelo más cercano (solo los que están cerca).
      // y la distancia media a la línea (de ahí sale la exactitud: 1 = encima, 0 = a una tolerancia o más).
      let dx = 0, dy = 0, n = 0, sd = 0, nd = 0;
      for (const q of mios.filter((_, k) => k % 2 === 0)) {
        let m = Infinity, mx = 0, my = 0;
        for (const o of valido) { const a = o[0] - q[0], b = o[1] - q[1], d = a * a + b * b; if (d < m) { m = d; mx = a; my = b; } }
        if (m < (2 * t) ** 2) { dx -= mx; dy -= my; n++; }
        sd += Math.min(Math.sqrt(m), t); nd++;
      }
      const desvio = n ? [dx / n, dy / n] : [0, 0];
      const exact = nd ? 1 - sd / nd / t : 0;
      const pulso = trazosP.length ? giro(remuestrear(trazosP, 6)) - giro(obj) : 0;
      const nota = cub * (0.4 + 0.35 * exact + 0.25 * prec);
      pasos.push({ i, cub, prec, exact, desvio, pulso, falta, nota, tipo: p.tipo || 'tinta', tol: t });
    });
    const precision = pasos.length ? Math.round(100 * pasos.reduce((a, x) => a + x.nota, 0) / pasos.length) : 0;
    // El paso a mejorar: el de peor nota entre los de tinta (las formas de ayuda pesan menos).
    const peso = (x) => x.nota + (x.tipo === 'guia' ? 0.15 : 0);
    const peor = pasos.slice().sort((a, b) => peso(a) - peso(b))[0];
    let consejo = null;
    if (peor && peor.nota < 0.86) {
      const nombre = esc(TL(l.pasos[peor.i].t).split(/[:.,(]/)[0].trim().slice(0, 46));
      const [ax, ay] = peor.desvio, md = Math.hypot(ax, ay);
      if (peor.cub < 0.92) consejo = { k: 'coach_falta', p: nombre };
      else if (md > peor.tol * 0.45) consejo = { k: 'coach_dir', p: nombre, d: T(Math.abs(ay) > Math.abs(ax) ? (ay < 0 ? 'dir_arriba' : 'dir_abajo') : (ax < 0 ? 'dir_izq' : 'dir_der')) };
      else if (peor.prec < 0.75 || peor.exact < 0.6) consejo = { k: 'coach_fuera', p: nombre };
      else if (peor.pulso > 0.05) consejo = { k: 'coach_pulso', p: nombre };
      else consejo = { k: 'coach_fuera', p: nombre };
      consejo.paso = peor.i;
    }
    return { precision, pasos, consejo };
  }
  // Mapa de mejora: el modelo en suave, el dibujo del alumno encima y, en rojo, lo que faltó.
  function pintarMapa(cv, l, an) {
    cancelAnimationFrame(rafRep);
    const W = l.ancho || 1000, k = cv.width / W, ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(k, 0, 0, k, 0, 0);
    pintarDetalles(ctx, l, Infinity, 4, 0.35);
    for (const p of l.pasos) if (!p.borrar && p.tipo !== 'guia' && p.d) pintarTrazos(ctx, p.d, '#9cc3ff', 7, null, 0.7);
    pintarMios(ctx, E.trazos.filter((t) => (l.pasos[t.p]?.tipo || 'tinta') !== 'guia'), 1, 0.9);
    ctx.fillStyle = '#e63946';
    for (const x of an.pasos) { if (x.tipo === 'guia') continue; ctx.beginPath(); x.falta.forEach(([a, b], j) => { if (j % 2 === 0) { ctx.moveTo(a + 7, b); ctx.arc(a, b, 7, 0, Math.PI * 2); } }); ctx.fill(); }
  }

  async function terminarLeccion(autoevaluacion) {
    const l = E.leccion;
    let n = 0, extra = '', pc = null;
    if (E.modo === 'calcar') {
      const evaluables = l.pasos.map((p, i) => i).filter((i) => !l.pasos[i].borrar);
      const suma = evaluables.reduce((a, i) => a + (E.notas[i] || (E.trazos.some((t) => t.p === i) ? 1 : 0)), 0);
      n = clamp(Math.round(suma / Math.max(1, evaluables.length)), 1, 3);
    } else if (E.modo === 'libre') {
      pc = l.tipo === 'lamina' ? null : parecido();
      n = pc === null ? 2 : pc >= 70 ? 3 : pc >= 50 ? 2 : 1;
      if (pc !== null) extra = `<p class="parecido">${T('parecido', { n: pc })}</p>`;
    } else {
      if (!autoevaluacion) {
        abrirDialogo(`<div class="fin"><h2>${T('que_tal_papel')}</h2><p>${T('que_tal_papel_txt')}</p>
          <div class="autoeval">${[1, 2, 3].map((k) => `<button type="button" class="btn secundario" data-autoeval="${k}">${'★'.repeat(k)}<small>${T('auto_' + k)}</small></button>`).join('')}</div></div>`, 'dlg-fin');
        return;
      }
      n = autoevaluacion;
    }
    const an = E.modo === 'calcar' && l.tipo !== 'lamina' ? analizarCalco(l) : null;
    let calmaMin = 0;
    if (AJ.calma && E.inicioCalma && !E.practicaFin) {
      calmaMin = Math.max(1, Math.round((Date.now() - E.inicioCalma) / 60000));
      DB.calma = DB.calma || {}; DB.calma.lecciones = (DB.calma.lecciones || 0) + 1; DB.calma.minutos = (DB.calma.minutos || 0) + calmaMin;
      E.inicioCalma = 0;
    }
    E.analisis = an;
    const prev = DB.progreso[l.id] || { estrellas: 0, modos: {} };
    const medalla = E.modo === 'calcar' && l.tipo !== 'lamina' ? MEDALLA[E.ayuda] : 0;
    // Reto del detalle: las lecciones densas hechas con todos sus trazos valen 5 XP más.
    const todoDetalle = E.modo !== 'papel' && !l.ligera && tieneLigera(l);
    const mejora = n > (prev.estrellas || 0) || medalla > (prev.medalla || 0) || !prev.modos?.[E.modo] || (todoDetalle && !prev.detalle);
    DB.progreso[l.id] = { estrellas: Math.max(prev.estrellas || 0, n), modos: { ...prev.modos, [E.modo]: true }, medalla: Math.max(prev.medalla || 0, medalla), detalle: prev.detalle || todoDetalle || undefined, fecha: Date.now(),
      precision: Math.max(prev.precision || 0, an ? an.precision : 0) || undefined, ultimaPrecision: an ? an.precision : prev.ultimaPrecision };
    guardarDB();
    // XP: base por estrellas + extra por modo o por menos ayuda; repetir sin mejorar da la mitad.
    const extraModo = (E.modo === 'calcar' ? (medalla - 1) * 5 : 5) + (todoDetalle ? 5 : 0);
    const bonoReto = cumplirReto('leccion', l.id, E.modo, E.ayuda);
    const trasPractica = E.practicaFin; E.practicaFin = false;
    const xp = trasPractica ? { n: 0 } : ganarXP((10 + 5 * n + Math.max(0, extraModo)) * (mejora ? 1 : 0.5) + bonoReto);
    actividad();
    logro('primer_trazo');
    if (n === 3) logro('tres_estrellas');
    if (medalla === 3) logro('sin_ayuda');
    if (E.modo === 'papel') logro('papel');
    if (pc !== null && pc >= 70) logro('copion');
    const pm = DB.progreso[l.id].modos;
    if (pm.calcar && pm.libre && pm.papel) logro('todos_modos');
    if (LECS.filter((x) => x.nivel === l.nivel).every((x) => progresoDe(x.id))) logro('nivel_completo');
    const hechas = LECS.filter((x) => progresoDe(x.id)).length;
    if (hechas >= 10) logro('coleccionista');
    if (hechas >= 25) logro('gran_coleccion');
    if (LECS.filter((x) => x.ilustrada && progresoDe(x.id)).length >= 5) logro('galeria');
    if (new Set(E.trazos.map((t) => t.c || COL.tinta)).size >= 5) logro('arcoiris');
    delete BORR[l.id + '|' + E.modo]; guardarBorr();
    let url = null;
    const tieneDibujo = E.modo !== 'papel' && E.trazos.length;
    if (tieneDibujo) {
      url = imagenDelDibujo(900).toDataURL('image/jpeg', 0.88);
      if (!trasPractica) await guardarObra({ leccion: l.id, tipo: 'dibujo', modo: E.modo, estrellas: n, img: url, trazos: comprimir(E.trazos), ...(E.modo === 'calcar' && l.ligera ? { ligera: true } : {}) });
    }
    sonar('fin'); vibrar([20, 40, 20, 40, 60]);
    confeti();
    const sig = siguienteDe(l);
    const ultima = hechas >= LECS.length && !prev.estrellas;
    if (!trasPractica) E.finesSinAnuncio = (E.finesSinAnuncio || 0) + 1;
    E.final = { n, url, xp: xp.n };
    abrirDialogo(`<div class="fin">
      <div class="fin-estrellas">${[1, 2, 3].map((k) => `<span class="${k <= n ? 'on' : ''}" style="--d:${k * 0.18}s">★</span>`).join('')}</div>
      <h2>${T(n === 3 ? 'fin_3' : n === 2 ? 'fin_2' : 'fin_1')}</h2>
      ${extra}
      ${an ? entrenadorHTML(an, prev) : ''}
      ${calmaMin ? `<p class="nota-panel calma-fin">${T('calma_fin', { n: calmaMin })}</p>` : ''}
      ${medalla ? `<p class="medalla-fin">${medallaHTML(medalla)} <b>${T('medalla_' + medalla)}</b><br><small>${medalla < 3 ? T('medalla_txt', { a: T('ayuda_' + E.ayuda).toLowerCase() }) : T('medalla_max')}</small></p>` : ''}
      ${ultima ? `<p class="nota-panel todo-hecho"><b>${T('todo_completado')}</b><br>${T('todo_completado_txt')}</p>` : ''}
      <p class="xp-fin">${xp.n ? `<span class="xp">${T('xp_ganada', { n: xp.n })}</span>` : ''}${bonoReto ? ` <span class="xp">◇ ${T('reto_dia')}</span>` : ''}${xp.subio ? ` <span class="xp rango-nuevo">${T('nuevo_rango', { r: xp.subio })}</span>` : ''}</p>
      ${tieneDibujo ? `<div class="repeticion"><canvas class="fin-img" id="c-repeticion" width="${Math.round((l.ancho || 1000) * 0.6)}" height="${Math.round((l.alto || 1000) * 0.6)}" aria-label="${T('ver_repeticion')}"></canvas>
        <button type="button" class="btn-mini" data-accion="repeticion" title="${T('ver_repeticion')}" aria-label="${T('ver_repeticion')}"><svg class="ico" viewBox="0 0 24 24"><path d="M1 4v6h6"/><path d="M3.5 15a9 9 0 102.1-9.4L1 10"/></svg></button>
        ${an && an.consejo ? `<button type="button" class="btn-mini izq" data-accion="mapa-mejora" title="${T('coach_mapa')}" aria-label="${T('coach_mapa')}"><svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/></svg></button>` : ''}</div>`
        : `<img class="fin-img" alt="" data-mini="${l.id}">`}
      ${tieneDibujo ? `<p class="nota-panel">${T('guardado_cuaderno')}</p>` : ''}
      ${l.ligera && !prev.detalle ? `<div class="reto-creativo reto-detalle"><p><b>${T('detalle_reto')}</b> ${T('detalle_reto_txt')}</p><button type="button" class="btn secundario" data-accion="con-detalle">${T('detalle_reto_btn')}</button></div>` : ''}
      ${l.reto ? `<div class="reto-creativo"><p><b>${T('reto_creativo')}:</b> ${esc(TL(l.reto))}</p><button type="button" class="btn secundario" data-accion="reto-creativo">${T('reto_creativo_btn')}</button></div>` : ''}
      ${CAP.anuncios && xp.n && !anunciosAgotados ? `<div class="doble-xp"><button type="button" class="btn secundario" data-accion="doble-xp">${T('doble_xp', { n: xp.n })}</button><small>${T('doble_xp_nota')}</small></div>` : ''}
      <div class="botones columna">
        <button type="button" class="btn primario grande" data-accion="colorear-fin">${T('colorear_dibujo')}</button>
        ${sig ? `<button type="button" class="btn secundario" data-abrir="${sig.id}">${T('siguiente_leccion')}: ${esc(TL(sig.titulo))}</button>` : ''}
        ${E.modo === 'libre' && l.tipo !== 'lamina' ? `<button type="button" class="btn secundario" data-accion="comparar">${T('comparar')}</button>` : ''}
        <div class="fila"><button type="button" class="btn texto" data-accion="repetir-leccion">${T('repetir')}</button>
        <button type="button" class="btn texto" data-accion="inicio">${T('ir_inicio')}</button></div>
      </div></div>`, 'dlg-fin');
    if (tieneDibujo) setTimeout(() => reproducir($('#c-repeticion'), E.trazos, l), 450);
  }
  // ---------- Anuncios (solo donde la plataforma los ofrece: YouTube Playables) ----------
  // Intersticial: solo en una transición natural (al salir de un dibujo o juego terminado hacia otra pantalla),
  // como mucho uno cada 2 dibujos o juegos terminados y nunca dos en menos de 3 minutos.
  let anunciosAgotados = false, ultimoAnuncio = -Infinity;
  async function pausaAnuncio() {
    if (!CAP.anuncios || (E.finesSinAnuncio || 0) < 2 || performance.now() - ultimoAnuncio < 180000) return;
    E.finesSinAnuncio = 0; ultimoAnuncio = performance.now();
    try { await PLAT.anuncioIntersticial(); } catch { /* sin anuncio: se sigue igual */ }
  }
  // Recompensado: siempre opcional, con un botón claro; si no hay anuncios, la recompensa se regala.
  async function dobleXP(boton) {
    const f = E.final;
    if (!f || !f.xp || f.doble) return;
    boton.disabled = true;
    let visto;
    try { visto = await PLAT.anuncioRecompensado('doble-xp-leccion'); } catch { visto = 'regalo'; anunciosAgotados = true; }
    if (!visto) { boton.disabled = false; aviso(T('anuncio_no_visto'), 2800); return; }
    f.doble = true;
    const r = ganarXP(f.xp);
    boton.parentElement.innerHTML = `<p class="xp-fin"><span class="xp">${T('xp_ganada', { n: r.n })}</span></p>`;
    confeti(); sonar('fin');
    aviso(T(visto === 'regalo' ? 'anuncio_regalo' : 'anuncio_gracias'), 2800);
  }
  function mostrarPractica() {
    if (!E.practica) return;
    const x = analizarCalco(E.leccion).pasos.find((q) => q.i === E.practica.k);
    const ahora = Math.round(100 * (x ? x.nota : 0)), antes = Math.round(100 * E.practica.antes), mejor = ahora > antes;
    if (mejor) { ganarXP(5); confeti(); sonar('fin'); E.practica.antes = ahora / 100; } else sonar('acierto');
    abrirDialogo(`<div class="fin"><h2>${T(mejor ? 'practica_mejor' : 'practica_igual')}</h2>
      <div class="antes-ahora"><span><small>${T('antes')}</small><b>${antes}%</b></span><span class="flecha">→</span><span class="${mejor ? 'sube' : ''}"><small>${T('ahora')}</small><b>${ahora}%</b></span></div>
      <p>${T(mejor ? 'practica_mejor_txt' : 'practica_igual_txt')}</p>
      ${mejor ? `<p class="xp-fin"><span class="xp">${T('xp_ganada', { n: 5 })}</span></p>` : ''}
      <div class="botones columna"><button type="button" class="btn primario" data-accion="practica-otra">${T('practica_otra')}</button>
      <button type="button" class="btn secundario" data-accion="practica-seguir">${T('practica_seguir')}</button></div></div>`, 'dlg-fin');
  }
  function entrenadorHTML(an, prev) {
    const antes = prev.ultimaPrecision, mejor = prev.precision || 0;
    const sube = antes != null && an.precision > antes ? an.precision - antes : 0;
    const record = mejor && an.precision > mejor;
    const c = an.consejo;
    return `<div class="entrenador">
      <div class="precision"><div class="barra-prog"><i style="width:${an.precision}%"></i></div><b>${T('coach_precision', { n: an.precision })}</b></div>
      ${record ? `<p class="record">${T('coach_record')}</p>` : sube ? `<p class="record">${T('coach_sube', { n: sube })}</p>` : antes != null ? `<p class="record suave">${T('coach_antes', { n: antes })}</p>` : ''}
      <p class="consejo">${c ? T(c.k, { p: c.p, d: c.d || '' }) : T(E.ayuda === 'sin' ? 'coach_perfecto_sin' : 'coach_perfecto')}</p>
      ${c ? `<button type="button" class="btn secundario" data-accion="practicar-paso" data-k="${c.paso}">${T('coach_practicar')}</button>` : ''}
    </div>`;
  }
  // Repetición: el dibujo del alumno se vuelve a trazar, como un vídeo rápido.
  let rafRep = 0;
  function reproducir(cv, trazos, l) {
    if (!cv) return;
    const W = l.ancho || 1000, k = cv.width / W, ctx = cv.getContext('2d');
    const total = trazos.reduce((a, t) => a + t.pts.length, 0) || 1;
    const dur = clamp(total * 5, 2200, 5200), t0 = performance.now();
    const tipo = (t) => l.pasos[t.p]?.tipo || 'tinta';
    cancelAnimationFrame(rafRep);
    const cuadro = () => {
      const f = clamp((performance.now() - t0) / dur, 0, 1);
      let resto = Math.round(total * (1 - (1 - f) ** 1.6));
      const parcial = [];
      for (const t of trazos) { if (resto <= 0) break; parcial.push(resto >= t.pts.length ? t : { ...t, pts: t.pts.slice(0, resto) }); resto -= t.pts.length; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(k, 0, 0, k, 0, 0);
      if (f < 1) pintarMios(ctx, parcial.filter((t) => tipo(t) === 'guia'), 0.55, 0.45);
      if (E.modo === 'calcar' && parcial.length) pintarDetalles(ctx, l, f < 1 ? parcial[parcial.length - 1].p : Infinity);
      pintarMios(ctx, parcial.filter((t) => tipo(t) === 'sombra'), 0.42, 0.85);
      pintarMios(ctx, parcial.filter((t) => tipo(t) !== 'guia' && tipo(t) !== 'sombra'), 1);
      if (f < 1 && cv.isConnected) rafRep = requestAnimationFrame(cuadro);
    };
    cuadro();
  }
  function siguienteDe(l) {
    const mismos = LECS.filter((x) => x.nivel === l.nivel);
    const i = mismos.findIndex((x) => x.id === l.id);
    return mismos.slice(i + 1).find((x) => !progresoDe(x.id)) || LECS.filter((x) => x.nivel > l.nivel).find((x) => !progresoDe(x.id)) || null;
  }
  function confeti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cont = document.createElement('div'); cont.className = 'confeti';
    const colores = ['#e4572e', '#f4a300', '#5fa82a', '#1982c4', '#7a4fb0', '#ff70a6'];
    for (let i = 0; i < 46; i++) {
      const p = document.createElement('i');
      p.style.cssText = `left:${Math.random() * 100}%;background:${colores[i % colores.length]};--dx:${(Math.random() - 0.5) * 220}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 0.35}s;animation-duration:${1.6 + Math.random() * 1.2}s`;
      cont.appendChild(p);
    }
    document.body.appendChild(cont);
    setTimeout(() => cont.remove(), 3400);
  }
  function compararLibre() {
    // Superpone el modelo (transparente) sobre el dibujo del alumno, encajado en su misma caja.
    const l = E.leccion, cv = imagenDelDibujo(900), ctx = cv.getContext('2d');
    const mios = E.trazos.filter((t) => l.pasos[t.p]?.tipo !== 'guia').map((t) => t.pts);
    if (!mios.length) return;
    const k = cv.width / (l.ancho || 1000);
    const cm = TR.caja(l.pasos.filter((p) => p.tipo === 'tinta').flatMap((p) => p.d.concat(p.det || []))), cu = TR.caja(mios);
    const s = Math.max(cu.w, cu.h) / Math.max(cm.w, cm.h);
    ctx.setTransform(k * s, 0, 0, k * s, k * (cu.x0 + cu.w / 2 - (cm.x0 + cm.w / 2) * s), k * (cu.y0 + cu.h / 2 - (cm.y0 + cm.h / 2) * s));
    l.pasos.filter((p) => p.tipo === 'tinta').forEach((p) => pintarTrazos(ctx, p.d.concat(p.det || []), COL.acento, 6 / s, null, 0.45));
    abrirDialogo(`<div class="fin"><h2>${T('comparar')}</h2><p>${T('comparar_txt')}</p><img class="fin-img" alt="" src="${cv.toDataURL('image/jpeg', 0.9)}">
      <div class="botones"><button type="button" class="btn primario" data-accion="colorear-fin">${T('colorear_dibujo')}</button><button type="button" class="btn texto" data-accion="inicio">${T('ir_inicio')}</button></div></div>`, 'dlg-fin');
  }

  // ---------- Hoja de pasos para imprimir ----------
  async function hojaDePasos(l) {
    if (l.tipo === 'lamina') { await prepararLamina(l); l._img = l._img || await cargarImagen(l.img); }
    const A = { w: 1240, h: 1754 }, cv = document.createElement('canvas'); cv.width = A.w; cv.height = A.h;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, A.w, A.h);
    ctx.fillStyle = '#2a2733'; ctx.font = '700 46px Fraunces, Georgia, serif';
    ctx.fillText(TL(l.titulo).slice(0, 48), 70, 110);
    ctx.font = '600 24px system-ui, sans-serif'; ctx.fillStyle = '#6b6577';
    ctx.fillText(`SUCO · ${T('app_nombre')} · ${T('nivel_n', { n: l.nivel })} · ${T('n_pasos', { n: l.pasos.length })}`, 70, 150);
    const pasos = l.pasos.map((p, i) => i).filter((i) => !l.pasos[i].borrar || i === l.pasos.length - 1);
    const cols = pasos.length > 9 ? 4 : 3, filas = Math.ceil(pasos.length / cols);
    const gx = 70, gy = 190, cw = (A.w - gx * 2) / cols, chMax = (A.h - gy - 60) / filas;
    const W = l.ancho || 1000, H = l.alto || 1000;
    const k = Math.min((cw - 24) / W, (chMax - 92) / H);
    pasos.forEach((i, n) => {
      const x = gx + (n % cols) * cw, y = gy + Math.floor(n / cols) * chMax;
      ctx.save(); ctx.strokeStyle = '#e4dacb'; ctx.lineWidth = 2; ctx.strokeRect(x + 6, y, cw - 12, chMax - 14); ctx.restore();
      ctx.save(); ctx.translate(x + (cw - W * k) / 2, y + 10); ctx.scale(k, k);
      pintarModelo(ctx, l, { hasta: i, actual: l.pasos[i].borrar ? -1 : i, estilo: 'limpio', s: k * 1.3, fundidoGuias: l.pasos[i].borrar ? 0 : 1 });
      ctx.restore();
      ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(x + 30, y + 30, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), x + 30, y + 37); ctx.textAlign = 'left';
      ctx.fillStyle = '#2a2733'; ctx.font = '600 17px sans-serif';
      envolver(ctx, TL(l.pasos[i].t), x + 16, y + H * k + 34, cw - 32, 21, 3);
    });
    return cv;
  }
  function envolver(ctx, txt, x, y, w, lh, max) {
    const pal = txt.split(' '); let linea = '', n = 0;
    for (const p of pal) {
      const prueba = linea ? linea + ' ' + p : p;
      if (ctx.measureText(prueba).width > w && linea) { ctx.fillText(n === max - 1 ? linea + '…' : linea, x, y); y += lh; linea = p; if (++n >= max) return; }
      else linea = prueba;
    }
    if (linea) ctx.fillText(linea, x, y);
  }
  async function imprimirPasos() {
    const l = porId(E.leccion.id);   // en papel, siempre con todo el detalle
    aviso(T('preparando_hoja'), 1500);
    const cv = await hojaDePasos(l);
    abrirDialogo(`<div class="fin"><h2>${T('hoja_pasos')}</h2><p>${T('hoja_pasos_txt')}</p><img class="fin-img hoja" alt="" src="${cv.toDataURL('image/png')}">
      <div class="botones">${esNativa || !CAP.imprimir ? '' : `<button type="button" class="btn primario" data-accion="imprimir-ya">${T('imprimir')}</button>`}
      ${CAP.descargar ? `<button type="button" class="btn secundario" data-accion="descargar-hoja">${esNativa ? T('compartir') : T('guardar_imagen')}</button>` : `<button type="button" class="btn primario" data-accion="cerrar">${T('vamos')}</button>`}</div></div>`, 'dlg-fin');
    E.hoja = cv;
  }

  // ---------- Colorear ----------
  const C = { lineas: null, color: null, barrera: null, w: 0, h: 0, deshacer: [], herr: 'cubo', col: '#e4572e', origen: null, s: 1 };
  const PALETA = ['#e63946', '#f4a261', '#ffd166', '#f1fa8c', '#8ac926', '#2a9d8f', '#4cc9f0', '#1982c4', '#3a0ca3', '#7a4fb0', '#ff70a6', '#ffc8dd',
    '#a47148', '#6f4e37', '#f1c27d', '#e0ac69', '#ffffff', '#cfd2d6', '#8d99ae', '#2b2d42', '#000000'];
  async function abrirColorear(origen) {
    // origen: { tipo: 'mio'|'modelo', leccion, trazos? }
    const l = origen.leccion;
    cerrarDialogo();
    if (l.tipo === 'lamina') { await prepararLamina(l); l._img = l._img || await cargarImagen(l.img); }
    C.origen = origen;
    const W = l.ancho || 1000, H = l.alto || 1000, k = 1400 / Math.max(W, H);
    C.w = Math.round(W * k); C.h = Math.round(H * k);
    const lin = document.createElement('canvas'); lin.width = C.w; lin.height = C.h;
    const lc = lin.getContext('2d');
    lc.setTransform(k, 0, 0, k, 0, 0);
    const trazos = origen.tipo === 'mio' ? origen.trazos.filter((t) => l.pasos[t.p]?.tipo !== 'guia') : null;
    if (trazos && origen.detalle) pintarDetalles(lc, l);
    if (trazos) for (const t of trazos) pintarTrazos(lc, [t.pts], t.c || COL.tinta, t.g * (l.pasos[t.p]?.tipo === 'sombra' ? 0.42 : 1));
    else pintarModelo(lc, l, { hasta: l.pasos.length - 1, estilo: 'final', s: k, fundidoGuias: 0 });
    // Barrera para el cubo: las líneas, un poco más gruesas, cierran huecos pequeños.
    const bar = document.createElement('canvas'); bar.width = C.w; bar.height = C.h;
    const bc = bar.getContext('2d', { willReadFrequently: true });
    bc.fillStyle = '#fff'; bc.fillRect(0, 0, C.w, C.h);
    bc.setTransform(k, 0, 0, k, 0, 0);
    if (trazos && origen.detalle) pintarDetalles(bc, l, Infinity, 9, 1);
    if (trazos) for (const t of trazos) pintarTrazos(bc, [t.pts], '#000', t.g * (l.pasos[t.p]?.tipo === 'sombra' ? 0.42 : 1) + 9);
    else if (l.tipo === 'lamina') { bc.setTransform(1, 0, 0, 1, 0, 0); bc.drawImage(lin, 0, 0); }
    else pintarModelo(bc, l, { hasta: l.pasos.length - 1, estilo: 'final', s: k / 2.2, fundidoGuias: 0 });
    // Si el navegador no deja leer la lámina (abierta como archivo local), se colorea solo con pincel.
    C.barrera = null;
    try {
      const bd = bc.getImageData(0, 0, C.w, C.h).data;
      C.barrera = new Uint8Array(C.w * C.h);
      for (let i = 0; i < C.barrera.length; i++) C.barrera[i] = bd[i * 4] < 170 ? 1 : 0;
    } catch { C.herr = 'pincel'; }
    $('[data-color-herr="cubo"]').hidden = !C.barrera;
    C.lineas = lin;
    C.color = document.createElement('canvas'); C.color.width = C.w; C.color.height = C.h;
    C.deshacer = [];
    const sugeridos = (l.colores || []).filter((c) => !PALETA.includes(c));
    $('#paleta').innerHTML = [...sugeridos, ...PALETA].map((c) => `<button type="button" class="color${c === C.col ? ' activo' : ''}" data-color="${c}" style="--c:${c}" aria-label="${c}"></button>`).join('')
      + `<label class="color personalizado" title="${T('otro_color')}"><input type="color" value="${C.col}" data-color-libre><span>+</span></label>`;
    $('#color-sub').textContent = TL(l.titulo);
    mostrarVista('colorear');
    marcarColorHerr();
    requestAnimationFrame(ajustarColor);
  }
  function ajustarColor() {
    if (E.vista !== 'colorear') return;
    const r = encajar($('#marco-color'), [$('#c-color')], C.w, C.h);
    C.s = r.s;
    pintarColor();
  }
  function pintarColor() {
    const c = $('#c-color'), ctx = c.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(C.color, 0, 0, c.width, c.height);
    ctx.drawImage(C.lineas, 0, 0, c.width, c.height);
  }
  function guardarDeshacer() {
    C.deshacer.push(C.color.getContext('2d').getImageData(0, 0, C.w, C.h));
    if (C.deshacer.length > 12) C.deshacer.shift();
  }
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function rellenar(x0, y0) {
    const W = C.w, H = C.h, B = C.barrera;
    let i0 = y0 * W + x0;
    if (B[i0]) { // si se toca justo una línea, busca el hueco más cercano
      let ok = false;
      for (let r = 1; r < 14 && !ok; r++) for (let a = 0; a < 16 && !ok; a++) {
        const x = Math.round(x0 + Math.cos(a / 16 * Math.PI * 2) * r), y = Math.round(y0 + Math.sin(a / 16 * Math.PI * 2) * r);
        if (x >= 0 && y >= 0 && x < W && y < H && !B[y * W + x]) { i0 = y * W + x; ok = true; }
      }
      if (!ok) return false;
    }
    guardarDeshacer();
    const ctx = C.color.getContext('2d'), img = ctx.getImageData(0, 0, W, H), d = img.data;
    const [r, g, b] = hex(C.col);
    const visto = new Uint8Array(W * H), pila = [i0], borde = [];
    visto[i0] = 1;
    const pintar = (i) => { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; };
    const vecinos = (i) => { const x = i % W; return [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]; };
    while (pila.length) {
      const i = pila.pop();
      pintar(i);
      for (const j of vecinos(i)) {
        if (j < 0 || j >= W * H || visto[j]) continue;
        visto[j] = 1;
        if (B[j]) borde.push(j); else pila.push(j);
      }
    }
    // El color entra hasta 8 px en la zona de la línea (queda debajo del trazo), sin cruzarla.
    let capa = borde;
    for (let n = 0; n < 8 && capa.length; n++) {
      const sig = [];
      for (const i of capa) {
        pintar(i);
        for (const j of vecinos(i)) if (j >= 0 && j < W * H && !visto[j] && B[j]) { visto[j] = 1; sig.push(j); }
      }
      capa = sig;
    }
    ctx.putImageData(img, 0, 0);
    return true;
  }
  function iniciarColor() {
    const c = $('#c-color');
    let activo = null, ultimo = null;
    const aPix = (ev) => { const r = c.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * C.w, ((ev.clientY - r.top) / r.height) * C.h]; };
    const pincelada = (a, b) => {
      const ctx = C.color.getContext('2d');
      ctx.save();
      ctx.globalCompositeOperation = C.herr === 'goma' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = C.col; ctx.lineWidth = C.herr === 'goma' ? 46 : 30; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] + 0.01, b[1]); ctx.stroke();
      ctx.restore();
    };
    c.addEventListener('pointerdown', (ev) => {
      if (activo !== null) return;
      ev.preventDefault();
      const p = aPix(ev);
      if (C.herr === 'cubo') {
        if (rellenar(Math.floor(p[0]), Math.floor(p[1]))) { sonar('pop'); vibrar(8); pintarColor(); }
        return;
      }
      activo = ev.pointerId; ultimo = p;
      try { c.setPointerCapture(ev.pointerId); } catch { /* */ }
      guardarDeshacer(); pincelada(p, p); pintarColor();
    });
    c.addEventListener('pointermove', (ev) => {
      if (ev.pointerId !== activo) return;
      const p = aPix(ev); pincelada(ultimo, p); ultimo = p; pintarColor();
    });
    const fin = (ev) => { if (ev.pointerId === activo) activo = null; };
    c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
  }
  function marcarColorHerr() { $$('[data-color-herr]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.colorHerr === C.herr))); }
  async function guardarColoreado() {
    const cv = document.createElement('canvas'); cv.width = C.w; cv.height = C.h;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, C.w, C.h);
    ctx.drawImage(C.color, 0, 0); ctx.drawImage(C.lineas, 0, 0);
    const k = Math.min(1, 1000 / Math.max(C.w, C.h));
    const out = document.createElement('canvas'); out.width = Math.round(C.w * k); out.height = Math.round(C.h * k);
    out.getContext('2d').drawImage(cv, 0, 0, out.width, out.height);
    await guardarObra({ leccion: C.origen.leccion.id, tipo: 'color', img: out.toDataURL('image/jpeg', 0.9) });
    sonar('fin'); confeti();
    logro('colorista'); actividad();
    aviso(T('guardado_cuaderno') + ' · ' + T('xp_ganada', { n: ganarXP(5).n }));
    abrirCuaderno();
  }

  // ---------- Cuaderno (lo guarda la plataforma: IndexedDB en la web, saveData en YouTube) ----------
  const guardarObra = (o) => PLAT.obras.guardar({ ...o, fecha: Date.now() }).catch(() => aviso(T('error_guardar')));
  const listarObras = () => PLAT.obras.listar();
  const borrarObra = (id) => PLAT.obras.borrar(id);
  const leerObra = (id) => PLAT.obras.leer(id);
  async function abrirCuaderno() {
    mostrarVista('cuaderno');
    const obras = (await listarObras()).sort((a, b) => b.fecha - a.fecha);
    $('#cuaderno-sub').textContent = obras.length ? T('cuaderno_n', { n: obras.length }) : '';
    const fmt = new Intl.DateTimeFormat(AJ.idioma === 'en' ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'short' });
    $('#rejilla-cuaderno').innerHTML = obras.length ? obras.map((o) => {
      const l = porId(o.leccion);
      return `<button type="button" class="tarjeta obra" data-obra="${o.id}"><span class="tarjeta-img"><img alt="" loading="lazy" src="${o.img}"><span class="sello">${o.tipo === 'color' ? '' : o.tipo === 'creativo' ? '' : ''}</span></span>
        <span class="tarjeta-texto"><strong>${esc(l ? TL(l.titulo) : o.titulo || '')}</strong><small>${fmt.format(o.fecha)}${o.estrellas ? ' · ' + '★'.repeat(o.estrellas) : ''}</small></span></button>`;
    }).join('') : `<div class="vacio"><p></p><h2>${T('cuaderno_vacio')}</h2><p>${T('cuaderno_vacio_txt')}</p><button type="button" class="btn primario" data-accion="inicio">${T('elegir_leccion')}</button></div>`;
  }
  async function verObra(id) {
    const o = await leerObra(id); if (!o) return;
    const l = porId(o.leccion);
    E.obra = o;
    abrirDialogo(`<button type="button" class="cerrar-dlg" data-accion="cerrar" aria-label="${T('cerrar')}">✕</button>
      <div class="fin"><h2>${esc(l ? TL(l.titulo) : o.titulo || '')}</h2><img class="fin-img" alt="" src="${o.img}">
      <div class="botones">
        ${o.tipo === 'dibujo' && o.trazos && l ? `<button type="button" class="btn primario" data-accion="colorear-obra">${T('colorear')}</button>` : ''}
        ${CAP.descargar ? `<button type="button" class="btn secundario" data-accion="descargar-obra">${esNativa ? T('compartir') : T('descargar')}</button>` : ''}
        <button type="button" class="btn texto peligro" data-accion="borrar-obra">${T('borrar')}</button>
      </div></div>`, 'dlg-fin');
  }

  // ---------- Descargar y compartir ----------
  const Cap = window.Capacitor;
  const esNativa = !!(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform());
  const plugin = (n) => (esNativa ? (Cap.Plugins && Cap.Plugins[n]) || (Cap.registerPlugin ? Cap.registerPlugin(n) : null) : null);
  async function entregar(dataURL, nombre) {
    if (esNativa) {
      const Fs = plugin('Filesystem'), Sh = plugin('Share');
      try {
        const { uri } = await Fs.writeFile({ path: nombre, data: dataURL.split(',')[1], directory: 'CACHE' });
        await Sh.share({ title: nombre, files: [uri] });
      } catch (e) { if (!/cancel/i.test(String(e?.message || e))) aviso(T('error_compartir')); }
      return;
    }
    const a = document.createElement('a');
    a.href = dataURL; a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- Ajustes, ayuda y privacidad ----------
  function abrirAjustes() {
    const sel = (k, ops) => `<div class="segmentado" role="radiogroup" data-ajuste="${k}">${ops.map(([v, t]) => `<button type="button" role="radio" aria-checked="${AJ[k] === v}" data-valor="${v}">${t}</button>`).join('')}</div>`;
    const tog = (k, t) => `<label class="interruptor"><span>${t}</span><input type="checkbox" data-pref="${k}" ${AJ[k] ? 'checked' : ''}><i></i></label>`;
    abrirDialogo(`<button type="button" class="cerrar-dlg" data-accion="cerrar" aria-label="${T('cerrar')}">✕</button>
      <h2 class="titulo-dlg">${T('ajustes')}</h2>
      ${CAP.elegirIdioma ? `<h3>${T('idioma')}</h3>${sel('idioma', [['es', 'Español'], ['en', 'English']])}` : ''}
      <h3>${T('tema')}</h3>${sel('tema', [['auto', T('tema_auto')], ['claro', T('tema_claro')], ['oscuro', T('tema_oscuro')]])}
      <h3>${T('practica')}</h3>
      ${tog('avanceAuto', T('avance_auto'))}
      ${tog('mascota', T('consejos'))}
      ${SND.disponible ? tog('efectos', T('efectos')) + tog('musica', T('musica')) : ''}
      ${navigator.vibrate ? tog('vibracion', T('vibracion')) : ''}
      <h3>${T('tus_datos')}</h3>
      <p class="nota-panel">${T('datos_locales')}</p>
      ${CAP.borrarProgreso ? `<button type="button" class="btn texto peligro" data-accion="borrar-progreso">${T('borrar_progreso')}</button>` : ''}`, 'dlg-ajustes');
  }
  function abrirAyuda() {
    abrirDialogo(`<button type="button" class="cerrar-dlg" data-accion="cerrar" aria-label="${T('cerrar')}">✕</button>
      <h2 class="titulo-dlg">${T('ayuda_titulo')}</h2>
      <div class="ayuda">${T('ayuda_html')}</div>`, 'dlg-ayuda');
  }
  function abrirPrivacidad() {
    abrirDialogo(`<button type="button" class="cerrar-dlg" data-accion="cerrar" aria-label="${T('cerrar')}">✕</button>
      <h2 class="titulo-dlg">${T('privacidad')}</h2><div class="ayuda">${T('privacidad_html')}</div>`, 'dlg-ayuda');
  }
  function bienvenida() {
    if (DB.bienvenida) return;
    abrirDialogo(`<div class="fin bienvenida"><img class="logo-dlg" src="app/marca/suco-estudio.png" alt="SUCO">
      <h2>${T('bienvenida_titulo')}</h2><p>${T('bienvenida_txt')}</p>
      <ul class="lista-bienvenida"><li>${T('modo_calcar')} — ${T('modo_calcar_desc')}</li><li>${T('modo_libre')} — ${T('modo_libre_desc')}</li><li>${T('modo_papel')} — ${T('modo_papel_desc')}</li><li>${T('bienvenida_color')}</li></ul>
      <button type="button" class="btn primario grande" data-accion="bienvenida-ok">${T('vamos')}</button></div>`, 'dlg-fin');
  }

  // ---------- Color y grosor del lápiz ----------
  function abrirPopLapiz(boton) {
    const pop = $('#pop-lapiz');
    if (!pop.hidden) { cerrarPopLapiz(); return; }
    if (!DB.vistoColor) { DB.vistoColor = 1; guardarDB(); ocultarConsejo(); }
    pop.innerHTML = `<div class="pl-titulo">${T('color_lapiz')}</div>
      <div class="pl-colores">${COLORES_LAPIZ.map((c) => `<button type="button" class="color${c === AJ.color ? ' activo' : ''}" data-lapiz-color="${c}" style="--c:${c}" aria-label="${c}"></button>`).join('')}</div>
      <div class="pl-titulo">${T('grosor_lapiz')} <output id="pl-valor"></output></div>
      <input type="range" id="pl-grosor" min="2" max="24" step="1" value="${AJ.grosorN}" aria-label="${T('grosor_lapiz')}">
      <svg class="pl-muestra" viewBox="0 0 220 48" aria-hidden="true"><path id="pl-trazo" d="M14 32 C 52 4, 86 46, 116 24 S 182 8, 206 26" fill="none" stroke-linecap="round"/></svg>`;
    pop.hidden = false;
    actualizarMuestra();
    const r = boton.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px';
    pop.style.top = (r.top - h - 10 > 8 ? r.top - h - 10 : r.bottom + 10) + 'px';
    sonar('tap');
  }
  function cerrarPopLapiz() { const p = $('#pop-lapiz'); if (p && !p.hidden) p.hidden = true; }
  // Escala de la vista activa (lección o juego) para que la muestra tenga el grosor real en pantalla.
  let escalaMuestra = () => L_.s || 0.4;
  function actualizarMuestra() {
    const tr = $('#pl-trazo');
    if (tr) { tr.setAttribute('stroke', AJ.color); tr.setAttribute('stroke-width', clamp(AJ.grosorN * escalaMuestra(), 1.5, 34)); }
    const o = $('#pl-valor'); if (o) o.textContent = AJ.grosorN;
    $$('.muestra-lapiz').forEach((m) => { m.style.background = AJ.color; m.style.setProperty('--g', String(clamp(AJ.grosorN / 24, 0.3, 1))); });
  }

  // ---------- Eventos ----------
  function salirLeccion() {
    cancelAnimationFrame(E.anim); clearTimeout(tAvance); clearTimeout(tOcultar); quitarPista(); ocultarConsejo();
    guardarBorrador(true);
    E.leccion = null;
    mostrarVista('inicio'); renderInicio();
  }
  document.addEventListener('click', async (ev) => {
    const t = ev.target;
    if (!t.closest('#pop-lapiz, [data-herr="lapiz"], [data-accion="lapiz-opciones"]')) cerrarPopLapiz();
    const abrir = t.closest('[data-abrir]');
    if (abrir) {
      const id = abrir.dataset.abrir;
      if (abrir.dataset.seguir) { empezarLeccion(id, abrir.dataset.modo); return; }
      if (dlg().open && dlg().classList.contains('dlg-fin')) { cerrarDialogo(); await pausaAnuncio(); }
      if (E.vista === 'leccion' || E.vista === 'colorear' || E.vista === 'juego') { cancelAnimationFrame(E.anim); window.JuegosDibujar?.salir(true); mostrarVista('inicio'); renderInicio(); }
      abrirIntro(id, abrir.dataset.modoReto, abrir.dataset.ayudaReto); return;
    }
    const jg = t.closest('[data-juego]');
    if (jg) { cerrarDialogo(); window.JuegosDibujar?.abrir(jg.dataset.juego); return; }
    const cf = t.closest('[data-confirmar]');
    if (cf) { const r = resolverConfirmar; resolverConfirmar = null; r?.(cf.dataset.confirmar === '1'); if (cf.dataset.confirmar !== '1') cerrarDialogo(); return; }
    const lc = t.closest('[data-lapiz-color]');
    if (lc) {
      AJ.color = lc.dataset.lapizColor; guardarDB();
      $$('#pop-lapiz .color').forEach((b) => b.classList.toggle('activo', b === lc));
      if (E.herramienta !== 'lapiz') { E.herramienta = 'lapiz'; marcarHerramienta(); }
      window.JuegosDibujar?.alCambiarLapiz?.();
      actualizarMuestra(); sonar('gota'); return;
    }
    const nv = t.closest('[data-nivel]');
    if (nv) { E.nivel = +nv.dataset.nivel; sonar('tap'); renderInicio(); return; }
    const ct = t.closest('[data-cat]');
    if (ct) { E.cat = ct.dataset.cat; sonar('tap'); renderInicio(); return; }
    const ml = t.closest('[data-modo-lec]');
    if (ml && E.leccion && ml.dataset.modoLec !== E.modo) { guardarBorrador(true); const id = E.leccion.id, ay = E.ayuda; setTimeout(() => empezarLeccion(id, ml.dataset.modoLec, false, ay), 280); return; }
    const he = t.closest('[data-herr]');
    if (he) {
      if (he.dataset.herr === 'lapiz' && E.herramienta === 'lapiz') { abrirPopLapiz(he); return; }
      E.herramienta = he.dataset.herr; marcarHerramienta(); cerrarPopLapiz(); sonar('tap'); return;
    }
    const ch = t.closest('[data-color-herr]');
    if (ch) { C.herr = ch.dataset.colorHerr; marcarColorHerr(); sonar('tap'); return; }
    const co = t.closest('[data-color]');
    if (co) { C.col = co.dataset.color; $$('#paleta .color').forEach((b) => b.classList.toggle('activo', b === co)); if (C.herr === 'goma') { C.herr = C.barrera ? 'cubo' : 'pincel'; marcarColorHerr(); } sonar('gota'); return; }
    const ae = t.closest('[data-autoeval]');
    if (ae) { cerrarDialogo(); terminarLeccion(+ae.dataset.autoeval); return; }
    const ob = t.closest('[data-obra]');
    if (ob) { verObra(+ob.dataset.obra); return; }
    const aj = t.closest('[data-ajuste] [data-valor]');
    if (aj) {
      const k = aj.closest('[data-ajuste]').dataset.ajuste; AJ[k] = aj.dataset.valor; guardarDB();
      $$('[data-valor]', aj.parentElement).forEach((b) => b.setAttribute('aria-checked', String(b === aj)));
      if (k === 'tema') aplicarTema();
      if (k === 'idioma') { aplicarI18n(); renderInicio(); abrirAjustes(); }
      return;
    }
    const acc = t.closest('[data-accion]');
    if (!acc) return;
    const a = acc.dataset.accion;
    switch (a) {
      case 'cerrar': cerrarDialogo(); break;
      case 'logros': abrirLogros(); break;
      case 'lapiz-opciones': abrirPopLapiz(acc); break;
      case 'mascota': if ($('#bocadillo').classList.contains('visible')) ocultarConsejo(); else { const v = AJ.mascota; AJ.mascota = true; consejo(ultimoConsejo || consejoDelPaso()); AJ.mascota = v; } break;
      case 'repeticion': reproducir($('#c-repeticion'), E.trazos, E.leccion); break;
      case 'respirar': respirar(6); break;
      case 'respira-fin': terminarRespirar(false); break;
      case 'modo-calma': AJ.calma = !AJ.calma; guardarDB(); aplicarCalma(); renderInicio(); aviso(T(AJ.calma ? 'calma_aviso_on' : 'calma_aviso_off'), 2600); break;
      case 'dibujo-tranquilo': {
        // Una lección ilustrada al azar, sin prisa: modo calma, mucha ayuda y respiración antes de empezar.
        if (!AJ.calma) { AJ.calma = true; guardarDB(); aplicarCalma(); }
        const pool = LECS.filter((x) => x.ilustrada), l = pool[Math.floor(Math.random() * pool.length)] || LECS[0];
        empezarLeccion(l.id, 'calcar', true, 'mucha');
        break;
      }
      case 'mapa-mejora': if (E.analisis) pintarMapa($('#c-repeticion'), E.leccion, E.analisis); break;
      case 'practicar-paso': case 'practica-otra': {
        // Práctica concentrada: se borra y se vuelve a calcar SOLO ese paso, sobre el resto del dibujo.
        const k = a === 'practica-otra' ? E.practica.k : +acc.dataset.k;
        const antes = a === 'practica-otra' ? E.practica.antes : E.analisis?.pasos.find((x) => x.i === k)?.nota || 0;
        E.trazos = E.trazos.filter((t) => t.p !== k); delete E.notas[k];
        E.practica = { k, antes };
        cerrarDialogo(); irPaso(k); pintarUsuario();
        aviso(T('coach_practica_txt'), 2800);
        break;
      }
      case 'practica-seguir': E.practica = null; E.practicaFin = true; terminarLeccion(); break;
      case 'reto-creativo': {
        const l = E.leccion, mio = E.modo !== 'papel' && E.trazos.length;
        cerrarDialogo();
        window.JuegosDibujar?.creativo({ leccion: l, base: imagenDelDibujo(1000, !mio), reto: TL(l.reto) });
        break;
      }
      case 'doble-xp': dobleXP(acc); break;
      case 'inicio': if (dlg().classList.contains('dlg-fin')) { cerrarDialogo(); await pausaAnuncio(); } cerrarDialogo(); cancelAnimationFrame(E.anim); window.JuegosDibujar?.salir(true); E.leccion = null; mostrarVista('inicio'); renderInicio(); break;
      case 'cuaderno': abrirCuaderno(); break;
      case 'ajustes': abrirAjustes(); break;
      case 'ayuda': abrirAyuda(); break;
      case 'privacidad': abrirPrivacidad(); break;
      case 'sonido': AJ.efectos = !AJ.efectos; guardarDB(); aplicarSonido(); if (AJ.efectos) sonar('prueba'); break;
      case 'salir': salirLeccion(); break;
      case 'siguiente':
        clearTimeout(tAvance);
        if (E.paso >= E.leccion.pasos.length - 1) terminarLeccion();
        else irPaso(E.paso + 1);
        break;
      case 'anterior': clearTimeout(tAvance); irPaso(E.paso - 1); break;
      case 'repetir': E.fundido = 1; E.alfaGuia = 1; clearTimeout(tOcultar); if (pasoActual()?.borrar) animarBorrado(); else animarPaso(); break;
      case 'deshacer': deshacer(); break;
      case 'imprimir': imprimirPasos(); break;
      case 'imprimir-ya': {
        const h = $('#hoja-impresion'); h.innerHTML = `<img alt="" src="${E.hoja.toDataURL('image/png')}">`;
        cerrarDialogo(); setTimeout(() => window.print(), 120); break;
      }
      case 'descargar-hoja': entregar(E.hoja.toDataURL('image/png'), `SUCO-pasos-${E.leccion.id}.png`); break;
      case 'colorear-fin': {
        const l = E.leccion;
        const mio = E.modo !== 'papel' && E.trazos.length;
        abrirColorear(mio ? { tipo: 'mio', leccion: l, trazos: E.trazos.slice(), detalle: E.modo === 'calcar' && l.ligera } : { tipo: 'modelo', leccion: l });
        break;
      }
      case 'comparar': compararLibre(); break;
      // Sin <form>: YouTube Playables carga el juego en un «sandbox» que bloquea el envío de formularios.
      case 'intro-empezar': case 'intro-nuevo': {
        const f = $('.modos-intro'), val = (n) => f.querySelector(`input[name="${n}"]:checked`)?.value || null;
        const modo = val('modo') || 'calcar', detalle = val('detalle');
        if (detalle && modo !== 'papel' && detalle !== detallePreferido()) { AJ[prefDetalle()] = detalle; guardarDB(); }
        empezarLeccion(f.dataset.id, modo, a === 'intro-nuevo', val('ayuda'), detalle);
        break;
      }
      case 'repetir-leccion': { const id = E.leccion.id, m = E.modo; empezarLeccion(id, m, true, E.ayuda, E.leccion.ligera ? 'esencial' : 'completo'); break; }
      case 'con-detalle': { const id = E.leccion.id, m = E.modo; empezarLeccion(id, m, true, E.ayuda, 'completo'); break; }
      case 'salir-color': mostrarVista('inicio'); renderInicio(); break;
      case 'deshacer-color': { const u = C.deshacer.pop(); if (u) { C.color.getContext('2d').putImageData(u, 0, 0); pintarColor(); sonar('deshacer'); } break; }
      case 'guardar-color': guardarColoreado(); break;
      case 'colorear-obra': { const o = E.obra, l0 = porId(o.leccion), l = o.ligera ? LIG.aligerar(l0) : l0; abrirColorear({ tipo: 'mio', leccion: l, trazos: descomprimir(o.trazos), detalle: o.ligera }); break; }
      case 'descargar-obra': entregar(E.obra.img, `SUCO-${E.obra.leccion}-${E.obra.id}.jpg`); break;
      case 'borrar-obra':
        if (await confirmar(T('confirmar_borrar_obra'))) { await borrarObra(E.obra.id); cerrarDialogo(); abrirCuaderno(); }
        break;
      case 'borrar-progreso':
        if (await confirmar(T('confirmar_borrar_progreso'))) { DB.progreso = {}; DB.vistos = {}; DB.xp = 0; DB.logros = {}; DB.racha = { dias: 0, ultimo: '', mejor: 0 }; DB.juegos = {}; DB.retos = {}; BORR = {}; guardarDB(); guardarBorr(); cerrarDialogo(); renderInicio(); aviso(T('progreso_borrado')); }
        break;
      case 'bienvenida-ok': DB.bienvenida = 1; guardarDB(); cerrarDialogo(); break;
      default: break;
    }
  });
  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.matches('[data-pref]')) {
      AJ[t.dataset.pref] = t.checked; guardarDB(); aplicarSonido();
      if (t.dataset.pref === 'efectos' && t.checked) sonar('prueba');
    }
    if (t.matches('[data-color-libre]')) { C.col = t.value; $$('#paleta .color').forEach((b) => b.classList.remove('activo')); }
    if (t.matches('.modos-intro input[name="modo"]')) { $('.nota-papel').hidden = t.value !== 'papel'; const ac = $('.ayuda-calcar'); if (ac) ac.hidden = t.value !== 'calcar'; const dd = $('.detalle-dibujo'); if (dd) dd.hidden = t.value === 'papel'; }
  });
  document.addEventListener('input', (ev) => {
    if (ev.target.id === 'pl-grosor') { AJ.grosorN = +ev.target.value; guardarDB(); actualizarMuestra(); window.JuegosDibujar?.alCambiarLapiz?.(); }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') cerrarPopLapiz();
    if (E.vista !== 'leccion' || dlg().open) return;
    if (ev.key === 'ArrowRight') { $('#btn-siguiente').click(); ev.preventDefault(); }
    else if (ev.key === 'ArrowLeft' && E.paso > 0) { irPaso(E.paso - 1); ev.preventDefault(); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { deshacer(); ev.preventDefault(); }
    else if (ev.key.toLowerCase() === 'e') { E.herramienta = E.herramienta === 'goma' ? 'lapiz' : 'goma'; marcarHerramienta(); }
  });
  dlg().addEventListener('click', (ev) => { if (ev.target === dlg()) cerrarDialogo(); });
  const ro = new ResizeObserver(() => { cerrarPopLapiz(); if (E.vista === 'leccion') ajustarLienzos(); else if (E.vista === 'colorear') ajustarColor(); else if (E.vista === 'juego') window.JuegosDibujar?.ajustar(); });
  ro.observe($('#escenario')); ro.observe($('#vista-colorear .escenario')); ro.observe($('#escenario-juego'));
  PLAT.alPausar(() => { if (E.leccion) guardarBorrador(true); SND.pausar?.(true); });
  PLAT.alReanudar(() => SND.pausar?.(false));
  PLAT.alCambiarAudio(() => aplicarSonido());
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', aplicarTema);

  if (esNativa) {
    document.documentElement.classList.add('nativa');
    const App = plugin('App');
    App?.addListener('backButton', () => {
      if (dlg().open) { cerrarDialogo(); return; }
      if (E.vista === 'leccion') salirLeccion();
      else if (E.vista === 'juego') window.JuegosDibujar?.salir();
      else if (E.vista !== 'inicio') { mostrarVista('inicio'); renderInicio(); }
      else App.exitApp();
    });
    App?.addListener('pause', () => { if (E.leccion) guardarBorrador(true); SND.pausar?.(true); });
    App?.addListener('resume', () => SND.pausar?.(false));
  } else PLAT.registrarSW?.();

  // ---------- Arranque ----------
  // Lo que la plataforma no admite desaparece (en YouTube: el silencio general y la nota de privacidad propia).
  if (!CAP.botonSonido) $$('.boton-sonido').forEach((b) => b.remove());
  if (!CAP.privacidad) $$('[data-accion="privacidad"]').forEach((b) => b.remove());
  aplicarTema(); aplicarSonido(); aplicarCalma(); aplicarI18n();
  iniciarEntrada(); iniciarColor();
  window.JuegosDibujar?.iniciar({
    $, $$, T, TA, TL, esc, sonar, vibrar, aviso, confeti, clamp, dpr, encajar, LECS, TR, COL, DB, AJ, guardarDB,
    pintarTrazos, pintarMios, pintarModelo, remuestrear, rejillaDe, hayCerca, parecidoEntre, miniatura,
    guardarObra, ganarXP, logro, actividad, terminarJuego, mostrarVista, abrirDialogo, cerrarDialogo, cerrarPopLapiz, actualizarMuestra,
    usarEscalaMuestra: (f) => { escalaMuestra = f || (() => L_.s || 0.4); },
    volverInicio: async () => { await pausaAnuncio(); mostrarVista('inicio'); renderInicio(); },
  });
  actualizarMuestra();
  renderInicio();
  bienvenida();
  // Exposición mínima para las pruebas automáticas.
  window.__dibujar = { E, LECS, DB, AJ, empezarLeccion, irPaso, terminarLeccion, abrirColorear, prepararLamina, evaluarPaso, abrirCuaderno, abrirLogros, retoDelDia, abrirPopLapiz };
  PLAT.listo();
});

}).apply(this, typeof window !== 'undefined' && window.__relojJuego ? window.__relojJuego : [globalThis.setTimeout, globalThis.clearTimeout, globalThis.setInterval, globalThis.clearInterval, globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.performance]);
