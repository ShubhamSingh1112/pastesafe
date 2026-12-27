import type { Detection } from "../detection/types";
import { isJsonDocument } from "../advanced/json";

export function downloadText(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function sanitizedTxt(text: string): string {
  return text;
}

export function sanitizedJsonPayload(
  sanitized: string,
  detections: readonly Detection[],
  replacements: readonly { detectionId: string; placeholder: string }[],
): string {
  const payload = {
    sanitized,
    isJson: isJsonDocument(sanitized),
    detectionCount: detections.length,
    replacements: replacements.map((item) => ({
      placeholder: item.placeholder,
      detectorId: detections.find((detection) => detection.id === item.detectionId)?.detectorId,
      category: detections.find((detection) => detection.id === item.detectionId)?.category,
    })),
    note: "Original values are omitted. PasteSafe processed this text locally.",
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}
