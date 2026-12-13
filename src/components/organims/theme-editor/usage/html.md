```html
<!-- Toda la página; guarda el tema en localStorage y lo recupera al volver -->
<sami-theme-editor heading="Tema de la interfaz" persist="mi-app-tema"></sami-theme-editor>

<!-- Solo un bloque, partiendo de un tema -->
<sami-theme-editor target=".vista-previa" value='{"brand":"#0f766e","radius":14}'></sami-theme-editor>

<script>
  document.querySelector('sami-theme-editor').addEventListener('samiThemeChange', e => {
    console.log(e.detail.changes, e.detail.css);
  });
</script>
```

Sin el editor, con JavaScript:

```js
import { applyTheme, themeCss, restoreTheme } from '@jersson-arrivasplata-rojas/sami';

applyTheme({ brand: '#7c3aed', neutral: 'warm', radius: 14, font: 'Georgia, serif', density: 0.9 });
const css = themeCss({ brand: '#7c3aed' }, { full: true }); // todos los tokens
restoreTheme('mi-app-tema');                                 // el que guardó el editor
```
