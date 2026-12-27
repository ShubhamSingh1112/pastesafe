import { compileCustomRule, customRuleSchema, scanWithAdvanced, type CustomRule } from "../advanced";
import type { Detection } from "../detection/types";
import { EXAMPLE_TEXT } from "../example";
import { detectorIdsForPreset, type PresetId } from "../presets/presets";
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  type HistoryState,
  undoHistory,
} from "../redaction/history";
import { redactDetections, type RedactionReplacement } from "../redaction/redact";
import { defaultSettings, type AppSettings } from "../settings/schema";
import { applyTheme, loadSettings, saveSettings } from "../settings/storage";

export interface Snapshot {
  input: string;
  selectedIds: string[];
  excludedIds: string[];
  sanitized: string;
}

export class WorkspaceStore {
  input = $state("");
  detections = $state<Detection[]>([]);
  selectedIds = $state<string[]>([]);
  excludedIds = $state<string[]>([]);
  sanitized = $state("");
  replacements = $state<RedactionReplacement[]>([]);
  hasScanned = $state(false);
  stale = $state(false);
  copyState = $state<"idle" | "copied" | "failed">("idle");
  settingsOpen = $state(false);
  settings = $state<AppSettings>(defaultSettings());
  history = $state<HistoryState<Snapshot>>(
    createHistory({ input: "", selectedIds: [], excludedIds: [], sanitized: "" }),
  );
  ruleError = $state<string | null>(null);

  constructor() {
    this.settings = loadSettings();
    applyTheme(this.settings.theme);
  }

  characterCount = $derived(this.input.length);
  detectionCount = $derived(this.detections.length);
  selectedCount = $derived(this.selectedIds.length);
  canUndo = $derived(canUndo(this.history));
  canRedo = $derived(canRedo(this.history));

  preview = $derived.by(() => {
    if (!this.hasScanned) return { text: "", replacements: [] as RedactionReplacement[] };
    return redactDetections(this.input, this.detections, new Set(this.selectedIds));
  });

  outputText = $derived(this.sanitized || this.preview.text);

  categoryCounts = $derived.by(() => {
    const counts = new Map<string, number>();
    for (const detection of this.detections) {
      counts.set(detection.category, (counts.get(detection.category) ?? 0) + 1);
    }
    return counts;
  });

  persist(): void {
    saveSettings(this.settings);
    applyTheme(this.settings.theme);
  }

  setInput(value: string): void {
    this.input = value;
    if (this.hasScanned) this.stale = true;
    this.copyState = "idle";
  }

  async pasteFromClipboard(): Promise<void> {
    const text = await navigator.clipboard.readText();
    this.setInput(text);
  }

  clearInput(): void {
    this.input = "";
    this.detections = [];
    this.selectedIds = [];
    this.excludedIds = [];
    this.sanitized = "";
    this.replacements = [];
    this.hasScanned = false;
    this.stale = false;
    this.copyState = "idle";
  }

  loadExample(): void {
    this.setInput(EXAMPLE_TEXT.trim());
  }

  scan(): void {
    const enabledDetectorIds = detectorIdsForPreset(
      this.settings.presetId,
      this.settings.customDetectorIds,
    );
    const result = scanWithAdvanced(this.input, {
      enabledDetectorIds,
      customRules: this.settings.customRules,
      jsonAware: this.settings.jsonAware,
      urlParams: this.settings.urlParams,
      logPatterns: this.settings.logPatterns,
    });

    this.detections = result.detections;
    const excluded = new Set(this.excludedIds);
    this.selectedIds = result.detections
      .filter((detection) => !excluded.has(detection.id))
      .map((detection) => detection.id);
    this.hasScanned = true;
    this.stale = false;
    this.sanitized = "";
    this.replacements = [];
    this.copyState = "idle";
  }

