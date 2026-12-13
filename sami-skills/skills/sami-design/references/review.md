# Revisar una interfaz con SAMI

Postura: SAMI es sobrio a propósito. Lo que añade ruido (un segundo acento, sombras inventadas, colores de estado como decoración) es un hallazgo aunque «se vea bien».

## Búsquedas rápidas

Ejecuta estas búsquedas sobre los estilos y plantillas del proyecto (excluye `node_modules`, `dist` y `www`):

| Busca | Patrón (regex) | Qué indica |
|---|---|---|
| Colores sueltos | `#[0-9a-fA-F]{3,8}\b`, `rgba?\(\s*\d`, `hsla?\(` | Debe ser un token `var(--sami-…)` o un token propio con claro y oscuro. |
| Tamaños de letra fijos | `font-size:\s*\d` | Usa `--sami-text-*`. |
| Espacios fuera de escala | `(margin|padding|gap)[^;]*\b(5|6|7|9|10|11|13|14|15|18|22|25|30)px` | Usa `--sami-space-*` (base 4). |
| Radios inventados | `border-radius:\s*\d` | Usa `--sami-radius-*`. |
| Sombras inventadas | `box-shadow:\s*\d` | Usa `--sami-shadow-1/2/pop/modal`. |
| Transiciones vagas | `transition:\s*all`, `ease-in[^-]` | Propiedades concretas + `--sami-duration-*` + `--sami-ease-out`. |
| Foco eliminado | `outline:\s*(none|0)` | Debe haber un `:focus-visible` con `--sami-focus`. |
| z-index mágico | `z-index:\s*\d{3,}` | Usa `--sami-z-*`. |
| Prefijo ajeno | `--sami-` definido en hojas del proyecto con un nombre que no existe en [tokens.md](tokens.md) | Los tokens propios llevan otro prefijo (`--mi-…`). |
| Componentes deprecados | `<sami-(card|card-code|card-image|dropdown|footer|grid|header|header-mobile|hyperlink|img|input|list|list-item|loader|main|paragraph|sidebar|sidebar-dashboard|slider|span|subscriber|tab|tag)[\s>]` | Sustitúyelos (tabla en la skill `sami-components`). |

## Lista de comprobación

**Tokens y tema**
- [ ] Ningún color, tamaño, radio, sombra ni duración fuera de los tokens.
- [ ] La pantalla se ve bien en `data-theme="dark"` (sin textos invisibles, sin fondos blancos fijos).
- [ ] Los colores propios tienen valor claro y oscuro y prefijo propio.
- [ ] El tema de la marca se aplica con `applyBrand`/`applyTheme` o tokens después de `sami.css`, no editando la librería.

**Jerarquía**
- [ ] Un `h1` por página (con `sami-page-header` en paneles).
- [ ] Un solo botón `primary` por grupo de acciones; el resto `secondary` o `ghost`.
- [ ] El acento solo marca acción principal, elemento activo y foco.
- [ ] Texto secundario con `--sami-ink-2` / `--sami-muted`, no con opacidad.

**Estados**
- [ ] Vacío, cargando (esqueleto), error y éxito están diseñados.
- [ ] Los colores de estado solo comunican estado y llevan icono + texto.
- [ ] Errores de campo junto al campo; toasts solo para resultados de acciones.

**Accesibilidad**
- [ ] Contraste 4.5:1 en texto y 3:1 en bordes de control, iconos y foco.
- [ ] Todo se usa con teclado y el foco es visible.
- [ ] Botones solo con icono tienen `label`.
- [ ] Movimiento reducido quita las animaciones.
- [ ] `<html lang>` correcto.

**Responsive y táctil**
- [ ] Nada se sale a 360 px.
- [ ] Zonas tocables ≥ `--sami-touch-target` en móvil; áreas seguras respetadas.

**Movimiento**
- [ ] Cada animación tiene un propósito y dura 120–240 ms con `--sami-ease-out`.
- [ ] Lo que se repite mucho no se anima.

## Formato de entrega

1. Una línea de veredicto (cumple / cumple con ajustes / no cumple).
2. **Una tabla** con una fila por hallazgo, la más grave primero:

| Antes | Después | Por qué |
| --- | --- | --- |
| `background: #fff` en `.card` | `background: var(--sami-surface)` | En oscuro queda un bloque blanco |
| `<span style="color:red">Vencida</span>` | `<sami-badge tone="failed">Vencida</sami-badge>` | Color solo, sin icono ni nombre para lectores de pantalla |
| Dos botones `primary` en el pie del formulario | `primary` + `ghost` | Un solo acento por grupo de acciones |

3. Si hay más de diez hallazgos del mismo tipo, agrúpalos en una fila e indica los archivos.
