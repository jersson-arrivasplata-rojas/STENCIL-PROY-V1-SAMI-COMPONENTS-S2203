import { newSpecPage } from '@stencil/core/testing';
import { NavStack } from '../nav-stack';
import { Toolbar } from '../../toolbar/toolbar';

const HTML = `<sami-nav-stack>
  <section data-screen="inbox"><h1>Bandeja</h1></section>
  <section data-screen="detail"><sami-toolbar heading="Detalle" back></sami-toolbar><h2>Pedido 0042</h2></section>
  <section data-screen="client"><h2>Norte Labs S.A.C.</h2></section>
</sami-nav-stack>`;

// Sin animación: las transiciones terminan al momento
const reduced = () => {
  (window as any).matchMedia = (q: string) => ({ matches: /reduce/.test(q), addListener() {}, removeListener() {} });
};

const visible = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('[data-screen]'))
    .filter(s => !s.hasAttribute('hidden'))
    .map(s => s.getAttribute('data-screen'));

describe('sami-nav-stack', () => {
  beforeEach(reduced);

  it('muestra solo la primera pantalla al empezar', async () => {
    const page = await newSpecPage({ components: [NavStack], html: HTML });
    expect(visible(page.root)).toEqual(['inbox']);
    expect(page.root.querySelector('[data-screen="detail"]').classList.contains('sami-screen')).toBe(true);
    expect(await page.root.canGoBack()).toBe(false);
  });

  it('push y pop cambian de pantalla, emiten samiNavChange y mueven el foco al título', async () => {
    const page = await newSpecPage({ components: [NavStack], html: HTML });
    const spy = jest.fn();
    page.root.addEventListener('samiNavChange', spy);
    await page.root.push('detail');
    await page.root.push('client');
    expect(visible(page.root)).toEqual(['client']);
    expect(await page.root.getStack()).toEqual(['inbox', 'detail', 'client']);
    expect(page.root.querySelector('[data-screen="client"] h2').getAttribute('tabindex')).toBe('-1');
    await page.root.pop();
    expect(visible(page.root)).toEqual(['detail']);
    expect(spy.mock.calls.map(c => [c[0].detail.id, c[0].detail.direction])).toEqual([
      ['detail', 'forward'],
      ['client', 'forward'],
      ['detail', 'back'],
    ]);
    await page.root.popToRoot();
    expect(visible(page.root)).toEqual(['inbox']);
  });

  it('una pantalla que no existe no cambia nada; setRoot vacía la pila', async () => {
    const page = await newSpecPage({ components: [NavStack], html: HTML });
    await page.root.push('nope');
    expect(await page.root.getStack()).toEqual(['inbox']);
    await page.root.push('detail');
    await page.root.setRoot('client');
    expect(await page.root.getStack()).toEqual(['client']);
    expect(visible(page.root)).toEqual(['client']);
  });

  it('el botón atrás de sami-toolbar vuelve sin tocar el historial', async () => {
    const page = await newSpecPage({ components: [NavStack, Toolbar], html: HTML });
    const back = jest.spyOn(page.win.history, 'back').mockImplementation(() => undefined);
    await page.root.push('detail');
    await page.waitForChanges();
    const changed = new Promise(r => page.root.addEventListener('samiNavChange', r, { once: true }));
    (page.root.querySelector('.sami-toolbar__back') as HTMLElement).click();
    await changed;
    expect(visible(page.root)).toEqual(['inbox']);
    expect(back).not.toHaveBeenCalled();
  });
});
