<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-feedback-form>` — Formulario de sugerencias

**Feedback form** · *Formulário de sugestões* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-feedback-form.html

Formulario para pedir mejoras, componentes nuevos o informar de errores.
Valida al enviar (título y descripción obligatorios), arma la solicitud en Markdown y emite
`samiSubmit` (cancelable). Con `issue-url` (p. ej. `https://github.com/tu-org/tu-repo/issues/new`)
abre además la incidencia ya rellenada en una pestaña nueva: el sitio no envía nada por su cuenta.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `issue-url` | `issueUrl` | `string` | — | Dirección de «nueva incidencia» (GitHub, GitLab…). Si existe, al enviar se abre con el título y el texto. |
| `kind` | `kind` | `string` | — | Tipo elegido al empezar. |
| `kinds` | `kinds` | `FeedbackKind[] \| string` | `[]` | Tipos de solicitud. Por defecto: componente nuevo, mejora, error y documentación. |
| `submit-label` | `submitLabel` | `string` | — | Texto del botón de enviar. Por defecto «Enviar solicitud». |
| `topics` | `topics` | `(string \| ComboboxOption)[] \| string` | `[]` | Componentes o páginas para «¿Sobre qué?» (con buscador). Sin lista, es un campo de texto. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiSubmit` | `FeedbackRequest` | Al enviar sin errores. Cancelable: `preventDefault()` para no abrir `issue-url` y enviarla tú. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-feedback-form')`.

| Método | Firma | Descripción |
|---|---|---|
| `getValue` | `getValue() => Promise<FeedbackRequest>` | La solicitud con los valores actuales (sin validar). |
| `reset` | `reset() => Promise<void>` | Vacía el formulario. |
| `submit` | `submit() => Promise<FeedbackRequest \| null>` | Valida y envía. Devuelve la solicitud o `null` si hay errores. |
| `validate` | `validate() => Promise<boolean>` | Comprueba los campos, muestra los errores y enfoca el primero. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `FeedbackKind`

```ts
export interface FeedbackKind {
  value: string;
  label: string;
  /** Texto de ayuda bajo la opción. */
  description?: string;
}
```

### `ComboboxOption`

```ts
export interface ComboboxOption {
  value: string;
  label: string;
  /** Texto secundario en la lista. */
  hint?: string;
  /** Agrupa opciones bajo un encabezado. */
  group?: string;
  disabled?: boolean;
}
```

### `FeedbackRequest`

```ts
export interface FeedbackRequest {
  kind: string;
  /** Texto visible del tipo («Mejora de un componente»). */
  kindLabel: string;
  /** Componente o página a la que se refiere (puede ir vacío). */
  topic: string;
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  link: string;
  /** La solicitud en Markdown (para una incidencia, un correo o un chat). */
  markdown: string;
}
```

## Usa por dentro

`sami-alert`, `sami-button`, `sami-copy-button`, `sami-radio-group`, `sami-combobox`, `sami-text-field`, `sami-select`, `sami-textarea`
