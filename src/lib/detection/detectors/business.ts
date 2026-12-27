import { matchAll } from "../match";
import type { DetectorDefinition, RawMatch } from "../types";

const LABELED_ID_PATTERN =
  /\b(?:customer[_-]?id|cust[_-]?id|order[_-]?id|account[_-]?id|acct[_-]?id|account[_-]?number)\s*[:=]\s*["']?([A-Za-z0-9._-]{4,})["']?/gi;

const PREFIXED_ID_PATTERN =
  /\b(?:cust|customer|ord|order|acct|account)_[A-Za-z0-9]{6,}\b/g;

export const businessIdDetector: DetectorDefinition = {
  id: "business-id",
  category: "business",
  label: "Business identifier",
  description: "Customer, order, and account identifiers",
  severity: "medium",
  placeholderKind: "ID",
  detect(input) {
    const matches: RawMatch[] = [];

    for (const match of matchAll(LABELED_ID_PATTERN, input)) {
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

    for (const match of matchAll(PREFIXED_ID_PATTERN, input)) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        value: match[0],
        confidence: "medium",
      });
    }

    return matches;
  },
};
