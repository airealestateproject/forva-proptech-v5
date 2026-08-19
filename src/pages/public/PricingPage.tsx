import { Link } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { Seo } from '@/components/shared/Seo';
import { plans, trialDurationDays } from '@/data/plans';

const planValue = {
  solo: ['Best for individual agents', 'Core automation included', 'Simple solo workspace'],
  team: ['Best value for growing teams', 'Lead assignment and team management', 'Advanced analytics'],
  agency: ['Built for larger operations', 'Agency-level controls', 'Higher lead and seat capacity'],
} as const;

export function PricingPage() {
  return (
    <>
      <Seo title="Pricing" description="FORVA PropTech plans for solo realtors, teams, and agencies. Start with a 7-day free trial." />

      <section className="v4-pricing-hero">
        <div className="container-page">
          <span className="fp-kicker">Pricing</span>
          <h1>Choose the lead engine that fits the way you sell</h1>
          <p>Start with the complete FORVA workflow, then scale seats and lead capacity as your business grows.</p>
          <div className="v4-pricing-proof">
            <span><CheckCircle2 size={17} /> {trialDurationDays}-day free trial</span>
            <span><CheckCircle2 size={17} /> No credit card to start</span>
            <span><CheckCircle2 size={17} /> Cancel anytime</span>
          </div>
        </div>
      </section>

      <section className="v4-section v4-pricing-section">
        <div className="container-page">
          <div className="v4-price-grid">
            {plans.map((plan) => (
              <article className={`v4-price-card ${plan.highlighted ? 'featured' : ''}`} key={plan.id}>
                {plan.highlighted && <span className="v4-badge">MOST POPULAR</span>}
                <div className="v4-price-topline">
                  <div>
                    <h2>{plan.name}</h2>
                    <p>{plan.description}</p>
                  </div>
                </div>
                <div className="v4-price">
                  <span>${plan.monthlyPrice}</span><small>/month</small>
                </div>
                <div className="v4-price-value">
                  {planValue[plan.id].map((value) => <span key={value}><Zap size={14} /> {value}</span>)}
                </div>
                <Link to="/get-started" className={plan.highlighted ? 'btn-primary v4-price-cta' : 'btn-outline v4-price-cta'}>
                  Start {trialDurationDays}-Day Free Trial <ArrowRight size={16} />
                </Link>
                <p className="v4-price-cta-note">Explore the workflow before you commit.</p>
                <div className="v4-price-divider" />
                <h3>What you get</h3>
                <ul>
                  {plan.features.map((feature) => (
                    <li key={feature}><Check size={17} /><span>{feature}</span></li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="v4-ai-voice-offer">
            <div className="v4-ai-voice-icon"><Sparkles size={25} /></div>
            <div>
              <span className="v4-ai-voice-label">AI VOICE WITH TWILIO</span>
              <h2>Add real conversations to the same automated lead journey</h2>
              <p>
                Add AI Voice for inbound and outbound calls, qualification, follow-up, callback handling, appointment assistance, call outcomes, and realtor handoff. FORVA manages the phone infrastructure behind the platform, so agents do not need their own Twilio credentials.
              </p>
            </div>
            <Link to="/contact" className="btn-outline">Talk to sales <ArrowRight size={16} /></Link>
          </div>

          <div className="v4-pricing-trustbar">
            <span><ShieldCheck size={18} /> Browser-safe Supabase authentication</span>
            <span><Zap size={18} /> Fast lead-response workflow</span>
            <span><CheckCircle2 size={18} /> Web and installable PWA</span>
          </div>
        </div>
      </section>
    </>
  );
}
