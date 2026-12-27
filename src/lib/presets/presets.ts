import { DETECTORS } from "../detection/registry";
import type { DetectorCategory } from "../detection/types";

export const PRESET_IDS = [
  "ai-prompt",
  "developer-logs",
  "support-ticket",
  "code-sharing",
  "public-sharing",
  "custom",
] as const;

export type PresetId = (typeof PRESET_IDS)[number];

export interface PresetDefinition {
  id: PresetId;
  label: string;
  description: string;
  detectorIds: readonly string[];
}

const idsFor = (...categories: DetectorCategory[]): string[] =>
  DETECTORS.filter((detector) => categories.includes(detector.category)).map((detector) => detector.id);

const ALL_IDS = DETECTORS.map((detector) => detector.id);

export const PRESETS: readonly PresetDefinition[] = [
  {
    id: "ai-prompt",
    label: "AI Prompt",
    description: "Personal data, secrets, and identifiers often pasted into AI tools",
    detectorIds: ALL_IDS,
  },
  {
    id: "developer-logs",
    label: "Developer Logs",
    description: "IPs, tokens, keys, and environment secrets in logs",
    detectorIds: idsFor("personal", "credentials", "developer"),
  },
  {
    id: "support-ticket",
    label: "Support Ticket",
    description: "Customer contact details, account IDs, and payment data",
    detectorIds: idsFor("personal", "business", "financial", "credentials"),
  },
  {
    id: "code-sharing",
    label: "Code Sharing",
    description: "Keys, tokens, connection strings, and credentials in source",
    detectorIds: idsFor("credentials", "developer"),
  },
  {
    id: "public-sharing",
    label: "Public Sharing",
    description: "All built-in detectors before posting publicly",
    detectorIds: ALL_IDS,
  },
  {
    id: "custom",
    label: "Custom",
    description: "Choose detectors yourself",
    detectorIds: ALL_IDS,
  },
];

export function getPreset(id: PresetId): PresetDefinition {
  const preset = PRESETS.find((item) => item.id === id);
  if (!preset) throw new Error(`Unknown preset: ${id}`);
  return preset;
}

export function detectorIdsForPreset(id: PresetId, customIds?: readonly string[]): readonly string[] {
  if (id === "custom") return customIds ?? ALL_IDS;
  return getPreset(id).detectorIds;
}
