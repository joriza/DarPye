// etapa1.js - Primera etapa: 100 fotos en orden aleatorio, arrastre a
// "Me Gusta" / "No Me Gusta", panel "Que es eso?" y fin de etapa.

(function () {
  'use strict';

  let barajados = [];
  let indiceFoto = 0;
  let iniciada = false;
  let finalizada = false;
  let timerInfo = null;

  // --- Portada: avanza sola a los 3 segundos o con clic (como el original). ---
  const timerPortada = window.setTimeout(irAEtapa1, 3000);
  document.getElementById('portada').addEventListener('click', irAEtapa1);

  function irAEtapa1() {
    window.clearTimeout(timerPortada);
    mostrarSeccion('etapa1');
  }

  // Inicializacion diferida: recien cuando la seccion se muestra por primera vez.
  document.addEventListener('seccioncambiada', function (e) {
    if (e.detail && e.detail.id === 'etapa1' && !iniciada) {
      iniciar();
    }
  });

  // Fisher-Yates sobre una copia de OFICIOS (equivalente a random.shuffle).
  function barajar(vector) {
    for (let i = vector.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temporal = vector[i];
      vector[i] = vector[j];
      vector[j] = temporal;
    }
  }

  function iniciar() {
    iniciada = true;
    barajados = OFICIOS.slice();
    barajar(barajados);
    indiceFoto = 0;
    finalizada = false;
    configurarArrastreFoto();
    configurarDropzones();
    document.getElementById('btn-info').addEventListener('click', info);
    Teclado.registrar('etapa1', {
      '1': meGusta,
      '2': noMeGusta,
      '0': info
    });
    renderFoto();
  }

  function oficioActual() {
    return barajados[indiceFoto];
  }

  function renderFoto() {
    const oficio = oficioActual();
    const foto = document.getElementById('foto-oficio');
    foto.src = 'img/Oficios/' + oficio.id + '.png';
    foto.alt = oficio.nombre_profesion;
    document.getElementById('contador-fotos').textContent =
      'foto ' + (indiceFoto + 1) + ' de ' + barajados.length;
  }

  function configurarArrastreFoto() {
    const foto = document.getElementById('foto-oficio');
    foto.addEventListener('dragstart', function (e) {
      document.body.classList.add('arrastrando');
      // setData es necesario para que Firefox inicie el arrastre.
      e.dataTransfer.setData('text/plain', String(oficioActual().id));
      e.dataTransfer.effectAllowed = 'move';
    });
    foto.addEventListener('dragend', function () {
      document.body.classList.remove('arrastrando');
    });
  }

  function configurarDropzones() {
    soltarEn('dz-gusta', meGusta);
    soltarEn('dz-nogusta', noMeGusta);
  }

  function soltarEn(idDropzone, accion) {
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
      accion();
    });
  }

  // --- Acciones (compartidas por drag & drop y teclado). ---

  function meGusta() {
    if (finalizada || indiceFoto >= barajados.length) {
      return;
    }
    estado.leGusta.push(oficioActual());
    indiceFoto += 1;
    document.getElementById('contador-gusta').textContent = '(' + estado.leGusta.length + ')';
    avanzar();
  }

  function noMeGusta() {
    if (finalizada || indiceFoto >= barajados.length) {
      return;
    }
    estado.noLeGusta.push(oficioActual());
    indiceFoto += 1;
    document.getElementById('contador-nogusta').textContent = '(' + estado.noLeGusta.length + ')';
    avanzar();
  }

  function avanzar() {
    if (indiceFoto >= barajados.length) {
      finalizar();
    } else {
      renderFoto();
    }
  }

  function info() {
    if (finalizada || indiceFoto >= barajados.length) {
      return;
    }
    const oficio = oficioActual();
    document.getElementById('info-nombre').textContent = oficio.nombre_profesion;
    document.getElementById('info-area').textContent = oficio.area;
    document.getElementById('info-descripcion').textContent = oficio.descripcion;
    const panel = document.getElementById('panel-info');
    panel.classList.remove('oculto');
    // Si se reabre el panel, se reinicia el temporizador de autoocultado.
    window.clearTimeout(timerInfo);
    timerInfo = window.setTimeout(function () {
      panel.classList.add('oculto');
    }, 5000);
  }

  function finalizar() {
    finalizada = true;
    Teclado.desregistrar('etapa1');
    document.body.classList.add('esperando');
    document.getElementById('panel-juego1').classList.add('oculto');

    const fin = document.getElementById('fin-etapa1');
    fin.textContent = '';
    const titulo = document.createElement('p');
    titulo.className = 'fin-mensaje';

    if (estado.leGusta.length === 0) {
      // Game over: ninguna foto gustó, se ofrece reiniciar (recarga la ubicacion).
      document.body.classList.remove('esperando');
      titulo.textContent = 'GAME OVER - Ninguna foto te gustó =(';
      fin.appendChild(titulo);
      const reiniciar = document.createElement('button');
      reiniciar.type = 'button';
      reiniciar.id = 'btn-reiniciar';
      reiniciar.textContent = 'Reiniciar';
      reiniciar.addEventListener('click', function () {
        window.location.reload();
      });
      fin.appendChild(reiniciar);
    } else {
      if (estado.leGusta.length > 1) {
        titulo.textContent =
          'Muy bien! Pasamos a la siguiente etapa con ' + estado.leGusta.length + ' fotos!';
      } else {
        titulo.textContent =
          'Muy bien! Pasamos a la siguiente etapa con ' + estado.leGusta.length + ' sola foto =(';
      }
      fin.appendChild(titulo);
      window.setTimeout(function () {
        document.body.classList.remove('esperando');
        mostrarSeccion('etapa2');
      }, 3000);
    }
    fin.classList.remove('oculto');
  }
})();
