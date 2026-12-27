import { looksLikePaymentCard } from "../luhn";
import { matchAll } from "../match";
import type { DetectorDefinition, RawMatch } from "../types";

const CARD_CANDIDATE = /\b(?:\d[ -]*?){13,19}\b/g;

export const paymentCardDetector: DetectorDefinition = {
  id: "payment-card",
  category: "financial",
  label: "Payment card number",
  description: "Card numbers that pass issuer prefix and checksum checks",
  severity: "critical",
  placeholderKind: "CARD",
  detect(input) {
    const matches: RawMatch[] = [];
    for (const match of matchAll(CARD_CANDIDATE, input)) {
      const digits = match[0].replace(/\D/g, "");
      if (!looksLikePaymentCard(digits)) continue;
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        value: match[0],
        confidence: "high",
      });
    }
    return matches;
  },
};
