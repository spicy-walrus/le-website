/** Which tab a key leads to, of `n` with `i` open: the arrows go round, Home and End to the ends. Null: not a key of tabs. */
export const tabFor = (key: string, i: number, n: number): number | null =>
  ({ ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 })[key] ?? null;
