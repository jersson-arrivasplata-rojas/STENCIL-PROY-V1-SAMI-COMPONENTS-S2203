<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-token-swatches>` — Muestras de color

**Color swatches** · *Amostras de cor* · Categoría: Diseño y rejilla · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-token-swatches.html

Muestras de color de un grupo de tokens: el color y su valor en el tema claro y en el oscuro.
Lee los valores reales de la página, así que enseña también tu marca (applyBrand(), un tema
propio o tokens redefinidos) y se actualiza sola si cambian.
- `tokens`: nombres de variables CSS, como array, JSON o separados por comas.
- `themes="false"`: solo el valor del tema actual.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `heading` | `heading` | `string` | — | Título del grupo («Superficies»). |
| `themes` | `themes` | `boolean` | `true` | Muestra el valor del tema claro y el del oscuro (si no, solo el actual). |
| `tokens` | `tokens` | `string \| string[]` | `[]` | Tokens a mostrar: `["--sami-bg","--sami-surface"]` o `--sami-bg, --sami-surface`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-token-swatches')`.

| Método | Firma | Descripción |
|---|---|---|
| `refresh` | `refresh() => Promise<void>` | Vuelve a leer los valores (p. ej. tras cambiar tokens desde JavaScript). |
