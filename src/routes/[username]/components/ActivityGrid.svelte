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
          {const positionFromEnd = $derived(days.size - index)}
          {const includedInHover =
            $derived(hoveredDays === "all" ||
            (typeof hoveredDays === "number" && hoveredDays >= positionFromEnd))}
          {const existanceOpc = $derived(tracksPlayed > 0 ? 1 : 1 / 8)}
          {const activityOpc = $derived(Math.min(1, tracksPlayed / maxActivity))}
          {const hoverOpc = $derived(hoveredDays ? (includedInHover ? 1 : 0.75) : 1)}
          {const opacity = $derived((activityOpc * 0.8 + existanceOpc * 0.2) * hoverOpc)}
          <div
            class={[
              "group size-4 rounded-xs select-none transition-colors relative hover:z-10",
              hoveredDays
                ? includedInHover
                  ? "scale-105"
                  : "scale-90"
                : "scale-100",
              tracksPlayed > 0 ? "bg-accent/(--opacity)" : "bg-current/2.5",
            ]}
            style={`--opacity: ${opacity * 100}%;`}
          >
            <div
              class={[
                "hidden group-hover:block absolute bg-neutral-100/80 dark:bg-neutral-900/80 text-current/75 px-2 py-1 text-xs rounded border border-current/5 shadow-xs text-nowrap backdrop-blur-xs",
                (index) % 7 <= 2 ? "translate-y-full -bottom-2" : "-translate-y-full -top-2",
                index < 14 ? "left-0" : index > 692 ? "right-0" : "-translate-x-1/2 left-1/2"
              ]}
            >
              <p>
                {new Date(
                  day * 24 * 60 * 60 * 1000,
                ).toLocaleDateString(navigator.language, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
              <p>{tracksPlayed} listens</p>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </div>
</div>
