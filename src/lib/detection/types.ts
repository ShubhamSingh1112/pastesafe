export const DETECTOR_CATEGORIES = [
  "personal",
  "credentials",
  "developer",
  "business",
  "financial",
] as const;

export type DetectorCategory = (typeof DETECTOR_CATEGORIES)[number];

export const SEVERITIES = ["low", "medium", "high", "critical"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const CONFIDENCE_LEVELS = ["low", "medium", "high"] as const;
export type Confidence = (typeof CONFIDENCE_LEVELS)[number];

export interface RawMatch {
  start: number;
  end: number;
  value: string;
  confidence: Confidence;
}

export interface ScanContext {
  enabledDetectorIds: ReadonlySet<string>;
}

export interface DetectorDefinition {
  id: string;
  category: DetectorCategory;
  label: string;
  description: string;
  severity: Severity;
  placeholderKind: string;
  detect: (input: string) => RawMatch[];
}

export interface Detection {
  id: string;
  detectorId: string;
  category: DetectorCategory;
  label: string;
  description: string;
  severity: Severity;
  confidence: Confidence;
  start: number;
  end: number;
  value: string;
  placeholderKind: string;
}

export interface ScanOptions {
  enabledDetectorIds?: readonly string[];
}

export interface ScanResult {
  detections: Detection[];
  scannedLength: number;
}
