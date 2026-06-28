import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const GOLD = '#C9963A';
const GREEN = '#3a7c52';

interface Plan {
  name: string;
  price: string;
  period: string;
  rawPrice: number;
  badge?: string;
  badgeColor?: string;
  features: string[];
  highlight: boolean;
}

const plans: Plan[] = [
  {
    name: 'Monthly',
    price: '₹999',
    period: 'per month',
    rawPrice: 999,
    features: [
      'Personalised diet plan',
      'Weekly check-in sessions',
      'Nutrition chat support',
      'Recipe recommendations',
      'Progress tracking',
    ],
    highlight: false,
  },
  {
    name: 'Quarterly',
    price: '₹2,499',
    period: 'per 3 months',
    rawPrice: 2499,
    badge: 'Most Popular',
    badgeColor: GOLD,
    features: [
      'Everything in Monthly',
      'Save 17% vs monthly',
      'Monthly body analysis',
      'Priority appointment booking',
      'WhatsApp support',
      'Detailed lab result review',
    ],
    highlight: true,
  },
  {
    name: 'Yearly',
    price: '₹7,999',
    period: 'per year',
    rawPrice: 7999,
    badge: 'Best Value',
    badgeColor: GREEN,
    features: [
      'Everything in Quarterly',
      'Save 33% vs monthly',
      'Unlimited consultations',
      'Dedicated nutritionist',
      'Free supplement guidance',
      'Annual health report',
      '24×7 emergency support',
    ],
    highlight: false,
  },
];

