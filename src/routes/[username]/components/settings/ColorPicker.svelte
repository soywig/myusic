<script lang="ts">
  import TextField from "#lib/components/TextField.svelte";

  let { value = $bindable("#000000") }: { value?: string } = $props();
  const id = $props.id();

  function updateFromText(e: Event & { currentTarget: HTMLInputElement }) {
    const match = e.currentTarget.value.trim().match(/^#?([0-9a-f]{6})$/i);
    if (match) value = `#${match[1].toLowerCase()}`;
  }
</script>

<div class="h-full p-4 flex flex-col">
  <label for={id} class="text-sm font-mono uppercase mb-4">Primary Color</label>
  <input
    {id}
    type="color"
    bind:value
    class="w-full grow min-h-24 cursor-pointer border-0 bg-transparent"
  />
  <TextField
    aria-label="Primary color hex value"
    {value}
    oninput={updateFromText}
    onblur={(e: { currentTarget: HTMLInputElement }) =>
      (e.currentTarget.value = value)}
    spellcheck="false"
    class="mt-4 uppercase"
  />
</div>
