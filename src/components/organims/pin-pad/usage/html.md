```html
<!-- Ordenado (1-2-3 arriba, 0 abajo) -->
<sami-pin-pad heading="Clave de internet" length="6"></sami-pin-pad>

<!-- Como en la banca en línea: los números cambian de lugar tras cada dígito -->
<sami-pin-pad id="pin" heading="Clave de la tarjeta" length="4" shuffle="press" auto-submit="false" revealable></sami-pin-pad>

<script>
  const pin = document.getElementById('pin');
  pin.addEventListener('samiComplete', async e => {
    const ok = await validarEnElServidor(e.detail.value); // envíala y no la guardes
    if (ok) pin.clear();
    else pin.error = 'Clave incorrecta. Inténtalo de nuevo.'; // borra lo escrito y lo anuncia
  });
</script>
```

- `shuffle`: `off` (ordenado, por defecto), `load` (al azar al abrir) o `press` (al azar tras cada dígito). Mezcla con `crypto.getRandomValues`; `reshuffle()` vuelve a mezclar.
- La clave no se escribe en atributos ni en el DOM: llega en `samiComplete` o con `getValue()`. `samiInput` solo da `{ length, complete }`.
- `auto-submit` (por defecto) emite `samiComplete` al llegar a `length` (4 a 12); con `auto-submit="false"` aparece «Confirmar» (`submit-label`).
- `revealable` añade el botón para ver la clave; `disabled` mientras validas.
- Teclado físico con el foco dentro (dígitos, Retroceso, Esc, Enter); `keyboard="false"` lo desactiva. Con teclado aleatorio la tecla física no se resalta en pantalla (delataría su posición).
- Tokens: `--sami-pin-key` (alto de tecla), `--sami-pin-gap`, `--sami-pin-dot`.
- La seguridad real la da el servidor (intentos limitados, cifrado). El teclado aleatorio solo dificulta deducir la clave mirando la pantalla o registrando clics.
