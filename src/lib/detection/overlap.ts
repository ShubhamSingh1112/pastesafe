import { CONFIDENCE_LEVELS, SEVERITIES, type Detection } from "./types";

const severityRank = Object.fromEntries(SEVERITIES.map((value, index) => [value, index])) as Record<
  Detection["severity"],
  number
>;
const confidenceRank = Object.fromEntries(
  CONFIDENCE_LEVELS.map((value, index) => [value, index]),
) as Record<Detection["confidence"], number>;

function compareDetections(a: Detection, b: Detection): number {
  const lengthDelta = b.end - b.start - (a.end - a.start);
  if (lengthDelta !== 0) return lengthDelta;

  const severityDelta = severityRank[b.severity] - severityRank[a.severity];
  if (severityDelta !== 0) return severityDelta;

  const confidenceDelta = confidenceRank[b.confidence] - confidenceRank[a.confidence];
  if (confidenceDelta !== 0) return confidenceDelta;

  if (a.start !== b.start) return a.start - b.start;
  return a.detectorId.localeCompare(b.detectorId);
}

function overlaps(a: Detection, b: Detection): boolean {
  return a.start < b.end && b.start < a.end;
}

export function resolveOverlaps(detections: readonly Detection[]): Detection[] {
  const ranked = [...detections].sort(compareDetections);
  const accepted: Detection[] = [];

  for (const candidate of ranked) {
    if (accepted.some((existing) => overlaps(existing, candidate))) continue;
    accepted.push(candidate);
  }

  return accepted.sort((a, b) => a.start - b.start || a.end - b.end);
}
