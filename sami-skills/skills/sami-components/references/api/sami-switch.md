<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-switch>` — Interruptor

**Switch** · *Interruptor* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-switch.html

Interruptor para ajustes que se aplican al instante (activar/desactivar).
Para opciones que se confirman con un botón "Guardar", usa sami-checkbox.
Es un <input type="checkbox" role="switch">: se envía con el formulario y
los lectores de pantalla lo anuncian como "activado/desactivado".

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `checked` | `checked` | `boolean` | `false` | Activado. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `hint` | `hint` | `string` | — | Texto secundario bajo la etiqueta. |
| `label` | `label` | `string` | — | Texto del interruptor. |
| `label-first` | `labelFirst` | `boolean` | `false` | Coloca el interruptor después del texto (filas de ajustes). |
| `name` | `name` | `string` | — | name del input (formularios). |
| `value` | `value` | `string` | `'on'` | value enviado con el formulario cuando está activado. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `boolean` | Se emite al cambiar; el detalle es el nuevo estado. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-switch')`.

| Método | Firma | Descripción |
|---|---|---|
| `setFocus` | `setFocus() => Promise<void>` | Enfoca el interruptor. |
