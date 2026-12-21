<script>
  const { error } = $props();
</script>

<div
  class="flex flex-col gap-2 p-8 sm:p-16 md:p-32 justify-center w-full max-w-360 h-dvh mx-auto"
>
  <h1 class="text-9xl font-extrabold font-stretch-expanded">{error.status}</h1>
  <p class="uppercase font-mono text-current/80">
    {error.message}
  </p>
</div>
