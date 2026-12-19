import type { Kind } from "./posts";

export type Topic = Kind | "all";
export interface ListPost { url: string; title: string; description: string; kind: Kind; date: string }

export const TOPICS: Topic[] = ["all", "qa", "existence", "tirade"];

/** `?topic=qa` → "qa"; anything unknown → "all". */
export const topicFromSearch = (search: string): Topic => {
  const t = new URLSearchParams(search).get("topic");
  return TOPICS.includes(t as Topic) ? (t as Topic) : "all";
};

/** Case-insensitive match on title and description, every word must appear. Used when no search index is loaded. */
export const textMatches = (post: ListPost, query: string) => {
  const hay = `${post.title} ${post.description}`.toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
};

/**
 * Posts to show for a topic and a search.
 * `hits` is the set of URLs a search index returned (null = no index, fall back to text matching).
 * With hits, results follow the index's ranking.
 */
export function filterPosts(posts: ListPost[], topic: Topic, query: string, hits: string[] | null): ListPost[] {
  const inTopic = topic === "all" ? posts : posts.filter((p) => p.kind === topic);
  if (!query.trim()) return inTopic;
  if (hits === null) return inTopic.filter((p) => textMatches(p, query));
  const byUrl = new Map(inTopic.map((p) => [p.url, p]));
  return hits.map((u) => byUrl.get(u)).filter((p): p is ListPost => Boolean(p));
}
