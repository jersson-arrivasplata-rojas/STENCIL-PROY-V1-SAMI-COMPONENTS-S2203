/**
 * Colocación de paneles flotantes con position: fixed (escapan de overflow).
 * Abre debajo del ancla; si no cabe y arriba sí, se voltea. Siempre queda
 * a 8px de los bordes de la ventana.
 */
export interface FixedPosition {
  top: number;
  left: number;
  /** Lado en el que quedó el panel respecto del ancla. */
  side: 'top' | 'bottom';
}

export function placeBelow(anchor: Element, panel: HTMLElement, align: 'start' | 'end' = 'start', gap = 6): FixedPosition {
  const r = anchor.getBoundingClientRect();
  const pw = panel.offsetWidth;
  const ph = panel.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let top = r.bottom + gap;
  let side: 'top' | 'bottom' = 'bottom';
  if (top + ph > vh - 8 && r.top - gap - ph > 8) {
    top = r.top - gap - ph;
    side = 'top';
  }
  let left = align === 'end' ? r.right - pw : r.left;
  left = Math.max(8, Math.min(left, vw - pw - 8));
  return { top: Math.round(top), left: Math.round(left), side };
}

/** Cierra un panel al pulsar fuera de `host`. Devuelve la función para quitar el listener. */
export function onOutsidePointer(host: HTMLElement, cb: () => void): () => void {
  const handler = (ev: Event) => {
    const path = (ev as any).composedPath ? (ev as any).composedPath() : [];
    if (path.indexOf(host) < 0 && !host.contains(ev.target as Node)) cb();
  };
  document.addEventListener('pointerdown', handler, true);
  return () => document.removeEventListener('pointerdown', handler, true);
}
