// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/svelte";
import Vote from "./Vote.svelte";

const options = ["At I", "At II", "Nowhere"];
const pressed = () => screen.getAllByRole("button").map((b) => b.getAttribute("aria-pressed"));

describe("Vote", () => {
  beforeEach(() => localStorage.clear());

  it("saves the pick in this browser and toggles it off again", async () => {
    render(Vote, { id: "post-a", options });
    await fireEvent.click(screen.getByRole("button", { name: /Nowhere/ }));
    expect(pressed()).toEqual(["false", "false", "true"]);
    expect(localStorage.getItem("vote:post-a")).toBe("2");
    await fireEvent.click(screen.getByRole("button", { name: /Nowhere/ }));
    expect(pressed()).toEqual(["false", "false", "false"]);
    expect(localStorage.getItem("vote:post-a")).toBeNull();
  });

  it("restores a saved pick and ignores out-of-range values", async () => {
    localStorage.setItem("vote:post-b", "1");
    render(Vote, { id: "post-b", options });
    await Promise.resolve();
    expect(pressed()).toEqual(["false", "true", "false"]);

    localStorage.setItem("vote:post-c", "9");
    render(Vote, { id: "post-c", options });
    await Promise.resolve();
    expect(screen.getAllByRole("button").slice(3).map((b) => b.getAttribute("aria-pressed"))).toEqual(["false", "false", "false"]);
  });

  it.each(["3", "9", "-1", "1.5", "x"])("takes a kept %s for no pick at all", async (kept) => {
    localStorage.setItem("vote:post-d", kept);
    render(Vote, { id: "post-d", options });
    await Promise.resolve();
    expect(pressed()).toEqual(["false", "false", "false"]);
    expect(screen.getByRole("status").textContent).toContain("Pick one.");
  });

  it("remembers the first option too", async () => {
    localStorage.setItem("vote:post-f", "0");
    render(Vote, { id: "post-f", options });
    await Promise.resolve();
    expect(pressed()).toEqual(["true", "false", "false"]);
    expect(screen.getByRole("status").textContent).toContain("Noted. Tap");
  });

  describe("in a browser that keeps nothing", () => {
    afterEach(() => vi.unstubAllGlobals());
    it("still takes the pick, and says that it won't stay", async () => {
      const no = () => { throw new DOMException("blocked", "SecurityError"); };
      vi.stubGlobal("localStorage", { getItem: no, setItem: no, removeItem: no });
      render(Vote, { id: "post-e", options });
      await fireEvent.click(screen.getByRole("button", { name: /Nowhere/ }));
      expect(pressed()).toEqual(["false", "false", "true"]);
      expect(screen.getByRole("status").textContent).toContain("until you leave the page");
    });
  });
});
