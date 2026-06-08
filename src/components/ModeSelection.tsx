// Mode Selection - Onboarding step to choose between Personal and Business mode
// Business mode unlocks the FULL income module: customer ledger, petty cash, etc.

import { useState } from 'react';
import { User, Briefcase, ArrowRight, Check, Sparkles } from 'lucide-react';
import { AppMode, BusinessType } from '../types';
import { Language, t } from '../utils/translations';
import { RUVALogo } from './RUVALogo';

interface ModeSelectionProps {
  onSelect: (mode: AppMode, businessType?: BusinessType, businessData?: {
    businessName?: string;
    openingCash?: number;
    openingUpi?: number;
  }) => void;
  onBack?: () => void;
  language: Language;
  userName: string;
}

const BUSINESS_TYPES: { id: BusinessType; icon: string; titleEn: string; titleTa: string; descEn: string; descTa: string }[] = [
  { id: 'salaried', icon: '💼', titleEn: 'Salaried', titleTa: 'சம்பளம்', descEn: 'Job + maybe some side income', descTa: 'வேலை + சில கூடுதல் வருமானம்' },
  { id: 'freelancer', icon: '🎨', titleEn: 'Freelancer', titleTa: 'ஃப்ரீலான்ஸர்', descEn: 'Project-based work, clients, invoices', descTa: 'திட்ட அடிப்படையில், கிளையண்டுகள்' },
  { id: 'small-business', icon: '🏪', titleEn: 'Shop / Business', titleTa: 'கடை / வணிகம்', descEn: 'Kirana, salon, services — daily cash', descTa: 'கிரானா, சலூன் — தினசரி பணம்' },
  { id: 'student', icon: '🎓', titleEn: 'Student', titleTa: 'மாணவர்', descEn: 'Allowance, part-time gigs', descTa: 'அலவன்ஸ், பகுதி நேர வேலை' },
  { id: 'homemaker', icon: '🏠', titleEn: 'Homemaker', titleTa: 'இல்லத்தரசி', descEn: 'Family budget, household spend', descTa: 'குடும்ப பட்ஜெட்' },
  { id: 'other', icon: '✨', titleEn: 'Other', titleTa: 'மற்றவை', descEn: 'Mixed / not listed', descTa: 'கலப்பு / பட்டியலில் இல்லை' },
];

