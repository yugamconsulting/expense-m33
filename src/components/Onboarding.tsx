// Onboarding - Quick 3-step setup wizard
import { useState } from 'react';
import { Zap, Mic, Shield, ArrowRight, ArrowLeft, Check, Globe } from 'lucide-react';
import { LanguagePicker } from './LanguagePicker';
import { Language, t } from '../utils/translations';
import { RUVALogo } from './RUVALogo';

interface OnboardingProps {
  onComplete: (data: { language: string; currency: string; userName: string }) => void;
  initialLanguage?: string;
}

const STEPS = ['welcome', 'name', 'language'] as const;
type Step = typeof STEPS[number];

export function Onboarding({ onComplete, initialLanguage = 'en' }: OnboardingProps) {
  const [step, setStep] = useState<Step>('welcome');
  const [userName, setUserName] = useState('');
  const [language, setLanguage] = useState(initialLanguage);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [currency] = useState('INR');

  const handleNext = () => {
    if (step === 'welcome') setStep('name');
    else if (step === 'name') setStep('language');
    else onComplete({ language, currency, userName: userName.trim() });
  };

  const handleSkip = () => {
    // Skip name entry — finalize with empty userName
    onComplete({ language, currency, userName: '' });
  };

  const handleBack = () => {
    if (step === 'name') setStep('welcome');
    else if (step === 'language') setStep('name');
  };

  // Name step is now optional — user can skip or proceed with name
  const canProceed = true;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex flex-col">
      <div className="flex-1 flex flex-col p-5 max-w-md mx-auto w-full">
        {/* Progress bar */}
        <div className="flex items-center gap-2 mb-8 mt-4">
          {STEPS.map((s) => {
            const stepIndex = STEPS.indexOf(s);
            const currentIndex = STEPS.indexOf(step);
            const isActive = stepIndex <= currentIndex;
            return (
              <div
                key={s}
                className={`flex-1 h-1.5 rounded-full transition-all ${
                  isActive ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col justify-center">
          {step === 'welcome' && (
            <div className="text-center anim-fade-in">
              <div className="flex justify-center mb-6 anim-pop">
                <RUVALogo size="xl" showWordmark={false} />
              </div>
              <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
                Welcome to RUVA
              </h1>
              <p className="text-base text-gray-600 mb-8 max-w-sm mx-auto">
                The fastest way to log your daily expenses. Made for India, designed for simplicity.
              </p>

              <div className="grid grid-cols-3 gap-2 mb-6">
                {[
                  { icon: Mic, label: 'Voice' },
                  { icon: Shield, label: 'Private' },
                  { icon: Zap, label: '2-sec entry' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="bg-[#0F172A] rounded-2xl p-3 text-center">
                      <div className="w-10 h-10 mx-auto rounded-xl bg-white/15 flex items-center justify-center mb-1.5">
                        <Icon size={18} className="text-white" />
                      </div>
                      <p className="text-[10px] text-white/80 font-semibold">{item.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'name' && (
            <div className="anim-fade-in">
              <div className="text-center mb-6">
                <RUVALogo size="md" className="justify-center mb-4" />
              </div>
              <h2 className="text-2xl font-extrabold text-gray-900 mb-2 text-center">
                What should we call you?
              </h2>
              <p className="text-sm text-gray-600 mb-6 text-center">
                Personalize your greetings (optional)
              </p>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Your name"
                className="w-full px-5 py-4 text-lg text-center border-2 border-[#0F172A]/20 rounded-2xl focus:border-[#0F172A] focus:ring-2 focus:ring-[#0F172A]/20 focus:outline-none transition-colors bg-white"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleNext()}
              />
              <p className="text-xs text-gray-500 text-center mt-3">
                You can change this anytime in Settings
              </p>
            </div>
          )}

          {step === 'language' && (
            <div className="anim-fade-in">
              <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">
                {t('chooseLanguage', language as Language)}
              </h2>
              <p className="text-sm text-gray-600 mb-6 text-center">
                Pick your preferred language
              </p>
              <button
                onClick={() => setShowLangPicker(true)}
                className="w-full flex items-center justify-between p-4 bg-white border-2 border-gray-200 rounded-2xl hover:border-green-500 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                    <Globe size={20} className="text-blue-600" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-gray-500">Current</p>
                    <p className="font-semibold text-gray-900 uppercase">{language}</p>
                  </div>
                </div>
                <ArrowRight size={20} className="text-gray-400" />
              </button>
              <p className="text-xs text-gray-500 text-center mt-3">
                You can change this anytime in Settings
              </p>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center gap-2 mt-6 mb-2 safe-bottom">
          {step !== 'welcome' && (
            <button
              onClick={handleBack}
              className="px-5 py-3.5 bg-white border border-gray-200 text-gray-700 rounded-2xl font-medium hover:bg-gray-50 transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft size={18} />
              {t('back', language as Language)}
            </button>
          )}

          {/* Skip button — only on name step (and welcome if you want) */}
          {step === 'name' && (
            <button
              onClick={handleSkip}
              className="px-5 py-3.5 bg-white border border-gray-200 text-gray-500 rounded-2xl font-medium hover:bg-gray-50 transition-colors"
            >
              {t('skip', language as Language)}
            </button>
          )}

          <button
            onClick={handleNext}
            disabled={!canProceed}
            className="flex-1 py-3.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-semibold shadow-lg shadow-green-500/30 hover:shadow-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 flex items-center justify-center gap-1.5"
          >
            {step === 'language' ? (
              <>
                <Check size={18} />
                {t('finish', language as Language)}
              </>
            ) : (
              <>
                {t('next', language as Language)}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>

      {showLangPicker && (
        <LanguagePicker
          currentCode={language}
          onSelect={(code) => {
            setLanguage(code);
            setShowLangPicker(false);
          }}
          onClose={() => setShowLangPicker(false)}
        />
      )}
    </div>
  );
}
