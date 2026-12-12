```html
<!-- Números: escribe en el campo donde está el cursor -->
<sami-text-field id="monto" label="Monto" inputmode="none"></sami-text-field>
<sami-virtual-keyboard layout="numeric" decimal target="monto"></sami-virtual-keyboard>

<!-- Texto: letras con ñ, mayúsculas, números y símbolos -->
<sami-text-field id="usuario" label="Usuario" inputmode="none"></sami-text-field>
<sami-virtual-keyboard target="usuario"></sami-virtual-keyboard>

<!-- Clave alfanumérica con las teclas al azar, sin campo (muestra puntos) -->
<sami-virtual-keyboard id="clave" heading="Clave" shuffle="press" masked maxlength="12"></sami-virtual-keyboard>

<script>
  document.getElementById('clave').addEventListener('samiEnter', e => enviar(e.detail.value));
</script>
```

- `layout`: `text` (por defecto) o `numeric`.
- `shuffle`: `off` (ordenado), `load` o `press`, como `sami-pin-pad`.
- Mayúsculas: una pulsación pone mayúscula a una letra; dos, bloqueo (`aria-pressed`).
- `target`: id de un `input`, un `textarea` o un campo de SAMI. Inserta donde está el cursor, respeta `maxlength` y lanza el evento `input` del campo. Las teclas no le quitan el foco. Con `inputmode="none"` en el campo, el teléfono no abre su propio teclado.
- Sin `target` guarda el texto en `value` y lo muestra (`masked` lo muestra como puntos).
- Eventos: `samiKey` (`{ key }`), `samiInput` (`{ value }`) y `samiEnter`. Métodos: `clear()`, `getValue()` y `reshuffle()`.
- Las teclas llevan `translate="no"`: los traductores automáticos no cambian «y» por «and».
- Tokens: `--sami-vk-key` y `--sami-vk-gap`.
