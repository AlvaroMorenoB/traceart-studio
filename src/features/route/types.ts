export interface LatLon {
  lat: number;
  lon: number;
}

/** Punto de track GPS normalizado. */
export interface TrackPoint extends LatLon {
  /** Altitud en metros, si el GPX la trae. */
  ele: number | null;
  /** Timestamp en ms, si el GPX lo trae. */
  t: number | null;
}

/** Ruta cargada en el editor. */
export interface Route {
  points: TrackPoint[];
  /** Nombre que se muestra al usuario (archivo o ruta predeterminada). */
  fileName: string;
  /**
   * Solo rutas predeterminadas: archivo estático con las calles ya descargadas,
   * para mostrar el mapa al instante sin consultar OpenStreetMap.
   */
  presetStreetsUrl?: string;
}

/** Métricas derivadas de una ruta. */
export interface RouteAnalysis {
  /** Distancia acumulada (m) por punto. */
  cum: number[];
  /** Velocidad suavizada (m/s) por segmento, o null sin tiempos. */
  spd: number[] | null;
  /** Altitud suavizada (m) por punto, o null sin altitudes. */
  ele: number[] | null;
  /** Desnivel positivo acumulado (m). */
  up: number;
  /** Duración total (s). */
  time: number | null;
  km: number;
  /** Ritmo medio (min/km). */
  pace: number | null;
}
