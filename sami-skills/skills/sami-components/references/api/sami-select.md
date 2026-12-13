<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-select>` — Select

**Select** · *Select* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-select.html

Selector de una opción con lista propia (mismo estilo en todos los navegadores y temas).
Sigue el patrón «combobox de solo selección» de WAI-ARIA:
↓ ↑ Enter o Espacio abren; dentro, ↑ ↓ Inicio Fin Re Pág Av Pág recorren,
Enter o Espacio eligen, Esc cierra sin cambiar y escribir salta a la opción que empieza así.
Con `native` usa el <select> del sistema (útil en formularios muy largos en móvil).
Con `interface="action-sheet"` las opciones salen en una hoja de acciones desde abajo (apps móviles).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Error. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visualmente. |
| `hint` | `hint` | `string` | — | Texto de ayuda. |
| `interface` | `interface` | `"action-sheet" \| "list"` | `'list'` | Cómo se muestran las opciones: lista bajo el campo o hoja de acciones desde abajo (móvil). |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `label-position` | `labelPosition` | `"inline" \| "top"` | `'top'` | Disposición de la etiqueta: arriba o a la izquierda (barras de filtros). |
| `name` | `name` | `string` | — | name para formularios. |
| `native` | `native` | `boolean` | `false` | Usa el <select> nativo del sistema en lugar de la lista propia. |
| `options` | `options` | `(string \| SelectOption)[] \| string` | `[]` | Opciones: array o JSON. Acepta strings o {value,label,disabled,description,icon}. |
| `placeholder` | `placeholder` | `string` | — | Opción vacía inicial (p. ej. "Todos los planes"). |
| `required` | `required` | `boolean` | `false` | Obligatorio: sin opción elegida, `checkValidity()` muestra el error. |
| `required-message` | `requiredMessage` | `string` | — | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Elige una opción». |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño. |
| `validation` | `validation` | `"proactive" \| "reactive"` | — | Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. |
| `value` | `value` | `string` | `''` | Valor seleccionado. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al cambiar la selección. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-select')`.

| Método | Firma | Descripción |
|---|---|---|
| `checkValidity` | `checkValidity() => Promise<boolean>` | Valida ahora y muestra el error si lo hay. Devuelve si es válido. |
| `resetValidation` | `resetValidation() => Promise<void>` | Quita el error calculado y vuelve al estado inicial. |
| `setFocus` | `setFocus() => Promise<void>` | Lleva el foco al control. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `SelectOption`

```ts
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Texto secundario bajo la etiqueta (solo en la lista propia). */
  description?: string;
  /** Icono a la izquierda (solo en la lista propia). */
  icon?: string;
}
```

### `ValidationMode`

```ts
export type ValidationMode = 'proactive' | 'reactive';
```

## Usa por dentro

`sami-icon`, `sami-action-sheet`
