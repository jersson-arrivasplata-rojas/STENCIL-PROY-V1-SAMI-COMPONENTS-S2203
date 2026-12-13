<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-stepper>` — Pasos

**Stepper** · *Etapas* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-stepper.html

Progreso en formularios por pasos (alta, configuración, checkout…).
Cada paso se anuncia con su estado (completado, actual, pendiente) y el
actual lleva aria-current="step". Con `clickable`, los pasos completados
permiten volver atrás.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `clickable` | `clickable` | `boolean` | `false` | Permite volver a pasos completados haciendo clic. |
| `current` | `current` | `number` | `0` | Índice del paso actual (desde 0). |
| `label` | `label` | `string` | — | Nombre accesible de la lista de pasos («Hitos del proyecto»). |
| `orientation` | `orientation` | `"horizontal" \| "vertical"` | `'horizontal'` | Disposición. En pantallas estrechas el horizontal muestra solo el paso actual. |
| `steps` | `steps` | `StepItem[] \| string` | `[]` | Pasos: array o JSON `[{ "label": "Cuenta", "description": "Datos básicos" }]`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiStepClick` | `number` | Se emite al pulsar un paso completado (con `clickable`); el detalle es su índice. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `StepItem`

```ts
export interface StepItem {
  label: string;
  description?: string;
}
```

## Usa por dentro

`sami-icon`
