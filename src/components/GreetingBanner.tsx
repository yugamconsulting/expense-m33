// Greeting Banner with personalization
// Now shows the business context in business mode, even without a userName

import { Sparkles, Briefcase } from 'lucide-react';
import { AppSettings } from '../types';
import { getPersonalizedGreeting } from '../utils/storage';
import { Language, t } from '../utils/translations';

interface GreetingBannerProps {
  settings: AppSettings;
  language: Language;
  isBusinessMode?: boolean;
}

export function GreetingBanner({ settings, language, isBusinessMode = false }: GreetingBannerProps) {
  const greeting = getPersonalizedGreeting(settings, language);
  const hasName = settings.userName && settings.userName.trim();
  const hasBusiness = settings.businessName && settings.businessName.trim();

  // In business mode, the avatar shows the business initial (or money icon)
  // The greeting still uses the user name if available
  const avatarContent = isBusinessMode
    ? (hasBusiness ? settings.businessName![0].toUpperCase() : '💼')
    : (hasName ? settings.userName![0].toUpperCase() : <Sparkles size={18} />);

  const subtitle = isBusinessMode
    ? (hasBusiness
        ? `${settings.businessName} · ${t('tagline', language)}`
        : (language === 'ta' ? 'உங்கள் வணிகம்' : 'Your business'))
    : t('tagline', language);

  const gradient = isBusinessMode
    ? 'from-violet-50 via-purple-50 to-fuchsia-50 border-violet-100'
    : 'from-emerald-50 via-green-50 to-teal-50 border-green-100';

  const avatarGradient = isBusinessMode
    ? 'from-violet-400 to-purple-600'
    : 'from-green-400 to-emerald-600';

  return (
    <div className={`bg-gradient-to-r ${gradient} border rounded-2xl p-4`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-white shadow-md flex-shrink-0`}>
          {typeof avatarContent === 'string' && avatarContent.length === 1 ? (
            <span className="text-base font-bold">{avatarContent}</span>
          ) : (
            avatarContent
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-gray-900 truncate">
            {greeting}{hasName ? '!' : '!'} 👋
            {isBusinessMode && hasBusiness && (
              <span className="ml-1 text-xs text-violet-600 font-normal">· {settings.businessName}</span>
            )}
          </p>
          <p className="text-xs text-gray-600 truncate">
            {subtitle}
          </p>
        </div>
        {isBusinessMode && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/60 flex items-center justify-center">
            <Briefcase size={14} className="text-violet-600" />
          </div>
        )}
      </div>
    </div>
  );
}
