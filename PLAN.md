# PLAN: Migración de Dar Pye a versión web (HTML + CSS + JavaScript puro)

## Objetivo

Migrar la aplicación de escritorio Dar Pye (Python/Tkinter) a una aplicación web que
funcione con **doble clic local (`file://`)**, sin módulos, sin dependencias externas y
sin servidor, resolviendo el problema original del proyecto: poder ejecutarse en
cualquier netbooks con un navegador, sin instalar Python ni dependencias.

## Decisiones fijadas

1. **Distribución**: doble clic local (`file://`).
   - Consecuencia técnica: `file://` prohíbe módulos ES y `fetch` de archivos locales
     por CORS. Se usan `<script>` planos con globals y el JSON se embebe en `datos.js`.
2. **API key de OpenAI**: ingresada por input al final de la sesión (etapa 4).
   No se persiste (sin localStorage), no se hardcodea.
3. **Diseño**: responsive modernizado (grid/flex + media queries), manteniendo la
   identidad visual (paleta verde de la app original, tipografía Verdana, fotos
   circulares en la línea de tiempo).
4. **Teclado numérico**: coexiste con el drag & drop. La numeración sigue el orden
   visual de las zonas en pantalla.
5. La app Python original NO se modifica ni se elimina: `web/` es una carpeta nueva.

## Estructura

```
web/
  index.html      Portada + 4 etapas como <section> (SPA simple por display none/block)
  estilos.css     Variables CSS, grid responsive, dropzones, estados de drag/focus
  datos.js        const OFICIOS = [...]  (generado desde json.txt; habilita file://)
  estado.js       Estado global compartido (reemplaza el paso de listas entre Stage*)
  etapa1.js       100 fotos aleatorias -> Me gusta / No me gusta + "¿Qué es eso?"
  etapa2.js       Lista -> Trabajo / Proyecto de vida / Pasatiempo / Ya no me gusta
  etapa3.js       3 listas -> línea de tiempo 1 / 7 / 15 años
  etapa4.js       Estadísticas, pie chart, links, cuento con OpenAI
  teclado.js      Despachador global de teclado por etapa
  img/            Copiada de la app original (sin temp.png)
  punteros/       Copiada de la app original (.cur con fallback .png en CSS)
```

## Mapeo técnico principal

| App original (Python)                    | Versión web                                  |
| ---------------------------------------- | -------------------------------------------- |
| Tkinter Canvas + `place()`               | HTML + CSS (grid/flex)                       |
| Drag B1-Motion + hit-testing por rangos  | HTML5 Drag & Drop API (dropzones semánticas) |
| Listbox + Scrollbar                      | `<ul>` con overflow-y                        |
| `random.shuffle`                         | Fisher-Yates                                 |
| `redondear()` (numpy + PIL -> temp.png)  | `border-radius: 50%` en CSS                  |
| pandas `groupby('area')`                 | `Array.reduce`                               |
| matplotlib pie chart                     | `<canvas>` 2D + `arc()`                      |
| `threading` para el cuento               | `fetch` async                                |
| Punteros `.cur`                          | `cursor: url(...)` nativo en CSS             |

## Comportamiento por etapa (fiel al original)

- **Portada**: `img/portada.png`, avanza automáticamente a los 3 segundos.
- **Etapa 1**: las 100 fotos en orden aleatorio; cada una se arrastra a "Me Gusta"
  o "No Me Gusta" (contadores en vivo). Botón "¿Qué es eso?" muestra nombre,
  área y descripción 5 segundos. Si al final meGusta = 0: game over y reinicio.
- **Etapa 2**: cada gusto del listado se arrastra a Trabajo / Proyecto de vida /
  Pasatiempo, o a "Ya no me gusta" que lo descarta (lo saca también del estado
  compartido, igual que el original). Al vaciarse la lista, avanza.
- **Etapa 3**: las tres listas se arrastran a los círculos "En 1 año", "En 7 años",
  "En 15 años" (miniaturas circulares). Al vaciarse las tres, avanza.
- **Etapa 4**: resumen de trabajos aspirados (con la lógica "y"/"e" del original),
  áreas de mayor interés, pie chart por área, links a EMAO/CFP401-402-403/ISFT177/UNO,
  y generación del cuento con OpenAI (prompt equivalente al original).

## Mapa de teclado numérico

| Contexto | Tecla  | Acción                          |
| -------- | ------ | ------------------------------- |
| Global   | `Esc`  | Confirmar salida                |
| Global   | `F1`/`H` | Overlay de ayuda (mapa de teclas) |
| Etapa 1  | `1`    | Me gusta -> siguiente foto      |
| Etapa 1  | `2`    | No me gusta -> siguiente foto   |
| Etapa 1  | `0`    | ¿Qué es eso? (info 5 seg)       |
| Etapa 2  | `↑`/`↓`| Navegar el listado              |
| Etapa 2  | `1`    | Trabajo                         |
| Etapa 2  | `2`    | Proyecto de vida                |
| Etapa 2  | `3`    | Pasatiempo                      |
| Etapa 2  | `4`    | Ya no me gusta                  |
| Etapa 3  | `←`/`→`| Cambiar de lista activa         |
| Etapa 3  | `↑`/`↓`| Seleccionar ítem                |
| Etapa 3  | `1`    | En 1 año                        |
| Etapa 3  | `2`    | En 7 años                       |
| Etapa 3  | `3`    | En 15 años                      |
| Etapa 4  | `Enter`| Generar cuento (input con foco) |

Notas técnicas:

- `e.key` devuelve `"1"`..`"9"` tanto en numpad como en fila superior: un solo
  handler cubre ambos.
- Con NumLock apagado el numpad emite flechas: se documenta en el overlay de ayuda
  (no es reinterpretable de forma confiable).
- `preventDefault()` en flechas para evitar el scroll de la página.
- El foco/navegación agrega accesibilidad básica (`tabindex`, `aria-live`).

## Tareas

1. Base: crear `web/`, copiar `img/` (sin `temp.png`) y `punteros/`, generar `datos.js`
   desde `json.txt`, `index.html` + `estilos.css`.
2. Etapa 1 (fotos + DnD + info + game over).
3. Etapa 2 (listado + 4 dropzones + descarte).
4. Etapa 3 (3 listas + timeline circular).
5. Etapa 4 (reduce, resumen, pie canvas, links, cuento fetch).
6. Teclado (despachador + overlay ayuda).
7. Verificación completa por doble clic (`file://`).

## Verificación

- Flujo completo de las 4 etapas abriendo `web/index.html` con doble clic.
- Teclado y mouse operando en paralelo en cada etapa.
- Responsive en al menos 3 tamaños de pantalla.
- `node --check` (o equivalente) en cada `.js` para validar sintaxis.
- Fetch a OpenAI desde `file://`: se espera que funcione (CORS `*` de
  `api.openai.com`); fallback documentado: `python -m http.server` en `web/`.

## Riesgos conocidos

1. **API key expuesta mientras se usa**: visible en DevTools durante la sesión.
   Mitigación ya decidida: input por sesión, sin persistencia.
2. **`text-davinci-003` dado de baja**: la migración usa `/v1/chat/completions`
   con modelo vigente (configurable en una constante al tope de `etapa4.js`).
3. **HTML5 DnD no funciona en pantallas touch**: irrelevante para netbooks con
   mouse; si algún día se requiere touch, migrar a Pointer Events (también nativo).
