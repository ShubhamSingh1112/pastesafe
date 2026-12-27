<script lang="ts">
  import { Monitor, Moon, Settings, Sun } from "@lucide/svelte";
  import { workspace } from "$lib/state/workspace.svelte";

  const themes = [
    { id: "light" as const, label: "Light", icon: Sun },
    { id: "dark" as const, label: "Dark", icon: Moon },
    { id: "system" as const, label: "System", icon: Monitor },
  ];
</script>

<header class="border-b border-line bg-surface/80 backdrop-blur-md sticky top-0 z-20">
  <div class="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
    <div class="flex items-center gap-2.5 min-w-0">
      <span class="flex size-8 items-center justify-center rounded-lg bg-accent text-canvas" aria-hidden="true">
        <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M7 7.5h6.5L17 11v6.5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-8a2 2 0 0 1 2-2Z" />
          <path d="M13.5 7.5V11H17" />
          <path d="M9 14h6M9 16.5h3.5" stroke-linecap="round" />
        </svg>
      </span>
      <div class="min-w-0">
        <p class="font-medium leading-none tracking-tight">PasteSafe</p>
        <p class="mt-1 text-xs text-muted">Local text sanitizer</p>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <p class="hidden sm:flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs text-muted">
        <span class="size-1.5 rounded-full bg-accent" aria-hidden="true"></span>
        Processed on this device
      </p>

      <div class="flex items-center rounded-lg border border-line p-0.5" role="group" aria-label="Theme">
        {#each themes as theme (theme.id)}
          {@const Icon = theme.icon}
          <button
            type="button"
            class="rounded-md p-1.5 text-muted hover:text-ink {workspace.settings.theme === theme.id
              ? 'bg-canvas text-ink'
              : ''}"
            aria-pressed={workspace.settings.theme === theme.id}
            aria-label="{theme.label} theme"
            onclick={() => workspace.setTheme(theme.id)}
          >
            <Icon class="size-4" />
          </button>
        {/each}
      </div>

      <button
        type="button"
        class="rounded-lg border border-line p-2 text-muted hover:text-ink"
        aria-expanded={workspace.settingsOpen}
        aria-controls="settings-panel"
        onclick={() => (workspace.settingsOpen = !workspace.settingsOpen)}
      >
        <Settings class="size-4" />
        <span class="sr-only">Settings</span>
      </button>
    </div>
  </div>
</header>
