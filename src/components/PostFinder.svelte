<script lang="ts">
  import { onMount } from "svelte";
  import { KINDS } from "../lib/posts";
  import Icon from "./Icon.svelte";
  import { filterPosts, topicFromSearch, TOPICS, type ListPost, type Topic } from "../lib/filter";

  let { posts }: { posts: ListPost[] } = $props();
  let topic = $state<Topic>("all");
  let query = $state("");
  let hits = $state<string[] | null>(null);

  const LABELS: Record<Topic, string> = { all: "All", qa: KINDS.qa.label, existence: KINDS.existence.label, tirade: KINDS.tirade.label };
  const COLORS: Record<Topic, string> = { all: "var(--accent)", qa: KINDS.qa.dot, existence: KINDS.existence.dot, tirade: KINDS.tirade.dot };
  const shown = $derived(filterPosts(posts, topic, query, hits));

  onMount(() => (topic = topicFromSearch(location.search)));

  function pickTopic(t: Topic) {
    topic = t;
    const url = new URL(location.href);
    if (t === "all") url.searchParams.delete("topic"); else url.searchParams.set("topic", t);
    history.replaceState(null, "", url);
  }

  // Pagefind's index only exists in a built site; without it, filterPosts falls back to text matching.
  type Pagefind = { search: (q: string) => Promise<{ results: { data: () => Promise<{ url: string }> }[] } | null> };
  let pagefind: Promise<Pagefind | null> | undefined;
  const PAGEFIND = "/pagefind/pagefind.js"; // a variable, so Vite leaves the import for the browser
  const loadPagefind = () => (pagefind ??= import(/* @vite-ignore */ PAGEFIND).catch(() => null));

  $effect(() => {
    const q = query.trim();
    if (!q) { hits = null; return; }
    let stale = false;
    const timer = setTimeout(async () => {
      const pf = await loadPagefind();
      const res = pf ? await pf.search(q) : null;
      const urls = res ? await Promise.all(res.results.map(async (r) => (await r.data()).url)) : null;
      if (!stale) hits = urls;
    }, 150);
    return () => { stale = true; clearTimeout(timer); };
  });
</script>

<div class="bar">
  <div role="group" aria-label="Filter by topic" class="chips">
    {#each TOPICS as t}
      <button type="button" class="btn btn--tile btn--sm" style:--c={COLORS[t]} aria-pressed={topic === t} onclick={() => pickTopic(t)}>
        <span class="btn__cell"><Icon name="tile" size={12} /></span>{LABELS[t]}
      </button>
    {/each}
  </div>
  <label class="search">
    <span class="visually-hidden">Search posts</span>
    <input type="search" placeholder="Search…" bind:value={query} />
  </label>
</div>

<ul>
  {#each shown as p (p.url)}
    <li>
      <a href={p.url}>
        <span class="kind"><span class="dot" style:background={KINDS[p.kind].dot}></span>{KINDS[p.kind].label}</span>
        <span class="post-title">{p.title}</span>
        <span class="date">{p.date}</span>
      </a>
    </li>
  {/each}
</ul>
{#if shown.length === 0}
  <p class="none" role="status">{query.trim() ? `No posts match “${query}”.` : "Nothing here yet."}</p>
{/if}

<style>
  .bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; margin-top: -54px; }
  .chips { display: flex; flex-wrap: wrap; gap: 10px; }
  input { height: 38px; width: 200px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line); background: var(--surface); color: var(--fg); font: inherit; font-size: 14px; }
  ul { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
  li { border-bottom: 1px solid var(--line); }
  a { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; padding: 18px 4px; }
  a:hover .post-title { color: var(--accent); }
  .kind { flex: 0 0 170px; display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); }
  .dot { width: 8px; height: 8px; border-radius: 50%; }
  .post-title { flex: 999 1 360px; font-size: 18px; font-weight: 500; }
  .date { font-family: var(--font-mono); font-size: 13px; color: var(--muted); }
  .none { margin: 0; padding: 18px 4px; color: var(--muted); }
  @media (max-width: 640px) { .bar { margin-top: 0; justify-content: flex-start; } input { width: 100%; } .search { flex: 1 1 100%; } }
</style>
