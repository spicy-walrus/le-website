/**
 * Straight quotes to curly ones, like Astro's Markdown (smartypants) does for post bodies.
 * Leaves `inline code` alone.
 */
export const smartQuotes = (text: string) =>
  text
    .split(/(`[^`]*`)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/(^|[\s([{\u2014-])"/g, "$1\u201c")
            .replace(/"/g, "\u201d")
            .replace(/(^|[\s([{\u2014-])'/g, "$1\u2018")
            .replace(/'/g, "\u2019"),
    )
    .join("");
