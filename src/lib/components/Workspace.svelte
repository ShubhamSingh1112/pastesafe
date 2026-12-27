<script lang="ts">
  import {
    ClipboardPaste,
    Copy,
    Download,
    Eraser,
    Redo2,
    ScanSearch,
    Undo2,
  } from "@lucide/svelte";
  import { isJsonDocument } from "$lib/advanced";
  import { downloadText, sanitizedJsonPayload } from "$lib/export/download";
  import { PRESETS } from "$lib/presets/presets";
  import { workspace } from "$lib/state/workspace.svelte";
  import type { DetectorCategory } from "$lib/detection/types";

  const categoryLabels: Record<DetectorCategory, string> = {
    personal: "Personal",
    credentials: "Credentials",
    developer: "Developer",
    business: "Business",
    financial: "Financial",
  };

  let pasteError = $state<string | null>(null);

  async function paste() {
    pasteError = null;
    try {
      await workspace.pasteFromClipboard();
    } catch {
      pasteError = "Clipboard paste needs browser permission. Use Ctrl/Cmd+V in the editor instead.";
    }
  }

  function clear() {
    if (workspace.input && !window.confirm("Clear the current text?")) return;
    workspace.clearInput();
  }

  function downloadTxt() {
    downloadText("pastesafe.txt", workspace.outputText, "text/plain;charset=utf-8");
  }

  function downloadJson() {
    const replacements = workspace.replacements.length
      ? workspace.replacements
      : workspace.preview.replacements;
    downloadText(
      "pastesafe.json",
      sanitizedJsonPayload(workspace.outputText, workspace.detections, replacements),
      "application/json;charset=utf-8",
    );
  }

  function formatCount(value: number): string {
    return new Intl.NumberFormat().format(value);
  }
</script>

