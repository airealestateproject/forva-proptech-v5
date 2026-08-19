# FORVA PropTech V5

V5 is based on the verified V4 project and focuses on the remaining dashboard, settings, billing, usage, integration, AI Voice, feature-readability, and admin experience fixes.

## V5 changes

- Features AI Voice section converted to the same readable light V5 design system.
- Integrations reorganized into customer-owned connections and FORVA-managed platform services.
- Meta and Google setup use production OAuth URL hooks via environment variables.
- Google is presented as one authorization for Gmail and Calendar.
- Website setup provides a webhook endpoint workflow.
- FORVA SMS and AI Voice no longer ask agents for Twilio credentials.
- Notifications expanded to in-app, email, SMS, PWA push, and granular alert types.
- Billing redesigned with clearer value, plan capacity, PayPal checkout, plan comparison, and AI Voice positioning.
- Usage expanded to live account, messaging, AI Voice, qualification, appointment, follow-up, and closed-deal metrics.
- AI Voice now has self-service workspace configuration for inbound, outbound, voice persona, calling hours, qualification, booking, and handoff.
- New Supabase migration adds notification preferences, AI Voice settings, and communication usage tracking.
- Super Admin moved to the V5 light content system and adds an Operations page for service health and backend readiness.
- V4 Supabase environment values were preserved in `.env.local`.

## Production connection hooks

Customer-owned provider apps still require provider credentials before OAuth can be live:

- `VITE_META_CONNECT_URL`
- `VITE_GOOGLE_CONNECT_URL`
- `VITE_PUBLIC_APP_URL`

These do not expose provider secrets. Meta/Google credentials should remain server-side in the production OAuth implementation.

FORVA-managed Twilio, OpenAI, n8n, Supabase, SMS, and AI Voice infrastructure should remain backend-only.
