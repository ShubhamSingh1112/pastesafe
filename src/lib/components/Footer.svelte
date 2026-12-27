<script lang="ts">
  import { ShieldCheck, WifiOff } from "@lucide/svelte";
  import Logo from "./Logo.svelte";
</script>

<footer class="mt-auto border-t border-line bg-surface/60">
  <div class="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
    <div class="grid gap-6 md:grid-cols-3">
      <div class="space-y-2.5">
        <div class="flex items-center gap-2.5">
          <Logo class="size-7 shrink-0" />
          <div>
            <p class="text-sm font-semibold tracking-tight text-ink">PasteSafe</p>
            <p class="text-xs text-muted">Client-side secret &amp; PII sanitizer</p>
          </div>
        </div>
        <p class="text-xs leading-relaxed text-muted">
          Built for safely scrubbing AI prompts, stack traces, support tickets, and configuration
          snippets before sharing externally.
        </p>
      </div>

      <div class="space-y-2">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-muted">Privacy Architecture</h2>
        <ul class="space-y-1.5 text-xs text-muted">
          <li class="flex items-center gap-2">
            <WifiOff class="size-3.5 shrink-0 text-accent" />
            <span>Zero network requests (<code class="font-mono">connect-src 'none'</code> CSP enforced)</span>
          </li>
          <li class="flex items-center gap-2">
            <ShieldCheck class="size-3.5 shrink-0 text-accent" />
            <span>Source text stays in volatile browser memory — never logged or uploaded</span>
          </li>
        </ul>
      </div>

      <div class="space-y-2">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-muted">Scope &amp; Limits</h2>
        <p class="text-xs leading-relaxed text-muted">
          Uses deterministic regex, Luhn checksums, JSON/URL parsers, and context heuristics.
          Encoded payloads, screenshots, and custom formats can be missed—always review matches
          before sharing.
        </p>
      </div>
    </div>

    <div
      class="flex flex-col gap-2 border-t border-line pt-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between"
    >
      <p>&copy; 2026 PasteSafe. All rights reserved.</p>
      <p>100% browser-local execution · No backend · No tracking</p>
    </div>
  </div>
</footer>
