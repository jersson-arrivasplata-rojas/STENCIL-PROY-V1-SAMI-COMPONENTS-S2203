/**
 * Arrastrar y soltar con Pointer Events (ratón, táctil y lápiz por igual;
 * la API HTML5 de drag & drop no funciona bien en móviles). Lo usan
 * sami-sortable y sami-kanban.
 *
 * No mueve nodos del DOM: dibuja un «fantasma» que sigue al puntero, marca
 * el punto de inserción con atributos y al soltar avisa con onDrop para que
 * el componente actualice sus datos y vuelva a renderizar.
 *
 * En táctil, fuera del asa (`[data-drag-handle]`), el arrastre empieza con una
 * pulsación larga: un deslizamiento normal sigue desplazando la página. Mientras
 * se mantiene, un anillo se completa (`.is-pressing`, duración en `--sami-press-ms`).
 *
 * Cerca de los bordes de la ventana, de `[data-drag-scroll]` o de un contenedor
 * con scroll propio, la vista se desplaza sola (más rápido cuanto más cerca).
 */
export interface DropTarget {
  container: HTMLElement;
  index: number;
}

export interface DragOptions {
  /** Elemento que se arrastra (la tarjeta o fila completa). */
  item: HTMLElement;
  /** Contenedores donde se puede soltar. */
  containers: () => HTMLElement[];
  /** Selector de los elementos ordenables dentro de cada contenedor. */
  itemSelector: string;
  onDrop: (target: DropTarget) => void;
  onStart?: () => void;
  onEnd?: () => void;
  /** Pulsación larga en táctil antes de levantar el elemento (ms, por defecto 300). */
  longPress?: number;
  /** `y` (por defecto): lista vertical. `xy`: filas o rejilla (el punto de inserción tiene en cuenta la columna). */
  axis?: 'y' | 'xy';
}

const THRESHOLD = 5;
/** Pulsación larga en táctil antes de levantar el elemento (ms). */
const LONG_PRESS = 300;
/** Si el dedo se mueve más que esto antes de la pulsación larga, es un desplazamiento. */
const SCROLL_SLOP = 8;

