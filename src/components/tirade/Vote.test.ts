// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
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
});
