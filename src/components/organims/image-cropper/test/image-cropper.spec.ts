import { newSpecPage } from '@stencil/core/testing';
import { ImageCropper } from '../image-cropper';

describe('sami-image-cropper', () => {
  it('pinta el área, la barra con proporciones y la región viva', async () => {
    const page = await newSpecPage({ components: [ImageCropper], html: `<sami-image-cropper aspect="1:1" aspects="free,1:1,16:9"></sami-image-cropper>` });
    expect(page.root.querySelector('.sami-crop .sami-crop__stage')).not.toBeNull();
    const seg = page.root.querySelector('sami-segmented') as any;
    expect(seg).not.toBeNull();
    expect(seg.getAttribute('value') ?? seg.value).toBe('1:1');
    const opts = seg.options ?? JSON.parse(seg.getAttribute('options') || '[]');
    if (opts.length) expect(opts.map((o: any) => o.value)).toEqual(['free', '1:1', '16:9']);
    expect(page.root.querySelector('[aria-live]')).not.toBeNull();
  });

  it('sin proporciones no muestra el selector, y sin toolbar no hay barra', async () => {
    const page = await newSpecPage({ components: [ImageCropper], html: `<sami-image-cropper aspects=""></sami-image-cropper>` });
    expect(page.root.querySelector('sami-segmented')).toBeNull();
    // toolbar=false quita girar/voltear; la barra solo desaparece si además no hay proporciones
    const tools = await newSpecPage({ components: [ImageCropper], html: `<sami-image-cropper toolbar="false"></sami-image-cropper>` });
    expect(tools.root.querySelector('[role="toolbar"] sami-button')).toBeNull();
    expect(tools.root.querySelector('[role="toolbar"] sami-segmented')).not.toBeNull();
    const bare = await newSpecPage({ components: [ImageCropper], html: `<sami-image-cropper toolbar="false" aspects=""></sami-image-cropper>` });
    expect(bare.root.querySelector('[role="toolbar"]')).toBeNull();
  });

  it('sin imagen cargada no hay lienzo ni área', async () => {
    const page = await newSpecPage({ components: [ImageCropper], html: `<sami-image-cropper></sami-image-cropper>` });
    expect(await page.root.getCanvas()).toBeNull();
    expect(await page.root.toDataURL()).toBe('');
  });
});
