<script lang="ts">
  import {
    SECONDARY_CHOICES,
    secondaryColorFor,
    TEXT_CHOICES,
    textColorFor,
    type ColorSet,
    type Mode,
  } from "#lib/theme.ts";
  import { IconChevronLeft, IconChevronRight } from "@tabler/icons-svelte-runes";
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
          "border border-neutral-300 dark:border-neutral-700 rounded-md px-4 py-6 sm:py-8 flex-1 font-medium text-lg/snug text-center cursor-pointer inset-ring-accent",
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
        class="border border-current/30 rounded-md flex-1"
      >
        <ColorPicker bind:value={colorSet.primary} />
      </div>
      {#if gradients.length > 1}
        <div
          class={[
            "border border-current/30 rounded-md flex overflow-hidden transition-[flex-grow] duration-300 ease-in-out sm:basis-0 sm:min-w-8",
            showGradients ? "grow" : "grow-0",
          ]}
        >
          <button
            class={[
              "hidden sm:block border-current/30 hover:bg-current/5 transition-colors p-1 sm:py-8 font-medium text-lg/snug cursor-pointer",
              showGradients ? "border-r" : "",
            ]}
            onclick={() => (showGradients = !showGradients)}
          >
            {#if showGradients}
              <IconChevronRight stroke={1.8} size={20} class="opacity-90" />
              {:else}
              <IconChevronLeft stroke={1.8} size={20} class="opacity-90" />
            {/if}
          </button>
          <div
            class={[
              "w-full sm:grid sm:overflow-hidden sm:transition-[grid-template-rows] sm:duration-300 sm:ease-in-out",
              showGradients ? "sm:grid-rows-[1fr]" : "sm:grid-rows-[0fr]",
            ]}
          >
            <div class="sm:min-h-0 sm:overflow-hidden">
              <div
                class={[
                  "flex-col p-4 w-full sm:transition-[opacity,display] sm:duration-300 sm:ease-in-out sm:transition-discrete",
                  showGradients
                    ? "flex sm:opacity-100"
                    : "flex sm:hidden sm:opacity-0",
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
                          ? "border-accent inset-ring-2 inset-ring-accent"
                          : "border-neutral-300 dark:border-neutral-700",
                      ]}
                      style={`background: linear-gradient(180deg in oklch, ${colors[0]}, ${colors[1]})`}
                      onclick={() => (colorSet.secondary = id)}
                    ></button>
                  {/each}
                </div>
              </div>
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>
  <div class="my-4 p-4 border border-current/30 rounded-md">
    <h3 class="text-sm font-mono uppercase mb-4">Text on background</h3>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {#each TEXT_CHOICES as option}
        {const color = $derived(textColorFor(colorSet.primary, option))}
        {#if color}
          <button
            type="button"
            aria-label={`${option} text color`}
            aria-pressed={activeText === option}
            class={[
              "h-20 rounded cursor-pointer flex items-center justify-center font-medium text-lg/snug",
              activeText === option
                && "ring-2 ring-accent"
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
