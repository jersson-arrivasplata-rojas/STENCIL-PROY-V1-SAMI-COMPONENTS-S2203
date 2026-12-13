/**
 * Cómo se comporta cada componente en el teléfono y en una app híbrida.
 *
 * Lo usan scripts/mobile-support.js (tabla de docs/mobile.md y de la categoría «Móvil e
 * híbridas») y scripts/docs-site.js (bloque «En el teléfono» de cada página de componente).
 *
 * Todos funcionan dentro de una app híbrida: son Web Components y la app es una vista web.
 * Lo que cambia es cómo se ven con 360–430 px de ancho. Tipos:
 *   - mobile:  hecho para el teléfono.
 *   - adapts:  se adapta solo (lo normal; se midió a 390 px sin desbordes).
 *   - reflow:  cambia de forma en pantallas estrechas (panel, pantalla completa, columna…).
 *   - scroll:  conserva su ancho y se desplaza en horizontal dentro de su caja.
 *   - desktop: pensado para escritorio o tableta; en teléfonos no se recomienda.
 *
 * Las notas describen lo que hace el código (media queries, container queries, matchMedia,
 * touch-action, press-delay…), no deseos.
 */

/** Componentes hechos para el teléfono (fases 1 a 3 de docs/mobile.md). */
const MOBILE = new Set([
  'sami-action-sheet',
  'sami-refresher',
  'sami-infinite-scroll',
  'sami-item-sliding',
  'sami-sheet',
  'sami-wheel-picker',
  'sami-datetime-button',
  'sami-nav-stack',
  'sami-toolbar',
  'sami-loading',
  'sami-barcode-scanner',
  'sami-signature-pad',
  'sami-onboarding',
  'sami-offline-banner',
  'sami-install-banner',
  'sami-bottom-nav',
]);

/** Notas táctiles: solo lo que hace el código (CSS de mobile.scss, touch-action, press-delay…). */
const AREA = 'Área táctil ampliada en pantallas táctiles.';
const DRAG = 'Se arrastra con el dedo dentro de su área.';
const FAST = 'Toques rápidos, sin zoom por doble toque.';
const WIDE = 'Si no cabe, se desplaza en horizontal.';
const NOTES = {
  'sami-bottom-nav': 'Barra inferior pensada para el teléfono; respeta la barra de gestos.',
  'sami-tooltip': 'En táctil aparece al tocar o enfocar; no guardes en la pista nada imprescindible.',
  'sami-chart': 'Toca un punto o una barra para ver su valor.',
  'sami-sortable': 'Mantén pulsado (press-delay, 300 ms) para arrastrar; la página sigue desplazándose.',
  'sami-kanban': 'Mantén pulsado (press-delay, 300 ms) para mover tarjetas. ' + AREA,
  'sami-combobox': AREA,
  'sami-breadcrumbs': AREA,
  'sami-weekly-hours': AREA,
  'sami-media-player': 'Barra de avance más alta en pantallas táctiles.',
  'sami-map': DRAG + ' ' + AREA,
  'sami-whiteboard': DRAG,
  'sami-image-cropper': DRAG,
  'sami-image-zoom': DRAG,
  'sami-color-picker': DRAG,
  'sami-number-field': FAST,
  'sami-calculator': FAST,
  'sami-pin-pad': FAST,
  'sami-virtual-keyboard': FAST,
};

