<script lang="ts">
  import {
    ArrowRight,
    Check,
    ClipboardPaste,
    Copy,
    Download,
    Eraser,
    Eye,
    EyeOff,
    FileCode2,
    Highlighter,
    PencilLine,
    Redo2,
    ScanSearch,
    ShieldAlert,
    ShieldCheck,
    SlidersHorizontal,
    Sparkles,
    Undo2,
  } from "@lucide/svelte";
  import { isJsonDocument } from "$lib/advanced";
  import { downloadText, sanitizedJsonPayload } from "$lib/export/download";
  import { getPreset, PRESETS } from "$lib/presets/presets";
  import { workspace } from "$lib/state/workspace.svelte";
  import type { DetectorCategory, Severity } from "$lib/detection/types";

  const categoryLabels: Record<DetectorCategory, string> = {
    personal: "Personal",
    credentials: "Credentials",
    developer: "Developer",
    business: "Business",
    financial: "Financial",
  };

  const severityStyles: Record<
    Severity,
    { badge: string; highlight: string; placeholder: string; label: string }
  > = {
    critical: {
      badge: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
      highlight:
        "border-rose-500/50 bg-rose-500/15 text-rose-900 dark:text-rose-200 hover:bg-rose-500/25",
      placeholder:
        "border-rose-500/35 bg-rose-500/12 text-rose-800 dark:text-rose-200",
      label: "Critical",
    },
    high: {
      badge: "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300",
      highlight:
        "border-amber-500/50 bg-amber-500/15 text-amber-950 dark:text-amber-200 hover:bg-amber-500/25",
      placeholder:
        "border-amber-500/35 bg-amber-500/12 text-amber-900 dark:text-amber-200",
      label: "High",
    },
    medium: {
      badge: "border-teal-600/30 bg-teal-600/10 text-teal-800 dark:text-teal-300",
      highlight:
        "border-teal-600/45 bg-teal-600/15 text-teal-950 dark:text-teal-200 hover:bg-teal-600/25",
      placeholder:
        "border-teal-600/35 bg-teal-600/12 text-teal-900 dark:text-teal-200",
      label: "Medium",
    },
    low: {
      badge: "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
      highlight:
        "border-slate-500/40 bg-slate-500/15 text-slate-900 dark:text-slate-200 hover:bg-slate-500/25",
      placeholder:
        "border-slate-500/35 bg-slate-500/12 text-slate-800 dark:text-slate-200",
      label: "Low",
    },
  };

  let pasteError = $state<string | null>(null);

  const activePreset = $derived(getPreset(workspace.settings.presetId));
  const hasHighlights = $derived(workspace.hasScanned && workspace.detections.length > 0);
  const showInspect = $derived(hasHighlights && workspace.sourceView === "inspect");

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
    downloadText(
      "pastesafe.json",
      sanitizedJsonPayload(workspace.outputText, workspace.detections, workspace.activeReplacements),
      "application/json;charset=utf-8",
    );
  }

  function formatCount(value: number): string {
    return new Intl.NumberFormat().format(value);
  }

  function maskSecret(value: string): string {
    if (value.length <= 4) return "••••";
    return `${value.slice(0, 2)}${"•".repeat(Math.min(12, value.length - 2))}`;
  }
</script>

