# Migración de Dar Pye a versión web

Documento de cierre de la migración de la aplicación de escritorio (Python/Tkinter)
a la aplicación web (HTML + CSS + JavaScript puro). El plan original aprobado está
en [PLAN.md](PLAN.md); este documento registra el resultado, las decisiones tomadas
y los bugs de la versión Python que quedaron resueltos.

## Contexto

El proyecto nació para reemplazar al viejo software Dar Pie, que no corría en las
netbooks de Conectar Igualdad con Windows 10. La versión Python lo resolvió, pero a
costa de instalar Python y un conjunto de dependencias en cada máquina. La versión
web elimina ese requisito por completo: basta un navegador.

## Decisiones de diseño

1. **Doble clic local (`file://`)**: sin servidor, sin instalación, sin conexión
   (salvo el cuento final de OpenAI, opcional).
2. **Sin módulos ni dependencias**: `<script>` planos con objetos globales. No es
   solo una preferencia: `file://` prohíbe los módulos ES por CORS, así que la
   restricción de distribución exige esta arquitectura.
3. **Datos embebidos**: `web/datos.js` contiene los 100 oficios que antes vivían en
   `json.txt` (el `fetch` local no funciona en `file://`).
4. **API key de OpenAI por sesión**: se ingresa en la etapa 4, vive solo en memoria,
   no se persiste ni se hardcodea.
5. **Diseño responsive modernizado**, manteniendo la identidad visual original
   (paleta verde, Verdana, fotos circulares en la línea de tiempo).
6. **Teclado numérico coexistente con el drag & drop**: la numeración sigue el
   orden visual de las zonas en pantalla.

## Mapeo técnico

| Versión Python                       | Versión web                            |
| ------------------------------------ | -------------------------------------- |
| Tkinter Canvas + `place()`           | HTML + CSS (grid/flex responsive)      |
| Drag `B1-Motion` + rangos hardcodeados | HTML5 Drag & Drop (dropzones semánticas) |
| Listbox + Scrollbar                  | `<ul>` con `overflow-y`                |
| `random.shuffle`                     | Fisher-Yates                           |
| `redondear()` (numpy + PIL → temp.png) | `border-radius: 50%` en CSS          |
| pandas `groupby('area')`             | `Array.reduce`                         |
| matplotlib pie chart                 | `<canvas>` 2D + `arc()`                |
| `threading` del cuento               | `fetch` async                          |
| Punteros `.cur`                      | `cursor: url(...)` nativo en CSS       |
| openai 0.8.0 + `text-davinci-003`    | `fetch` a `/v1/chat/completions`       |

## Bugs de la versión Python resueltos

1. **Condición duplicada en el prompt del cuento (`stage4.py`, líneas 175-178)**:
   el código chequeaba `len(self.dataTrabajo)>0` dos veces; la segunda debía ser
   `self.dataOcio`. Consecuencia: el pasatiempo favorito del usuario **nunca
   entraba al prompt** del cuento. Corregido en `web/etapa4.js`.

2. **API de OpenAI muerta**: la app usaba `openai==0.8.0` con el engine
   `text-davinci-003`, ambos dados de baja (la librería ≥ 1.0 eliminó esa API y el
   modelo fue retirado). El cuento era imposible de generar en cualquier entorno.
   La versión web usa `/v1/chat/completions` con un modelo vigente, configurable en
   la constante `MODELO` al tope de `web/etapa4.js`.

3. **API key hardcodeada en el código fuente** (`stage4.py:188`): cualquier persona
   con acceso al código la leía. Ahora se ingresa por input en la etapa 4, vive solo
   en memoria durante la sesión y no se persiste.

4. **`img/temp.png` mutado en runtime**: `redondear()` de `stage3.py` escribía una
   imagen temporal dentro del árbol de fuentes, que quedaba como modificación
   pendiente en git tras cada ejecución. Reemplazado por CSS puro
   (`border-radius: 50%`), sin archivos temporales.

5. **Callejón sin salida en la etapa 3**: si el usuario descartaba todos sus gustos
   en la etapa 2, la versión Python mostraba la etapa 3 con las tres listas vacías
   y sin camino hacia adelante (había que cerrar la app). La versión web avanza
   directamente a la etapa 4 con el mensaje de transición.

6. **Dependencias no instalables en Python moderno**: `requirements.txt` fijaba
   versiones (numpy 1.19.5, pandas 1.1.5, matplotlib 3.3.4) que solo compilan en
   Python ≤ 3.9; en 3.10+ la instalación falla. La versión web no requiere
   instalación de nada.

7. **Typo "requeriments.txt"** en el README (corregido previamente en la rama
   `260824`).

## Mejoras incorporadas

- **Operación completa por teclado numérico** (más ágil que 100 arrastres) y
  overlay de ayuda (`F1`/`H`):
  - Etapa 1: `1` Me gusta · `2` No me gusta · `0` ¿Qué es eso?
  - Etapa 2: `↑`/`↓` navegar · `1` Trabajo · `2` Proyecto · `3` Pasatiempo · `4` Ya no me gusta
  - Etapa 3: `←`/`→` cambiar lista · `↑`/`↓` ítem · `1` 1 año · `2` 7 años · `3` 15 años
  - Global: `Esc` salir · `F1`/`H` ayuda
- **Responsive** (breakpoints 980/560 px).
- **Accesibilidad básica**: foco visible, `aria-live` en contadores, teclado no
  intrusivo en campos de texto.
- **Cero instalación**: carpeta `web/` copiable a un pendrive.

## Cómo ejecutar

Abrir `web/index.html` con doble clic. No requiere servidor. Si algún navegador
bloqueara el pedido del cuento a OpenAI desde `file://`, el fallback documentado es:

```
python -m http.server -d web
```

y abrir `http://localhost:8000`.

## Verificación realizada

- Flujo completo de las 4 etapas por doble clic (`file://`), validado por el autor.
- Sintaxis verificada (`node --check`) en los 7 archivos JS.
- Sin `import`/`export`, sin `localStorage`, único `fetch` externo a
  `api.openai.com`.

## Versión de escritorio (legacy)

La versión Python (Tkinter) sigue disponible íntegra en la rama `main` del
repositorio. Esta rama (`260824-2`) representa la evolución web: se eliminaron los
fuentes Python y los assets duplicados en la raíz porque `web/` es autocontenida.
