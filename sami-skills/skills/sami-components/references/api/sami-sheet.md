<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-sheet>` — Hoja inferior

**Bottom sheet** · *Folha inferior* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-sheet.html

Hoja inferior con alturas de parada (bottom sheet): sube desde abajo y se queda en
una de sus alturas (`breakpoints`, fracciones de la pantalla). Se arrastra por el asa
o la cabecera; al soltar va a la altura más cercana y, si se baja del todo, se cierra.
Con teclado, el asa es un botón: Enter cambia de altura y ↑ ↓ suben o bajan.
Se cierra con Esc, con el fondo, con el botón «atrás» de Android o con `dismiss()`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `breakpoints` | `breakpoints` | `number[] \| string` | `[0.5, 1]` | Alturas de parada, de 0 a 1 (fracción del alto de la pantalla): JSON o array. `auto`: la hoja toma el alto de su contenido y solo se arrastra hacia abajo para cerrar. |
| `close-button` | `closeButton` | `boolean` | `true` | Muestra el botón Cerrar en la cabecera. |
| `dismissible` | `dismissible` | `boolean` | `true` | Se puede cerrar con el fondo, Esc o arrastrando hacia abajo. |
| `handle` | `handle` | `boolean` | `true` | Muestra el asa para arrastrar. |
| `heading` | `heading` | `string` | — | Título de la hoja. |
| `initial-breakpoint` | `initialBreakpoint` | `number` | — | Altura al abrir (una de `breakpoints`; por defecto la primera). |
| `open` | `open` | `boolean` | `false` | Abierta. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiBreakpoint` | `{ value: number; }` | Se emite al cambiar de altura: `{ value }`. |
| `samiClose` | `void` | Se emite al cerrar. |
| `samiOpen` | `void` | Se emite al abrir. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-sheet')`.

| Método | Firma | Descripción |
|---|---|---|
| `dismiss` | `dismiss() => Promise<void>` | Cierra la hoja. |
| `getBreakpoint` | `getBreakpoint() => Promise<number>` | Altura actual (fracción de la pantalla). |
| `present` | `present() => Promise<void>` | Abre la hoja. |
| `setBreakpoint` | `setBreakpoint(value: number) => Promise<void>` | Lleva la hoja a una de sus alturas. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido de la hoja (hace scroll si no cabe). |
| `footer` | Acciones fijas al pie (Cancelar, Listo…). |

## Usa por dentro

`sami-icon`
