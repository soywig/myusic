<script lang="ts">
  import Button from "#lib/components/Button.svelte";
  import { detectFormat, type ImportFormats } from "#lib/import-export.ts";
  import {
    IconFileExport,
    IconFileImport,
    IconLoader2,
  } from "@tabler/icons-svelte-runes";
  import Section from "../Section.svelte";

  let { username }: { username: string } = $props();

  let files = $state<FileList>();
  let file = $derived(files?.[0] ?? null);

  let fileFormat = $state<ImportFormats | null | undefined>(undefined);
  $effect(() => {
    let stale = false;
    fileFormat = undefined;
    detectFormat(file)
      .then((f) => {
        if (!stale) fileFormat = f;
      })
      .catch(() => {
        if (!stale) fileFormat = null;
      });
    return () => (stale = true);
  });

  const formatNames: Record<ImportFormats, string> = {
    myusic: "Myusic (JSON)",
    lastfm_json: "Last.fm (JSON)",
    lastfm_csv: "Last.fm (CSV)",
    listenbrainz: "ListenBrainz (ZIP)",
    koito: "Koito (JSON)",
  };

  let importPending = $state(false);
  let importError = $state<string | null>(null);
  let importMessage = $state<string | null>(null);

  async function onImportClick() {
    if (!file) return;
    importPending = true;
    importError = null;

    try {
      const response = await fetch(
        `/api/user/${encodeURIComponent(username)}/import`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: file,
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        importError = data?.error ?? `Import failed (${response.status})`;
      } else {
        const { imported, skipped } = await response.json();
        importMessage = `Import successful! Imported ${imported} listens, skipped ${skipped}.`;
      }
    } catch {
      importError = "Couldn't reach the server.";
    } finally {
      importPending = false;
    }
  }
</script>

<Section title="Import/Export">
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div class="border p-4 rounded border-current/30">
      <div class="flex flex-col">
        <header class="flex justify-between items-center mb-3">
          <h3 class="font-mono text-sm uppercase">Import</h3>
          <IconFileImport stroke={1.8} size={20} />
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
        {#if importError}
          <p class="text-xs text-red-500 mt-2">{importError}</p>
        {/if}
        {#if importMessage}
          <p class="text-xs text-accent mt-2">{importMessage}</p>
        {/if}
        <p class="text-xs text-current/60 mt-2">Allowed Formats: Myusic, <a href="https://lastfm.ghan.nl/export/index.html" class="underline decoration-dotted underline-offset-4">Last.fm (JSON)</a></p>
        {#if fileFormat !== undefined}
          <p class="text-xs text-current/60 mt-1">
            Detected Format: {fileFormat ? formatNames[fileFormat] : "Unknown"}
          </p>
        {/if}
        <Button
          variant="primary"
          disabled={file === null ||
            fileFormat === null ||
            fileFormat === undefined ||
            importPending}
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
          <IconFileExport stroke={1.8} size={20} />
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
