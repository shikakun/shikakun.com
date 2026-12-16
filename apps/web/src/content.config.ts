import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { displayDateSchema, partialDateSchema } from './lib/page-date';

const pages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date().optional(),
    displayDate: displayDateSchema.optional(),
    publishedAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    tags: z
      .array(
        z
          .string()
          .regex(
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            'tag must be a kebab-case slug (lowercase letters, digits, and single hyphens only)',
          ),
      )
      .optional(),
    listed: z.boolean().optional(),
    prose: z.boolean().optional(),
    header: z.boolean().optional(),
  }),
});

const tags = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/tags' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

const profile = defineCollection({
  loader: glob({ pattern: 'profile.md', base: './src/content/profile' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
  }),
});

const history = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/profile/history' }),
  schema: z.discriminatedUnion('category', [
    z.object({
      category: z.literal('career'),
      organization: z.string(),
      formerName: z.string().optional(),
      position: z.string().optional(),
      start: partialDateSchema,
      end: partialDateSchema.optional(),
    }),
    z.object({
      category: z.literal('education'),
      organization: z.string(),
      unit: z.string().optional(),
      start: partialDateSchema,
      end: partialDateSchema,
    }),
  ]),
});

const talks = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/profile/talks' }),
  schema: z.object({
    date: partialDateSchema,
    title: z.string(),
    event: z.string(),
    eventUrl: z.url().optional(),
    url: z.url().optional(),
    page: reference('pages').optional(),
    linked: z.boolean().optional(),
  }),
});

const publications = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/profile/publications' }),
  schema: z.object({
    date: partialDateSchema,
    title: z.string(),
    publisher: z.string(),
    publisherUrl: z.url().optional(),
    url: z.url().optional(),
    page: reference('pages').optional(),
    linked: z.boolean().optional(),
  }),
});

export const collections = { pages, tags, profile, history, talks, publications };
