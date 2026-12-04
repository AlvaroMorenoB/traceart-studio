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
