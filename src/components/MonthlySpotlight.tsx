// Monthly Spotlight - shows a celebratory summary at month end
import { Sparkles, X, Trophy, TrendingDown, Calendar } from 'lucide-react';
import { MonthlySummary, DEFAULT_CATEGORIES, getCategoryName } from '../types';
import { formatCurrency } from '../utils/currency';
import { t, Language } from '../utils/translations';

interface MonthlySpotlightProps {
  summary: MonthlySummary;
  language: Language;
  currencyCode?: string;
  onClose: () => void;
}

export function MonthlySpotlight({ summary, language, currencyCode = 'INR', onClose }: MonthlySpotlightProps) {
  const monthName = new Date(summary.month + '-01').toLocaleDateString(
    language === 'ta' ? 'ta-IN' : 'en-IN',
    { month: 'long', year: 'numeric' }
  );

  const topCategory = Object.entries(summary.byCategory)
    .sort((a, b) => b[1] - a[1])[0];

  const topCat = topCategory
    ? DEFAULT_CATEGORIES.find(c => c.id === topCategory[0])
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 anim-fade-in" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 max-h-[85vh] overflow-y-auto no-scrollbar anim-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
              <Sparkles size={16} className="text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Monthly Spotlight</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs text-gray-500 mb-2 px-3 py-1 bg-gray-100 rounded-full">
            <Calendar size={12} />
            {monthName}
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">
            {formatCurrency(summary.total, currencyCode)}
          </p>
          <p className="text-sm text-gray-500">Total this month · {summary.count} {t('entries', language).toLowerCase()}</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100 rounded-2xl p-4">
            <div className="w-9 h-9 rounded-lg bg-blue-500 flex items-center justify-center mb-2">
              <TrendingDown size={18} className="text-white" />
            </div>
            <p className="text-xs text-gray-600 mb-1">{t('dailyAverage', language)}</p>
            <p className="text-lg font-bold text-gray-900 tabular-nums">
              {formatCurrency(summary.dailyAverage, currencyCode)}
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-2xl p-4">
            <div className="w-9 h-9 rounded-lg bg-purple-500 flex items-center justify-center mb-2">
              <Trophy size={18} className="text-white" />
            </div>
            <p className="text-xs text-gray-600 mb-1">{t('topCategory', language)}</p>
            {topCat && (
              <p className="text-sm font-bold text-gray-900 truncate">
                {topCat.icon} {getCategoryName(topCat, language)}
              </p>
            )}
          </div>
        </div>

        {/* Top 3 categories */}
        {Object.keys(summary.byCategory).length > 0 && (
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              {t('byCategory', language)}
            </p>
            <div className="space-y-2">
              {Object.entries(summary.byCategory)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([catId, amount], idx) => {
                  const cat = DEFAULT_CATEGORIES.find(c => c.id === catId);
                  if (!cat) return null;
                  const pct = summary.total > 0 ? (amount / summary.total) * 100 : 0;
                  return (
                    <div key={catId} className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-400 w-5">#{idx + 1}</span>
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                        style={{ backgroundColor: cat.color + '20' }}
                      >
                        {cat.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {getCategoryName(cat, language)}
                        </p>
                        <div className="h-1 bg-gray-200 rounded-full overflow-hidden mt-1">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, backgroundColor: cat.color }}
                          />
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-semibold text-gray-900 tabular-nums">
                          {formatCurrency(amount, currencyCode)}
                        </p>
                        <p className="text-[10px] text-gray-500">{pct.toFixed(0)}%</p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-4">
          Keep tracking for better insights 📈
        </p>
      </div>
    </div>
  );
}
