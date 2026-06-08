// LandingPage - RUVA branded landing
// Hero + Features + Languages-by-Country + Final CTA

import { useState } from 'react';
import { Zap, Shield, Mic, Globe, ArrowRight, CheckCircle, Mic2, Languages } from 'lucide-react';
import { LANGUAGE_INFO, Language } from '../utils/translations';
import { LanguagePicker } from './LanguagePicker';
import { RUVALogo } from './RUVALogo';

interface LandingPageProps {
  language: Language;
  onGetStarted: () => void;
  onLanguageChange?: (language: Language) => void;
}

// Quick-add more voice-input languages (stretch goals)
const FUTURE_LANGUAGES = [
  { name: 'Spanish', flag: '🇪🇸', country: 'Spain / LATAM', status: 'coming' },
  { name: 'French',  flag: '🇫🇷', country: 'France',         status: 'coming' },
  { name: 'German',  flag: '🇩🇪', country: 'Germany',        status: 'coming' },
  { name: 'Portuguese', flag: '🇵🇹', country: 'Brazil / Portugal', status: 'coming' },
  { name: 'Arabic',  flag: '🇸🇦', country: 'MENA',           status: 'coming' },
  { name: 'Mandarin', flag: '🇨🇳', country: 'China',          status: 'coming' },
];

