import { describe, expect, test } from "bun:test";
import { scanText } from "../detection/scan";
import type { Detection } from "../detection/types";
import { canRedo, canUndo, createHistory, pushHistory, redoHistory, undoHistory } from "./history";
import { redactDetections } from "./redact";

function selected(input: string): { detections: Detection[]; ids: Set<string> } {
  const detections = scanText(input).detections;
  return { detections, ids: new Set(detections.map((item) => item.id)) };
}

describe("placeholder consistency", () => {
  test("reuses placeholders for repeated values", () => {
    const input = "ada@example.com then ada@example.com and bob@example.org";
    const { detections, ids } = selected(input);
    const result = redactDetections(input, detections, ids);
    expect(result.text).toBe("[EMAIL_1] then [EMAIL_1] and [EMAIL_2]");
  });
});

describe("whitespace preservation", () => {
  test("keeps surrounding whitespace and newlines", () => {
    const input = "User: ada@example.com\n\n\tNext line";
    const { detections, ids } = selected(input);
    const result = redactDetections(input, detections, ids);
    expect(result.text).toBe("User: [EMAIL_1]\n\n\tNext line");
  });

  test("returns the original string when nothing is selected", () => {
    const input = "plain text\nwith breaks";
    const result = redactDetections(input, [], new Set());
    expect(result.text).toBe(input);
  });
});

describe("undo and redo", () => {
  test("restores prior snapshots", () => {
    let history = createHistory("original");
    history = pushHistory(history, "sanitized");
    expect(history.present).toBe("sanitized");
    expect(canUndo(history)).toBe(true);

    history = undoHistory(history);
    expect(history.present).toBe("original");
    expect(canRedo(history)).toBe(true);

    history = redoHistory(history);
    expect(history.present).toBe("sanitized");
  });
});

describe("JSON redaction", () => {
  test("replaces values without dropping structure", () => {
    const input = '{"email":"ada@example.com"}';
    const { detections, ids } = selected(input);
    const result = redactDetections(input, detections, ids);
    expect(result.text).toBe('{"email":"[EMAIL_1]"}');
    expect(() => JSON.parse(result.text)).not.toThrow();
  });
});

describe("original input safety", () => {
  test("does not mutate the original string", () => {
    const input = "API_KEY=example_secret_123456";
    const frozen = input;
    const { detections, ids } = selected(input);
    redactDetections(input, detections, ids);
    expect(input).toBe(frozen);
  });
});
