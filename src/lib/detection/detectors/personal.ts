import { digitCount, hasContext, matchAll, nearbyWindow } from "../match";
import type { DetectorDefinition, RawMatch } from "../types";

const EXAMPLE_EMAIL_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "localhost",
]);

const EMAIL_PATTERN =
  /\b[A-Za-z0-9](?:[A-Za-z0-9._%+-]{0,62}[A-Za-z0-9])?@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}\b/g;

const PHONE_PATTERN =
  /(?<![A-Za-z0-9])(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){1,4}\d{3,4}(?![A-Za-z0-9])/g;

const PHONE_CONTEXT = ["phone", "mobile", "tel", "whatsapp", "contact", "call", "sms"];

const IPV4_PATTERN =
  /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g;

const IPV4_CONTEXT = ["ip", "host", "server", "address", "dns", "cidr", "socket"];

function parseIPv6Candidate(value: string): boolean {
  if (value.includes(":::")) return false;
  const lower = value.toLowerCase();
  if (lower === "::" || lower === "::1") return true;

  const sides = lower.split("::");
  if (sides.length > 2) return false;

  const splitGroups = (part: string): string[] => (part ? part.split(":") : []);
  const left = splitGroups(sides[0] ?? "");
  const right = sides.length === 2 ? splitGroups(sides[1] ?? "") : [];
  const groups = [...left, ...right];

  if (groups.some((group) => group.length === 0 || group.length > 4 || /[^0-9a-f]/.test(group))) {
    return false;
  }

  const maxGroups = 8;
  if (sides.length === 1) return groups.length === maxGroups;
  return left.length + right.length < maxGroups;
}

const IPV6_CANDIDATE = /(?:[0-9A-Fa-f]{0,4}:){2,7}[0-9A-Fa-f]{0,4}/g;

export const emailDetector: DetectorDefinition = {
  id: "email",
  category: "personal",
  label: "Email address",
  description: "Email addresses in common local-part@domain form",
  severity: "medium",
  placeholderKind: "EMAIL",
  detect(input) {
    return matchAll(EMAIL_PATTERN, input).map((match) => {
      const value = match[0];
      const domain = value.slice(value.lastIndexOf("@") + 1).toLowerCase();
      const confidence = EXAMPLE_EMAIL_DOMAINS.has(domain) ? "medium" : "high";
      return {
        start: match.index,
        end: match.index + value.length,
        value,
        confidence,
      } satisfies RawMatch;
    });
  },
};

export const phoneDetector: DetectorDefinition = {
  id: "phone",
  category: "personal",
  label: "Phone number",
  description: "International and common national phone numbers",
  severity: "medium",
  placeholderKind: "PHONE",
  detect(input) {
    const matches: RawMatch[] = [];
    for (const match of matchAll(PHONE_PATTERN, input)) {
      const value = match[0].trim();
      const digits = digitCount(value);
      if (digits < 10 || digits > 15) continue;
      if (!/[+\-()\s.]/.test(value) && !value.startsWith("+")) continue;

      const window = nearbyWindow(input, match.index, match.index + match[0].length);
      const hasPlus = value.startsWith("+");
      const contextual = hasContext(window, PHONE_CONTEXT);
      const confidence = hasPlus || contextual ? "high" : "medium";

      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        value: match[0],
        confidence,
      });
    }
    return matches;
  },
};

export const ipv4Detector: DetectorDefinition = {
  id: "ipv4",
  category: "personal",
  label: "IPv4 address",
  description: "IPv4 addresses with valid octet ranges",
  severity: "low",
  placeholderKind: "IPV4",
  detect(input) {
    return matchAll(IPV4_PATTERN, input).map((match) => {
      const window = nearbyWindow(input, match.index, match.index + match[0].length);
      return {
        start: match.index,
        end: match.index + match[0].length,
        value: match[0],
        confidence: hasContext(window, IPV4_CONTEXT) ? "high" : "medium",
      } satisfies RawMatch;
    });
  },
};

export const ipv6Detector: DetectorDefinition = {
  id: "ipv6",
  category: "personal",
  label: "IPv6 address",
  description: "Compressed and expanded IPv6 addresses",
  severity: "low",
  placeholderKind: "IPV6",
  detect(input) {
    const matches: RawMatch[] = [];
    for (const match of matchAll(IPV6_CANDIDATE, input)) {
      const value = match[0];
      if (!parseIPv6Candidate(value)) continue;
      if (value === "::") continue;
      matches.push({
        start: match.index,
        end: match.index + value.length,
        value,
        confidence: value === "::1" ? "high" : "medium",
      });
    }
    return matches;
  },
};
