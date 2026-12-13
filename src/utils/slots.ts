/**
 * Hijos propios de un componente en light DOM.
 *
 * Con Stencil 4 y `slotChildNodesFix`, `host.children` y `host.childNodes` devuelven
 * solo lo que ya se proyectó en un slot: antes del primer render (en
 * `componentWillLoad`, `connectedCallback` o el primer `render`) salen vacíos y
 * el componente no ve su pie, su marca ni su barra lateral.
 *
 * Estas funciones leen el DOM real mientras el componente no se ha pintado y la
 * lista proyectada después.
 */

const nativeGetter = (proto: any, name: string): ((this: Node) => any) | undefined => {
  try {
    const d = proto && Object.getOwnPropertyDescriptor(proto, name);
    return d && typeof d.get === 'function' ? d.get : undefined;
  } catch (e) {
    return undefined;
  }
};

const ELEMENT_CHILDREN = typeof Element !== 'undefined' ? nativeGetter(Element.prototype, 'children') : undefined;
const NODE_CHILD_NODES = typeof Node !== 'undefined' ? nativeGetter(Node.prototype, 'childNodes') : undefined;

/** ¿Stencil ya pintó el componente? (pone la clase `hydrated` al terminar la primera carga). */
function rendered(host: Element): boolean {
  return !!(host.classList && host.classList.contains('hydrated'));
}

/** Elementos hijos del componente (sus slots), antes o después del primer render. */
export function hostChildren(host: Element): Element[] {
  const projected = Array.prototype.slice.call(host.children || []) as Element[];
  if (projected.length || rendered(host) || !ELEMENT_CHILDREN) return projected;
  return Array.prototype.slice.call(ELEMENT_CHILDREN.call(host) || []) as Element[];
}

/** Nodos hijos (también texto), antes o después del primer render. */
export function hostChildNodes(host: Element): Node[] {
  const projected = Array.prototype.slice.call(host.childNodes || []) as Node[];
  if (projected.length || rendered(host) || !NODE_CHILD_NODES) return projected;
  return Array.prototype.slice.call(NODE_CHILD_NODES.call(host) || []) as Node[];
}

/** ¿Hay un hijo con `slot="name"`? */
export function hasSlot(host: Element, name: string): boolean {
  return hostChildren(host).some(c => c.getAttribute('slot') === name);
}
