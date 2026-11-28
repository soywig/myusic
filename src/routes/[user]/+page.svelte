<script lang="ts">
  import type { PageProps } from "./$types";  
  let { data }: PageProps = $props();
  let nowPlaying = $state<any>(null);

  $effect(() => {
    const source = new EventSource(`/api/user/${data.username}/now-listening`)

    source.onmessage = (event) => {
      nowPlaying = JSON.parse(event.data);
    }

    return () => source.close();
  })
</script>

<pre>{nowPlaying ? JSON.stringify(nowPlaying, null, 2) : "Nothing playing."}</pre>
<pre>{JSON.stringify(data, null, 2)}</pre>

<style>
  :root {
    color-scheme: dark;
  }
</style>
