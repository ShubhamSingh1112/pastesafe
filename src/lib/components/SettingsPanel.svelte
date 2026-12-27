<script lang="ts">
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
  <section
    id="settings-panel"
    class="border-b border-line bg-surface"
    aria-label="Settings"
  >
    <div class="mx-auto grid max-w-5xl gap-6 px-4 py-5 md:grid-cols-2">
      <div>
        <h2 class="text-sm font-medium">Detectors</h2>
        <p class="mt-1 text-xs text-muted">
          Custom preset selection. Other presets ignore this list.
        </p>
        <div class="mt-3 space-y-3">
          {#each DETECTOR_CATEGORIES as category (category)}
            <fieldset>
              <legend class="text-xs font-medium uppercase tracking-wide text-muted">
                {categoryLabels[category]}
              </legend>
              <ul class="mt-1.5 space-y-1">
                {#each DETECTORS.filter((d) => d.category === category) as detector (detector.id)}
                  <li>
                    <label class="flex items-start gap-2 text-sm">
                      <input
                        type="checkbox"
                        class="mt-1"
                        checked={workspace.settings.customDetectorIds.includes(detector.id)}
                        onchange={(event) =>
                          workspace.toggleDetector(detector.id, event.currentTarget.checked)}
                      />
                      <span>
                        {detector.label}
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

      <div class="space-y-5">
        <div>
          <h2 class="text-sm font-medium">Advanced scanning</h2>
          <div class="mt-2 space-y-2 text-sm">
            <label class="flex items-center gap-2">
              <input
                type="checkbox"
                checked={workspace.settings.jsonAware}
                onchange={(e) => workspace.setAdvancedFlag("jsonAware", e.currentTarget.checked)}
              />
              JSON-aware field redaction
            </label>
            <label class="flex items-center gap-2">
              <input
                type="checkbox"
                checked={workspace.settings.urlParams}
                onchange={(e) => workspace.setAdvancedFlag("urlParams", e.currentTarget.checked)}
              />
              URL query parameter sanitization
            </label>
            <label class="flex items-center gap-2">
              <input
                type="checkbox"
                checked={workspace.settings.logPatterns}
                onchange={(e) => workspace.setAdvancedFlag("logPatterns", e.currentTarget.checked)}
              />
              Log-style key/value sanitization
            </label>
          </div>
        </div>

        <div>
          <h2 class="text-sm font-medium">Custom regex</h2>
          <p class="mt-1 text-xs text-muted">
            Patterns run locally. Avoid catastrophic backtracking.
          </p>
          <form class="mt-3 space-y-2" onsubmit={submitRule}>
            <label class="block text-xs text-muted">
              Name
              <input
                class="mt-1 w-full rounded-md border border-line bg-canvas px-2 py-1.5 text-sm text-ink"
                bind:value={name}
                required
              />
            </label>
            <label class="block text-xs text-muted">
              Pattern
              <input
                class="mt-1 w-full rounded-md border border-line bg-canvas px-2 py-1.5 font-mono text-sm text-ink"
                bind:value={pattern}
                placeholder="team-[a-z0-9]+"
                required
              />
            </label>
            <label class="block text-xs text-muted">
              Placeholder
              <input
                class="mt-1 w-full rounded-md border border-line bg-canvas px-2 py-1.5 font-mono text-sm text-ink"
                bind:value={placeholderKind}
              />
            </label>
            {#if workspace.ruleError}
              <p class="text-xs text-danger" role="alert">{workspace.ruleError}</p>
            {/if}
            <button
              type="submit"
              class="rounded-md bg-ink px-3 py-1.5 text-sm text-canvas"
            >
              Add rule
            </button>
          </form>
          {#if workspace.settings.customRules.length}
            <ul class="mt-3 space-y-1 text-sm">
              {#each workspace.settings.customRules as rule (rule.id)}
                <li class="flex items-center justify-between gap-2 rounded-md border border-line px-2 py-1.5">
                  <span>
                    {rule.name}
                    <span class="block font-mono text-xs text-muted">{rule.pattern}</span>
                  </span>
                  <button
                    type="button"
                    class="text-xs text-muted hover:text-danger"
                    onclick={() => workspace.removeCustomRule(rule.id)}
                  >
                    Remove
                  </button>
                </li>
              {/each}
            </ul>
          {/if}
        </div>

        <div>
          <h2 class="text-sm font-medium">Shortcuts</h2>
          <ul class="mt-2 space-y-1 text-xs text-muted">
            <li><kbd class="font-mono">Ctrl/Cmd + Enter</kbd> Scan</li>
            <li><kbd class="font-mono">Ctrl/Cmd + Shift + C</kbd> Copy sanitized text</li>
            <li><kbd class="font-mono">Ctrl/Cmd + Z</kbd> Undo</li>
            <li><kbd class="font-mono">Ctrl/Cmd + Shift + Z</kbd> Redo</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
{/if}
