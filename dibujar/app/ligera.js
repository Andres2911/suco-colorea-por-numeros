;(function (setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance) {
// SUCO · Aprende a Dibujar — versión «esencial» de las lecciones con muchos trazos (para pantallas pequeñas).
// Cada paso se queda con las pocas líneas que construyen la forma (p.d) y el resto pasa a ser detalle fino (p.det),
// que la app enseña ya dibujado en suave: se traza menos y el dibujo terminado no pierde riqueza.
// Los pasos conservan su número y su texto, así que los borradores valen para las dos versiones.
'use strict';
(function (raiz) {
  const T = (typeof module !== 'undefined' && module.exports) ? require('./trazos.js') : raiz.Trazos;
  const MAX_TRAZOS = 12;      // como mucho, por paso
  const DENSA_PASO = 24;      // un paso con más trazos que estos cansa en un móvil
  const DENSA_TOTAL = 90;
  const MIN_TRAZOS = 6;       // un paso de una sola marca no enseña nada
  const CERCA = [9, 22];      // una línea a menos de esto de otra ya elegida no aporta forma nueva (según lo grande que sea el paso)
  const UNION = 16;           // extremos a esta distancia se unen si la línea sigue en la misma dirección

  const conTinta = (l) => (l.pasos || []).filter((p) => p.d && p.d.length && p.tipo !== 'guia' && !p.borrar);
  const trazosDe = (l) => conTinta(l).reduce((s, p) => s + p.d.length, 0);
  function esDensa(l) {
    if (l.tipo === 'lamina' || !l.pasos) return false;
    return trazosDe(l) > DENSA_TOTAL || conTinta(l).some((p) => p.d.length > DENSA_PASO);
  }

  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  // Dirección de salida por el final del trazo (en radianes), mirando unos puntos hacia atrás.
  function salida(t) {
    const b = t[t.length - 1]; let a = t[0];
    for (let i = t.length - 2; i >= 0; i--) { a = t[i]; if (d2(a, b) > 225) break; }
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  }
  const inverso = (t) => t.slice().reverse();
  // Une trazos que se continúan: menos veces que levantar el lápiz para la misma línea.
  function unir(d) {
    const ts = d.map((t) => t.slice());
    for (let cambio = true; cambio;) {
      cambio = false;
      busca: for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        for (const [a, b] of [[ts[i], ts[j]], [ts[i], inverso(ts[j])], [inverso(ts[i]), ts[j]], [inverso(ts[i]), inverso(ts[j])]]) {
          if (a.length < 2 || b.length < 2 || d2(a[a.length - 1], b[0]) > UNION * UNION) continue;
          let g = Math.abs(salida(a) - (salida(inverso(b)) + Math.PI)) % (Math.PI * 2);
          if (g > Math.PI) g = Math.PI * 2 - g;
          if (g > 0.7) continue;
          ts[i] = a.concat(b); ts.splice(j, 1); cambio = true; break busca;
        }
      }
    }
    return ts;
  }

  // Elige, uno a uno, el trazo que más forma nueva añade (recorrido que no está ya junto a otro elegido).
  // «patron»: texturas repetidas de las lecciones por código (puntos, escamas, pelo, rayado): se hacen unas cuantas
  // marcas seguidas para aprender el gesto, en vez de marcas sueltas repartidas por todo el dibujo.
  function elegir(d, patron) {
    const cj = T.caja(d), cerca = Math.max(CERCA[0], Math.min(CERCA[1], Math.hypot(cj.w, cj.h) / 25)), minimo = cerca * 1.9;
    const elegidos = new Set(), R2 = cerca * cerca;
    const largos = d.map((t) => T.longitud(t));
    const cortos = d.map((_, i) => i).filter((i) => largos[i] < 75);
    if (patron && cortos.length > 30) {
      const largas = d.map((_, i) => i).filter((i) => largos[i] >= 75).sort((a, b) => largos[b] - largos[a]).slice(0, MAX_TRAZOS);
      [...largas, ...cortos.slice(0, MAX_TRAZOS)].forEach((i) => elegidos.add(i));
      return elegidos;
    }
    const pts = d.map((t) => {
      const largo = T.longitud(t), n = Math.max(2, Math.round(largo / 8)), out = [];
      let acc = 0, k = 0;
      for (let i = 1; i < t.length; i++) {
        const s = Math.sqrt(d2(t[i - 1], t[i]));
        while (s && k < n && acc + s >= (k * largo) / (n - 1) - 1e-6) { const f = ((k * largo) / (n - 1) - acc) / s; out.push([t[i - 1][0] + (t[i][0] - t[i - 1][0]) * f, t[i - 1][1] + (t[i][1] - t[i - 1][1]) * f]); k++; }
        acc += s;
      }
      return { paso: largo / n, pts: out };
    });
    while (elegidos.size < MAX_TRAZOS) {
      let mejor = -1, mg = 0;
      pts.forEach((q, i) => { if (elegidos.has(i)) return; const g = q.pts.length * q.paso; if (g > mg) { mg = g; mejor = i; } });
      if (mejor < 0 || (mg < minimo && elegidos.size >= MIN_TRAZOS)) break;
      elegidos.add(mejor);
      const t = d[mejor];
      pts.forEach((q, i) => {
        if (elegidos.has(i)) return;
        q.pts = q.pts.filter((p) => { for (let k = 1; k < t.length; k++) if (segmento2(p, t[k - 1], t[k]) < R2) return false; return true; });
      });
    }
    return elegidos;
  }
  function segmento2(p, a, b) {
    const x = b[0] - a[0], y = b[1] - a[1], n = x * x + y * y;
    const u = n ? Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / n)) : 0;
    return (p[0] - a[0] - x * u) ** 2 + (p[1] - a[1] - y * u) ** 2;
  }

  const cache = new Map();
  function aligerar(l) {
    if (cache.has(l.id)) return cache.get(l.id);
    const o = { ...l, ligera: true, pasos: l.pasos.map((p) => {
      if (p.borrar || p.tipo === 'guia' || !p.d || p.d.length <= MAX_TRAZOS) return p;
      const d = unir(p.d), si = elegir(d, !l.ilustrada);
      return { ...p, d: d.filter((_, i) => si.has(i)), det: d.filter((_, i) => !si.has(i)) };
    }) };
    cache.set(l.id, o);
    return o;
  }

  const API = { esDensa, aligerar, trazosDe, MAX_TRAZOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else raiz.Ligera = API;
})(typeof window !== 'undefined' ? window : globalThis);

}).apply(this, typeof window !== 'undefined' && window.__relojJuego ? window.__relojJuego : [globalThis.setTimeout, globalThis.clearTimeout, globalThis.setInterval, globalThis.clearInterval, globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.performance]);