  toggleSelected(id: string): void {
    if (this.selectedIds.includes(id)) {
      this.selectedIds = this.selectedIds.filter((item) => item !== id);
      this.excludedIds = this.excludedIds.includes(id) ? this.excludedIds : [...this.excludedIds, id];
    } else {
      this.selectedIds = [...this.selectedIds, id];
      this.excludedIds = this.excludedIds.filter((item) => item !== id);
    }
    this.sanitized = "";
  }

  selectAll(): void {
    this.selectedIds = this.detections.map((detection) => detection.id);
    this.excludedIds = [];
    this.sanitized = "";
  }

  selectNone(): void {
    this.excludedIds = this.detections.map((detection) => detection.id);
    this.selectedIds = [];
    this.sanitized = "";
  }

  selectCategory(category: Detection["category"], enabled: boolean): void {
    const ids = this.detections
      .filter((detection) => detection.category === category)
      .map((detection) => detection.id);
    if (enabled) {
      this.selectedIds = [...new Set([...this.selectedIds, ...ids])];
      this.excludedIds = this.excludedIds.filter((id) => !ids.includes(id));
    } else {
      this.selectedIds = this.selectedIds.filter((id) => !ids.includes(id));
      this.excludedIds = [...new Set([...this.excludedIds, ...ids])];
    }
    this.sanitized = "";
  }

  sanitize(): void {
    const selected = new Set(this.selectedIds);
    const result = redactDetections(this.input, this.detections, selected);
    this.sanitized = result.text;
    this.replacements = result.replacements;
    this.history = pushHistory(this.history, {
      input: this.input,
      selectedIds: [...this.selectedIds],
      excludedIds: [...this.excludedIds],
      sanitized: result.text,
    });
  }

  undo(): void {
    if (!canUndo(this.history)) return;
    this.history = undoHistory(this.history);
    this.applySnapshot(this.history.present);
  }

  redo(): void {
    if (!canRedo(this.history)) return;
    this.history = redoHistory(this.history);
    this.applySnapshot(this.history.present);
  }

  private applySnapshot(snapshot: Snapshot): void {
    this.input = snapshot.input;
    this.selectedIds = snapshot.selectedIds;
    this.excludedIds = snapshot.excludedIds;
    this.sanitized = snapshot.sanitized;
    this.stale = false;
  }

  async copyOutput(): Promise<void> {
    const text = this.outputText;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      this.copyState = "copied";
      window.setTimeout(() => {
        if (this.copyState === "copied") this.copyState = "idle";
      }, 1600);
    } catch {
      this.copyState = "failed";
    }
  }

  setPreset(id: PresetId): void {
    this.settings.presetId = id;
    this.persist();
    if (this.hasScanned) this.scan();
  }

  setTheme(theme: AppSettings["theme"]): void {
    this.settings.theme = theme;
    this.persist();
  }

  toggleDetector(id: string, enabled: boolean): void {
    const current = new Set(this.settings.customDetectorIds);
    if (enabled) current.add(id);
    else current.delete(id);
    this.settings.customDetectorIds = [...current];
    this.settings.presetId = "custom";
    this.persist();
  }

  setAdvancedFlag(key: "jsonAware" | "urlParams" | "logPatterns", value: boolean): void {
    this.settings[key] = value;
    this.persist();
  }

  addCustomRule(rule: Omit<CustomRule, "id">): boolean {
    this.ruleError = null;
    const parsed = customRuleSchema.safeParse({ ...rule, id: crypto.randomUUID() });
    if (!parsed.success) {
      this.ruleError = parsed.error.issues[0]?.message ?? "Invalid custom rule.";
      return false;
    }
    const compiled = compileCustomRule(parsed.data);
    if ("error" in compiled) {
      this.ruleError = compiled.error;
      return false;
    }
    this.settings.customRules = [...this.settings.customRules, parsed.data];
    this.persist();
    return true;
  }

  removeCustomRule(id: string): void {
    this.settings.customRules = this.settings.customRules.filter((rule) => rule.id !== id);
    this.persist();
  }
}

export const workspace = new WorkspaceStore();
