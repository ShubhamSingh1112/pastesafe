# PasteSafe

Privacy-first text sanitization that runs entirely in your browser.

PasteSafe helps you find and redact common sensitive values before sharing text with AI tools, issue trackers, repositories or public platforms. It does not send pasted content to a server, and it does not claim to catch every secret.

## Requirements

- [Bun](https://bun.sh) 1.4 or later
- Node.js 22 (used by Vite during builds; pinned via `.nvmrc`)

## Scripts

```bash
bun install
bun run dev
bun test
bun run check
bun run build
bun run preview
```

The production build emits a static site in `dist/`. Host that folder on any static file host. No backend is required.

## Deploying to Netlify

`netlify.toml` is preconfigured for zero-config Netlify deployment:

- **Build command:** `bun test && bun run build`
- **Publish directory:** `dist`
- **Node version:** `22` (`.nvmrc`)
- **Bun:** Detected automatically from `bun.lock` (if your Netlify build image uses an older Bun version, set `BUN_VERSION=1.4.4` under **Site configuration -> Environment variables**)
- **Security headers:** Strict `Content-Security-Policy` with `connect-src 'none'` to enforce zero network requests, plus `X-Frame-Options`, `Referrer-Policy`, and immutable caching for `/assets/*`
- **SPA fallback:** `/* -> /index.html` (`200`)

### Push to Git and Deploy

```bash
git remote add origin <your-git-repository-url>
git push -u origin main
```

Then connect the repository in Netlify (**Add new site -> Import an existing project**), or deploy directly with the Netlify CLI:

```bash
netlify deploy --prod
```

## Privacy

- Detection and redaction run locally.
- Source text is not persisted by default.
- Settings (theme, preset, custom regex) may be stored in `localStorage`.
- Downloaded JSON includes placeholders and categories, not original secret values.

## Limits

PasteSafe uses deterministic patterns and light context checks. Encoded secrets, unusual formats, screenshots and novel credential types can be missed. Always review detections before sharing.
