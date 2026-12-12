<script lang="ts">
  const bars = [
    { d: "M4 10.5v3", dur: 0.7, delay: -0.8 },
    { d: "M8 7v10", dur: 1.1, delay: -0.3 },
    { d: "M12 8v8", dur: 0.9, delay: -1.6 },
    { d: "M16 4v16", dur: 1.5, delay: -0.1 },
    { d: "M20 10v4", dur: 0.5, delay: -0.5 },
  ];
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  {#each bars as { d, dur, delay }}
    <path {d} style:--dur="{dur}s" style:--delay="{delay}s" />
  {/each}
</svg>

<style>
  path {
    transform-box: fill-box;
    transform-origin: center;
    animation: bounce var(--dur) ease-in-out var(--delay) infinite alternate;
  }

  @keyframes bounce {
    0% {
      transform: scaleY(1);
    }
    35% {
      transform: scaleY(0.4);
    }
    65% {
      transform: scaleY(0.85);
    }
    100% {
      transform: scaleY(0.55);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    path {
      animation: none;
    }
  }
</style>
