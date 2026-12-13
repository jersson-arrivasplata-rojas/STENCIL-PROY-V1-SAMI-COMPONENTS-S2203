<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-quantity-stepper>` — Selector de cantidad

**Quantity stepper** · *Seletor de quantidade* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-quantity-stepper.html

Cantidad con − y + para carritos, menús y entradas. Con `collapsible`
(por defecto) y cantidad 0 se ve como un botón «Agregar»; al pulsarlo pasa a
− 1 +, y en 1 el − se convierte en papelera. El foco sigue al control que
aparece, para no perderse con teclado.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `add-label` | `addLabel` | `string` | — | Texto del botón de agregar. |
| `collapsible` | `collapsible` | `boolean` | `true` | Con cantidad 0 muestra un botón «Agregar» en lugar de − 0 +. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado (p. ej. producto agotado). |
| `label` | `label` | `string` | — | Nombre accesible del grupo (por defecto «Cantidad de …» con `name`, o «Cantidad»). |
| `max` | `max` | `number` | `99` | Máximo. |
| `min` | `min` | `number` | `0` | Mínimo (con `collapsible`, 0 muestra el botón «Agregar»). |
| `name` | `name` | `string` | — | Nombre del producto, para los nombres accesibles («Quitar un Lomo saltado»). |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño. |
| `step` | `step` | `number` | `1` | Paso de cada pulsación. |
| `value` | `value` | `number` | `0` | Cantidad actual. |
| `variant` | `variant` | `"outline" \| "solid"` | `'solid'` | `solid`: botón de acento; `outline`: borde. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `number` | Al cambiar la cantidad. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-quantity-stepper')`.

| Método | Firma | Descripción |
|---|---|---|
| `setFocus` | `setFocus() => Promise<void>` | Lleva el foco al control visible. |

## Usa por dentro

`sami-icon`
