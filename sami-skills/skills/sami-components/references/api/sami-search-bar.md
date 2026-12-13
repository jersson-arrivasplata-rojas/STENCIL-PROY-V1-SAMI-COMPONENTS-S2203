<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-search-bar>` — Barra de búsqueda

**Search bar** · *Barra de busca* · Categoría: Búsqueda y filtros · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-search-bar.html

Buscador de varios campos en una sola barra (destino · fechas · viajeros ·
servicio + «Buscar»), como el de los sitios de viajes, reservas o
inmobiliarias. Cada segmento es un `sami-search-field`.

- Solo un segmento abierto a la vez; el activo se resalta.
- Al elegir un destino o completar las fechas pasa solo al siguiente segmento.
- En pantallas estrechas los segmentos se apilan.
- Enviar (botón o Intro) emite `samiSearch` con `{ name: valor }` de cada segmento.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `auto-advance` | `autoAdvance` | `boolean` | `true` | Pasa al siguiente segmento al completar uno. |
| `icon-only` | `iconOnly` | `boolean` | `false` | Botón solo con icono (barra compacta). |
| `label` | `label` | `string` | — | Nombre accesible del buscador. |
| `size` | `size` | `"lg" \| "md"` | `'lg'` | Tamaño. |
| `submit-label` | `submitLabel` | `string` | — | Texto del botón. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiSearch` | `string \| unknown` | Enviaron la búsqueda; detalle: valores por `name` (y `data` si el segmento la tiene). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-search-bar')`.

| Método | Firma | Descripción |
|---|---|---|
| `getValues` | `getValues() => Promise<Record<string, unknown>>` | Valores actuales por `name`. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Segmentos `sami-search-field`. |

## Usa por dentro

`sami-button`
