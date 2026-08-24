// etapa3.js - Tercera etapa: tres listas (Trabajo / Proyecto de vida /
// Pasatiempo) que se arrastran a la linea de tiempo "En 1 año", "En 7 años"
// y "En 15 años", apilando miniaturas circulares dentro de los circulos.

(function () {
  'use strict';

  // Orden de columnas y de las claves de estado asociadas.
  const CLAVES_LISTA = ['trabajo', 'proyecto', 'ocio'];
  const CONTADORES = {
    unAnio: 'contador-1',
    sieteAnios: 'contador-7',
    quinceAnios: 'contador-15'
  };
  const PILAS = {
    unAnio: 'pila-1',
    sieteAnios: 'pila-7',
    quinceAnios: 'pila-15'
  };

  let iniciada = false;
  let finalizada = false;
  let indiceListaActiva = 0;
  let selecciones = [0, 0, 0];

  document.addEventListener('seccioncambiada', function (e) {
    if (e.detail && e.detail.id === 'etapa3' && !iniciada) {
      iniciar();
    }
  });

  function iniciar() {
    iniciada = true;
    finalizada = false;
    indiceListaActiva = 0;
    selecciones = [0, 0, 0];
    poblarListas();
    configurarDropzones();
    actualizarContadores();

    if (totalItems() === 0) {
      // Sin items para la linea de tiempo: se avanza directamente.
      finalizar();
      return;
    }

    Teclado.registrar('etapa3', {
      'ArrowLeft': function () { cambiarLista(-1); },
      'ArrowRight': function () { cambiarLista(1); },
      'ArrowUp': function () { moverSeleccion(-1); },
      'ArrowDown': function () { moverSeleccion(1); },
      '1': function () { asignarSeleccion('unAnio'); },
      '2': function () { asignarSeleccion('sieteAnios'); },
      '3': function () { asignarSeleccion('quinceAnios'); }
    });
    resaltarListaActiva();
    pintarSeleccion();
  }

  function poblarListas() {
    CLAVES_LISTA.forEach(function (clave) {
      const ul = document.getElementById('lista-' + clave);
      ul.textContent = '';
      estado[clave].forEach(function (nombre) {
        const oficio = estado.leGusta.find(function (o) {
          return o.nombre_profesion === nombre;
        });
        const li = document.createElement('li');
        li.draggable = true;
        li.dataset.nombre = nombre;
        li.dataset.origen = clave;

        if (oficio) {
          li.dataset.id = String(oficio.id);
          const mini = document.createElement('img');
          mini.className = 'miniatura';
          mini.src = 'img/Oficios/small/' + oficio.id + '.png';
          mini.alt = '';
          li.appendChild(mini);
        }

        const etiqueta = document.createElement('span');
        etiqueta.textContent = nombre;
        li.appendChild(etiqueta);

        li.addEventListener('dragstart', function (e) {
          document.body.classList.add('arrastrando');
          e.dataTransfer.setData('text/plain', li.dataset.id);
          e.dataTransfer.effectAllowed = 'move';
        });
        li.addEventListener('dragend', function () {
          document.body.classList.remove('arrastrando');
        });

        ul.appendChild(li);
      });
    });
  }

  function configurarDropzones() {
    soltarEn('circulo-1', 'unAnio');
    soltarEn('circulo-7', 'sieteAnios');
    soltarEn('circulo-15', 'quinceAnios');
  }

  function soltarEn(idCirculo, destino) {
    const circulo = document.getElementById(idCirculo);
    circulo.addEventListener('dragover', function (e) {
      e.preventDefault();
      circulo.classList.add('over');
    });
    circulo.addEventListener('dragleave', function () {
      circulo.classList.remove('over');
    });
    circulo.addEventListener('drop', function (e) {
      e.preventDefault();
      circulo.classList.remove('over');
      document.body.classList.remove('arrastrando');
      const id = e.dataTransfer.getData('text/plain');
      const li = buscarItem(id);
      if (li) {
        asignar(li, destino);
      }
    });
  }

  function buscarItem(id) {
    let encontrado = null;
    CLAVES_LISTA.forEach(function (clave) {
      const li = document.getElementById('lista-' + clave).querySelector('li[data-id="' + id + '"]');
      if (li && !encontrado) {
        encontrado = li;
      }
    });
    return encontrado;
  }

  function totalItems() {
    return CLAVES_LISTA.reduce(function (suma, clave) {
      return suma + document.getElementById('lista-' + clave).children.length;
    }, 0);
  }

  // --- Acciones (compartidas por drag & drop y teclado). ---

  function asignarSeleccion(destino) {
    const clave = CLAVES_LISTA[indiceListaActiva];
    const items = document.getElementById('lista-' + clave).children;
    const li = items[selecciones[indiceListaActiva]];
    if (li) {
      asignar(li, destino);
    }
  }

  function asignar(li, destino) {
    if (finalizada) {
      return;
    }
    const nombre = li.dataset.nombre;
    const claveOrigen = li.dataset.origen;

    // El estado de origen (trabajo/proyecto/ocio) se conserva para la etapa 4,
    // igual que en el original: solo se quita el item de la lista visible.
    estado[destino].push(nombre);
    li.remove();
    actualizarContador(destino);
    apilarMiniatura(destino, li.dataset.id, nombre);

    if (totalItems() === 0) {
      finalizar();
    } else {
      const indiceOrigen = CLAVES_LISTA.indexOf(claveOrigen);
      const restantes = document.getElementById('lista-' + claveOrigen).children.length;
      selecciones[indiceOrigen] = Math.max(0, Math.min(selecciones[indiceOrigen], restantes - 1));
      pintarSeleccion();
    }
  }

  function actualizarContadores() {
    Object.keys(CONTADORES).forEach(function (destino) {
      actualizarContador(destino);
    });
  }

  function actualizarContador(destino) {
    document.getElementById(CONTADORES[destino]).textContent =
      '(' + estado[destino].length + ')';
  }

  function apilarMiniatura(destino, id, nombre) {
    const pila = document.getElementById(PILAS[destino]);
    const img = document.createElement('img');
    img.src = 'img/Oficios/small/' + id + '.png';
    img.alt = nombre;
    img.title = nombre;
    pila.appendChild(img);
  }

  // --- Navegacion por teclado. ---

  function cambiarLista(delta) {
    indiceListaActiva = Math.max(
      0,
      Math.min(CLAVES_LISTA.length - 1, indiceListaActiva + delta)
    );
    resaltarListaActiva();
    pintarSeleccion();
  }

  function resaltarListaActiva() {
    CLAVES_LISTA.forEach(function (clave, i) {
      document.getElementById('col-' + clave).classList.toggle(
        'lista-activa',
        i === indiceListaActiva
      );
    });
  }

  function pintarSeleccion() {
    CLAVES_LISTA.forEach(function (clave, i) {
      const items = document.getElementById('lista-' + clave).children;
      for (let j = 0; j < items.length; j++) {
        items[j].classList.toggle(
          'seleccionado',
          i === indiceListaActiva && j === selecciones[i]
        );
      }
      const seleccionado = items[selecciones[i]];
      if (seleccionado) {
        seleccionado.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function moverSeleccion(delta) {
    const items = document.getElementById('lista-' + CLAVES_LISTA[indiceListaActiva]).children;
    if (items.length === 0) {
      return;
    }
    const i = indiceListaActiva;
    selecciones[i] = Math.max(0, Math.min(items.length - 1, selecciones[i] + delta));
    pintarSeleccion();
  }

  // --- Fin de etapa. ---

  function finalizar() {
    finalizada = true;
    Teclado.desregistrar('etapa3');
    document.body.classList.add('esperando');
    document.getElementById('panel-juego3').classList.add('oculto');

    const fin = document.getElementById('fin-etapa3');
    fin.textContent = '';
    const imagen = document.createElement('img');
    imagen.src = 'img/gusta.png';
    imagen.alt = '';
    const parrafo = document.createElement('p');
    parrafo.className = 'fin-mensaje';
    parrafo.textContent = 'Finalizamos! Aguardá que procesemos tus gustos!';
    fin.appendChild(imagen);
    fin.appendChild(parrafo);
    fin.classList.remove('oculto');

    window.setTimeout(function () {
      document.body.classList.remove('esperando');
      mostrarSeccion('etapa4');
    }, 3000);
  }
})();
