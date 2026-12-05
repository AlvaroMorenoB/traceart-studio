import { buildEmbeddedFontCss, EMBEDDABLE_FACES } from '@/shared/fonts/embed';
import { exportScale, PRINT_DPI, type ExportSizeKey } from '@/features/poster/catalog/formats';
import { downloadBlob } from '@/shared/lib/download';
import { setPngDpi } from '@/shared/lib/pngDpi';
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

/** Área máxima de un canvas en Safari de iPhone/iPad (más grande sale en blanco o falla). */
const IOS_MAX_CANVAS_AREA = 16_777_216;

const isIOS = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const TOO_BIG = 'Este tamaño es demasiado grande para este dispositivo. Descárgalo desde un ordenador o elige un tamaño menor.';

/** Rasteriza el SVG del póster a PNG a la escala indicada. */
export async function renderPng(svg: SVGSVGElement, width: number, height: number, scale: number): Promise<Blob> {
  const outW = Math.round(width * scale);
  const outH = Math.round(height * scale);
  if (isIOS() && outW * outH > IOS_MAX_CANVAS_AREA) throw Error(TOO_BIG);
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
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw Error(TOO_BIG);
    ctx.drawImage(img, 0, 0, outW, outH);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error(TOO_BIG))), 'image/png'),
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

/** Descarga el póster como PNG al tamaño indicado. Devuelve el nombre del archivo. */
export async function downloadPng(svg: SVGSVGElement, width: number, height: number, title: string, size: ExportSizeKey): Promise<string> {
  const scale = exportScale(width, height, size);
  let blob = await renderPng(svg, width, height, scale);
  // Las versiones de imprenta declaran 300 ppp para que se impriman a su tamaño real.
  if (size !== 'social') blob = await setPngDpi(blob, PRINT_DPI);
  const filename = `${slugify(title)}-${Math.round(width * scale)}x${Math.round(height * scale)}.png`;
  downloadBlob(blob, filename);
  return filename;
}
