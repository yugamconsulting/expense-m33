// Language Picker with comprehensive multi-language support
import { useState, useMemo } from 'react';
import { X, Search } from 'lucide-react';
import { LANGUAGE_INFO, Language } from '../utils/translations';

interface LanguagePickerProps {
  currentCode: string;
  onSelect: (code: string) => void;
  onClose: () => void;
}

export function LanguagePicker({ currentCode, onSelect, onClose }: LanguagePickerProps) {
  const [query, setQuery] = useState('');

  const grouped = useMemo(() => {
    const languages = Object.entries(LANGUAGE_INFO);
    const filtered = languages.filter(([code, info]) => {
      if (!query) return true;
      const q = query.toLowerCase();
      return (
        info.name.toLowerCase().includes(q) ||
        info.nativeName.toLowerCase().includes(q) ||
        code.toLowerCase().includes(q)
      );
    });
    return {
      'Indian Languages': filtered.filter(([, info]) => info.flag === '🇮🇳'),
      'Other': filtered.filter(([, info]) => info.flag !== '🇮🇳'),
    };
  }, [query]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 anim-fade-in" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[85vh] flex flex-col anim-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Choose Language</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="relative mb-4">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search languages…"
            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-xl outline-none text-sm focus:bg-gray-50 focus:ring-2 focus:ring-green-500/30 transition-all"
            autoFocus
          />
        </div>

        <div className="flex-1 overflow-y-auto -mx-1 px-1">
          {Object.keys(grouped).every((k) => grouped[k as keyof typeof grouped].length === 0) && (
            <div className="text-center py-8 text-gray-500 text-sm">
              No languages match "{query}"
            </div>
          )}

          {Object.entries(grouped).map(([region, langs]) =>
            langs.length > 0 ? (
              <div key={region} className="mb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
                  {region}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {langs.map(([code, info]) => {
                    const isSelected = code === currentCode;
                    return (
                      <button
                        key={code}
                        onClick={() => onSelect(code)}
                        className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                          isSelected
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-lg font-semibold text-gray-700">
                          {info.script}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-900 text-sm truncate">
                            {info.nativeName}
                          </p>
                          <p className="text-xs text-gray-500 truncate">{info.name}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null
          )}
        </div>
      </div>
    </div>
  );
}

export function getLanguageMeta(code: string) {
  return LANGUAGE_INFO[code];
}

export const LANGUAGES = Object.entries(LANGUAGE_INFO).map(([code, info]) => ({
  code,
  ...info,
}));
export type { Language };
