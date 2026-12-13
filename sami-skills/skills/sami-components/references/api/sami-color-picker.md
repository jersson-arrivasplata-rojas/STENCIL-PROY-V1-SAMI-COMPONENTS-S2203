<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-color-picker>` — Selector de color

**Color picker** · *Seletor de cor* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-color-picker.html

Selector de color: muestras predefinidas (grupo de radios), un panel de
color propio (área de saturación y brillo + tono, ambos con teclado),
cuentagotas donde el navegador lo permite, campo hexadecimal y, si se pide,
el contraste WCAG del color con texto blanco y oscuro.
El valor siempre es `#rrggbb` en minúsculas.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `allow-custom` | `allowCustom` | `boolean` | `true` | Permite un color fuera de la paleta (selector del sistema). |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visible. |
| `hint` | `hint` | `string` | — | Ayuda bajo el campo. |
| `label` | `label` | `string` | — | Etiqueta. |
| `name` | `name` | `string` | — | Nombre para formularios. |
| `show-contrast` | `showContrast` | `boolean` | `false` | Muestra el contraste del color con texto blanco y oscuro (AA/AAA). Útil para colores de marca y etiquetas. |
| `show-input` | `showInput` | `boolean` | `true` | Muestra el campo con el código hexadecimal. |
| `swatches` | `swatches` | `(string \| ColorSwatch)[] \| string` | `[ { value: '#2563eb' }, { value: '#0891b2' }, { value: '#16a34a' }, { value: '#ca8a04' }, { value: '#ea580c' }, { value: '#dc2626' }, { value: '#db2777' }, { value: '#7c3aed' }, { value: '#475569' }, ]` | Muestras: array o JSON de códigos o `{ value, label }`. |
| `value` | `value` | `string` | `''` | Color elegido (`#rrggbb`). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al cambiar; detalle `#rrggbb`. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ColorSwatch`

```ts
export interface ColorSwatch {
  value: string;
  /** Nombre que leen los lectores de pantalla («Azul»). Sin él se lee el código. */
  label?: string;
}
```

## Usa por dentro

`sami-icon`, `sami-button`
