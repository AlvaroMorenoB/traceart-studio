/** Props comunes de las secciones del panel lateral. */
export interface SectionProps {
  /** Número que se muestra en la cabecera ("1 · Archivo GPX"); lo asigna el Sidebar según el orden. */
  index: string;
  /** Si la sección empieza desplegada. */
  defaultOpen?: boolean;
}
