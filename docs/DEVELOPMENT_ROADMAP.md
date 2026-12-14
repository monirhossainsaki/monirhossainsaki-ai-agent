# All Social Media Hub — Development Roadmap

This roadmap tracks work on the `development` branch. The `main` branch remains the production baseline until changes are reviewed and deliberately merged.

## Current repository audit

- Next.js 16 / React 19 application.
- Existing bilingual (Bangla/English) interface and dark/light theme.
- Post composer supports platform selection, title, caption, hashtags, location, media selection, and a preview.
- Drafts, language, and theme are currently stored in browser localStorage.
- The current UI does not publish or schedule posts to social networks.
- Selected media is represented in a draft by its filename only; it is not durably uploaded or synchronized across devices.
- The repository also contains the Eve agent scaffold and Better Auth/Vercel authentication setup. These should be preserved unless a deliberate architecture change is required.

## Delivery phases

### Phase 1 — Stabilize the existing application
- Preserve the current production branch.
- Review app routes, authentication, environment configuration, and deployment settings.
- Add reliable form validation, draft editing/update behavior, and clear publishing-state labels.
- Ensure mobile and desktop layouts remain usable.
- Add a small, focused verification step for every change.

### Phase 2 — Persistent workspace
- Select and configure a database and durable media storage.
- Add authenticated user-owned drafts and post records.
- Store uploaded media securely and associate it with drafts.
- Keep secrets and provider tokens on the server; never expose them in client code.

### Phase 3 — Publishing infrastructure
- Define a provider adapter per social network.
- Implement OAuth authorization and token refresh only after each platform's developer app and permissions are approved.
- Add server-side publishing jobs, retry handling, idempotency, and status history.
- Implement scheduled publishing using a reliable background scheduler/queue.
- Clearly mark unsupported features and manual-share workflows. Never show a post as published unless the provider confirms success.

### Phase 4 — Platform integrations
- Facebook Pages and Instagram professional accounts through Meta's approved APIs.
- YouTube uploads through the YouTube Data API and required OAuth scopes.
- TikTok only after required app review and Content Posting API approval.
- Telegram through a bot with explicit channel/chat permissions.
- WhatsApp and IMO only for capabilities officially supported by their public APIs; do not promise general Status publishing without a supported API.

### Phase 5 — Release readiness
- Add privacy, data deletion, account disconnect, and export controls.
- Test upload limits, file types, authentication failures, expired tokens, retries, and scheduled jobs.
- Review accessibility, responsive layouts, security headers, and production environment variables.
- Deploy to a Vercel preview first; production release requires review and explicit approval.

## External prerequisites

Real publishing cannot be completed by code alone. Each provider requires its own developer application, approved permissions, OAuth setup, and credentials. Database and storage services also require project credentials. Secrets must be entered into Vercel Environment Variables by the account owner and must never be pasted into chat or committed to Git.

## Current status

- [x] Create isolated `development` branch from `main`.
- [x] Audit the current app and document the baseline.
- [ ] Stabilize composer and draft lifecycle.
- [ ] Configure persistent database and media storage.
- [ ] Add provider OAuth and server-side publishing adapters.
- [ ] Add scheduled publishing and status history.
- [ ] Complete security and release checks.
