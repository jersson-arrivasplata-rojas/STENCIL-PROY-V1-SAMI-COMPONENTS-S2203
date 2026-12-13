/*
  App móvil (Android · iOS): la app de ejemplo demo/movil.html dentro de un marco de teléfono,
  con cambio de modo iOS / Android en vivo (área táctil), un QR para abrirla en el celular y los pasos
  para empaquetarla como app nativa con Capacitor. Todo con componentes de SAMI.
*/
import { esc, header, $in } from '../kit.js';

const APP = 'demo/movil.html';

const STEPS = [
  ['1', 'Instala Capacitor', 'npm i @capacitor/core @capacitor/app @capacitor/haptics @capacitor/keyboard\nnpm i -D @capacitor/cli\nnpx cap init "Norte Mensajes" com.nortelabs.mensajes --web-dir www'],
  ['2', 'Marca la página como app', '<html lang="es" data-mode="auto">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />'],
  ['3', 'Compila la web y añade las plataformas', 'npm run build\nnpx cap add android\nnpx cap add ios'],
  ['4', 'Copia la web y abre el proyecto nativo', 'npx cap sync\nnpx cap open android   # Android Studio\nnpx cap open ios       # Xcode (en macOS)'],
];

const PIECES = [
  ['sami-action-sheet', 'Hoja de acciones', 'Opciones que suben desde abajo; también sami.actionSheet().'],
  ['sami-sheet', 'Hoja inferior con alturas', 'Se detiene en varias alturas y se arrastra desde el asa.'],
  ['sami-nav-stack', 'Pantallas apiladas', 'Entrar y volver con transición, deslizando desde el borde.'],
  ['sami-toolbar', 'Barra con botón atrás', 'Título, botón atrás y acciones de cada pantalla.'],
  ['sami-refresher', 'Deslizar para actualizar', 'Tirar hacia abajo al inicio de la lista.'],
  ['sami-item-sliding', 'Acciones al deslizar', 'Archivar o eliminar deslizando un elemento.'],
  ['sami-infinite-scroll', 'Carga al final', 'Pide la página siguiente al acercarse al final.'],
  ['sami-datetime-button', 'Fecha y hora en rueda', 'Abre sami-wheel-picker dentro de una hoja.'],
  ['sami-loading', 'Carga a pantalla completa', 'También sami.loading().'],
  ['sami-barcode-scanner', 'Lector de códigos', 'QR y códigos de barras con la cámara.'],
  ['sami-signature-pad', 'Firma con el dedo', 'PNG o SVG, o el nombre escrito.'],
  ['sami-onboarding', 'Bienvenida', 'Pantallas de presentación la primera vez.'],
  ['sami-offline-banner', 'Aviso sin conexión', 'Avisa al perder y al recuperar la red.'],
  ['sami-install-banner', 'Banner para instalar', 'Invita a instalar la PWA.'],
  ['sami-bottom-nav', 'Navegación inferior', 'De 3 a 5 destinos, con zona segura.'],
];

