<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-spinner>` — Spinner

**Spinner** · *Spinner* · Categoría: Botones · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-spinner.html

Indicador de carga para esperas cortas sin forma conocida (para contenido
con forma conocida usa sami-skeleton). Anuncia `label` a lectores de pantalla.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `label` | `label` | `string` | — | Texto para lectores de pantalla (por defecto «Cargando…»). |
| `show-label` | `showLabel` | `boolean` | `false` | Muestra `label` también en pantalla, junto al indicador. |
| `size` | `size` | `"lg" \| "md" \| "sm" \| number` | `'md'` | Tamaño: sm 16px, md 24px, lg 40px o un número en píxeles. |
| `tone` | `tone` | `"accent" \| "current" \| "muted"` | `'accent'` | Color: acento, el del texto que lo rodea o apagado. |
| `variant` | `variant` | `"dots" \| "ring"` | `'ring'` | Forma: anillo que gira o tres puntos que laten. |
