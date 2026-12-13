<script lang="ts">
  import {
    IconFileExport,
    IconFileImport,
    IconLoader2,
  } from "@tabler/icons-svelte-runes";
  import Button from "../../Button.svelte";
  import Section from "../Section.svelte";

  let { username }: { username: string } = $props();

  let files = $state<FileList>();
  let file = $derived(files?.[0] ?? null);

  let fileFormat = $derived(detectFormat(file));

  let importPending = $state(false);

  function detectFormat(file: File | null): string | null {
    if (!file) return null;
    // TODO: implement format detection logic here
    return "Myusic";
  }

  function onImportClick() {
    if (!file) return;
    importPending = true;
  }
</script>

<Section title="Import/Export">
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div class="border p-4 rounded border-current/30">
      <div class="flex flex-col">
        <header class="flex justify-between items-center mb-3">
          <h3 class="font-mono text-sm uppercase">Import</h3>
          <IconFileImport stroke={1.5} size={20} />
        </header>
        <input
          bind:files
          type="file"
          disabled={importPending}
          class={[
            "file:px-3 file:py-1.5 file:border file:text-black dark:file:text-white/95 file:border-current/30 file:rounded file:mr-4 file:hover:bg-current/10 file:transition-colors text-sm text-current/75",
            importPending
              ? "file:opacity-50 file:cursor-not-allowed"
              : "file:cursor-pointer",
          ]}
        />
        <p class="text-xs text-current/60 mt-2">Allowed Formats: Myusic</p>
        {#if fileFormat}
          <p class="text-xs text-current/60 mt-1">
            Detected Format: {fileFormat}
          </p>
        {/if}
        <Button
          variant="primary"
          disabled={file === null || importPending}
          class="self-end"
          onclick={onImportClick}
        >
          {#if !importPending}
            Import
          {:else}
            <IconLoader2 class="animate-spin" stroke={2} size={20} />
          {/if}
        </Button>
      </div>
    </div>
    <div class="border p-4 rounded border-current/30">
      <div class="flex flex-col h-full">
        <header class="flex justify-between items-center mb-3">
          <h3 class="font-mono text-sm uppercase">Export</h3>
          <IconFileExport stroke={1.5} size={20} />
        </header>
        <div class="grow"></div>
        <Button
          variant="primary"
          class="self-end mt-auto"
          href="/api/user/{encodeURIComponent(username)}/export"
          download
        >
          Export
        </Button>
      </div>
    </div>
  </div>
</Section>
