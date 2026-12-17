;(function (setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance) {
// Motor de trazos de «Aprende a Dibujar».
// Cada dibujo se describe con trazos: listas de puntos [x, y] en un lienzo de 1000 × 1000.
// Las ayudas (círculo, elipse, curva suave, ruta SVG…) devuelven SIEMPRE una lista de trazos,
// para poder combinarlas con «...» al escribir las lecciones.
// Funciona igual en el navegador y en Node (para las comprobaciones automáticas).
'use strict';
(function (raiz) {
  const PASO = 4; // separación aproximada entre puntos de un trazo (unidades del lienzo)
  const rad = (g) => (g * Math.PI) / 180;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const r1 = (v) => Math.round(v * 10) / 10;

  // Rellena el tramo a→b con puntos cada PASO unidades.
  function tramo(out, a, b) {
    const n = Math.max(1, Math.ceil(dist(a, b) / PASO));
    for (let i = 1; i <= n; i++) out.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  }
  function bezier(out, p0, p1, p2, p3) {
    const largo = dist(p0, p1) + dist(p1, p2) + dist(p2, p3);
    const n = Math.max(2, Math.ceil(largo / PASO));
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
  }
  const limpiar = (t) => t.map((p) => [r1(p[0]), r1(p[1])]);

  // ---------- Primitivas ----------
  const linea = (x1, y1, x2, y2) => { const t = [[x1, y1]]; tramo(t, [x1, y1], [x2, y2]); return [limpiar(t)]; };
  // Polilínea: poli(x1, y1, x2, y2, …) · poli([…], true) la cierra.
  function poli(...a) {
    let cerrar = false;
    if (Array.isArray(a[0])) { cerrar = !!a[1]; a = a[0]; }
    const pts = [];
    for (let i = 0; i < a.length; i += 2) pts.push([a[i], a[i + 1]]);
    if (cerrar) pts.push(pts[0]);
    const t = [pts[0]];
    for (let i = 1; i < pts.length; i++) tramo(t, pts[i - 1], pts[i]);
    return [limpiar(t)];
  }
  // Arco de elipse. Ángulos en grados: 0 = derecha, 90 = abajo (sentido de las agujas del reloj).
  function elipse(cx, cy, rx, ry, rot = 0, a0 = -90, a1 = 270) {
    const largo = (Math.abs(a1 - a0) / 360) * Math.PI * (rx + ry);
    const n = Math.max(6, Math.ceil(largo / PASO));
    const c = Math.cos(rad(rot)), s = Math.sin(rad(rot));
    const t = [];
    for (let i = 0; i <= n; i++) {
      const a = rad(a0 + ((a1 - a0) * i) / n);
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      t.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return [limpiar(t)];
  }
  const circulo = (cx, cy, r, a0 = -90, a1 = 270) => elipse(cx, cy, r, r, 0, a0, a1);

  // Curva suave (Catmull-Rom) que pasa por los puntos: suave(x1, y1, x2, y2, …) · suave([…], true) cerrada.
  function suave(...a) {
    let cerrar = false, tension = 0.5;
    if (Array.isArray(a[0])) { cerrar = !!a[1]; if (typeof a[2] === 'number') tension = a[2]; a = a[0]; }
    const p = [];
    for (let i = 0; i < a.length; i += 2) p.push([a[i], a[i + 1]]);
    const n = p.length;
    if (n < 3) return poli(a);
    const P = (i) => (cerrar ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
    const t = [p[0]];
    const segs = cerrar ? n : n - 1;
    const k = tension / 3 * 2; // 0.5 → tangentes de Catmull-Rom clásicas
    for (let i = 0; i < segs; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2];
      const c2 = [p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2];
      bezier(t, p1, c1, c2, p2);
    }
    return [limpiar(t)];
  }

  // Ruta con la sintaxis de SVG (M L H V C S Q T Z, absolutas y relativas). Cada M empieza un trazo nuevo.
  function ruta(d) {
    const tok = d.match(/[MLHVCSQTZmlhvcsqtz]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
    const trazos = [];
    let i = 0, cmd = null, cur = [0, 0], ini = [0, 0], t = null, ctl = null, ctlQ = null;
    const num = () => parseFloat(tok[i++]);
    const esNum = () => i < tok.length && !/[A-Za-z]/.test(tok[i]);
    while (i < tok.length) {
      if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
      const ox = rel ? cur[0] : 0, oy = rel ? cur[1] : 0;
      if (C === 'Z') {
        if (t) { tramo(t, cur, ini); cur = ini.slice(); }
        ctl = ctlQ = null;
        continue;
      }
      if (!esNum()) { i++; continue; }
      if (C === 'M') {
        cur = [ox + num(), oy + num()]; ini = cur.slice();
        if (t && t.length > 1) trazos.push(limpiar(t));
        t = [cur.slice()];
        cmd = rel ? 'l' : 'L';
        ctl = ctlQ = null;
      } else if (C === 'L') { const p = [ox + num(), oy + num()]; tramo(t, cur, p); cur = p; ctl = ctlQ = null; }
      else if (C === 'H') { const p = [(rel ? cur[0] : 0) + num(), cur[1]]; tramo(t, cur, p); cur = p; ctl = ctlQ = null; }
      else if (C === 'V') { const p = [cur[0], (rel ? cur[1] : 0) + num()]; tramo(t, cur, p); cur = p; ctl = ctlQ = null; }
      else if (C === 'C' || C === 'S') {
        let c1;
        if (C === 'C') c1 = [ox + num(), oy + num()];
        else c1 = ctl ? [2 * cur[0] - ctl[0], 2 * cur[1] - ctl[1]] : cur.slice();
        const c2 = [ox + num(), oy + num()], p = [ox + num(), oy + num()];
        bezier(t, cur, c1, c2, p); ctl = c2; ctlQ = null; cur = p;
      } else if (C === 'Q' || C === 'T') {
        let q;
        if (C === 'Q') q = [ox + num(), oy + num()];
        else q = ctlQ ? [2 * cur[0] - ctlQ[0], 2 * cur[1] - ctlQ[1]] : cur.slice();
        const p = [ox + num(), oy + num()];
        const c1 = [cur[0] + (2 / 3) * (q[0] - cur[0]), cur[1] + (2 / 3) * (q[1] - cur[1])];
        const c2 = [p[0] + (2 / 3) * (q[0] - p[0]), p[1] + (2 / 3) * (q[1] - p[1])];
        bezier(t, cur, c1, c2, p); ctlQ = q; ctl = null; cur = p;
      } else i++;
    }
    if (t && t.length > 1) trazos.push(limpiar(t));
    return trazos;
  }

  // Curva paramétrica: f(t) → [x, y] con t de t0 a t1.
  function param(f, t0 = 0, t1 = 1, n = 200) {
    const t = [];
    for (let i = 0; i <= n; i++) t.push(f(t0 + ((t1 - t0) * i) / n));
    return [limpiar(t)];
  }
  // Espiral de Arquímedes desde el centro hacia fuera (vueltas, radio final).
  const espiral = (cx, cy, rFin, vueltas = 3, a0 = 0, sentido = 1) =>
    param((u) => { const a = rad(a0) + sentido * u * vueltas * 2 * Math.PI; return [cx + Math.cos(a) * rFin * u, cy + Math.sin(a) * rFin * u]; }, 0, 1, Math.ceil(vueltas * 90));
  const rect = (x0, y0, x1, y1) => poli([x0, y0, x1, y0, x1, y1, x0, y1], true);
  // Rectángulo de esquinas redondeadas.
  function capsula(x0, y0, x1, y1, r = Math.min(x1 - x0, y1 - y0) / 2) {
    return ruta(`M${x0 + r},${y0} L${x1 - r},${y0} Q${x1},${y0} ${x1},${y0 + r} L${x1},${y1 - r} Q${x1},${y1} ${x1 - r},${y1}`
      + ` L${x0 + r},${y1} Q${x0},${y1} ${x0},${y1 - r} L${x0},${y0 + r} Q${x0},${y0} ${x0 + r},${y0} Z`);
  }
  // Polígono regular de n lados (rot en grados; -90 = un vértice arriba).
  function poligono(cx, cy, r, n, rot = -90) {
    const a = [];
    for (let k = 0; k < n; k++) { const g = rad(rot + (360 * k) / n); a.push(cx + Math.cos(g) * r, cy + Math.sin(g) * r); }
    return poli(a, true);
  }
  function estrella(cx, cy, r, ri = r * 0.45, n = 5, rot = -90) {
    const a = [];
    for (let k = 0; k < n * 2; k++) { const g = rad(rot + (180 * k) / n), rr = k % 2 ? ri : r; a.push(cx + Math.cos(g) * rr, cy + Math.sin(g) * rr); }
    return poli(a, true);
  }
  // Contorno festoneado (nubes, copas de árbol, lana, centros de flor): n bultos alrededor de una elipse.
  function feston(cx, cy, rx, ry, n = 9, salida = 0.28, a0 = -90, a1 = 270) {
    let d = '';
    for (let k = 0; k <= n; k++) {
      const g = rad(a0 + ((a1 - a0) * k) / n);
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      if (k === 0) { d = `M${x},${y}`; continue; }
      const gm = rad(a0 + ((a1 - a0) * (k - 0.5)) / n);
      const f = 1 + salida * 2;
      d += ` Q${cx + Math.cos(gm) * rx * f},${cy + Math.sin(gm) * ry * f} ${x},${y}`;
    }
    return ruta(d);
  }
  // Hoja o pétalo en punta: de la base a la punta con dos curvas (ancho = abombado).
  function hoja(x0, y0, x1, y1, ancho = 0.35) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0;
    const nx = -dy * ancho, ny = dx * ancho;
    return ruta(`M${x0},${y0} Q${mx + nx},${my + ny} ${x1},${y1} Q${mx - nx},${my - ny} ${x0},${y0}`);
  }
  // Tubo: contorno cerrado de una línea gruesa que sigue una curva suave (colas, ramas, piernas, cuellos).
  // grosor puede ser un número o [inicio, fin] para que se estreche.
  function tubo(pts, grosor = 40, puntas = true) {
    const eje = suave(pts)[0];
    const [g0, g1] = Array.isArray(grosor) ? grosor : [grosor, grosor];
    let total = 0; const acum = [0];
    for (let i = 1; i < eje.length; i++) { total += dist(eje[i - 1], eje[i]); acum.push(total); }
    const izq = [], der = [];
    for (let i = 0; i < eje.length; i++) {
      const a = eje[Math.max(0, i - 1)], b = eje[Math.min(eje.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      const g = (g0 + (g1 - g0) * (acum[i] / (total || 1))) / 2;
      izq.push([eje[i][0] + nx * g, eje[i][1] + ny * g]);
      der.push([eje[i][0] - nx * g, eje[i][1] - ny * g]);
    }
    const t = izq.slice();
    const tapa = (centro, desde, hasta, r) => {
      const a0 = Math.atan2(desde[1] - centro[1], desde[0] - centro[0]);
      const pasos = Math.max(4, Math.ceil((Math.PI * r) / PASO));
      for (let k = 1; k <= pasos; k++) { const a = a0 - (Math.PI * k) / pasos; t.push([centro[0] + Math.cos(a) * r, centro[1] + Math.sin(a) * r]); }
    };
    const n = eje.length - 1;
    if (puntas && g1 > 2) tapa(eje[n], izq[n], der[n], g1 / 2); else tramo(t, izq[n], der[n]);
    for (let i = n; i >= 0; i--) t.push(der[i]);
    if (puntas && g0 > 2) tapa(eje[0], der[0], izq[0], g0 / 2); else tramo(t, der[0], izq[0]);
    return [limpiar(t)];
  }

  // Oculta las partes de unos trazos que quedan dentro de una o varias formas cerradas
  // (lo que tapa la cabeza, una rueda, una hoja…). Las formas pueden ser trazos o listas de trazos.
  function quitarDentro(trazos, ...formas) {
    const pols = formas.filter((f) => f && f.length && f[0] && f[0].length).flatMap((f) => (Array.isArray(f[0][0]) ? f : [f]));
    if (!pols.length) return trazos;
    const out = [];
    for (const t of trazos) {
      let actual = [];
      for (const p of t) {
        if (pols.some((pol) => dentro(pol, p[0], p[1]))) { if (actual.length > 1) out.push(actual); actual = []; }
        else actual.push(p);
      }
      if (actual.length > 1) out.push(actual);
    }
    return out;
  }
  // Lo contrario: deja solo lo que queda dentro de la forma (recortar un dibujo a un marco).
  function soloDentro(trazos, forma) {
    const pol = Array.isArray(forma[0][0]) ? forma[0] : forma;
    const out = [];
    for (const t of trazos) {
      let actual = [];
      for (const p of t) {
        if (dentro(pol, p[0], p[1])) actual.push(p);
        else { if (actual.length > 1) out.push(actual); actual = []; }
      }
      if (actual.length > 1) out.push(actual);
    }
    return out;
  }

  // ---------- Transformaciones (devuelven trazos nuevos) ----------
  const mapa = (trazos, f) => trazos.map((t) => t.map((p) => f(p)).map((p) => [r1(p[0]), r1(p[1])]));
  const mover = (trazos, dx, dy) => mapa(trazos, ([x, y]) => [x + dx, y + dy]);
  const escalar = (trazos, s, cx = 500, cy = 500, sy = s) => mapa(trazos, ([x, y]) => [cx + (x - cx) * s, cy + (y - cy) * sy]);
  function rotar(trazos, ang, cx = 500, cy = 500) {
    const c = Math.cos(rad(ang)), s = Math.sin(rad(ang));
    return mapa(trazos, ([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // Espejo respecto a la línea vertical x = x0 (para dibujos simétricos). El trazo se invierte para que siga fluyendo.
  const espejo = (trazos, x0 = 500) => mapa(trazos, ([x, y]) => [2 * x0 - x, y]);
  const espejoY = (trazos, y0 = 500) => mapa(trazos, ([x, y]) => [x, 2 * y0 - y]);
  // Simetría: el original y su espejo.
  const simetrico = (trazos, x0 = 500) => [...trazos, ...espejo(trazos, x0)];
  // n copias giradas alrededor de un centro (mandalas, pétalos, rayos).
  function radial(trazos, n, cx = 500, cy = 500, desfase = 0) {
    const out = [];
    for (let k = 0; k < n; k++) out.push(...rotar(trazos, desfase + (360 * k) / n, cx, cy));
    return out;
  }
  const invertir = (trazos) => trazos.map((t) => t.slice().reverse());

  // ---------- Sombreado ----------
  // Punto dentro de un polígono (regla par-impar).
  function dentro(poligono, x, y) {
    let d = false;
    for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
      const [xi, yi] = poligono[i], [xj, yj] = poligono[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
    }
    return d;
  }
  // Rayado: líneas paralelas (ángulo en grados, separación) dentro de una forma cerrada.
  // «filtro(x, y)» opcional decide qué partes se rayan (p. ej. solo el lado en sombra).
  // «margen» deja aire junto al contorno.
  function rayar(forma, ang = 45, sep = 18, filtro = null, margen = 6) {
    const pol = Array.isArray(forma[0][0]) ? forma[0] : forma;
    const xs = pol.map((p) => p[0]), ys = pol.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const R = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 2;
    const ux = Math.cos(rad(ang)), uy = Math.sin(rad(ang)), vx = -uy, vy = ux;
    const cerca = (x, y) => {
      if (margen <= 0) return false;
      for (let i = 0; i < pol.length; i += 2) if (Math.hypot(pol[i][0] - x, pol[i][1] - y) < margen) return true;
      return false;
    };
    const out = [];
    for (let o = -R + sep / 2; o <= R; o += sep) {
      let actual = null;
      for (let s = -R; s <= R; s += PASO) {
        const x = cx + ux * s + vx * o, y = cy + uy * s + vy * o;
        const ok = dentro(pol, x, y) && !cerca(x, y) && (!filtro || filtro(x, y));
        if (ok) { if (!actual) actual = []; actual.push([r1(x), r1(y)]); }
        else if (actual) { if (actual.length > 2) out.push(actual); actual = null; }
      }
      if (actual && actual.length > 2) out.push(actual);
    }
    return out;
  }
  // Punteado: pequeños círculos repartidos en una forma (para texturas).
  function punteado(forma, sep = 22, filtro = null, radio = 2.5) {
    const pol = Array.isArray(forma[0][0]) ? forma[0] : forma;
    const xs = pol.map((p) => p[0]), ys = pol.map((p) => p[1]);
    const out = [];
    let fila = 0;
    for (let y = Math.min(...ys) + sep / 2; y < Math.max(...ys); y += sep * 0.87, fila++) {
      for (let x = Math.min(...xs) + (fila % 2 ? sep / 2 : 0); x < Math.max(...xs); x += sep) {
        if (dentro(pol, x, y) && (!filtro || filtro(x, y))) out.push(...circulo(x, y, radio));
      }
    }
    return out;
  }

  // ---------- Utilidades de medida (para dibujar, animar y evaluar) ----------
  function longitud(t) { let l = 0; for (let i = 1; i < t.length; i++) l += dist(t[i - 1], t[i]); return l; }
  function caja(trazos) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const t of trazos) for (const [x, y] of t) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
  }

  const API = {
    PASO, linea, poli, elipse, circulo, suave, ruta, param, espiral, rect, capsula, poligono, estrella,
    feston, hoja, tubo, quitarDentro, soloDentro,
    mover, escalar, rotar, espejo, espejoY, simetrico, radial, invertir,
    rayar, punteado, dentro, longitud, caja, dist,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else raiz.Trazos = API;
})(typeof window !== 'undefined' ? window : globalThis);

}).apply(this, typeof window !== 'undefined' && window.__relojJuego ? window.__relojJuego : [globalThis.setTimeout, globalThis.clearTimeout, globalThis.setInterval, globalThis.clearInterval, globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.performance]);
