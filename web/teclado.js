// teclado.js - Despachador global de teclado por seccion, salida y overlay de ayuda.
// Se carga despues de estado.js y antes que los etapa*.js.

const Teclado = {
  mapas: {},

  // Registra el mapa de teclas de una seccion. El ultimo registro gana,
  // por lo que re-registrar una seccion reemplaza su mapa (desregistro implicito).
  registrar: function (nombreSeccion, mapa) {
    this.mapas[nombreSeccion] = mapa;
  },

  desregistrar: function (nombreSeccion) {
    delete this.mapas[nombreSeccion];
  }
};

// Devuelve true cuando el evento se origino en un campo de entrada de texto,
// cuyo teclado nativo no debe secuestrarse.
function esEntradaDeTexto(destino) {
  return !!(destino && destino.closest && destino.closest('input, textarea, select'));
}

function alternarAyuda() {
  document.getElementById('ayuda').classList.toggle('oculto');
}

document.addEventListener('keydown', function (e) {
  const ayuda = document.getElementById('ayuda');
  const ayudaAbierta = !ayuda.classList.contains('oculto');

  // F1 abre/cierra la ayuda y bloquea la ayuda nativa del navegador.
  if (e.key === 'F1') {
    e.preventDefault();
    alternarAyuda();
    return;
  }

  // Esc: con la ayuda abierta solo la cierra; si no, confirma la salida.
  if (e.key === 'Escape') {
    if (ayudaAbierta) {
      alternarAyuda();
      return;
    }
    if (window.confirm('¿Querés salir del programa realmente?')) {
      window.close();
      // window.close() puede estar bloqueado por el navegador: si la pestana
      // sigue abierta, se informa manualmente.
      window.setTimeout(function () {
        window.alert('El navegador no permitió cerrar la pestaña. Cerrala manualmente.');
      }, 150);
    }
    return;
  }

  // "h" abre/cierra la ayuda salvo cuando se esta escribiendo texto.
  if ((e.key === 'h' || e.key === 'H') && !esEntradaDeTexto(e.target)) {
    alternarAyuda();
    return;
  }

  // Con la ayuda abierta o el foco en un campo de texto, no se despachan acciones.
  if (ayudaAbierta || esEntradaDeTexto(e.target)) {
    return;
  }

  const mapa = Teclado.mapas[estado.etapaActual];
  if (mapa && Object.prototype.hasOwnProperty.call(mapa, e.key)) {
    // Flechas y espacio: se evita el scroll/desplazamiento nativo de la pagina
    // solo cuando el foco no esta en un control de formulario (los botones
    // conservan su activacion nativa con espacio y Enter).
    if (e.key.indexOf('Arrow') === 0 || e.key === ' ') {
      e.preventDefault();
    }
    if (typeof mapa[e.key] === 'function') {
      mapa[e.key](e);
    }
  }
});
