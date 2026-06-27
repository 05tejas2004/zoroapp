import React from 'react';

export const PaymentFailed: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
    <div className="bg-gray-800 p-8 rounded-xl text-center shadow-xl">
      <div className="text-red-500 text-6xl mb-4">✕</div>
      <h1 className="text-3xl font-bold mb-2">Payment Transmission Broken</h1>
      <p className="text-gray-400 mb-6">The secure processing validation interface reported a conflict sequence.</p>
      <a href="/pricing" className="bg-gray-700 px-6 py-3 rounded-lg font-bold">Return to Tiers</a>
    </div>
  </div>
);