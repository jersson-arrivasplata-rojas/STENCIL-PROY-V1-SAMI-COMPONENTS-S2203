<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-empty-state>` — Estado vacío

**Empty state** · *Estado vazio* · Categoría: Avisos y estados · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-empty-state.html

Estado vacío que enseña la interfaz: dice qué pasó y cuál es el siguiente paso.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `description` | `description` | `string` | — | Explicación y siguiente paso. |
| `heading` | `heading` | `string` | `''` | Titular corto. |
| `icon` | `icon` | `string` | `'inbox'` | Icono. |
| `size` | `size` | `"compact" \| "md"` | `'md'` | compact: dentro de tablas, gráficos y paneles pequeños. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Acciones (p. ej. "Limpiar búsqueda", "Nuevo informe"). |

## Usa por dentro

`sami-icon`
