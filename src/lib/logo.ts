import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Busca el logo de la clínica en public/. En cuanto se guarde ahí como logo.svg, logo.png o logo.webp,
 * aparece solo en el header, el hero y el footer. Si no existe, se usa el logo de texto.
 */
export function rutaLogo(): string | undefined {
  const archivo = ['logo.svg', 'logo.png', 'logo.webp'].find((nombre) =>
    existsSync(join(process.cwd(), 'public', nombre)),
  );
  return archivo ? `/${archivo}` : undefined;
}
