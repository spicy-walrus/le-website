import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { BLOCKS } from "./blocks";

// The editor (/admin) and the site must agree on blocks, or a saved post would fail the build.
type Field = { name: string; types?: { name: string; fields?: Field[] }[] };
const config = parse(readFileSync("public/admin/config.yml", "utf8"));
const posts = config.collections.find((c: { name: string }) => c.name === "posts");
const fields: Field[] = posts.fields;
const blockTypes = fields.find((f) => f.name === "blocks")!.types!;

describe("CMS config matches the block schema", () => {
  it("offers exactly the block types the site renders", () =>
    expect(blockTypes.map((t) => t.name).sort()).toEqual(Object.keys(BLOCKS).sort()));

  for (const t of blockTypes) {
    it(`${t.name}: the editor's fields are the schema's fields`, () => {
      const shape = BLOCKS[t.name as keyof typeof BLOCKS].shape;
      expect((t.fields ?? []).map((f) => f.name).sort()).toEqual(Object.keys(shape).sort());
    });
  }

  it("saves posts where the site reads them", () => {
    expect(posts.folder).toBe("src/content/blog");
    expect(posts.extension).toBe("md");
  });
});

describe("what the CMS saves", () => {
  it("parses blocks with empty optional fields saved as null", async () => {
    const { block, dropNulls } = await import("./blocks");
    const { z } = await import("astro/zod");
    // Shape of a real save from /admin (19 Dec): empty number and size left as null.
    const saved = [{ type: "layers", start: null, layers: [{ name: "A", date: "d", title: "t", text: "x", size: null }] }, { type: "text", heading: null, md: null, note: null }];
    const parsed = z.array(block).parse(dropNulls(saved)) as Array<Record<string, unknown>>;
    expect(parsed[0]).toMatchObject({ type: "layers", layers: [{ size: "medium" }] });
    expect(parsed[0].start).toBeUndefined();
    expect(parsed[1]).toEqual({ type: "text", md: "" });
  });
});

describe("blocks the site can't render are refused at build time", () => {
  it("needs at least one layer, and alt text for a photo that has an image", async () => {
    const { block } = await import("./blocks");
    expect(block.safeParse({ type: "layers", layers: [] }).success).toBe(false);
    const photo = (p: object) => block.safeParse({ type: "photos", photos: [{ caption: "c", ...p }] }).success;
    expect(photo({ image: "/images/uploads/a.jpg" })).toBe(false);
    expect(photo({ image: "/images/uploads/a.jpg", alt: "  " })).toBe(false);
    expect(photo({ image: "/images/uploads/a.jpg", alt: "A stone pillar" })).toBe(true);
    expect(photo({})).toBe(true); // no image yet: the "photo to come" slot
  });
});

describe("Site settings form matches the site schema", () => {
  it("edits src/data/site.json with exactly the schema's fields, at every level", async () => {
    const { siteSchema } = await import("./site");
    type Nested = { name: string; fields?: Nested[] };
    const fromConfig = (fs: Nested[]): unknown => Object.fromEntries(fs.map((f) => [f.name, f.fields ? fromConfig(f.fields) : true]));
    const fromSchema = (s: { shape?: Record<string, unknown> }): unknown =>
      Object.fromEntries(Object.entries(s.shape ?? {}).map(([k, v]) => {
        const inner = (v as { element?: { shape?: unknown } }).element ?? v; // a list of objects compares by its item's fields
        return [k, (inner as { shape?: unknown }).shape ? fromSchema(inner as { shape: Record<string, unknown> }) : true];
      }));
    const settings = config.collections.find((c: { name: string }) => c.name === "settings").files[0];
    expect(settings.file).toBe("src/data/site.json");
    expect(fromConfig(settings.fields)).toEqual(fromSchema(siteSchema));
  });
});
