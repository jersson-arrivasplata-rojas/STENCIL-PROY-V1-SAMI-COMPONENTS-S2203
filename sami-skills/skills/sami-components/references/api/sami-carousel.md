<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-carousel>` — Carrusel

**Carousel** · *Carrossel* · Categoría: Medios e imágenes · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-carousel.html

Carrusel de contenido (banners, tarjetas, testimonios). Cada hijo es una
diapositiva. Usa scroll nativo con scroll-snap: deslizar con el dedo, la
rueda o el trackpad funciona sin código extra.

- Flechas y puntos para ir a cada posición; `per-view` muestra varias a la vez.
- `autoplay` avanza solo, con botón de pausa (WCAG 2.2.2). Se detiene al pasar
  el ratón o enfocar, y no arranca si el sistema pide reducir el movimiento.
  El punto actual muestra el progreso hasta el siguiente pase.
- `peek` deja asomar parte de la siguiente diapositiva (invita a deslizar).
- `indicators="labels"` cambia los puntos por el título de cada diapositiva
  (su `data-label`) sobre una barra que muestra el progreso del pase automático:
  útil en portadas con pocas diapositivas («Servicios · Sectores · Catálogo»).
- Con el foco dentro, ← / → cambian de posición e Inicio / Fin van a los extremos.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `autoplay` | `autoplay` | `number` | `0` | Milisegundos entre pases automáticos (0 = desactivado). |
| `gap` | `gap` | `number` | `16` | Separación entre diapositivas en px. |
| `indicators` | `indicators` | `"dots" \| "labels"` | `'dots'` | Indicadores: `dots` (puntos) o `labels` (el `data-label` de cada diapositiva, con barra de progreso). |
| `label` | `label` | `string` | — | Nombre accesible (p. ej. «Novedades»). |
| `loop` | `loop` | `boolean` | `false` | Al llegar al final, «siguiente» vuelve al principio. |
| `peek` | `peek` | `number` | `0` | Píxeles de la siguiente diapositiva que asoman por el borde (0 = ninguno). |
| `per-view` | `perView` | `number` | `1` | Diapositivas visibles a la vez (desde 640 px). |
| `per-view-mobile` | `perViewMobile` | `number` | `1` | Diapositivas visibles en móvil (menos de 640 px). |
| `show-arrows` | `showArrows` | `boolean` | `true` | Muestra las flechas. |
| `show-dots` | `showDots` | `boolean` | `true` | Muestra los indicadores de posición (puntos o títulos). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `number` | Se emite al cambiar de posición; detalle: índice (desde 0). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-carousel')`.

| Método | Firma | Descripción |
|---|---|---|
| `goTo` | `goTo(index: number) => Promise<void>` | Va a una posición (desde 0). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Las diapositivas (cualquier elemento). |

## Usa por dentro

`sami-icon`
