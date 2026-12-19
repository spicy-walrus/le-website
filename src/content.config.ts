import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const repo = z.object({
  name: z.string(),
  url: z.string().url(),
  summary: z.string(),
  badges: z.array(z.object({ label: z.string(), tone: z.enum(["green", "orange", "blue", "grey"]) })).default([]),
  stats: z.string().optional(),
});

const trip = z.object({
  from: z.string(),
  to: z.string(),
  passenger: z.string(),
  when: z.string(),
  stops: z.array(z.string()),
  stats: z.array(z.object({ label: z.string(), value: z.string() })),
  site: z.object({ name: z.string(), lines: z.array(z.string()) }),
  days: z.array(z.object({ tab: z.string(), place: z.string(), title: z.string(), text: z.string(), tip: z.string() })),
  packing: z.array(z.string()),
  next: z.array(z.object({ name: z.string(), where: z.string(), note: z.string() })),
});

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    kind: z.enum(["qa", "existence", "tirade"]),
    repo: repo.optional(),
    commits: z.array(z.object({ sha: z.string(), message: z.string() })).optional(),
    trip: trip.optional(),
  }),
});

export const collections = { blog };
