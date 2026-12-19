import { z } from "astro/zod";
import raw from "../data/site.json";
import { dropNulls, slugify } from "./blocks";

// Site-wide text, edited as "Site settings" in /admin (public/admin/config.yml mirrors this).
const topic = z.object({ title: z.string(), intro: z.string() });
export const siteSchema = z.object({
  name: z.string(),
  description: z.string(),
  github: z.string(),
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

export const site = siteSchema.parse(dropNulls(raw));
/** The name in the QA pages' shell style: "The Jacob Reynolds" → "the-jacob-reynolds". */
export const handle = slugify(site.name);
