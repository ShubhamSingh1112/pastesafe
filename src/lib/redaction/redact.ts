import type { Detection } from "../detection/types";

export interface RedactionReplacement {
  detectionId: string;
  placeholder: string;
  start: number;
  end: number;
}

export interface RedactionResult {
  text: string;
  replacements: RedactionReplacement[];
}

export function redactDetections(
  input: string,
  detections: readonly Detection[],
  selectedIds: ReadonlySet<string>,
): RedactionResult {
  const selected = detections
    .filter((detection) => selectedIds.has(detection.id))
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const counters = new Map<string, number>();
  const valueToPlaceholder = new Map<string, string>();
  const replacements: RedactionReplacement[] = [];

  let output = "";
  let cursor = 0;

  for (const detection of selected) {
    if (detection.start < cursor || detection.start > detection.end) continue;
    if (detection.end > input.length) continue;

    output += input.slice(cursor, detection.start);

    const key = `${detection.placeholderKind}:${detection.value}`;
    let placeholder = valueToPlaceholder.get(key);
    if (!placeholder) {
      const next = (counters.get(detection.placeholderKind) ?? 0) + 1;
      counters.set(detection.placeholderKind, next);
      placeholder = `[${detection.placeholderKind}_${next}]`;
      valueToPlaceholder.set(key, placeholder);
    }

    output += placeholder;
    replacements.push({
      detectionId: detection.id,
      placeholder,
      start: detection.start,
      end: detection.end,
    });
    cursor = detection.end;
  }

  output += input.slice(cursor);
  return { text: output, replacements };
}

export function idsForCategory(
  detections: readonly Detection[],
  category: Detection["category"],
): string[] {
  return detections.filter((detection) => detection.category === category).map((detection) => detection.id);
}
