import { describe, expect, it } from "vitest";
import { smartQuotes } from "./typography";
import { paragraphs } from "./typography";

describe("smartQuotes", () => {
  it("curls double quotes", () => expect(smartQuotes('he asked "really?"')).toBe("he asked \u201creally?\u201d"));
  it("curls apostrophes and single quotes", () => expect(smartQuotes("don't say 'never'")).toBe("don\u2019t say \u2018never\u2019"));
  it("opens a quote at the start of the text", () => expect(smartQuotes('"Filing a bug"')).toBe("\u201cFiling a bug\u201d"));
  it("leaves inline code alone", () => expect(smartQuotes("use `x = \"y\"` here")).toBe("use `x = \"y\"` here"));
  it("leaves link addresses and titles alone, but curls the link text", () => {
    expect(smartQuotes(`see ["the docs"](https://example.com/a "Docs page")`)).toBe(`see [\u201cthe docs\u201d](https://example.com/a "Docs page")`);
    expect(smartQuotes("[O'Brien](https://en.wikipedia.org/wiki/Flann_O'Brien_(writer))")).toBe("[O\u2019Brien](https://en.wikipedia.org/wiki/Flann_O'Brien_(writer))");
  });
  it("leaves HTML tags and autolinks alone", () => {
    expect(smartQuotes(`<a href="https://x.com">it's</a>`)).toBe(`<a href="https://x.com">it\u2019s</a>`);
    expect(smartQuotes("<https://x.com/it's>")).toBe("<https://x.com/it's>");
  });
  it("closes a quote right behind code, a link or a closing tag", () => {
    expect(smartQuotes('He said "use `x`"')).toBe("He said \u201cuse `x`\u201d");
    expect(smartQuotes('"see [it](/a)", then')).toBe("\u201csee [it](/a)\u201d, then");
    expect(smartQuotes("the `id`'s place")).toBe("the `id`\u2019s place");
    expect(smartQuotes('<em>"Hi"</em> and "<b>no</b>"')).toBe("<em>\u201cHi\u201d</em> and \u201c<b>no</b>\u201d");
  });
});

describe("paragraphs", () => {
  it("splits on blank lines, trims, and drops empties", () => {
    expect(paragraphs("One.\n\nTwo.\n  \n\nThree.")).toEqual(["One.", "Two.", "Three."]);
    expect(paragraphs("Single line\nstays together")).toEqual(["Single line\nstays together"]);
    expect(paragraphs("")).toEqual([]);
  });
});
