<script lang="ts">
  import type { Snippet } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import { fly } from "svelte/transition";

  const { current, pages }: { current: number; pages: Map<number, Snippet> } =
    $props();

  let previousCurrent = $state<number | undefined>();
  let direction = $state(1);

  $effect.pre(() => {
    if (previousCurrent !== undefined && current !== previousCurrent) {
      direction = current > previousCurrent ? 1 : -1;
    }
    previousCurrent = current;
  });
</script>

<div class="grid">
  {#key current}
    <div
      class="col-start-1 row-start-1 min-w-0"
      in:fly={{
        x: 24 * direction,
        duration: prefersReducedMotion.current ? 0 : 200,
      }}
      out:fly={{
        x: -24 * direction,
        duration: prefersReducedMotion.current ? 0 : 200,
      }}
    >
      {@render pages.get(current)?.()}
    </div>
  {/key}
</div>
