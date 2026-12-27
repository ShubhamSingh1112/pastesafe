import { businessIdDetector } from "./detectors/business";
import {
  apiKeyDetector,
  connectionStringDetector,
  jwtDetector,
  passwordDetector,
  privateKeyDetector,
} from "./detectors/credentials";
import {
  authorizationDetector,
  cloudCredentialDetector,
  envSecretDetector,
  gitTokenDetector,
} from "./detectors/developer";
import { paymentCardDetector } from "./detectors/financial";
import {
  emailDetector,
  ipv4Detector,
  ipv6Detector,
  phoneDetector,
} from "./detectors/personal";
import type { DetectorDefinition } from "./types";

export const DETECTORS: readonly DetectorDefinition[] = [
  emailDetector,
  phoneDetector,
  ipv4Detector,
  ipv6Detector,
  apiKeyDetector,
  jwtDetector,
  passwordDetector,
  privateKeyDetector,
  connectionStringDetector,
  cloudCredentialDetector,
  gitTokenDetector,
  authorizationDetector,
  envSecretDetector,
  businessIdDetector,
  paymentCardDetector,
];

export const DETECTOR_IDS = DETECTORS.map((detector) => detector.id);

export function getDetector(id: string): DetectorDefinition | undefined {
  return DETECTORS.find((detector) => detector.id === id);
}
