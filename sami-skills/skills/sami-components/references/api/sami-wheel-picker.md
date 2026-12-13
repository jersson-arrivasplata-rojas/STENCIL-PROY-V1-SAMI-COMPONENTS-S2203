<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-wheel-picker>` — Selector de rueda

**Wheel picker** · *Seletor de roda* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-wheel-picker.html

Selector de rueda: una o varias columnas que se deslizan con el dedo y se detienen en
una opción, como el selector de fecha y hora del celular. Cada columna es una lista
(`role="listbox"`): con el foco, ↑ ↓ cambian de opción, Re Pág / Av Pág saltan 5,
Inicio y Fin van a los extremos, y escribir salta a la opción que empieza así.
Un toque en una opción la elige.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `columns` | `columns` | `WheelColumn[] \| string` | `[]` | Columnas: JSON o array de `{ name, label?, options, value? }`. |
| `label` | `label` | `string` | — | Nombre accesible del conjunto. |
| `visible-rows` | `visibleRows` | `number` | `5` | Filas visibles (impar: la del centro es la elegida). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `{ name: string; value: string; values: Record<string, string>; }` | Se emite al detenerse en otra opción: `{ name, value, values }`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-wheel-picker')`.

| Método | Firma | Descripción |
|---|---|---|
| `getValues` | `getValues() => Promise<Record<string, string>>` | Valores elegidos por columna. |
| `setValue` | `setValue(name: string, value: string) => Promise<void>` | Elige un valor en una columna (sin emitir `samiChange`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `WheelColumn`

```ts
export interface WheelColumn {
  /** Nombre de la columna (clave en el valor). */
  name: string;
  /** Nombre accesible de la columna («Hora», «Minutos»…). */
  label?: string;
  options: Array<WheelOption | string>;
  /** Valor elegido. */
  value?: string;
  /** Ancho relativo (flex-grow); por defecto 1. */
  flex?: number;
  /** Alineación del texto. */
  align?: 'start' | 'center' | 'end';
}
```
