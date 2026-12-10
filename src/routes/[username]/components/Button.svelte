<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  let {
    variant = "secondary",
    icon,
    children,
    class: className,
    ...rest
  }: {
    variant?: "primary" | "secondary" | "danger";
    icon?: string;
    children?: Snippet;
  } & HTMLButtonAttributes = $props();

  const styles = {
    primary:
      "bg-accent hover:bg-accent/90 text-white transition-colors",
    secondary: "border border-current/30",
    danger: "bg-red-600 hover:bg-red-700 text-red-50 transition-colors",
  };
</script>

<button
  {...rest}
  class="{styles[variant]} cursor-pointer {icon
    ? 'px-3 py-0.75'
    : 'px-3 py-1.5'} text-sm rounded flex items-center justify-center text-center {className}"
>
  {#if icon}
    <span class="material-symbols-outlined mr-2">{icon}</span>
  {/if}
  {@render children?.()}
</button>