export function beginPointerDrag(ev: PointerEvent, opts: DragOptions) {
  if (ev.button !== undefined && ev.button !== 0) return;
  const startX = ev.clientX;
  const startY = ev.clientY;
  const rect = opts.item.getBoundingClientRect();
  const offX = startX - rect.left;
  const offY = startY - rect.top;
  let ghost: HTMLElement | null = null;
  let target: DropTarget | null = null;
  let marked: HTMLElement | null = null;
  let markedContainer: HTMLElement | null = null;
  let raf = 0;
  let lastX = startX;
  let lastY = startY;
  const target0 = ev.target as Element | null;
  const onHandle = !!(target0 && target0.closest && target0.closest('[data-drag-handle]'));
  // Ratón y lápiz arrastran al moverse; el dedo, tras una pulsación larga
  let armed = ev.pointerType !== 'touch' || onHandle;
  let longPressed = false;
  let pressTimer: any = 0;
  let scrollRaf = 0;
  const pressMs = Math.max(120, Math.min(1500, opts.longPress === undefined || opts.longPress === null ? LONG_PRESS : Number(opts.longPress) || LONG_PRESS));

  const clearMarks = () => {
    if (marked) marked.removeAttribute('data-drop');
    if (markedContainer) markedContainer.removeAttribute('data-drop-over');
    marked = null;
    markedContainer = null;
  };

  const start = () => {
    ghost = opts.item.cloneNode(true) as HTMLElement;
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.add('sami-drag-ghost');
    const s = ghost.style;
    s.position = 'fixed';
    s.left = '0';
    s.top = '0';
    s.width = `${rect.width}px`;
    s.margin = '0';
    s.zIndex = '1000';
    s.pointerEvents = 'none';
    s.boxSizing = 'border-box';
    document.body.appendChild(ghost);
    opts.item.classList.add('is-drag-source');
    document.documentElement.classList.add('sami-dragging');
    opts.onStart && opts.onStart();
    if (typeof requestAnimationFrame !== 'undefined') scrollRaf = requestAnimationFrame(autoScroll);
  };

  const locate = (x: number, y: number): DropTarget | null => {
    const containers = opts.containers();
    let container: HTMLElement | null = null;
    const hit = document.elementFromPoint ? (document.elementFromPoint(x, y) as HTMLElement | null) : null;
    if (hit) container = containers.find(c => c === hit || c.contains(hit)) || null;
    if (!container) {
      // Si no hay nada debajo, el contenedor más cercano en horizontal
      let best = Infinity;
      containers.forEach(c => {
        const r = c.getBoundingClientRect();
        if (y < r.top - 40 || y > r.bottom + 40) return;
        const d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
        if (d < best && d < 60) {
          best = d;
          container = c;
        }
      });
    }
    if (!container) return null;
    const items = Array.from(container.querySelectorAll<HTMLElement>(opts.itemSelector)).filter(el => el !== opts.item);
    let index = items.length;
    for (let i = 0; i < items.length; i++) {
      const r = items[i].getBoundingClientRect();
      const before = opts.axis === 'xy' ? y < r.top || (y <= r.bottom && x < r.left + r.width / 2) : y < r.top + r.height / 2;
      if (before) {
        index = i;
        break;
      }
    }
    return { container, index };
  };

  const paint = () => {
    raf = 0;
    if (!ghost) return;
    ghost.style.transform = `translate(${Math.round(lastX - offX)}px, ${Math.round(lastY - offY)}px) rotate(1.5deg)`;
    target = locate(lastX, lastY);
    clearMarks();
    if (!target) return;
    markedContainer = target.container;
    markedContainer.setAttribute('data-drop-over', '');
    const items = Array.from(target.container.querySelectorAll<HTMLElement>(opts.itemSelector)).filter(el => el !== opts.item);
    if (items[target.index]) {
      marked = items[target.index];
      marked.setAttribute('data-drop', 'before');
    } else if (items.length) {
      marked = items[items.length - 1];
      marked.setAttribute('data-drop', 'after');
    }
  };

  /** Contenedores que pueden desplazarse bajo el puntero (del más cercano al documento). */
  const scrollers = (): HTMLElement[] => {
    const out: HTMLElement[] = [];
    const from = target ? target.container : null;
    let el: HTMLElement | null = from;
    while (el && el !== document.body && el !== document.documentElement) {
      const cs = getComputedStyle(el);
      const sx = /(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;
      const sy = /(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1;
      if (sx || sy || el.hasAttribute('data-drag-scroll')) out.push(el);
      el = el.parentElement;
    }
    return out;
  };

  /** Velocidad (px por cuadro) según la cercanía al borde: 0 fuera de la franja, hasta 18 en el borde. */
  const speed = (dist: number, edge: number) => (dist >= edge ? 0 : Math.ceil(18 * (1 - Math.max(0, dist) / edge)));

  /** Desplazamiento automático continuo mientras el elemento esté levantado. */
  const autoScroll = () => {
    scrollRaf = 0;
    if (!ghost) return;
    const edge = 56;
    let moved = false;
    scrollers().forEach(sc => {
      const r = sc.getBoundingClientRect();
      const e = Math.min(edge, r.width / 4, r.height / 4);
      const dx = speed(lastX - r.left, e) ? -speed(lastX - r.left, e) : speed(r.right - lastX, e);
      const dy = speed(lastY - r.top, e) ? -speed(lastY - r.top, e) : speed(r.bottom - lastY, e);
      if (lastY < r.top || lastY > r.bottom || lastX < r.left || lastX > r.right) return;
      const bx = sc.scrollLeft;
      const by = sc.scrollTop;
      if (dx) sc.scrollLeft += dx;
      if (dy) sc.scrollTop += dy;
      if (sc.scrollLeft !== bx || sc.scrollTop !== by) moved = true;
    });
    const wy = lastY < edge ? -speed(lastY, edge) : speed(window.innerHeight - lastY, edge);
    const wx = lastX < edge ? -speed(lastX, edge) : speed(window.innerWidth - lastX, edge);
    if (wy || wx) {
      const bx = window.scrollX;
      const by = window.scrollY;
      window.scrollBy(wx, wy);
      if (window.scrollX !== bx || window.scrollY !== by) moved = true;
    }
    // Lo que hay bajo el puntero cambió: recalcular el punto de inserción
    if (moved && !raf) raf = requestAnimationFrame(paint);
    scrollRaf = requestAnimationFrame(autoScroll);
  };

  const move = (e: PointerEvent) => {
    lastX = e.clientX;
    lastY = e.clientY;
    if (!armed) {
      // Se movió antes de la pulsación larga: es un desplazamiento, no un arrastre
      if (Math.abs(lastX - startX) > SCROLL_SLOP || Math.abs(lastY - startY) > SCROLL_SLOP) finish(false);
      return;
    }
    if (!ghost) {
      if (Math.abs(lastX - startX) < THRESHOLD && Math.abs(lastY - startY) < THRESHOLD) return;
      start();
    }
    e.preventDefault();
    if (!raf) raf = requestAnimationFrame(paint);
  };

  const finish = (drop: boolean) => {
    clearTimeout(pressTimer);
    opts.item.classList.remove('is-pressing');
    opts.item.style.removeProperty('--sami-press-ms');
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    scrollRaf = 0;
    document.removeEventListener('touchmove', blockScroll);
    document.removeEventListener('contextmenu', blockMenu, true);
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', up);
    document.removeEventListener('pointercancel', cancel);
    document.removeEventListener('keydown', key, true);
    if (raf) cancelAnimationFrame(raf);
    const wasDragging = !!ghost;
    if (ghost) {
      ghost.remove();
      ghost = null;
    }
    clearMarks();
    opts.item.classList.remove('is-drag-source');
    document.documentElement.classList.remove('sami-dragging');
    if (wasDragging) {
      // Evita que el «click» que sigue al pointerup abra la tarjeta
      const block = (c: Event) => {
        c.stopPropagation();
        c.preventDefault();
      };
      window.addEventListener('click', block, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', block, true), 0);
      if (drop && target) opts.onDrop(target);
      opts.onEnd && opts.onEnd();
    }
  };

  const up = (e: PointerEvent) => {
    lastX = e.clientX;
    lastY = e.clientY;
    // Pulsación larga sin mover: se suelta donde estaba, sin cambios
    const still = Math.abs(lastX - startX) < THRESHOLD && Math.abs(lastY - startY) < THRESHOLD;
    if (longPressed && still) {
      finish(false);
      return;
    }
    if (ghost) target = locate(lastX, lastY);
    finish(true);
  };
  /** Con el elemento levantado, el dedo ya no desplaza la página. */
  const blockScroll = (e: TouchEvent) => {
    if (armed && e.cancelable) e.preventDefault();
  };
  /** Android abre el menú contextual con la pulsación larga. */
  const blockMenu = (e: Event) => e.preventDefault();
  const cancel = () => finish(false);
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && ghost) {
      e.preventDefault();
      finish(false);
    }
  };

  if (!armed) {
    opts.item.style.setProperty('--sami-press-ms', `${pressMs}ms`);
    opts.item.classList.add('is-pressing');
    pressTimer = setTimeout(() => {
      armed = true;
      longPressed = true;
      opts.item.classList.remove('is-pressing');
      opts.item.style.removeProperty('--sami-press-ms');
      start();
      if (navigator.vibrate) {
        try {
          navigator.vibrate(8);
        } catch (err) {
          /* sin vibración */
        }
      }
      if (!raf) raf = requestAnimationFrame(paint);
    }, pressMs);
  }
  document.addEventListener('touchmove', blockScroll, { passive: false } as any);
  document.addEventListener('contextmenu', blockMenu, true);
  document.addEventListener('pointermove', move, { passive: false } as any);
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', cancel);
  document.addEventListener('keydown', key, true);
}

/** Mueve un elemento dentro de un array (devuelve uno nuevo). */
export function moveInArray<T>(list: T[], from: number, to: number): T[] {
  const copy = list.slice();
  const [it] = copy.splice(from, 1);
  copy.splice(Math.max(0, Math.min(to, copy.length)), 0, it);
  return copy;
}
