<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-action-sheet>` — Hoja de acciones

**Action sheet** · *Folha de ações* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-action-sheet.html

Hoja de acciones (action sheet): lista de opciones que sube desde abajo, con
Cancelar aparte. Tiene el mismo diseño de SAMI en Android, iOS y escritorio; en
pantallas anchas no pasa de 640 px y queda centrada.
Atrapa el foco, se cierra con Esc, con el fondo o con el botón «atrás» de Android,
y devuelve el foco al elemento que la abrió.

Desde código: `const { value } = await sami.actionSheet({ heading, buttons })`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `buttons` | `buttons` | `ActionSheetButton[] \| string` | `[]` | Acciones: JSON o array de `{ label, value?, icon?, role?, disabled? }`. |
| `cancel-label` | `cancelLabel` | `string` | — | Texto del botón Cancelar si `buttons` no trae uno con `role: 'cancel'`. Vacío para quitarlo. |
| `description` | `description` | `string` | — | Texto bajo el título. |
| `heading` | `heading` | `string` | — | Título (opcional) sobre las acciones. |
| `open` | `open` | `boolean` | `false` | Abierta. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiClose` | `ActionSheetResult` | Se emite al cerrar, con lo elegido o `{ role: 'cancel' }`. |
| `samiSelect` | `ActionSheetResult` | Se emite al elegir una acción: `{ value, role, index }`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-action-sheet')`.

| Método | Firma | Descripción |
|---|---|---|
| `dismiss` | `dismiss() => Promise<void>` | Cierra la hoja (como cancelar). |
| `present` | `present() => Promise<void>` | Abre la hoja. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ActionSheetButton`

```ts
export interface ActionSheetButton {
  /** Texto del botón. */
  label: string;
  /** Valor que llega en `samiSelect` (por defecto, el texto). */
  value?: string;
  /** Icono a la izquierda. */
  icon?: string;
  /** `destructive`: en rojo (eliminar, salir). `cancel`: va aparte, al final. */
  role?: 'destructive' | 'cancel';
  disabled?: boolean;
}
```

### `ActionSheetResult`

```ts
export interface ActionSheetResult {
  /** Valor del botón elegido; vacío si se canceló. */
  value?: string;
  /** `cancel` si se cerró sin elegir (botón Cancelar, fondo, Esc o «atrás»). */
  role?: 'destructive' | 'cancel' | 'selected';
  index?: number;
}
```

## Usa por dentro

`sami-icon`