export function ModeSelection({ onSelect, onBack, language, userName }: ModeSelectionProps) {
  const [step, setStep] = useState<'mode' | 'business-type' | 'business-setup'>('mode');
  const [selectedType, setSelectedType] = useState<BusinessType | null>(null);
  const [businessName, setBusinessName] = useState('');
  const [openingCash, setOpeningCash] = useState('0');
  const [openingUpi, setOpeningUpi] = useState('0');

  const greeting = userName ? `, ${userName}` : '';

  const handleModePick = (mode: AppMode) => {
    if (mode === 'personal') {
      onSelect('personal');
    } else {
      setStep('business-type');
    }
  };

  const handleTypePick = (type: BusinessType) => {
    setSelectedType(type);
    setStep('business-setup');
  };

  const handleFinish = () => {
    onSelect('business', selectedType || undefined, {
      businessName: businessName.trim() || undefined,
      openingCash: parseFloat(openingCash) || 0,
      openingUpi: parseFloat(openingUpi) || 0,
    });
  };

  const isTa = language === 'ta';
  const isHi = language === 'hi';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex flex-col">
      <div className="flex-1 flex flex-col p-5 max-w-md mx-auto w-full">
        {/* Header with RUVA Logo */}
        <div className="mt-4 mb-6 flex items-center justify-between">
          <RUVALogo size="sm" />
          {onBack && (
            <button
              onClick={onBack}
              className="text-sm text-gray-500 hover:text-gray-700 mb-2"
            >
              ← {t('back', language)}
            </button>
          )}
          <h1 className="text-2xl font-bold text-gray-900">
            {step === 'mode' && (isTa ? `வரவேற்கிறோம்${greeting}!` : isHi ? `स्वागत है${greeting}!` : `Welcome${greeting}!`)}
            {step === 'business-type' && (isTa ? 'நீங்கள் என்ன செய்கிறீர்கள்?' : isHi ? 'आप क्या करते हैं?' : 'What do you do?')}
            {step === 'business-setup' && (isTa ? 'அமைப்பு' : isHi ? 'सेटअप' : 'Quick setup')}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {step === 'mode' && (isTa
              ? 'உங்கள் பயன்பாட்டை எவ்வாறு பயன்படுத்த விரும்புகிறீர்கள் என்பதைத் தேர்ந்தெடுக்கவும்'
              : isHi
              ? 'अपने ऐप का उपयोग कैसे करना चाहते हैं चुनें'
              : "Let's pick the right setup for you")}
            {step === 'business-type' && (isTa
              ? 'உங்கள் வணிக வகையைத் தேர்ந்தெடுப்பது சிறந்த அம்சங்களைக் காட்ட உதவுகிறது'
              : isHi
              ? 'आपके व्यवसाय का प्रकार चुनने से सही सुविधाएँ दिखाने में मदद मिलती है'
              : 'This helps us show the right tools for your work')}
            {step === 'business-setup' && (isTa
              ? 'விரைவான அமைப்பு — பின்னர் மாற்றலாம்'
              : isHi
              ? 'त्वरित सेटअप — बाद में बदल सकते हैं'
              : 'Quick setup — you can change these later')}
          </p>
        </div>

        {/* Step: Mode selection */}
        {step === 'mode' && (
          <div className="space-y-4 anim-fade-in">
            {/* Personal mode — taller, vertical layout */}
            <button
              onClick={() => handleModePick('personal')}
              className="relative w-full text-left p-6 bg-white border-2 border-gray-200 rounded-2xl hover:border-[#0F172A] hover:shadow-lg transition-all group min-h-[180px]"
            >
              <div className="flex flex-col items-center text-center gap-3 h-full">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-105 transition-transform">
                  <User size={28} className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-lg mb-1">
                    {isTa ? 'தனிப்பட்ட' : isHi ? 'व्यक्तिगत' : 'Personal'}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {isTa
                      ? 'உங்கள் அன்றாட செலவுகள் மற்றும் தனிப்பட்ட பட்ஜெட்'
                      : isHi
                      ? 'आपके दैनिक खर्च और निजी बजट'
                      : 'Track daily expenses & personal budget'}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5">
                  <span className="text-[10px] px-2 py-1 bg-gray-100 text-gray-700 rounded-full">📊 Daily tracker</span>
                  <span className="text-[10px] px-2 py-1 bg-gray-100 text-gray-700 rounded-full">💰 50/30/20</span>
                  <span className="text-[10px] px-2 py-1 bg-gray-100 text-gray-700 rounded-full">🎯 Category budgets</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-gray-400 group-hover:text-[#0F172A] mt-auto">
                  <span>Continue</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            </button>

            {/* Business mode — taller, vertical layout */}
            <button
              onClick={() => handleModePick('business')}
              className="relative w-full text-left p-6 bg-white border-2 border-[#0F172A] rounded-2xl hover:shadow-lg transition-all group min-h-[180px]"
            >
              <span className="absolute -top-2 -right-2 bg-[#0F172A] text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                FULL
              </span>
              <div className="flex flex-col items-center text-center gap-3 h-full">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E40AF] flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-105 transition-transform">
                  <Briefcase size={28} className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-lg mb-1">
                    {isTa ? 'வணிக / முழு வருமானம்' : isHi ? 'व्यवसाय / पूर्ण आय' : 'Business / Full income'}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {isTa
                      ? 'வாடிக்கையாளர் கடன், செலவு, லாபம் — அனைத்தும் ஒரே இடத்தில்'
                      : isHi
                      ? 'ग्राहक बही, खर्च, मुनाफा — सब एक जगह'
                      : 'Customer credit, expenses, profit — all in one place'}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5">
                  <span className="text-[10px] px-2 py-1 bg-gray-100 text-gray-700 rounded-full">👥 Customers</span>
                  <span className="text-[10px] px-2 py-1 bg-gray-100 text-gray-700 rounded-full">💵 Udhar</span>
                  <span className="text-[10px] px-2 py-1 bg-gray-100 text-gray-700 rounded-full">📒 Petty cash</span>
                  <span className="text-[10px] px-2 py-1 bg-gray-100 text-gray-700 rounded-full">📈 Profit</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-gray-400 group-hover:text-[#0F172A] mt-auto">
                  <span>Continue</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            </button>

            <p className="text-center text-xs text-gray-500 pt-2">
              {isTa ? 'இதை பின்னர் அமைப்புகளில் மாற்றலாம்' : isHi ? 'आप इसे बाद में सेटिंग्स में बदल सकते हैं' : 'You can change this in Settings later'}
            </p>
          </div>
        )}

        {/* Step: Business type selection */}
        {step === 'business-type' && (
          <div className="space-y-3 anim-fade-in">
            <div className="grid grid-cols-2 gap-2">
              {BUSINESS_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => handleTypePick(type.id)}
                  className="p-4 bg-white border-2 border-gray-200 rounded-2xl hover:border-violet-500 hover:shadow-md transition-all text-left"
                >
                  <div className="text-2xl mb-1">{type.icon}</div>
                  <h3 className="font-semibold text-gray-900 text-sm">
                    {isTa ? type.titleTa : type.titleEn}
                  </h3>
                  <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-2">
                    {isTa ? type.descTa : type.descEn}
                  </p>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep('mode')}
              className="w-full mt-2 py-2.5 text-sm text-gray-500 hover:text-gray-700"
            >
              ← {t('back', language)}
            </button>
          </div>
        )}

        {/* Step: Business quick setup */}
        {step === 'business-setup' && (
          <div className="space-y-4 anim-fade-in">
            <div className="p-4 bg-white border border-gray-200 rounded-2xl">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                {isTa ? 'உங்கள் தேர்வு' : 'You selected'}
              </p>
              <div className="flex items-center gap-3">
                <div className="text-3xl">
                  {BUSINESS_TYPES.find(t => t.id === selectedType)?.icon}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {isTa
                      ? BUSINESS_TYPES.find(t => t.id === selectedType)?.titleTa
                      : BUSINESS_TYPES.find(t => t.id === selectedType)?.titleEn}
                  </p>
                  <p className="text-xs text-gray-500">
                    {isTa
                      ? BUSINESS_TYPES.find(t => t.id === selectedType)?.descTa
                      : BUSINESS_TYPES.find(t => t.id === selectedType)?.descEn}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                {isTa ? 'வணிக பெயர் (விருப்பம்)' : isHi ? 'व्यवसाय का नाम (वैकल्पिक)' : 'Business / Shop name (optional)'}
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder={isTa ? 'எ.கா: ராஜு கிரானா ஸ்டோர்ஸ்' : isHi ? 'जैसे: राजू किराना स्टोर्स' : 'e.g., Raju Kirana Stores'}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-violet-500 focus:outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                {isTa ? 'தொடக்க பண இருப்பு (ரொக்கம்)' : isHi ? 'प्रारंभिक नकद शेष' : 'Starting cash in hand'}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
                <input
                  type="number"
                  value={openingCash}
                  onChange={(e) => setOpeningCash(e.target.value)}
                  placeholder="0"
                  className="w-full pl-7 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-violet-500 focus:outline-none bg-white"
                />
              </div>
              <p className="text-[10px] text-gray-500 mt-1">
                {isTa ? 'உங்கள் பெட்டியில் இப்போது எவ்வளவு பணம் உள்ளது' : 'How much cash is in your drawer now'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                {isTa ? 'தொடக்க UPI இருப்பு' : isHi ? 'प्रारंभिक UPI शेष' : 'Starting UPI / Bank balance'}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
                <input
                  type="number"
                  value={openingUpi}
                  onChange={(e) => setOpeningUpi(e.target.value)}
                  placeholder="0"
                  className="w-full pl-7 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-violet-500 focus:outline-none bg-white"
                />
              </div>
            </div>

            <div className="bg-violet-50 border border-violet-200 rounded-xl p-3 flex items-start gap-2">
              <Sparkles size={16} className="text-violet-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-violet-800">
                {isTa
                  ? 'வாடிக்கையாளர்கள், உடார் கண்காணிப்பு, செலவு வகைப்பாடு மற்றும் பல — உங்கள் தேவைக்கேற்ப அமைக்கப்படும்.'
                  : isHi
                  ? 'ग्राहक, उधार ट्रैकिंग, खर्च वर्गीकरण और बहुत कुछ — आपकी ज़रूरत के हिसाब से।'
                  : 'Customer management, udhar tracking, expense categorization and more — tailored to your needs.'}
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setStep('business-type')}
                className="px-5 py-3.5 bg-white border border-gray-200 text-gray-700 rounded-2xl font-medium hover:bg-gray-50 transition-colors"
              >
                {t('back', language)}
              </button>
              <button
                onClick={handleFinish}
                className="flex-1 py-3.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-2xl font-semibold shadow-lg shadow-violet-500/30 hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Check size={18} />
                {t('finish', language)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
