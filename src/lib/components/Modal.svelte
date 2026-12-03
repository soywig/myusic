<script lang="ts">
  let { show = $bindable(), children }: { show: boolean; children: any } =
    $props();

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
  class="m-auto bg-transparent p-4 backdrop:bg-black/50 backdrop:backdrop-blur"
>
  {#if show}
    {@render children()}
  {/if}
</dialog>

<style>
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