/** Cambian de forma en pantallas estrechas. */
const REFLOW = {
  'sami-navbar': 'Por debajo de `expand` los enlaces pasan a un panel lateral que se abre con el botón de menú; con buscador, el buscador baja a su propia fila.',
  'sami-category-menu': 'Por debajo de `breakpoint` (1024 px) se abre a pantalla completa y se navega por niveles: categorías → enlaces, con «Volver».',
  'sami-app-shell': 'Por debajo de `breakpoint` (1024 px) el rail lateral pasa a un panel que se abre con el botón de menú de sami-topbar.',
  'sami-app-sidebar': 'Dentro de sami-app-shell, en el teléfono se abre como panel deslizante y siempre expandida.',
  'sami-topbar': 'En el teléfono muestra el botón que abre el menú lateral; `mobile-only` la oculta en escritorio.',
  'sami-drawer': 'Con side="bottom" sube desde abajo, como una hoja.',
  'sami-select': 'Con interface="action-sheet" abre una hoja de acciones; con native, el selector del sistema.',
  'sami-command-palette': 'En el teléfono oculta la ayuda de teclado: ábrela con un botón o con el buscador de sami-topbar (no hay Ctrl K).',
  'sami-weekly-hours': 'Por debajo de 480 px cada día pasa a una sola columna. ' + AREA,
  'sami-transfer': 'Con menos de 520 px de ancho las dos listas se apilan.',
  'sami-architecture': 'Con poco ancho los carriles se apilan de arriba abajo.',
};

/** Conservan su ancho y se desplazan en horizontal dentro de su caja. */
const SCROLL = {
  'sami-data-table': 'Las columnas se desplazan en horizontal; deja pocas columnas o usa sami-list-group en el teléfono.',
  'sami-invoice': 'El comprobante A4 se desplaza en horizontal; para verlo entero, descárgalo o imprímelo.',
  'sami-seat-map': WIDE,
  'sami-time-slots': WIDE,
  'sami-tabs': WIDE,
  'sami-segmented': WIDE,
  'sami-category-nav': WIDE,
  'sami-wizard': WIDE,
  'sami-kanban': 'Las columnas se desplazan en horizontal y se ajustan una a una. Mantén pulsado (press-delay, 300 ms) para mover tarjetas.',
  'sami-calendar': 'Las vistas de semana conservan 640 px y se desplazan en horizontal; en el teléfono usa la vista de día, mes o agenda.',
};

/** Pensados para escritorio o tableta: en el teléfono no se recomiendan. */
const DESKTOP = {
  'sami-whiteboard': {
    why: 'Es una herramienta de diagramado con lienzo grande y muchas herramientas: en el teléfono funciona, pero es incómoda.',
    alt: 'En el teléfono muestra el resultado como imagen o, para firmar o dibujar algo corto, usa sami-signature-pad.',
  },
  'sami-theme-editor': {
    why: 'Tiene decenas de controles y una vista previa al lado: es una herramienta para diseñar en escritorio.',
    alt: 'En el teléfono ofrece solo sami-theme-toggle (claro/oscuro).',
  },
  'sami-virtual-keyboard': {
    why: 'El teléfono ya tiene su teclado: dos teclados a la vez confunden y tapan la pantalla.',
    alt: 'Úsalo en quioscos, cajas y tabletas. En el teléfono usa sami-text-field con inputmode o sami-pin-pad para claves.',
  },
  'sami-kbd': {
    why: 'Muestra atajos de teclado y en el teléfono no hay teclado físico.',
    alt: 'Ocúltalo en pantallas táctiles, por ejemplo con @media (hover: none).',
  },
  'sami-preview-frame': {
    why: 'Simula un navegador de escritorio o un móvil dentro de la página: en un teléfono queda una pantalla dentro de otra, muy pequeña.',
    alt: 'En el teléfono enseña la pantalla directamente, sin marco.',
  },
};

const LABEL = {
  mobile: 'Hecho para el teléfono',
  adapts: 'Se adapta al teléfono',
  reflow: 'Cambia de forma en el teléfono',
  scroll: 'Se desplaza en horizontal',
  desktop: 'Solo escritorio o tableta',
};

/** { kind, label, note, why?, alt? } de una etiqueta. */
function mobileInfo(tag) {
  if (MOBILE.has(tag)) return { kind: 'mobile', label: LABEL.mobile, note: NOTES[tag] || '' };
  if (DESKTOP[tag]) return { kind: 'desktop', label: LABEL.desktop, note: NOTES[tag] || '', why: DESKTOP[tag].why, alt: DESKTOP[tag].alt };
  if (REFLOW[tag]) return { kind: 'reflow', label: LABEL.reflow, note: REFLOW[tag] };
  if (SCROLL[tag]) return { kind: 'scroll', label: LABEL.scroll, note: SCROLL[tag] };
  return { kind: 'adapts', label: LABEL.adapts, note: NOTES[tag] || '' };
}

