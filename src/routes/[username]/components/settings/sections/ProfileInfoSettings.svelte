<script lang="ts">
  import Section from "../Section.svelte";
  import TextField from "../TextField.svelte";

  let {
    username = $bindable(),
    displayName = $bindable(),
    bio = $bindable(),
  } = $props();
</script>

<Section title="Profile Info">
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div class="flex flex-col gap-4">
      <div class="flex items-end">
        <span class="material-symbols-outlined m-1 mr-2">alternate_email</span>
        <TextField
          label="Username"
          name="username"
          spellcheck={false}
          bind:value={username}
        />
      </div>

      <TextField
        label="Display Name"
        name="display-name"
        placeholder={username ?? ""}
        spellcheck={false}
        bind:value={displayName}
      />
    </div>
    <TextField
      label="Bio"
      name="bio"
      placeholder="Tell everyone about yourself…"
      area={true}
      class="font-sans h-full flex-1"
      rows={4}
      bind:value={bio}
    />
  </div>
</Section>
