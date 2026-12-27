import { z } from "zod";
import { DETECTOR_IDS } from "../detection/registry";
import { customRuleSchema } from "../advanced/custom-rules";
import { PRESET_IDS } from "../presets/presets";

export const themeSchema = z.enum(["light", "dark", "system"]);
export type ThemePreference = z.infer<typeof themeSchema>;

export const settingsSchema = z.object({
  theme: themeSchema.default("system"),
  presetId: z.enum(PRESET_IDS).default("ai-prompt"),
  customDetectorIds: z.array(z.string()).default([...DETECTOR_IDS]),
  customRules: z.array(customRuleSchema).default([]),
  jsonAware: z.boolean().default(true),
  urlParams: z.boolean().default(true),
  logPatterns: z.boolean().default(true),
});

export type AppSettings = z.infer<typeof settingsSchema>;

export const SETTINGS_STORAGE_KEY = "pastesafe.settings";
export const THEME_STORAGE_KEY = "pastesafe.theme";

export function defaultSettings(): AppSettings {
  return settingsSchema.parse({});
}

export function parseSettings(value: unknown): AppSettings {
  const result = settingsSchema.safeParse(value);
  return result.success ? result.data : defaultSettings();
}
