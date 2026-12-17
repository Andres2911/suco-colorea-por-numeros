;(function (setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance) {
// Juegos de SUCO · Aprende a Dibujar: une los puntos, pulso firme, dibuja de memoria, completa la simetría,
// caleidoscopio y el reto creativo (lienzo libre sobre tu dibujo). Usa la API que le pasa dibujar.js.
'use strict';
(() => {
  const LISTA = ['puntos', 'pulso', 'memoria', 'simetria', 'caleido'];
  const EMOJI = {"puntos":"<svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"5\" cy=\"18\" r=\"2\"/><circle cx=\"12\" cy=\"6\" r=\"2\"/><circle cx=\"19\" cy=\"16\" r=\"2\"/><path d=\"M6 16.2l5-8.4M13.2 7.8l4.8 6.6\"/></svg>","pulso":"<svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 18c3-6 6 2 9-4s5-7 8-9\"/><circle cx=\"20\" cy=\"5\" r=\"1.6\"/></svg>","memoria":"<svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>","simetria":"<svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3v18\" stroke-dasharray=\"2 2.5\"/><path d=\"M9 6c-4 2-4 10 0 12\"/><path d=\"M15 6c4 2 4 10 0 12\"/></svg>","caleido":"<svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4\"/></svg>"};
  const COLOR = { puntos: '#7a6a45', pulso: '#4a716b', memoria: '#6a5f86', simetria: '#4f6f88', caleido: '#87515f' };
  const SVG_LAPIZ = '<svg class="ico" viewBox="0 0 24 24"><path d="M17 3a2.8 2.8 0 014 4L7.5 20.5 2 22l1.5-5.5z"/></svg>';
  const SVG_DESHACER = '<svg class="ico" viewBox="0 0 24 24"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 00-15-6.7L3 13"/></svg>';
  const SVG_PAPELERA = '<svg class="ico" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';
  let A = null; // API de la app
  const G = { id: null, ultimo: null, s: 1, W: 1000, H: 1000, trazos: [], activo: null, timers: [], raf: 0 };
  const $ = (s) => document.querySelector(s);
  const T = (k, v) => A.T(k, v);
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const despues = (ms, f) => { G.timers.push(setTimeout(f, ms)); };

  // ---------- Lienzos ----------
  function ctxDe(c) {
    const ctx = c.getContext('2d'), k = A.dpr();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(G.s * k, 0, 0, G.s * k, 0, 0);
    return ctx;
  }
  function ajustar() {
    if (!G.id) return;
    const r = A.encajar($('#marco-juego'), [$('#c-jbase'), $('#c-juego')], G.W, G.H);
    G.s = r.s;
    dibujarBase(); dibujarArriba();
  }
  const dibujarBase = () => { const ctx = ctxDe($('#c-jbase')); if (G.base) G.base(ctx); };
  const dibujarArriba = () => { const ctx = ctxDe($('#c-juego')); (G.arriba || ((c) => A.pintarMios(c, G.trazos)))(ctx); };
  const aModelo = (ev) => { const r = $('#c-juego').getBoundingClientRect(); return [(ev.clientX - r.left) / G.s, (ev.clientY - r.top) / G.s]; };

  function montar({ titulo, sub = '', instr = '', herr = '', botones = '', extra = '' }) {
    $('#jg-titulo').textContent = titulo; $('#jg-sub').textContent = sub; $('#jg-instr').innerHTML = instr;
    $('#jg-herr').innerHTML = herr; $('#jg-botones').innerHTML = botones; $('#jg-extra').innerHTML = extra;
    A.actualizarMuestra();
  }
  const herrLapiz = () => `<button type="button" class="herr herr-lapiz" data-accion="lapiz-opciones" title="${T('lapiz_opciones')}" aria-label="${T('lapiz_opciones')}">${SVG_LAPIZ}<span class="muestra-lapiz"></span></button>
    <button type="button" class="herr" data-jg="deshacer" title="${T('deshacer')}" aria-label="${T('deshacer')}">${SVG_DESHACER}</button>`;
  let tNota = 0;
  function nota(html, tipo = '', ms = 2200) {
    const n = $('#jg-nota'); n.innerHTML = html; n.className = 'nota ' + tipo; n.hidden = false;
    clearTimeout(tNota); tNota = setTimeout(() => { n.hidden = true; }, ms);
  }

  // Dibujo libre con el lápiz (color y grosor elegidos).
  function capturaLibre(alSoltar) {
    G.alBajar = (p) => { G.actual = { g: A.AJ.grosorN, c: A.AJ.color, pts: [p] }; G.trazos.push(G.actual); dibujarArriba(); };
    G.alMover = (p) => {
      const t = G.actual; if (!t) return;
      const a = t.pts[t.pts.length - 1]; if (A.TR.dist(a, p) < 1.6) return;
      t.pts.push([a[0] * 0.35 + p[0] * 0.65, a[1] * 0.35 + p[1] * 0.65]); dibujarArriba();
    };
    G.alSoltar = (p) => { if (!G.actual) return; G.actual.pts.push(p); G.actual = null; dibujarArriba(); if (alSoltar) alSoltar(); };
  }
  const puntosMios = () => A.remuestrear(G.trazos.map((t) => t.pts), 6);
  const lineasDe = (l) => l.pasos.filter((p) => p.tipo === 'tinta').flatMap((p) => p.d);
  const leccionesFaciles = (max = 3) => A.LECS.filter((l) => l.tipo !== 'lamina' && l.nivel <= max && lineasDe(l).length);

  // ---------- Final de un juego ----------
  function fin(puntos, titulo, img = '') {
    G.bloqueo = true;
    const r = A.terminarJuego(G.id, puntos);
    A.sonar('fin'); A.vibrar([20, 40, 20]);
    if (puntos == null || puntos >= 60) A.confeti();
    const frase = puntos == null ? titulo : `${titulo || (puntos >= 85 ? T('j_genial') : puntos >= 60 ? T('j_bien') : T('j_sigue'))}`;
    A.abrirDialogo(`<div class="fin">
      <div class="jg-fin-emoji">${EMOJI[G.id] || ''}</div>
      <h2>${A.esc(frase)}</h2>
      ${puntos != null ? `<p class="jg-puntos">${puntos}<small>/100</small></p>` : ''}
      ${img ? `<img class="fin-img" alt="" src="${img}">` : ''}
      <p class="xp-fin"><span class="xp">${T('xp_ganada', { n: r.n })}</span>${r.nuevoRecord && puntos != null ? ` <span class="xp">${T('record', { n: r.record })}</span>` : ''}${r.reto ? ` <span class="xp">◇ ${T('reto_dia')}</span>` : ''}${r.subio ? ` <span class="xp rango-nuevo">${T('nuevo_rango', { r: r.subio })}</span>` : ''}</p>
      <div class="botones columna"><button type="button" class="btn primario grande" data-jg="otra">${T('otra_vez')}</button>
      <button type="button" class="btn secundario" data-jg="mas">${T('ir_juegos')}</button></div></div>`, 'dlg-fin');
  }

  // ---------- 1. Une los puntos ----------
  function juegoPuntos() {
    const cand = leccionesFaciles(3).filter((l) => l.id !== G.ultimaLec);
    const l = azar(cand); G.ultimaLec = l.id;
    const lineas = lineasDe(l);
    // Contornos principales, en el orden en que se dibujan; los detalles pequeños aparecen al final.
    const tam = (t) => { const c = A.TR.caja([t]); return Math.max(c.w, c.h); };
    let grandes = lineas.map((t, i) => ({ t, i, largo: A.TR.longitud(t) })).filter((x) => x.largo >= 260 && tam(x.t) >= 110);
    grandes = grandes.sort((a, b) => b.largo - a.largo).slice(0, 5).sort((a, b) => a.i - b.i);
    const totalLargo = grandes.reduce((a, x) => a + x.largo, 0);
    const puntos = [];
    grandes.forEach((x, k) => {
      const n = A.clamp(Math.round((x.largo / totalLargo) * 28), 3, 11);
      const cerrado = A.TR.dist(x.t[0], x.t[x.t.length - 1]) < 12;
      const muestras = [], paso = x.largo / (cerrado ? n : n - 1);
      let acc = 0, objetivo = 0;
      for (let i = 0; i < x.t.length; i++) {
        if (i) acc += A.TR.dist(x.t[i - 1], x.t[i]);
        if (acc >= objetivo - 0.01 && muestras.length < n) { muestras.push(x.t[i]); objetivo += paso; }
      }
      if (!cerrado && muestras.length < n) muestras.push(x.t[x.t.length - 1]);
      muestras.forEach((p, j) => puntos.push({ p, k, j, ultimo: j === muestras.length - 1, cerrado }));
    });
    const S = { l, puntos, sig: 0, errores: 0, hechos: new Set(), revelado: 0 };
    G.estado = S;
    const instr = () => (S.sig < puntos.length ? T('j_puntos_instr', { n: S.sig + 1 }) : '✓');
    montar({ titulo: T('j_puntos'), sub: T('puntos_n', { n: puntos.length }), instr: instr() });
    G.base = (ctx) => {
      // Segmentos ya unidos y contornos completados.
      ctx.save(); ctx.strokeStyle = A.COL.tinta; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 1; i < S.sig; i++) {
        const a = puntos[i - 1], b = puntos[i];
        if (a.k !== b.k || S.hechos.has(b.k)) continue;
        ctx.beginPath(); ctx.moveTo(a.p[0], a.p[1]); ctx.lineTo(b.p[0], b.p[1]); ctx.stroke();
      }
      ctx.restore();
      for (const k of S.hechos) A.pintarTrazos(ctx, [grandes[k].t], A.COL.tinta, 6);
      if (S.revelado > 0) A.pintarTrazos(ctx, lineas, A.COL.tinta, 6, null, S.revelado);
    };
    G.arriba = (ctx) => {
      if (S.revelado >= 1) return;
      const t = performance.now() / 1000, s = G.s;
      const fs = Math.max(18, 11 / s);
      ctx.font = `800 ${fs}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      puntos.forEach((d, i) => {
        if (i < S.sig - 1 && S.hechos.has(d.k)) return;
        const esSig = i === S.sig, hecho = i < S.sig;
        const r = (esSig ? 7 + 2 * Math.sin(t * 6) : hecho ? 3 : 4.5) / s;
        ctx.fillStyle = esSig ? A.COL.acento : hecho ? '#9a93a6' : (d.j === 0 ? '#2f9c95' : A.COL.tinta);
        ctx.beginPath(); ctx.arc(d.p[0], d.p[1], r, 0, Math.PI * 2); ctx.fill();
        if (!hecho || esSig) {
          ctx.fillStyle = esSig ? A.COL.acento : A.COL.tinta;
          ctx.fillText(String(i + 1), d.p[0] + r + fs * 0.45, d.p[1] - r - fs * 0.25);
        }
      });
    };
    const bucle = () => { if (G.id !== 'puntos') return; dibujarArriba(); G.raf = requestAnimationFrame(bucle); };
    G.raf = requestAnimationFrame(bucle);
    const radio = () => Math.max(34, 26 / G.s);
    const tocar = (p) => {
      if (G.bloqueo || S.sig >= puntos.length) return;
      const d = puntos[S.sig];
      if (A.TR.dist(p, d.p) <= radio()) {
        S.sig++; A.sonar('pop'); A.vibrar(6);
        if (d.ultimo) { S.hechos.add(d.k); A.sonar('acierto'); }
        $('#jg-instr').innerHTML = instr();
        dibujarBase();
        if (S.sig >= puntos.length) terminar();
        return true;
      }
      return false;
    };
    G.alBajar = (p) => {
      if (tocar(p)) return;
      // Tocar otro punto que no toca cuenta como fallo.
      if (puntos.some((d, i) => i > S.sig && A.TR.dist(p, d.p) <= radio() * 0.8)) { S.errores++; A.sonar('error'); nota(T('j_puntos_instr', { n: S.sig + 1 }), 'pista', 1400); }
    };
    G.alMover = (p) => tocar(p);
    G.alSoltar = null;
    function terminar() {
      G.bloqueo = true;
      const t0 = performance.now();
      const anim = () => {
        S.revelado = A.clamp((performance.now() - t0) / 900, 0, 1); dibujarBase();
        if (S.revelado < 1) requestAnimationFrame(anim);
        else despues(500, () => fin(Math.max(40, 100 - S.errores * 8), T('j_puntos_fin', { t: A.TL(l.titulo) })));
      };
      requestAnimationFrame(anim);
    }
  }

  // ---------- 2. Pulso firme ----------
  function caminoPulso(r) {
    const pts = [];
    if (r === 0) for (let x = 110; x <= 890; x += 4) pts.push([x, 500 + 150 * Math.sin(((x - 110) / 780) * Math.PI * 2)]);
    else if (r === 1) return A.TR.suave(120, 640, 250, 360, 380, 640, 500, 360, 620, 640, 750, 360, 880, 640)[0];
    else for (let t = 0; t <= 1.0001; t += 0.002) { const a = t * Math.PI * 2 * 2.2, rr = 70 + 300 * t; pts.push([500 + rr * Math.cos(a), 500 + rr * Math.sin(a)]); }
    return pts;
  }
  function juegoPulso() {
    const S = { ronda: 0, notas: [] };
    G.estado = S;
    const ANCHO = [40, 34, 30];
    function ronda() {
      const camino = caminoPulso(S.ronda), hw = ANCHO[S.ronda];
      const muestra = A.remuestrear([camino], 8), rej = A.rejillaDe(muestra, hw);
      S.camino = camino; S.hw = hw; S.muestra = muestra; S.rej = rej; G.trazos = []; G.bloqueo = false;
      montar({ titulo: T('j_pulso'), sub: T('ronda_de', { a: S.ronda + 1, b: 3 }), instr: S.ronda ? T('j_pulso_corto') : T('j_pulso_instr') });
      G.base = (ctx) => {
        A.pintarTrazos(ctx, [camino], '#2f9c95', hw * 2, null, 0.18);
        A.pintarTrazos(ctx, [camino], '#2f9c95', 3, [10, 9], 0.7);
        const [a, b] = [camino[0], camino[camino.length - 1]];
        ctx.fillStyle = '#2f9c95'; ctx.beginPath(); ctx.arc(a[0], a[1], hw * 0.75, 0, Math.PI * 2); ctx.fill();
        ctx.font = `${hw * 1.6}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('◎', b[0], b[1]);
      };
      G.arriba = (ctx) => {
        for (const t of G.trazos) {
          A.pintarMios(ctx, [t]);
          const fuera = t.pts.filter(([x, y]) => !A.hayCerca(rej, x, y, hw));
          if (fuera.length) { ctx.fillStyle = '#d62828'; ctx.beginPath(); for (const [x, y] of fuera) { ctx.moveTo(x + 5, y); ctx.arc(x, y, 5, 0, Math.PI * 2); } ctx.fill(); }
        }
      };
      dibujarBase(); dibujarArriba();
    }
    capturaLibre(() => {
      const mios = A.remuestrear(G.trazos.map((t) => t.pts), 5);
      if (mios.length < 8) return;
      const dentro = mios.filter(([x, y]) => A.hayCerca(S.rej, x, y, S.hw)).length / mios.length;
      const rm = A.rejillaDe(mios, S.hw);
      const cub = S.muestra.filter(([x, y]) => A.hayCerca(rm, x, y, S.hw)).length / S.muestra.length;
      const pts = Math.round(100 * dentro * Math.min(1, cub / 0.95));
      S.notas.push(pts);
      G.bloqueo = true;
      nota(`${pts} / 100`, pts >= 70 ? 'ok' : 'pista', 1300);
      A.sonar(pts >= 70 ? 'acierto' : 'tap');
      despues(1300, () => {
        if (G.id !== 'pulso') return;
        S.ronda++;
        if (S.ronda < 3) ronda();
        else fin(Math.round(S.notas.reduce((a, b) => a + b, 0) / S.notas.length));
      });
    });
    const bajar = G.alBajar;
    G.alBajar = (p) => {
      if (G.bloqueo) return;
      if (A.TR.dist(p, S.camino[0]) > S.hw * 1.8) { nota(T('j_pulso_instr'), 'pista', 1800); return; }
      G.trazos = []; bajar(p);
    };
    ronda();
  }

  // ---------- 3. Dibuja de memoria ----------
  function juegoMemoria() {
    const l = azar(leccionesFaciles(3).filter((x) => x.id !== G.ultimaLec)); G.ultimaLec = l.id;
    const S = { l, visible: true };
    G.estado = S; G.bloqueo = true;
    montar({ titulo: T('j_memoria'), sub: A.TL(l.titulo), instr: T('j_memoria_mira', { n: 5 }) });
    G.base = (ctx) => { if (S.visible) A.pintarModelo(ctx, l, { hasta: l.pasos.length - 1, estilo: 'final', s: G.s, fundidoGuias: 0 }); else if (S.comparar) S.comparar(ctx); };
    const cuenta = $('#jg-cuenta');
    let n = 5;
    const tic = () => {
      if (G.id !== 'memoria') return;
      if (n > 0) { cuenta.textContent = n; cuenta.hidden = false; cuenta.classList.remove('late'); void cuenta.offsetWidth; cuenta.classList.add('late'); $('#jg-instr').innerHTML = T('j_memoria_mira', { n }); n--; A.sonar('tap'); despues(1000, tic); return; }
      cuenta.hidden = true; S.visible = false; G.bloqueo = false; dibujarBase();
      montar({ titulo: T('j_memoria'), sub: A.TL(l.titulo), instr: T('j_memoria_dibuja'), herr: herrLapiz(), botones: `<button type="button" class="btn primario" data-jg="comprobar">${T('comprobar')}</button>` });
    };
    tic();
    capturaLibre();
    const bajar = G.alBajar;
    G.alBajar = (p) => { if (!G.bloqueo) bajar(p); };
    G.comprobar = () => {
      const mios = puntosMios();
      if (mios.length < 10) { nota(T('j_memoria_dibuja'), 'pista'); return; }
      G.bloqueo = true;
      const modelo = A.remuestrear(lineasDe(l), 8);
      const pts = A.parecidoEntre(modelo, mios);
      // El modelo aparece encima, encajado en la caja de tu dibujo, para comparar.
      const cm = A.TR.caja(lineasDe(l)), cu = A.TR.caja(G.trazos.map((t) => t.pts));
      const k = Math.max(cu.w, cu.h) / Math.max(cm.w, cm.h);
      S.comparar = (ctx) => {
        ctx.save(); ctx.translate(cu.x0 + cu.w / 2 - (cm.x0 + cm.w / 2) * k, cu.y0 + cu.h / 2 - (cm.y0 + cm.h / 2) * k); ctx.scale(k, k);
        A.pintarTrazos(ctx, lineasDe(l), A.COL.acento, 6 / k, null, 0.45); ctx.restore();
      };
      dibujarBase();
      nota(`${pts} / 100`, pts >= 60 ? 'ok' : 'pista', 1600);
      despues(1700, () => fin(pts));
    };
  }

  // ---------- 4. Completa la simetría ----------
  let simetricas = null;
  function leccionesSimetricas() {
    if (simetricas) return simetricas;
    simetricas = [];
    for (const l of A.LECS) {
      if (l.tipo === 'lamina' || l.nivel > 5 || l.cat === 'fundamentos') continue;
      const lin = lineasDe(l); if (!lin.length) continue;
      const pts = A.remuestrear(lin, 10), c = A.TR.caja(lin), cx = c.x0 + c.w / 2;
      const rej = A.rejillaDe(pts, 14);
      const ok = pts.filter(([x, y]) => A.hayCerca(rej, 2 * cx - x, y, 14)).length / pts.length;
      if (ok >= 0.9 && c.w > 300) simetricas.push({ l, cx });
    }
    return simetricas;
  }
  function juegoSimetria() {
    const lista = leccionesSimetricas().filter((x) => x.l.id !== G.ultimaLec);
    const { l, cx } = azar(lista); G.ultimaLec = l.id;
    const lineas = lineasDe(l);
    const objetivo = A.remuestrear(lineas, 6).filter(([x]) => x > cx + 6);
    const S = { l, cx, objetivo, revelar: 0 };
    G.estado = S;
    montar({ titulo: T('j_simetria'), sub: A.TL(l.titulo), instr: T('j_simetria_instr'), herr: herrLapiz(), botones: `<button type="button" class="btn primario" data-jg="comprobar">${T('comprobar')}</button>` });
    G.base = (ctx) => {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cx, 1000); ctx.clip(); A.pintarTrazos(ctx, lineas, A.COL.tinta, 6); ctx.restore();
      if (S.revelar) { ctx.save(); ctx.beginPath(); ctx.rect(cx, 0, 1000 - cx, 1000); ctx.clip(); A.pintarTrazos(ctx, lineas, A.COL.acento, 6, null, 0.5 * S.revelar); ctx.restore(); }
      A.pintarTrazos(ctx, [[[cx, 30], [cx, 970]]], A.COL.acento, 3, [14, 10], 0.8);
    };
    capturaLibre();
    const bajar = G.alBajar;
    G.alBajar = (p) => { if (!G.bloqueo) bajar(p); };
    G.comprobar = () => {
      const mios = puntosMios();
      if (mios.length < 10) { nota(T('j_simetria_instr'), 'pista'); return; }
      G.bloqueo = true;
      const tol = 30, rm = A.rejillaDe(mios, tol), ro = A.rejillaDe(objetivo, tol);
      const cub = objetivo.filter(([x, y]) => A.hayCerca(rm, x, y, tol)).length / objetivo.length;
      const prec = mios.filter(([x, y]) => A.hayCerca(ro, x, y, tol * 1.5)).length / mios.length;
      const pts = Math.round(100 * A.clamp(cub * 0.65 + prec * 0.35, 0, 1));
      const t0 = performance.now();
      const anim = () => { S.revelar = A.clamp((performance.now() - t0) / 700, 0, 1); dibujarBase(); if (S.revelar < 1) requestAnimationFrame(anim); };
      requestAnimationFrame(anim);
      nota(`${pts} / 100`, pts >= 60 ? 'ok' : 'pista', 1600);
      despues(1700, () => fin(pts));
    };
  }

  // ---------- 5. Caleidoscopio ----------
  function juegoCaleido() {
    const S = { n: G.gajos || 6 };
    G.estado = S;
    const extra = () => `<div class="segmentado" role="radiogroup" aria-label="${T('gajos')}">${[4, 6, 8].map((n) => `<button type="button" role="radio" aria-checked="${n === S.n}" data-jg="gajos-${n}">${n}</button>`).join('')}</div>`;
    montar({
      titulo: T('j_caleido'), instr: T('j_caleido_instr'), extra: extra(),
      herr: herrLapiz() + `<button type="button" class="herr" data-jg="borrar" title="${T('borrar_todo')}" aria-label="${T('borrar_todo')}">${SVG_PAPELERA}</button>`,
      botones: `<button type="button" class="btn primario" data-jg="guardar">${T('guardar')}</button>`,
    });
    G.base = (ctx) => {
      ctx.save(); ctx.strokeStyle = '#e4dacb'; ctx.lineWidth = 2; ctx.setLineDash([8, 10]);
      for (let k = 0; k < S.n; k++) { const a = (k / S.n) * Math.PI * 2 - Math.PI / 2; ctx.beginPath(); ctx.moveTo(500, 500); ctx.lineTo(500 + 480 * Math.cos(a), 500 + 480 * Math.sin(a)); ctx.stroke(); }
      ctx.setLineDash([]); ctx.beginPath(); ctx.arc(500, 500, 478, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    };
    const copias = (t) => {
      const out = [];
      for (let k = 0; k < S.n; k++) {
        const ang = (360 / S.n) * k;
        out.push({ ...t, pts: A.TR.rotar([t.pts], ang, 500, 500)[0] });
        out.push({ ...t, pts: A.TR.rotar([t.pts.map(([x, y]) => [1000 - x, y])], ang, 500, 500)[0] });
      }
      return out;
    };
    G.arriba = (ctx) => A.pintarMios(ctx, G.trazos.flatMap(copias));
    S.cambiar = (n) => { S.n = G.gajos = n; $('#jg-extra').innerHTML = extra(); dibujarBase(); dibujarArriba(); };
    capturaLibre();
    G.guardar = async () => {
      if (!G.trazos.length) { nota(T('j_caleido_instr'), 'pista'); return; }
      const img = imagen(1000, (ctx) => { G.base(ctx); A.pintarMios(ctx, G.trazos.flatMap(copias)); });
      await A.guardarObra({ leccion: 'caleidoscopio', titulo: T('j_caleido'), tipo: 'creativo', img });
      fin(null, T('guardado_cuaderno'), img);
    };
  }
  // Imagen (JPEG) de un dibujo en el espacio del modelo.
  function imagen(lado, pintar) {
    const k = lado / Math.max(G.W, G.H), cv = document.createElement('canvas');
    cv.width = Math.round(G.W * k); cv.height = Math.round(G.H * k);
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(k, 0, 0, k, 0, 0); pintar(ctx);
    return cv.toDataURL('image/jpeg', 0.9);
  }

  // ---------- Reto creativo: lienzo libre sobre tu dibujo ----------
  function creativo({ leccion, base, reto }) {
    A.cerrarDialogo(); limpiar();
    G.id = 'creativo'; G.trazos = []; G.bloqueo = false; reiniciarManejadores();
    G.W = leccion.ancho || 1000; G.H = leccion.alto || 1000;
    A.mostrarVista('juego'); A.usarEscalaMuestra(() => G.s); A.sonar('abrir');
    montar({
      titulo: T('j_creativo'), sub: A.TL(leccion.titulo), instr: `${A.esc(T('reto_creativo_txt', { r: reto }))}`,
      herr: herrLapiz(), botones: `<button type="button" class="btn primario" data-jg="guardar">${T('guardar')}</button>`,
    });
    G.base = (ctx) => ctx.drawImage(base, 0, 0, G.W, G.H);
    capturaLibre();
    G.guardar = async () => {
      if (!G.trazos.length) { nota(T('j_creativo_instr'), 'pista'); return; }
      const img = imagen(1000, (ctx) => { G.base(ctx); A.pintarMios(ctx, G.trazos); });
      await A.guardarObra({ leccion: leccion.id, tipo: 'creativo', img });
      A.logro('creativo'); A.actividad();
      const r = A.ganarXP(15);
      G.bloqueo = true; A.sonar('fin'); A.confeti();
      A.abrirDialogo(`<div class="fin"><h2>${T('j_genial')}</h2><img class="fin-img" alt="" src="${img}">
        <p class="nota-panel">${T('guardado_cuaderno')}</p>
        <p class="xp-fin"><span class="xp">${T('xp_ganada', { n: r.n })}</span>${r.subio ? ` <span class="xp rango-nuevo">${T('nuevo_rango', { r: r.subio })}</span>` : ''}</p>
        <div class="botones columna"><button type="button" class="btn primario" data-jg="mas">${T('ir_inicio')}</button></div></div>`, 'dlg-fin');
    };
    requestAnimationFrame(ajustar);
  }

  // ---------- Abrir, salir y eventos ----------
  const JUEGOS = { puntos: juegoPuntos, pulso: juegoPulso, memoria: juegoMemoria, simetria: juegoSimetria, caleido: juegoCaleido };
  function reiniciarManejadores() { G.alBajar = G.alMover = G.alSoltar = null; G.base = G.arriba = null; G.comprobar = G.guardar = null; G.actual = null; G.estado = {}; }
  function limpiar() {
    G.timers.forEach(clearTimeout); G.timers = [];
    cancelAnimationFrame(G.raf); G.activo = null;
    $('#jg-cuenta').hidden = true; $('#jg-nota').hidden = true;
  }
  function abrir(id) {
    if (!JUEGOS[id]) return;
    A.cerrarDialogo(); limpiar();
    G.id = id; G.ultimo = id; G.trazos = []; G.bloqueo = false; G.W = 1000; G.H = 1000;
    reiniciarManejadores();
    A.mostrarVista('juego'); A.usarEscalaMuestra(() => G.s); A.sonar('abrir');
    JUEGOS[id]();
    requestAnimationFrame(ajustar);
  }
  function salir(silencioso = false) {
    if (!G.id) return;
    const eraJuego = LISTA.includes(G.id);
    limpiar(); G.id = null; A.usarEscalaMuestra(null); A.cerrarPopLapiz();
    if (!silencioso) { A.volverInicio(); if (eraJuego) requestAnimationFrame(() => $('#juegos')?.scrollIntoView({ block: 'center' })); }
  }
  function iniciar(api) {
    A = api;
    const c = $('#c-juego');
    c.addEventListener('pointerdown', (ev) => {
      if (!G.id || G.activo !== null) return;
      ev.preventDefault(); A.cerrarPopLapiz();
      G.activo = ev.pointerId;
      try { c.setPointerCapture(ev.pointerId); } catch { /* sin captura */ }
      G.alBajar?.(aModelo(ev));
    });
    c.addEventListener('pointermove', (ev) => {
      if (ev.pointerId !== G.activo) return;
      ev.preventDefault();
      const evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
      for (const e of evs.length ? evs : [ev]) G.alMover?.(aModelo(e));
    });
    const fin = (ev) => { if (ev.pointerId !== G.activo) return; G.activo = null; G.alSoltar?.(aModelo(ev)); };
    c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-jg], [data-accion="salir-juego"]'); if (!b) return;
      if (b.dataset.accion === 'salir-juego') { salir(); return; }
      const a = b.dataset.jg;
      if (a === 'deshacer') { if (!G.bloqueo && G.trazos.pop()) { A.sonar('deshacer'); dibujarArriba(); } }
      else if (a === 'borrar') { G.trazos = []; dibujarArriba(); A.sonar('deshacer'); }
      else if (a === 'comprobar') G.comprobar?.();
      else if (a === 'guardar') G.guardar?.();
      else if (a === 'otra') { A.cerrarDialogo(); abrir(G.ultimo); }
      else if (a === 'mas') { A.cerrarDialogo(); salir(); }
      else if (a.startsWith('gajos-')) G.estado.cambiar?.(+a.slice(6));
    });
  }
  window.JuegosDibujar = { LISTA, EMOJI, COLOR, iniciar, abrir, salir, creativo, ajustar, alCambiarLapiz: () => {}, _G: G };
})();

}).apply(this, typeof window !== 'undefined' && window.__relojJuego ? window.__relojJuego : [globalThis.setTimeout, globalThis.clearTimeout, globalThis.setInterval, globalThis.clearInterval, globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.performance]);
