<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-product-options>` — Opciones de producto

**Product options** · *Opções de produto* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-product-options.html

Opciones de un producto (tamaño, acompañamientos, extras): grupos
obligatorios u opcionales con mínimo y máximo, precio adicional por
opción, cantidad, instrucciones especiales y total. Al enviar comprueba los
grupos obligatorios y lleva el foco al primero que falte.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `base-price` | `basePrice` | `number` | `0` | Precio base del producto. |
| `currency` | `currency` | `string` | `'PEN'` | Moneda ISO 4217. |
| `groups` | `groups` | `ProductOptionGroup[] \| string` | `[]` | Grupos (array o JSON). |
| `max-quantity` | `maxQuantity` | `number` | `20` | Máximo del producto por pedido. |
| `notes` | `notes` | `string` | `''` | Instrucciones especiales. |
| `quantity` | `quantity` | `number` | `1` | Cantidad del producto. |
| `show-notes` | `showNotes` | `boolean` | `true` | Muestra el campo de instrucciones especiales. |
| `show-quantity` | `showQuantity` | `boolean` | `true` | Muestra el selector de cantidad. |
| `show-submit` | `showSubmit` | `boolean` | `true` | Muestra el botón de enviar con el total. |
| `submit-label` | `submitLabel` | `string` | — | Texto del botón (`{n}` = cantidad, `{total}` = total). |
| `value` | `value` | `string \| { [x: string]: Record<string, number>; }` | `{}` | Selección: `{ grupo: { opción: cantidad } }` (objeto o JSON). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `ProductOptionsDetail` | Al cambiar cualquier elección. |
| `samiSubmit` | `ProductOptionsDetail` | Al enviar con todo lo obligatorio elegido. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-product-options')`.

| Método | Firma | Descripción |
|---|---|---|
| `getDetail` | `getDetail() => Promise<ProductOptionsDetail>` | Datos actuales (selección, total, resumen). |
| `validate` | `validate() => Promise<boolean>` | Comprueba los grupos obligatorios; si falta alguno, muestra los errores y lleva el foco al primero. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ProductOptionGroup`

```ts
export interface ProductOptionGroup {
  id: string;
  label: string;
  description?: string;
  /** `single`: elegir una (radio). `multi`: varias (casillas). `quantity`: cantidad por opción. */
  type?: 'single' | 'multi' | 'quantity';
  /** Mínimo de elecciones (1 o más lo hace obligatorio). */
  min?: number;
  /** Máximo de elecciones (o de unidades en `quantity`). */
  max?: number;
  options: ProductOption[];
}
```

### `ProductOptionsValue`

```ts
export type ProductOptionsValue = Record<string, Record<string, number>>;
```

### `ProductOptionsDetail`

```ts
export interface ProductOptionsDetail {
  value: ProductOptionsValue;
  quantity: number;
  notes: string;
  unitPrice: number;
  total: number;
  valid: boolean;
  summary: string;
}
```

## Usa por dentro

`sami-icon`, `sami-quantity-stepper`, `sami-textarea`, `sami-button`
