import { expect, it } from "vitest";
import { tabFor } from "./tabs";

it.each([["ArrowRight", 0, 1], ["ArrowRight", 2, 0], ["ArrowLeft", 0, 2], ["ArrowLeft", 2, 1], ["Home", 2, 0], ["End", 0, 2], ["Enter", 1, null], ["a", 1, null]])("%s on tab %i of three: %s", (key, i, to) =>
  expect(tabFor(key, i, 3)).toBe(to));
