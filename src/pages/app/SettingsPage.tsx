import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { User, Building2, Users, Bell, Plug, Shield, Mail, Camera, Facebook, Instagram, Globe, Calendar, MessageSquare, Check, CreditCard, ChartBar as BarChart3, PhoneCall, Sparkles, Eye, EyeOff, Loader as Loader2, CircleAlert as AlertCircle, UserPlus, Upload } from 'lucide-react';
import { Seo } from '@/components/shared/Seo';
import { PageHeader } from '@/components/shared/SectionHeading';
import { Modal } from '@/components/shared/Modal';
import { IntegrationSetupModal, type IntegrationSetupTarget, type IntegrationKind } from '@/components/app/IntegrationSetupModal';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { plans, trialDurationDays } from '@/data/plans';
import type { Section } from './settingsSections';
import { subscriptionStatusConfig, trialStatusConfig } from './settingsSections';

const sections: { key: Section; label: string; icon: typeof User }[] = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'business', label: 'Business', icon: Building2 },
  { key: 'team', label: 'Team', icon: Users },
  { key: 'integrations', label: 'Integrations', icon: Plug },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'billing', label: 'Billing & Subscription', icon: CreditCard },
  { key: 'usage', label: 'Usage', icon: BarChart3 },
  { key: 'ai_voice', label: 'AI Voice', icon: PhoneCall },
  { key: 'security', label: 'Security', icon: Shield },
];

interface Integration {
  name: string;
  icon: typeof Facebook;
  kind: IntegrationKind;
  status: 'connect' | 'platform' | 'ready';
  desc: string;
  detail: string;
}

const integrations: Integration[] = [
  { name: 'Facebook / Meta', icon: Facebook, kind: 'meta', status: 'connect', desc: 'Facebook Lead Ads and Meta lead sources.', detail: 'Customer authorization required' },
  { name: 'Instagram', icon: Instagram, kind: 'meta', status: 'connect', desc: 'Instagram business lead activity through Meta.', detail: 'Connected with Meta authorization' },
  { name: 'Google', icon: Mail, kind: 'google', status: 'connect', desc: 'Gmail and Google Calendar in one authorization.', detail: 'Email + Calendar' },
  { name: 'Website / Webhook', icon: Globe, kind: 'website', status: 'ready', desc: 'Forms, landing pages, webhooks, and custom API capture.', detail: 'Webhook ready' },
  { name: 'FORVA SMS', icon: MessageSquare, kind: 'sms', status: 'platform', desc: 'Two-way SMS, automated follow-up, and reminders.', detail: 'FORVA managed' },
  { name: 'FORVA AI Voice', icon: PhoneCall, kind: 'ai_voice', status: 'platform', desc: 'Inbound and outbound AI calling, qualification, and booking.', detail: 'FORVA managed' },
];

