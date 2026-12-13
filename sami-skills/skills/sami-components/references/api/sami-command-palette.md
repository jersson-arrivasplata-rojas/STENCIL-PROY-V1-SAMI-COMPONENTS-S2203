<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-command-palette>` — Paleta de comandos

**Command palette** · *Paleta de comandos* · Categoría: Búsqueda y filtros · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-command-palette.html

Paleta de comandos / buscador global (⌘K o Ctrl K, o el buscador de <sami-topbar>).
Patrón combobox + listbox: ↑↓ mueven, Enter abre, Esc limpia y luego cierra.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `hotkey` | `hotkey` | `boolean` | `true` | Atajo global ⌘K / Ctrl K. |
| `items` | `items` | `CommandItem[] \| string` | `[]` | Elementos buscables (array o JSON). |
| `placeholder` | `placeholder` | `string` | `'Busca páginas, informes y acciones…'` | Placeholder del campo. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiSelect` | `CommandItem` | Se emite al elegir un elemento (si no tiene href, gestiona tú la acción). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-command-palette')`.

| Método | Firma | Descripción |
|---|---|---|
| `hide` | `hide() => Promise<void>` | Cierra la paleta. |
| `show` | `show() => Promise<void>` | Abre la paleta. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CommandItem`

```ts
export interface CommandItem {
  id?: string;
  label: string;
  group?: string;
  icon?: string;
  href?: string;
  hint?: string;
  keywords?: string;
}
```

## Usa por dentro

`sami-icon`, `sami-kbd`
