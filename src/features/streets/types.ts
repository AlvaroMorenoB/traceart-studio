/** Vía de OpenStreetMap: coordenadas [lon, lat] y si es una vía principal. */
export interface StreetWay {
  coords: [number, number][];
  major: boolean;
}

/** Calles ya proyectadas al lienzo, como paths SVG. */
export interface StreetPaths {
  minor: string;
  major: string;
}

/** Atribución obligatoria de los datos de OpenStreetMap (licencia ODbL). */
export const OSM_ATTRIBUTION = '© OpenStreetMap contributors';
export const OSM_COPYRIGHT_URL = 'https://www.openstreetmap.org/copyright';