<main class="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
  <div>
    <h1 class="text-xl font-medium tracking-tight">Sanitize text before you share it</h1>
    <p class="mt-1 max-w-2xl text-sm text-muted">
      PasteSafe looks for common personal data, secrets and identifiers on this device. It does not
      catch every secret and is not a guarantee of safety.
    </p>
  </div>

  <section class="space-y-3" aria-labelledby="input-heading">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 id="input-heading" class="text-sm font-medium">Source text</h2>
      <label class="flex items-center gap-2 text-sm text-muted">
        Preset
        <select
          class="rounded-md border border-line bg-surface px-2 py-1 text-ink"
          value={workspace.settings.presetId}
          onchange={(event) => workspace.setPreset(event.currentTarget.value as typeof workspace.settings.presetId)}
        >
          {#each PRESETS as preset (preset.id)}
            <option value={preset.id}>{preset.label}</option>
          {/each}
        </select>
      </label>
    </div>

    <div class="flex flex-wrap gap-2">
      <button type="button" class="btn" onclick={paste}>
        <ClipboardPaste class="size-4" /> Paste
      </button>
      <button type="button" class="btn" onclick={() => workspace.loadExample()}>Load example</button>
      <button type="button" class="btn" onclick={clear}>
        <Eraser class="size-4" /> Clear
      </button>
      <button type="button" class="btn-primary ml-auto" onclick={() => workspace.scan()}>
        <ScanSearch class="size-4" /> Scan
      </button>
    </div>
    {#if pasteError}
      <p class="text-xs text-danger" role="alert">{pasteError}</p>
    {/if}

    <label class="sr-only" for="source-text">Text to scan</label>
    <textarea
      id="source-text"
      class="min-h-48 w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 font-mono text-[13px] leading-6 text-ink"
      placeholder="Paste logs, prompts, tickets or source here."
      value={workspace.input}
      oninput={(event) => workspace.setInput(event.currentTarget.value)}
      spellcheck="false"
    ></textarea>
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
      <p>{formatCount(workspace.characterCount)} characters</p>
      {#if workspace.stale}
        <p role="status">Text changed. Scan again to refresh detections.</p>
      {/if}
    </div>
  </section>

  {#if workspace.hasScanned}
    <section class="space-y-3" aria-labelledby="detections-heading">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="detections-heading" class="text-sm font-medium">Detections</h2>
          <p class="text-xs text-muted" aria-live="polite">
            {formatCount(workspace.detectionCount)} matches
            {#each [...workspace.categoryCounts.entries()] as [category, count] (category)}
              · {count} {categoryLabels[category as DetectorCategory]}
            {/each}
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn" onclick={() => workspace.selectAll()}>Select all</button>
          <button type="button" class="btn" onclick={() => workspace.selectNone()}>Exclude all</button>
          <button type="button" class="btn-primary" onclick={() => workspace.sanitize()}>
            Sanitize selected ({formatCount(workspace.selectedCount)})
          </button>
        </div>
      </div>

      {#if workspace.detections.length === 0}
        <p class="rounded-lg border border-line bg-surface px-3 py-4 text-sm text-muted">
          No matches for the current preset. That does not mean the text is safe to share.
        </p>
      {:else}
        <div class="flex flex-wrap gap-2">
          {#each Object.entries(categoryLabels) as [category, label] (category)}
            {#if workspace.categoryCounts.get(category)}
              <button
                type="button"
                class="btn"
                onclick={() => workspace.selectCategory(category as DetectorCategory, true)}
              >
                Redact {label}
              </button>
            {/if}
          {/each}
        </div>
        <ul class="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {#each workspace.detections as detection (detection.id)}
            <li class="flex items-start gap-3 px-3 py-2.5">
              <input
                type="checkbox"
                class="mt-1"
                checked={workspace.selectedIds.includes(detection.id)}
                aria-label="Include {detection.label} match"
                onchange={() => workspace.toggleSelected(detection.id)}
              />
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2 text-sm">
                  <span class="font-medium">{detection.label}</span>
                  <span class="text-xs text-muted">{categoryLabels[detection.category]}</span>
                  <span class="text-xs text-muted">{detection.confidence} confidence</span>
                  <span class="text-xs text-muted">{detection.severity}</span>
                </div>
                <p class="mt-1 truncate font-mono text-[13px] text-muted" title={detection.value}>
                  {detection.value}
                </p>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}

  <section class="space-y-3" aria-labelledby="output-heading">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 id="output-heading" class="text-sm font-medium">Sanitized output</h2>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn" disabled={!workspace.canUndo} onclick={() => workspace.undo()}>
          <Undo2 class="size-4" /> Undo
        </button>
        <button type="button" class="btn" disabled={!workspace.canRedo} onclick={() => workspace.redo()}>
          <Redo2 class="size-4" /> Redo
        </button>
        <button type="button" class="btn" disabled={!workspace.outputText} onclick={() => workspace.copyOutput()}>
          <Copy class="size-4" />
          {workspace.copyState === "copied" ? "Copied" : workspace.copyState === "failed" ? "Copy failed" : "Copy"}
        </button>
        <button type="button" class="btn" disabled={!workspace.outputText} onclick={downloadTxt}>
          <Download class="size-4" /> TXT
        </button>
        <button
          type="button"
          class="btn"
          disabled={!workspace.outputText}
          onclick={downloadJson}
        >
          <Download class="size-4" /> JSON
        </button>
      </div>
    </div>
    <pre
      class="min-h-40 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-line bg-surface px-3 py-2.5 font-mono text-[13px] leading-6"
      aria-live="polite">{workspace.outputText || "Scan and sanitize to see redacted text here."}</pre>
    {#if workspace.outputText && isJsonDocument(workspace.outputText)}
      <p class="text-xs text-muted">Output is valid JSON.</p>
    {/if}
  </section>

  <p class="pb-8 text-xs text-muted">
    Automated detection can miss secrets and can flag harmless text. Review matches before sharing.
    PasteSafe never sends your source text to a server.
  </p>
</main>

<style>
  :global(.btn) {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    border: 1px solid var(--color-line);
    background: var(--color-surface);
    color: var(--color-ink);
    border-radius: 0.5rem;
    padding: 0.4rem 0.7rem;
    font-size: 0.875rem;
  }
  :global(.btn:disabled) {
    opacity: 0.45;
  }
  :global(.btn-primary) {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    border: 1px solid transparent;
    background: var(--color-ink);
    color: var(--color-canvas);
    border-radius: 0.5rem;
    padding: 0.4rem 0.75rem;
    font-size: 0.875rem;
  }
</style>
