/**
 * Panel flotante anclado (position: fixed): lo comparten los componentes que
 * abren un panel propio bajo un disparador (sami-filter-pill, sami-search-bar,
 * sami-locale-picker). Coloca el panel con placeBelow, lo recoloca al hacer
 * scroll o cambiar el tamaño de la ventana y lo cierra al pulsar fuera o con Esc.
 */
import { onOutsidePointer, placeBelow } from './position';

export interface FloatingOptions {
  /** Elemento que contiene disparador y panel (pulsar dentro no cierra). */
  host: HTMLElement;
  anchor: () => HTMLElement | null | undefined;
  panel: () => HTMLElement | null | undefined;
  align?: () => 'start' | 'end';
  /** Se pide cerrar (fuera o Esc); el componente decide (p. ej. `open = false`). */
  onRequestClose: (reason: 'outside' | 'escape') => void;
  /** Ancho mínimo = ancho del ancla. */
  matchWidth?: boolean;
}

export class Floating {
  private offOutside?: () => void;
  private raf = 0;
  constructor(private o: FloatingOptions) {}

  private onScroll = () => this.update();
  private onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      ev.stopPropagation();
      this.o.onRequestClose('escape');
    }
  };

  /** Empieza a seguir al ancla (llamar al abrir, después de renderizar el panel). */
  start() {
    this.stop();
    window.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
    window.addEventListener('resize', this.onScroll);
    document.addEventListener('keydown', this.onKey, true);
    this.offOutside = onOutsidePointer(this.o.host, () => this.o.onRequestClose('outside'));
    this.update();
    this.raf = requestAnimationFrame(() => this.update());
  }

  stop() {
    window.removeEventListener('scroll', this.onScroll, true);
    window.removeEventListener('resize', this.onScroll);
    document.removeEventListener('keydown', this.onKey, true);
    if (this.offOutside) this.offOutside();
    this.offOutside = undefined;
    cancelAnimationFrame(this.raf);
  }

  update() {
    const a = this.o.anchor();
    const p = this.o.panel();
    if (!a || !p) return;
    if (this.o.matchWidth) p.style.minWidth = `${Math.round(a.getBoundingClientRect().width)}px`;
    const pos = placeBelow(a, p, this.o.align ? this.o.align() : 'start', 8);
    p.style.top = `${pos.top}px`;
    p.style.left = `${pos.left}px`;
    p.setAttribute('data-side', pos.side);
  }
}

/** Elementos enfocables visibles dentro de `root`. */
export function focusables(root: HTMLElement | null | undefined): HTMLElement[] {
  if (!root) return [];
  const sel = 'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return Array.from(root.querySelectorAll<HTMLElement>(sel)).filter(el => el.offsetParent !== null || el.getClientRects().length > 0);
}
