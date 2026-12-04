import { BRAND_ACCENT, type VectorLogo } from './logo';

interface Props {
  logo: VectorLogo;
  /** Alto en px; el ancho se calcula por proporción. */
  height: number;
  /** Color de las partes "tinta" (negro sobre claro, blanco sobre oscuro). */
  ink?: string;
  className?: string;
  title?: string;
}

/** Logo de Karta como SVG inline (para la interfaz). */
export function BrandLogo({ logo, height, ink = 'currentColor', className, title = 'Karta' }: Props) {
  return (
    <svg
      viewBox={`0 0 ${logo.width} ${logo.height}`}
      height={height}
      width={(height * logo.width) / logo.height}
      className={className}
      role="img"
      aria-label={title}
    >
      <path d={logo.ink} fill={ink} fillRule="evenodd" />
      {logo.accent && <path d={logo.accent} fill={BRAND_ACCENT} fillRule="evenodd" />}
    </svg>
  );
}
