<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-brand>` — Marca

**Brand** · *Marca* · Categoría: Avatares, insignias y marca · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-brand.html

Marca de la aplicación: logotipo, nombre y una segunda línea (espacio de
trabajo, plan). Va en la barra lateral de `sami-app-shell`, en `.sami-sidebar`
o en cualquier cabecera; dentro de la barra lateral toma sus colores.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `description` | `description` | `string` | — | Segunda línea: espacio de trabajo, plan, entorno… |
| `href` | `href` | `string` | — | Enlace (normalmente a la página de inicio). |
| `label` | `label` | `string` | — | Nombre accesible del enlace, si debe decir algo más que el nombre (p. ej. «SAMI Suite, inicio»). |
| `layout` | `layout` | `"row" \| "stacked"` | `'row'` | En fila (logo y nombre al lado) o apilada (logo encima, centrada: presentación de marca, acceso, splash). |
| `name` | `name` | `string` | — | **Obligatoria.** Nombre de la aplicación o la empresa. |

## Slots

| Slot | Contenido |
|---|---|
| `logo` | Logotipo (SVG o imagen de unos 32 px). Sin él se dibujan las iniciales. |
