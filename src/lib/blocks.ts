import { z } from "astro/zod";

// Post blocks: the building pieces a post can be made of. Each one is a form in /admin
// (public/admin/config.yml mirrors these; a test keeps the two in step).
export const BLOCKS = {
  text: z.object({ heading: z.string().optional(), md: z.string().default(""), note: z.string().optional() }),
  quote: z.object({ text: z.string() }),
  table: z.object({ columns: z.array(z.string()), rows: z.array(z.object({ cells: z.array(z.string()) })) }),
  flow: z.object({ steps: z.array(z.string()), highlight: z.string().optional() }),
  codetabs: z.object({ tabs: z.array(z.object({ label: z.string(), lang: z.string(), code: z.string() })) }),
  testbar: z.object({ passed: z.number(), failed: z.number(), flaky: z.number(), note: z.string().optional() }),
  layers: z.object({
    start: z.number().optional(),
    layers: z.array(z.object({ name: z.string(), date: z.string(), title: z.string(), text: z.string(), size: z.enum(["small", "medium", "large"]).default("medium") })).min(1),
  }),
  photos: z.object({
    photos: z.array(
      z.object({ image: z.string().optional(), alt: z.string().optional(), caption: z.string() })
        .refine((p) => !p.image || p.alt?.trim(), { message: "a photo with an image needs alt text", path: ["alt"] }),
    ),
  }),
  argument: z.object({ premises: z.array(z.string()), conclusion: z.string() }),
  dialogue: z.object({ lines: z.array(z.object({ speaker: z.string(), line: z.string() })) }),
  vote: z.object({ options: z.array(z.string()) }),
} as const;

export type BlockType = keyof typeof BLOCKS;

/** The CMS saves empty optional fields as null; treat null as "not set" so the schema's defaults apply. */
export const dropNulls = (v: unknown): unknown =>
  v === null ? undefined
  : Array.isArray(v) ? v.map(dropNulls)
  : typeof v === "object" && v ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null).map(([k, x]) => [k, dropNulls(x)]))
  : v;

export const block = z.discriminatedUnion("type", [
  BLOCKS.text.extend({ type: z.literal("text") }),
  BLOCKS.quote.extend({ type: z.literal("quote") }),
  BLOCKS.table.extend({ type: z.literal("table") }),
  BLOCKS.flow.extend({ type: z.literal("flow") }),
  BLOCKS.codetabs.extend({ type: z.literal("codetabs") }),
  BLOCKS.testbar.extend({ type: z.literal("testbar") }),
  BLOCKS.layers.extend({ type: z.literal("layers") }),
  BLOCKS.photos.extend({ type: z.literal("photos") }),
  BLOCKS.argument.extend({ type: z.literal("argument") }),
  BLOCKS.dialogue.extend({ type: z.literal("dialogue") }),
  BLOCKS.vote.extend({ type: z.literal("vote") }),
]);
export type Block = z.infer<typeof block>;

/** "Where it sits" → "where-it-sits", for heading ids and the contents list. */
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/[\s_]+/g, "-") || "section";
