<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-locale-picker>` — Selector de región

**Region picker** · *Seletor de região* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-locale-picker.html

Selector de país, idioma y moneda en un solo botón («🇵🇪 ES · PEN»), como en
la cabecera de los sitios de viajes. Abre un panel con las tres listas; cada
cambio se aplica al momento y emite `samiChange`.
Las secciones sin opciones no se muestran.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `align` | `align` | `"end" \| "start"` | `'end'` | Alineación del panel. |
| `compact` | `compact` | `boolean` | `false` | Botón compacto (solo icono y códigos). |
| `countries` | `countries` | `LocaleOption[] \| string` | `[]` | Países (array o JSON). |
| `currencies` | `currencies` | `LocaleOption[] \| string` | `[]` | Monedas (array o JSON). |
| `languages` | `languages` | `LocaleOption[] \| string` | `[]` | Idiomas (array o JSON). |
| `open` | `open` | `boolean` | `false` | Abierto. |
| `value` | `value` | `LocaleValue \| string` | `{}` | Valor: `{ "country": "PE", "language": "es", "currency": "PEN" }` (objeto o JSON). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `LocaleValue` | Al cambiar cualquiera de los tres. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `LocaleOption`

```ts
export interface LocaleOption {
  value: string;
  label: string;
  /** Texto corto a la derecha (símbolo de la moneda, código…). */
  hint?: string;
  /** Emoji de bandera u otro prefijo. */
  flag?: string;
}
```

### `LocaleValue`

```ts
export interface LocaleValue {
  country?: string;
  language?: string;
  currency?: string;
}
```

## Usa por dentro

`sami-icon`
