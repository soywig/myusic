<script lang="ts">
  import discImageUrl from "#lib/assets/disc.svg";
  const { coverImageUrl }: { coverImageUrl?: string } = $props();
</script>

<div
  class="w-full max-w-lg aspect-square mx-auto overflow-visible flex justify-center items-center"
  style={`--cover-image-url: url(${coverImageUrl}); --disc-image-url: url(${discImageUrl})`}
>
  <div
    class="relative w-17/20 h-17/20 select-none animate-disc-float"
  >
    <!-- By derex99 - Own work, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/Special:Redirect/page/3836116 -->
    <div
      class="absolute w-full aspect-square translate-x-[40%] drop-shadow-lg drop-shadow-black/60 bg-(image:--disc-image-url) bg-no-repeat bg-cover animate-disc-wobble"
    ></div>
    <div
      aria-label="Cover"
      class="absolute w-full aspect-square shadow-lg shadow-black/60 z-5 bg-cover bg-no-repeat cover-lightened rounded-lg"
    ></div>
  </div>
</div>
