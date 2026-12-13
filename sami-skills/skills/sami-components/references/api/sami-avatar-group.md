<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-avatar-group>` — Grupo de avatares

**Avatar group** · *Grupo de avatares* · Categoría: Avatares, insignias y marca · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-avatar-group.html

Avatares apilados con un contador «+N» para el resto (equipo de un
proyecto, participantes). El contador lista los nombres ocultos en su
nombre accesible y en el tooltip nativo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `items` | `items` | `AvatarGroupItem[] \| string` | `[]` | Personas: array o JSON `[{ "name": "Ana Torres", "src": "…" }]`. |
| `label` | `label` | `string` | — | Nombre accesible del grupo (p. ej. «Equipo del proyecto»). |
| `max` | `max` | `number` | `4` | Máximo de avatares visibles antes del «+N». |
| `shape` | `shape` | `"circle" \| "square"` | `'circle'` | Forma de los avatares. |
| `size` | `size` | `number` | `36` | Tamaño en px. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `AvatarGroupItem`

```ts
export interface AvatarGroupItem {
  name: string;
  src?: string;
  status?: 'online' | 'away' | 'busy' | 'offline';
}
```

## Usa por dentro

`sami-avatar`
