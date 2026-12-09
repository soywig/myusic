<script lang="ts">
  import Button from "../../Button.svelte";

  const { apiKeys, onCopy, onConnect, onDelete } = $props();
</script>

<section>
  <header
    class="flex sm:items-center w-full gap-2 justify-between flex-col sm:flex-row mt-6 mb-4"
  >
    <h2 class="text-xl font-medium">Connect Your Scrobbler</h2>
    <div class="flex gap-2 flex-row-reverse sm:flex-row justify-end">
      <Button icon="content_copy" onclick={onCopy}>Copy API Key</Button>
      <Button variant="primary" icon="link" onclick={onConnect}>Connect</Button>
    </div>
  </header>
  <div
    class="border border-gray-300 dark:border-gray-700 rounded my-4 overflow-clip"
  >
    {#if apiKeys.length > 0}
      <div class="w-full min-h-32">
        {#each apiKeys as key}
          <div
            class="group w-full text-sm hover:bg-gray-50 hover:dark:bg-gray-900 flex justify-between items-center cursor-pointer"
          >
            <p class="px-3 p-2 select-none flex items-center">
              <span class="material-symbols-outlined mr-3">key</span>
              <span class={[!key.name && "italic opacity-80 font-medium"]}>
                {key.name ?? "Unused"}
              </span>
              <span class="mx-2 opacity-80 font-black">·</span>
              <span class="italic opacity-75">
                created {key.createdAt
                  ? new Date(key.createdAt).toLocaleString()
                  : "Unknown"}
              </span>
            </p>
            <button
              class="h-full mx-2 my-1 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer rounded"
              onclick={() => onDelete(key.id)}
            >
              <span class="material-symbols-outlined m-auto">close_small</span>
            </button>
          </div>
        {/each}
      </div>
    {:else}
      <div
        class="text-center p-8 py-8 text-sm text-gray-700 dark:text-gray-400 text-pretty"
      >
        <span class="material-symbols-outlined">music_note</span>
        <p class="my-3">
          To log your music to Myusic, you need a <a href="/">
            ListenBrainz-compatible scrobbler
          </a>. Prepare one and then, hit "Connect" to get the necessary
          details.
        </p>
        <p class="my-3">
          If you want an API key for other purposes or you already know what to
          do with one, <span class="pointer-fine:hidden">tap </span><span
            class="pointer-coarse:hidden"
          >
            click
          </span> "Copy API Key".
        </p>
      </div>
    {/if}
  </div>
</section>
