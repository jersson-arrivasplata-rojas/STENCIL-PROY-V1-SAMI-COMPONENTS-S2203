<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-amenities>` — Servicios y comodidades

**Amenities** · *Comodidades* · Categoría: Listas y árboles · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-amenities.html

Lista de servicios o comodidades con icono: «Wifi», «Cocina», «Estacionamiento
gratuito»… Muestra unos pocos y «Mostrar los 24 servicios» abre la lista
completa por grupos en un diálogo. Los no disponibles salen tachados y al final.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `columns` | `columns` | `number` | `2` | Columnas en la vista resumida. |
| `heading` | `heading` | `string` | — | Título (también del diálogo). |
| `items` | `items` | `Amenity[] \| string` | `[]` | Servicios (array o JSON). |
| `limit` | `limit` | `number` | `8` | Cuántos se ven antes de «Mostrar todos» (0 = todos). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `Amenity`

```ts
export interface Amenity {
  label: string;
  icon?: string;
  /** Aclaración («Gratis», «En la habitación»). */
  description?: string;
  /** `false`: no disponible (tachado, al final). */
  available?: boolean;
  /** Grupo en la vista completa («Baño», «Cocina», «Seguridad»). */
  group?: string;
}
```

## Usa por dentro

`sami-icon`, `sami-button`, `sami-modal`
