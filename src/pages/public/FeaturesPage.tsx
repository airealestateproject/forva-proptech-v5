import type { ComponentType } from 'react';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Brain,
  CalendarCheck,
  Filter,
  Globe2,
  MessageSquareReply,
  Mic2,
  PhoneIncoming,
  PhoneOutgoing,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Seo } from '@/components/shared/Seo';

type Feature = {
  title: string;
  desc: string;
  image?: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  bullets: string[];
};

const coreFeatures: Feature[] = [
  {
    title: 'Multi-Channel Lead Capture',
    desc: 'Bring Facebook Lead Ads, Instagram inquiries, website forms, and manual leads into one unified lead inbox.',
    image: '/feature-multichannel-capture.png',
    icon: Globe2,
    bullets: ['Facebook and Instagram lead intake', 'Website inquiry capture', 'Manual lead entry', 'Unified source tracking'],
  },
  {
    title: 'AI-Powered Lead Qualification',
    desc: 'Automatically evaluate intent, budget, timeline, location, property requirements, and financing signals as soon as a lead arrives.',
    image: '/feature-lead-qualification.png',
    icon: Brain,
    bullets: ['Qualification score', 'Intent and urgency signals', 'Budget and timeline context', 'Recommended next action'],
  },
  {
    title: 'Instant Lead Response',
    desc: 'Respond while the inquiry is still fresh using connected messaging channels and keep every interaction tied to the lead record.',
    image: '/feature-instant-response.png',
    icon: Zap,
    bullets: ['Immediate first response', 'Conversation history', 'Response-time tracking', 'Lead-to-agent handoff'],
  },
  {
    title: 'Automated Follow-Up',
    desc: 'Run scheduled nurture sequences across SMS, email, and voice-ready follow-up steps based on lead status and engagement.',
    image: '/feature-automated-followup.png',
    icon: MessageSquareReply,
    bullets: ['Scheduled follow-up', 'Channel-aware sequences', 'Lead-status triggers', 'Follow-up activity logging'],
  },
  {
    title: 'Appointment Booking',
    desc: 'Move qualified leads directly into consultations and property viewings while keeping the appointment connected to the lead timeline.',
    image: '/feature-appointment-booking.png',
    icon: CalendarCheck,
    bullets: ['Calendar-ready scheduling', 'Viewing and consultation booking', 'Appointment confirmation', 'Realtor visibility'],
  },
  {
    title: 'Buyer Intelligence',
    desc: 'Give agents a concise buyer profile with qualification context, property preferences, engagement history, and a recommended next step.',
    image: '/feature-buyer-intelligence.png',
    icon: Target,
    bullets: ['Buyer summary', 'Property preferences', 'Engagement timeline', 'Conversion signals'],
  },
  {
    title: 'Realtor Notifications',
    desc: 'Alert the right agent when a hot lead arrives, replies, books an appointment, or needs immediate human attention.',
    image: '/feature-realtor-notifications.png',
    icon: BellRing,
    bullets: ['Hot-lead alerts', 'Reply notifications', 'Appointment alerts', 'Human handoff signals'],
  },
  {
    title: 'Lead Pipeline Management',
    desc: 'Track opportunities from new lead through contacted, qualified, appointment, and won stages with clear pipeline visibility.',
    image: '/feature-lead-pipeline.png',
    icon: Filter,
    bullets: ['Stage-based pipeline', 'Lead ownership', 'Priority visibility', 'Conversion tracking'],
  },
  {
    title: 'Team Collaboration',
    desc: 'Assign leads, share context, monitor activity, and give managers visibility across agents without losing the history of each opportunity.',
    image: '/feature-team-collaboration.png',
    icon: Users,
    bullets: ['Lead assignment', 'Shared activity history', 'Team workload visibility', 'Manager oversight'],
  },
];

const voiceFeatures = [
  { icon: PhoneIncoming, title: 'Inbound AI Voice', text: 'Answer inbound lead calls, identify intent, continue qualification, and capture the outcome in the lead workflow.' },
  { icon: PhoneOutgoing, title: 'Outbound AI Voice', text: 'Call new or existing leads for response, qualification, follow-up, callbacks, and appointment assistance.' },
  { icon: Brain, title: 'Conversational Qualification', text: 'Collect buyer needs, budget, timeline, financing, and next-step context during the call.' },
  { icon: CalendarCheck, title: 'Booking Assistance', text: 'Move qualified callers toward consultations or property viewings using the same appointment workflow.' },
  { icon: BellRing, title: 'Realtor Handoff', text: 'Escalate hot or complex conversations to the appropriate human agent with useful context.' },
  { icon: BarChart3, title: 'Call Outcomes', text: 'Store call status, summaries, qualification outcomes, and follow-up triggers with the lead record.' },
];

export function FeaturesPage() {
  return (
    <>
      <Seo
        title="Features"
        description="Explore FORVA PropTech lead capture, AI qualification, AI Voice, follow-up, booking, buyer intelligence, pipeline, notifications, analytics, and team collaboration."
      />

      <section className="v4-page-hero">
        <div className="container-page">
          <span className="fp-kicker">Features</span>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Everything your lead workflow needs in one system</h1>
          <p className="mx-auto mt-4 max-w-3xl text-lg">
            Capture the inquiry, understand the buyer, respond across channels, keep follow-up moving, book the next step, and give the right realtor full visibility.
          </p>
        </div>
      </section>

      <section className="v4-section">
        <div className="container-page space-y-8">
          {coreFeatures.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className={`v4-feature-showcase ${index % 2 ? 'v4-feature-showcase-reverse' : ''}`}>
                <div className="v4-feature-copy">
                  <div className="v4-feature-index">{String(index + 1).padStart(2, '0')}</div>
                  <div className="v4-icon"><Icon size={22} /></div>
                  <h2>{feature.title}</h2>
                  <p>{feature.desc}</p>
                  <ul>
                    {feature.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                </div>
                <div className="v4-feature-image-wrap">
                  <img src={feature.image} alt={`${feature.title} FORVA PropTech interface`} loading="lazy" />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="v4-voice-section">
        <div className="container-page">
          <div className="v4-voice-heading">
            <div>
              <span className="fp-kicker">AI Voice</span>
              <h2>Inbound and outbound voice built into the same lead journey</h2>
            </div>
            <p>
              FORVA AI Voice keeps calling inside the same lead workflow, with inbound and outbound conversations, qualification, appointment assistance, call outcomes, and realtor handoff managed from one workspace.
            </p>
          </div>
          <div className="v4-voice-grid">
            {voiceFeatures.map(({ icon: Icon, title, text }) => (
              <article className="v4-voice-card" key={title}>
                <div className="v4-icon"><Icon size={21} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="v4-voice-flow">
            <Mic2 size={21} />
            <span>Call received or launched</span><ArrowRight size={16} />
            <span>AI conversation</span><ArrowRight size={16} />
            <span>Qualification and outcome</span><ArrowRight size={16} />
            <span>Booking, follow-up, or realtor handoff</span>
          </div>
        </div>
      </section>

      <section className="py-16 text-center">
        <div className="container-page">
          <h2 className="text-3xl font-bold text-slate-950">Put the complete lead engine to work</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">Use one connected workflow for digital leads, messaging, appointments, AI Voice, and realtor follow-up.</p>
          <Link to="/get-started" className="btn-primary mt-7 px-7 py-3">Start 7-Day Free Trial <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  );
}
