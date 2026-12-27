/**
 * Runs a search a moment after the last key. Call it for each new query; what it returns stops it, and a search that was
 * stopped shows nothing any more, however late its answer comes.
 */
export function searchSoon<T>(run: () => Promise<T>, show: (found: T) => void, wait = 150): () => void {
  let stale = false;
  const timer = setTimeout(async () => {
    const found = await run();
    if (!stale) show(found);
  }, wait);
  return () => {
    stale = true;
    clearTimeout(timer);
  };
}
