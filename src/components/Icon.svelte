<script lang="ts">
  import { ICONS, type IconName } from "../lib/icons";
  let { name, size = 18 }: { name: IconName; size?: number } = $props();
</script>

<svg class="btn__icon" aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
  {#each ICONS[name] as d}<path {d} />{/each}
</svg>
