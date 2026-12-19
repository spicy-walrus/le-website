<script lang="ts">
  interface Day { tab: string; place: string; title: string; text: string; tip: string }
  let { days, colors }: { days: Day[]; colors: string[] } = $props();
  let current = $state(0);
  const day = $derived(days[current]);
</script>

<div role="tablist" aria-label="Day" class="tabs">
  {#each days as d, i}
    <button type="button" role="tab" id={`day-tab-${i}`} aria-controls="day-panel" aria-selected={current === i} onclick={() => (current = i)}>
      <span class="dot" style:background={colors[i % colors.length]} aria-hidden="true"></span>{d.tab}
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
  .tabs { display: flex; flex-wrap: wrap; gap: 10px; }
  button { height: 48px; padding: 0 20px; border-radius: 999px; border: 2px solid var(--x-ink); background: transparent; color: var(--x-ink); font: inherit; font-size: 15px; font-weight: 600; display: flex; align-items: center; gap: 10px; cursor: pointer; }
  button[aria-selected="true"] { background: var(--x-ink); color: var(--x-bg); }
  .dot { width: 12px; height: 12px; border-radius: 50%; }
  .panel { display: flex; flex-wrap: wrap; gap: 24px; padding: 28px; border-radius: 28px; background: #fff; color: #1b1a17; border: 2px solid #1b1a17; box-shadow: 6px 6px 0 var(--x-shadow); }
  .main { flex: 2 1 380px; display: flex; flex-direction: column; gap: 12px; }
  .kicker { font-family: var(--font-mono); font-size: 13px; color: #b23a16; }
  .title { font-family: var(--font-display-x); font-weight: 800; font-size: 30px; line-height: 1.1; }
  .text { font-size: 17px; line-height: 1.65; color: #3e3a31; }
  .tip { flex: 1 1 220px; padding: 20px; border-radius: 18px; background: #fff4cc; display: flex; flex-direction: column; gap: 8px; font-size: 16px; line-height: 1.55; }
  .tip-label { font-family: var(--font-hand); font-size: 28px; line-height: 1; }
</style>
