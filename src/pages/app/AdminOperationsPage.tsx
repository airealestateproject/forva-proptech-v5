import { useEffect, useState } from 'react';
import { Activity, Bot, CheckCircle2, Database, Mail, MessageSquare, PhoneCall, RefreshCw, Workflow } from 'lucide-react';
import { Seo } from '@/components/shared/Seo';
import { PageHeader } from '@/components/shared/SectionHeading';
import { supabase } from '@/lib/supabase';

export function AdminOperationsPage() {
  const [metrics,setMetrics]=useState({audit:0,notifications:0,voice:0,sms:0,email:0});
  const [loading,setLoading]=useState(true);
  const load=async()=>{
    setLoading(true);
    const results=await Promise.allSettled([
      supabase.from('automation_audit').select('id',{count:'exact',head:true}),
      supabase.from('agent_notifications').select('id',{count:'exact',head:true}),
      supabase.from('communication_usage').select('quantity,kind'),
    ]);
    const count=(i:number)=>results[i].status==='fulfilled'?((results[i] as PromiseFulfilledResult<any>).value.count||0):0;
    let voice=0,sms=0,email=0;
    if(results[2].status==='fulfilled'){for(const r of ((results[2] as PromiseFulfilledResult<any>).value.data||[])){if(r.kind==='voice_call')voice+=Number(r.quantity||0); if(r.kind==='sms')sms+=Number(r.quantity||0); if(r.kind==='email')email+=Number(r.quantity||0)}}
    setMetrics({audit:count(0),notifications:count(1),voice,sms,email}); setLoading(false);
  };
  useEffect(()=>{load()},[]);
  const services=[
    ['Supabase CRM','Connected','Database and authentication',Database],['AI Qualification','Backend managed','OpenAI/n8n workflow',Bot],['Workflow Engine','Backend managed','n8n automations',Workflow],
    ['Email / Google','Customer OAuth','Gmail + Calendar authorization',Mail],['FORVA SMS','Platform managed','Twilio backend provisioning',MessageSquare],['FORVA AI Voice','Platform managed','Inbound + outbound calling',PhoneCall],
  ] as const;
  return <><Seo title="Admin Operations" noindex/><div className="space-y-6"><div className="flex items-end justify-between gap-3"><PageHeader title="Platform Operations" subtitle="Integration health, workflow activity, communications, and backend readiness"/><button onClick={load} className="btn-outline bg-white text-xs"><RefreshCw size={14}/>Refresh</button></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{[['Workflow events',metrics.audit,Activity],['Notifications',metrics.notifications,CheckCircle2],['AI Voice calls',metrics.voice,PhoneCall],['SMS messages',metrics.sms,MessageSquare],['Email messages',metrics.email,Mail]].map(([l,v,I])=><div key={String(l)} className="admin-card"><I size={18} className="text-blue-600"/><p className="mt-3 text-2xl font-black text-slate-950">{loading?'—':Number(v).toLocaleString()}</p><p className="text-xs text-slate-500">{l}</p></div>)}</div>
    <div className="admin-card"><div className="mb-4"><h2 className="text-sm font-bold text-slate-900">Services & connection model</h2><p className="mt-1 text-xs text-slate-500">Customer-owned accounts use OAuth. Core automation and telecom infrastructure remain platform managed.</p></div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{services.map(([name,status,detail,I])=><div key={name} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm"><I size={17}/></div><span className="badge border border-emerald-200 bg-emerald-50 text-emerald-700">{status}</span></div><p className="mt-3 text-sm font-bold text-slate-900">{name}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></div>)}</div></div>
  </div></>;
}
