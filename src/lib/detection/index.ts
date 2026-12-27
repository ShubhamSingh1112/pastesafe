export { DETECTORS, DETECTOR_IDS, getDetector } from "./registry";
export { scanText } from "./scan";
export { resolveOverlaps } from "./overlap";
export { looksLikePaymentCard, isValidLuhn } from "./luhn";
export type {
  Confidence,
  Detection,
  DetectorCategory,
  DetectorDefinition,
  ScanOptions,
  ScanResult,
  Severity,
} from "./types";
export { DETECTOR_CATEGORIES, SEVERITIES, CONFIDENCE_LEVELS } from "./types";
