import { describe, expect, it } from "vitest";
import { smartQuotes } from "./typography";

describe("smartQuotes", () => {
  it("curls double quotes", () => expect(smartQuotes('he asked "really?"')).toBe("he asked \u201creally?\u201d"));
  it("curls apostrophes and single quotes", () => expect(smartQuotes("don't say 'never'")).toBe("don\u2019t say \u2018never\u2019"));
  it("opens a quote at the start of the text", () => expect(smartQuotes('"Filing a bug"')).toBe("\u201cFiling a bug\u201d"));
  it("leaves inline code alone", () => expect(smartQuotes("use `x = \"y\"` here")).toBe("use `x = \"y\"` here"));
});