export function LandingPage({ language, onGetStarted, onLanguageChange }: LandingPageProps) {
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showAllLangs, setShowAllLangs] = useState(false);

  const features = [
    { icon: Zap,   title: '2 Second Entry',  desc: 'Type "120 tea" and done. Fastest expense logging ever.' },
    { icon: Mic,   title: 'Voice Input',     desc: 'Just speak your expense. Works in your language.' },
    { icon: Shield,title: '100% Private',     desc: 'No account needed. Data stays on your device.' },
    { icon: Globe, title: '6+ Languages',    desc: 'Native support with full transliteration.' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section - RUVA Navy background */}
      <div className="relative overflow-hidden bg-ruva-navy-gradient text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-16 sm:py-24">
          {/* Top bar with logo + language selector */}
          <div className="flex items-center justify-between mb-8">
            <RUVALogo size="md" />
            <button
              onClick={() => setShowLanguageModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-sm font-medium text-white hover:bg-white/20 transition-colors"
            >
              <Globe size={16} />
              {LANGUAGE_INFO[language].nativeName}
            </button>
          </div>

          {/* Hero content */}
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-full text-xs font-medium mb-6 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-white/90">#1 Expense Tracker for India</span>
            </div>

            <h1 className="text-5xl sm:text-6xl font-extrabold mb-6 leading-[1.05] tracking-tight">
              Track Expenses
              <br />
              <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                In 2 Seconds
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-white/80 max-w-xl mx-auto mb-8 leading-relaxed">
              The fastest way to log daily expenses. Built for India, available in your language.
              No account required. 100% private.
            </p>

            <button
              onClick={onGetStarted}
              className="px-10 py-4 bg-white text-[#0F172A] rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all shadow-2xl shadow-black/30 flex items-center gap-2 mx-auto"
            >
              Start Tracking Free
              <ArrowRight size={20} />
            </button>

            {/* Trust indicators */}
            <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-white/70">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-400" />
                <span>No Credit Card Required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-400" />
                <span>Free Forever</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-400" />
                <span>50K+ Users</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
            Why RUVA?
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Built for Indian spending habits. Designed for speed and simplicity.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-[#0F172A] flex items-center justify-center mb-4 shadow-sm">
                  <Icon size={22} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* NEW: Voice Input Languages - by Country */}
      <div className="bg-[#0F172A] text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 border border-white/20 rounded-full text-xs font-medium mb-4">
              <Mic2 size={12} className="text-emerald-400" />
              <span className="text-white/90">Voice input works in all these</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Speak in Your Language
            </h2>
            <p className="text-white/70 max-w-2xl mx-auto">
              Just say "120 rupees tea" or "500 petrol" in any of these languages — RUVA understands, parses, and saves in 2 seconds.
            </p>
          </div>

          {/* Featured 6 (always visible) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            {(['en', 'ta', 'hi', 'te', 'kn', 'ml'] as const).map((code) => {
              const info = LANGUAGE_INFO[code];
              if (!info) return null;
              return (
                <div
                  key={code}
                  className="bg-white/10 border border-white/15 rounded-2xl p-4 text-center hover:bg-white/15 transition-colors"
                >
                  <div className="text-2xl mb-1">{info.flag}</div>
                  <p className="font-bold text-white text-sm">{info.nativeName}</p>
                  <p className="text-[10px] text-white/50 mb-2">{info.name}</p>
                  <div className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-500/20 border border-emerald-400/30 rounded-full">
                    <Mic2 size={8} className="text-emerald-300" />
                    <span className="text-[8px] text-emerald-200 font-semibold">Voice</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Show More — expandable */}
          {showAllLangs && (
            <div className="anim-fade-in space-y-6">
              {/* Worldwide (English variants) */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">🌍</span>
                  <h3 className="font-bold text-white">Also supported worldwide</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {[
                    { flag: '🇺🇸', name: 'English', country: 'USA' },
                    { flag: '🇬🇧', name: 'English', country: 'UK' },
                    { flag: '🇦🇺', name: 'English', country: 'Australia' },
                    { flag: '🇨🇦', name: 'English', country: 'Canada' },
                    { flag: '🇸🇬', name: 'English', country: 'Singapore' },
                  ].map((l, idx) => (
                    <div key={idx} className="p-2.5 bg-white/5 border border-white/10 rounded-lg text-center">
                      <span className="text-xl block mb-1">{l.flag}</span>
                      <p className="text-xs font-medium text-white/80">{l.name}</p>
                      <p className="text-[9px] text-white/40">{l.country}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Coming Soon */}
              <div className="bg-white/5 border border-white/10 border-dashed rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Languages size={18} className="text-white/60" />
                  <h3 className="font-semibold text-white/80">Coming Soon</h3>
                  <span className="text-[10px] px-2 py-0.5 bg-white/10 text-white/60 rounded-full">2026</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {FUTURE_LANGUAGES.map((lang, idx) => (
                    <div key={idx} className="p-2.5 bg-white/5 border border-white/10 rounded-lg text-center">
                      <span className="text-xl block mb-1">{lang.flag}</span>
                      <p className="text-xs font-medium text-white/80">{lang.name}</p>
                      <p className="text-[9px] text-white/40">{lang.country}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Show more / less toggle */}
          <div className="text-center mt-6">
            <button
              onClick={() => setShowAllLangs(!showAllLangs)}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-white text-sm font-medium transition-colors"
            >
              {showAllLangs ? '↑ Show less' : `↓ Show all ${5 + FUTURE_LANGUAGES.length}+ languages`}
            </button>
          </div>
        </div>
      </div>

      {/* India-First Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
            Built for India
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Indian-first categories, payments, and habits. No Western templates.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: '🛒', name: 'Kirana Stores', desc: 'UPI, cash, credit' },
            { icon: '🏪', name: 'Tea Stalls', desc: 'Quick 10₹ entries' },
            { icon: '⛽', name: 'Petrol Pumps', desc: 'Full tank tracking' },
            { icon: '🛺', name: 'Auto Rickshaw', desc: 'Fare logging' },
            { icon: '🛕', name: 'Temple Donations', desc: 'Pooja expenses' },
            { icon: '💡', name: 'EB / Electricity', desc: 'Monthly bills' },
            { icon: '🏠', name: 'Rent', desc: 'EMI tracking' },
            { icon: '📱', name: 'Mobile Recharge', desc: 'Plans & validity' },
          ].map((item, idx) => (
            <div key={idx} className="bg-white border border-gray-100 rounded-2xl p-4 text-center hover:border-[#0F172A] transition-colors">
              <div className="text-3xl mb-1">{item.icon}</div>
              <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
              <p className="text-[10px] text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Final CTA - RUVA Navy */}
      <div className="bg-[#0F172A] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <RUVALogo size="lg" className="justify-center mb-6" />
          <h2 className="text-3xl font-extrabold mb-4">
            Ready to Start Tracking?
          </h2>
          <p className="text-white/70 mb-8 max-w-xl mx-auto">
            Join thousands of Indians who track their expenses the smart way. No signup, no fees, no hassle.
          </p>
          <button
            onClick={onGetStarted}
            className="px-10 py-4 bg-white text-[#0F172A] rounded-2xl font-bold text-lg hover:bg-gray-100 transition-colors shadow-lg flex items-center gap-2 mx-auto"
          >
            Get Started Free
            <ArrowRight size={20} />
          </button>
        </div>
      </div>

      <div className="py-8 text-center text-xs text-gray-400 border-t border-gray-100">
        RUVA v1.0.0 · Made with ❤️ in India
      </div>

      {showLanguageModal && (
        <LanguagePicker
          currentCode={language}
          onSelect={(code) => {
            onLanguageChange?.(code as Language);
            setShowLanguageModal(false);
          }}
          onClose={() => setShowLanguageModal(false)}
        />
      )}
    </div>
  );
}
