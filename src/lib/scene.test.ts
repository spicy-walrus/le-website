import { describe, expect, it } from "vitest";
import { GROUND_H, SKIES, TERRAIN, TILE, heightAt, pickSky, skyCss } from "./scene";

describe("pickSky", () => {
  it.each([
    [4, "night"], [5, "dawn"], [7, "dawn"], [8, "day"], [16, "day"], [17, "dusk"], [19, "dusk"], [20, "night"], [0, "night"],
  ])("hour %i is %s", (hour, sky) => expect(pickSky(hour, null)).toBe(sky));

  it("?sky= overrides the hour, but only with a known sky", () => {
    expect(pickSky(12, "night")).toBe("night");
    expect(pickSky(12, "purple")).toBe("day");
  });

  it("is self-contained, so the page can inline it", () => {
    const inlined = new Function(`return (${pickSky.toString()})`)() as typeof pickSky;
    expect(inlined(21, null)).toBe("night");
  });
});

describe("terrain", () => {
  it("stays inside the ground layer, in whole 8px steps", () => {
    for (const h of TERRAIN) {
      expect(h % 8).toBe(0);
      expect(h).toBeGreaterThanOrEqual(40);
      expect(h).toBeLessThan(GROUND_H);
    }
  });

  it("has real hills", () => expect(Math.max(...TERRAIN) - Math.min(...TERRAIN)).toBeGreaterThanOrEqual(40));

  it("wraps every tile, including negative positions", () => {
    expect(heightAt(5)).toBe(heightAt(5 + TILE));
    expect(heightAt(-1)).toBe(TERRAIN.at(-1));
  });
});

it("emits a rule for every sky with every layer image", () => {
  const css = skyCss();
  for (const s of SKIES) expect(css).toContain(`[data-sky="${s}"]`);
  expect(css.match(/--ground:url\(/g)).toHaveLength(SKIES.length);
});