module.exports = { MOBILE, NOTES, REFLOW, SCROLL, DESKTOP, LABEL, mobileInfo };

/** Traducciones de estos textos para la demo [español, inglés, portugués] (las recoge docs-site.js en i18n-docs.js). */
const I18N = [
  ['En el teléfono', 'On the phone', 'No celular'],
  ['Hecho para el teléfono', 'Made for the phone', 'Feito para o celular'],
  ['Se adapta al teléfono', 'Adapts to the phone', 'Adapta-se ao celular'],
  ['Cambia de forma en el teléfono', 'Changes shape on the phone', 'Muda de forma no celular'],
  ['Se desplaza en horizontal', 'Scrolls horizontally', 'Rola na horizontal'],
  ['Solo escritorio o tableta', 'Desktop or tablet only', 'Só desktop ou tablet'],
  ['No lo uses en teléfonos', "Don't use it on phones", 'Não use em celulares'],
  ['No usar en teléfonos', 'Not for phones', 'Não usar em celulares'],
  ['Alternativa:', 'Alternative:', 'Alternativa:'],
  ['Diseñado para la pantalla táctil.', 'Designed for the touch screen.', 'Projetado para a tela sensível ao toque.'],
  ['Diseñados para la pantalla táctil.', 'Designed for the touch screen.', 'Projetados para a tela sensível ao toque.'],
  ['Se ajusta al ancho de la pantalla; no hace falta nada.', 'It fits the screen width; nothing to do.', 'Ajusta-se à largura da tela; não é preciso fazer nada.'],
  ['No hace falta nada: se revisaron a 390 px sin desbordes.', 'Nothing to do: checked at 390 px with no overflow.', 'Não é preciso fazer nada: revisados a 390 px sem transbordar.'],
  ['En pantallas estrechas pasan a panel, pantalla completa o una columna.', 'On narrow screens they turn into a panel, a full screen or a single column.', 'Em telas estreitas viram painel, tela cheia ou uma coluna.'],
  ['Conservan su ancho y se desplazan dentro de su caja.', 'They keep their width and scroll inside their box.', 'Mantêm a largura e rolam dentro da caixa.'],
  ['Funcionan, pero no los uses en teléfonos.', "They work, but don't use them on phones.", 'Funcionam, mas não os use em celulares.'],
  ['Componentes de SAMI en el teléfono y en apps híbridas', 'SAMI components on the phone and in hybrid apps', 'Componentes do SAMI no celular e em apps híbridos'],
  ['Todos los componentes de SAMI funcionan en una app híbrida: son Web Components y la app es una vista web con la misma página. Los de esta categoría están hechos para el teléfono; del resto, la columna «En el teléfono» dice qué pasa con cada uno. En la documentación, cada ejemplo tiene el botón «Vista móvil», que lo muestra a 390 px.', 'Every SAMI component works in a hybrid app: they are Web Components and the app is a web view with the same page. The ones in this category are made for the phone; for the rest, the «On the phone» column says what happens with each one. In the documentation, every example has a «Mobile view» button that shows it at 390 px.', 'Todos os componentes do SAMI funcionam em um app híbrido: são Web Components e o app é uma visualização web com a mesma página. Os desta categoria são feitos para o celular; para o resto, a coluna «No celular» diz o que acontece com cada um. Na documentação, cada exemplo tem o botão «Visualização mobile», que o mostra a 390 px.'],
  ['Funciona en apps híbridas (Capacitor, Cordova o PWA): es un Web Component dentro de la vista web.', 'Works in hybrid apps (Capacitor, Cordova or PWA): it is a Web Component inside the web view.', 'Funciona em apps híbridos (Capacitor, Cordova ou PWA): é um Web Component dentro da visualização web.'],
  ['Pulsa «Vista móvil» en cualquier ejemplo para verlo a 390 px.', 'Press «Mobile view» on any example to see it at 390 px.', 'Toque em «Visualização mobile» em qualquer exemplo para vê-lo a 390 px.'],
  ['Qué pasa con cada componente en el teléfono', 'What happens with each component on the phone', 'O que acontece com cada componente no celular'],
  ['Vista de escritorio', 'Desktop view', 'Visualização desktop'],
  ['Vista móvil', 'Mobile view', 'Visualização mobile'],
  ['Vista del ejemplo', 'Example view', 'Visualização do exemplo'],
  ['390 px de ancho, como un teléfono.', '390 px wide, like a phone.', '390 px de largura, como um celular.'],
  ['Svelte, Solid y los demás, y los detalles de cada framework:', 'Svelte, Solid and the rest, and the details of each framework:', 'Svelte, Solid e os demais, e os detalhes de cada framework:'],
  // Por qué y alternativa de los de escritorio
  ['Es una herramienta de diagramado con lienzo grande y muchas herramientas: en el teléfono funciona, pero es incómoda.', 'It is a diagramming tool with a large canvas and many tools: it works on the phone, but it is awkward.', 'É uma ferramenta de diagramação com tela grande e muitas ferramentas: funciona no celular, mas é desconfortável.'],
  ['En el teléfono muestra el resultado como imagen o, para firmar o dibujar algo corto, usa sami-signature-pad.', 'On the phone show the result as an image or, to sign or draw something short, use sami-signature-pad.', 'No celular mostre o resultado como imagem ou, para assinar ou desenhar algo curto, use sami-signature-pad.'],
  ['Tiene decenas de controles y una vista previa al lado: es una herramienta para diseñar en escritorio.', 'It has dozens of controls and a side preview: it is a tool for designing on desktop.', 'Tem dezenas de controles e uma prévia ao lado: é uma ferramenta para criar no desktop.'],
  ['En el teléfono ofrece solo sami-theme-toggle (claro/oscuro).', 'On the phone offer only sami-theme-toggle (light/dark).', 'No celular ofereça só sami-theme-toggle (claro/escuro).'],
  ['El teléfono ya tiene su teclado: dos teclados a la vez confunden y tapan la pantalla.', 'The phone already has its keyboard: two keyboards at once confuse people and cover the screen.', 'O celular já tem seu teclado: dois teclados ao mesmo tempo confundem e cobrem a tela.'],
  ['Úsalo en quioscos, cajas y tabletas. En el teléfono usa sami-text-field con inputmode o sami-pin-pad para claves.', 'Use it on kiosks, checkouts and tablets. On the phone use sami-text-field with inputmode, or sami-pin-pad for PINs.', 'Use em quiosques, caixas e tablets. No celular use sami-text-field com inputmode ou sami-pin-pad para senhas.'],
  ['Muestra atajos de teclado y en el teléfono no hay teclado físico.', 'It shows keyboard shortcuts and phones have no physical keyboard.', 'Mostra atalhos de teclado e no celular não há teclado físico.'],
  ['Ocúltalo en pantallas táctiles, por ejemplo con @media (hover: none).', 'Hide it on touch screens, for example with @media (hover: none).', 'Oculte em telas sensíveis ao toque, por exemplo com @media (hover: none).'],
  ['Simula un navegador de escritorio o un móvil dentro de la página: en un teléfono queda una pantalla dentro de otra, muy pequeña.', 'It simulates a desktop browser or a phone inside the page: on a phone you get a tiny screen inside another.', 'Simula um navegador desktop ou um celular dentro da página: no celular fica uma tela dentro de outra, muito pequena.'],
  ['En el teléfono enseña la pantalla directamente, sin marco.', 'On the phone show the screen directly, without a frame.', 'No celular mostre a tela diretamente, sem moldura.'],
  // Cambian de forma o se desplazan
  ['Por debajo de expand los enlaces pasan a un panel lateral que se abre con el botón de menú; con buscador, el buscador baja a su propia fila.', 'Below expand the links move to a side panel opened with the menu button; with a search box, the search box drops to its own row.', 'Abaixo de expand os links passam para um painel lateral aberto com o botão de menu; com busca, a busca desce para sua própria linha.'],
  ['Por debajo de breakpoint (1024 px) se abre a pantalla completa y se navega por niveles: categorías → enlaces, con «Volver».', 'Below breakpoint (1024 px) it opens full screen and you navigate by levels: categories → links, with «Back».', 'Abaixo de breakpoint (1024 px) abre em tela cheia e navega por níveis: categorias → links, com «Voltar».'],
  ['Por debajo de breakpoint (1024 px) el rail lateral pasa a un panel que se abre con el botón de menú de sami-topbar.', 'Below breakpoint (1024 px) the side rail becomes a panel opened with the sami-topbar menu button.', 'Abaixo de breakpoint (1024 px) o trilho lateral vira um painel aberto com o botão de menu do sami-topbar.'],
  ['Dentro de sami-app-shell, en el teléfono se abre como panel deslizante y siempre expandida.', 'Inside sami-app-shell, on the phone it opens as a sliding panel, always expanded.', 'Dentro de sami-app-shell, no celular abre como painel deslizante e sempre expandida.'],
  ['En el teléfono muestra el botón que abre el menú lateral; mobile-only la oculta en escritorio.', 'On the phone it shows the button that opens the side menu; mobile-only hides it on desktop.', 'No celular mostra o botão que abre o menu lateral; mobile-only a oculta no desktop.'],
  ['En el teléfono oculta la ayuda de teclado: ábrela con un botón o con el buscador de sami-topbar (no hay Ctrl K).', 'On the phone it hides the keyboard help: open it with a button or with the sami-topbar search (there is no Ctrl K).', 'No celular oculta a ajuda de teclado: abra com um botão ou com a busca do sami-topbar (não há Ctrl K).'],
  ['Por debajo de 480 px cada día pasa a una sola columna. Área táctil ampliada en pantallas táctiles.', 'Below 480 px each day becomes a single column. Larger touch area on touch screens.', 'Abaixo de 480 px cada dia vira uma só coluna. Área de toque ampliada em telas sensíveis ao toque.'],
  ['Con menos de 520 px de ancho las dos listas se apilan.', 'Under 520 px wide the two lists stack.', 'Com menos de 520 px de largura as duas listas se empilham.'],
  ['Con poco ancho los carriles se apilan de arriba abajo.', 'With little width the lanes stack top to bottom.', 'Com pouca largura as raias se empilham de cima para baixo.'],
  ['Las columnas se desplazan en horizontal; deja pocas columnas o usa sami-list-group en el teléfono.', 'Columns scroll horizontally; keep few columns or use sami-list-group on the phone.', 'As colunas rolam na horizontal; deixe poucas colunas ou use sami-list-group no celular.'],
  ['El comprobante A4 se desplaza en horizontal; para verlo entero, descárgalo o imprímelo.', 'The A4 document scrolls horizontally; to see it whole, download or print it.', 'O comprovante A4 rola na horizontal; para vê-lo inteiro, baixe ou imprima.'],
  ['Las columnas se desplazan en horizontal y se ajustan una a una. Mantén pulsado (press-delay, 300 ms) para mover tarjetas.', 'Columns scroll horizontally and snap one by one. Press and hold (press-delay, 300 ms) to move cards.', 'As colunas rolam na horizontal e se ajustam uma a uma. Mantenha pressionado (press-delay, 300 ms) para mover cartões.'],
  ['Las vistas de semana conservan 640 px y se desplazan en horizontal; en el teléfono usa la vista de día, mes o agenda.', 'Week views keep 640 px and scroll horizontally; on the phone use the day, month or agenda view.', 'As visualizações de semana mantêm 640 px e rolam na horizontal; no celular use a visualização de dia, mês ou agenda.'],
];

module.exports.I18N = I18N;
