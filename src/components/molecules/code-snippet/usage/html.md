Un solo bloque:

```html
<sami-code-snippet language="js" heading="Cambiar de idioma">
  <script type="text/plain">import { setLocale } from '@jersson-arrivasplata-rojas/sami';
setLocale('pt');</script>
</sami-code-snippet>
```

Varias pestañas, plegable:

```html
<sami-code-snippet heading="Instalación" collapsible>
  <script type="text/plain" data-label="npm" data-language="shell">npm install @jersson-arrivasplata-rojas/sami</script>
  <script type="text/plain" data-label="HTML" data-language="html"><sami-button variant="primary">Hola</sami-button></script>
</sami-code-snippet>
```

Por JavaScript: `snippet.code = '<sami-badge>Nuevo</sami-badge>'`. Con `format`, el HTML se ordena una etiqueta por línea. Dentro de `<script type="text/plain">` escribe `<\/script>` para cerrar un script de ejemplo.
