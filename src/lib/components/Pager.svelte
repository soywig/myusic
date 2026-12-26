<script lang="ts">
  import type { Snippet } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import { fly } from "svelte/transition";

  const {
    current,
    pages,
    fit = false,
  }: { current: number; pages: Map<number, Snippet>; fit?: boolean } = $props();

  let previousCurrent = $state<number | undefined>();
  let direction = $state(1);

  $effect.pre(() => {
    if (previousCurrent !== undefined && current !== previousCurrent) {
      direction = current > previousCurrent ? 1 : -1;
    }
    previousCurrent = current;
  });

  let width = $state<number>();
  let height = $state<number>();
  let animating = $state(false);

  function measure(node: HTMLElement) {
    const observer = new ResizeObserver(() => {
      width = node.offsetWidth;
      height = node.offsetHeight;
    });
    observer.observe(node);
    return () => observer.disconnect();
  }
</script>

<div
  class={[
    "transition-[width,height] duration-200 motion-reduce:transition-none",
    animating && "overflow-clip",
  ]}
  style:width={fit && width !== undefined ? `${width}px` : undefined}
  style:height={height === undefined ? undefined : `${height}px`}
  ontransitionstart={(e) => e.target === e.currentTarget && (animating = true)}
  ontransitionend={(e) => e.target === e.currentTarget && (animating = false)}
  ontransitioncancel={(e) =>
    e.target === e.currentTarget && (animating = false)}
>
  <div class="grid items-start">
    {#key current}
      <div
        {@attach measure}
        class={["col-start-1 row-start-1 flow-root", fit ? "w-max" : "min-w-0"]}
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
</div>
