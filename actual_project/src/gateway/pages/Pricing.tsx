import React from 'react';
import { useAuth } from '../context/AuthContext';

const plans = [
  { name: 'Monthly', price: '₹29', rawPrice: 2900 },
  { name: 'Quarterly', price: '₹79', rawPrice: 7900 },
  { name: 'Yearly', price: '₹249', rawPrice: 24900 },
];

export const Pricing: React.FC = () => {
  const { token, logout } = useAuth();

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubscription = async (planName: string) => {
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) return alert('Failed to load transaction gateway pipeline.');

    const orderRes = await fetch('http://localhost:5000/api/payments/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ planName })
    });
    const orderData = await orderRes.json();

    const options = {
      key: 'rzp_test_your_key_here',
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'Application Gateway',
      description: `${planName} Subscription Plan`,
      order_id: orderData.orderId,
      handler: async (response: any) => {
        const verifyRes = await fetch('http://localhost:5000/api/payments/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ ...response, planName })
        });
        if (verifyRes.ok) {
          window.location.href = '/payment-success';
        } else {
          window.location.href = '/payment-failed';
        }
      },
      theme: { color: '#4F46E5' }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  return (
    <div className="min-h-screen bg-gray-900 py-20 px-4 text-white">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-4xl font-extrabold mb-4">Choose Your Tier Access</h2>
        <p className="text-gray-400 mb-12">Unlock deep continuous application ecosystem integration directly.</p>
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map(p => (
            <div key={p.name} className="bg-gray-800 border border-gray-700 rounded-2xl p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-2xl font-bold mb-4">{p.name}</h3>
                <div className="text-4xl font-black mb-6">{p.price}<span className="text-lg text-gray-400">/period</span></div>
              </div>
              <button onClick={() => handleSubscription(p.name)} className="w-full bg-indigo-600 py-3 rounded-xl font-bold hover:bg-indigo-700 transition">Activate Plan</button>
            </div>
          ))}
        </div>
        <button onClick={logout} className="mt-12 text-gray-500 hover:text-white underline">Logout</button>
      </div>
    </div>
  );
};