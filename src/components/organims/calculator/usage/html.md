```html
<!-- Normal -->
<sami-calculator heading="Calculadora"></sami-calculator>

<!-- Teclado aleatorio: los dígitos cambian de lugar tras cada pulsación -->
<sami-calculator heading="Teclado aleatorio" shuffle="press"></sami-calculator>

<script>
  document.querySelector('sami-calculator').addEventListener('samiCalculate', e => {
    console.log(e.detail.expression, '=', e.detail.value); // «12 × 3 + 4» = 40
  });
</script>
```

- `shuffle="load"` mezcla los dígitos solo al abrir; `reshuffle()` los vuelve a mezclar.
- Teclado físico con el foco dentro: dígitos, `+ - * /` (o `x`), `%`, `Enter` o `=`, `Retroceso` y `Esc`.
- Sin `eval`: el motor (`calcEvaluate`, `calcPress`) también se exporta para usarlo sin el componente.
