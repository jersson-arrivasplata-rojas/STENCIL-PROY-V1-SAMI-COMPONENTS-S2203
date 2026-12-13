<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-collapse>` — Colapsable

**Collapse** · *Recolhível* · Categoría: Botones · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-collapse.html

Región que se muestra u oculta con animación de altura.

- Con `label` dibuja su propio botón de mostrar/ocultar (patrón disclosure).
- Sin `label`, la abre cualquier botón con `data-sami-toggle="collapse"` y
  `aria-controls="<id del sami-collapse>"`; el componente mantiene su
  `aria-expanded` al día.

Para varias secciones relacionadas usa sami-accordion.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `direction` | `direction` | `"horizontal" \| "vertical"` | `'vertical'` | Dirección: vertical (altura) u horizontal (ancho, para paneles laterales). |
| `label` | `label` | `string` | — | Texto del botón propio. Sin él, se usan disparadores externos. |
| `label-open` | `labelOpen` | `string` | — | Texto del botón cuando está abierto (p. ej. «Ver menos»). |
| `open` | `open` | `boolean` | `false` | Abierto. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiToggle` | `boolean` | Cambio de estado; detalle: abierto. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-collapse')`.

| Método | Firma | Descripción |
|---|---|---|
| `hide` | `hide() => Promise<void>` | Cierra. |
| `show` | `show() => Promise<void>` | Abre. |
| `toggle` | `toggle() => Promise<void>` | Alterna. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido. |

## Usa por dentro

`sami-icon`
