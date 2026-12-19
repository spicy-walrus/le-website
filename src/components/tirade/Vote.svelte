<script lang="ts">
  // The reader's pick is kept in their own browser only; there is no shared tally.
  import { onMount } from "svelte";
  let { id, options }: { id: string; options: string[] } = $props();
  const key = $derived(`vote:${id}`);
  let picked = $state<number | null>(null);

  onMount(() => {
    const saved = Number(localStorage.getItem(key));
    if (localStorage.getItem(key) !== null && saved >= 0 && saved < options.length) picked = saved;
  });

  function pick(i: number) {
    picked = picked === i ? null : i;
    if (picked === null) localStorage.removeItem(key);
    else localStorage.setItem(key, String(picked));
  }
</script>

<div role="group" aria-label="Choose one" class="options">
  {#each options as label, i}
    <button type="button" aria-pressed={picked === i} onclick={() => pick(i)}>
      <span class="mark" aria-hidden="true">{picked === i ? "◆" : "◇"}</span>
      <span>{label}</span>
    </button>
  {/each}
</div>
<p class="note" role="status">
  {picked === null ? "Pick one. It stays in this browser; nothing is sent anywhere." : "Noted. Tap it again to change your mind."}
</p>

<style>
  .options { max-width: 680px; display: flex; flex-direction: column; gap: 10px; }
  button { min-height: 54px; border: 1px solid var(--t-line); background: var(--t-panel); color: var(--t-body); font-family: var(--font-body-t); font-size: 18px; text-align: left; padding: 0 18px; cursor: pointer; display: flex; align-items: center; gap: 14px; }
  button[aria-pressed="true"] { border-color: var(--t-light); background: var(--t-fill); font-style: italic; }
  .mark { color: var(--t-metal); font-style: normal; font-size: 12px; }
  .note { margin: 16px 0 0; font-size: 16px; font-style: italic; color: var(--t-muted); }
</style>
