import { describe, expect, it } from "vitest";
import { filterPosts, textMatches, topicFromSearch, type ListPost } from "./filter";

const post = (url: string, kind: ListPost["kind"], title: string, description = ""): ListPost => ({ url, kind, title, description, date: "" });
const posts = [
  post("/blog/a/", "qa", "Flaky is a diagnosis", "Four questions"),
  post("/blog/b/", "existence", "Eleven thousand years", "Göbekli Tepe trip"),
  post("/blog/c/", "tirade", "Every meeting could have been a checklist"),
];

describe("topicFromSearch", () => {
  it("reads a known topic", () => expect(topicFromSearch("?topic=existence")).toBe("existence"));
  it("falls back to all for unknown or missing topics", () => {
    expect(topicFromSearch("?topic=nope")).toBe("all");
    expect(topicFromSearch("")).toBe("all");
  });
});

describe("textMatches", () => {
  it("needs every word, any order, any case", () => {
    expect(textMatches(posts[1], "tepe ELEVEN")).toBe(true);
    expect(textMatches(posts[1], "tepe flaky")).toBe(false);
  });
});

describe("filterPosts", () => {
  it("returns the topic's posts when there is no query", () =>
    expect(filterPosts(posts, "qa", "  ", null).map((p) => p.url)).toEqual(["/blog/a/"]));
  it("falls back to text matching without an index", () =>
    expect(filterPosts(posts, "all", "meeting", null).map((p) => p.url)).toEqual(["/blog/c/"]));
  it("follows the index ranking and drops hits outside the topic or unknown", () =>
    expect(filterPosts(posts, "all", "x", ["/blog/c/", "/elsewhere/", "/blog/a/"]).map((p) => p.url)).toEqual(["/blog/c/", "/blog/a/"]));
  it("applies the topic to index hits", () =>
    expect(filterPosts(posts, "existence", "x", ["/blog/c/", "/blog/b/"]).map((p) => p.url)).toEqual(["/blog/b/"]));
  it("returns nothing when the index finds nothing", () => expect(filterPosts(posts, "all", "zzz", [])).toEqual([]));
});
