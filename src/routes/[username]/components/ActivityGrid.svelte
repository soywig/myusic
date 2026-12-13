<script lang="ts">
  import { onMount } from "svelte";

  const { days, hoveredDays }: Props = $props();

  type Props = {
    days: Map<number, number>;
    hoveredDays?: number | "all" | null | undefined;
  };

  let maxActivity: number = (() => {
    const daysWithActivity = [...days.values()]
      .filter((v) => v > 0)
      .sort((a, b) => a - b);
    const percentileIndex = Math.round(daysWithActivity.length * 0.95);
    const percentileValue =
      daysWithActivity[percentileIndex] ??
      daysWithActivity[daysWithActivity.length - 1] ??
      0;
    return Math.max(10, percentileValue);
  })();

  let scrollContainer: HTMLDivElement;

  onMount(() => {
    scrollContainer.scrollLeft = scrollContainer.scrollWidth;
  });
</script>

<div>
  <div class="flex gap-4 flex-row-reverse">
    <div
      class="grid grid-cols-1 w-4 gap-2 *:text-center *:opacity-50 *:text-xs *:select-none"
    >
      <div>M</div>
      <div>T</div>
      <div>W</div>
      <div>T</div>
      <div>F</div>
      <div>S</div>
      <div>S</div>
    </div>
    <div
      bind:this={scrollContainer}
      class="overflow-x-scroll rounded-xs flex-1"
    >
      <div class="grid grid-flow-col grid-rows-7 gap-2 w-fit">
        {#each Array.from(days.entries()).reverse() as [day, tracksPlayed], index}
          {@const positionFromEnd = days.size - index}
          {@const includedInHover =
            hoveredDays === "all" ||
            (typeof hoveredDays === "number" &&
              hoveredDays >= positionFromEnd)}
          {@const existanceOpc = tracksPlayed > 0 ? 1 : (1 / 8)}
          {@const activityOpc = Math.min(1, tracksPlayed / maxActivity)}
          {@const hoverOpc = hoveredDays ? (includedInHover ? 1 : 0.75) : 1}
          {@const opacity = (activityOpc * 0.8 + existanceOpc * 0.2) * hoverOpc}
          <i
            class={[
              "size-4 rounded-xs select-none transition-opacity",
              hoveredDays
                ? includedInHover
                  ? "scale-105"
                  : "scale-90"
                : "scale-100",
              tracksPlayed > 0 ? "bg-accent" : "bg-current",
            ]}
            style={`opacity: ${opacity};`}
          ></i>
        {/each}
      </div>
    </div>
  </div>
</div>
