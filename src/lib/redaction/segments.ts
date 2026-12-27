import type { Detection } from "../detection/types";
import { redactDetections, type RedactionReplacement } from "./redact";

export type InputSegment =
  | { kind: "text"; text: string }
  | { kind: "match"; text: string; detection: Detection; selected: boolean };

export type OutputSegment =
  | { kind: "text"; text: string }
  | { kind: "placeholder"; text: string; detection: Detection };

export function buildInputSegments(
  input: string,
  detections: readonly Detection[],
  selectedIds: ReadonlySet<string>,
): InputSegment[] {
  if (!input) return [];

  const ordered = [...detections].sort((a, b) => a.start - b.start || a.end - b.end);
  const segments: InputSegment[] = [];
  let cursor = 0;

  for (const detection of ordered) {
    if (detection.start < cursor || detection.start >= detection.end) continue;
    if (detection.end > input.length) continue;

    if (detection.start > cursor) {
      segments.push({ kind: "text", text: input.slice(cursor, detection.start) });
    }
    segments.push({
      kind: "match",
      text: input.slice(detection.start, detection.end),
      detection,
      selected: selectedIds.has(detection.id),
    });
    cursor = detection.end;
  }

  if (cursor < input.length) {
    segments.push({ kind: "text", text: input.slice(cursor) });
  }

  return segments;
}

export function buildOutputSegments(
  input: string,
  detections: readonly Detection[],
  selectedIds: ReadonlySet<string>,
  existingReplacements?: readonly RedactionReplacement[],
): OutputSegment[] {
  if (!input) return [];

  const replacements =
    existingReplacements !== undefined
      ? existingReplacements
      : redactDetections(input, detections, selectedIds).replacements;

  const detectionById = new Map(detections.map((detection) => [detection.id, detection]));
  const ordered = [...replacements].sort((a, b) => a.start - b.start || a.end - b.end);
  const segments: OutputSegment[] = [];
  let cursor = 0;

  for (const replacement of ordered) {
    const detection = detectionById.get(replacement.detectionId);
    if (!detection) continue;
    if (replacement.start < cursor || replacement.start > replacement.end) continue;
    if (replacement.end > input.length) continue;

    if (replacement.start > cursor) {
      segments.push({ kind: "text", text: input.slice(cursor, replacement.start) });
    }
    segments.push({
      kind: "placeholder",
      text: replacement.placeholder,
      detection,
    });
    cursor = replacement.end;
  }

  if (cursor < input.length) {
    segments.push({ kind: "text", text: input.slice(cursor) });
  }

  return segments;
}
