/* FORVA PropTech V5 settings, notifications, usage and AI Voice readiness */

CREATE TABLE IF NOT EXISTS notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  agent_id uuid NOT NULL UNIQUE REFERENCES agents(id) ON DELETE CASCADE,
  in_app boolean NOT NULL DEFAULT true,
  email boolean NOT NULL DEFAULT true,
  sms boolean NOT NULL DEFAULT true,
  push boolean NOT NULL DEFAULT true,
  events jsonb NOT NULL DEFAULT '{"newLead":true,"hotLead":true,"leadReply":true,"appointment":true,"followUp":true,"voiceOutcome":true,"integration":true,"billing":true}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "notification_preferences_same_client" ON notification_preferences;
CREATE POLICY "notification_preferences_same_client" ON notification_preferences FOR ALL TO authenticated
USING (public.is_super_admin() OR client_id IN (SELECT client_id FROM app_users WHERE user_id=auth.uid()))
WITH CHECK (public.is_super_admin() OR client_id IN (SELECT client_id FROM app_users WHERE user_id=auth.uid()));

CREATE TABLE IF NOT EXISTS ai_voice_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL UNIQUE REFERENCES clients(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  inbound boolean NOT NULL DEFAULT true,
  outbound boolean NOT NULL DEFAULT true,
  voice text NOT NULL DEFAULT 'Professional & warm',
  timezone text NOT NULL DEFAULT 'America/Chicago',
  start text NOT NULL DEFAULT '08:00',
  "end" text NOT NULL DEFAULT '19:00',
  transfer_phone text,
  objective text NOT NULL DEFAULT 'Qualify leads and book appointments',
  qualification text NOT NULL DEFAULT 'Intent, property type, location, budget, timeline, financing',
  booking boolean NOT NULL DEFAULT true,
  live_transfer boolean NOT NULL DEFAULT true,
  recording boolean NOT NULL DEFAULT true,
  provider_number text,
  provider_status text NOT NULL DEFAULT 'awaiting_platform_provisioning',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE ai_voice_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "ai_voice_settings_same_client" ON ai_voice_settings;
CREATE POLICY "ai_voice_settings_same_client" ON ai_voice_settings FOR ALL TO authenticated
USING (public.is_super_admin() OR client_id IN (SELECT client_id FROM app_users WHERE user_id=auth.uid()))
WITH CHECK (public.is_super_admin() OR client_id IN (SELECT client_id FROM app_users WHERE user_id=auth.uid()));

CREATE TABLE IF NOT EXISTS communication_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('email','sms','voice_call','voice_minute','ai_qualification')),
  quantity numeric NOT NULL DEFAULT 1,
  reference_id text,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_communication_usage_client_kind ON communication_usage(client_id,kind,occurred_at DESC);
ALTER TABLE communication_usage ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "communication_usage_same_client" ON communication_usage;
CREATE POLICY "communication_usage_same_client" ON communication_usage FOR SELECT TO authenticated
USING (public.is_super_admin() OR client_id IN (SELECT client_id FROM app_users WHERE user_id=auth.uid()));

CREATE TABLE IF NOT EXISTS sms_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL UNIQUE REFERENCES clients(id) ON DELETE CASCADE,
  auto_reply boolean NOT NULL DEFAULT true,
  sending_hours text NOT NULL DEFAULT '08:00-19:00',
  provider_number text,
  provider_status text NOT NULL DEFAULT 'awaiting_platform_provisioning',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE sms_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "sms_settings_same_client" ON sms_settings;
CREATE POLICY "sms_settings_same_client" ON sms_settings FOR ALL TO authenticated
USING (public.is_super_admin() OR client_id IN (SELECT client_id FROM app_users WHERE user_id=auth.uid()))
WITH CHECK (public.is_super_admin() OR client_id IN (SELECT client_id FROM app_users WHERE user_id=auth.uid()));
