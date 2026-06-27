import React from 'react';

export const PaymentSuccess: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
    <div className="bg-gray-800 p-8 rounded-xl text-center shadow-xl">
      <div className="text-green-500 text-6xl mb-4">✓</div>
      <h1 className="text-3xl font-bold mb-2">Payment Verified Successfully</h1>
      <p className="text-gray-400 mb-6">Your access configuration profile has updated cleanly.</p>
      <a href="/app" className="bg-indigo-600 px-6 py-3 rounded-lg font-bold">Enter Main Application Core</a>
    </div>
  </div>
);