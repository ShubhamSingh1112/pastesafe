import { resolveOverlaps } from "../detection/overlap";
import { scanText } from "../detection/scan";
import type { Detection, ScanOptions, ScanResult } from "../detection/types";
import { detectionsFromCustomRules, type CustomRule } from "./custom-rules";
import { detectionsFromJson } from "./json";
import { detectionsFromLogs } from "./logs";
import { detectionsFromUrls } from "./url";

export interface AdvancedScanOptions extends ScanOptions {
  customRules?: readonly CustomRule[];
  jsonAware?: boolean;
  urlParams?: boolean;
  logPatterns?: boolean;
}

export function scanWithAdvanced(input: string, options: AdvancedScanOptions = {}): ScanResult {
  const base = scanText(input, options);
  const extra: Detection[] = [];

  if (options.jsonAware !== false) extra.push(...detectionsFromJson(input));
  if (options.urlParams !== false) extra.push(...detectionsFromUrls(input));
  if (options.logPatterns !== false) extra.push(...detectionsFromLogs(input));
  if (options.customRules?.length) extra.push(...detectionsFromCustomRules(input, options.customRules));

  return {
    detections: resolveOverlaps([...base.detections, ...extra]),
    scannedLength: input.length,
  };
}

export { detectionsFromCustomRules, customRuleSchema, compileCustomRule } from "./custom-rules";
export type { CustomRule } from "./custom-rules";
export { detectionsFromJson, isJsonDocument } from "./json";
export { detectionsFromUrls } from "./url";
export { detectionsFromLogs } from "./logs";
