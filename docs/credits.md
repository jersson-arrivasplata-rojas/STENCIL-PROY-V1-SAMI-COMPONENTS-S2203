# Créditos y licencias

SAMI Components es software libre con licencia [MIT](../LICENSE) —
Copyright (c) 2018-2026 [Jersson G. Arrivasplata Rojas](https://jerssonarrivasplata.com).

SAMI se apoya en trabajo de otras personas. Esta página reúne lo que usamos y
lo que nos sirvió de referencia, con su licencia. Si distribuyes SAMI o una
versión modificada, mantén el aviso de licencia de SAMI y estos créditos.

## Código y recursos incluidos

| Recurso | Uso en SAMI | Licencia |
|---|---|---|
| [Lucide](https://lucide.dev) | Trazos de los iconos de `sami-icon` (adaptados a 24 × 24, trazo 2). Ver `src/utils/icons.ts`. | [ISC](https://lucide.dev/license) |
| [Stencil](https://stenciljs.com) | Compilador de los Web Components y de los envoltorios para React, Angular y Vue. | MIT |

### Aviso de licencia de Lucide

Los trazos de los iconos derivan de Lucide, que pide conservar este aviso en las copias
(texto en <https://lucide.dev/license>):

```
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of
Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice and
this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD
TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN
NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR
CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR
PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

## Servicios y datos externos

| Recurso | Uso en SAMI | Licencia o condiciones |
|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | Teselas y datos de `sami-map`. El componente muestra la atribución «© colaboradores de OpenStreetMap». | Datos ODbL; [política de uso de teselas](https://operations.osmfoundation.org/policies/tiles/). En producción con tráfico alto usa tu propio servidor de teselas (`tile-url`). |
| [Inter](https://rsms.me/inter/) (Rasmus Andersson) | Tipografía recomendada en `--sami-font`. **No se incluye ni se descarga**: si no está instalada se usa la fuente del sistema. | SIL Open Font License 1.1 |

## Referencias de diseño (sin código copiado)

| Recurso | Qué tomamos | Licencia |
|---|---|---|
| [Sonner](https://sonner.emilkowal.ski) (Emil Kowalski) | Idea de los avisos apilados de `toast()`. Implementación propia. | MIT |
| [Vaul](https://vaul.emilkowal.ski) (Emil Kowalski) | Referencia para cajones y hojas inferiores. | MIT |
| [animations.dev](https://animations.dev) | Principios de movimiento: duraciones de 150–250 ms y curvas *ease-out*. | Referencia |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | Guías de diseño de interfaces. | MIT |
| [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) (W3C) | Patrones de teclado y roles ARIA de menús, pestañas, combobox, árbol, diálogos… | W3C Document License |
| ISO/IEC 18004 | Especificación del código QR. `src/utils/qr.ts` es una implementación propia (incluido Reed-Solomon). | Norma |
| [schema.org](https://schema.org) | Vocabulario de los datos estructurados para SEO. | CC BY-SA 3.0 |
| [llms.txt](https://llmstxt.org) | Formato de `llms.txt` para asistentes de IA. | Propuesta abierta |
| Paleta de gráficos | Validada para daltonismo con el método de la guía de visualización de datos (orden fijo de series). | — |

## Contenido de la demo

- Ilustraciones (`src/demo/img`): dibujos SVG propios.
- Empresas, personas, RUC, DNI, direcciones y documentos: **ficticios**
  (Norte Labs S.A.C., RUC 20999000123, marcas «Norte …»). Cualquier parecido
  con datos reales es casual.

## ¿Falta un crédito?

Si reconoces código, diseño o recursos de terceros sin su referencia,
[abre un issue](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/issues)
y lo corregimos. Al aportar algo de terceros, añade aquí su fila con la licencia
(ver [CONTRIBUTING.md](../CONTRIBUTING.md)).
