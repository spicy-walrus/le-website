import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { BLOCKS } from "./blocks";

// The editor (/admin) and the site must agree on blocks, or a saved post would fail the build.
type Field = { name: string; types?: { name: string; fields?: Field[] }[] };
const config = parse(readFileSync("public/admin/config.yml", "utf8"));
const fields: Field[] = config.collections[0].fields;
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
    expect(config.collections[0].folder).toBe("src/content/blog");
    expect(config.collections[0].extension).toBe("md");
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
