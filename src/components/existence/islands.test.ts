// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/svelte";
import DayTabs from "./DayTabs.svelte";
import LayerPicker from "./LayerPicker.svelte";

describe("LayerPicker", () => {
  const layer = (name: string) => ({ name, date: `${name} BC`, title: `${name} title`, text: `${name} text`, height: 56, bg: "#fff", fg: "#000" });
  it("opens the layer it starts with, and the one that is pressed", async () => {
    const { container } = render(LayerPicker, { layers: [layer("Top"), layer("Middle"), layer("Bottom")], start: 1 });
    const open = () => [screen.getAllByRole("button").map((b) => b.getAttribute("aria-pressed")).join(), container.querySelector(".detail")?.textContent];
    expect(open()).toEqual(["false,true,false", expect.stringContaining("Middle text")]);
    await fireEvent.click(screen.getByRole("button", { name: /Bottom/ }));
    expect(open()).toEqual(["false,false,true", expect.stringContaining("Bottom text")]);
  });
});

describe("DayTabs", () => {
  const day = (tab: string) => ({ tab, place: `${tab} place`, title: `${tab} title`, text: `${tab} text`, tip: `${tab} tip` });
  it("shows the first day, then the one that is chosen, under its own tab's name", async () => {
    render(DayTabs, { days: [day("Day 1"), day("Day 2"), day("Day 3")], colors: ["red", "blue"] });
    expect(screen.getByRole("tabpanel", { name: "Day 1" }).textContent).toContain("Day 1 tip");
    await fireEvent.click(screen.getByRole("tab", { name: "Day 3" }));
    expect(screen.getByRole("tab", { name: "Day 3" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel", { name: "Day 3" }).textContent).toContain("Day 3 tip");
  });
  it("goes along the days by the arrow keys, with one stop for the Tab key", async () => {
    render(DayTabs, { days: [day("Day 1"), day("Day 2"), day("Day 3")], colors: ["red"] });
    const tabs = screen.getAllByRole("tab");
    tabs[0].focus();
    await fireEvent.keyDown(tabs[0], { key: "ArrowLeft" });
    expect(document.activeElement).toBe(tabs[2]);
    expect(screen.getByRole("tabpanel", { name: "Day 3" }).textContent).toContain("Day 3 text");
    expect(tabs.map((t) => t.tabIndex)).toEqual([-1, -1, 0]);
  });
});
