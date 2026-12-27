<script lang="ts">
  // The reader's pick is kept in their own browser only; there is no shared tally.
  import { onMount } from "svelte";
  let { id, options }: { id: string; options: string[] } = $props();
  const key = $derived(`vote:${id}`);
  let picked = $state<number | null>(null);

  let kept = $state(true); // false where the browser keeps nothing, as with cookies blocked

  onMount(() => {
    try {
      const saved = localStorage.getItem(key);
      const i = Number(saved);
      if (saved !== null && Number.isInteger(i) && i >= 0 && i < options.length) picked = i;
    } catch {
      kept = false;
    }
  });

  function pick(i: number) {
    picked = picked === i ? null : i;
    try {
      if (picked === null) localStorage.removeItem(key);
      else localStorage.setItem(key, String(picked));
    } catch {
      kept = false;
    }
  }
</script>

<div role="group" aria-label="Choose one" class="options">
  {#each options as label, i}
    <button type="button" class="btn btn--deco choice" aria-pressed={picked === i} onclick={() => pick(i)}>
      <span class="btn__diamond" aria-hidden="true"></span>
      <span>{label}</span>
    </button>
  {/each}
</div>
<p class="note" role="status">
  {picked !== null
    ? `Noted${kept ? "" : ", until you leave the page"}. Tap it again to change your mind.`
    : kept ? "Pick one. It stays in this browser; nothing is sent anywhere." : "Pick one. Nothing is sent anywhere, and this browser won’t keep it."}
</p>

<style>
  .options { max-width: 680px; display: flex; flex-direction: column; gap: 10px; }
  .choice { height: auto; min-height: 54px; width: 100%; padding: 8px 18px; gap: 14px; text-align: left; font: 400 18px var(--font-body-t); letter-spacing: 0; text-transform: none; }
  .note { margin: 16px 0 0; font-size: 16px; font-style: italic; color: var(--t-muted); }
</style>
