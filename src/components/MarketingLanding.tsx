// Marketing Landing Page - shown on first visit
import { useState } from 'react';
import { Zap, Shield, Mic, Globe, TrendingUp, Heart, Smartphone } from 'lucide-react';
import { LanguagePicker } from './LanguagePicker';
import { Language, t } from '../utils/translations';

interface MarketingLandingProps {
  language: string;
  onGetStarted: () => void;
  onLanguageChange: (lang: string) => void;
}

export function MarketingLanding({ language, onGetStarted, onLanguageChange }: MarketingLandingProps) {
  const [showLangPicker, setShowLangPicker] = useState(false);

  const features = [
    {
      icon: Zap,
      title: 'Log in 2 Seconds',
      titleTa: '2 விநாடியில் பதிவு',
      desc: 'Just type "120 tea" — done!',
      descTa: '"120 டீ" என தட்டச்சு செய்தால் போதும்!',
      color: 'from-amber-400 to-orange-500',
    },
    {
      icon: Mic,
      title: 'Voice Input',
      titleTa: 'குரல் உள்ளீடு',
      desc: 'Speak naturally in Tamil or English',
      descTa: 'தமிழ் அல்லது ஆங்கிலத்தில் பேசுங்கள்',
      color: 'from-violet-400 to-purple-500',
    },
    {
      icon: Shield,
      title: '100% Private',
      titleTa: '100% தனியுரிமை',
      desc: 'All data stays on your device',
      descTa: 'அனைத்து தரவும் உங்கள் சாதனத்தில்',
      color: 'from-emerald-400 to-green-500',
    },
    {
      icon: TrendingUp,
      title: 'Smart Insights',
      titleTa: 'புத்திசாலி பார்வை',
      desc: 'Auto-categorize & analyze',
      descTa: 'தானியங்கி வகைப்படுத்தல் & பகுப்பாய்வு',
      color: 'from-blue-400 to-cyan-500',
    },
    {
      icon: Globe,
      title: '6 Indian Languages',
      titleTa: '6 இந்திய மொழிகள்',
      desc: 'Tamil, Hindi, Telugu, Kannada, Malayalam',
      descTa: 'தமிழ், இந்தி, தெலுங்கு, கன்னடம், மலையாளம்',
      color: 'from-pink-400 to-rose-500',
    },
    {
      icon: Smartphone,
      title: 'Works Offline',
      titleTa: 'இணையமின்றி வேலை செய்கிறது',
      desc: 'No internet needed, ever',
      descTa: 'இணையம் தேவையில்லை',
      color: 'from-teal-400 to-cyan-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 overflow-y-auto">
      {/* Hero Section */}
      <div className="relative px-5 pt-8 pb-12">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-gradient-to-br from-green-300/30 to-emerald-400/30 blur-3xl" />
          <div className="absolute top-40 -left-20 w-60 h-60 rounded-full bg-gradient-to-br from-teal-300/30 to-cyan-400/30 blur-3xl" />
        </div>

        <div className="relative">
          {/* Top bar with language selector */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                <Zap size={20} className="text-white" />
              </div>
              <span className="font-bold text-gray-900">Quick Expense</span>
            </div>
            <button
              onClick={() => setShowLangPicker(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-full text-sm font-medium text-gray-700 hover:bg-white transition-colors"
            >
              <Globe size={14} />
              <span className="uppercase">{language}</span>
            </button>
          </div>

          {/* Hero text */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-green-200 rounded-full text-xs font-medium text-green-700 mb-4">
              <Heart size={12} className="text-red-500" />
              Built for India 🇮🇳
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-3 leading-tight">
              The fastest way to<br />
              <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                log your expenses
              </span>
            </h1>
            <p className="text-base text-gray-600 max-w-md mx-auto">
              Track daily spends in just 2 seconds. Made for India, designed for simplicity.
            </p>
          </div>

          {/* CTA */}
          <button
            onClick={onGetStarted}
            className="block mx-auto mb-12 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-semibold text-base shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 transition-all active:scale-95"
          >
            {t('getStarted', language as Language)} →
          </button>

          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="bg-white/80 backdrop-blur-sm border border-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all"
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-2 shadow-sm`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-0.5">
                    {language === 'ta' ? feature.titleTa : feature.title}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {language === 'ta' ? feature.descTa : feature.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Social proof */}
          <div className="bg-white/60 backdrop-blur-sm border border-white rounded-2xl p-4 text-center">
            <p className="text-xs text-gray-600 mb-2">Designed for</p>
            <div className="flex items-center justify-center gap-3 text-xs text-gray-700 font-medium flex-wrap">
              <span>👨‍💼 Freelancers</span>
              <span>·</span>
              <span>👨‍👩‍👧 Families</span>
              <span>·</span>
              <span>🏪 Shop owners</span>
              <span>·</span>
              <span>🎓 Students</span>
            </div>
          </div>
        </div>
      </div>

      {showLangPicker && (
        <LanguagePicker
          currentCode={language}
          onSelect={(code) => {
            onLanguageChange(code);
            setShowLangPicker(false);
          }}
          onClose={() => setShowLangPicker(false)}
        />
      )}
    </div>
  );
}
