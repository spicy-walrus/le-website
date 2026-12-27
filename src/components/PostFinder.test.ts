// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/svelte";
import PostFinder from "./PostFinder.svelte";
import type { ListPost } from "../lib/filter";

const posts: ListPost[] = [
  { url: "/blog/a/", kind: "qa", title: "Flaky is a diagnosis", description: "", date: "3 Nov 2026" },
  { url: "/blog/b/", kind: "existence", title: "Eleven thousand years", description: "Göbekli Tepe", date: "14 Dec 2026" },
];
const titles = () => screen.queryAllByRole("link").map((a) => a.querySelector(".post-title")?.textContent);

describe("PostFinder", () => {
  beforeEach(() => history.replaceState(null, "", "/"));

  it("opens with the topic of the address, and All takes it out of there", async () => {
    history.replaceState(null, "", "/?topic=qa&x=1");
    render(PostFinder, { posts });
    await vi.waitFor(() => expect(titles()).toEqual(["Flaky is a diagnosis"]));
    await fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(titles()).toHaveLength(2);
    expect(location.search).toBe("?x=1");
  });

  it("says that a topic has nothing yet, without a query that nobody typed", async () => {
    render(PostFinder, { posts });
    await fireEvent.click(screen.getByRole("button", { name: "Titillating tirades" }));
    expect(screen.getByRole("status").textContent).toBe("Nothing here yet.");
  });

  it("shows all again once the search is emptied", async () => {
    render(PostFinder, { posts });
    const box = screen.getByRole("searchbox", { name: "Search posts" });
    await fireEvent.input(box, { target: { value: "tepe" } });
    await vi.waitFor(() => expect(titles()).toEqual(["Eleven thousand years"]));
    await fireEvent.input(box, { target: { value: "  " } });
    expect(titles()).toHaveLength(2);
  });

  it("shows every post, then narrows to a topic chip", async () => {
    render(PostFinder, { posts });
    expect(titles()).toEqual(["Flaky is a diagnosis", "Eleven thousand years"]);
    await fireEvent.click(screen.getByRole("button", { name: "Existence" }));
    expect(screen.getByRole("button", { name: "Existence" }).getAttribute("aria-pressed")).toBe("true");
    expect(titles()).toEqual(["Eleven thousand years"]);
    expect(location.search).toBe("?topic=existence");
  });

  it("falls back to text search when there is no index, and says when nothing matches", async () => {
    render(PostFinder, { posts });
    const box = screen.getByRole("searchbox", { name: "Search posts" });
    await fireEvent.input(box, { target: { value: "tepe" } });
    await vi.waitFor(() => expect(titles()).toEqual(["Eleven thousand years"]));
    await fireEvent.input(box, { target: { value: "nothing-here" } });
    await vi.waitFor(() => expect(screen.getByRole("status").textContent).toBe("No posts match “nothing-here”."));
  });
});
