/**
 * Archivos de fuente que se incrustan en las exportaciones (PNG/SVG) para que el póster
 * se vea igual fuera del navegador. Solo latín y latín extendido (cubren español,
 * acentos y la mayoría de idiomas europeos) para no inflar el archivo.
 */
import cormorantLatin600 from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2?url';
import cormorantLatinExt600 from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-ext-600-normal.woff2?url';
import cormorantLatin600i from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2?url';
import cormorantLatinExt600i from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-ext-600-italic.woff2?url';
import interLatin300 from '@fontsource/inter/files/inter-latin-300-normal.woff2?url';
import interLatinExt300 from '@fontsource/inter/files/inter-latin-ext-300-normal.woff2?url';
import interLatin400 from '@fontsource/inter/files/inter-latin-400-normal.woff2?url';
import interLatinExt400 from '@fontsource/inter/files/inter-latin-ext-400-normal.woff2?url';
import interLatin800 from '@fontsource/inter/files/inter-latin-800-normal.woff2?url';
import interLatinExt800 from '@fontsource/inter/files/inter-latin-ext-800-normal.woff2?url';
import bebasLatin400 from '@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff2?url';
import bebasLatinExt400 from '@fontsource/bebas-neue/files/bebas-neue-latin-ext-400-normal.woff2?url';
import playfairLatin400 from '@fontsource/playfair-display/files/playfair-display-latin-400-normal.woff2?url';
import playfairLatinExt400 from '@fontsource/playfair-display/files/playfair-display-latin-ext-400-normal.woff2?url';
import playfairLatin400i from '@fontsource/playfair-display/files/playfair-display-latin-400-italic.woff2?url';
import playfairLatinExt400i from '@fontsource/playfair-display/files/playfair-display-latin-ext-400-italic.woff2?url';
import playfairLatin700 from '@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2?url';
import playfairLatinExt700 from '@fontsource/playfair-display/files/playfair-display-latin-ext-700-normal.woff2?url';
import spaceLatin400 from '@fontsource/space-grotesk/files/space-grotesk-latin-400-normal.woff2?url';
import spaceLatinExt400 from '@fontsource/space-grotesk/files/space-grotesk-latin-ext-400-normal.woff2?url';
import spaceLatin700 from '@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2?url';
import spaceLatinExt700 from '@fontsource/space-grotesk/files/space-grotesk-latin-ext-700-normal.woff2?url';
import oswaldLatin700 from '@fontsource/oswald/files/oswald-latin-700-normal.woff2?url';
import oswaldLatinExt700 from '@fontsource/oswald/files/oswald-latin-ext-700-normal.woff2?url';

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

export interface EmbeddableFace {
  family: string;
  weight: number;
  style: 'normal' | 'italic';
  url: string;
  unicodeRange: string;
}

const face = (family: string, weight: number, style: 'normal' | 'italic', latin: string, latinExt: string): EmbeddableFace[] => [
  { family, weight, style, url: latin, unicodeRange: LATIN },
  { family, weight, style, url: latinExt, unicodeRange: LATIN_EXT },
];

/** Caras de fuente que usa el póster, por familia CSS. */
export const EMBEDDABLE_FACES: Record<string, EmbeddableFace[]> = {
  'Cormorant Garamond': [
    ...face('Cormorant Garamond', 600, 'normal', cormorantLatin600, cormorantLatinExt600),
    ...face('Cormorant Garamond', 600, 'italic', cormorantLatin600i, cormorantLatinExt600i),
  ],
  Inter: [...face('Inter', 300, 'normal', interLatin300, interLatinExt300), ...face('Inter', 400, 'normal', interLatin400, interLatinExt400), ...face('Inter', 800, 'normal', interLatin800, interLatinExt800)],
  Oswald: face('Oswald', 700, 'normal', oswaldLatin700, oswaldLatinExt700),
  'Bebas Neue': face('Bebas Neue', 400, 'normal', bebasLatin400, bebasLatinExt400),
  'Playfair Display': [
    ...face('Playfair Display', 400, 'normal', playfairLatin400, playfairLatinExt400),
    ...face('Playfair Display', 400, 'italic', playfairLatin400i, playfairLatinExt400i),
    ...face('Playfair Display', 700, 'normal', playfairLatin700, playfairLatinExt700),
  ],
  'Space Grotesk': [
    ...face('Space Grotesk', 400, 'normal', spaceLatin400, spaceLatinExt400),
    ...face('Space Grotesk', 700, 'normal', spaceLatin700, spaceLatinExt700),
  ],
};

const dataUrlCache = new Map<string, Promise<string>>();

function toDataUrl(url: string): Promise<string> {
  let p = dataUrlCache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => {
        if (!r.ok) throw Error(`No se pudo cargar la fuente ${url}`);
        return r.blob();
      })
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(new Blob([blob], { type: 'font/woff2' }));
          }),
      );
    p.catch(() => dataUrlCache.delete(url));
    dataUrlCache.set(url, p);
  }
  return p;
}

/** Genera el CSS @font-face (con las fuentes en base64) para las familias indicadas. */
export async function buildEmbeddedFontCss(families: string[]): Promise<string> {
  const faces = families.flatMap((f) => EMBEDDABLE_FACES[f] ?? []);
  const rules = await Promise.all(
    faces.map(
      async (f) =>
        `@font-face{font-family:'${f.family}';font-style:${f.style};font-weight:${f.weight};` +
        `src:url(${await toDataUrl(f.url)}) format('woff2');unicode-range:${f.unicodeRange};}`,
    ),
  );
  return rules.join('');
}
