<script lang="ts">
  import {
    SECONDARY_CHOICES,
    secondaryColorFor,
    TEXT_CHOICES,
    textColorFor,
    type ColorSet,
    type Mode,
  } from "#lib/theme.ts";
  import ColorPicker from "../ColorPicker.svelte";
  import Section from "../Section.svelte";

  let {
    colorSet = $bindable({
      mode: "auto",
      primary: "#000000",
      secondary: "sameHue",
      text: "auto",
    }),
    displayName = "",
  }: {
    colorSet: ColorSet;
    displayName?: string;
  } = $props();

  const MODES = [
    {
      name: "Viewer's choice",
      id: "auto" as Mode,
      class: "bg-[linear-gradient(160deg,#fff_50%,#000_50%)]",
    },
    { name: "Light", id: "light" as Mode, class: "bg-white text-black" },
    { name: "Dark", id: "dark" as Mode, class: "bg-black text-white" },
  ];

  let showGradients = $state(false);

  const keyOf = (colors: string[]) =>
    colors
      .map((c) => c.toLowerCase())
      .sort()
      .join("-");

  let gradients = $derived.by(() => {
    const seen = new Set<string>();
    return SECONDARY_CHOICES.flatMap((id) => {
      const colors = secondaryColorFor(colorSet.primary, id);
      const key = keyOf(colors);
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ id, colors, key }];
    });
  });
  let selectedKey = $derived(
    keyOf(secondaryColorFor(colorSet.primary, colorSet.secondary)),
  );

  let activeText = $derived(
    textColorFor(colorSet.primary, colorSet.text) ? colorSet.text : "auto",
  );
</script>

<Section title="Colors">
  <div class="flex gap-4 my-4">
    {#each MODES as option}
      <button
        class={[
          "border border-gray-300 dark:border-gray-700 rounded-md px-4 py-6 sm:py-8 flex-1 font-medium text-lg/snug text-center cursor-pointer inset-ring-indigo-600",
          option.class,
          colorSet.mode === option.id ? "inset-ring-2" : "",
        ]}
        onclick={() => {
          colorSet.mode = option.id;
        }}
      >
        {#if option.id === "auto"}
          <span class="text-white mix-blend-difference">{option.name}</span>
        {:else}
          {option.name}
        {/if}
      </button>
    {/each}
  </div>
  <div>
    <div class="flex flex-col sm:flex-row gap-4 min-h-64">
      <div
        class="border border-gray-300 dark:border-gray-700 rounded-md flex-1"
      >
        <ColorPicker bind:value={colorSet.primary} />
      </div>
      {#if gradients.length > 1}
        <div
          class={[
            "border border-gray-300 dark:border-gray-700 rounded-md flex overflow-hidden",
            showGradients ? "flex-1" : "",
          ]}
        >
          <button
            class={[
              "hidden sm:block border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors p-1 sm:py-8 font-medium text-lg/snug cursor-pointer",
              showGradients ? "border-r" : "",
            ]}
            onclick={() => (showGradients = !showGradients)}
          >
            <span class="material-symbols-outlined">
              {showGradients ? "chevron_right" : "chevron_left"}
            </span>
          </button>
          <div
            class={[
              "flex-col p-4 w-full",
              showGradients ? "flex" : "flex sm:hidden",
            ]}
          >
            <h3 class="text-sm font-mono uppercase mb-4">Gradients</h3>
            <div class="grid grid-cols-2 gap-3">
              {#each gradients as { id, colors, key } (id)}
                <button
                  type="button"
                  aria-label={id}
                  aria-pressed={selectedKey === key}
                  class={[
                    "h-20 rounded-md border cursor-pointer",
                    selectedKey === key
                      ? "border-indigo-600 inset-ring-2 inset-ring-indigo-600"
                      : "border-gray-300 dark:border-gray-700",
                  ]}
                  style={`background: linear-gradient(180deg in oklch, ${colors[0]}, ${colors[1]})`}
                  onclick={() => (colorSet.secondary = id)}
                ></button>
              {/each}
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>
  <div class="my-4 p-4 border border-gray-300 dark:border-gray-700 rounded-md">
    <h3 class="text-sm font-mono uppercase mb-4">Text on background</h3>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {#each TEXT_CHOICES as option}
        {@const color = textColorFor(colorSet.primary, option)}
        {#if color}
          <button
            type="button"
            aria-label={`${option} text color`}
            aria-pressed={activeText === option}
            class={[
              "h-20 rounded border cursor-pointer flex items-center justify-center font-medium text-lg/snug",
              activeText === option
                ? "border-indigo-600 ring-2 ring-indigo-600"
                : "border-gray-300 dark:border-gray-700",
            ]}
            style={`background: ${colorSet.primary}; color: ${color}`}
            onclick={() => (colorSet.text = option)}
          >
            {displayName}
          </button>
        {/if}
      {/each}
    </div>
  </div>
</Section>
