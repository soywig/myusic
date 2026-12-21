<script lang="ts">
  import TextField from "#lib/components/TextField.svelte";
  import { IconAt } from "@tabler/icons-svelte-runes";
  import Section from "../Section.svelte";

  let {
    username = $bindable(),
    displayName = $bindable(),
    bio = $bindable(),
    pfpSource = $bindable(),
    canFeelLucky = $bindable(true),
  } = $props();
</script>

<Section title="Profile Info">
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div class="flex flex-col gap-4">
      <div class="flex items-end">
        <IconAt class="m-1 mr-2" stroke={1.5} />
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
      <div class="flex flex-col w-full max-w-sm">
        <label for="pfp-source" class="font-medium text-sm mr-1 mb-1.5">
          Profile Picture Source
        </label>
        <select
          id="pfp-source"
          name="pfp-source"
          bind:value={pfpSource}
          class="border border-current/30 rounded px-2.75 py-1.25 font-mono text-sm outline-none focus:ring-1 focus:ring-accent focus:border-accent"
        >
          <option value="gravatar">Gravatar</option>
          <option value="twitter">Twitter</option>
          <option value="github">GitHub</option>
          <option value="steam">Steam</option>
        </select>
      </div>
      <div class="flex w-full items-center justify-between max-w-sm">
        <label for="can-feel-lucky" class="text-sm font-medium">
          Can appear to other users randomly
        </label>
        <input
          type="checkbox"
          name="canFeelLucky"
          id="can-feel-lucky"
          class="accent-accent"
          bind:checked={canFeelLucky}
        />
      </div>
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
