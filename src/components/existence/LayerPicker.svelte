<script lang="ts">
  interface Layer { name: string; date: string; title: string; text: string; height: number; bg: string; fg: string }
  let { layers, start = 0 }: { layers: Layer[]; start?: number } = $props();
  let current = $state(start);
  const active = $derived(layers[current]);
</script>

<div class="picker">
  <div role="group" aria-label="Layers, top to bottom" class="stack">
    {#each layers as l, i}
      <button type="button" aria-pressed={current === i} onclick={() => (current = i)}
        style:min-height={`${l.height}px`} style:--bg={l.bg} style:--fg={l.fg}>
        <span class="name">{l.name}</span><span>{l.date}</span>
      </button>
    {/each}
  </div>
  <div class="detail" aria-live="polite">
    <span class="kicker">{active.name} · {active.date}</span>
    <span class="title">{active.title}</span>
    <span class="text">{active.text}</span>
  </div>
</div>

<style>
  .picker { display: flex; flex-wrap: wrap; gap: 18px; align-items: stretch; }
  .stack { flex: 1 1 240px; display: flex; flex-direction: column; gap: 6px; }
  button { border: 2px solid #1b1a17; border-radius: 14px; background: var(--bg); color: var(--fg); font-family: var(--font-mono); font-size: 13px; text-align: left; padding: 10px 14px; cursor: pointer; display: flex; flex-direction: column; justify-content: center; gap: 2px; }
  button[aria-pressed="true"] { background: #1b1a17; color: #ffd84d; }
  .name { font-weight: 500; }
  .detail { flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px; padding: 22px; border-radius: 18px; background: #fff4cc; }
  .kicker { font-family: var(--font-mono); font-size: 13px; color: #b23a16; }
  .title { font-family: var(--font-display-x); font-weight: 800; font-size: 26px; line-height: 1.1; }
  .text { font-size: 16px; line-height: 1.6; color: #3e3a31; }
</style>
