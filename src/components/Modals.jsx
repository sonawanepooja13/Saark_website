import React, { useEffect, useRef, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';

const WHATSAPP = 'https://wa.me/919260009191';
const EMAIL = 'info@saark.in';

/** The site has no server: the enquiry opens in the visitor's own WhatsApp or email app, filled in. */
export function QuoteModal({ open, onClose, selectedProduct = null }) {
  const [submitted, setSubmitted] = useState(null);

  const boxRef = useRef(null);
  const closeRef = useRef(null);

  // Keyboard: focus moves into the form, stays there, Escape closes, and focus returns afterwards.
  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    boxRef.current.querySelector('input')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key !== 'Tab') return;
      const items = [...boxRef.current.querySelectorAll('a, button, input, select, textarea')];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); items[0].focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      before?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  const defaultCategory = selectedProduct
    ? selectedProduct.title
    : 'DLC Pump Controller Panels';

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const channel = e.nativeEvent.submitter?.value === 'email' ? 'email' : 'whatsapp';
    const text = [
      `Quote request: ${data.product}`,
      '',
      `Name: ${data.name}`,
      `Phone: ${data.phone}`,
      `Email: ${data.email}`,
      '',
      `Requirements: ${data.message.trim() || '-'}`,
    ].join('\n');
    const href =
      channel === 'email'
        ? `mailto:${EMAIL}?subject=${encodeURIComponent(`Quote request: ${data.product}`)}&body=${encodeURIComponent(text)}`
        : `${WHATSAPP}?text=${encodeURIComponent(text)}`;
    if (channel === 'email') window.location.href = href;
    else window.open(href, '_blank', 'noopener');
    setSubmitted({ channel, href });
  };

  const resetAndClose = () => {
    setSubmitted(null);
    onClose();
  };
  closeRef.current = resetAndClose;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4"
      onClick={resetAndClose}
    >
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-label="Get Quote"
        className="bg-white rounded-md max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close quote modal"
          className="absolute top-4 right-4 p-1.5 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-14 h-14 text-brand-navy-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900">One last step: press send</h3>
            <p className="mt-2 text-sm text-gray-600">
              Your request is ready in {submitted.channel === 'email' ? 'your email app' : 'WhatsApp'}.
              Press send there and it reaches our engineers. Nothing opened?{' '}
              <a href={submitted.href} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                Open it again
              </a>{' '}
              or call{' '}
              <a href="tel:+919260009191" className="font-semibold underline">+91 92600 09191</a>.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 px-6 py-2.5 rounded bg-brand-navy-700 hover:bg-brand-navy-800 text-white text-sm font-semibold"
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
                  name="name"
                  autoComplete="name"
                  aria-label="Full Name"
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 text-base border border-gray-400 rounded focus:ring-2 focus:ring-brand-navy-600 outline-none"
                />
                <input
                  required
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  aria-label="Phone Number"
                  placeholder="Phone Number"
                  className="w-full px-3.5 py-2.5 text-base border border-gray-400 rounded focus:ring-2 focus:ring-brand-navy-600 outline-none"
                />
              </div>
              <input
                required
                type="email"
                name="email"
                  autoComplete="email"
                  aria-label="Email Address"
                  placeholder="Email Address"
                className="w-full px-3.5 py-2.5 text-base border border-gray-400 rounded focus:ring-2 focus:ring-brand-navy-600 outline-none"
              />
              <select
                key={defaultCategory}
                name="product"
                aria-label="Product"
                defaultValue={defaultCategory}
                className="w-full px-3.5 py-2.5 text-base border border-gray-400 rounded focus:ring-2 focus:ring-brand-navy-600 outline-none bg-white"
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
                name="message"
                aria-label="Requirements"
                rows={selectedProduct?.note ? 4 : 3}
                defaultValue={selectedProduct?.note}
                placeholder="Number of pumps, HP rating, site type, or BMS requirements..."
                className="w-full px-3.5 py-2.5 text-base border border-gray-400 rounded focus:ring-2 focus:ring-brand-navy-600 outline-none resize-none"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="submit"
                  value="whatsapp"
                  className="btn btn-main w-full"
                >
                  Send on WhatsApp
                </button>
                <button
                  type="submit"
                  value="email"
                  className="btn w-full"
                >
                  Send by Email
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
