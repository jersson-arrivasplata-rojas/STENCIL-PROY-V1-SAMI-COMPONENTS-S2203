import { newSpecPage } from '@stencil/core/testing';
import { Spinner } from '../spinner';

describe('sami-spinner', () => {
  it('anuncia el estado y aplica tamaño numérico', async () => {
    const page = await newSpecPage({ components: [Spinner], html: `<sami-spinner size="40" label="Guardando" show-label></sami-spinner>` });
    const st = page.root.querySelector('[role="status"]') as HTMLElement;
    expect(st).not.toBeNull();
    expect(st.getAttribute('style')).toContain('40px');
    expect(st.textContent).toContain('Guardando');
  });
});
