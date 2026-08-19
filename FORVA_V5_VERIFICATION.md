# FORVA PropTech V5 Verification

Static verification completed before packaging.

- AI Voice marketing section uses the uniform light V5 visual system.
- Integration dashboard includes Meta, Instagram, Google, Website/Webhook, FORVA SMS, and FORVA AI Voice.
- Google setup is one customer authorization for Gmail and Google Calendar.
- Website setup exposes a copyable webhook endpoint.
- SMS is FORVA managed and has customer-facing messaging preferences, not Twilio credentials.
- Notification settings include in-app, email, SMS, PWA push, and granular business events.
- Billing has plan value, capacity, full feature positioning, PayPal checkout actions, and AI Voice positioning.
- Usage reads live account counts and communication usage tables instead of displaying "Not available yet" cards.
- AI Voice has self-service inbound, outbound, voice persona, hours, qualification, booking, and handoff settings.
- V5 Supabase migration adds notification_preferences, ai_voice_settings, sms_settings, and communication_usage tables with RLS.
- Super Admin uses the new light content system and includes a functional Operations route.
- Standalone logo mark sizing was corrected to prevent the oversized/cropped admin logo issue.
- Supabase URL and anon key values from V4 are preserved in `.env.local`.
- Changed TS/TSX files passed TypeScript syntax transpilation.

Full `npm ci` / Vite build could not be completed in this container because npm package tarballs are not available in the local cache. Bolt should install dependencies from the repository and perform the final runtime build check.
