import { z } from "zod";
import { DETECTOR_CATEGORIES, type Detection } from "../detection/types";
import { matchAll } from "../detection/match";

export const customRuleSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  pattern: z.string().min(1).max(400),
  flags: z
    .string()
    .regex(/^[gimsuvy]*$/, "Flags must be standard JavaScript regex flags")
    .default("g"),
  placeholderKind: z
    .string()
    .regex(/^[A-Z][A-Z0-9_]{0,31}$/, "Placeholder must be an uppercase identifier")
    .default("CUSTOM"),
  category: z.enum(DETECTOR_CATEGORIES).default("credentials"),
  enabled: z.boolean().default(true),
});

export type CustomRule = z.infer<typeof customRuleSchema>;

export function compileCustomRule(rule: CustomRule): { regex: RegExp } | { error: string } {
  try {
    const flags = rule.flags.includes("g") ? rule.flags : `${rule.flags}g`;
    return { regex: new RegExp(rule.pattern, flags) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid regular expression";
    return { error: message };
  }
}

export function detectionsFromCustomRules(input: string, rules: readonly CustomRule[]): Detection[] {
  const detections: Detection[] = [];

  for (const rule of rules) {
    if (!rule.enabled) continue;
    const compiled = compileCustomRule(rule);
    if ("error" in compiled) continue;

    for (const match of matchAll(compiled.regex, input)) {
      if (!match[0]) continue;
      detections.push({
        id: `custom:${rule.id}:${match.index}:${match.index + match[0].length}`,
        detectorId: `custom:${rule.id}`,
        category: rule.category,
        label: rule.name,
        description: "Custom regular expression",
        severity: "medium",
        confidence: "medium",
        start: match.index,
        end: match.index + match[0].length,
        value: match[0],
        placeholderKind: rule.placeholderKind,
      });
    }
  }

  return detections;
}