function movil() {
  const pieces = PIECES.map(
    ([tag, title, desc]) => `<li class="sami-hstack sami-items-start sami-gap-3"><sami-icon name="smartphone" size="18" class="sami-text-muted"></sami-icon><span><strong>${esc(title)}</strong> <code>&lt;${tag}&gt;</code><br /><span class="sami-text-muted sami-text-sm">${esc(desc)}</span></span></li>`,
  ).join('');
  const steps = STEPS.map(
    ([n, title, code]) => `<li class="sami-vstack sami-gap-2"><strong><span>${n}.</span> ${esc(title)}</strong><sami-code-snippet language="${n === '2' ? 'html' : 'bash'}" code="${esc(code)}"></sami-code-snippet></li>`,
  ).join('');
  const html =
    header(
      'App móvil (Android · iOS)',
      'Los mismos componentes de la web, con el diseño de SAMI, en una app híbrida: área táctil de cada sistema, áreas seguras, hápticos, teclado y botón «atrás» de Android.',
      `<sami-button id="mv-open" variant="secondary" icon="external-link">Abrir a pantalla completa</sami-button>`,
    ) +
    `<div class="sami-grid-fit sami-gap-6" style="--sami-min: 320px; align-items: start">
      <section class="sami-vstack sami-gap-4" aria-labelledby="mv-preview-title">
        <h2 id="mv-preview-title" class="sami-heading-5">Vista previa</h2>
        <sami-segmented id="mv-mode" label="Modo" value="ios"></sami-segmented>
        <sami-preview-frame id="mv-frame" device="mobile" min-height="640" label="Vista previa: app móvil de ejemplo">
          <iframe id="mv-iframe" title="App móvil de ejemplo" src="${APP}?mode=ios&amp;frame=1" loading="lazy" style="display: block; width: 100%; height: 640px; border: 0"></iframe>
        </sami-preview-frame>
      </section>
      <div class="sami-vstack sami-gap-6">
        <section class="sami-panel sami-vstack sami-gap-3" aria-labelledby="mv-try-title"><h2 class="sami-panel__title" id="mv-try-title">Pruébala en tu celular</h2>
          <div class="sami-hstack sami-flex-wrap sami-items-center sami-gap-4">
            <sami-qr-code id="mv-qr" size="148" margin="2" label="Código QR para abrir la app de ejemplo"></sami-qr-code>
            <div class="sami-vstack sami-gap-2" style="flex: 1; min-width: 180px">
              <p class="sami-m-0">Escanéalo con la cámara. Desliza la lista hacia abajo, desliza un mensaje a los lados y toca uno para ver la hoja de acciones.</p>
              <p class="sami-m-0 sami-text-muted sami-text-sm" id="mv-local" hidden>Estás en localhost: el celular debe estar en la misma red y abrir la IP de esta computadora.</p>
              <sami-copy-button id="mv-copy" label="Copiar enlace"></sami-copy-button>
            </div>
          </div>
        </section>
        <section class="sami-panel sami-vstack sami-gap-3" aria-labelledby="mv-pieces-title"><h2 class="sami-panel__title" id="mv-pieces-title">Piezas móviles</h2>
          <ul class="sami-vstack sami-gap-3 sami-m-0 sami-p-0" style="list-style: none">${pieces}</ul>
          <p class="sami-m-0 sami-text-muted sami-text-sm">Los demás componentes también funcionan en la app: son responsivos y se usan igual.</p>
          <p class="sami-mt-2 sami-mb-0"><a href="demo/components-movil.html">Ver todos en la galería</a> · <a href="demo/components-movil.html#sami-gallery-support">Qué componentes tienen ejemplo en teléfono</a> · <a href="docs/mobile.md">Guía móvil</a></p>
        </section>
      </div>
    </div>
    <section class="sami-vstack sami-gap-4 sami-mt-6" aria-labelledby="mv-cap-title">
      <h2 id="mv-cap-title" class="sami-heading-5">Empaquetar como app nativa con Capacitor</h2>
      <p class="sami-m-0 sami-text-muted">Capacitor envuelve la web en un proyecto de Android Studio y de Xcode. SAMI detecta la app nativa y usa sus plugins (App, Haptics, Network, BarcodeScanner) si están instalados; sin ellos funciona igual como PWA o en el navegador.</p>
      <ol class="sami-vstack sami-gap-4 sami-m-0 sami-p-0" style="list-style: none">${steps}</ol>
    </section>`;

  return {
    html,
    init(root) {
      const iframe = $in(root, '#mv-iframe');
      const mode = $in(root, '#mv-mode');
      mode.options = [
        { value: 'ios', label: 'iOS', icon: 'smartphone' },
        { value: 'md', label: 'Android', icon: 'smartphone' },
      ];
      mode.addEventListener('samiChange', ev => {
        // Sin recargar: la app escucha { sami: 'mode' } y aplica el estilo con sami.applyPlatform
        try {
          iframe.contentWindow.postMessage({ sami: 'mode', mode: ev.detail }, location.origin);
        } catch (e) {
          iframe.src = `${APP}?mode=${ev.detail}&frame=1`;
        }
      });
      const url = new URL(APP, location.href).href;
      $in(root, '#mv-qr').value = url;
      $in(root, '#mv-copy').text = url;
      $in(root, '#mv-local').hidden = !/^(localhost|127\.|\[::1\])/.test(location.hostname);
      $in(root, '#mv-open').addEventListener('click', () => window.open(url, '_blank', 'noopener'));
    },
  };
}

export const MOBILE_PAGES = { '#/movil': movil };