<main class="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
  <section class="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6" aria-label="Overview">
    <div class="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <div class="max-w-2xl space-y-2">
        <p class="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent-soft/50 px-2.5 py-0.5 text-xs font-medium text-ink">
          <ShieldCheck class="size-3.5 text-accent" aria-hidden="true" />
          100% Client-Side · Zero Network Uploads · Deterministic Scan
        </p>
        <h1 class="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          Sanitize text before you share it
        </h1>
        <p class="text-sm leading-relaxed text-muted">
          Paste AI prompts, stack traces, <code class="font-mono text-xs">.env</code> snippets, JSON payloads, or support tickets to
          detect and redact secrets and PII locally on this device. Automated matching can miss
          unusual secrets—always review matches before sharing.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:max-w-xl">
        <div class="rounded-xl border border-line bg-canvas/70 p-3">
          <p class="text-xs font-semibold text-ink">1. Paste locally</p>
          <p class="mt-0.5 text-xs text-muted">Text stays in browser memory; CSP blocks network calls.</p>
        </div>
        <div class="rounded-xl border border-line bg-canvas/70 p-3">
          <p class="text-xs font-semibold text-ink">2. Inspect highlights</p>
          <p class="mt-0.5 text-xs text-muted">Severity-coded matches for keys, JWTs, emails, cards &amp; IPs.</p>
        </div>
        <div class="rounded-xl border border-line bg-canvas/70 p-3">
          <p class="text-xs font-semibold text-ink">3. Copy safe output</p>
          <p class="mt-0.5 text-xs text-muted">Consistent tags like <code class="font-mono">[API_KEY_1]</code> keep context intact.</p>
        </div>
      </div>
    </div>
  </section>

  <section
    class="flex flex-col gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:justify-between"
    aria-label="Scanning preset"
  >
    <div class="flex flex-wrap items-center gap-3">
      <label for="preset-select" class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
        <SlidersHorizontal class="size-3.5 text-accent" aria-hidden="true" />
        Preset
      </label>
      <select
        id="preset-select"
        name="preset"
        class="rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-sm font-medium text-ink"
        value={workspace.settings.presetId}
        onchange={(event) =>
          workspace.setPreset(event.currentTarget.value as typeof workspace.settings.presetId)}
      >
        {#each PRESETS as preset (preset.id)}
          <option value={preset.id}>{preset.label}</option>
        {/each}
      </select>
      <p class="text-xs text-muted">{activePreset.description}</p>
    </div>
    <button
      type="button"
      class="self-start text-xs font-medium text-accent hover:underline sm:self-auto"
      onclick={() => (workspace.settingsOpen = !workspace.settingsOpen)}
    >
      Customize detectors &amp; regex ({workspace.settings.presetId === "custom"
        ? workspace.settings.customDetectorIds.length
        : activePreset.detectorIds.length} active)
    </button>
  </section>

  <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
    <section
      class="flex flex-col rounded-xl border border-line bg-surface shadow-xs"
      aria-labelledby="input-heading"
    >
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div class="flex items-center gap-2">
          <h2 id="input-heading" class="text-sm font-semibold text-ink">Source text</h2>
          <span class="rounded-full bg-subtle px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted">
            {formatCount(workspace.characterCount)} chars
          </span>
        </div>

        {#if hasHighlights}
          <div
            class="flex items-center rounded-lg border border-line bg-subtle/60 p-0.5 text-xs"
            role="group"
            aria-label="Source view"
          >
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors {workspace.sourceView === 'write'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink'}"
              onclick={() => workspace.setSourceView("write")}
            >
              <PencilLine class="size-3.5" />
              Write
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors {workspace.sourceView === 'inspect'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink'}"
              onclick={() => workspace.setSourceView("inspect")}
            >
              <Highlighter class="size-3.5" />
              Highlights ({formatCount(workspace.detectionCount)})
            </button>
          </div>
        {/if}
      </div>

      <div class="flex flex-wrap items-center gap-2 border-b border-line bg-canvas/40 px-4 py-2.5">
        <button type="button" class="btn" onclick={paste}>
          <ClipboardPaste class="size-4" /> Paste
        </button>
        <button type="button" class="btn" onclick={() => workspace.loadExample()}>
          <Sparkles class="size-4 text-accent" /> Load example
        </button>
        <button type="button" class="btn" disabled={!workspace.input} onclick={clear}>
          <Eraser class="size-4" /> Clear
        </button>
        <button type="button" class="btn-primary ml-auto" onclick={() => workspace.scan()}>
          <ScanSearch class="size-4" /> Scan
        </button>
      </div>

      {#if pasteError}
        <p class="border-b border-line bg-rose-500/10 px-4 py-2 text-xs text-danger" role="alert">
          {pasteError}
        </p>
      {/if}

      {#if showInspect}
        <div
          class="min-h-64 max-h-[28rem] flex-1 overflow-y-auto whitespace-pre-wrap [overflow-wrap:anywhere] px-4 py-3 font-mono text-[13px] leading-6 text-ink lg:min-h-80"
        >
          {#each workspace.inputSegments as segment, index (index)}
            {#if segment.kind === "text"}
              {segment.text}
            {:else}
              <button
                type="button"
                class="inline max-w-full rounded border px-1 py-0.5 text-left font-mono text-[13px] leading-5 [overflow-wrap:anywhere] transition-all {segment.selected
                  ? severityStyles[segment.detection.severity].highlight
                  : 'border-line bg-subtle/80 text-muted line-through opacity-70'} {workspace.activeDetectionId ===
                segment.detection.id
                  ? 'ring-2 ring-accent'
                  : ''}"
                title="{segment.detection.label} ({segment.detection.severity}) — Click to {segment.selected
                  ? 'exclude'
                  : 'include'}"
                aria-pressed={segment.selected}
                onmouseenter={() => workspace.setActiveDetection(segment.detection.id)}
                onmouseleave={() => workspace.setActiveDetection(null)}
                onclick={() => workspace.toggleSelected(segment.detection.id)}
              >
                {segment.text}
              </button>
            {/if}
          {/each}
        </div>
      {:else}
        <label class="sr-only" for="source-text">Text to scan</label>
        <textarea
          id="source-text"
          class="min-h-64 w-full flex-1 resize-y bg-transparent px-4 py-3 font-mono text-[13px] leading-6 text-ink placeholder:text-muted/70 focus:outline-none lg:min-h-80"
          placeholder="Paste logs, prompts, tickets or source here."
          value={workspace.input}
          oninput={(event) => workspace.setInput(event.currentTarget.value)}
          spellcheck="false"
        ></textarea>
      {/if}

      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-xs text-muted">
        <p class="tabular-nums">
          {formatCount(workspace.characterCount)} characters
          {#if workspace.lineCount > 0}
            · {formatCount(workspace.lineCount)} {workspace.lineCount === 1 ? "line" : "lines"}
          {/if}
        </p>
        {#if workspace.stale}
          <p class="font-medium text-warn" role="status">
            Text changed. Scan again to refresh detections.
          </p>
        {:else if showInspect}
          <p>Click any highlighted match to include or exclude it.</p>
        {/if}
      </div>
    </section>

    <section
      class="flex flex-col rounded-xl border border-line bg-surface shadow-xs"
      aria-labelledby="output-heading"
    >
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div class="flex items-center gap-2">
          <h2 id="output-heading" class="text-sm font-semibold text-ink">Sanitized output</h2>
          {#if workspace.hasScanned && workspace.selectedCount > 0}
            <span class="rounded-full border border-accent/30 bg-accent-soft/60 px-2 py-0.5 text-[11px] font-medium tabular-nums text-ink">
              {formatCount(workspace.selectedCount)} redacted
            </span>
          {/if}
          {#if workspace.outputText && isJsonDocument(workspace.outputText)}
            <span class="inline-flex items-center gap-1 rounded-full border border-line bg-subtle px-2 py-0.5 text-[11px] font-medium text-muted">
              <FileCode2 class="size-3 text-accent" aria-hidden="true" />
              Valid JSON
            </span>
          {/if}
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2 border-b border-line bg-canvas/40 px-4 py-2.5">
        <button type="button" class="btn" disabled={!workspace.canUndo} onclick={() => workspace.undo()}>
          <Undo2 class="size-4" /> Undo
        </button>
        <button type="button" class="btn" disabled={!workspace.canRedo} onclick={() => workspace.redo()}>
          <Redo2 class="size-4" /> Redo
        </button>
        <div class="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            class="btn-primary"
            disabled={!workspace.outputText}
            onclick={() => workspace.copyOutput()}
          >
            {#if workspace.copyState === "copied"}
              <Check class="size-4" /> Copied
            {:else}
              <Copy class="size-4" /> {workspace.copyState === "failed" ? "Copy failed" : "Copy"}
            {/if}
          </button>
          <button type="button" class="btn" disabled={!workspace.outputText} onclick={downloadTxt}>
            <Download class="size-4" /> TXT
          </button>
          <button type="button" class="btn" disabled={!workspace.outputText} onclick={downloadJson}>
            <Download class="size-4" /> JSON
          </button>
        </div>
      </div>

      <div
        class="min-h-64 max-h-[28rem] flex-1 overflow-y-auto whitespace-pre-wrap [overflow-wrap:anywhere] px-4 py-3 font-mono text-[13px] leading-6 text-ink lg:min-h-80"
        aria-live="polite"
      >
        {#if !workspace.outputText}
          <span class="text-muted">Scan and sanitize to see redacted text here.</span>
        {:else if workspace.hasScanned && !workspace.stale}
          {#each workspace.outputSegments as segment, index (index)}
            {#if segment.kind === "text"}
              {segment.text}
            {:else}
              <span
                role="presentation"
                class="inline-block rounded border px-1.5 py-0.5 font-mono text-[12px] font-semibold leading-4 {severityStyles[
                  segment.detection.severity
                ].placeholder} {workspace.activeDetectionId === segment.detection.id
                  ? 'ring-2 ring-accent'
                  : ''}"
                title="{segment.detection.label} placeholder"
                onmouseenter={() => workspace.setActiveDetection(segment.detection.id)}
                onmouseleave={() => workspace.setActiveDetection(null)}
              >
                {segment.text}
              </span>
            {/if}
          {/each}
        {:else}
          {workspace.outputText}
        {/if}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-xs text-muted">
        <p class="tabular-nums">
          {#if workspace.outputText}
            {formatCount(workspace.outputText.length)} output chars ·
            {formatCount(workspace.activeReplacements.length)}
            {workspace.activeReplacements.length === 1 ? "placeholder" : "placeholders"}
          {:else}
            Placeholders reuse consistent IDs per value
          {/if}
        </p>
        {#if workspace.outputText && isJsonDocument(workspace.outputText)}
          <p class="font-medium text-accent">Output is valid JSON.</p>
        {/if}
      </div>
    </section>
  </div>

  {#if workspace.hasScanned}
    <section
      class="space-y-3 rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
      aria-labelledby="detections-heading"
    >
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h2 id="detections-heading" class="text-sm font-semibold text-ink">Detections</h2>
            {#each (["critical", "high", "medium", "low"] as const) as sev (sev)}
              {#if (workspace.severityCounts.get(sev) ?? 0) > 0}
                <span
                  class="rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums {severityStyles[sev]
                    .badge}"
                >
                  {workspace.severityCounts.get(sev) ?? 0} {severityStyles[sev].label}
                </span>
              {/if}
            {/each}
          </div>
          <p class="text-xs text-muted tabular-nums" aria-live="polite">
            {formatCount(workspace.detectionCount)}
            {workspace.detectionCount === 1 ? "match" : "matches"}
            {#each [...workspace.categoryCounts.entries()] as [category, count] (category)}
              · {count} {categoryLabels[category as DetectorCategory]}
            {/each}
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          {#if workspace.detections.length > 0}
            <button
              type="button"
              class="btn"
              aria-pressed={workspace.maskValues}
              onclick={() => workspace.toggleMaskValues()}
            >
              {#if workspace.maskValues}
                <Eye class="size-4" /> Show values
              {:else}
                <EyeOff class="size-4" /> Mask values
              {/if}
            </button>
          {/if}
          <button type="button" class="btn" onclick={() => workspace.selectAll()}>Select all</button>
          <button type="button" class="btn" onclick={() => workspace.selectNone()}>Exclude all</button>
          <button type="button" class="btn-primary" onclick={() => workspace.sanitize()}>
            <ShieldAlert class="size-4" />
            Sanitize selected ({formatCount(workspace.selectedCount)})
          </button>
        </div>
      </div>

      {#if workspace.detections.length === 0}
        <p class="rounded-lg border border-line bg-canvas/60 px-3.5 py-4 text-sm text-muted">
          No matches for the current preset. That does not mean the text is safe to share.
        </p>
      {:else}
        <div class="flex flex-wrap gap-2">
          {#each Object.entries(categoryLabels) as [category, label] (category)}
            {#if workspace.categoryCounts.get(category)}
              <button
                type="button"
                class="btn text-xs"
                onclick={() => workspace.selectCategory(category as DetectorCategory, true)}
              >
                Redact {label}
              </button>
            {/if}
          {/each}
        </div>

        <ul class="divide-y divide-line overflow-hidden rounded-lg border border-line bg-canvas/35">
          {#each workspace.detections as detection (detection.id)}
            <li
              class="flex items-start gap-3 px-3.5 py-3 transition-colors {workspace.activeDetectionId ===
              detection.id
                ? 'bg-accent-soft/35'
                : 'hover:bg-subtle/40'}"
              onmouseenter={() => workspace.setActiveDetection(detection.id)}
              onmouseleave={() => workspace.setActiveDetection(null)}
            >
              <input
                type="checkbox"
                class="mt-1 accent-accent"
                checked={workspace.selectedIds.includes(detection.id)}
                aria-label="Include {detection.label} match"
                onchange={() => workspace.toggleSelected(detection.id)}
              />
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2 text-sm">
                  <span class="font-medium text-ink">{detection.label}</span>
                  <span
                    class="rounded-full border px-2 py-0.5 text-[11px] font-medium {severityStyles[
                      detection.severity
                    ].badge}"
                  >
                    {severityStyles[detection.severity].label}
                  </span>
                  <span class="rounded border border-line bg-surface px-1.5 py-0.5 text-[11px] text-muted">
                    {categoryLabels[detection.category]}
                  </span>
                  <span class="text-xs text-muted">{detection.confidence} confidence</span>
                </div>
                <div class="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[12px]">
                  <span
                    class="max-w-full truncate rounded border border-line bg-surface px-2 py-0.5 text-muted"
                    title={workspace.maskValues ? "Masked value" : detection.value}
                  >
                    {workspace.maskValues ? maskSecret(detection.value) : detection.value}
                  </span>
                  {#if workspace.selectedIds.includes(detection.id) && workspace.replacementMap.get(detection.id)}
                    <ArrowRight class="size-3.5 shrink-0 text-muted" aria-hidden="true" />
                    <span
                      class="rounded border px-2 py-0.5 font-semibold {severityStyles[
                        detection.severity
                      ].placeholder}"
                    >
                      {workspace.replacementMap.get(detection.id)}
                    </span>
                  {:else}
                    <span class="text-xs italic text-muted">Excluded (kept unchanged)</span>
                  {/if}
                </div>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}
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
    padding: 0.38rem 0.7rem;
    font-size: 0.8125rem;
    font-weight: 500;
    transition: background-color 120ms ease, border-color 120ms ease, opacity 120ms ease;
    cursor: pointer;
  }
  :global(.btn:hover:not(:disabled)) {
    background: var(--color-subtle);
  }
  :global(.btn:disabled) {
    opacity: 0.45;
    cursor: not-allowed;
  }
  :global(.btn-primary) {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    border: 1px solid transparent;
    background: var(--color-accent);
    color: var(--color-accent-ink);
    border-radius: 0.5rem;
    padding: 0.38rem 0.8rem;
    font-size: 0.8125rem;
    font-weight: 600;
    transition: opacity 120ms ease;
    cursor: pointer;
  }
  :global(.btn-primary:hover:not(:disabled)) {
    opacity: 0.92;
  }
  :global(.btn-primary:disabled) {
    border-color: var(--color-line);
    background: var(--color-subtle);
    color: var(--color-muted);
    opacity: 0.7;
    cursor: not-allowed;
  }
</style>
