import type { CollectionEntry } from "astro:content";

export type Kind = CollectionEntry<"blog">["data"]["kind"];

export const KINDS: Record<Kind, { label: string; dot: string }> = {
  qa: { label: "QA", dot: "var(--qa)" },
  existence: { label: "Existence", dot: "var(--ex)" },
  tirade: { label: "Titillating tirades", dot: "var(--tt)" },
};

export const newestFirst = <T extends { data: { date: Date } }>(posts: T[]) =>
  [...posts].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Minutes to read at 220 words a minute, at least 1. */
export const readingMinutes = (text: string) =>
  Math.max(1, Math.round(text.trim().split(/\s+/).filter(Boolean).length / 220));
