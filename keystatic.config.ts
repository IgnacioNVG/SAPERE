import { config, fields, collection } from '@keystatic/core';

export default config({
  storage: {
    kind: 'local',
  },
  collections: {
    cursos: collection({
      label: 'Cursos',
      slugField: 'title',
      path: 'src/content/cursos/*/',
      format: { data: 'json' },
      schema: {
        title: fields.slug({ name: { label: 'Título' } }),
        description: fields.text({ label: 'Descripción', multiline: true }),
        coverImage: fields.image({
          label: 'Imagen de Portada',
          directory: 'public/images/cursos',
          publicPath: '/images/cursos/',
        }),
      },
    }),
    clases: collection({
      label: 'Clases',
      slugField: 'title',
      path: 'src/content/clases/*/',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Título' } }),
        curso: fields.relationship({
          label: 'Curso',
          collection: 'cursos',
        }),
        content: fields.mdx({ label: 'Contenido (MDX)' }),
      },
    }),
  },
});
