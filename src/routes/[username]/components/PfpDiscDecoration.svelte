<script lang="ts">
  const { coverImageUrl }: { coverImageUrl?: string } = $props();
</script>

<div
  class="w-full aspect-square overflow-visible flex justify-center items-center"
>
  <div class="relative w-9/10 h-9/10 rotate-x-24 rotate-y-32 -rotate-z-5">
    <img
      alt="Disc by derex99 - Own work, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/Special:Redirect/page/3836116"
      src="https://upload.wikimedia.org/wikipedia/commons/0/02/CD_icon_test.svg"
      class="absolute w-full aspect-square translate-x-3/8"
    />
    <img
      alt="Cover"
      src={coverImageUrl}
      class="absolute w-full aspect-square shadow-2xl"
    />
  </div>
</div>
