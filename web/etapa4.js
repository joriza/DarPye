// etapa4.js - Cuarta etapa: resumen de conclusiones, conteo de areas por
// reduce, torta en canvas 2D, links a establecimientos y generacion del
// cuento con la API de OpenAI.

// Modelo de OpenAI a utilizar: cambiar por el modelo vigente si hace falta.
const MODELO = 'gpt-4o-mini';

(function () {
  'use strict';

  const COLORES = [
    '#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948',
    '#b07aa1', '#ff9da7', '#9c755f', '#bab0ac', '#d37295', '#fabfd2'
  ];

  let iniciada = false;

  document.addEventListener('seccioncambiada', function (e) {
    if (e.detail && e.detail.id === 'etapa4' && !iniciada) {
      iniciar();
    }
  });

  function iniciar() {
    iniciada = true;
    const cuentas = contarAreas();
    renderResumen(cuentas);
    dibujarTorta(cuentas);
    document.getElementById('btn-cuento').addEventListener('click', generarCuento);
    document.getElementById('api-key').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        generarCuento();
      }
    });
    // El input recibe foco al entrar: Enter genera el cuento de forma nativa.
    document.getElementById('api-key').focus();
  }

  // --- Estadisticas por area (equivalente al groupby('area') de pandas). ---

  function contarAreas() {
    const conteo = estado.leGusta.reduce(function (acumulador, oficio) {
      acumulador[oficio.area] = (acumulador[oficio.area] || 0) + 1;
      return acumulador;
    }, {});
    // Orden alfabetico de areas (como groupby) y luego descendente por cantidad.
    return Object.keys(conteo)
      .sort()
      .map(function (area) {
        return { area: area, valor: conteo[area] };
      })
      .sort(function (a, b) {
        return b.valor - a.valor;
      });
  }

  // --- Resumen (logica fiel a stage4.py). ---

  function renderResumen(cuentas) {
    const resumen = document.getElementById('resumen');
    resumen.textContent = '';

    const parrafoTrabajo = document.createElement('p');
    const trabajos = estado.trabajo;
    if (trabajos.length === 0) {
      parrafoTrabajo.textContent = 'Ninguna de las fotos te identifican con un futuro trabajo.';
    } else if (trabajos.length === 1) {
      parrafoTrabajo.textContent = 'El trabajo que te gustaría tener es ' + trabajos[0] + '.';
    } else {
      // Lista separada con ", ", " y " (o " e " si el ultimo arranca con "I").
      let lista = '';
      for (let i = 0; i < trabajos.length; i++) {
        const t = trabajos[i];
        if (i === trabajos.length - 1) {
          lista += (t.charAt(0) !== 'I' ? ' y ' : ' e ') + t;
        } else if (i === 0) {
          lista += ' ' + t;
        } else {
          lista += ', ' + t;
        }
      }
      parrafoTrabajo.textContent = 'Tu aspiración es acceder a estos trabajos:' + lista + '.';
    }
    resumen.appendChild(parrafoTrabajo);

    const parrafoAreas = document.createElement('p');
    parrafoAreas.textContent = 'Tus gustos se relacionan en mayor medida con:';
    resumen.appendChild(parrafoAreas);

    // Todas las areas empatadas en el maximo: se itera ordenado en descenso
    // y se corta al primer valor menor (logica del original).
    if (cuentas.length > 0) {
      const maximo = cuentas[0].valor;
      for (let i = 0; i < cuentas.length; i++) {
        if (cuentas[i].valor !== maximo) {
          break;
        }
        const linea = document.createElement('p');
        linea.className = 'area-destacada';
        linea.textContent = '— ' + cuentas[i].area;
        resumen.appendChild(linea);
      }
    }
  }

  // --- Torta en canvas 2D (equivalente al pie chart de matplotlib). ---

  function acortar(texto) {
    return texto.length > 16 ? texto.slice(0, 15) + '…' : texto;
  }

  function dibujarTorta(cuentas) {
    const lienzo = document.getElementById('pie');
    const ctx = lienzo.getContext('2d');
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    const total = cuentas.reduce(function (suma, c) {
      return suma + c.valor;
    }, 0);
    if (total === 0) {
      return;
    }

    const cx = lienzo.width / 2;
    const cy = lienzo.height / 2;
    const radio = 80;
    let angulo = -Math.PI / 2;

    cuentas.forEach(function (c, i) {
      const fraccion = c.valor / total;
      const fin = angulo + fraccion * 2 * Math.PI;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radio, angulo, fin);
      ctx.closePath();
      ctx.fillStyle = COLORES[i % COLORES.length];
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      const medio = (angulo + fin) / 2;

      // Porcentaje dentro del sector (equivalente a "%0.1f %%").
      if (fraccion > 0.04) {
        ctx.fillStyle = '#111';
        ctx.font = '11px Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          (fraccion * 100).toFixed(1) + ' %',
          cx + Math.cos(medio) * radio * 0.6,
          cy + Math.sin(medio) * radio * 0.6
        );
      }

      // Rotulo del area fuera del sector.
      ctx.fillStyle = '#111';
      ctx.font = '10px Verdana, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = Math.cos(medio) >= 0 ? 'left' : 'right';
      ctx.fillText(
        acortar(c.area),
        cx + Math.cos(medio) * (radio + 12),
        cy + Math.sin(medio) * (radio + 12)
      );

      angulo = fin;
    });
  }

  // --- Cuento con OpenAI. ---

  function armarPedido() {
    // Prompt equivalente al original de stage4.py.
    let pedido = 'Escribe un cuento optimista sobre un estudiante que sueña con ';
    if (estado.trabajo.length > 0) {
      pedido += 'trabajar de ' + estado.trabajo.join(',');
    }
    if (estado.ocio.length > 0) {
      pedido += ' su pasatiempo favorito se basa en ser ' + estado.ocio.join(',');
    }
    if (estado.proyecto.length > 0) {
      pedido += ' tiene como proyecto de vida ser ' + estado.proyecto.join(',');
    }
    if (estado.unAnio.length > 0) {
      pedido += ' El año proximo le gustaria ser ' + estado.unAnio.join(',');
    }
    if (estado.sieteAnios.length > 0) {
      pedido += ' En siete años le gustaría lograr ser ' + estado.sieteAnios.join(',');
    }
    if (estado.quinceAnios.length > 0) {
      pedido += ' En quince años le gustaría llegar a ser ' + estado.quinceAnios.join(',');
    }
    return pedido;
  }

  function generarCuento() {
    const entrada = document.getElementById('api-key');
    const boton = document.getElementById('btn-cuento');
    const panel = document.getElementById('cuento');
    const clave = entrada.value.trim();

    panel.classList.remove('oculto');
    if (!clave) {
      panel.textContent = 'Ingresá una clave API de OpenAI para generar el cuento.';
      entrada.focus();
      return;
    }

    const pedido = armarPedido();
    const textoOriginal = boton.textContent;
    boton.disabled = true;
    boton.textContent = 'Generando cuento...';
    panel.textContent = 'Generando cuento...';

    // La clave se usa solo en memoria para este pedido: nunca se persiste.
    fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + clave,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: MODELO,
        messages: [{ role: 'user', content: pedido }],
        max_tokens: 2048
      })
    })
      .then(function (respuesta) {
        if (!respuesta.ok) {
          throw new Error('HTTP ' + respuesta.status + ' ' + respuesta.statusText);
        }
        return respuesta.json();
      })
      .then(function (datos) {
        panel.textContent = '';
        const titulo = document.createElement('h3');
        titulo.textContent = 'Un cuento para tí...';
        const texto = document.createElement('p');
        const contenido = datos.choices && datos.choices[0] && datos.choices[0].message
          ? datos.choices[0].message.content
          : '(la respuesta llegó vacía)';
        texto.textContent = contenido;
        panel.appendChild(titulo);
        panel.appendChild(texto);
      })
      .catch(function (error) {
        panel.textContent =
          'No se pudo generar el cuento (' + error.message + '). ' +
          'Si el navegador bloquea el pedido, ejecutá "python -m http.server" ' +
          'en la carpeta web/ y abrí http://localhost:8000';
      })
      .finally(function () {
        boton.disabled = false;
        boton.textContent = textoOriginal;
      });
  }
})();
