import { describe, expect, it } from "vitest";
import { formatDate, newestFirst, readingMinutes } from "./posts";

describe("readingMinutes", () => {
  it("is at least one minute", () => expect(readingMinutes("")).toBe(1));
  it("rounds 220 words a minute", () => expect(readingMinutes("word ".repeat(660))).toBe(3));
});

describe("newestFirst", () => {
  it("sorts by date descending without mutating", () => {
    const posts = [{ data: { date: new Date("2026-01-01") } }, { data: { date: new Date("2026-06-01") } }];
    expect(newestFirst(posts).map((p) => p.data.date.getUTCMonth())).toEqual([5, 0]);
    expect(posts[0].data.date.getUTCMonth()).toBe(0);
  });
});

describe("formatDate", () => {
  it("formats in UTC so dates don't shift by timezone", () =>
    expect(formatDate(new Date("2026-12-06"))).toBe("6 Dec 2026"));
});
