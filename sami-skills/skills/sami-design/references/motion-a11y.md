# Movimiento y accesibilidad

## Movimiento

| Token | Valor | Para qué |
|---|---|---|
| `--sami-duration-1` | 120 ms | Hover, cambios de color, pulsación, aparición de tooltips. |
| `--sami-duration-2` | 180 ms | Menús, popovers, pestañas, acordeones. |
| `--sami-duration-3` | 240 ms | Modales, cajones, hojas, toasts, paneles que entran. |
| `--sami-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Todo lo que entra, sale o responde a la persona. |
| `--sami-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Algo que ya está en pantalla y se mueve de un sitio a otro. |

El tema cambia las tres duraciones a la vez (`applyTheme({ motion: 'none' | 'fast' | 'default' | 'slow' })`): usa siempre los tokens para que ese ajuste llegue a tu código.

### Reglas

1. **Cada animación tiene un porqué:** orientar (de dónde viene algo), confirmar (se pulsó, se guardó) o evitar un salto brusco. «Queda bonito» no basta en elementos que se ven muchas veces al día.
2. **Lo frecuente no se anima.** Atajos de teclado, cambiar de fila en una tabla, escribir en un campo: sin movimiento.
3. **Nunca `ease-in` en la interfaz** (retrasa justo lo que la persona mira) y **nunca `transition: all`**: nombra las propiedades.
4. **Anima `transform` y `opacity`.** No animes `width`, `height`, `top`, `left` ni `box-shadow` grandes en listas largas.
5. **Nada aparece de la nada:** entra desde `scale(0.95–0.97)` + `opacity: 0`, nunca desde `scale(0)`. Los popovers crecen desde su disparador (`transform-origin` hacia el botón); los modales, centrados.
6. **Pulsación:** los botones escalan a `0.97` en `:active` (140 ms, `--sami-ease-out`). En SCSS propio usa el mismo patrón:

   ```css
   .mi-boton { transition: transform 140ms var(--sami-ease-out); }
   .mi-boton:active:not([disabled]) { transform: scale(0.97); }
   ```
7. **Interrumpible:** lo que se dispara rápido (toggles, toasts, arrastres) usa `transition`, que retoma desde el estado actual, no `@keyframes`.
8. **Movimiento reducido:** todo lo anterior se quita con

   ```css
   @media (prefers-reduced-motion: reduce) {
     .mi-panel { transition: none; animation: none; }
   }
   ```
   Lo que gira para indicar «en curso» se queda quieto; los cambios de estado siguen siendo visibles (por color, icono o texto). En JS: `prefersReducedMotion()`.
9. Clases listas: `sami-animate-fade-in`, `sami-animate-rise`, `sami-animate-pulse`, `sami-animate-spin`, `sami-transition`, `sami-transition-none`, `sami-hover-lift`.

## Foco

- Anillo: `outline: 2px solid var(--sami-focus); outline-offset: 2px;` solo en `:focus-visible`. En SCSS de SAMI: mixin `sami-focus-ring`. En HTML: clase `sami-focus-ring`.
- `class="sami-body"` en `<body>` aplica el foco, la selección y las barras de scroll de SAMI a todo tu HTML.
- Nunca quites el `outline` sin dibujar otro foco igual de visible.
- Tras cerrar un diálogo, el foco vuelve al botón que lo abrió (los componentes SAMI ya lo hacen; replica el patrón en lo tuyo).

## Contraste

| Pareja | Mínimo |
|---|---|
| Texto normal | 4.5:1 |
| Texto grande (≥ 18.66 px negrita o ≥ 24 px) | 3:1 |
| Bordes de controles, iconos con significado, anillo de foco | 3:1 |

Los tokens de SAMI ya lo cumplen en claro y oscuro: `--sami-ink` > 15:1, `--sami-muted` ≥ 5.2:1, blanco sobre `--sami-accent` 6.4:1 (claro). `--sami-subtle` (3:1) es solo para elementos no esenciales (marcadores de posición, separadores con texto). Comprueba combinaciones propias con `contrastRatio(a, b)`.

## Otras preferencias del sistema

- **Alto contraste de Windows** (`forced-colors: active`): no dependas de `background-color` para separar zonas; usa bordes. Las texturas se apagan solas.
- **Transparencia reducida** (`prefers-reduced-transparency`): sin velos translúcidos decorativos.
- **Sin JavaScript:** el contenido importante va dentro de las etiquetas (slots) o junto a ellas; `.sami-noscript` da formato a un aviso.

## Táctil y móvil

- Zona tocable ≥ `--sami-touch-target` (48 px Android, 44 px iOS). `<html data-mode="auto">` elige el modo.
- Áreas seguras: `--sami-safe-top/right/bottom/left` y las clases `.sami-safe-top`, `.sami-safe-bottom`, `.sami-safe-x`; teclado en pantalla: `--sami-keyboard-height` y `.sami-above-keyboard`.
- Todo gesto tiene alternativa con botón o teclado.
- Hápticos breves y opcionales (`<html data-haptics="off">` los apaga).

## Texto y lectura

- Anchura de lectura: `sami-container-prose` o `sami-prose` (≈ 65–75 caracteres).
- `sami-text-balance` en títulos y `sami-text-pretty` en párrafos evitan viudas.
- Ocultar visualmente sin ocultar al lector de pantalla: `sami-visually-hidden` (`-focusable` para «Saltar al contenido»).
- Idioma: `<html lang="es|en|pt">` siempre presente y correcto (lo leen los lectores de pantalla y los componentes).
