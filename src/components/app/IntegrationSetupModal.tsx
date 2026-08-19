import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Globe2, Mail, MessageSquare, PhoneCall, ShieldCheck } from 'lucide-react';
import { Modal } from '@/components/shared/Modal';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export type IntegrationKind = 'meta' | 'google' | 'website' | 'sms' | 'ai_voice';

export interface IntegrationSetupTarget {
  kind: IntegrationKind;
  name: string;
  description: string;
}

const connectUrls: Partial<Record<IntegrationKind, string>> = {
  meta: import.meta.env.VITE_META_CONNECT_URL,
  google: import.meta.env.VITE_GOOGLE_CONNECT_URL,
};

export function IntegrationSetupModal({ target, onClose }: { target: IntegrationSetupTarget; onClose: () => void }) {
  const { profile } = useAuth();
  const [copied, setCopied] = useState(false);
  const [smsAutoReply, setSmsAutoReply] = useState(true);
  const [smsHours, setSmsHours] = useState('08:00-19:00');
  const [smsSaved, setSmsSaved] = useState(false);
  const base = (import.meta.env.VITE_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, '');
  const webhook = `${base}/api/leads/webhook`;

  const content = useMemo(() => {
    if (target.kind === 'meta') {
      return {
        icon: Globe2,
        title: 'Connect Meta',
        intro: 'Authorize your Facebook Business account once. FORVA can then receive Facebook Lead Ads and eligible Instagram lead activity automatically.',
        bullets: ['Choose the Meta Business and Pages you manage', 'Grant lead access to FORVA', 'Map lead forms to your FORVA pipeline', 'New leads enter the workflow automatically'],
        button: 'Continue with Meta',
      };
    }
    if (target.kind === 'google') {
      return {
        icon: Mail,
        title: 'Connect Google',
        intro: 'One Google authorization connects Gmail and Google Calendar so FORVA can send follow-ups, check availability, and sync booked appointments.',
        bullets: ['Authorize Gmail for lead email conversations', 'Authorize Calendar for availability and appointment sync', 'Choose the calendar used for bookings', 'FORVA automation handles future syncs'],
        button: 'Continue with Google',
      };
    }
    if (target.kind === 'website') {
      return {
        icon: Globe2,
        title: 'Connect Your Website',
        intro: 'Send website leads into FORVA using a webhook, FORVA form, or lightweight embed. The webhook endpoint is ready to copy into your site or automation.',
        bullets: ['Website and landing page forms', 'Custom webhook/API submissions', 'Lead source and campaign fields', 'Automatic qualification and follow-up after capture'],
        button: 'Copy webhook URL',
      };
    }
    if (target.kind === 'sms') {
      return {
        icon: MessageSquare,
        title: 'FORVA SMS',
        intro: 'SMS is a FORVA-managed communication service. Agents do not enter Twilio credentials. Your business number and messaging capability are provisioned by the platform backend.',
        bullets: ['Two-way SMS conversations', 'Automated follow-up and reminders', 'Message history tied to every lead', 'Usage tracked in Billing and Usage'],
        button: 'Configure Messaging',
      };
    }
    return {
      icon: PhoneCall,
      title: 'FORVA AI Voice',
      intro: 'AI Voice is provisioned through the FORVA backend. Customers configure how the voice agent behaves without seeing Twilio credentials or infrastructure settings.',
      bullets: ['Inbound and outbound AI calls', 'Qualification and follow-up calls', 'Appointment booking and live realtor handoff', 'Call outcomes and usage saved to FORVA'],
      button: 'Configure AI Voice',
    };
  }, [target.kind]);

  const Icon = content.icon;
  const connectUrl = connectUrls[target.kind];

  const handlePrimary = async () => {
    if (target.kind === 'meta' || target.kind === 'google') {
      if (connectUrl) {
        window.location.href = connectUrl;
      } else {
        const section = target.kind === 'meta' ? 'Meta OAuth' : 'Google OAuth';
        alert(`${section} is ready in the V5 UI. Add the production OAuth connect URL to the corresponding VITE_*_CONNECT_URL environment variable when the provider app is created.`);
      }
      return;
    }
    if (target.kind === 'website') {
      await navigator.clipboard.writeText(webhook);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      return;
    }
    if (target.kind === 'sms') {
      if (profile?.clientId) {
        await supabase.from('sms_settings').upsert({ client_id: profile.clientId, auto_reply: smsAutoReply, sending_hours: smsHours, updated_at: new Date().toISOString() }, { onConflict: 'client_id' });
      }
      setSmsSaved(true);
      return;
    }
    onClose();
    window.dispatchEvent(new CustomEvent('forva:open-ai-voice'));
  };

  return (
    <Modal title={content.title} onClose={onClose}>
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm"><Icon size={20} /></div>
          <div><p className="text-sm font-semibold text-slate-900">{target.name}</p><p className="mt-1 text-sm leading-6 text-slate-600">{content.intro}</p></div>
        </div>
        <div className="grid gap-2">
          {content.bullets.map((bullet) => <div key={bullet} className="flex items-start gap-2 text-sm text-slate-600"><Check size={16} className="mt-0.5 flex-shrink-0 text-emerald-600" />{bullet}</div>)}
        </div>
        {target.kind === 'sms' && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Messaging preferences</p>
            <label className="mt-3 flex items-center justify-between gap-4 text-sm text-slate-700"><span>Automatic first response</span><input type="checkbox" checked={smsAutoReply} onChange={(e)=>setSmsAutoReply(e.target.checked)} className="h-4 w-4 accent-blue-600" /></label>
            <label className="mt-3 block text-xs font-medium text-slate-600">Sending hours<input value={smsHours} onChange={(e)=>setSmsHours(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900" placeholder="08:00-19:00" /></label>
            {smsSaved && <p className="mt-2 text-xs font-semibold text-emerald-700">Messaging setup saved.</p>}
          </div>
        )}
        {target.kind === 'website' && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Webhook endpoint</p>
            <div className="mt-2 flex items-center gap-2"><code className="min-w-0 flex-1 truncate rounded-lg bg-white px-3 py-2 text-xs text-slate-700">{webhook}</code><button onClick={handlePrimary} className="btn-outline px-3 py-2 text-xs">{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}</button></div>
          </div>
        )}
        <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-800"><ShieldCheck size={16}/> Provider secrets stay in the FORVA backend and are never exposed to agents.</div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary bg-white text-slate-700 border-slate-200 hover:bg-slate-50">Cancel</button>
          {target.kind !== 'website' && <button type="button" onClick={handlePrimary} className="btn-primary">{content.button}<ExternalLink size={14}/></button>}
        </div>
      </div>
    </Modal>
  );
}
