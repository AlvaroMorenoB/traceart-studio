/** Vía de OpenStreetMap: coordenadas [lon, lat] y si es una vía principal. */
export interface StreetWay {
  coords: [number, number][];
  major: boolean;
}

/** Calles ya proyectadas al lienzo, como paths SVG. */
export interface StreetPaths {
  minor: string;
  major: string;
  /**
   * Zona (polígono en px del lienzo) donde hay datos de calles completos. Fuera de ella
   * no se descargó nada, así que la capa se difumina antes de llegar al borde.
   * Ausente cuando las calles cubren todo el lienzo (calles abstractas).
   */
  coverage?: [number, number][];
}

/** Margen alrededor de la ruta con el que se piden las calles (igual en vivo y en las precargadas). */
export const STREETS_BBOX_PAD = { ratio: 0.35, min: 0.008 } as const;

/** Atribución obligatoria de los datos de OpenStreetMap (licencia ODbL). */
export const OSM_ATTRIBUTION = '© OpenStreetMap contributors';
export const OSM_COPYRIGHT_URL = 'https://www.openstreetmap.org/copyright';
