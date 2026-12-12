```html
<sami-language-switcher storage-key="mi-app-lang"></sami-language-switcher>

<script>
  document.querySelector('sami-language-switcher').addEventListener('samiChange', e => {
    console.log('idioma', e.detail.value); // es | en | pt
  });
</script>
```

Solo dos idiomas: `languages="es,en"`. Con `apply="false"` solo emite el evento (útil si tu framework gestiona el idioma).
