import { buildEmbeddedFontCss, EMBEDDABLE_FACES } from '@/shared/fonts/embed';
import { downloadBlob } from '@/shared/lib/download';
import { slugify } from '@/shared/lib/format';

/** Familias tipográficas principales usadas en el SVG que sabemos incrustar. */
function usedFontFamilies(svg: SVGSVGElement): string[] {
  const families = new Set<string>();
  svg.querySelectorAll('[font-family]').forEach((el) => {
    // Solo la primera familia: las demás son de respaldo y nunca se usan si esta está incrustada.
    const first = (el.getAttribute('font-family') || '').split(',')[0].trim().replace(/^['"]|['"]$/g, '');
    if (EMBEDDABLE_FACES[first]) families.add(first);
  });
  return [...families];
}

/**
 * Serializa el SVG del póster como documento independiente, con las fuentes
 * incrustadas (base64) para que se vea igual en cualquier sitio.
 */
export async function serializeSvg(svg: SVGSVGElement, width: number, height: number): Promise<string> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  clone.removeAttribute('style');

  const css = await buildEmbeddedFontCss(usedFontFamilies(svg));
  if (css) {
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = css;
    clone.insertBefore(style, clone.firstChild);
  }
  return '<?xml version="1.0" encoding="UTF-8"?>' + new XMLSerializer().serializeToString(clone);
}

/** Rasteriza el SVG del póster a PNG a la escala indicada. */
export async function renderPng(svg: SVGSVGElement, width: number, height: number, scale: number): Promise<Blob> {
  const source = await serializeSvg(svg, width, height);
  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw Error('Error al renderizar la imagen.');
    });
    // Margen para que el navegador termine de aplicar las fuentes incrustadas (Safari).
    await new Promise((r) => setTimeout(r, 60));
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error('Error al generar el PNG.'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Descarga el póster como SVG vectorial. Devuelve el nombre del archivo. */
export async function downloadSvg(svg: SVGSVGElement, width: number, height: number, title: string): Promise<string> {
  const filename = `${slugify(title)}.svg`;
  const source = await serializeSvg(svg, width, height);
  downloadBlob(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }), filename);
  return filename;
}

/** Descarga el póster como PNG a alta resolución. Devuelve el nombre del archivo. */
export async function downloadPng(svg: SVGSVGElement, width: number, height: number, title: string, scale: number): Promise<string> {
  const blob = await renderPng(svg, width, height, scale);
  const filename = `${slugify(title)}@${scale}x.png`;
  downloadBlob(blob, filename);
  return filename;
}
