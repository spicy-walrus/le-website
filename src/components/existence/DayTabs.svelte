<script lang="ts">
  interface Day { tab: string; place: string; title: string; text: string; tip: string }
  import Icon from "../Icon.svelte";
  import { tabFor } from "../../lib/tabs";
  let { days, colors }: { days: Day[]; colors: string[] } = $props();
  let current = $state(0);
  const day = $derived(days[current]);
  let row: HTMLElement;

  function keyed(e: KeyboardEvent) {
    const to = tabFor(e.key, current, days.length);
    if (to === null) return;
    e.preventDefault();
    current = to;
    (row.children[to] as HTMLElement).focus();
  }
</script>

<div role="tablist" aria-label="Day" class="tabs" bind:this={row}>
  {#each days as d, i}
    <button type="button" role="tab" class="btn btn--stamp btn--sm" style:--c={colors[i % colors.length]} id={`day-tab-${i}`} aria-controls="day-panel" aria-selected={current === i} tabindex={current === i ? 0 : -1} onkeydown={keyed} onclick={() => (current = i)}>
      <Icon name="clock" size={14} />{d.tab}
    </button>
  {/each}
</div>
<div role="tabpanel" id="day-panel" aria-labelledby={`day-tab-${current}`} class="panel">
  <div class="main">
    <span class="kicker">{day.tab} · {day.place}</span>
    <span class="title">{day.title}</span>
    <span class="text">{day.text}</span>
  </div>
  <div class="tip">
    <span class="tip-label">Tip</span>
    <span>{day.tip}</span>
  </div>
</div>

<style>
  .tabs { display: flex; flex-wrap: wrap; gap: 14px; }
  .panel { display: flex; flex-wrap: wrap; gap: 24px; padding: 28px; border-radius: 28px; background: #fff; color: #1b1a17; border: 2px solid #1b1a17; box-shadow: 6px 6px 0 var(--x-shadow); }
  .main { flex: 2 1 380px; display: flex; flex-direction: column; gap: 12px; }
  .kicker { font-family: var(--font-mono); font-size: 13px; color: #b23a16; }
  .title { font-family: var(--font-display-x); font-weight: 800; font-size: 30px; line-height: 1.1; }
  .text { font-size: 17px; line-height: 1.65; color: #3e3a31; }
  .tip { flex: 1 1 220px; padding: 20px; border-radius: 18px; background: #fff4cc; display: flex; flex-direction: column; gap: 8px; font-size: 16px; line-height: 1.55; }
  .tip-label { font-family: var(--font-hand); font-size: 28px; line-height: 1; }
</style>
