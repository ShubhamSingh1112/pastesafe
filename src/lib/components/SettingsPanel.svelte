<script lang="ts">
  import { X } from "@lucide/svelte";
  import { DETECTORS } from "$lib/detection";
  import { DETECTOR_CATEGORIES } from "$lib/detection/types";
  import { workspace } from "$lib/state/workspace.svelte";

  const categoryLabels: Record<(typeof DETECTOR_CATEGORIES)[number], string> = {
    personal: "Personal information",
    credentials: "Credentials",
    developer: "Developer information",
    business: "Business information",
    financial: "Financial information",
  };

  let name = $state("");
  let pattern = $state("");
  let placeholderKind = $state("CUSTOM");

  function submitRule(event: SubmitEvent) {
    event.preventDefault();
    const saved = workspace.addCustomRule({
      name,
      pattern,
      flags: "g",
      placeholderKind: placeholderKind || "CUSTOM",
      category: "credentials",
      enabled: true,
    });
    if (saved) {
      name = "";
      pattern = "";
      placeholderKind = "CUSTOM";
    }
  }
</script>

{#if workspace.settingsOpen}
  <div class="fixed inset-0 z-40 flex justify-end">
    <div
      role="presentation"
      class="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
      onclick={() => (workspace.settingsOpen = false)}
    ></div>
    <div
      id="settings-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-heading"
      class="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-line bg-surface shadow-2xl"
    >
      <div class="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <h2 id="settings-heading" class="text-sm font-semibold text-ink">
            Scanner &amp; Rule Configuration
          </h2>
          <p class="text-xs text-muted">
            Settings are stored locally in your browser via <code class="font-mono">localStorage</code>.
          </p>
        </div>
        <button
          type="button"
          class="rounded-md border border-line p-1.5 text-muted hover:text-ink"
          aria-label="Close settings"
          onclick={() => (workspace.settingsOpen = false)}
        >
          <X class="size-4" />
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-5 py-5">
        <div class="grid gap-6 md:grid-cols-2">
        <div>
          <h3 class="text-sm font-medium text-ink">Detectors</h3>
          <p class="mt-1 text-xs text-muted">
            Custom preset selection. Toggling any detector switches the active preset to Custom.
          </p>
          <div class="mt-4 space-y-4">
            {#each DETECTOR_CATEGORIES as category (category)}
              <fieldset class="rounded-lg border border-line bg-canvas/50 p-3">
                <legend class="px-1 text-xs font-semibold uppercase tracking-wide text-muted">
                  {categoryLabels[category]}
                </legend>
                <ul class="mt-1.5 space-y-2">
                  {#each DETECTORS.filter((d) => d.category === category) as detector (detector.id)}
                    <li>
                      <label class="flex cursor-pointer items-start gap-2.5 text-sm">
                        <input
                          type="checkbox"
                          class="mt-1 accent-accent"
                          checked={workspace.settings.customDetectorIds.includes(detector.id)}
                          onchange={(event) =>
                            workspace.toggleDetector(detector.id, event.currentTarget.checked)}
                        />
                        <span>
                          <span class="font-medium text-ink">{detector.label}</span>
                          <span class="block text-xs text-muted">{detector.description}</span>
                        </span>
                      </label>
                    </li>
                  {/each}
                </ul>
              </fieldset>
            {/each}
          </div>
        </div>

        <div class="space-y-6">
          <div class="rounded-lg border border-line bg-canvas/50 p-4">
            <h3 class="text-sm font-medium text-ink">Advanced scanning</h3>
            <p class="mt-1 text-xs text-muted">
              Structure-aware parsers run alongside built-in regex detectors.
            </p>
            <div class="mt-3 space-y-2.5 text-sm">
              <label class="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  class="accent-accent"
                  checked={workspace.settings.jsonAware}
                  onchange={(e) => workspace.setAdvancedFlag("jsonAware", e.currentTarget.checked)}
                />
                JSON-aware field redaction
              </label>
              <label class="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  class="accent-accent"
                  checked={workspace.settings.urlParams}
                  onchange={(e) => workspace.setAdvancedFlag("urlParams", e.currentTarget.checked)}
                />
                URL query parameter sanitization
              </label>
              <label class="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  class="accent-accent"
                  checked={workspace.settings.logPatterns}
                  onchange={(e) => workspace.setAdvancedFlag("logPatterns", e.currentTarget.checked)}
                />
                Log-style key/value sanitization
              </label>
            </div>
          </div>

          <div class="rounded-lg border border-line bg-canvas/50 p-4">
            <h3 class="text-sm font-medium text-ink">Custom regex</h3>
            <p class="mt-1 text-xs text-muted">
              Patterns run locally. Avoid catastrophic backtracking.
            </p>
            <form class="mt-3 space-y-2.5" onsubmit={submitRule}>
              <label class="block text-xs font-medium text-muted">
                Name
                <input
                  id="custom-rule-name"
                  name="ruleName"
                  class="mt-1 w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink"
                  bind:value={name}
                  required
                />
              </label>
              <label class="block text-xs font-medium text-muted">
                Pattern
                <input
                  id="custom-rule-pattern"
                  name="rulePattern"
                  class="mt-1 w-full rounded-md border border-line bg-surface px-2.5 py-1.5 font-mono text-sm text-ink"
                  bind:value={pattern}
                  placeholder="team-[a-z0-9]+"
                  required
                />
              </label>
              <label class="block text-xs font-medium text-muted">
                Placeholder
                <input
                  id="custom-rule-placeholder"
                  name="rulePlaceholder"
                  class="mt-1 w-full rounded-md border border-line bg-surface px-2.5 py-1.5 font-mono text-sm text-ink"
                  bind:value={placeholderKind}
                />
              </label>
              {#if workspace.ruleError}
                <p class="text-xs text-danger" role="alert">{workspace.ruleError}</p>
              {/if}
              <button
                type="submit"
                class="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-ink hover:opacity-95"
              >
                Add rule
              </button>
            </form>
            {#if workspace.settings.customRules.length}
              <ul class="mt-3 space-y-1.5 text-sm">
                {#each workspace.settings.customRules as rule (rule.id)}
                  <li
                    class="flex items-center justify-between gap-2 rounded-md border border-line bg-surface px-2.5 py-2"
                  >
                    <span class="min-w-0">
                      <span class="font-medium text-ink">{rule.name}</span>
                      <span class="block truncate font-mono text-xs text-muted">{rule.pattern}</span>
                    </span>
                    <button
                      type="button"
                      class="shrink-0 text-xs font-medium text-muted hover:text-danger"
                      onclick={() => workspace.removeCustomRule(rule.id)}
                    >
                      Remove
                    </button>
                  </li>
                {/each}
              </ul>
            {/if}
          </div>

          <div class="rounded-lg border border-line bg-canvas/50 p-4">
            <h3 class="text-sm font-medium text-ink">Keyboard Shortcuts</h3>
            <ul class="mt-2.5 grid grid-cols-1 gap-1.5 text-xs text-muted sm:grid-cols-2">
              <li><kbd class="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-ink">Ctrl/Cmd + Enter</kbd> Scan</li>
              <li><kbd class="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-ink">Ctrl/Cmd + Shift + C</kbd> Copy output</li>
              <li><kbd class="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-ink">Ctrl/Cmd + Z</kbd> Undo</li>
              <li><kbd class="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-ink">Ctrl/Cmd + Shift + Z</kbd> Redo</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
  </div>
{/if}
