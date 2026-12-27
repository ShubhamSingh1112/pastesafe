import { resolveOverlaps } from "./overlap";
import { DETECTORS } from "./registry";
import type { Detection, DetectorDefinition, ScanOptions, ScanResult } from "./types";

function toDetections(detector: DetectorDefinition, input: string): Detection[] {
  return detector.detect(input).map((match) => ({
    id: `${detector.id}:${match.start}:${match.end}`,
    detectorId: detector.id,
    category: detector.category,
    label: detector.label,
    description: detector.description,
    severity: detector.severity,
    confidence: match.confidence,
    start: match.start,
    end: match.end,
    value: match.value,
    placeholderKind: detector.placeholderKind,
  }));
}

export function scanText(input: string, options: ScanOptions = {}): ScanResult {
  if (typeof input !== "string") {
    throw new TypeError("scanText expects a string");
  }

  const enabled = options.enabledDetectorIds
    ? new Set(options.enabledDetectorIds)
    : new Set(DETECTORS.map((detector) => detector.id));

  const collected: Detection[] = [];
  for (const detector of DETECTORS) {
    if (!enabled.has(detector.id)) continue;
    collected.push(...toDetections(detector, input));
  }

  return {
    detections: resolveOverlaps(collected),
    scannedLength: input.length,
  };
}
