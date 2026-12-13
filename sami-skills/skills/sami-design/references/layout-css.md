# Rejilla, tipografía, utilidades y kit solo CSS

Todo viene en `sami.css` con prefijo `sami-`. Sirve igual con o sin los componentes, y en cualquier framework o plantilla de servidor.

```html
<link rel="stylesheet" href="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.css" />
<body class="sami-body">…</body>   <!-- fondo, tipografía, foco, selección y scroll de SAMI -->
```

## Puntos de corte

`sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536 px. El infijo va en medio: `sami-col-md-6`, `sami-d-lg-none`. Diseña desde 360 px hacia arriba.

## Maquetación

| Qué | Clases |
|---|---|
| Contenedores | `sami-container` (`-sm` … `-2xl`, `-fluid`), `sami-container-prose` (lectura) |
| Filas y 12 columnas | `sami-row` + `sami-col`, `sami-col-N`, `sami-col-auto`, `sami-col-{bp}-N`; `sami-row-cols-N`, `sami-offset-*`, `sami-order-*`; separación `sami-g-N`, `sami-gx-N`, `sami-gy-N` |
| CSS Grid | `sami-grid`, `sami-grid-cols-N`, `sami-g-col-N`, `sami-g-start-N`, `sami-g-col-full`, `sami-grid-fit` (columnas automáticas) |
| Rejilla de tarjetas | `sami-grid-auto` (ancho mínimo en `--sami-min`, por defecto 280 px) |
| Pilas | `sami-stack` (columna), `sami-cluster` (fila que se envuelve), `sami-hstack`, `sami-vstack`, `sami-space-y-N`, `sami-divide-y`; separación propia con `style="--sami-gap: var(--sami-space-2)"` |
| Utilidades | `sami-d-*`, `sami-justify-*`, `sami-items-*`, `sami-gap-N`, `sami-m*-N`, `sami-p*-N`, `sami-w-*`, `sami-sticky-top`, `sami-truncate`, `sami-line-clamp-N`, `sami-rounded-*`, `sami-shadow-*`, `sami-visually-hidden`, `sami-stretched-link`, `sami-tabular-nums` |

```html
<div class="sami-container">
  <div class="sami-row sami-g-4">
    <section class="sami-col-12 sami-col-lg-8">…</section>
    <aside class="sami-col-12 sami-col-lg-4 sami-stack">…</aside>
  </div>
</div>
```

Las utilidades usan `!important` y sus colores salen de los tokens, así que funcionan en claro y oscuro. Prefiere utilidades y tokens antes que CSS nuevo; si escribes CSS, usa `var(--sami-…)`.

## Tipografía

| Qué | Clases |
|---|---|
| Títulos | `sami-display-1…4` (portadas), `sami-heading-1…6` |
| Texto | `sami-lead`, `sami-eyebrow` (antetítulo), `sami-small`, `sami-mark`, `sami-initialism` |
| Bloques | `sami-blockquote`, `sami-code`, `sami-pre`, `sami-dl`, `sami-list-unstyled`, `sami-list-inline` |
| Texto largo | `sami-prose` (`--sm`, `--wide`): da formato a HTML de un CMS o Markdown |
| Ajuste | `sami-text-balance`, `sami-text-pretty`, `sami-text-nowrap`, `sami-text-break` |

## Tarjetas y paneles (`sami-panel`)

Superficie plana con borde fino (`--sami-surface`, `--sami-line`, `--sami-radius-lg`). **Los paneles no se anidan**: dentro de un panel usa `--sami-surface-2` o separadores.

| Qué | Clases |
|---|---|
| Estructura | `sami-panel--flush` (imagen a sangre), `__media` (`--square`), `__body`, `__header`, `__eyebrow`, `__title`, `__text`, `__meta`, `__figure`, `__checks`, `__actions`, `__foot` (`--end`) |
| Variantes | `--horizontal`, `--overlay`, `--interactive` (toda la tarjeta es un enlace), `--muted`, `--elevated`, `--dashed` (huecos para añadir), `--selected` |
| Franja de estado | `--accent`, `--success`, `--warning`, `--danger`, `--info` |

```html
<article class="sami-panel sami-panel--flush sami-panel--interactive">
  <img class="sami-panel__media" src="evento.jpg" alt="">
  <div class="sami-panel__body">
    <p class="sami-panel__eyebrow">Evento · 20 dic</p>
    <h3 class="sami-panel__title"><a href="/eventos/1">Encuentro anual de clientes</a></h3>
    <p class="sami-panel__text">Novedades de producto y sesión de preguntas.</p>
  </div>
  <div class="sami-panel__foot">…</div>
