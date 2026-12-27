/**
 * Straight quotes to curly ones, like Astro's Markdown (smartypants) does for post bodies.
 * Runs on Markdown source, so it leaves alone what isn't prose: `inline code`, a link's `](address "title")`
 * (one level of brackets inside, as in Wikipedia addresses) and HTML tags or <autolinks>.
 */
const NOT_PROSE = /(`[^`]*`|\]\((?:[^()]|\([^()]*\))*\)|<[^>\s][^>]*>)/;

const PROSE_QUOTE = new RegExp(`${NOT_PROSE.source}|["']`, "g");
/** A quote opens at the start, after a space, a bracket or a dash, and right behind an opening tag. */
const opens = (before: string) => /(^|[\s([{\u2014-]|<[a-z][^<>]*>)$/i.test(before);

export const smartQuotes = (text: string) =>
  text.replace(PROSE_QUOTE, (m, skip: string | undefined, at: number) => {
    if (skip) return m;
    const open = opens(text.slice(0, at));
    return m === '"' ? (open ? "\u201c" : "\u201d") : open ? "\u2018" : "\u2019";
  });

/** Paragraphs of a text field: a blank line starts a new one. */
export const paragraphs = (text: string): string[] =>
  text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
