/**
 * Añade (o sustituye) el bloque pHYs de un PNG para declarar su resolución en ppp.
 * Sin él, imprentas y programas de maquetación asumen 72 ppp y lo imprimen enorme.
 */
export async function setPngDpi(png: Blob, dpi: number): Promise<Blob> {
  const bytes = new Uint8Array(await png.arrayBuffer());
  const view = new DataView(bytes.buffer);
  // Firma (8) + IHDR (4 longitud + 4 tipo + 13 datos + 4 CRC) = 33 bytes.
  const IHDR_END = 33;
  if (bytes.length < IHDR_END || view.getUint32(12) !== 0x49484452) return png; // no es un PNG válido

  const ppm = Math.round(dpi / 0.0254);
  const chunk = new Uint8Array(21);
  const cv = new DataView(chunk.buffer);
  cv.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  cv.setUint32(8, ppm);
  cv.setUint32(12, ppm);
  chunk[16] = 1; // unidad: metro
  cv.setUint32(17, crc32(chunk.subarray(4, 17)));

  // Quita un pHYs existente para no duplicarlo.
  const parts: Uint8Array[] = [bytes.subarray(0, IHDR_END), chunk];
  let i = IHDR_END;
  while (i + 8 <= bytes.length) {
    const len = view.getUint32(i);
    const type = view.getUint32(i + 4);
    const end = i + 12 + len;
    if (type !== 0x70485973) parts.push(bytes.subarray(i, end));
    i = end;
  }
  return new Blob(parts as BlobPart[], { type: 'image/png' });
}

let table: Uint32Array | null = null;
function crc32(data: Uint8Array): number {
  if (!table) {
    table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (const b of data) c = table[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
