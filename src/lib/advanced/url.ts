import { matchAll } from "../detection/match";
import type { Detection } from "../detection/types";

const URL_PATTERN = /\bhttps?:\/\/[^\s<>"']+/gi;

const SENSITIVE_PARAMS = new Set([
  "token",
  "access_token",
  "refresh_token",
  "id_token",
  "api_key",
  "apikey",
  "key",
  "password",
  "passwd",
  "secret",
  "auth",
  "authorization",
  "session",
  "sessionid",
  "code",
  "client_secret",
]);

export function detectionsFromUrls(input: string): Detection[] {
  const detections: Detection[] = [];

  for (const match of matchAll(URL_PATTERN, input)) {
    const raw = match[0].replace(/[),.;]+$/, "");
    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      continue;
    }

    for (const [name, value] of parsed.searchParams.entries()) {
      if (!SENSITIVE_PARAMS.has(name.toLowerCase()) || !value) continue;
      const encoded = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
      const unencoded = `${name}=${value}`;
      const relative =
        raw.indexOf(unencoded) !== -1
          ? raw.indexOf(unencoded) + name.length + 1
          : raw.indexOf(encoded) !== -1
            ? raw.indexOf(encoded) + encodeURIComponent(name).length + 1
            : -1;
      if (relative < 0) continue;

      const start = match.index + relative;
      const end = start + value.length;
      detections.push({
        id: `url-param:${start}:${end}`,
        detectorId: "url-param",
        category: "credentials",
        label: "URL secret parameter",
        description: `Query parameter "${name}"`,
        severity: "high",
        confidence: "high",
        start,
        end,
        value,
        placeholderKind: "URL_SECRET",
      });
    }
  }

  return detections;
}
