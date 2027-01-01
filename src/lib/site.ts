import { z } from "astro/zod";
import real from "../data/site.json";
import fixture from "../../e2e/fixtures/site.json";
import { dropNulls, slugify } from "./blocks";

// Site-wide text, edited as "Site settings" in /admin (public/admin/config.yml mirrors this).
const topic = z.object({ title: z.string(), intro: z.string() });
export const siteSchema = z.object({
  name: z.string(),
  description: z.string(),
  github: z.string(),
  linkedin: z.url({ protocol: /^https$/ }).optional(),
  home: z.object({ headline: z.string(), intro: z.string(), about: z.string(), now: z.string() }),
  topics: z.object({ qa: topic, existence: topic, tirade: topic }),
  about: z.object({
    kicker: z.string(),
    headline: z.string(),
    intro: z.string(),
    bio: z.string(),
    photo: z.string().optional(),
    stages: z.array(z.object({ name: z.string(), line: z.string(), current: z.boolean().default(false) })),
  }),
});

// Test builds (--mode fixtures) use fixed sample text so screenshots don't change when the real text does.
export const site = siteSchema.parse(dropNulls(import.meta.env.MODE === "fixtures" ? fixture : real));
/** For the footers. Fixed in test builds, or the screenshots break at New Year. */
export const year = import.meta.env.MODE === "fixtures" ? 2026 : new Date().getUTCFullYear();
/** The name in the QA pages' shell style: "The Jacob Reynolds" → "the-jacob-reynolds". */
export const handle = slugify(site.name);
