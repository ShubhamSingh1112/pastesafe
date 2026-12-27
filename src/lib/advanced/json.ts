import { matchAll } from "../detection/match";
import type { Detection } from "../detection/types";

const SENSITIVE_JSON_KEY =
  /"(password|passwd|pwd|secret|token|api[_-]?key|access[_-]?token|authorization|email|phone|ssn|card|credit[_-]?card)"\s*:\s*("(?:\\.|[^"\\])*"|-?\d+)/gi;

export function isJsonDocument(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;
  if (!(trimmed.startsWith("{") || trimmed.startsWith("["))) return false;
  try {
    JSON.parse(trimmed);
    return true;
  } catch {
    return false;
  }
}

function unescapeJsonString(raw: string): string {
  try {
    return JSON.parse(raw) as string;
  } catch {
    return raw.slice(1, -1);
  }
}

export function detectionsFromJson(input: string): Detection[] {
  if (!isJsonDocument(input)) return [];

  const detections: Detection[] = [];
  for (const match of matchAll(SENSITIVE_JSON_KEY, input)) {
    const rawValue = match[2];
    if (!rawValue) continue;
    const isString = rawValue.startsWith("\"");
    const value = isString ? unescapeJsonString(rawValue) : rawValue;
    if (!value || value === "null") continue;

    const valueStart = match.index + match[0].lastIndexOf(rawValue) + (isString ? 1 : 0);
    const valueEnd = valueStart + value.length;
    const key = (match[1] ?? "secret").toUpperCase().replace(/[^A-Z0-9]+/g, "_");

    detections.push({
      id: `json-key:${match.index}:${valueEnd}`,
      detectorId: "json-key",
      category: "credentials",
      label: "JSON secret field",
      description: "Value of a sensitive JSON key",
      severity: "high",
      confidence: "high",
      start: valueStart,
      end: valueEnd,
      value,
      placeholderKind: key || "JSON_SECRET",
    });
  }

  return detections;
}