const integrationStatus = {
  connect: { label: 'Connect Account', classes: 'bg-amber-50 text-amber-700 border border-amber-200' },
  platform: { label: 'Platform Provided', classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  ready: { label: 'Ready to Configure', classes: 'bg-blue-50 text-blue-700 border border-blue-200' },
};

export function SettingsPage() {
  const { isAgency, isSuperAdmin } = useAuth();
  const [section, setSection] = useState<Section>('profile');
  const [integrationTarget, setIntegrationTarget] = useState<IntegrationSetupTarget | null>(null);

  const visibleSections = sections.filter(
    (s) => s.key !== 'team' || isAgency || isSuperAdmin,
  );

  return (
    <>
      <Seo title="Settings" noindex />
      <div className="space-y-5">
        <PageHeader title="Settings" subtitle="Manage your account and preferences" />

        <div className="grid gap-5 lg:grid-cols-[200px_1fr]">
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col" aria-label="Settings sections">
            {visibleSections.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setSection(s.key)}
                className={`flex flex-shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  section === s.key
                    ? 'bg-accent-500/15 text-blue-600'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <s.icon size={16} />
                <span>{s.label}</span>
              </button>
            ))}
          </nav>

          <div className="card p-5 sm:p-6">
            {section === 'profile' && <ProfileSection />}
            {section === 'business' && <BusinessSection />}
            {section === 'team' && (isAgency || isSuperAdmin) && <TeamSection />}
            {section === 'notifications' && <NotificationsSection />}
            {section === 'integrations' && (
              <IntegrationsSection onOpenSetup={(target) => setIntegrationTarget(target)} onOpenVoice={() => setSection('ai_voice')} />
            )}
            {section === 'billing' && <BillingSection />}
            {section === 'usage' && <UsageSection />}
            {section === 'ai_voice' && <AIVoiceSection />}
            {section === 'security' && <SecuritySection />}
          </div>
        </div>
      </div>

      {integrationTarget && (
        <IntegrationSetupModal target={integrationTarget} onClose={() => setIntegrationTarget(null)} />
      )}
    </>
  );
}

// ---------- Profile Section ----------

function ProfileSection() {
  const { user, profile, refreshUser } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFullName(user?.name ?? '');
    setPhone(profile?.phone ?? '');
    setAvatarUrl(profile?.avatarUrl ?? null);
  }, [user, profile]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setMessage({ type: 'error', text: 'Please select a JPEG, PNG, WebP, or GIF image.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be under 5 MB.' });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { cacheControl: '3600', upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      if (profile?.agentId) {
        const { error: updateError } = await supabase
          .from('agents')
          .update({ avatar_url: publicUrl })
          .eq('id', profile.agentId);
        if (updateError) throw updateError;
      }

      setAvatarUrl(publicUrl);
      await refreshUser();
      setMessage({ type: 'success', text: 'Profile photo updated.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to upload photo.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setMessage(null);

    try {
      const updates: Promise<unknown>[] = [];

      if (fullName !== user.name) {
        updates.push(
          supabase.auth.updateUser({ data: { full_name: fullName } }),
        );
      }

      if (profile?.agentId) {
        if (fullName !== user.name) {
          updates.push(
            Promise.resolve(
              supabase
                .from('agents')
                .update({ full_name: fullName })
                .eq('id', profile.agentId),
            ),
          );
        }
        if (phone !== profile.phone) {
          updates.push(
            Promise.resolve(
              supabase
                .from('agents')
                .update({ phone })
                .eq('id', profile.agentId),
            ),
          );
        }
      }

      if (updates.length === 0) {
        setMessage({ type: 'success', text: 'No changes to save.' });
        setSaving(false);
        return;
      }

      const results = await Promise.all(updates);
      const errorResult = results.find(
        (r) => r && typeof r === 'object' && 'error' in r && (r as { error: { message: string } }).error,
      );
      if (errorResult) throw new Error((errorResult as { error: { message: string } }).error.message);

      await refreshUser();
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.name.split(' ').map((n) => n[0]).join('') || 'U';

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <h2 className="text-sm font-semibold text-slate-900">Profile</h2>
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 overflow-hidden rounded-2xl bg-accent-gradient">
          {avatarUrl ? (
            <img src={avatarUrl} alt={user?.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-lg font-bold text-slate-900">
              {initials}
            </div>
          )}
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            className="btn-secondary text-xs"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || !profile?.agentId}
          >
            {uploading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Camera size={14} />
                Change photo
              </>
            )}
          </button>
          {!profile?.agentId && (
            <p className="mt-1 text-xs text-slate-400">Photo upload requires an agent profile.</p>
          )}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input
            id="name"
            className="input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name"
          />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className="input opacity-60"
            value={user?.email ?? ''}
            readOnly
            aria-readonly
          />
          <p className="mt-1 text-xs text-slate-400">
            Email changes are managed through Security settings below.
          </p>
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone</label>
          <input
            id="phone"
            className="input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="No phone on file"
          />
        </div>
      </div>
      <FormActions saving={saving} message={message} />
    </form>
  );
}

// ---------- Business Section ----------

function BusinessSection() {
  const { profile, canEditBusiness } = useAuth();
  const [clientName, setClientName] = useState('');
  const [market, setMarket] = useState('');
  const [timezone, setTimezone] = useState('');
  const [bookingUrl, setBookingUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setClientName(profile?.clientName ?? '');
    setMarket(profile?.clientMarket ?? '');
    setTimezone(profile?.clientTimezone ?? '');
    setBookingUrl(profile?.clientBookingUrl ?? '');
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.clientId) {
      setMessage({ type: 'error', text: 'No business record found for your account.' });
      return;
    }
    setSaving(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from('clients')
        .update({
          name: clientName,
          market,
          timezone,
          booking_url: bookingUrl || null,
        })
        .eq('id', profile.clientId);

      if (error) throw error;
      setMessage({ type: 'success', text: 'Business settings updated successfully.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update business settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <h2 className="text-sm font-semibold text-slate-900">Business</h2>
      <div>
        <label className="label">Account type</label>
        <div className="flex gap-3">
          <div className={`flex-1 rounded-lg border p-3 text-sm ${profile?.clientName ? 'border-blue-400 bg-blue-50' : 'border-slate-200'}`}>
            <p className="font-medium text-slate-900">Agency / Team</p>
            <p className="text-xs text-slate-400">Multiple agents</p>
          </div>
          <div className={`flex-1 rounded-lg border p-3 text-sm ${!profile?.clientName ? 'border-blue-400 bg-blue-50' : 'border-slate-200'}`}>
            <p className="font-medium text-slate-900">Individual Agent</p>
            <p className="text-xs text-slate-400">Solo realtor</p>
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="agency">Business name</label>
          <input
            id="agency"
            className="input"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            disabled={!canEditBusiness}
            placeholder="Not available yet"
          />
          {!canEditBusiness && (
            <p className="mt-1 text-xs text-slate-400">Only agency owners and admins can edit business details.</p>
          )}
        </div>
        <div>
          <label className="label" htmlFor="market">Market</label>
          <input
            id="market"
            className="input"
            value={market}
            onChange={(e) => setMarket(e.target.value)}
            disabled={!canEditBusiness}
            placeholder="Not available yet"
          />
        </div>
        <div>
          <label className="label" htmlFor="timezone">Timezone</label>
          <input
            id="timezone"
            className="input"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            disabled={!canEditBusiness}
            placeholder="Not available yet"
          />
        </div>
        <div>
          <label className="label" htmlFor="bookingUrl">Booking URL</label>
          <input
            id="bookingUrl"
            className="input"
            value={bookingUrl}
            onChange={(e) => setBookingUrl(e.target.value)}
            disabled={!canEditBusiness}
            placeholder="Not available yet"
          />
        </div>
      </div>
      {canEditBusiness ? (
        <FormActions saving={saving} message={message} />
      ) : (
        <p className="text-xs text-slate-400">
          Business settings are read-only for your role. Contact your agency owner to make changes.
        </p>
      )}
    </form>
  );
}

// ---------- Team Section ----------

function TeamSection() {
  const [showInvite, setShowInvite] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">Team Members</h2>
        <button type="button" className="btn-primary text-xs" onClick={() => setShowInvite(true)}>
          <UserPlus size={14} />
          Invite Member
        </button>
      </div>
      <p className="text-sm text-slate-500">
        Manage your agency team members and their roles. Full team management is available on the Team page.
      </p>
      <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">
        Team member invitations will appear here once configured.
      </div>

      {showInvite && (
        <Modal title="Invite Team Member" onClose={() => setShowInvite(false)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Enter the email address of the person you'd like to invite to your agency. They will receive an invitation to join your FORVA PropTech workspace.
            </p>
            <div>
              <label className="label" htmlFor="inviteEmail">Email address</label>
              <input id="inviteEmail" type="email" className="input" placeholder="colleague@example.com" />
            </div>
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
              <p className="text-xs text-amber-700">
                Invitation delivery is not yet configured. No email will be sent until the invitation system is activated. Please contact support to enable team invitations.
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowInvite(false)} className="btn-secondary">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                className="btn-primary"
                disabled
              >
                Send Invite
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------- Notifications Section ----------

function NotificationsSection() {
  const { profile } = useAuth();
  const [channels, setChannels] = useState({ inApp: true, email: true, sms: true, push: true });
  const [events, setEvents] = useState({
    newLead: true, hotLead: true, leadReply: true, appointment: true,
    followUp: true, voiceOutcome: true, integration: true, billing: true,
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile?.agentId) return;
    supabase.from('notification_preferences').select('*').eq('agent_id', profile.agentId).maybeSingle().then(({ data }) => {
      if (!data) return;
      setChannels({ inApp: data.in_app ?? true, email: data.email ?? true, sms: data.sms ?? true, push: data.push ?? true });
      if (data.events && typeof data.events === 'object') setEvents((prev) => ({ ...prev, ...data.events }));
    });
  }, [profile?.agentId]);

  const save = async () => {
    setSaved(false);
    if (profile?.agentId && profile?.clientId) {
      await supabase.from('notification_preferences').upsert({
        agent_id: profile.agentId, client_id: profile.clientId,
        in_app: channels.inApp, email: channels.email, sms: channels.sms, push: channels.push,
        events, updated_at: new Date().toISOString(),
      }, { onConflict: 'agent_id' });
    }
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const channelRows = [
    ['inApp','In-app','Bell icon, notification center, and realtime dashboard alerts.'],
    ['email','Email','Important lead, booking, billing, and workflow alerts by email.'],
    ['sms','SMS','Urgent lead and appointment alerts to the assigned agent.'],
    ['push','Push / PWA','Mobile and installed-app push notifications when available.'],
  ] as const;
  const eventRows = [
    ['newLead','New lead captured'], ['hotLead','Hot / high-intent lead'], ['leadReply','Lead replied'],
    ['appointment','Appointment booked, changed, or cancelled'], ['followUp','Follow-up due, sent, or failed'],
    ['voiceOutcome','AI Voice call outcome / live handoff'], ['integration','Integration or workflow issue'], ['billing','Billing and subscription alerts'],
  ] as const;

  return <div className="space-y-6">
    <div><h2 className="text-base font-bold text-slate-900">Notification Center</h2><p className="mt-1 text-sm text-slate-500">Choose how FORVA keeps you and your team informed across web and mobile.</p></div>
    <div className="grid gap-3 md:grid-cols-2">
      {channelRows.map(([key,label,desc]) => <label key={key} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-slate-900">{label}</p><p className="mt-1 text-xs leading-5 text-slate-500">{desc}</p></div><Toggle on={channels[key]} onToggle={()=>setChannels(v=>({...v,[key]:!v[key]}))}/></div>
      </label>)}
    </div>
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <div className="mb-4"><h3 className="text-sm font-bold text-slate-900">Alert types</h3><p className="text-xs text-slate-500">Control which business events trigger notifications.</p></div>
      <div className="grid gap-2 sm:grid-cols-2">
        {eventRows.map(([key,label]) => <label key={key} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700"><input type="checkbox" checked={events[key]} onChange={()=>setEvents(v=>({...v,[key]:!v[key]}))} className="h-4 w-4 accent-blue-600"/>{label}</label>)}
      </div>
    </div>
    <div className="flex items-center justify-between"><p className="text-xs text-slate-500">Preferences apply to your FORVA user profile.</p><button onClick={save} className="btn-primary">{saved ? 'Saved' : 'Save Preferences'}</button></div>
  </div>;
}

// ---------- Integrations Section ----------

function IntegrationsSection({ onOpenSetup, onOpenVoice }: { onOpenSetup: (target: IntegrationSetupTarget) => void; onOpenVoice: () => void }) {
  const primary = integrations.slice(0,4);
  const provided = integrations.slice(4);
  const open = (int: Integration) => int.kind === 'ai_voice' ? onOpenVoice() : onOpenSetup({ kind:int.kind, name:int.name, description:int.desc });
  const card = (int: Integration) => { const st=integrationStatus[int.status]; return <div key={int.name} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
    <div className="flex items-start gap-3"><div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><int.icon size={19}/></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold text-slate-900">{int.name}</p><span className={`badge ${st.classes}`}>{st.label}</span></div><p className="mt-1 text-xs leading-5 text-slate-500">{int.desc}</p><p className="mt-2 text-[11px] font-semibold text-slate-400">{int.detail}</p></div></div>
    <button type="button" onClick={()=>open(int)} className="btn-outline mt-4 w-full justify-center text-xs">{int.status==='connect' ? 'Connect' : 'Set Up'}</button>
  </div> };
  return <div className="space-y-7">
    <div><h2 className="text-base font-bold text-slate-900">Connections & Integrations</h2><p className="mt-1 text-sm text-slate-500">Connect your accounts once. FORVA handles the automation, CRM, messaging infrastructure, and AI workflow behind the scenes.</p></div>
    <div><div className="mb-3 flex items-end justify-between"><div><h3 className="text-sm font-bold text-slate-900">Your accounts</h3><p className="text-xs text-slate-500">These require customer authorization because the accounts belong to your business.</p></div></div><div className="grid gap-3 md:grid-cols-2">{primary.map(card)}</div></div>
    <div><div className="mb-3"><h3 className="text-sm font-bold text-slate-900">Provided by FORVA</h3><p className="text-xs text-slate-500">No Twilio, OpenAI, Supabase, or n8n credentials are required from agents.</p></div><div className="grid gap-3 md:grid-cols-2">{provided.map(card)}</div></div>
    <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900"><strong>Built-in platform services:</strong> AI qualification, buyer intelligence, automated follow-up, appointment automation, pipeline updates, realtor notifications, Supabase CRM, and workflow orchestration run from the FORVA backend.</div>
  </div>;
}

// ---------- Billing Section ----------

type PlanKey = 'solo' | 'team' | 'agency';

function BillingSection() {
  const [subscription, setSubscription] = useState<{ plan: string; status: string; trial_ends_at: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscribingPlan, setSubscribingPlan] = useState<PlanKey | null>(null);
  const [billingError, setBillingError] = useState<string | null>(null);
  const { profile } = useAuth();

  useEffect(() => {
    async function fetchSubscription() {
      if (!profile?.clientId) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await supabase
          .from('subscriptions')
          .select('plan, status, trial_ends_at')
          .eq('client_id', profile.clientId)
          .order('created_at', { ascending: false });
        const rows = data as { plan: string; status: string; trial_ends_at: string | null }[] | null;
        const active = rows?.find((r) => r.status === 'active') ?? null;
        setSubscription(active ?? rows?.[0] ?? null);
      } catch {
        setSubscription(null);
      } finally {
        setLoading(false);
      }
    }
    fetchSubscription();
  }, [profile?.clientId]);

  const handleSubscribe = async (planKey: PlanKey) => {
    setBillingError(null);

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    const hasSession = !!session;
    const hasAccessToken = !!session?.access_token;
    console.log('[Billing] Session check:', { hasSession, hasAccessToken, sessionError: sessionError?.message });

    if (!session || !session.access_token) {
      setBillingError('Your session has expired. Please sign in again.');
      return;
    }

    setSubscribingPlan(planKey);
    try {
      const { data, error } = await supabase.functions.invoke(
        'paypal-create-subscription',
        {
          body: { plan_key: planKey },
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        },
      );

      if (error) {
        console.error('[Billing] Edge function error:', error.message);
        setBillingError('Unable to start PayPal subscription. Please try again.');
        return;
      }

      const result = data as { success?: boolean; approval_url?: string };
      if (result?.approval_url) {
        window.location.href = result.approval_url;
        return;
      }

      console.error('[Billing] Unexpected response shape:', data);
      setBillingError('Unable to start PayPal subscription. Please try again.');
    } catch (err) {
      console.error('[Billing] Exception during subscription:', err instanceof Error ? err.message : err);
      setBillingError('Unable to start PayPal subscription. Please try again.');
    } finally {
      setSubscribingPlan(null);
    }
  };

  const isActive = subscription?.status === 'active';
  const currentPlan = isActive ? subscription!.plan : 'trial';
  const currentStatus = isActive ? 'active' : 'trialing';

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900">Billing & Subscription</h2><p className="mt-1 text-sm text-slate-500">Choose the capacity your business needs. Every paid plan includes the complete FORVA lead engine, with higher limits and team controls as you grow.</p></div><div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Secure checkout with PayPal</div></div>

      <div className="overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-cyan-50 shadow-sm">
        <div className="grid gap-5 p-5 md:grid-cols-[1fr_auto] md:items-center">
          <div>{loading?<p className="text-sm text-slate-500">Loading current subscription...</p>:<><p className="text-xs font-bold uppercase tracking-[.16em] text-blue-600">Current account</p><div className="mt-2 flex flex-wrap items-center gap-3"><p className="text-2xl font-black capitalize text-slate-950">{currentPlan} plan</p><span className={`badge capitalize ${currentStatus==='trialing' ? subscriptionStatusConfig.trial.classes : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>{currentStatus}</span></div><p className="mt-2 text-sm text-slate-600">{currentPlan==='trial' ? `${trialDurationDays}-day free trial. Explore the full workflow before choosing a plan.` : 'Your FORVA workspace and automation remain active while the subscription is current.'}</p></>}</div>
          <div className="rounded-xl border border-white bg-white/80 px-4 py-3 text-right shadow-sm"><p className="text-xs text-slate-400">Billing provider</p><p className="mt-1 text-sm font-bold text-slate-900">PayPal Subscriptions</p><p className="text-xs text-slate-500">No card stored by FORVA</p></div>
        </div>
      </div>

      {billingError && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3"><AlertCircle size={16} className="text-red-600"/><p className="text-sm text-red-700">{billingError}</p></div>}

      <div>
        <div className="mb-4"><h3 className="text-sm font-bold text-slate-900">Plans built around the same complete lead engine</h3><p className="mt-1 text-xs text-slate-500">Upgrade capacity without rebuilding your workflow. AI qualification, follow-up, booking, CRM, notifications, and core integrations stay connected.</p></div>
        <div className="grid gap-4 xl:grid-cols-3">
          {plans.map((plan)=>{const key=plan.id as PlanKey; const busy=subscribingPlan===key; return <div key={plan.id} className={`relative rounded-2xl border bg-white p-5 shadow-sm ${plan.highlighted?'border-blue-500 ring-2 ring-blue-100':'border-slate-200'}`}>
            {plan.highlighted && <span className="absolute -top-3 left-5 rounded-full bg-blue-600 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">Best value</span>}
            <div className="flex items-start justify-between gap-3"><div><p className="text-lg font-black text-slate-950">{plan.name}</p><p className="mt-1 min-h-10 text-xs leading-5 text-slate-500">{plan.description}</p></div><div className="text-right"><span className="text-3xl font-black text-slate-950">${plan.monthlyPrice}</span><span className="text-xs text-slate-400">/mo</span></div></div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3"><p className="text-xs font-bold text-slate-700">Capacity</p><p className="mt-1 text-sm text-slate-600">{plan.entitlements.maxUsers} {plan.entitlements.maxUsers===1?'user':'users'} · {plan.entitlements.maxActiveLeads.toLocaleString()} active leads/month</p></div>
            <ul className="mt-4 space-y-2">{plan.features.slice(2).map(f=><li key={f} className="flex gap-2 text-xs leading-5 text-slate-600"><Check size={14} className="mt-0.5 flex-shrink-0 text-emerald-600"/>{f}</li>)}</ul>
            <button disabled={subscribingPlan!==null} onClick={()=>handleSubscribe(key)} className={plan.highlighted?'btn-primary mt-5 w-full':'btn-outline mt-5 w-full'}>{busy?<><Loader2 size={14} className="animate-spin"/>Opening PayPal...</>:isActive && currentPlan===key?`Current ${plan.name} Plan`:`Choose ${plan.name}`}</button>
            <p className="mt-2 text-center text-[11px] text-slate-400">7-day free trial for new accounts</p>
          </div>})}
        </div>
      </div>

    <div className="grid gap-3 md:grid-cols-3"><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs font-bold text-slate-900">AI Voice ready</p><p className="mt-1 text-xs leading-5 text-slate-500">Configure AI Voice now. Production call usage can be billed separately when the FORVA Twilio backend is live.</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs font-bold text-slate-900">Upgrade anytime</p><p className="mt-1 text-xs leading-5 text-slate-500">Move from Solo to Team or Agency without losing leads, history, workflows, or settings.</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs font-bold text-slate-900">Centralized billing</p><p className="mt-1 text-xs leading-5 text-slate-500">Subscription status and usage stay visible in FORVA while payments are processed securely through PayPal.</p></div></div>
    </div>
  );
}

// ---------- Usage Section ----------

function UsageSection() {
  const { profile } = useAuth();
  const [stats,setStats]=useState<Record<string,number>>({});
  const [loading,setLoading]=useState(true);
  useEffect(()=>{ (async()=>{
    if(!profile?.clientId){setLoading(false);return;}
    const cid=profile.clientId;
    const results=await Promise.allSettled([
      supabase.from('leads').select('id',{count:'exact',head:true}).eq('client_id',cid),
      supabase.from('appointments').select('id',{count:'exact',head:true}).eq('client_id',cid).neq('status','cancelled'),
      supabase.from('follow_up_jobs').select('id',{count:'exact',head:true}).eq('client_id',cid).eq('status','sent'),
      supabase.from('closed_deals').select('id',{count:'exact',head:true}).eq('client_id',cid),
      supabase.from('conversations').select('id',{count:'exact',head:true}).eq('client_id',cid).eq('channel','email'),
      supabase.from('conversations').select('id',{count:'exact',head:true}).eq('client_id',cid).eq('channel','sms'),
      supabase.from('communication_usage').select('quantity,kind').eq('client_id',cid),
    ]);
    const count=(i:number)=>results[i].status==='fulfilled' ? ((results[i] as PromiseFulfilledResult<any>).value.count ?? 0) : 0;
    let voiceCalls=0, voiceMinutes=0, aiQual=0;
    if(results[6].status==='fulfilled'){ for(const r of ((results[6] as PromiseFulfilledResult<any>).value.data||[])){ if(r.kind==='voice_call') voiceCalls+=Number(r.quantity||0); if(r.kind==='voice_minute') voiceMinutes+=Number(r.quantity||0); if(r.kind==='ai_qualification') aiQual+=Number(r.quantity||0); } }
    setStats({leads:count(0),appointments:count(1),followups:count(2),closed:count(3),email:count(4),sms:count(5),voiceCalls,voiceMinutes,aiQual}); setLoading(false);
  })(); },[profile?.clientId]);
  const cards=[
    ['Total Leads',stats.leads||0,Users],['AI Qualifications',stats.aiQual||0,Sparkles],['Appointments Booked',stats.appointments||0,Calendar],['Follow-ups Sent',stats.followups||0,MessageSquare],
    ['Email Messages',stats.email||0,Mail],['SMS Messages',stats.sms||0,MessageSquare],['AI Voice Calls',stats.voiceCalls||0,PhoneCall],['Voice Minutes',stats.voiceMinutes||0,PhoneCall],['Closed Deals',stats.closed||0,Check],
  ] as const;
  return <div className="space-y-6"><div><h2 className="text-base font-bold text-slate-900">Usage & Capacity</h2><p className="mt-1 text-sm text-slate-500">Live account activity, communication volume, and AI usage in one place.</p></div>
  {loading?<div className="py-12 text-center text-sm text-slate-500">Loading usage...</div>:<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{cards.map(([label,val,Icon])=><div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Icon size={17}/></div><p className="mt-4 text-2xl font-black text-slate-900">{Number(val).toLocaleString()}</p><p className="mt-1 text-xs font-semibold text-slate-500">{label}</p></div>)}</div>}
  <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-900">Usage updates from FORVA workflow events. AI Voice and SMS quantities begin populating automatically when the production communications backend is provisioned.</div></div>;
}

// ---------- AI Voice Section ----------

function AIVoiceSection() {
  const { profile } = useAuth();
  const [form,setForm]=useState({ enabled:false, inbound:true, outbound:true, voice:'Professional & warm', timezone:'America/Chicago', start:'08:00', end:'19:00', transferPhone:'', objective:'Qualify leads and book appointments', qualification:'Intent, property type, location, budget, timeline, financing', booking:true, liveTransfer:true, recording:true });
  const [saved,setSaved]=useState(false);
  useEffect(()=>{ if(!profile?.clientId)return; supabase.from('ai_voice_settings').select('*').eq('client_id',profile.clientId).maybeSingle().then(({data})=>{ if(data) setForm(v=>({...v, enabled:data.enabled??false, inbound:data.inbound??true, outbound:data.outbound??true, voice:data.voice??v.voice, timezone:data.timezone??v.timezone, start:data.start??v.start, end:data.end??v.end, transferPhone:data.transfer_phone??'', objective:data.objective??v.objective, qualification:data.qualification??v.qualification, booking:data.booking??true, liveTransfer:data.live_transfer??true, recording:data.recording??true })); }); },[profile?.clientId]);
  const save=async()=>{ if(profile?.clientId) await supabase.from('ai_voice_settings').upsert({client_id:profile.clientId,enabled:form.enabled,inbound:form.inbound,outbound:form.outbound,voice:form.voice,timezone:form.timezone,start:form.start,end:form.end,transfer_phone:form.transferPhone,objective:form.objective,qualification:form.qualification,booking:form.booking,live_transfer:form.liveTransfer,recording:form.recording,updated_at:new Date().toISOString()},{onConflict:'client_id'}); setSaved(true); setTimeout(()=>setSaved(false),1800); };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900">AI Voice Agent</h2><p className="mt-1 text-sm text-slate-500">Configure how FORVA handles inbound and outbound lead calls. Twilio infrastructure stays in the FORVA backend.</p></div><span className={`badge ${form.enabled?'bg-emerald-50 text-emerald-700 border border-emerald-200':'bg-blue-50 text-blue-700 border border-blue-200'}`}>{form.enabled?'Enabled':'Ready to Configure'}</span></div>
    <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between gap-4"><div><p className="text-sm font-bold text-slate-900">Enable AI Voice for this workspace</p><p className="mt-1 text-xs text-slate-500">Configuration can be completed now. Live calling starts when FORVA provisions the production phone service.</p></div><Toggle on={form.enabled} onToggle={()=>setForm(v=>({...v,enabled:!v.enabled}))}/></div></div>
    <div className="grid gap-3 md:grid-cols-3">{[['Inbound AI Calls','Answer, qualify, route, and book.'],['Outbound Follow-Up','Call new and existing leads automatically.'],['Live Realtor Handoff','Transfer hot or complex leads to a human.']].map(([a,b])=><div key={a} className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-sm font-bold text-slate-900">{a}</p><p className="mt-1 text-xs leading-5 text-slate-500">{b}</p></div>)}</div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-bold text-slate-900">Calling & availability</h3><div className="mt-4 space-y-4">
        <label className="flex items-center justify-between"><span className="text-sm text-slate-700">Inbound calls</span><Toggle on={form.inbound} onToggle={()=>setForm(v=>({...v,inbound:!v.inbound}))}/></label>
        <label className="flex items-center justify-between"><span className="text-sm text-slate-700">Outbound follow-up</span><Toggle on={form.outbound} onToggle={()=>setForm(v=>({...v,outbound:!v.outbound}))}/></label>
        <div><label className="label text-slate-600">Voice persona</label><select className="input bg-white text-slate-900 border-slate-200" value={form.voice} onChange={e=>setForm(v=>({...v,voice:e.target.value}))}><option>Professional & warm</option><option>Friendly & conversational</option><option>Concise & direct</option></select></div>
        <div className="grid grid-cols-2 gap-3"><div><label className="label text-slate-600">Start</label><input type="time" className="input bg-white text-slate-900 border-slate-200" value={form.start} onChange={e=>setForm(v=>({...v,start:e.target.value}))}/></div><div><label className="label text-slate-600">End</label><input type="time" className="input bg-white text-slate-900 border-slate-200" value={form.end} onChange={e=>setForm(v=>({...v,end:e.target.value}))}/></div></div>
      </div></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-bold text-slate-900">Qualification, booking & handoff</h3><div className="mt-4 space-y-4"><div><label className="label text-slate-600">Primary objective</label><input className="input bg-white text-slate-900 border-slate-200" value={form.objective} onChange={e=>setForm(v=>({...v,objective:e.target.value}))}/></div><div><label className="label text-slate-600">Qualification topics</label><textarea className="input min-h-24 bg-white text-slate-900 border-slate-200" value={form.qualification} onChange={e=>setForm(v=>({...v,qualification:e.target.value}))}/></div><div><label className="label text-slate-600">Live transfer phone</label><input className="input bg-white text-slate-900 border-slate-200" placeholder="Agent or team number" value={form.transferPhone} onChange={e=>setForm(v=>({...v,transferPhone:e.target.value}))}/></div><label className="flex items-center justify-between"><span className="text-sm text-slate-700">Book appointments during calls</span><Toggle on={form.booking} onToggle={()=>setForm(v=>({...v,booking:!v.booking}))}/></label><label className="flex items-center justify-between"><span className="text-sm text-slate-700">Enable live transfer</span><Toggle on={form.liveTransfer} onToggle={()=>setForm(v=>({...v,liveTransfer:!v.liveTransfer}))}/></label></div></div>
    </div>
    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-bold text-blue-950">FORVA-managed phone infrastructure</p><p className="mt-1 text-xs leading-5 text-blue-800">Agents never enter Twilio SID, auth tokens, webhooks, or API secrets. When the FORVA production Twilio account is connected, business numbers are provisioned and linked from the backend.</p></div><button onClick={save} className="btn-primary">{saved?'Saved':'Save AI Voice Setup'}</button></div></div>
  </div>;
}

// ---------- Security Section ----------

function SecuritySection() {
  const { user, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [sessionActive, setSessionActive] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessionActive(!!session);
    });
  }, []);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!currentPassword) {
      setMessage({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (newPassword.length < 8) {
      setMessage({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }
    if (newPassword === currentPassword) {
      setMessage({ type: 'error', text: 'New password must be different from your current password.' });
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setMessage({ type: 'success', text: 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update password.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="text-sm font-semibold text-slate-900">Security</h2>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Current Session</p>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>
          <span className={`badge ${sessionActive ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30' : 'bg-silver-500/15 text-slate-500 border border-silver-500/30'}`}>
            {sessionActive ? 'Active' : 'No active session'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          className="btn-ghost mt-3 text-xs text-red-600 hover:text-red-200"
        >
          Sign out of all sessions
        </button>
      </div>

      <form onSubmit={handlePasswordChange} className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Change Password</h3>
        <div>
          <label className="label" htmlFor="current">Current password</label>
          <div className="relative">
            <input
              id="current"
              type={showCurrent ? 'text' : 'password'}
              className="input pr-10"
              placeholder="Enter your current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={showCurrent ? 'Hide password' : 'Show password'}
            >
              {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="new">New password</label>
            <div className="relative">
              <input
                id="new"
                type={showNew ? 'text' : 'password'}
                className="input pr-10"
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showNew ? 'Hide password' : 'Show password'}
              >
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="confirm">Confirm new password</label>
            <div className="relative">
              <input
                id="confirm"
                type={showConfirm ? 'text' : 'password'}
                className="input pr-10"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>
        <FormActions saving={saving} message={message} label="Update password" />
      </form>

      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-sm font-semibold text-red-600">Danger Zone</h3>
        <p className="mt-1 text-xs text-slate-400">
          Account deletion requests are handled via our{' '}
          <Link to="/data-deletion" className="text-blue-600 hover:underline">
            Data Deletion page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

// ---------- Shared components ----------

function FormActions({
  saving,
  message,
  label = 'Save Changes',
}: {
  saving: boolean;
  message: { type: 'success' | 'error'; text: string } | null;
  label?: string;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <button type="submit" className="btn-primary" disabled={saving}>
        {saving ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Saving...
          </>
        ) : (
          label
        )}
      </button>
      {message && (
        <div className={`flex items-center gap-1.5 text-sm ${message.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>
          {message.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
          {message.text}
        </div>
      )}
    </div>
  );
}

function Toggle({ on, disabled, onToggle }: { on: boolean; disabled?: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={onToggle}
      className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors ${on ? 'bg-accent-500' : 'bg-slate-200'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${on ? 'translate-x-[22px]' : 'translate-x-0.5'}`}
      />
    </button>
  );
}
