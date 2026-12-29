import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Menu, X, ArrowRight, Phone, Mail, MapPin } from 'lucide-react';
import { NAV_ITEMS, SOCIAL_LINKS } from '../data/siteData';

function SocialIcon({ name }) {
  switch (name) {
    case 'facebook':
      return (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
      );
    case 'x':
      return (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
        </svg>
      );
    case 'linkedin':
    default:
      return (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
  }
}

export default function Header({ onOpenQuote, onOpenLogin }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50" ref={navRef}>
      {/* Top industrial navy utility bar */}
      <div className="bg-nexsel-green-800 hidden sm:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-10">
            <div className="flex items-center space-x-2">
              {SOCIAL_LINKS.map((s) => {
                const isPlaceholder = s.href === '#';
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    {...(!isPlaceholder ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    onClick={isPlaceholder ? (e) => e.preventDefault() : undefined}
                    aria-label={s.label}
                    title={s.label}
                    className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-nexsel-orange-500 transition-colors"
                  >
                    <SocialIcon name={s.name} />
                  </a>
                );
              })}
            </div>

            <div className="flex items-center gap-4 text-xs font-medium text-white">
              <a
                href="tel:+919260009191"
                className="flex items-center gap-1.5 text-white/95 hover:text-nexsel-orange-400 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>+91 92600 09191</span>
              </a>
              <span className="text-white/30">|</span>
              <a
                href="mailto:info@saark.in"
                className="flex items-center gap-1.5 text-white/95 hover:text-nexsel-orange-400 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>info@saark.in</span>
              </a>
              <span className="hidden md:inline text-white/30">|</span>
              <span className="hidden md:flex items-center gap-1.5 text-white/85">
                <MapPin className="w-3.5 h-3.5 text-nexsel-orange-400" />
                <span>Pune HQ &middot; Pan-India Support</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main white navigation bar */}
      <div
        className={`bg-white transition-shadow duration-200 ${
          scrolled ? 'shadow-md' : 'shadow-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[70px]">
            {/* Logo */}
            <a href="#top" className="flex items-center flex-shrink-0 py-1">
              <img
                src="/images/saark-logo.png"
                alt="SAARK EXPLORATION Pvt. Ltd."
                className="h-11 sm:h-[54px] w-auto object-contain"
              />
            </a>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center space-x-1">
              {NAV_ITEMS.map((item) => {
                const hasChildren = Boolean(item.children?.length);
                const isOpen = openDropdown === item.label;

                if (item.action === 'login') {
                  return (
                    <div
                      key={item.label}
                      className="relative"
                      onMouseEnter={() => setOpenDropdown(item.label)}
                      onMouseLeave={() => setOpenDropdown(null)}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                        className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-nexsel-green-700 rounded-md transition-colors"
                      >
                        {item.label}
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="absolute right-0 top-full w-44 bg-white rounded-lg shadow-xl border border-gray-100 py-1.5 z-50">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenDropdown(null);
                              onOpenLogin('customer');
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-nexsel-green-50 hover:text-nexsel-green-700 transition-colors"
                          >
                            Login
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenDropdown(null);
                              onOpenLogin('iot');
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-nexsel-green-50 hover:text-nexsel-green-700 transition-colors"
                          >
                            IOT Login
                          </button>
                        </div>
                      )}
                    </div>
                  );
                }

                if (!hasChildren) {
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-nexsel-green-700 rounded-md transition-colors"
                    >
                      {item.label}
                    </a>
                  );
                }

                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.label)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                      className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-nexsel-green-700 rounded-md transition-colors whitespace-nowrap"
                    >
                      {item.label}
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isOpen && (
                      <div
                        className={`absolute top-full ${
                          item.mega ? 'left-1/2 -translate-x-1/2 w-[560px]' : 'left-0 w-56'
                        } bg-white rounded-xl shadow-xl border border-gray-100 py-3 px-2 z-50`}
                      >
                        {item.mega ? (
                          <div className="grid grid-cols-2 gap-1">
                            {item.children.map((sub) => (
                              <a
                                key={sub.label}
                                href={sub.href}
                                onClick={() => setOpenDropdown(null)}
                                className="flex flex-col px-3 py-2 rounded-lg hover:bg-nexsel-green-50 transition-colors group"
                              >
                                <span className="text-sm font-semibold text-gray-800 group-hover:text-nexsel-green-700">
                                  {sub.label}
                                </span>
                                {sub.desc && (
                                  <span className="text-xs text-gray-500 mt-0.5">{sub.desc}</span>
                                )}
                              </a>
                            ))}
                          </div>
                        ) : (
                          item.children.map((sub) => (
                            <a
                              key={sub.label}
                              href={sub.href}
                              onClick={() => setOpenDropdown(null)}
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-nexsel-green-50 hover:text-nexsel-green-700 rounded-lg transition-colors"
                            >
                              {sub.label}
                            </a>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={onOpenQuote}
                className="ml-2 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-nexsel-orange-500 hover:bg-nexsel-orange-600 rounded-lg shadow-sm transition-colors whitespace-nowrap"
              >
                Get Quote
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </nav>

            {/* Mobile right actions */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={onOpenQuote}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-nexsel-orange-500 hover:bg-nexsel-orange-600 rounded-md"
              >
                Get Quote
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle Menu"
                className="p-2 rounded-md text-gray-700 hover:bg-gray-100"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 max-h-[80vh] overflow-y-auto px-4 py-4 space-y-1 shadow-lg">
            {NAV_ITEMS.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isExpanded = mobileAccordion === item.label;

              if (item.action === 'login') {
                return (
                  <div key={item.label} className="pt-2 border-t border-gray-100 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenLogin('customer');
                      }}
                      className="flex-1 px-3 py-2 text-sm font-medium text-nexsel-green-700 border border-nexsel-green-600 rounded-lg"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenLogin('iot');
                      }}
                      className="flex-1 px-3 py-2 text-sm font-medium text-white bg-nexsel-green-700 rounded-lg"
                    >
                      IOT Login
                    </button>
                  </div>
                );
              }

              if (!hasChildren) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-nexsel-green-50 rounded-lg"
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => setMobileAccordion(isExpanded ? null : item.label)}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-nexsel-green-50 rounded-lg"
                  >
                    <span>{item.label}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  {isExpanded && (
                    <div className="pl-4 space-y-1 pb-2">
                      {item.children.map((sub) => (
                        <a
                          key={sub.label}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="block px-3 py-2 text-sm text-gray-600 hover:text-nexsel-green-700 rounded-md"
                        >
                          {sub.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}
