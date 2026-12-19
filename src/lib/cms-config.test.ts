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
