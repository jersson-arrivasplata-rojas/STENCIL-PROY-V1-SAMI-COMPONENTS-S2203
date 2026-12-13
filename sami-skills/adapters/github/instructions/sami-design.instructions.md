---
applyTo: "**/*.{css,scss,sass,less,html,vue,svelte,astro,jsx,tsx}"
description: "Úsala SIEMPRE que un proyecto use SAMI (sami.css, tokens --sami-*, etiquetas <sami-…>) y la tarea toque el aspecto: colores, color de marca, tema claro/oscuro, tipografía, espacios, radios, sombras, animaciones, estados de color, CSS o SCSS propio, una página sin JavaScript, o revisar/auditar una interfaz o una hoja de estilos. Enseña el lenguaje de diseño de SAMI: tokens, applyBrand, applyTheme y sami-theme-editor, estados y severidad, movimiento y accesibilidad, rejilla y kit solo CSS (sami-btn, sami-badge, sami-alert), y un formato de revisión Antes | Después | Por qué. (design tokens, theming, branding, dark mode, UI review)"
---
<!-- Generado desde sami-skills/skills/*/SKILL.md (npm run skills:build). Fuente: https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/tree/master/sami-skills -->

# SAMI · Diseño

SAMI es un sistema de diseño **sobrio**: un solo acento de marca, superficies neutras, una familia tipográfica y movimiento breve. Los datos y las acciones importantes destacan porque nada más compite con ellos. Todo el aspecto sale de variables CSS `--sami-*` que vienen en `sami.css`, con un valor para el tema claro y otro para el oscuro.

Esta skill decide **cómo se ve** una interfaz. Para elegir y usar las etiquetas `<sami-…>`, usa también la skill `sami-components`.

## Primero: ¿a qué nivel adopta SAMI el proyecto?

Mira `package.json`, el `<head>` de las plantillas y las hojas de estilo, y ubica el proyecto en uno de estos niveles. No mezcles otro sistema de diseño en lo que construyas.

| Nivel | Señal en el proyecto | Qué haces |
|---|---|---|
| **1. Solo diseño** | Carga `sami.css`, pero no usa etiquetas `<sami-…>` (o no puede ejecutar JavaScript). | Maqueta con HTML propio, tokens `var(--sami-…)`, la rejilla y las clases `sami-*` y el kit solo CSS (`.sami-btn`, `.sami-badge`, `.sami-alert`, `.sami-check`). Ver [layout-css.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/layout-css.md). |
| **2. Diseño + componentes** | Carga `sami.css` y `sami.esm.js` / `defineCustomElements()`. | Usa los componentes (skill `sami-components`) y estas reglas para todo lo que escribas alrededor. |
| **3. Marca propia sobre SAMI** | Llama a `applyBrand()` / `applyTheme()`, o redefine tokens después de `sami.css`. | Respeta ese tema: cambia tokens, nunca los estilos de la librería. Ver [brand-theme.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/brand-theme.md). |
| **Aún no usa SAMI** | Nada de lo anterior. | Instálalo (`npm install @jersson-arrivasplata-rojas/sami`) y carga `sami.css` una sola vez por página, o enlázalo por CDN. Pregunta antes si el proyecto ya tiene otro sistema de diseño. |

## Reglas que no se negocian

1. **Ningún valor suelto.** Colores, tamaños de letra, espacios, radios, sombras, duraciones y capas salen de un token: `color: var(--sami-ink-2)`, `padding: var(--sami-space-4)`, `border-radius: var(--sami-radius-md)`. Un `#hex`, un `rgb()` o un `px` que no sea un token es un error, salvo `1px`/`2px` de bordes y anillos de foco.
2. **Claro y oscuro siempre.** Usa los tokens semánticos (`--sami-surface`, `--sami-ink`, `--sami-line`…) y el oscuro sale solo. Si creas un color propio, define su valor claro **y** su valor oscuro (`[data-theme="dark"]` y `@media (prefers-color-scheme: dark)`).
3. **Un solo acento.** `--sami-accent` es para la acción principal, el elemento activo y el foco. No pintes de acento títulos, fondos grandes ni decoraciones. Una pantalla tiene **un** botón `primary` por grupo de acciones.
4. **Los colores de estado solo comunican estado.** `success`, `warning`, `danger`, `info`, `critical`, `neutral` y `discovery` no son colores de decoración ni de series de gráficos. El color nunca va solo: acompáñalo de icono y texto. Ver [states.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/states.md).
5. **Contraste comprobado.** Texto ≥ 4.5:1; bordes de controles, iconos y foco ≥ 3:1. Para texto sobre el acento usa `--sami-accent-ink`; para enlaces y texto de acento sobre superficie, `--sami-accent-text` (no `--sami-accent`).
6. **Escalas cerradas.**
   - Espacios en base 4: `--sami-space-1` (4 px) … `--sami-space-16` (64 px).
   - Texto: `--sami-text-xs` 12 · `sm` 13 · `base` 14 · `md` 16 · `lg` 18 · `xl` 22 · `2xl` 26 · `3xl` 32 px. Interlineado `--sami-leading` (1.5) y `--sami-leading-tight` (1.25) en títulos.
   - Radios: `--sami-radius-xs` 4 · `sm` 6 · `md` 10 · `lg` 14 · `full`. Controles e inputs usan `md`; tarjetas y paneles, `lg`; píldoras, `full`.
   - Alturas de control: `--sami-control-sm` 30 · `md` 36 · `lg` 44 px.
   - Sombras: `--sami-shadow-1` (reposo), `-2` (tarjeta elevada), `-pop` (menús y popovers), `-modal` (diálogos). Nada de sombras inventadas.
   - Capas: `--sami-z-sticky` 20 · `rail` 40 · `popover` 60 · `modal` 80 · `toast` 100.
7. **Una familia tipográfica.** `--sami-font` para todo (Inter si está instalada, si no la del sistema; SAMI no la descarga). `--sami-font-heading` solo para títulos de sitio (hero, secciones). `--sami-font-mono` para código y cifras de ancho fijo. Las cifras en tablas y métricas llevan `font-variant-numeric: tabular-nums`.
8. **Movimiento breve y con propósito.** Duraciones `--sami-duration-1/2/3` (120/180/240 ms) con `--sami-ease-out`. Nada de `ease-in` en la interfaz ni de `transition: all`. Pulsar un botón escala a `0.97`. Todo movimiento se quita con `prefers-reduced-motion: reduce`. Ver [motion-a11y.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/motion-a11y.md).
9. **Foco visible siempre.** Anillo de 2 px con `--sami-focus` y desplazamiento de 2 px, solo con teclado (`:focus-visible`). Nunca `outline: none` sin sustituto.
10. **No edites SAMI; sobrescribe tokens.** Tu hoja va **después** de `sami.css`. Para un bloque distinto, redefine los tokens dentro de una clase tuya. Los tokens nuevos llevan tu propio prefijo (`--mi-…`), nunca `--sami-…`.
11. **Texturas: una por página y lejos de los datos.** `sami-texture-grain`, `-dots`, `-grid` son decorativas; `sami-texture-hatch` marca datos estimados o pendientes.
12. **Táctil.** En móvil, toda zona tocable mide al menos `--sami-touch-target` (48 px Android, 44 px iOS) y respeta las áreas seguras (`--sami-safe-*`).

## Cómo trabajar

### Al diseñar una pantalla o sección nueva

1. **Identifica el tipo de superficie:** panel u operación (densidad, escaneo rápido, tablas y cifras), sitio web (portada, secciones, lectura), app móvil o documento imprimible. Elige la plantilla de SAMI que corresponda (ver la skill `sami-components`).
2. **Estructura con la rejilla de SAMI** (`sami-container`, `sami-row` + `sami-col-*`, `sami-grid`, `sami-vstack`/`sami-hstack`). Puntos de corte: `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536 px.
3. **Jerarquía con tamaño y peso, no con color.** Un `h1` por página; tinta `--sami-ink` para lo principal, `--sami-ink-2` para lo secundario y `--sami-muted` para metadatos.
4. **Superficies por capas:** fondo `--sami-bg` → tarjeta `--sami-surface` con borde `--sami-line` → zona interior `--sami-surface-2`. Las líneas separan; las sombras solo elevan lo que flota.
5. **Estados completos:** vacío (qué pasó y cuál es el siguiente paso), cargando (esqueleto con la forma final, no un spinner a pantalla completa), error junto a su causa, éxito breve.
6. **Comprueba en claro y en oscuro, a 360 px y en escritorio, con teclado y con movimiento reducido.**

### Al cambiar la marca o el tema

- Un solo color de marca → `applyBrand('#0f766e')` o `brandCss('#0f766e')` (calcula los 8 tokens del acento en claro y oscuro con contraste comprobado).
- Tipografía, neutros, radios, densidad, sombras, velocidad → `applyTheme({ brand, neutral, font, radius, density, motion, … })` o `<sami-theme-editor persist="mi-tema" preview>` para que la persona lo ajuste y exporte el CSS.
- Solo un bloque → `applyBrand(color, { selector: '.mi-promo' })` o tokens dentro de `.mi-promo { … }`.

Detalles, presets y CSP estricta: [brand-theme.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/brand-theme.md). Valores exactos de cada token: [tokens.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/tokens.md).

### Al revisar una interfaz

Sigue [review.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/review.md). Entrega los hallazgos en **una tabla** `| Antes | Después | Por qué |`, una fila por problema, con el token o la regla de SAMI que lo resuelve:

| Antes | Después | Por qué |
| --- | --- | --- |
| `color: #0652dd` | `color: var(--sami-accent-text)` | Valor suelto; además el texto de acento usa `-text` para mantener 4.5:1 |
| `padding: 15px` | `padding: var(--sami-space-4)` | Fuera de la escala de 4 |
| `transition: all .3s ease-in` | `transition: background-color var(--sami-duration-1) var(--sami-ease-out)` | Propiedad concreta, duración de SAMI, nunca `ease-in` |
| Badge rojo para «Premium» | `<sami-badge tone="accent">` | `danger` es solo para errores |

## Referencias

| Archivo | Cuándo leerlo |
|---|---|
| [references/tokens.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/tokens.md) | Valor exacto de cualquier token, en claro y oscuro (generado desde la librería). |
| [references/brand-theme.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/brand-theme.md) | Marca, tema completo, presets, colores propios, barra lateral, CSP. |
| [references/states.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/states.md) | Tonos, 27 estados semánticos, clases `sami-tone--*` y funciones. |
| [references/motion-a11y.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/motion-a11y.md) | Movimiento, foco, contraste, movimiento reducido, alto contraste, táctil. |
| [references/layout-css.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/layout-css.md) | Rejilla, tipografía, utilidades, tarjetas `sami-panel` y kit solo CSS. |
| [references/review.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/review.md) | Lista de comprobación y búsquedas para auditar un proyecto. |

Documentación completa: https://sami.jerssonarrivasplata.com · Diseño en vivo: https://sami.jerssonarrivasplata.com/demo/components-marca.html
