<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-range-calendar>` — Calendario de rango

**Range calendar** · *Calendário de intervalo* · Categoría: Fechas y horas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-range-calendar.html

Calendario de rango en línea (uno o dos meses): ida y vuelta, entrada y
salida. Para buscadores de viajes, reservas y alquileres.

- `prices` muestra un importe bajo cada día (calendario de tarifas) y marca el más barato.
- `flexible-options` añade los chips «Fechas exactas», «± 1 día»…
- `mode="single"` elige una sola fecha (solo ida).
- `min-nights` / `max-nights` limitan la estancia.

Teclado: flechas por días, Re Pág / Av Pág por meses, Inicio / Fin de semana,
Intro o Espacio para elegir.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `currency` | `currency` | `string` | `'PEN'` | Moneda de `prices`. |
| `disabled-dates` | `disabledDates` | `string \| string[]` | `[]` | Fechas no disponibles (array o JSON de AAAA-MM-DD). |
| `first-day-of-week` | `firstDayOfWeek` | `number` | `1` | Primer día de la semana (0 domingo, 1 lunes). |
| `flexible` | `flexible` | `number` | `0` | Flexibilidad elegida (días). |
| `flexible-options` | `flexibleOptions` | `string` | `''` | Opciones de flexibilidad en días: `"0,1,2,3,7"`. Vacío: sin chips. |
| `label` | `label` | `string` | — | Nombre accesible. |
| `max` | `max` | `string` | — | Fecha máxima. |
| `max-nights` | `maxNights` | `number` | `0` | Noches máximas (0 = sin límite). |
| `min` | `min` | `string` | — | Fecha mínima (por defecto, hoy). `none` permite fechas pasadas. |
| `min-nights` | `minNights` | `number` | `1` | Noches mínimas. |
| `mode` | `mode` | `"range" \| "single"` | `'range'` | `range` (dos fechas) o `single` (una). |
| `month` | `month` | `string` | — | Primer mes visible (AAAA-MM). Por defecto, el de la fecha elegida o el actual. |
| `months` | `months` | `number` | `2` | Meses visibles a la vez (1 o 2). En pantallas estrechas se apilan. |
| `prices` | `prices` | `number \| string` | `{}` | Precio por día: `{ "2026-05-12": 420 }` (objeto o JSON). |
| `value` | `value` | `string` | `''` | Rango: `"2026-05-12/2026-05-15"` (o solo la fecha en `single`). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `RangeValue` | Al elegir (cada clic); detalle: inicio, fin (vacío hasta elegirlo), noches y flexibilidad. |
| `samiComplete` | `RangeValue` | Rango completo elegido (las dos fechas). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-range-calendar')`.

| Método | Firma | Descripción |
|---|---|---|
| `clear` | `clear() => Promise<void>` | Borra la selección. |
| `getValue` | `getValue() => Promise<RangeValue>` | Valor actual. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `RangeValue`

```ts
export interface RangeValue {
  start: string;
  end: string;
  /** Noches (o días) entre las dos fechas. */
  nights: number;
  /** Margen flexible en días (0 = fechas exactas). */
  flexible: number;
}
```

## Usa por dentro

`sami-button`
