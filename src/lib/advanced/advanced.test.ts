import { describe, expect, test } from "bun:test";
import { detectionsFromCustomRules } from "./custom-rules";
import { detectionsFromUrls } from "./url";
import { scanWithAdvanced } from "./index";

describe("URL query sanitization", () => {
  test("detects sensitive query values", () => {
    const input = "https://api.example.com/callback?token=abc_session_value&ok=1";
    expect(detectionsFromUrls(input).map((item) => item.value)).toEqual(["abc_session_value"]);
  });
});

describe("custom regex rules", () => {
  test("detects user patterns", () => {
    const detections = detectionsFromCustomRules("team-alpha and team-beta", [
      {
        id: "team",
        name: "Team slug",
        pattern: "team-[a-z]+",
        flags: "g",
        placeholderKind: "TEAM",
        category: "business",
        enabled: true,
      },
    ]);
    expect(detections.map((item) => item.value)).toEqual(["team-alpha", "team-beta"]);
  });
});

describe("combined advanced scan", () => {
  test("keeps JSON, URL and base detectors together", () => {
    const input = '{"email":"ada@example.com"}\nhttps://x.test/?api_key=abcdefghijkl';
    const { detections } = scanWithAdvanced(input);
    expect(detections.some((item) => item.value === "ada@example.com")).toBe(true);
    expect(detections.some((item) => item.value === "abcdefghijkl")).toBe(true);
  });
});
