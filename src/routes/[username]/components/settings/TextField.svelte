<script lang="ts">
  let {
    label,
    value = $bindable(),
    area = false,
    placeholder,
    class: className,
    ...rest
  }: {
    label?: string;
    name?: string;
    value?: string;
    placeholder?: string;
    area?: boolean;
    class?: string;
    [key: string]: any;
  } = $props();

  const id = $props.id();
</script>

<div class="flex flex-col w-full max-w-sm">
  {#if label}
    <label for={id} class="font-medium text-sm mr-1 mb-1.5">{label}</label>
  {/if}
  {#if !area}
    <input
      {id}
      {placeholder}
      bind:value
      class={[
        "border border-gray-300 dark:border-gray-700 rounded px-2.75 py-1.25 font-mono text-sm outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500",
        className,
      ]}
      {...rest}
    />
  {:else}
    <textarea
      {id}
      {placeholder}
      bind:value
      class={[
        "resize-none border border-gray-300 dark:border-gray-700 rounded px-2.75 py-1.25 font-sans text-sm outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500",
        className,
      ]}
      {...rest}></textarea>
  {/if}
</div>
