import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const foto = z.object({ src: z.string(), alt: z.string() });

// Cada archivo de src/content/sedes/ es una sede (una landing).
// "ubicaciones" son los domicilios donde se atiende: la unidad de hemodiálisis y los consultorios.
const sedes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sedes' }),
  schema: z.object({
    zona: z.string(),
    alcaldia: z.string(),
    intro: z.string(),
    horarioDestacado: z.string(),
    destacados: z.array(z.string()),
    /** Indicadores debajo de las fotos (icono de lucide.dev + texto) */
    comodidades: z.array(z.object({ icono: z.string(), texto: z.string() })),
    ubicaciones: z.array(
      z.object({
        nombre: z.string(),
        servicio: z.string(),
        lugar: z.string(),
        direccion: z.object({
          calle: z.string(),
          colonia: z.string(),
          alcaldia: z.string(),
          cp: z.string(),
          ciudad: z.string(),
        }),
        /** Texto que se busca en Google Maps */
        mapa: z.string(),
        horario: z.array(z.object({ dias: z.string(), horas: z.string() })),
        notas: z.array(z.string()).default([]),
      }),
    ),
    fotoPortada: foto,
    fotos: z.array(foto),
    modalidades: z.object({
      fondo: foto,
      lista: z.array(z.object({ nombre: z.string(), descripcion: z.string() })),
      precioDesde: z.number(),
      asteriscos: z.array(z.string()),
      nota: z.string(),
    }),
    /** Servicios de Doctoralia, sin precios, agrupados */
    servicios: z.array(z.object({ grupo: z.string(), items: z.array(z.string()) })),
    equipo: z.array(
      z.object({
        puesto: z.string(),
        descripcion: z.string(),
        /** Nombre de un icono de lucide.dev en PascalCase, por ejemplo "Stethoscope" */
        icono: z.string(),
      }),
    ),
    resenas: z.object({
      calificacion: z.number(),
      items: z.array(
        z.object({
          nombre: z.string(),
          fecha: z.string(),
          texto: z.string(),
          estrellas: z.number().int().min(1).max(5),
        }),
      ),
    }),
    faqs: z.array(z.object({ pregunta: z.string(), respuesta: z.string() })),
  }),
});

export const collections = { sedes };
