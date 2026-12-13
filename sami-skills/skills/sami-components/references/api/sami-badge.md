<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-badge>` — Insignia

**Badge** · *Selo* · Categoría: Avatares, insignias y marca · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-badge.html

Etiqueta de estado o contador. El color nunca va solo: el texto (y opcionalmente
el punto o el icono) nombra el estado.

`tone` acepta los ocho tonos base y cualquier estado de `utils/status`
(`pending`, `processing`, `online`, `deprecated`, `forbidden`…). Un estado
trae su icono (uno que gira si está en curso) y, si la etiqueta está vacía,
su nombre traducido.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `dot` | `dot` | `boolean` | `false` | Muestra un punto de estado antes del texto. |
| `icon` | `icon` | `string` | — | Icono antes del texto. Con un estado se pone solo el suyo (salvo en los de severidad); `auto` lo fuerza también en ellos y `none` lo quita. |
| `shape` | `shape` | `"pill" \| "square"` | `'pill'` | Forma: píldora (por defecto) o esquinas rectas para etiquetas de categoría. |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño. |
| `tone` | `tone` | `"accent" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'neutral'` | Tono semántico o estado (`success`, `critical`, `processing`, `offline`, `new`, `expired`…). |
| `variant` | `variant` | `"outline" \| "soft" \| "solid"` | `'soft'` | soft (fondo tenue), solid (contadores) u outline. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Texto de la etiqueta. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

## Usa por dentro

`sami-icon`
