// estado.js - Estado global compartido entre etapas y cambio de seccion.
// Reemplaza el paso de listas entre las clases Stage* de la version original.

const estado = {
  etapaActual: 'portada',
  leGusta: [],
  noLeGusta: [],
  trabajo: [],
  proyecto: [],
  ocio: [],
  unAnio: [],
  sieteAnios: [],
  quinceAnios: []
};

// Oculta todas las secciones, muestra la pedida, actualiza el estado y
// emite el evento personalizado "seccioncambiada" para que cada etapa
// y el despachador de teclado sepan que handler activar.
function mostrarSeccion(id) {
  const secciones = document.querySelectorAll('main > section');
  secciones.forEach(function (seccion) {
    seccion.classList.toggle('activa', seccion.id === id);
  });
  estado.etapaActual = id;
  document.dispatchEvent(new CustomEvent('seccioncambiada', { detail: { id: id } }));
}

// Arranque de la aplicacion: la portada es la primera seccion visible.
mostrarSeccion('portada');
