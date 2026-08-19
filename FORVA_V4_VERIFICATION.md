# FORVA PropTech V4 verification

This V4 package was prepared from the latest uploaded V3 source without modifying the original archive.

## Locked fixes included

1. Hero video is autoplayed, muted, looped, inline, without native controls, and automatically resumes after pause, focus return, visibility return, or hero re-entry.
2. Connect Your Tools includes AI Voice and the supported lead, messaging, calendar, CRM, qualification, follow-up, booking, and notification capabilities.
3. Homepage contains a 10-card testimonial section with names, roles, profile images, and testimonial copy.
4. Standalone FORVA mark is rebuilt from the canonical A/house portion only. The stray V fragment is removed.
5. Features page includes all nine supplied feature visuals plus a dedicated AI Voice capability section.
6. How It Works is rebuilt as a light, complete 10-step workflow including AI Voice, booking, pipeline updates, notifications, and continued follow-up.
7. Pricing keeps Solo $49, Team $129, and Agency $249 with a stronger conversion-focused presentation and 7-day trial CTA.
8. Shared logo component now uses canonical transparent full-logo variants and the corrected standalone mark across public, auth, app, and admin surfaces.
9. Supabase browser configuration includes the supplied project URL and anon key, validates that the key project ref matches the URL, persists sessions, and keeps service-role credentials out of frontend code.

## AI Voice status

V4 presents and structures AI Voice for Twilio-powered inbound and outbound calling, conversational qualification, follow-up, appointment assistance, call outcomes, and realtor handoff. Production calls require the future Twilio account, voice-enabled number, and credentials. No fake live Twilio connection is claimed.

## Environment

`.env.local` and `.env.example` contain the supplied browser-safe VITE Supabase configuration. The same browser-safe values are also used as frontend fallbacks so a GitHub import into Bolt does not fail merely because Bolt has not copied local environment files yet. A Supabase service-role key must never be placed in frontend code.