</article>
```

## Tablas simples

`sami-tbl` (`--striped`, `--hover`, `--bordered`, `--borderless`, `--compact`) dentro de `sami-tbl-wrap` (desplazamiento horizontal en móvil). Cifras alineadas a la derecha con `sami-tabular-nums`. Para buscar, ordenar o paginar, el componente `sami-data-table`.

## Imágenes

`sami-img-fluid`, `sami-img-thumbnail`, `sami-figure` + `sami-figure-caption`, `sami-ratio sami-ratio-16x9` (también `1x1`, `4x3`, `3x2`, `21x9`).

## Kit solo CSS (sin JavaScript)

Las mismas clases que pintan `sami-button`, `sami-badge`, `sami-alert` y `sami-checkbox`, para páginas sin JS, correos HTML o plantillas de servidor. Van en la capa `@layer sami-kit`: cualquier estilo tuyo les gana.

```html
<button class="sami-btn sami-btn--primary" type="submit">Guardar cliente</button>
<button class="sami-btn sami-btn--ghost" type="reset">Limpiar</button>
<!-- también: --secondary, --danger, --danger-ghost, --sm, --lg, --block, --pill, --circle, --icon-only, --loading -->

<span class="sami-badge sami-badge--soft sami-badge--success">Pagada</span>
<!-- también: --solid, --outline, --muted, --sm, --square; tonos --neutral, --accent, --success, --warning, --danger, --info, --critical, --discovery -->

<div class="sami-alert sami-alert--soft sami-alert--info" role="status">
  <div class="sami-alert__body">
    <p class="sami-alert__title">Nueva versión del informe</p>
    <div class="sami-alert__text">Los datos de febrero se recalcularon.</div>
  </div>
</div>

<label class="sami-check">
  <span class="sami-check__box">
    <input class="sami-check__input" type="checkbox" />
    <span class="sami-check__tick" aria-hidden="true"></span>
  </span>
  <span class="sami-check__text">
    <span class="sami-check__label">Enviar copia al contador</span>
    <span class="sami-check__hint">Recibe el PDF y el XML.</span>
  </span>
</label>
```

Radios: el mismo marcado con `type="radio"` y sin `sami-check__tick`.

## Contador sobre un botón de icono

```html
<span class="sami-count-anchor">
  <sami-button variant="ghost" icon-only icon="bell" label="Notificaciones, 3 nuevas"></sami-button>
  <sami-badge class="sami-count" tone="danger" variant="solid" aria-hidden="true">3</sami-badge>
</span>
```

El número va también en el `label`; el contador es decorativo.

## Texturas

`sami-texture-grain`, `sami-texture-dots`, `sami-texture-grid` (decorativas, una por página, en superficies sin datos) y `sami-texture-hatch` (rayado a 45° para datos estimados o pendientes). Se apagan solas con transparencia reducida y alto contraste.

## Junto a otros frameworks de CSS

SAMI convive con Tailwind, Bootstrap y otros porque todo lleva prefijo `sami-`. Si el proyecto usa Tailwind, mapea su tema a los tokens para que todo hable el mismo idioma:

```js
// tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        accent: 'var(--sami-accent)', surface: 'var(--sami-surface)', ink: 'var(--sami-ink)',
        muted: 'var(--sami-muted)', line: 'var(--sami-line)',
      },
      borderRadius: { md: 'var(--sami-radius-md)', lg: 'var(--sami-radius-lg)' },
      fontFamily: { sans: 'var(--sami-font)' },
    },
  },
};
```
