<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-stat>` — Cifra clave

**Key figure** · *Número-chave* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-stat.html

Cifra clave (stat tile): etiqueta · valor · delta firmado vs. un periodo nombrado
· tendencia opcional (12 puntos, tono de baja énfasis, el punto actual en acento).
El color del delta = dirección × si subir es bueno; nunca va sin flecha y texto.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `delta` | `delta` | `number` | — | Variación numérica (en puntos o %). |
| `delta-suffix` | `deltaSuffix` | `string` | `'%'` | Sufijo del delta: "%" o "pp" (puntos porcentuales). |
| `hint` | `hint` | `string` | — | Nota bajo el valor (p. ej. "Objetivo: 2.500"). |
| `invert` | `invert` | `boolean` | `false` | Si true, bajar es bueno (churn, tiempo de respuesta, costes). |
| `label` | `label` | `string` | `''` | Etiqueta (sin dos puntos al final). |
| `loading` | `loading` | `boolean` | `false` | Estado de carga: esqueleto con la forma final. |
| `period` | `period` | `string` | — | Periodo de comparación. |
| `trend` | `trend` | `number[] \| string` | — | Serie de tendencia (array o JSON). |
| `value` | `value` | `string` | `''` | Valor ya formateado: "$184,2 mil", "2.431", "2,4 %". |
| `variant` | `variant` | `"panel" \| "plain"` | `'panel'` | Superficie: con borde (por defecto) o plana (dentro de otro panel). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Usa por dentro

`sami-skeleton`, `sami-icon`
