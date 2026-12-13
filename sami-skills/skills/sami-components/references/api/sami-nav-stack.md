<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-nav-stack>` — Pila de pantallas

**Screen stack** · *Pilha de telas* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-nav-stack.html

Navegación por pantallas, como en una app: cada hijo con `data-screen="id"` es una
pantalla; `push('id')` entra con una transición y `pop()` vuelve. Se vuelve también
deslizando desde el borde izquierdo, con el botón «atrás» de Android, con el botón
atrás de `sami-toolbar` y, con `history`, con el atrás del navegador.
Cada pantalla conserva su scroll; el foco pasa al título de la pantalla nueva.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `history` | `history` | `boolean` | `false` | Usa el historial del navegador: el atrás del navegador vuelve de pantalla. |
| `root` | `root` | `string` | — | Pantalla raíz (por defecto, la primera). |
| `swipe-back` | `swipeBack` | `boolean` | `true` | Permite volver deslizando desde el borde izquierdo. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiNavChange` | `NavChange` | Se emite al cambiar de pantalla. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-nav-stack')`.

| Método | Firma | Descripción |
|---|---|---|
| `canGoBack` | `canGoBack() => Promise<boolean>` | Hay pantalla a la que volver. |
| `getStack` | `getStack() => Promise<string[]>` | Pila actual, de la raíz a la visible. |
| `pop` | `pop() => Promise<void>` | Vuelve a la pantalla anterior. |
| `popToRoot` | `popToRoot() => Promise<void>` | Vuelve a la pantalla raíz. |
| `push` | `push(id: string) => Promise<void>` | Entra en una pantalla. |
| `setRoot` | `setRoot(id: string) => Promise<void>` | Cambia la raíz y vacía la pila (pestañas de la barra inferior). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Pantallas: elementos con `data-screen` (y `data-title` opcional). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `NavChange`

```ts
export interface NavChange {
  /** Pantalla visible. */
  id: string;
  /** Pantalla anterior. */
  from?: string;
  /** `forward` al entrar, `back` al volver. */
  direction: 'forward' | 'back' | 'root';
  /** Pila de pantallas, de la raíz a la actual. */
  stack: string[];
}
```
