import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const cursos = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/cursos" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    coverImage: z.string().optional(),
  }),
});

const clases = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/clases" }),
  schema: z.object({
    title: z.string(),
    curso: z.string(),
  }),
});

export const collections = { cursos, clases };
