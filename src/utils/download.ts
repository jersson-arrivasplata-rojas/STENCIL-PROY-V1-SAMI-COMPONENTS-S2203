/**
 * Descargas e imágenes desde el navegador, sin dependencias.
 *
 *   import { downloadCanvas, downloadElementImage, registerCaptureRenderer } from '@jersson-arrivasplata-rojas/sami';
 *   await downloadCanvas(miCanvas, 'grafico.png');
 *
 *   // Captura de un bloque HTML: SAMI no incluye un motor; registra el tuyo una vez
 *   import html2canvas from 'html2canvas';
 *   registerCaptureRenderer((el, o) => html2canvas(el, { scale: o.scale, backgroundColor: o.background }));
 *   await downloadElementImage(document.querySelector('#recibo'), 'recibo.png');
 *
 * Si `window.html2canvas` existe (cargado con <script>), se usa sin registrarlo.
 */

/** Descarga un Blob con un nombre (crea y suelta un enlace temporal). */
export function downloadBlob(blob: Blob, name: string): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 1000);
}

/** Descarga texto como archivo (`.txt`, `.json`, `.csv`…). */
export function downloadText(text: string, name: string, type = 'text/plain;charset=utf-8'): void {
  downloadBlob(new Blob([text], { type }), name);
}

/** Convierte un data URL (`data:image/png;base64,…`) en Blob. */
export function dataUrlToBlob(dataUrl: string): Blob {
  const comma = dataUrl.indexOf(',');
  const head = dataUrl.slice(0, comma);
  const body = dataUrl.slice(comma + 1);
  const type = (head.match(/^data:([^;,]+)/) || [])[1] || 'application/octet-stream';
  if (/;base64$/i.test(head)) {
    const bin = atob(body);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type });
  }
  return new Blob([decodeURIComponent(body)], { type });
}

/** Descarga un data URL con un nombre. */
export function downloadDataUrl(dataUrl: string, name: string): void {
  downloadBlob(dataUrlToBlob(dataUrl), name);
}

export interface ImageOptions {
  /** `image/png` (por defecto), `image/jpeg` o `image/webp`. */
  type?: string;
  /** Calidad de 0 a 1 (solo jpeg y webp). */
  quality?: number;
}

/** Canvas → Blob (con respaldo para navegadores sin `toBlob`). */
export function canvasToBlob(canvas: HTMLCanvasElement, opts: ImageOptions = {}): Promise<Blob> {
  const type = opts.type || 'image/png';
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('canvas-empty'))), type, opts.quality);
    } else {
      try {
        resolve(dataUrlToBlob(canvas.toDataURL(type, opts.quality)));
      } catch (e) {
        reject(e);
      }
    }
  });
}

/** Extensión para un tipo de imagen. */
function extFor(type: string): string {
  return type === 'image/jpeg' ? 'jpg' : type === 'image/webp' ? 'webp' : 'png';
}

/** Nombre con fecha: `imagen_20261212-153045.png`. */
export function timestampName(prefix = 'imagen', ext = 'png', date: Date = new Date()): string {
  const p = (n: number) => (n < 10 ? '0' : '') + n;
  const stamp = `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}${p(date.getSeconds())}`;
  return `${prefix}_${stamp}.${ext}`;
}

/** Descarga un canvas como imagen. */
export async function downloadCanvas(canvas: HTMLCanvasElement, name?: string, opts: ImageOptions = {}): Promise<void> {
  const type = opts.type || 'image/png';
  downloadBlob(await canvasToBlob(canvas, { ...opts, type }), name || timestampName('imagen', extFor(type)));
}

export interface CaptureOptions {
  /** Escala (nitidez): 2 por defecto; 3 para imprimir. */
  scale?: number;
  /** Color de fondo (por defecto, el de la superficie de SAMI). `null` = transparente. */
  background?: string | null;
  /** Motor solo para esta captura (en vez del registrado). */
  renderer?: CaptureRenderer;
}

/** Motor que pinta un elemento en un canvas (p. ej. html2canvas). */
export type CaptureRenderer = (el: HTMLElement, opts: { scale: number; background: string | null }) => Promise<HTMLCanvasElement>;

let RENDERER: CaptureRenderer | null = null;

/** Registra el motor de captura (una vez, al iniciar la app). */
export function registerCaptureRenderer(renderer: CaptureRenderer | null): void {
  RENDERER = renderer;
}

/** ¿Hay un motor de captura disponible? */
export function hasCaptureRenderer(): boolean {
  return !!(RENDERER || (typeof window !== 'undefined' && typeof (window as any).html2canvas === 'function'));
}

function surface(): string {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') return '#ffffff';
  return getComputedStyle(document.documentElement).getPropertyValue('--sami-surface').trim() || '#ffffff';
}

/** Pinta un elemento en un canvas con el motor registrado. */
export async function captureElement(el: HTMLElement, opts: CaptureOptions = {}): Promise<HTMLCanvasElement> {
  const w: any = typeof window !== 'undefined' ? window : {};
  const renderer: CaptureRenderer | null =
    opts.renderer || RENDERER || (typeof w.html2canvas === 'function' ? (node, o) => w.html2canvas(node, { scale: o.scale, backgroundColor: o.background }) : null);
  if (!renderer) throw new Error('sami: registra un motor con registerCaptureRenderer() (p. ej. html2canvas) para capturar HTML.');
  if (!el) throw new Error('sami: no hay elemento que capturar.');
  return renderer(el, { scale: opts.scale || 2, background: opts.background === undefined ? surface() : opts.background });
}

/** Captura un elemento y lo descarga como imagen. Devuelve el canvas por si se quiere reutilizar. */
export async function downloadElementImage(el: HTMLElement, name?: string, opts: CaptureOptions & ImageOptions = {}): Promise<HTMLCanvasElement> {
  const canvas = await captureElement(el, opts);
  await downloadCanvas(canvas, name, opts);
  return canvas;
}
