import { matchAll } from "../detection/match";
import type { Detection } from "../detection/types";

const LOG_ASSIGNMENT =
  /\b(?:token|secret|password|passwd|api[_-]?key|authorization)\b\s*[:=]\s*["']?([A-Za-z0-9._\-+/=]{8,})["']?/gi;

export function detectionsFromLogs(input: string): Detection[] {
  const detections: Detection[] = [];
  for (const match of matchAll(LOG_ASSIGNMENT, input)) {
    const captured = match[1];
    if (!captured) continue;
    const start = match.index + match[0].lastIndexOf(captured);
    detections.push({
      id: `log:${start}:${start + captured.length}`,
      detectorId: "log-secret",
      category: "developer",
      label: "Log secret",
      description: "Labeled secret in log-style text",
      severity: "high",
      confidence: "medium",
      start,
      end: start + captured.length,
      value: captured,
      placeholderKind: "LOG_SECRET",
    });
  }
  return detections;
}
