// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/svelte";
import PostFinder from "./PostFinder.svelte";
import type { ListPost } from "../lib/filter";

const posts: ListPost[] = [
  { url: "/blog/a/", kind: "qa", title: "Flaky is a diagnosis", description: "", date: "3 Nov 2026" },
  { url: "/blog/b/", kind: "existence", title: "Eleven thousand years", description: "Göbekli Tepe", date: "14 Dec 2026" },
];
const titles = () => screen.queryAllByRole("link").map((a) => a.querySelector(".post-title")?.textContent);

describe("PostFinder", () => {
  it("shows every post, then narrows to a topic chip", async () => {
    render(PostFinder, { posts });
    expect(titles()).toEqual(["Flaky is a diagnosis", "Eleven thousand years"]);
    await fireEvent.click(screen.getByRole("button", { name: "Existence" }));
    expect(screen.getByRole("button", { name: "Existence" }).getAttribute("aria-pressed")).toBe("true");
    expect(titles()).toEqual(["Eleven thousand years"]);
    expect(location.search).toBe("?topic=existence");
  });

  it("falls back to text search when there is no index, and says when nothing matches", async () => {
    history.replaceState(null, "", "/");
    render(PostFinder, { posts });
    const box = screen.getByRole("searchbox", { name: "Search posts" });
    await fireEvent.input(box, { target: { value: "tepe" } });
    await new Promise((r) => setTimeout(r, 250));
    expect(titles()).toEqual(["Eleven thousand years"]);
    await fireEvent.input(box, { target: { value: "nothing-here" } });
    await new Promise((r) => setTimeout(r, 250));
    expect(screen.getByRole("status").textContent).toContain("No posts match");
  });
});
