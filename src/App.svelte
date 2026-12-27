<script lang="ts">
  import Footer from "$lib/components/Footer.svelte";
  import Header from "$lib/components/Header.svelte";
  import SettingsPanel from "$lib/components/SettingsPanel.svelte";
  import Workspace from "$lib/components/Workspace.svelte";
  import { watchSystemTheme } from "$lib/settings/storage";
  import { workspace } from "$lib/state/workspace.svelte";

  $effect(() => {
    return watchSystemTheme(() => workspace.syncSystemTheme());
  });

  function onKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && workspace.settingsOpen) {
      event.preventDefault();
      workspace.settingsOpen = false;
      return;
    }
    const meta = event.metaKey || event.ctrlKey;
    if (!meta) return;
    const target = event.target as HTMLElement | null;
    const inField = target?.matches("textarea, input, select");

    if (event.key === "Enter") {
      event.preventDefault();
      workspace.scan();
      return;
    }
    if (event.key.toLowerCase() === "c" && event.shiftKey) {
      event.preventDefault();
      void workspace.copyOutput();
      return;
    }
    if (event.key.toLowerCase() === "z" && event.shiftKey) {
      event.preventDefault();
      workspace.redo();
      return;
    }
    if (event.key.toLowerCase() === "z" && !inField) {
      event.preventDefault();
      workspace.undo();
    }
    if (event.key.toLowerCase() === "y" && !inField) {
      event.preventDefault();
      workspace.redo();
    }
  }

  function skipToEditor() {
    workspace.setSourceView("write");
  }
</script>

<svelte:window onkeydown={onKeydown} />

<a
  class="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:shadow-md"
  href="#source-text"
  onclick={skipToEditor}>Skip to editor</a
>
<Header />
<SettingsPanel />
<Workspace />
<Footer />
