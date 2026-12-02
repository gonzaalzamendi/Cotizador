import { cn } from '@/lib/utils';

export const BRAND_LOGO_URL = '/logo.svg';

/**
 * Logo de marca. El ancho se controla con className; la imagen se ajusta
 * sin recortarse (object-fit: contain, equivalente a fittingType="fit").
 */
export default function BrandLogo({ className, fittingType = 'fit', alt = 'Organización Alzamendi · Asesores en Seguros' }) {
  return (
    <img
      src={BRAND_LOGO_URL}
      alt={alt}
      data-fitting-type={fittingType}
      width={640}
      height={220}
      decoding="async"
      className={cn('block h-auto rounded-2xl object-contain', className)}
    />
  );
}
