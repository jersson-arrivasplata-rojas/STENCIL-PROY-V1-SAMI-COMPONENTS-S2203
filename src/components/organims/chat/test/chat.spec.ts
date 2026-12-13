import { newSpecPage } from '@stencil/core/testing';
import { Chat } from '../chat';
import { BottomNav } from '../../bottom-nav/bottom-nav';

const MSGS = JSON.stringify([
  { id: '1', author: 'Lucía Ramos', text: 'Hola, ¿revisaste el informe?', time: '2025-03-14T09:00:00' },
  { id: '2', author: 'Lucía Ramos', text: 'Te lo dejé en la carpeta.', time: '2025-03-14T09:01:00' },
  { id: '3', author: 'Ana Torres', text: 'Sí, lo veo ahora.', time: '2025-03-14T09:05:00', mine: true, status: 'read' },
]);

describe('sami-chat', () => {
  it('agrupa mensajes por autor dentro de un role="log"', async () => {
    const page = await newSpecPage({ components: [Chat], html: `<sami-chat heading="Lucía Ramos" me="Ana Torres" messages='${MSGS}'></sami-chat>` });
    expect(page.root.querySelector('[role="log"]')).not.toBeNull();
    const msgs = page.root.querySelectorAll('.sami-chat__msg');
    expect(msgs.length).toBe(3);
    expect(msgs[0].classList.contains('is-first')).toBe(true);
    expect(msgs[1].classList.contains('is-first')).toBe(false);
    expect(msgs[2].classList.contains('is-mine')).toBe(true);
    expect(page.root.querySelectorAll('.sami-chat__day').length).toBe(1);
  });

  it('Enter envía, añade el mensaje y emite samiSend', async () => {
    const page = await newSpecPage({ components: [Chat], html: `<sami-chat heading="Lucía" me="Ana" messages='${MSGS}'></sami-chat>` });
    const spy = jest.fn();
    page.root.addEventListener('samiSend', (e: CustomEvent) => spy(e.detail));
    const ta = page.root.querySelector('textarea') as HTMLTextAreaElement;
    ta.value = '  Perfecto  ';
    ta.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('Perfecto');
    const bubbles = page.root.querySelectorAll('.sami-chat__bubble');
    expect(bubbles[bubbles.length - 1].textContent).toBe('Perfecto');
  });

  it('si la app cancela samiSend no añade el mensaje', async () => {
    const page = await newSpecPage({ components: [Chat], html: `<sami-chat messages='${MSGS}'></sami-chat>` });
    page.root.addEventListener('samiSend', (e: CustomEvent) => e.preventDefault());
    const ta = page.root.querySelector('textarea') as HTMLTextAreaElement;
    ta.value = 'Hola';
    ta.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-chat__msg').length).toBe(3);
  });
});

describe('sami-bottom-nav', () => {
  it('marca el destino actual con aria-current', async () => {
    const items = JSON.stringify([
      { label: 'Inicio', icon: 'home', href: '#/' },
      { label: 'Mensajes', icon: 'mail', href: '#/mensajes', badge: 3 },
    ]);
    const page = await newSpecPage({ components: [BottomNav], html: `<sami-bottom-nav active="#/mensajes" items='${items}'></sami-bottom-nav>` });
    const links = page.root.querySelectorAll('a');
    expect(links[1].getAttribute('aria-current')).toBe('page');
    expect(links[0].hasAttribute('aria-current')).toBe(false);
    expect(links[1].textContent).toContain('(3)');
  });

  it('label nombra el historial; sin él usa «Mensajes» traducido', async () => {
    const page = await newSpecPage({ components: [Chat], html: `<sami-chat label="Conversación con soporte" messages='${MSGS}'></sami-chat>` });
    expect(page.root.querySelector('[role="log"]').getAttribute('aria-label')).toBe('Conversación con soporte');
    const plain = await newSpecPage({ components: [Chat], html: `<sami-chat messages='${MSGS}'></sami-chat>` });
    expect(plain.root.querySelector('[role="log"]').getAttribute('aria-label')).toBeTruthy();
  });
});
