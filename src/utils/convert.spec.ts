import { detectKind, extractPdfJpegs, imagesToPdf, markdownToBlocks, parseDelimited, targetsFor } from './convert';

describe('convert', () => {
  it('detecta el tipo por extensión y MIME', () => {
    expect(detectKind({ name: 'a.PDF' })).toBe('pdf');
    expect(detectKind({ name: 'foto.jpeg' })).toBe('image');
    expect(detectKind({ name: 'logo.svg' })).toBe('svg');
    expect(detectKind({ name: 'x', type: 'text/csv' })).toBe('csv');
    expect(detectKind({ name: 'informe.docx' })).toBe('docx');
    expect(detectKind({ name: 'app.exe' })).toBe('unknown');
  });

  it('ofrece destinos por tipo', () => {
    expect(targetsFor('pdf')).toEqual(expect.arrayContaining(['png', 'jpg']));
    expect(targetsFor('image')).toContain('pdf');
    expect(targetsFor('docx')).toContain('pdf');
    expect(targetsFor('xlsx')).toContain('csv');
    expect(targetsFor('unknown')).toEqual([]);
  });

  it('lee CSV con comillas, saltos y separador ;', () => {
    expect(parseDelimited('a,b\n"x, y",2\n')).toEqual([['a', 'b'], ['x, y', '2']]);
    expect(parseDelimited('a;b\r\n1;"dos\nlíneas"')).toEqual([['a', 'b'], ['1', 'dos\nlíneas']]);
    expect(parseDelimited('a\tb\n1\t2', '\t')).toEqual([['a', 'b'], ['1', '2']]);
  });

  it('convierte Markdown en bloques', () => {
    const b = markdownToBlocks('# Título\n\nTexto **fuerte**.\n\n- uno\n- dos\n\n> cita');
    expect(b.map(x => x.type)).toEqual(['heading', 'paragraph', 'list', 'quote']);
    expect((b[2] as any).items.length).toBe(2);
  });

  it('escribe un PDF válido con una imagen por página', () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]);
    const pdf = imagesToPdf([{ jpeg, w: 100, h: 50 }, { jpeg, w: 50, h: 100 }], { pageSize: 'a4' });
    const text = new TextDecoder('latin1').decode(pdf);
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('/Count 2');
    expect(text.trim().endsWith('%%EOF')).toBe(true);
    const xref = Number(/startxref\n(\d+)/.exec(text)[1]);
    expect(text.substr(xref, 4)).toBe('xref');
    // las fotos se pueden volver a extraer
    expect(extractPdfJpegs(pdf).length).toBe(2);
  });
});
