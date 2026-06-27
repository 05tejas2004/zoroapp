
import React, { useState } from 'react';
import type { SubscriptionPlan } from '../types';
import type { ActiveTab } from '../App';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';

interface SubscriptionProps {
  currentPlan: SubscriptionPlan;
  onPlanChange: (plan: SubscriptionPlan) => void;
  navigateTo: (tab: ActiveTab) => void;
}

const CheckIcon = () => (
  <svg className="h-6 w-6 text-[#2D5A3D] flex-shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

const FeatureItem: React.FC<{ children: React.ReactNode; isAvailable: boolean; isHighlighted?: boolean }> = ({ children, isAvailable, isHighlighted }) => (
  <li className={`flex items-start gap-3 ${isAvailable ? '' : 'text-[#7A9A82]'}`}>
    <CheckIcon />
    <span className={`${isHighlighted ? 'font-bold text-[#1A3D28]' : ''}`}>{children}</span>
  </li>
);

const PlanCard: React.FC<{
  title: string;
  price: number;
  priceAnnual: number;
  billingCycle: 'monthly' | 'annually';
  features: { text: string; isAvailable: boolean; isHighlighted?: boolean; }[];
  isCurrentPlan: boolean;
  isPopular?: boolean;
  isPaid?: boolean;
  planId: SubscriptionPlan;
  onSelect: (plan: SubscriptionPlan) => void;
  onComingSoonClick?: () => void;
}> = ({ title, price, priceAnnual, billingCycle, features, isCurrentPlan, isPopular, isPaid, planId, onSelect, onComingSoonClick }) => {
  const displayPrice = billingCycle === 'annually' ? (priceAnnual / 12).toFixed(0) : price;
  
  return (
    <div className={`relative flex flex-col p-8 rounded-[20px] border-2 transition-all duration-300 ${isPopular && !isPaid ? 'bg-[#E8F2EB] border-[#2D5A3D] shadow-2xl scale-105' : isPaid ? 'bg-[#F7F3EC] border-[#C9963A]' : 'bg-[#F7F3EC] border-[#EDE7D9]'}`}>
      {/* Coming Soon takes precedence over Most Popular for paid plans in Light v1
          (CB-AUDIT-FIX 2026-05-23: previously both badges stacked at same position) */}
      {isPaid ? (
        <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#C9963A] text-white text-sm font-semibold rounded-full shadow-md flex items-center gap-1 whitespace-nowrap"><span>🔒</span> Coming Soon</div>
      ) : (
        isPopular && <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#2D5A3D] text-white text-sm font-semibold rounded-full shadow-md">Most Popular</div>
      )}
      <h3 className="text-xl sm:text-2xl font-bold text-[#1A3D28]">{title}</h3>
      <div className="mt-4">
        <span className="text-3xl sm:text-5xl font-bold text-[#1A3D28]">₹{displayPrice}</span>
        <span className="text-[#7A9A82]">/ month</span>
      </div>
      {billingCycle === 'annually' && <p className="text-sm text-[#2D5A3D] font-semibold">Billed as ₹{priceAnnual}/year</p>}
      
      <ul className="mt-8 space-y-4 flex-grow">
        {features.map((feature, index) => <FeatureItem key={index} isAvailable={feature.isAvailable} isHighlighted={feature.isHighlighted}>{feature.text}</FeatureItem>)}
      </ul>

      <button
        onClick={() => isPaid ? onComingSoonClick?.() : onSelect(planId)}
        disabled={isCurrentPlan}
        className={`mt-10 w-full py-3 px-6 text-lg font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${isCurrentPlan ? 'bg-[#D5CCB8] text-[#2D5A3D] cursor-default' : isPaid ? 'bg-[#FDF3DC] text-[#C9963A] hover:bg-[#FDF3DC] focus:ring-[#C9963A] cursor-pointer' : (isPopular ? 'bg-[#2D5A3D] text-white hover:bg-[#1A3D28] focus:ring-[#2D5A3D]' : 'bg-[#1A3D28] text-white hover:bg-[#0F2418] focus:ring-[#1A3D28]')}`}
      >
        {isCurrentPlan ? 'Current Plan' : isPaid ? '🔒 Coming Soon' : `Choose ${title}`}
      </button>
    </div>
  );
};


const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _subLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _subLang === 'te';
const isKannadaUser = _subLang === 'kn';

const Subscription: React.FC<SubscriptionProps> = ({ currentPlan, onPlanChange, navigateTo }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');
  const [referralPoints, setReferralPoints] = useState(25); // Example starting points
  const [showComingSoonDialog, setShowComingSoonDialog] = useState(false);

  const referralBalance = referralPoints * 10; // 1 point = 10 rupees

  const plans = {
    free: { title: 'Free', price: 0, priceAnnual: 0, planId: 'free' as SubscriptionPlan, features: [
      { text: 'Basic Meal Logging', isAvailable: true },
      { text: '7-day Diet Plan (book-aligned)', isAvailable: true },
      { text: '1 Saved Plan', isAvailable: true },
      { text: 'Community Challenges', isAvailable: true },
      { text: 'Unlimited Saved Plans', isAvailable: false },
      { text: 'Pro v2 AI features', isAvailable: false },
    ]},
    premium: { title: 'Premium', price: 299, priceAnnual: 2999, planId: 'premium' as SubscriptionPlan, isPopular: true, features: [
      { text: '50 peer-reviewed research lessons (with MP3 audio)', isAvailable: true, isHighlighted: true },
      { text: 'Local FAQ Search (offline)', isAvailable: true, isHighlighted: true },
      { text: 'Lab Report Intake → 30-day Reversal Protocol', isAvailable: true, isHighlighted: true },
      { text: 'Supplement Advisor (rule-based, deterministic)', isAvailable: true },
      { text: '7-day Diet Planner (book-aligned)', isAvailable: true },
      { text: 'Body Clock + Vedic Dinacharya', isAvailable: true },
      { text: 'App Lock PIN + Share with Friends', isAvailable: true },
      { text: '100% offline, works without internet', isAvailable: true },
    ]},
    pro: { title: 'Pro v2 · Coming Soon', price: 599, priceAnnual: 5999, planId: 'pro' as SubscriptionPlan, features: [
      { text: 'Everything in Premium', isAvailable: true },
      { text: 'AI Health Coach (real-time chat)', isAvailable: false },
      { text: 'AI Photo Meal Logger', isAvailable: false },
      { text: 'AI Lab Report Analyzer', isAvailable: false },
      { text: 'Voice Doctor Advisor', isAvailable: false },
      { text: 'Smart Insights & Progress Analysis', isAvailable: false },
    ]},
  };

  return (
    <div className="py-12">
      <style>{`
          @keyframes focus-in {
            0% {
              opacity: 0;
              transform: translateY(-10px);
            }
            100% {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-focus-in {
            animation: focus-in 0.5s ease-out forwards;
          }
        `}</style>
       <div className="mb-8">
        <button
          onClick={() => navigateTo('home')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#F7F3EC] text-[#2D5A3D] font-semibold rounded-lg border border-[#D5CCB8] shadow-sm hover:bg-[#EDE7D9] focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] focus:ring-offset-2 transition-colors animate-focus-in"
          aria-label="Return to homepage"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Back to Homepage
        </button>
      </div>

      <div className="relative rounded-[20px] overflow-hidden border border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#FDF3DC] p-6 mb-8">
        <div className="absolute -top-6 -right-4 w-32 h-32 rounded-full bg-gradient-to-br from-[#C9963A]/20 to-[#C8E0CE]/30 blur-2xl pointer-events-none" aria-hidden />
        <div className="absolute -bottom-8 -left-6 w-28 h-28 rounded-full bg-gradient-to-tr from-[#C9963A]/20 to-[#C9963A]/20 blur-2xl pointer-events-none" aria-hidden />
        <div className="relative text-center">
          <p className="inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-[0.14em] text-[#C9963A] mb-2">
            <span aria-hidden>✨</span> Membership
          </p>
          <h1 className="font-display text-2xl sm:text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-[#C9963A] via-[#2D5A3D] to-[#1A3D28] bg-clip-text text-transparent">
            Unlock Your Full Potential
          </h1>
          <p className="text-sm text-[#2D5A3D] italic mt-2 max-w-2xl mx-auto">
            Choose the plan that's right for you and accelerate your health journey.
          </p>
          {isHindiUser && (
            <p className="text-[12px] text-[#7A9A82] italic mt-1 max-w-2xl mx-auto font-hindi">
              अपनी journey को तेज़ करने के लिए सही plan चुनें
            </p>
          )}
          {isTeluguUser && (
            <p className="text-[12px] text-[#7A9A82] italic mt-1 max-w-2xl mx-auto font-telugu">
              మీ ఆరోగ్య journey ని వేగంగా చేయడానికి సరైన plan ఎంచుకోండి
            </p>
          )}
          {isKannadaUser && (
            <p className="text-[12px] text-[#7A9A82] italic mt-1 max-w-2xl mx-auto font-kannada">
              ನಿಮ್ಮ ಆರೋಗ್ಯ journey ಅನ್ನು ವೇಗಗೊಳಿಸಲು ಸರಿಯಾದ plan ಆಯ್ಕೆ ಮಾಡಿ
            </p>
          )}
        </div>
      </div>

      <div className="text-center mb-12">
        <div className="inline-flex items-center bg-[#EDE7D9] rounded-full p-1 text-sm">
          <button onClick={() => setBillingCycle('monthly')} className={`px-4 py-2 rounded-full font-semibold transition-all ${billingCycle === 'monthly' ? 'bg-[#F7F3EC] shadow text-[#2D5A3D]' : 'text-[#2D5A3D]'}`}>Monthly</button>
          <button onClick={() => setBillingCycle('annually')} className={`px-4 py-2 rounded-full font-semibold transition-all relative ${billingCycle === 'annually' ? 'bg-[#F7F3EC] shadow text-[#2D5A3D]' : 'text-[#2D5A3D]'}`}>
            Annually
            <span className="absolute -top-2 -right-3 bg-[#3D7A52] text-[#1A3D28] text-xs font-bold px-2 py-0.5 rounded-full transform rotate-12">Save 20%</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
        {Object.values(plans).map(plan => (
          <PlanCard
            key={plan.title}
            {...plan}
            billingCycle={billingCycle}
            isCurrentPlan={currentPlan === plan.planId}
            isPaid={plan.planId !== 'free'}
            onComingSoonClick={() => setShowComingSoonDialog(true)}
            onSelect={onPlanChange}
          />
        ))}
      </div>

      <div className="mt-20 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Referral Program */}
          <div className="tint-mint rounded-lg border p-8">
            <h3 className="font-display text-xl sm:text-2xl font-bold">The More You Share, The More You Save</h3>
            <p className="mt-2 text-muted-foreground">Invite friends to Zoro NutriDiet. For every friend who subscribes to a paid plan, you'll earn <strong className="text-[#2D5A3D]">10 points</strong>.</p>
            <p className="mt-1 text-muted-foreground">Your referral code is below. Share it with your friends!</p>
            <div className="mt-4 flex items-center gap-2">
              <input type="text" value="https://zoronutridiet.com/referral/ABC1234" readOnly className="flex-1 h-10 rounded-md border border-input bg-white/80 px-3 py-2 text-sm" />
              <button onClick={() => alert('Referral link copied!')} className="h-10 px-4 rounded-md bg-[#2D5A3D] hover:bg-[#1A3D28] text-white font-semibold shrink-0">Copy</button>
            </div>
          </div>

          {/* Referral Balance */}
          <div className="tint-emerald rounded-lg border p-8">
            <h3 className="font-display text-xl sm:text-2xl font-bold">Your Referral Balance</h3>
            <div className="text-center my-4">
              <p className="font-display text-3xl sm:text-6xl font-bold text-[#2D5A3D]">{referralPoints}</p>
              <p className="font-semibold text-[#1A3D28]">Points</p>
              <p className="mt-2 text-sm text-muted-foreground">
                <span className="font-semibold">10 Points = ₹100 Credit.</span> You have <span className="font-bold">₹{referralBalance}</span> available.
              </p>
            </div>
            <button
              onClick={() => alert(`Your ₹${referralBalance} credit will be applied to your next bill.`)}
              disabled={referralBalance <= 0}
              className="w-full py-2.5 px-4 text-base font-semibold rounded-lg transition-colors bg-[#2D5A3D] text-white hover:bg-[#1A3D28] disabled:bg-[#D5CCB8] disabled:cursor-not-allowed"
            >
              Apply Credit to Subscription
            </button>
            <p className="text-xs text-muted-foreground mt-2 text-center">Credit will be automatically used on your next billing cycle.</p>
          </div>
        </div>

        {/* Feature Request */}
        <div className="tint-amber rounded-lg border p-8">
          <h3 className="font-display text-xl sm:text-2xl font-bold">Help Us Improve</h3>
          <p className="mt-2 text-muted-foreground">Have an idea for a new feature or an improvement? We're all ears!</p>
          <div className="mt-4 flex items-center gap-2">
            <textarea placeholder="Your brilliant idea..." className="flex-1 min-h-10 rounded-md border border-input bg-white/80 px-3 py-2 text-sm" rows={1}></textarea>
            <button onClick={() => alert('Thank you for your feedback!')} className="h-10 px-4 rounded-md bg-[#C9963A] hover:bg-[#A07830] text-white font-semibold shrink-0">Submit</button>
          </div>
        </div>
      </div>

      {/* Coming Soon dialog for paid plans — Light v1 placeholder */}
      <Dialog open={showComingSoonDialog} onOpenChange={setShowComingSoonDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl sm:text-2xl text-center">💎 Premium Plans Coming in Pro v2</DialogTitle>
            <DialogDescription className="text-center pt-4 text-base leading-relaxed">
              Payments will be enabled then. For now, enjoy <strong>Light v1 free</strong> — all current Premium features are included at no cost.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center pt-2">
            <button
              onClick={() => setShowComingSoonDialog(false)}
              className="px-6 py-2.5 bg-[#2D5A3D] text-white font-semibold rounded-lg hover:bg-[#1A3D28] focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] focus:ring-offset-2 transition-colors"
            >
              Got it!
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Subscription;
