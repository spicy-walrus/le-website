import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { searchSoon } from "./search";

describe("searchSoon", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("asks once the typing has paused, not before", async () => {
    const run = vi.fn(async () => "found"), show = vi.fn();
    searchSoon(run, show);
    await vi.advanceTimersByTimeAsync(149);
    expect(run).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(show).toHaveBeenCalledExactlyOnceWith("found");
  });

  it("never asks for a query that was typed over", async () => {
    const run = vi.fn(async () => "old");
    searchSoon(run, vi.fn())();
    await vi.advanceTimersByTimeAsync(1000);
    expect(run).not.toHaveBeenCalled();
  });

  it("drops an answer that comes after the next query", async () => {
    const shown: string[] = [];
    const late = (text: string, ms: number) => () => new Promise<string>((r) => setTimeout(() => r(text), ms));
    const stop = searchSoon(late("first", 900), (x) => shown.push(x));
    await vi.advanceTimersByTimeAsync(200);
    stop();
    searchSoon(late("second", 100), (x) => shown.push(x));
    await vi.advanceTimersByTimeAsync(2000);
    expect(shown).toEqual(["second"]);
  });
});