export const Pricing: React.FC = () => {
  const { token, logout } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  const handleSubscription = async (plan: Plan) => {
    setLoading(plan.name);
    try {
      const scriptLoaded = await new Promise<boolean>((resolve) => {
        if ((window as any).Razorpay) { resolve(true); return; }
        const s = document.createElement('script');
        s.src = 'https://checkout.razorpay.com/v1/checkout.js';
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.body.appendChild(s);
      });
      if (!scriptLoaded) { alert('Payment gateway failed to load. Please try again.'); return; }

      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ planName: plan.name }),
      });
      const orderData = await orderRes.json();

      const options = {
        key: 'rzp_test_your_key_here',
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'ZORO NutriDiet',
        description: `${plan.name} Subscription — ${plan.price}`,
        order_id: orderData.orderId,
        image: '/logo.png',
        handler: async (response: any) => {
          const verifyRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ ...response, planName: plan.name }),
          });
          window.location.href = verifyRes.ok ? '/payment-success' : '/payment-failed';
        },
        theme: { color: GOLD },
      };

      new (window as any).Razorpay(options).open();
    } finally {
      setLoading(null);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#fff', padding: '0 0 80px', position: 'relative', overflow: 'hidden' }}>
      {/* Background glows */}
      <div style={{ position: 'absolute', top: '-100px', left: '50%', transform: 'translateX(-50%)', width: 800, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,150,58,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(45,90,61,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* Nav bar */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 40px', borderBottom: '1px solid rgba(201,150,58,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', overflow: 'hidden', border: '1.5px solid rgba(201,150,58,0.5)', background: '#000' }}>
            <img src="/logo.png" alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <span style={{ fontWeight: 900, fontSize: 14 }}>
            <span style={{ color: GOLD }}>ZORO</span>
            <span style={{ color: GREEN }}> NutriDiet</span>
          </span>
        </div>
        <button onClick={logout} style={{ padding: '6px 16px', borderRadius: 7, border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: 'rgba(255,255,255,0.45)', cursor: 'pointer', fontSize: 13 }}>Logout</button>
      </nav>

      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '60px 24px 48px' }}>
        <div style={{ display: 'inline-block', padding: '4px 16px', borderRadius: 20, background: 'rgba(201,150,58,0.1)', border: '1px solid rgba(201,150,58,0.25)', marginBottom: 20 }}>
          <span style={{ color: GOLD, fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Nutrition Plans</span>
        </div>
        <h1 style={{ margin: '0 0 16px', fontSize: 42, fontWeight: 900, lineHeight: 1.1 }}>
          Fuel Your Best Self<br />
          <span style={{ color: GOLD }}>Choose Your Plan</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 16, maxWidth: 500, margin: '0 auto', lineHeight: 1.6 }}>
          Expert-guided nutrition programs tailored to your body, goals, and lifestyle.
        </p>
      </div>

      {/* Plan Cards */}
      <div style={{ display: 'flex', gap: 20, maxWidth: 1000, margin: '0 auto', padding: '0 24px', alignItems: 'flex-start' }}>
        {plans.map(plan => (
          <div key={plan.name} style={{
            flex: 1, borderRadius: 16, overflow: 'hidden',
            border: plan.highlight ? `1.5px solid rgba(201,150,58,0.5)` : '1px solid rgba(255,255,255,0.08)',
            background: plan.highlight ? 'linear-gradient(170deg, #1a1508, #111)' : '#141414',
            position: 'relative',
            transform: plan.highlight ? 'translateY(-12px)' : 'none',
            boxShadow: plan.highlight ? '0 20px 60px rgba(201,150,58,0.15)' : 'none',
          }}>
            {/* Badge */}
            {plan.badge && (
              <div style={{ position: 'absolute', top: 16, right: 16, padding: '3px 10px', borderRadius: 20, background: `${plan.badgeColor}22`, border: `1px solid ${plan.badgeColor}66`, color: plan.badgeColor, fontSize: 11, fontWeight: 700 }}>
                {plan.badge}
              </div>
            )}

            <div style={{ padding: '28px 28px 24px' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: plan.highlight ? GOLD : 'rgba(255,255,255,0.5)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{plan.name}</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, marginBottom: 4 }}>
                <span style={{ fontSize: 36, fontWeight: 900, color: plan.highlight ? GOLD : '#fff', lineHeight: 1 }}>{plan.price}</span>
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 24 }}>{plan.period}</div>

              {/* Divider */}
              <div style={{ height: 1, background: plan.highlight ? 'rgba(201,150,58,0.2)' : 'rgba(255,255,255,0.06)', marginBottom: 20 }} />

              {/* Features */}
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
                {plan.features.map(f => (
                  <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
                    <span style={{ color: plan.highlight ? GOLD : GREEN, marginTop: 1, flexShrink: 0, fontSize: 12 }}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscription(plan)}
                disabled={loading === plan.name}
                style={{
                  width: '100%', padding: '13px', borderRadius: 9, border: 'none', cursor: loading === plan.name ? 'not-allowed' : 'pointer',
                  fontSize: 13, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase',
                  background: plan.highlight
                    ? (loading === plan.name ? 'rgba(201,150,58,0.5)' : `linear-gradient(135deg, ${GOLD}, #e8b84b, ${GOLD})`)
                    : (loading === plan.name ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.08)'),
                  color: plan.highlight ? '#000' : '#fff',
                  boxShadow: plan.highlight && loading !== plan.name ? '0 4px 20px rgba(201,150,58,0.4)' : 'none',
                  transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
                onMouseEnter={e => { if (loading !== plan.name && !plan.highlight) e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
                onMouseLeave={e => { if (!plan.highlight) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
              >
                {loading === plan.name ? (
                  <><span style={{ display: 'inline-block', width: 13, height: 13, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />Processing...</>
                ) : `Get ${plan.name} Plan`}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Trust badges */}
      <div style={{ textAlign: 'center', marginTop: 52, padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32, flexWrap: 'wrap' }}>
          {['🔒 Secure Checkout', '🔄 Cancel Anytime', '💬 24×7 Chat Support', '🏆 Certified Nutritionists'].map(t => (
            <span key={t} style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', gap: 6 }}>{t}</span>
          ))}
        </div>
        <p style={{ marginTop: 24, fontSize: 12, color: 'rgba(255,255,255,0.2)', maxWidth: 500, margin: '20px auto 0' }}>
          Payments are processed securely via Razorpay. All plans include a 3-day satisfaction guarantee.
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};
