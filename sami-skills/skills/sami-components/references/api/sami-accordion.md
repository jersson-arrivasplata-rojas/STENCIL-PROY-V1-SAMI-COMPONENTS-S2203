<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-accordion>` — Acordeón

**Accordion** · *Acordeão* · Categoría: Listas y árboles · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-accordion.html

Agrupa varias <sami-accordion-item>. Sin `multiple`, abrir una sección
cierra las demás (útil en preguntas frecuentes y ajustes largos).
Con `toggle-all`, una barra encima ofrece «Expandir todo / Contraer todo»
(listas largas de experiencia, cambios o requisitos que se leen completas).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `bordered` | `bordered` | `boolean` | `false` | Con borde y fondo de tarjeta. |
| `multiple` | `multiple` | `boolean` | `false` | Permite varias secciones abiertas a la vez. |
| `toggle-all` | `toggleAll` | `boolean` | `false` | Muestra el botón «Expandir todo / Contraer todo». Implica `multiple`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-accordion')`.

| Método | Firma | Descripción |
|---|---|---|
| `collapseAll` | `collapseAll() => Promise<void>` | Cierra todas las secciones. |
| `expandAll` | `expandAll() => Promise<void>` | Abre todas las secciones. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Elementos <sami-accordion-item>. |
| `summary` | Texto a la izquierda del botón «Expandir todo» (p. ej. «9 posiciones · más reciente primero»). |
