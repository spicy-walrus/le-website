/**
 * Straight quotes to curly ones, like Astro's Markdown (smartypants) does for post bodies.
 * Runs on Markdown source, so it leaves alone what isn't prose: `inline code`, a link's `](address "title")`
 * (one level of brackets inside, as in Wikipedia addresses) and HTML tags or <autolinks>.
 */
const NOT_PROSE = /(`[^`]*`|\]\((?:[^()]|\([^()]*\))*\)|<[^>\s][^>]*>)/;

export const smartQuotes = (text: string) =>
  text
    .split(NOT_PROSE)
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

/** Paragraphs of a text field: a blank line starts a new one. */
export const paragraphs = (text: string): string[] =>
  text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
