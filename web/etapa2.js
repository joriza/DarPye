// etapa2.js - Segunda etapa: clasificar los gustos en Trabajo / Proyecto de
// vida / Pasatiempo, o descartarlos con "Ya no me gusta" (tambien los quita
// del estado compartido, igual que el stage2.py original).

(function () {
  'use strict';

  let iniciada = false;
  let finalizada = false;
  let indiceSeleccion = 0;
  let descartados = 0;

  document.addEventListener('seccioncambiada', function (e) {
    if (e.detail && e.detail.id === 'etapa2' && !iniciada) {
      iniciar();
    }
  });

  function iniciar() {
    iniciada = true;
    finalizada = false;
    descartados = 0;
    indiceSeleccion = 0;
    poblarLista();
    configurarDropzones();
    actualizarContadores();
    seleccionar(0);
    Teclado.registrar('etapa2', {
      'ArrowUp': function () { moverSeleccion(-1); },
      'ArrowDown': function () { moverSeleccion(1); },
      '1': function () { categorizarSeleccion('trabajo'); },
      '2': function () { categorizarSeleccion('proyecto'); },
      '3': function () { categorizarSeleccion('ocio'); },
      '4': function () { categorizarSeleccion('descarte'); }
    });
  }

  function poblarLista() {
    const lista = document.getElementById('lista-gustos');
    lista.textContent = '';
    estado.leGusta.forEach(function (oficio) {
      const li = document.createElement('li');
      li.draggable = true;
      li.dataset.id = String(oficio.id);
      li.dataset.nombre = oficio.nombre_profesion;

      const mini = document.createElement('img');
      mini.className = 'miniatura';
      mini.src = 'img/Oficios/small/' + oficio.id + '.jpg';
      mini.alt = '';

      const nombre = document.createElement('span');
      nombre.textContent = oficio.nombre_profesion;

      li.appendChild(mini);
      li.appendChild(nombre);

      li.addEventListener('dragstart', function (e) {
        document.body.classList.add('arrastrando');
        e.dataTransfer.setData('text/plain', li.dataset.id);
        e.dataTransfer.effectAllowed = 'move';
        // La imagen fantasma del arrastre es la miniatura del oficio.
        e.dataTransfer.setDragImage(mini, mini.width / 2, mini.height / 2);
      });
      li.addEventListener('dragend', function () {
        document.body.classList.remove('arrastrando');
      });

      lista.appendChild(li);
    });
  }

  function configurarDropzones() {
    soltarEn('dz-trabajo', 'trabajo');
    soltarEn('dz-proyecto', 'proyecto');
    soltarEn('dz-pasatiempo', 'ocio');
    soltarEn('dz-ya-no', 'descarte');
  }

  function soltarEn(idDropzone, destino) {
    const dz = document.getElementById(idDropzone);
    dz.addEventListener('dragover', function (e) {
      e.preventDefault();
      dz.classList.add('over');
    });
    dz.addEventListener('dragleave', function () {
      dz.classList.remove('over');
    });
    dz.addEventListener('drop', function (e) {
      e.preventDefault();
      dz.classList.remove('over');
      document.body.classList.remove('arrastrando');
      const id = e.dataTransfer.getData('text/plain');
      categorizar(id, destino);
    });
  }

  // --- Acciones (compartidas por drag & drop y teclado). ---

  function categorizarSeleccion(destino) {
    const items = document.getElementById('lista-gustos').children;
    const li = items[indiceSeleccion];
    if (li) {
      categorizar(li.dataset.id, destino);
    }
  }

  function categorizar(id, destino) {
    if (finalizada) {
      return;
    }
    const lista = document.getElementById('lista-gustos');
    const li = lista.querySelector('li[data-id="' + id + '"]');
    if (!li) {
      return;
    }
    const nombre = li.dataset.nombre;

    if (destino === 'trabajo') {
      estado.trabajo.push(nombre);
    } else if (destino === 'proyecto') {
      estado.proyecto.push(nombre);
    } else if (destino === 'ocio') {
      estado.ocio.push(nombre);
    } else if (destino === 'descarte') {
      // Igual que el original: se elimina tambien del estado compartido.
      for (let i = 0; i < estado.leGusta.length; i++) {
        if (estado.leGusta[i].nombre_profesion === nombre) {
          estado.leGusta.splice(i, 1);
          break;
        }
      }
      descartados += 1;
    }

    li.remove();
    actualizarContadores();

    if (lista.children.length === 0) {
      finalizar();
    } else {
      indiceSeleccion = Math.min(indiceSeleccion, lista.children.length - 1);
      seleccionar(indiceSeleccion);
    }
  }

  function actualizarContadores() {
    document.getElementById('contador-trabajo').textContent = '(' + estado.trabajo.length + ')';
    document.getElementById('contador-proyecto').textContent = '(' + estado.proyecto.length + ')';
    document.getElementById('contador-pasatiempo').textContent = '(' + estado.ocio.length + ')';
    document.getElementById('contador-ya-no').textContent = '(' + descartados + ')';
  }

  // --- Navegacion por teclado. ---

  function seleccionar(i) {
    const items = document.getElementById('lista-gustos').children;
    for (let j = 0; j < items.length; j++) {
      items[j].classList.toggle('seleccionado', j === i);
    }
    const li = items[i];
    if (li) {
      li.scrollIntoView({ block: 'nearest' });
      const preview = document.getElementById('preview-etapa2');
      preview.src = 'img/Oficios/' + li.dataset.id + '.jpg';
      preview.alt = li.dataset.nombre;
    }
  }

  function moverSeleccion(delta) {
    const total = document.getElementById('lista-gustos').children.length;
    if (total === 0) {
      return;
    }
    indiceSeleccion = Math.max(0, Math.min(total - 1, indiceSeleccion + delta));
    seleccionar(indiceSeleccion);
  }

  // --- Fin de etapa. ---

  function finalizar() {
    finalizada = true;
    Teclado.desregistrar('etapa2');
    document.body.classList.add('esperando');
    document.getElementById('panel-juego2').classList.add('oculto');

    const fin = document.getElementById('fin-etapa2');
    fin.textContent = '';
    const imagen = document.createElement('img');
    imagen.src = 'img/gusta.png';
    imagen.alt = '';
    const parrafo = document.createElement('p');
    parrafo.className = 'fin-mensaje';
    parrafo.textContent = 'Muy bien, pasamos a la última etapa!';
    fin.appendChild(imagen);
    fin.appendChild(parrafo);
    fin.classList.remove('oculto');

    window.setTimeout(function () {
      document.body.classList.remove('esperando');
      mostrarSeccion('etapa3');
    }, 3000);
  }
})();
