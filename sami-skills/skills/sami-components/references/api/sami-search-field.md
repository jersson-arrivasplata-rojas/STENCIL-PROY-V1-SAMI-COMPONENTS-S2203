<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-search-field>` — Segmento de búsqueda

**Search segment** · *Segmento de busca* · Categoría: Búsqueda y filtros · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-search-field.html

Segmento de `sami-search-bar`: una etiqueta arriba («Destino») y el valor
debajo («Cusco»).

- `type="text"`: campo de texto con sugerencias (combobox).
- `type="panel"`: botón que abre un panel con lo que pongas dentro
  (`sami-range-calendar`, `sami-guest-picker`, una lista…). Si dentro hay
  uno de esos dos, el resumen del valor se actualiza solo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `anchor` | `anchor` | `"bar" \| "field"` | `'field'` | El panel se alinea con el campo (`field`) o con toda la barra (`bar`). |
| `clearable` | `clearable` | `boolean` | `true` | Botón «Borrar» cuando hay valor. |
| — (solo JS) | `data` | `unknown` | — | Valor «de datos» del panel (p. ej. el rango ISO); se envía en `samiSearch` si existe. |
| `icon` | `icon` | `string` | — | Icono a la izquierda. |
| `label` | `label` | `string` | — | **Obligatoria.** Etiqueta (arriba, pequeña). |
| `name` | `name` | `string` | — | Clave del valor en `samiSearch`. |
| `open` | `open` | `boolean` | `false` | Abierto. |
| `panel-width` | `panelWidth` | `string` | `'360px'` | Ancho del panel (`auto`: el del contenido; para calendarios usa un ancho fijo, p. ej. `720px`). |
| `placeholder` | `placeholder` | `string` | — | Texto cuando no hay valor. |
| `suggestions` | `suggestions` | `SearchSuggestion[] \| string` | `[]` | Sugerencias para `type="text"` (array o JSON). |
| `type` | `type` | `"panel" \| "text"` | `'panel'` | `text` (escribir con sugerencias) o `panel` (abre un panel). |
| `value` | `value` | `string` | `''` | Valor (texto del campo o resumen visible del panel). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiAdvance` | `void` | Pide pasar al siguiente segmento (al completar un rango, por ejemplo). |
| `samiClose` | `void` | Se cerró. |
| `samiFieldChange` | `{ value: string; data?: unknown; suggestion?: SearchSuggestion; }` | Eligieron una sugerencia o cambió el valor; detalle: valor y datos. |
| `samiInput` | `string` | Escribieron en el campo; detalle: texto. |
| `samiOpen` | `void` | Se abrió el panel o las sugerencias. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-search-field')`.

| Método | Firma | Descripción |
|---|---|---|
| `hide` | `hide() => Promise<void>` | Cierra. |
| `setFocus` | `setFocus() => Promise<void>` | Enfoca el campo o su botón. |
| `show` | `show(focus?: boolean) => Promise<void>` | Abre el panel (y enfoca su primer control si `focus`). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido del panel (`type="panel"`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `SearchSuggestion`

```ts
export interface SearchSuggestion {
  value: string;
  label: string;
  description?: string;
  icon?: string;
  /** Encabezado de grupo («Destinos populares», «Búsquedas recientes»). */
  group?: string;
}
```

## Usa por dentro

`sami-icon`
