import { getEntry, type CollectionEntry } from 'astro:content';

export type Sede = CollectionEntry<'sedes'>['data'];

/** Lee los datos de una sede de src/content/sedes/ */
export async function obtenerSede(id = 'coyoacan'): Promise<Sede> {
  const entrada = await getEntry('sedes', id);
  if (!entrada) throw new Error(`No existe la sede "${id}" en src/content/sedes/`);
  return entrada.data;
}
