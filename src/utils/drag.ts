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
 * pulsación larga: un deslizamiento normal sigue desplazando la página.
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
      if (y < r.top + r.height / 2) {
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
    // Desplazamiento automático cerca de los bordes
    const edge = 48;
    if (lastY < edge) window.scrollBy(0, -12);
    else if (lastY > window.innerHeight - edge) window.scrollBy(0, 12);
    const scroller = target.container.closest('[data-drag-scroll]') as HTMLElement | null;
    if (scroller) {
      const r = scroller.getBoundingClientRect();
      if (lastX < r.left + edge) scroller.scrollLeft -= 14;
      else if (lastX > r.right - edge) scroller.scrollLeft += 14;
    }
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
    opts.item.classList.add('is-pressing');
    pressTimer = setTimeout(() => {
      armed = true;
      longPressed = true;
      opts.item.classList.remove('is-pressing');
      start();
      if (navigator.vibrate) {
        try {
          navigator.vibrate(8);
        } catch (err) {
          /* sin vibración */
        }
      }
      if (!raf) raf = requestAnimationFrame(paint);
    }, LONG_PRESS);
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
