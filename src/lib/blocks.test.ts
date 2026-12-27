import { describe, expect, it } from "vitest";
import { dropNulls, slugify } from "./blocks";

describe("slugify", () => {
  it.each([["Where it sits", "where-it-sits"], ["  Don't panic! ", "dont-panic"], ["Café über_alles", "cafe-uber-alles"], ["東京 2026", "東京-2026"], ["🎉", "section"]])("%s", (heading, id) => expect(slugify(heading)).toBe(id));
});

describe("dropNulls", () => {
  it("takes out what the editor leaves empty, however deep, and nothing else", () =>
    expect(dropNulls({ a: null, b: 0, c: "", d: [{ e: null, f: false }], g: { h: null } })).toEqual({ b: 0, c: "", d: [{ f: false }], g: {} }));
  it("passes plain values through", () => {
    expect(dropNulls("x")).toBe("x");
    expect(dropNulls(null)).toBeUndefined();
  });
});
