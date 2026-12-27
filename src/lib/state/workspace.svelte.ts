import { compileCustomRule, customRuleSchema, scanWithAdvanced, type CustomRule } from "../advanced";
import type { Detection, Severity } from "../detection/types";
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
import {
  buildInputSegments,
  buildOutputSegments,
  type InputSegment,
  type OutputSegment,
} from "../redaction/segments";
import { defaultSettings, type AppSettings } from "../settings/schema";
import { applyTheme, loadSettings, saveSettings } from "../settings/storage";

export interface Snapshot {
  input: string;
  detections: Detection[];
  selectedIds: string[];
  excludedIds: string[];
  sanitized: string;
  replacements: RedactionReplacement[];
  hasScanned: boolean;
}

function emptySnapshot(): Snapshot {
  return {
    input: "",
    detections: [],
    selectedIds: [],
    excludedIds: [],
    sanitized: "",
    replacements: [],
    hasScanned: false,
  };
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
  sourceView = $state<"write" | "inspect">("write");
  maskValues = $state(false);
  activeDetectionId = $state<string | null>(null);
  copyState = $state<"idle" | "copied" | "failed">("idle");
  settingsOpen = $state(false);
  settings = $state<AppSettings>(defaultSettings());
  history = $state<HistoryState<Snapshot>>(createHistory(emptySnapshot()));
  ruleError = $state<string | null>(null);

  constructor() {
    this.settings = loadSettings();
    applyTheme(this.settings.theme);
  }

  characterCount = $derived(this.input.length);
  lineCount = $derived(this.input ? this.input.split(/\r\n|\r|\n/).length : 0);
  detectionCount = $derived(this.detections.length);
  selectedCount = $derived(this.selectedIds.length);
  canUndo = $derived(canUndo(this.history));
  canRedo = $derived(canRedo(this.history));

  preview = $derived.by(() => {
    if (!this.hasScanned) return { text: "", replacements: [] as RedactionReplacement[] };
    return redactDetections(this.input, this.detections, new Set(this.selectedIds));
  });

  outputText = $derived(this.sanitized || this.preview.text);

  activeReplacements = $derived(
    this.sanitized ? this.replacements : this.preview.replacements,
  );

  replacementMap = $derived.by(() => {
    const map = new Map<string, string>();
    for (const item of this.activeReplacements) {
      map.set(item.detectionId, item.placeholder);
    }
    return map;
  });

  inputSegments = $derived<InputSegment[]>(
    this.hasScanned
      ? buildInputSegments(this.input, this.detections, new Set(this.selectedIds))
      : [],
  );

  outputSegments = $derived<OutputSegment[]>(
    this.hasScanned
      ? buildOutputSegments(
          this.input,
          this.detections,
          new Set(this.selectedIds),
          this.activeReplacements,
        )
      : [],
  );

  categoryCounts = $derived.by(() => {
    const counts = new Map<string, number>();
    for (const detection of this.detections) {
      counts.set(detection.category, (counts.get(detection.category) ?? 0) + 1);
    }
    return counts;
  });

  severityCounts = $derived.by(() => {
    const counts = new Map<Severity, number>();
    for (const detection of this.detections) {
      counts.set(detection.severity, (counts.get(detection.severity) ?? 0) + 1);
    }
    return counts;
  });

  persist(): void {
    saveSettings(this.settings);
    applyTheme(this.settings.theme);
  }

  syncSystemTheme(): void {
    if (this.settings.theme === "system") {
      applyTheme("system");
    }
  }

  setInput(value: string): void {
    this.input = value;
    if (this.hasScanned) this.stale = true;
    this.copyState = "idle";
  }

  setSourceView(view: "write" | "inspect"): void {
    this.sourceView = view;
  }

  setActiveDetection(id: string | null): void {
    this.activeDetectionId = id;
  }

  toggleMaskValues(): void {
    this.maskValues = !this.maskValues;
  }

  async pasteFromClipboard(): Promise<void> {
    const text = await navigator.clipboard.readText();
    this.sourceView = "write";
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
    this.sourceView = "write";
    this.activeDetectionId = null;
    this.copyState = "idle";
  }

  loadExample(): void {
    this.sourceView = "write";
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
    this.activeDetectionId = null;
    this.copyState = "idle";
    if (result.detections.length > 0) {
      this.sourceView = "inspect";
    }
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
    this.replacements = [];
  }

  selectAll(): void {
    this.selectedIds = this.detections.map((detection) => detection.id);
    this.excludedIds = [];
    this.sanitized = "";
    this.replacements = [];
  }

  selectNone(): void {
    this.excludedIds = this.detections.map((detection) => detection.id);
    this.selectedIds = [];
    this.sanitized = "";
    this.replacements = [];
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
    this.replacements = [];
  }

  sanitize(): void {
    const selected = new Set(this.selectedIds);
    const result = redactDetections(this.input, this.detections, selected);
    this.sanitized = result.text;
    this.replacements = result.replacements;
    this.history = pushHistory(this.history, {
      input: this.input,
      detections: [...this.detections],
      selectedIds: [...this.selectedIds],
      excludedIds: [...this.excludedIds],
      sanitized: result.text,
      replacements: [...result.replacements],
      hasScanned: this.hasScanned,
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
    this.detections = [...snapshot.detections];
    this.selectedIds = [...snapshot.selectedIds];
    this.excludedIds = [...snapshot.excludedIds];
    this.sanitized = snapshot.sanitized;
    this.replacements = [...snapshot.replacements];
    this.hasScanned = snapshot.hasScanned;
    this.stale = false;
    this.activeDetectionId = null;
    this.copyState = "idle";
    this.sourceView = snapshot.hasScanned && snapshot.detections.length > 0 ? "inspect" : "write";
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
