<script lang="ts">
  import Header from "$lib/components/Header.svelte";
  import SettingsPanel from "$lib/components/SettingsPanel.svelte";
  import Workspace from "$lib/components/Workspace.svelte";
  import { workspace } from "$lib/state/workspace.svelte";

  function onKeydown(event: KeyboardEvent) {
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
</script>

<svelte:window onkeydown={onKeydown} />

<a
  class="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2"
  href="#source-text">Skip to editor</a
>
<Header />
<SettingsPanel />
<Workspace />
