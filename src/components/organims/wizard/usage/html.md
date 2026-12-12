```html
<sami-wizard id="cotizar" submit-label="Solicitar cotización">
  <div data-step="Servicio" data-description="Qué necesitas">
    <sami-radio-group name="servicio" label="Servicio" variant="cards" required options='[
      {"value":"estructuras","label":"Estructuras","description":"Naves, mezzanines","icon":"layers"},
      {"value":"mantenimiento","label":"Mantenimiento","description":"Preventivo y correctivo","icon":"settings"}
    ]'></sami-radio-group>
  </div>
  <div data-step="Detalles">
    <sami-quantity-stepper name="cantidad" label="Unidades" value="1"></sami-quantity-stepper>
    <sami-radio-group name="moneda" label="Moneda" orientation="horizontal" value="PEN" options='[{"value":"PEN","label":"Soles (PEN)"},{"value":"USD","label":"Dólares (USD)"}]'></sami-radio-group>
  </div>
  <div data-step="Contacto">
    <sami-text-field name="ruc" label="RUC" required pattern="(10|20)[0-9]{9}" pattern-message="11 dígitos, empieza por 10 o 20"></sami-text-field>
    <sami-text-field name="correo" label="Correo" type="email" required></sami-text-field>
    <sami-checkbox name="acepto" required>Acepto la política de privacidad</sami-checkbox>
  </div>
</sami-wizard>

<script>
  document.getElementById('cotizar').addEventListener('samiSubmit', e => {
    console.log(e.detail.data); // { servicio, cantidad, moneda, ruc, correo, acepto }
  });
</script>
```

- «Siguiente» valida el paso: `checkValidity()` de los campos SAMI (con `pattern`) y la validación nativa del resto.
- Métodos: `next()`, `back()`, `goTo(i)`, `validateStep(i?)`, `getData()`, `submit()`.
- `linear="false"` permite saltar pasos sin validar.
