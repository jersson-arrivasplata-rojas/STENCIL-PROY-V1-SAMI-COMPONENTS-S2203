# Cómo aportar a SAMI

¡Gracias por sumar! SAMI crece con la comunidad: componentes, traducciones,
iconos, ejemplos, pruebas, documentación o reportes de errores son bienvenidos.

## Pasos

1. Haz un *fork* del repositorio y crea una rama (`feat/mi-componente`, `fix/…`).
2. `npm install` y `npm start` para abrir la demo (dashboard y galería en `demo/components.html`).
3. Haz tu cambio con sus pruebas (`*.spec.ts`).
4. Comprueba con `npm test` y `npm run build`.
5. Abre un *pull request* contando qué cambia, por qué y cómo probarlo
   (capturas si cambia algo visual).

SAMI lo creó y lo mantiene [Jersson G. Arrivasplata Rojas](https://jerssonarrivasplata.com).

Para errores o ideas, [abre un issue](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/issues).

## Reglas del proyecto

- **Accesibilidad**: teclado completo, foco visible, roles ARIA (ver WAI-ARIA APG),
  contraste AA y `prefers-reduced-motion`.
- **Tres idiomas**: todo texto visible o accesible usa `t('clave')` con su
  traducción en `es`, `en` y `pt` (`src/utils/i18n.ts`). Los textos de la demo
  van en `src/demo/i18n-gallery.js`.
- **Tokens**: nada de colores, bordes ni tamaños de letra sueltos; usa `var(--sami-…)`
  (`--sami-border-width`, `--sami-radius-*`, `--sami-text-*`). Si un componente
  necesita un color propio, decláralo en `src/global/component-tokens.scss` (claro
  y oscuro). Ver [docs/customization.md](docs/customization.md) y
  [docs/branding.md](docs/branding.md).
- **Navegadores antiguos y actuales**: ver [docs/browser-support.md](docs/browser-support.md).
  Si usas `color-mix()`, `inset`, `dvh`, `:has()` o similares, añade antes una
  línea de respaldo.
- **Seguridad**: nada de `innerHTML` con datos sin `sanitizeHtml()`, URLs con
  `safeUrl()`, sin `eval`.
- **Datos ficticios** en demos y pruebas (empresas «Norte …», RUC 20999…).
- Los módulos de componentes exportan solo la clase y sus tipos; las funciones
  auxiliares van en `src/utils`.
- La galería genera los cuadros «Cómo usarlo» con `npm run gallery:snippets`.

## Recursos de terceros

Si tu aporte incluye o se inspira en código, iconos, imágenes o diseño de
terceros, **indícalo** en [docs/credits.md](docs/credits.md) con su licencia y
enlace. Solo aceptamos licencias compatibles con MIT.

## Licencia de los aportes

Al enviar un *pull request* aceptas que tu aporte se publique con la
[licencia MIT](LICENSE) del proyecto.
