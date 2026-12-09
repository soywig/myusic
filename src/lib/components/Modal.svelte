<script lang="ts">
  let {
    show = $bindable(),
    children,
    fullscreen = false,
  }: { show: boolean; children: any; fullscreen?: boolean } = $props();

  let dialog: HTMLDialogElement;

  $effect(() => {
    if (show && !dialog.open) dialog.showModal();
    else if (!show && dialog.open) dialog.close();
  });
</script>

<dialog
  bind:this={dialog}
  onclose={() => (show = false)}
  onclick={(e) => {
    if (e.target === dialog) dialog.close();
  }}
  class="bg-transparent backdrop:bg-black/50 backdrop:backdrop-blur {fullscreen
    ? 'fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none border-0 p-0'
    : 'm-auto p-4'}"
>
  {#if show}
    {@render children()}
  {/if}
</dialog>

<style>
  :global(html:has(dialog[open])) {
    overflow: hidden;
  }

  dialog {
    opacity: 0;
    translate: 0 1rem;
    transition:
      opacity 150ms,
      translate 150ms,
      overlay 150ms allow-discrete,
      display 150ms allow-discrete;
  }

  dialog[open] {
    opacity: 1;
    translate: 0 0;

    @starting-style {
      opacity: 0;
      translate: 0 1rem;
    }
  }

  dialog::backdrop {
    background: rgb(0 0 0 / 0);
    backdrop-filter: blur(0);
    transition:
      background 150ms,
      backdrop-filter 150ms,
      overlay 150ms allow-discrete,
      display 150ms allow-discrete;
  }

  dialog[open]::backdrop {
    background: rgb(0 0 0 / 0.5);
    backdrop-filter: blur(4px);

    @starting-style {
      background: rgb(0 0 0 / 0);
      backdrop-filter: blur(0);
    }
  }
</style>
