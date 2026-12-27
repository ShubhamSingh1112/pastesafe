import { matchAll } from "../match";
import type { DetectorDefinition, RawMatch } from "../types";

const AWS_ACCESS_KEY = /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g;
const GOOGLE_API_KEY = /\bAIza[0-9A-Za-z\-_]{35}\b/g;
const AWS_SECRET_ASSIGNMENT =
  /(?:aws_secret_access_key|secret_access_key)\s*[:=]\s*["']?([A-Za-z0-9/+=]{40})["']?/gi;

const GIT_TOKEN_PATTERNS: RegExp[] = [
  /\bgh[pousr]_[A-Za-z0-9]{36,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bglpat-[A-Za-z0-9_\-]{20,}\b/g,
  /\bghp_[A-Za-z0-9]{36}\b/g,
];

const AUTHORIZATION_PATTERN =
  /(?:^|[\s])(?:Authorization|Proxy-Authorization)\s*:\s*(?:Bearer|Basic|Token|JWT)\s+([A-Za-z0-9._\-+/=]{8,})/gim;

const ENV_SECRET_PATTERN =
  /^(?:export\s+)?([A-Z][A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|PRIVATE_KEY|API_KEY|ACCESS_KEY)[A-Z0-9_]*)\s*=\s*(?:["']([^"' \t\n\r]+)["']|([^\s#]+))/gim;

function fromPatterns(patterns: readonly RegExp[], input: string, confidence: RawMatch["confidence"]): RawMatch[] {
  const matches: RawMatch[] = [];
  for (const pattern of patterns) {
    for (const match of matchAll(pattern, input)) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        value: match[0],
        confidence,
      });
    }
  }
  return matches;
}

export const cloudCredentialDetector: DetectorDefinition = {
  id: "cloud-credential",
  category: "developer",
  label: "Cloud credential",
  description: "AWS, Google, and similar cloud credential patterns",
  severity: "critical",
  placeholderKind: "CLOUD_KEY",
  detect(input) {
    const matches = fromPatterns([AWS_ACCESS_KEY, GOOGLE_API_KEY], input, "high");
    for (const match of matchAll(AWS_SECRET_ASSIGNMENT, input)) {
      const captured = match[1];
      if (!captured) continue;
      const start = match.index + match[0].lastIndexOf(captured);
      matches.push({
        start,
        end: start + captured.length,
        value: captured,
        confidence: "high",
      });
    }
    return matches;
  },
};

export const gitTokenDetector: DetectorDefinition = {
  id: "git-token",
  category: "developer",
  label: "Git token",
  description: "GitHub, GitLab, and similar repository tokens",
  severity: "critical",
  placeholderKind: "GIT_TOKEN",
  detect(input) {
    return fromPatterns(GIT_TOKEN_PATTERNS, input, "high");
  },
};

export const authorizationDetector: DetectorDefinition = {
  id: "authorization-header",
  category: "developer",
  label: "Authorization header",
  description: "Bearer, Basic, Token, and JWT authorization headers",
  severity: "high",
  placeholderKind: "AUTH_HEADER",
  detect(input) {
    const matches: RawMatch[] = [];
    for (const match of matchAll(AUTHORIZATION_PATTERN, input)) {
      const captured = match[1];
      if (!captured) continue;
      const start = match.index + match[0].lastIndexOf(captured);
      matches.push({
        start,
        end: start + captured.length,
        value: captured,
        confidence: "high",
      });
    }
    return matches;
  },
};

export const envSecretDetector: DetectorDefinition = {
  id: "env-secret",
  category: "developer",
  label: "Secret environment variable",
  description: "Environment assignments whose names indicate secrets",
  severity: "high",
  placeholderKind: "ENV_SECRET",
  detect(input) {
    const matches: RawMatch[] = [];
    for (const match of matchAll(ENV_SECRET_PATTERN, input)) {
      const captured = match[2] ?? match[3];
      if (!captured) continue;
      const start = match.index + match[0].lastIndexOf(captured);
      matches.push({
        start,
        end: start + captured.length,
        value: captured,
        confidence: "high",
      });
    }
    return matches;
  },
};
