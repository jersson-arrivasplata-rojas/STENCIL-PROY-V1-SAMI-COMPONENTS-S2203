import { newSpecPage } from '@stencil/core/testing';
import { Tab } from '../tab';

describe('sami-tab', () => {
  const html = `<sami-tab>
    <div part="header"><button>Uno</button><button>Dos</button></div>
    <div part="body"><section>Panel 1</section><section>Panel 2</section></div>
  </sami-tab>`;

  it('asigna slots y activa la primera pestaña', async () => {
    const page = await newSpecPage({ components: [Tab], html });
    const header = page.root.querySelector('[part="header"]');
    const body = page.root.querySelector('[part="body"]');
    expect(header.getAttribute('slot')).toBe('header');
    expect(header.classList.contains('sami-tab___header')).toBe(true);
    expect(body.getAttribute('slot')).toBe('body');
    const panels = body.querySelectorAll('section');
    expect(panels[0].classList.contains('sami-tab___active')).toBe(true);
    expect(panels[1].classList.contains('sami-tab___active')).toBe(false);
  });

  it('al pulsar una pestaña muestra su panel', async () => {
    const page = await newSpecPage({ components: [Tab], html });
    const tabs = page.root.querySelectorAll('[part="header"] button');
    (tabs[1] as HTMLElement).click();
    await page.waitForChanges();
    const panels = page.root.querySelectorAll('[part="body"] section');
    expect(panels[0].classList.contains('sami-tab___active')).toBe(false);
    expect(panels[1].classList.contains('sami-tab___active')).toBe(true);
    expect(tabs[0].classList.contains('sami-tab___active')).toBe(false);
    expect(tabs[1].classList.contains('sami-tab___active')).toBe(true);
  });
});
