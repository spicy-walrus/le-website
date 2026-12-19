<script lang="ts">
  // Counts start at zero until the votes API lands; one vote per browser.
  let { options }: { options: string[] } = $props();
  let counts = $state(options.map(() => 0));
  let picked = $state<number | null>(null);
  const total = $derived(counts.reduce((a, b) => a + b, 0));
  const pct = (i: number) => (total ? Math.round((counts[i] / total) * 100) : 0);

  function pick(i: number) {
    if (picked !== null) counts[picked] -= 1;
    picked = picked === i ? null : i;
    if (picked !== null) counts[picked] += 1;
  }
</script>

<div role="group" aria-label="Choose one" class="options">
  {#each options as label, i}
    <button type="button" aria-pressed={picked === i} onclick={() => pick(i)}>
      <span class="fill" aria-hidden="true" style:width={picked === null ? "0%" : `${pct(i)}%`}></span>
      <span class="label">{label}</span>
      {#if picked !== null}<span class="share">{pct(i)}%</span>{/if}
    </button>
  {/each}
</div>
<p class="note">
  {picked === null ? "Results show after you vote. One vote per reader, no accounts." : `${total} ${total === 1 ? "vote" : "votes"} so far. Tap again to take yours back.`}
</p>

<style>
  .options { max-width: 680px; display: flex; flex-direction: column; gap: 10px; }
  button { position: relative; min-height: 54px; border: 1px solid var(--t-line); background: var(--t-panel); color: var(--t-body); font-family: var(--font-body-t); font-size: 18px; text-align: left; padding: 0 18px; cursor: pointer; overflow: hidden; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  button[aria-pressed="true"] { border-color: var(--t-light); font-style: italic; }
  .fill { position: absolute; left: 0; top: 0; bottom: 0; background: var(--t-fill); transition: width 0.4s ease; }
  .label, .share { position: relative; }
  .share { font-family: var(--font-label); font-size: 14px; letter-spacing: 0.1em; color: var(--t-light); }
  .note { margin: 16px 0 0; font-size: 16px; font-style: italic; color: var(--t-muted); }
  @media (prefers-reduced-motion: reduce) { .fill { transition: none; } }
</style>
