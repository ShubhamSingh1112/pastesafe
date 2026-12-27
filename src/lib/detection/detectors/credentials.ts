import { hasContext, matchAll, nearbyWindow } from "../match";
import type { DetectorDefinition, RawMatch } from "../types";

const GENERIC_KEY_PATTERN =
  /(?:(?:api[_-]?key|apikey|access[_-]?token|auth[_-]?token|client[_-]?secret|secret[_-]?key)\s*[:=]\s*|(?:api[_-]?key|apikey|access[_-]?token)\s+)["']?([A-Za-z0-9_\-./+=]{12,})["']?/gi;

const KNOWN_KEY_PATTERNS: RegExp[] = [
  /\bsk_live_[A-Za-z0-9]{16,}\b/g,
  /\bsk_test_[A-Za-z0-9]{16,}\b/g,
  /\bpk_live_[A-Za-z0-9]{16,}\b/g,
  /\brk_live_[A-Za-z0-9]{16,}\b/g,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
  /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\b/g,
  /\bnpm_[A-Za-z0-9]{36}\b/g,
];

const JWT_PATTERN = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;

const PASSWORD_PATTERN =
  /(?:password|passwd|pwd)\s*[:=]\s*(?:["']([^"' \t\n\r]{4,})["']|([^\s,;]{4,}))/gi;

const IGNORED_PASSWORD_VALUES = new Set([
  "true",
  "false",
  "null",
  "undefined",
  "none",
  "nil",
  "********",
  "****",
  "<redacted>",
  "[redacted]",
]);

const PRIVATE_KEY_PATTERN =
  /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----[\s\S]+?-----END (?:[A-Z]+ )?PRIVATE KEY-----/g;

const CONNECTION_PATTERN =
  /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp|amqps|mssql|sqlserver):\/\/[^\s"'<>]+/gi;

function decodeBase64Url(value: string): string | null {
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
    return atob(padded);
  } catch {
    return null;
  }
}

function isJwtHeader(value: string): boolean {
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  const headerJson = decodeBase64Url(parts[0] ?? "");
  if (!headerJson) return false;
  try {
    const header: unknown = JSON.parse(headerJson);
    return (
      typeof header === "object" &&
      header !== null &&
      "alg" in header &&
      typeof (header as { alg: unknown }).alg === "string"
    );
  } catch {
    return false;
  }
}

function collectPatternMatches(patterns: readonly RegExp[], input: string, confidence: RawMatch["confidence"]): RawMatch[] {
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

export const apiKeyDetector: DetectorDefinition = {
  id: "api-key",
  category: "credentials",
  label: "API key",
  description: "Common API key prefixes and labeled assignments",
  severity: "high",
  placeholderKind: "API_KEY",
  detect(input) {
    const matches = collectPatternMatches(KNOWN_KEY_PATTERNS, input, "high");

    for (const match of matchAll(GENERIC_KEY_PATTERN, input)) {
      const captured = match[1] ?? match[0];
      const valueStart = match[0].lastIndexOf(captured);
      const start = match.index + valueStart;
      matches.push({
        start,
        end: start + captured.length,
        value: captured,
        confidence: "medium",
      });
    }

    return matches;
  },
};

export const jwtDetector: DetectorDefinition = {
  id: "jwt",
  category: "credentials",
  label: "JSON Web Token",
  description: "Three-part JWTs with a parseable header",
  severity: "high",
  placeholderKind: "JWT",
  detect(input) {
    return matchAll(JWT_PATTERN, input).flatMap((match) => {
      if (!isJwtHeader(match[0])) return [];
      return [
        {
          start: match.index,
          end: match.index + match[0].length,
          value: match[0],
          confidence: "high" as const,
        },
      ];
    });
  },
};

export const passwordDetector: DetectorDefinition = {
  id: "password",
  category: "credentials",
  label: "Password assignment",
  description: "Password, passwd, and pwd assignments",
  severity: "critical",
  placeholderKind: "PASSWORD",
  detect(input) {
    const matches: RawMatch[] = [];
    for (const match of matchAll(PASSWORD_PATTERN, input)) {
      const captured = match[1] ?? match[2];
      if (!captured) continue;
      if (IGNORED_PASSWORD_VALUES.has(captured.toLowerCase())) continue;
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

export const privateKeyDetector: DetectorDefinition = {
  id: "private-key",
  category: "credentials",
  label: "Private key",
  description: "PEM private key blocks",
  severity: "critical",
  placeholderKind: "PRIVATE_KEY",
  detect(input) {
    return matchAll(PRIVATE_KEY_PATTERN, input).map((match) => ({
      start: match.index,
      end: match.index + match[0].length,
      value: match[0],
      confidence: "high" as const,
    }));
  },
};

export const connectionStringDetector: DetectorDefinition = {
  id: "connection-string",
  category: "credentials",
  label: "Database connection string",
  description: "Connection URIs that may include credentials",
  severity: "critical",
  placeholderKind: "CONNECTION",
  detect(input) {
    return matchAll(CONNECTION_PATTERN, input).map((match) => {
      const value = match[0];
      const hasUserInfo = /:\/\/[^/\s]+:[^/\s]+@/.test(value);
      const window = nearbyWindow(input, match.index, match.index + value.length);
      return {
        start: match.index,
        end: match.index + value.length,
        value,
        confidence: hasUserInfo || hasContext(window, ["connection", "database", "db"]) ? "high" : "medium",
      } satisfies RawMatch;
    });
  },
};
