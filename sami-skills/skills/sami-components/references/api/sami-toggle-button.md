<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-toggle-button>` — Botón de alternar

**Toggle button** · *Botão de alternar* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-toggle-button.html

Botón de dos estados (`aria-pressed`): negrita, favorito, «mostrar detalles».
Con `target` además alterna una clase o un atributo de otro elemento, sin
escribir JavaScript (equivale al «toggler»):

  <sami-toggle-button label="Modo compacto" target="#tabla" value="is-compact"></sami-toggle-button>
  <sami-toggle-button label="Ver filtros" target="#filtros" attribute="hidden" pressed></sami-toggle-button>

Con `attribute="hidden"` el estado se invierte: pulsado = visible.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `attribute` | `attribute` | `string` | `'class'` | Atributo que se alterna en el destino: `class` (por defecto) u otro (`hidden`, `open`, `data-*`, `aria-*`). |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `icon` | `icon` | `string` | — | Icono. |
| `icon-only` | `iconOnly` | `boolean` | `false` | Solo icono (`label` queda como nombre accesible). |
| `icon-pressed` | `iconPressed` | `string` | — | Icono cuando está pulsado (p. ej. `star` → `star-filled`). |
| `label` | `label` | `string` | `''` | Texto (y nombre accesible). |
| `label-pressed` | `labelPressed` | `string` | — | Texto cuando está pulsado (opcional; el nombre accesible no cambia). |
| `pressed` | `pressed` | `boolean` | `false` | Estado. |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño. |
| `target` | `target` | `string` | — | Selector del elemento que se modifica al alternar. |
| `value` | `value` | `string` | `''` | Valor: la clase que se alterna, o el valor del atributo (vacío = atributo booleano). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `boolean` | Cambio de estado; detalle: pulsado. |

## Usa por dentro

`sami-icon`
