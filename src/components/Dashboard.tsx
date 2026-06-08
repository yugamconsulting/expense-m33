// Dashboard - Main summary view using BudgetCard as the hero
import { TrendingUp, PieChart, Wallet, Target } from 'lucide-react';
import { useMemo } from 'react';
import { DailySummary, MonthlySummary, DEFAULT_CATEGORIES, getCategoryName, Expense } from '../types';
import { formatCurrency } from '../utils/currency';
import { Language, t } from '../utils/translations';
import { BudgetCard } from './BudgetCard';
import { SubBudgets } from './SubBudgets';
import { OverBudgetCard, SavingsMilestoneWidget } from './BudgetAlerts';
import { getTotalMonthlyBudget } from '../utils/storage';

interface DashboardProps {
  dailySummary: DailySummary;
  monthlySummary: MonthlySummary;
  language: Language;
  currencyCode?: string;
  monthlyBudget?: number;
  expenses?: Expense[];
  refreshKey?: number;
  onOpenMoreTab?: () => void;
}

export function Dashboard({ dailySummary, monthlySummary, language, currencyCode = 'INR', monthlyBudget, expenses = [], onOpenMoreTab, refreshKey = 0 }: DashboardProps) {
  const today = new Date();
  const daysPassed = Math.max(1, today.getDate());

  const getCategoryInfo = (categoryId: string) => {
    return DEFAULT_CATEGORIES.find(c => c.id === categoryId) || DEFAULT_CATEGORIES[DEFAULT_CATEGORIES.length - 1];
  };

  const topCategories = Object.entries(monthlySummary.byCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Derived total budget = sum of all per-category budgets
  // Falls back to legacy `monthlyBudget` prop if no category budgets set
  const derivedBudget = useMemo(() => {
    void refreshKey;
    const total = getTotalMonthlyBudget();
    return total > 0 ? total : monthlyBudget;
  }, [refreshKey, monthlyBudget]);

  return (
    <div className="space-y-5">
      {/* Budget Card - Hero (matches repo structure) */}
      <BudgetCard
        dailySummary={dailySummary}
        monthlySummary={monthlySummary}
        language={language}
        currencyCode={currencyCode}
        monthlyBudget={derivedBudget}
      />

      {/* Over-Budget alert card (only shows if any category exceeded) */}
      <OverBudgetCard
        language={language}
        currencyCode={currencyCode}
        refreshKey={refreshKey}
      />

      {/* Savings milestone reward */}
      <SavingsMilestoneWidget
        language={language}
        currencyCode={currencyCode}
        refreshKey={refreshKey}
      />

      {/* Stats Row - 2x2 grid: Today spent, Today income, Month spent, Daily average (Navy + White) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#0F172A] flex items-center justify-center">
              <Wallet size={16} className="text-white" />
            </div>
            <p className="text-xs font-medium text-gray-500">{t('todaySpent', language)}</p>
          </div>
          <p className="text-xl font-bold text-gray-900 tabular-nums">
            {formatCurrency(dailySummary.total, currencyCode)}
          </p>
          <p className="text-[10px] text-gray-500 mt-0.5">{dailySummary.count} {t('entries', language).toLowerCase()}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
              <TrendingUp size={16} className="text-green-600" />
            </div>
            <p className="text-xs font-medium text-gray-500">
              {language === 'ta' ? 'இன்று வருமானம்' : language === 'hi' ? 'आज की आय' : 'Today Income'}
            </p>
          </div>
          <p className="text-xl font-bold text-green-700 tabular-nums">
            {formatCurrency(dailySummary.income || 0, currencyCode)}
          </p>
          <p className="text-[10px] text-gray-500 mt-0.5">
            Net: <span className={dailySummary.net >= 0 ? 'text-[#0F172A] font-semibold' : 'text-gray-500 font-semibold'}>
              {dailySummary.net >= 0 ? '+' : ''}{formatCurrency(dailySummary.net || 0, currencyCode)}
            </span>
          </p>
        </div>
        <div className="bg-[#0F172A] rounded-2xl p-4 text-white shadow-md">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
              <Wallet size={16} className="text-white" />
            </div>
            <p className="text-xs font-medium text-white/70">
              {language === 'ta' ? 'மாத செலவு' : language === 'hi' ? 'मासिक खर्च' : 'Month Spent'}
            </p>
          </div>
          <p className="text-xl font-bold text-white tabular-nums">
            {formatCurrency(monthlySummary.total, currencyCode)}
          </p>
          <p className="text-[10px] text-white/60 mt-0.5">{monthlySummary.count} {t('entries', language).toLowerCase()}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#0F172A] flex items-center justify-center">
              <TrendingUp size={16} className="text-white" />
            </div>
            <p className="text-xs font-medium text-gray-500">{t('dailyAverage', language)}</p>
          </div>
          <p className="text-xl font-bold text-gray-900 tabular-nums">
            {formatCurrency(monthlySummary.dailyAverage, currencyCode)}
          </p>
          <p className="text-[10px] text-gray-500 mt-0.5">{daysPassed} days</p>
        </div>
      </div>

      {/* Top Categories */}
      {topCategories.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-[#0F172A] flex items-center justify-center">
              <PieChart size={16} className="text-white" />
            </div>
            <h3 className="font-semibold text-gray-700">{t('topCategory', language)}</h3>
          </div>

          <div className="space-y-3">
            {topCategories.map(([categoryId, amount]) => {
              const category = getCategoryInfo(categoryId);
              const percentage = monthlySummary.total > 0
                ? ((amount / monthlySummary.total) * 100)
                : 0;
              const pctNum = parseFloat(percentage.toFixed(1));

              return (
                <div key={categoryId}>
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                        style={{ backgroundColor: category.color + '20' }}
                      >
                        {category.icon}
                      </span>
                      <span className="text-sm font-medium text-gray-700 truncate">
                        {getCategoryName(category, language)}
                      </span>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-sm font-semibold text-gray-900 tabular-nums">
                        {formatCurrency(amount, currencyCode)}
                      </span>
                      <span className="text-xs text-gray-500 ml-1.5">{pctNum}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pctNum}%`,
                        backgroundColor: category.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Payment Method Breakdown */}
      {Object.keys(monthlySummary.byPaymentMethod).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
              <span className="text-lg">💳</span>
            </div>
            <div>
              <h3 className="font-semibold text-indigo-900">{t('paymentMethods', language)}</h3>
              <p className="text-xs text-indigo-600">How you spent this month</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {Object.entries(monthlySummary.byPaymentMethod)
              .sort((a, b) => b[1] - a[1])
              .map(([method, amount]) => {
                const pct = monthlySummary.total > 0
                  ? Math.round((amount / monthlySummary.total) * 100)
                  : 0;
                return (
                  <div key={method} className="bg-white rounded-xl p-3 shadow-sm">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-base">
                        {method === 'upi' ? '📱' : method === 'cash' ? '💵' : method === 'card' ? '💳' : '📦'}
                      </span>
                      <span className="text-xs font-medium text-gray-700 capitalize">{method}</span>
                    </div>
                    <p className="text-sm font-bold text-gray-900 tabular-nums">{formatCurrency(amount, currencyCode)}</p>
                     <p className="text-[10px] text-gray-500">{pct}% of total</p>
                   </div>
                 );
               })}
           </div>
         </div>
       )}

      {/* Sub-budgets preview (only if any budgets exist) */}
      <SubBudgetsWidget expenses={expenses} language={language} currencyCode={currencyCode} onSeeAll={onOpenMoreTab} />

     </div>
   );
}

// Compact sub-budgets widget for the dashboard
function SubBudgetsWidget({ expenses, language, currencyCode, onSeeAll }: {
  expenses: Expense[]; language: Language; currencyCode: string; onSeeAll?: () => void;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center">
            <Target size={16} className="text-white" />
          </div>
          <h3 className="font-semibold text-gray-700 text-sm">Category budgets</h3>
        </div>
        {onSeeAll && (
          <button onClick={onSeeAll} className="text-[10px] text-green-600 font-semibold">
            Manage →
          </button>
        )}
      </div>
      <SubBudgets language={language} currencyCode={currencyCode} expenses={expenses} />
    </div>
  );
}
