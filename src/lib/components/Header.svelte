<script lang="ts">
  import { Lock, Monitor, Moon, Settings, Sun } from "@lucide/svelte";
  import { workspace } from "$lib/state/workspace.svelte";
  import Logo from "./Logo.svelte";

  const themes = [
    { id: "light" as const, label: "Light", icon: Sun },
    { id: "dark" as const, label: "Dark", icon: Moon },
    { id: "system" as const, label: "System", icon: Monitor },
  ];
</script>

<header class="sticky top-0 z-20 border-b border-line bg-surface/85 backdrop-blur-md">
  <div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
    <div class="flex min-w-0 items-center gap-3">
      <Logo class="size-9 shrink-0 shadow-xs" />
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <p class="text-[15px] font-semibold leading-none tracking-tight text-ink">PasteSafe</p>
          <span
            class="hidden rounded-full border border-line bg-subtle px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted sm:inline-block"
          >
            Local Only
          </span>
        </div>
        <p class="mt-1 truncate text-xs text-muted">Browser-local secret &amp; PII sanitizer</p>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <p
        class="hidden items-center gap-1.5 rounded-full border border-line bg-subtle/70 px-3 py-1 text-xs font-medium text-muted md:flex"
      >
        <Lock class="size-3 text-accent" aria-hidden="true" />
        Processed on this device
      </p>

      <div
        class="flex items-center rounded-lg border border-line bg-subtle/60 p-0.5"
        role="group"
        aria-label="Theme"
      >
        {#each themes as theme (theme.id)}
          {@const Icon = theme.icon}
          <button
            type="button"
            class="rounded-md p-1.5 transition-colors {workspace.settings.theme === theme.id
              ? 'bg-surface text-ink shadow-xs'
              : 'text-muted hover:text-ink'}"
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
        class="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium transition-colors {workspace.settingsOpen
          ? 'border-accent bg-accent-soft/50 text-ink'
          : 'bg-surface text-muted hover:text-ink'}"
        aria-label="Settings"
        aria-expanded={workspace.settingsOpen}
        aria-controls="settings-panel"
        onclick={() => (workspace.settingsOpen = !workspace.settingsOpen)}
      >
        <Settings class="size-4" />
        <span class="sr-only sm:not-sr-only">Settings</span>
        {#if workspace.settings.customRules.length > 0}
          <span class="rounded-full bg-accent px-1.5 py-0.2 text-[10px] font-semibold text-accent-ink">
            {workspace.settings.customRules.length}
          </span>
        {/if}
      </button>
    </div>
  </div>
</header>
