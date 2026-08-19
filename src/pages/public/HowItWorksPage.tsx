import { ArrowRight, BarChart3, BellRing, Brain, CalendarCheck, Filter, Globe2, MessageSquareReply, Mic2, UserRoundCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Seo } from '@/components/shared/Seo';

const steps = [
  ['01', 'Capture', Globe2, 'A lead arrives from Facebook, Instagram, a website form, or manual entry and is stored in one lead inbox.'],
  ['02', 'Respond', Zap, 'FORVA starts the first connected response quickly so the inquiry is not left waiting.'],
  ['03', 'Qualify', Brain, 'AI evaluates buyer intent, budget, timeline, location, property requirements, and financing signals.'],
  ['04', 'Build Buyer Intelligence', BarChart3, 'The agent receives a concise buyer profile, engagement context, priority signals, and a recommended next action.'],
  ['05', 'Continue the Conversation', MessageSquareReply, 'SMS and email follow-up can continue automatically based on the lead status and engagement.'],
  ['06', 'Use AI Voice When Needed', Mic2, 'Twilio-ready inbound and outbound voice workflows can qualify, follow up, handle callbacks, and move hot leads toward a human handoff.'],
  ['07', 'Book the Next Step', CalendarCheck, 'Qualified leads can move into consultations or property viewings with the appointment tied to the same lead record.'],
  ['08', 'Update the Pipeline', Filter, 'Every meaningful action updates the lead timeline and pipeline so the team sees where the opportunity stands.'],
  ['09', 'Notify the Realtor', BellRing, 'The right agent is alerted when a lead is hot, replies, books, or needs personal attention.'],
  ['10', 'Keep Momentum', UserRoundCheck, 'FORVA keeps follow-up, tasks, and activity connected until the opportunity is won, lost, or intentionally closed.'],
] as const;

export function HowItWorksPage() {
  return (
    <>
      <Seo title="How It Works" description="See how FORVA captures, responds, qualifies, follows up, uses AI Voice, books appointments, updates the pipeline, and notifies realtors." />
      <section className="v4-page-hero">
        <div className="container-page">
          <span className="fp-kicker">How It Works</span>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">One connected journey from inquiry to closing</h1>
          <p className="mx-auto mt-4 max-w-3xl text-lg">FORVA keeps capture, intelligence, conversations, AI Voice, scheduling, CRM activity, and realtor handoff connected so the next action is always clear.</p>
        </div>
      </section>

      <section className="v4-section">
        <div className="container-page">
          <div className="v4-how-flow">
            {steps.map(([number, title, Icon, desc], index) => (
              <article className="v4-how-step" key={number}>
                <div className="v4-how-number">{number}</div>
                <div className="v4-how-icon"><Icon size={22} /></div>
                <div className="v4-how-copy"><h2>{title}</h2><p>{desc}</p></div>
                {index < steps.length - 1 && <div className="v4-how-connector" aria-hidden="true" />}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="v4-how-summary">
        <div className="container-page">
          <div className="v4-how-summary-card">
            <div><span className="fp-kicker">The result</span><h2>Less lead chasing. More informed conversations.</h2><p>Agents still control the relationship. FORVA handles the repetitive lead movement around them so the team can respond with context and focus on the opportunities that matter.</p></div>
            <Link to="/get-started" className="btn-primary">Start 7-Day Free Trial <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
