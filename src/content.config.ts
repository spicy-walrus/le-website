import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { block, dropNulls } from "./lib/blocks";

const repo = z.object({
  name: z.string(),
  url: z.url({ protocol: /^https$/ }), // it becomes a link: no javascript:
  summary: z.string(),
  badges: z.array(z.object({ label: z.string(), tone: z.enum(["green", "orange", "blue", "grey"]) })).default([]),
  stats: z.string().optional(),
  // Show CI, the latest release, recent commits and open pull requests from GitHub, read in the browser;
  // the badges, stats and commits written in the post stay as the fallback.
  live: z.boolean().default(false),
});

const trip = z.object({
  from: z.string(),
  to: z.string(),
  passenger: z.string(),
  when: z.string(),
  stops: z.array(z.string()),
  stats: z.array(z.object({ label: z.string(), value: z.string() })),
  site: z.object({ name: z.string(), lines: z.array(z.string()) }),
  days: z.array(z.object({ tab: z.string(), place: z.string(), title: z.string(), text: z.string(), tip: z.string() })).min(1),
  packing: z.array(z.string()),
  next: z.array(z.object({ name: z.string(), where: z.string(), note: z.string() })),
});

const blog = defineCollection({
  // Test builds (--mode fixtures, see build:test) use fixed sample posts so tests never depend on real content.
  loader: glob({ pattern: "**/*.md", base: import.meta.env.MODE === "fixtures" ? "./e2e/fixtures/blog" : "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    kind: z.enum(["qa", "existence", "tirade"]),
    // Optional sections may come back from the CMS as null when left empty.
    repo: z.preprocess(dropNulls, repo.optional()),
    commits: z.preprocess(dropNulls, z.array(z.object({ sha: z.string(), message: z.string() })).optional()),
    trip: z.preprocess(dropNulls, trip.optional()),
    blocks: z.preprocess(dropNulls, z.array(block).default([])),
  }),
});

export const collections = { blog };
