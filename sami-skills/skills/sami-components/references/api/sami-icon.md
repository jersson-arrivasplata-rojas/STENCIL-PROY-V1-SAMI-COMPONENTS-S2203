<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-icon>` — Icono

**Icon** · *Ícone* · Categoría: Avatares, insignias y marca · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-icon.html

Icono de interfaz.
- Con `name`: dibuja un SVG del registro (un solo set de línea, ver utils/icons.ts).
- Sin `name`: modo legacy, renderiza <i class="..."> para fuentes de iconos.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `filled` | `filled` | `boolean` | `false` | Relleno con color actual (p. ej. estrella activa). |
| `label` | `label` | `string` | — | Texto alternativo. Si se omite, el icono es decorativo (aria-hidden). |
| `name` | `name` | `string` | — | Nombre del icono del registro (p. ej. "search", "bell", "chevron-down"). |
| `size` | `size` | `number` | `16` | Tamaño en px. |
| `stroke-width` | `strokeWidth` | `number` | `2` | Grosor de trazo. |
