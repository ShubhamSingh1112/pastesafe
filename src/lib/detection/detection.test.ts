import { describe, expect, test } from "bun:test";
import { scanWithAdvanced } from "../advanced";
import { detectionsFromJson } from "../advanced/json";
import { isValidLuhn, looksLikePaymentCard } from "./luhn";
import { resolveOverlaps } from "./overlap";
import { scanText } from "./scan";
import type { Detection } from "./types";

const JWT = [
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
  "eyJzdWIiOiIxMjMifQ",
  "dGVzdHNpZ25hdHVyZQ",
].join(".");
const STRIPE_TEST_KEY = ["sk", "test", "4eC39HqLyjWDarjtT1zdp7dc"].join("_");
const GITHUB_TEST_TOKEN = ["ghp", "abcdefghijklmnopqrstuvwxyz1234567890"].join("_");

function values(input: string, detectorId?: string): string[] {
  const { detections } = scanText(input);
  return detections
    .filter((item) => (detectorId ? item.detectorId === detectorId : true))
    .map((item) => item.value);
}

function detection(partial: Partial<Detection> & Pick<Detection, "id" | "start" | "end">): Detection {
  return {
    detectorId: "x",
    category: "personal",
    label: "x",
    description: "x",
    severity: "medium",
    confidence: "medium",
    value: "x",
    placeholderKind: "X",
    ...partial,
  };
}

describe("email detection", () => {
  test("detects standard addresses", () => {
    expect(values("Contact ada@example.com please", "email")).toEqual(["ada@example.com"]);
  });

  test("ignores non-emails", () => {
    expect(values("user at example dot com", "email")).toEqual([]);
  });
});

describe("phone detection", () => {
  test("detects E.164 numbers", () => {
    expect(values("Phone: +91 9876543210", "phone")[0]?.replace(/\s/g, "")).toBe("+919876543210");
  });

  test("ignores short digit runs", () => {
    expect(values("code 12345", "phone")).toEqual([]);
  });
});

describe("IP detection", () => {
  test("detects IPv4", () => {
    expect(values("host 10.8.0.14 connected", "ipv4")).toEqual(["10.8.0.14"]);
  });

  test("rejects invalid IPv4 octets", () => {
    expect(values("999.1.1.1", "ipv4")).toEqual([]);
  });

  test("detects compressed IPv6", () => {
    expect(values("addr 2001:db8:85a3::8a2e:370:7334", "ipv6")).toEqual([
      "2001:db8:85a3::8a2e:370:7334",
    ]);
  });
});

describe("secret detection", () => {
  test("detects stripe-style keys", () => {
    expect(values(STRIPE_TEST_KEY, "api-key")[0]).toBe(STRIPE_TEST_KEY);
  });

  test("detects labeled api keys", () => {
    expect(values("api_key=example_secret_123456", "api-key")).toContain("example_secret_123456");
  });

  test("detects git tokens", () => {
    expect(values(GITHUB_TEST_TOKEN, "git-token")).toHaveLength(1);
  });

  test("detects connection strings with credentials", () => {
    expect(
      values("postgres://reports:super-secret@db.internal:5432/app", "connection-string"),
    ).toHaveLength(1);
  });

  test("detects private key blocks", () => {
    const pem = ["-----BEGIN PRIVATE", "KEY-----\nMIIFAKE\n-----END PRIVATE", "KEY-----"].join(" ");
    expect(values(pem, "private-key")).toHaveLength(1);
  });
});

describe("JWT detection", () => {
  test("detects well-formed JWTs", () => {
    expect(values(`token ${JWT}`, "jwt")).toEqual([JWT]);
  });

  test("ignores three-part strings without a JWT header", () => {
    expect(values("aaaa.bbbb.ccccdddd", "jwt")).toEqual([]);
  });
});

describe("password detection", () => {
  test("detects assignments", () => {
    expect(values('password="correct-horse-battery"', "password")).toEqual(["correct-horse-battery"]);
  });

  test("ignores boolean placeholders", () => {
    expect(values("password: true", "password")).toEqual([]);
  });
});

describe("card validation", () => {
  test("accepts a Luhn-valid test Visa", () => {
    expect(isValidLuhn("4111111111111111")).toBe(true);
    expect(looksLikePaymentCard("4111111111111111")).toBe(true);
    expect(values("Card 4111 1111 1111 1111", "payment-card")[0]).toBe("4111 1111 1111 1111");
  });

  test("rejects checksum failures", () => {
    expect(looksLikePaymentCard("4111111111111112")).toBe(false);
    expect(values("4111111111111112", "payment-card")).toEqual([]);
  });
});

describe("overlapping detections", () => {
  test("keeps the longer span", () => {
    const resolved = resolveOverlaps([
      detection({ id: "short", start: 2, end: 5, severity: "high" }),
      detection({ id: "long", start: 0, end: 8, severity: "low" }),
    ]);
    expect(resolved.map((item) => item.id)).toEqual(["long"]);
  });
});

describe("false positives", () => {
  test("does not treat version triplets as IPv4", () => {
    expect(values("release 1.2.3 shipped", "ipv4")).toEqual([]);
  });

  test("does not treat unlabeled 10-digit ids as phones", () => {
    expect(values("id 9876543210", "phone")).toEqual([]);
  });
});

describe("malformed input", () => {
  test("handles empty and odd strings", () => {
    expect(scanText("").detections).toEqual([]);
    expect(scanText("   \n\t").detections).toEqual([]);
    expect(Array.isArray(scanText("{not json").detections)).toBe(true);
    expect(Array.isArray(scanWithAdvanced("\u0000\uFFFD").detections)).toBe(true);
  });
});

describe("JSON-aware detection", () => {
  test("flags sensitive JSON fields", () => {
    const json = '{"password":"s3cret-value","ok":true}';
    const detections = detectionsFromJson(json);
    expect(detections.map((item) => item.value)).toContain("s3cret-value");
  });

  test("ignores non-JSON", () => {
    expect(detectionsFromJson("password=s3cret-value")).toEqual([]);
  });
});
