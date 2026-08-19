# FORVA PropTech V4

V4 working copy created from the uploaded V3 source. V3 was not modified.

Implemented in this V4 pass:
1. Hero video forced autoplay, muted, inline, infinite loop, hidden controls, and resume-on-return behavior.
2. Connect Your Tools expanded with AI Voice (Twilio), Gmail/Email, SMS, Google Calendar, Buyer Intelligence, Automated Follow-Up, Supabase CRM, and Realtor Notifications.
3. Replaced the generic use-case block with a responsive 10-card testimonial presentation.
4. Standalone mark references now use the canonical app icon asset instead of the incorrectly cropped mark containing the V fragment.
5. Features page expanded to include AI Voice inbound/outbound and the broader real system capability set.
6. How It Works rebuilt in the light V4 system with AI Voice, CRM updates, booking, notifications, and handoff.
7. Pricing redesigned around the fixed $49 / $129 / $249 plans and 7-day free trial, with stronger CTA hierarchy and clear Twilio activation language.
8. Shared logo component normalized so landing/auth/app/admin use canonical full or standalone assets by context.
9. Supabase client hardened to read only VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, validate configuration, and persist sessions.

Twilio production calls are intentionally not claimed live until account credentials and a voice-enabled number are connected.
