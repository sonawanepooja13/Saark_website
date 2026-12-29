import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';

export function QuoteModal({ open, onClose, selectedProduct = null }) {
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const defaultCategory = selectedProduct
    ? `${selectedProduct.title} (${selectedProduct.model})`
    : 'DLC Pump Controller Panels';

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={resetAndClose}
    >
      <div
        className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close quote modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-14 h-14 text-nexsel-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900">Quote Request Sent!</h3>
            <p className="mt-2 text-sm text-gray-600">
              Our automation engineers will get back to you shortly with customized recommendations.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 px-6 py-2.5 rounded-lg bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white text-sm font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <h3 className="text-2xl font-bold text-gray-900">Get Quote</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tell us about your project and get a free consultation from our automation engineers.
            </p>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone Number"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
                />
              </div>
              <input
                required
                type="email"
                placeholder="Email Address"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
              />
              <select
                key={defaultCategory}
                defaultValue={defaultCategory}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none bg-white"
              >
                {selectedProduct && (
                  <option value={defaultCategory}>{defaultCategory}</option>
                )}
                <option>DLC Pump Controller Panels</option>
                <option>Multi-VFD Pump Control Panels</option>
                <option>HMI Touch Screen Control Panels</option>
                <option>Outdoor Weatherproof DLC Panels</option>
                <option>Fire Pump Control Panels</option>
                <option>Ultrasonic Water Meter &amp; IoT BMS</option>
              </select>
              <textarea
                rows={3}
                placeholder="Number of pumps, HP rating, site type, or BMS requirements..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none resize-none"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-nexsel-orange-500 hover:bg-nexsel-orange-600 text-white font-semibold text-sm transition-colors shadow-sm"
              >
                Submit Request
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export function LoginModal({ open, mode = 'customer', onClose }) {
  const [tab, setTab] = useState('login');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-gray-900 mb-4">
          {mode === 'iot' ? 'IOT Dashboard Login' : 'Account Access'}
        </h3>

        {mode !== 'iot' && (
          <div className="flex border-b border-gray-200 mb-5">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors ${
                tab === 'login'
                  ? 'border-nexsel-green-700 text-nexsel-green-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setTab('signup')}
              className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors ${
                tab === 'signup'
                  ? 'border-nexsel-green-700 text-nexsel-green-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onClose();
          }}
          className="space-y-4"
        >
          {tab === 'signup' && mode !== 'iot' && (
            <input
              required
              type="text"
              placeholder="Full Name"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
            />
          )}
          <input
            required
            type="email"
            placeholder="Email Address"
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
          />
          <input
            required
            type="password"
            placeholder="Password"
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
          />
          {tab === 'signup' && mode !== 'iot' && (
            <label className="flex items-center gap-2 text-xs text-gray-600">
              <input type="checkbox" required className="rounded text-nexsel-green-700" />
              I accept the Terms of Service and Privacy Policy
            </label>
          )}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white font-semibold text-sm transition-colors"
          >
            {tab === 'signup' && mode !== 'iot' ? 'Sign Up' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
