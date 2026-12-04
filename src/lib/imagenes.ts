// Las fotos de Unsplash se piden al tamaño justo con parámetros en la URL.
// Cuando la clínica tenga fotos propias, se ponen en public/fotos/ y se usan tal cual.

export function foto(src: string, ancho: number) {
  if (!src.includes('images.unsplash.com')) return src;
  const url = new URL(src);
  url.searchParams.set('auto', 'format');
  url.searchParams.set('fit', 'crop');
  url.searchParams.set('w', String(ancho));
  url.searchParams.set('q', '70');
  return url.toString();
}

/** Varios tamaños de la misma foto, para que el navegador descargue el más chico que se vea bien en esa pantalla */
export function srcset(src: string, anchos: number[]) {
  if (!src.includes('images.unsplash.com')) return undefined;
  return anchos.map((ancho) => `${foto(src, ancho)} ${ancho}w`).join(', ');
}
