import { downloadBlob } from '@/shared/lib/download';
import { slugify } from '@/shared/lib/format';

/** Serializa el SVG del póster como documento SVG independiente. */
export function serializeSvg(svg: SVGSVGElement, width: number, height: number): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  return '<?xml version="1.0" encoding="UTF-8"?>' + new XMLSerializer().serializeToString(clone);
}

/** Rasteriza el SVG del póster a PNG a la escala indicada. */
export function renderPng(svg: SVGSVGElement, width: number, height: number, scale: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error('Error al generar el PNG.'))), 'image/png');
    };
    img.onerror = () => reject(Error('Error al renderizar la imagen.'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(serializeSvg(svg, width, height));
  });
}

/** Descarga el póster como SVG vectorial. Devuelve el nombre del archivo. */
export function downloadSvg(svg: SVGSVGElement, width: number, height: number, title: string): string {
  const filename = `${slugify(title)}.svg`;
  downloadBlob(new Blob([serializeSvg(svg, width, height)], { type: 'image/svg+xml;charset=utf-8' }), filename);
  return filename;
}

/** Descarga el póster como PNG a alta resolución. Devuelve el nombre del archivo. */
export async function downloadPng(svg: SVGSVGElement, width: number, height: number, title: string, scale: number): Promise<string> {
  const blob = await renderPng(svg, width, height, scale);
  const filename = `${slugify(title)}@${scale}x.png`;
  downloadBlob(blob, filename);
  return filename;
}
