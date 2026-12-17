// Solo para la versión web de pruebas (GitHub Pages, para probar en el móvil o la tableta). Nunca entra en el
// paquete de YouTube Playables (construir.js lo comprueba), donde el progreso se guarda solo con ytgame.game.saveData.
// Guarda la partida en el propio dispositivo y usa el idioma del navegador.
'use strict';
(() => {
  const CLAVE = 'suco-dibujar-playable-demo';
  const demo = {
    idioma: navigator.language || 'es',
    cargar() { try { return localStorage.getItem(CLAVE) || ''; } catch { return ''; } },
    guardar(s) { try { localStorage.setItem(CLAVE, s); } catch { /* sin almacenamiento: la partida dura lo que la página */ } },
    alSalir: null, // plataforma-youtube.js pone aquí su guardado inmediato
  };
  window.SUCO_DEMO = demo;
  // Al cerrar la pestaña o pasar a otra app en el móvil se guarda al momento.
  const salir = () => { if (demo.alSalir) demo.alSalir(); };
  window.addEventListener('pagehide', salir);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') salir(); });
})();
