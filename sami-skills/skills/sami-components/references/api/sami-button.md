<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-button>` — Botón

**Button** · *Botão* · Categoría: Botones · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-button.html

Botón del sistema. Renderiza <button> o, con `href`, un <a>.
Estados: hover, active (scale .97), focus-visible, disabled y loading.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `block` | `block` | `boolean` | `false` | Ocupa todo el ancho disponible. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilita el botón. |
| `haspopup` | `haspopup` | `string` | — | Indica que el botón abre un menú (lo gestiona sami-popover). |
| `href` | `href` | `string` | — | Convierte el botón en enlace. |
| `icon` | `icon` | `string` | — | Icono antes del texto (nombre de sami-icon). |
| `icon-end` | `iconEnd` | `string` | — | Icono después del texto. |
| `icon-only` | `iconOnly` | `boolean` | `false` | Botón solo-icono: cuadrado. Requiere `label` para lectores de pantalla. |
| `label` | `label` | `string` | — | Texto del botón. Úsalo en vez de cambiar `textContent` (que borraría el botón interno). En botones solo-icono es el nombre accesible y el tooltip nativo. |
| `loading` | `loading` | `boolean` | `false` | Muestra un indicador de carga, bloquea el botón y anuncia aria-busy. |
| `pressed` | `pressed` | `boolean` | — | Estado presionado (botones de alternancia, p. ej. "Destacar"). |
| `shape` | `shape` | `"circle" \| "default" \| "pill"` | `'default'` | Forma: esquinas del sistema, píldora, o círculo (para botones solo-icono). |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño: sm (30px), md (36px), lg (44px). |
| `target` | `target` | `string` | — | Destino del enlace. |
| `type` | `type` | `"button" \| "reset" \| "submit"` | `'button'` | Tipo nativo del botón. |
| `variant` | `variant` | `"danger" \| "danger-ghost" \| "ghost" \| "primary" \| "secondary"` | `'secondary'` | Variante visual: primary (acción principal, una por zona), secondary, ghost, danger, danger-ghost. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Texto del botón. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ButtonSize`

```ts
export type ButtonSize = 'sm' | 'md' | 'lg';
```

### `ButtonVariant`

```ts
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-ghost';
```

## Usa por dentro

`sami-icon`
