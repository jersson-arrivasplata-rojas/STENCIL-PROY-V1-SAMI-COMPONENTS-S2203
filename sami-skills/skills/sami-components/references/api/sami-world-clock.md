<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-world-clock>` — Reloj mundial

**World clock** · *Relógio mundial* · Categoría: Widgets · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-world-clock.html

La hora en varias ciudades a la vez: hora, si es de día o de noche, si allí ya es
mañana (o aún ayer) y la diferencia con la hora local. Útil para equipos repartidos,
soporte en varios países o viajes.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `at` | `at` | `number \| string` | — | Hora fija (ISO o milisegundos), para capturas y pruebas. |
| `hour12` | `hour12` | `boolean` | — | Reloj de 12 horas (`true`) o de 24 (`false`). Sin valor, el del idioma. |
| `label` | `label` | `string` | — | Título. |
| `seconds` | `seconds` | `boolean` | `false` | Muestra los segundos. |
| `show-local` | `showLocal` | `boolean` | `true` | Incluye primero la zona del sistema («Aquí»). |
| `zones` | `zones` | `(string \| WorldClockZone)[] \| string` | `'Europe/Madrid, America/New_York, Asia/Tokyo'` | Zonas: «America/Lima\|Lima, Europe/Madrid\|Madrid» (zona y nombre opcional) o JSON (`["Asia/Tokyo"]`, `[{ "zone": "Asia/Tokyo", "label": "Oficina de Tokio" }]`). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `WorldClockZone`

```ts
export interface WorldClockZone {
  /** Zona IANA («Asia/Tokyo»). */
  zone: string;
  /** Nombre que se enseña (por defecto, la ciudad de la zona). */
  label?: string;
}
```

## Usa por dentro

`sami-icon`
