<script lang="ts">
  import Section from "../Section.svelte";

  import { FONT_OPTIONS, type UserFontPrefs } from "#lib/theme.ts";
  import { IconX } from "@tabler/icons-svelte-runes";

  let { fontPrefs = $bindable() }: { fontPrefs: UserFontPrefs } = $props();
</script>

<Section title="Font & Case">
  <div class="grid grid-cols-1 sm:grid-cols-2 my-4 gap-4">
    {@render card(
      "headings",
      "Headings",
      "col-span-full **:data-[option]:text-4xl",
      true,
    )}
    {@render card("body", "Body", "", false)}
    {@render card("labels", "Labels", "", true)}
  </div>
</Section>

{#snippet card(
  id: keyof UserFontPrefs,
  title: string,
  className: string = "",
  usesTitleCase: boolean = false,
)}
  <div
    class="@container border border-gray-300 dark:border-gray-700 rounded py-4 {className}"
  >
    <div class="flex justify-between items-center mb-4 mx-4">
      <h3 class="font-mono text-sm uppercase">{title}</h3>
      <select
        bind:value={fontPrefs[id].case}
        class="font-mono text-[0.8125rem] text-right pr-1.5 outline-0 opacity-75"
      >
        <option value={undefined}>
          {usesTitleCase ? "Title Case" : "Sentence case"}
        </option>
        <option value="lowercase">lowercase</option>
        <option value="uppercase">UPPERCASE</option>
      </select>
    </div>
    <div class="flex overflow-x-scroll">
      <div class="flex gap-2 px-4 flex-1">
        {#each FONT_OPTIONS as option}
          <button
            data-option
            class={[
              "rounded border border-gray-300 whitespace-nowrap dark:border-gray-700 text-center flex justify-center items-center text-2xl cursor-pointer inset-ring-accent transition-colors",
              option ? "px-6 py-4 grow" : "p-4 aspect-square",
              option,
              option === fontPrefs[id].font ? "inset-ring-2" : "",
            ]}
            onclick={() => (fontPrefs[id].font = option)}
          >
            {#if option}
              Aa
            {:else}
              <IconX class="opacity-50" stroke={1.5} />
            {/if}
          </button>
        {/each}
      </div>
    </div>
  </div>
{/snippet}
