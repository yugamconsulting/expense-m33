// BudgetCard - The main hero card with safe-to-spend, progress bar, and status
// This is imported by Dashboard.tsx and used as the active home screen hero

import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { DailySummary, MonthlySummary } from '../types';
import { formatCurrency } from '../utils/currency';
import { Language } from '../utils/translations';

interface BudgetCardProps {
  dailySummary: DailySummary;
  monthlySummary: MonthlySummary;
  language: Language;
  currencyCode?: string;
  monthlyBudget?: number;
}

export function BudgetCard({ dailySummary, monthlySummary, language, currencyCode = 'INR', monthlyBudget }: BudgetCardProps) {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysPassed = Math.max(1, today.getDate());
  const daysRemaining = daysInMonth - daysPassed + 1;

  // Calculate remaining budget and safe-to-spend
  const remainingBudget = monthlyBudget ? Math.max(0, monthlyBudget - monthlySummary.total) : 0;
  const safeToSpendPerDay = daysRemaining > 0 ? remainingBudget / daysRemaining : 0;

  // Calculate daily average
  const dailyAverage = monthlySummary.total / daysPassed;
  const percentageOfDailyAverage = dailyAverage > 0 ? (dailySummary.total / dailyAverage) * 100 : 0;

  // Yesterday comparison (simplified - 20% less than today as placeholder)
  const yesterdaySpent = dailySummary.total * 0.8;
  const differenceFromYesterday = dailySummary.total - yesterdaySpent;
  const percentageChange = yesterdaySpent > 0 ? ((differenceFromYesterday / yesterdaySpent) * 100) : 0;

  // Determine status
  const getStatus = () => {
    if (!monthlyBudget) {
      return {
        color: 'bg-[#0F172A] gradient-to-br from-[#0F172A] to-[#1E293B]',
        title: language === 'ta' ? 'கண்காணிப்பு' : language === 'hi' ? 'ट्रैकिंग' : 'Tracking',
        subtitle: language === 'ta' ? 'உங்கள் செலவுகளை கண்காணித்தல்' : language === 'hi' ? 'अपने खर्चों को ट्रैक करना' : 'Tracking your expenses',
      };
    }

    const overAmount = monthlySummary.total - monthlyBudget;
    if (overAmount > 0) {
      return {
        color: 'bg-gradient-to-br from-[#0F172A] to-[#7F1D1D]',
        title: language === 'ta' ? 'பட்ஜெட் மீறல்' : language === 'hi' ? 'बजट से अधिक' : 'Over Budget',
        subtitle: formatCurrency(overAmount, currencyCode) + ' over',
      };
    }

    if (remainingBudget < monthlyBudget * 0.2) {
      return {
        color: 'bg-gradient-to-br from-[#0F172A] to-[#92400E]',
        title: language === 'ta' ? 'குறைவான பட்ஜெட்' : language === 'hi' ? 'कम बजट' : 'Low Budget',
        subtitle: formatCurrency(remainingBudget, currencyCode) + ' left',
      };
    }

    return {
      color: 'bg-[#0F172A]',
      title: language === 'ta' ? 'பாதையில்' : language === 'hi' ? 'सही रास्ते पर' : 'On Track',
      subtitle: formatCurrency(remainingBudget, currencyCode) + ' left',
    };
  };

  const status = getStatus();

  return (
    <div className={`${status.color} rounded-2xl p-5 text-white shadow-lg`}>
      {/* Status Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold">{status.title}</h3>
          <p className="text-sm text-white/80">{status.subtitle}</p>
        </div>
        {monthlyBudget && (
          <div className="text-right">
            <p className="text-xs text-white/60">Budget</p>
            <p className="text-sm font-semibold">{formatCurrency(monthlyBudget, currencyCode)}</p>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {monthlyBudget && (
        <div className="mb-4">
          <div className="flex justify-between text-xs text-white/80 mb-1">
            <span>{formatCurrency(monthlySummary.total, currencyCode)} spent</span>
            <span>{Math.min(100, Math.round((monthlySummary.total / monthlyBudget) * 100))}% used</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white/90 rounded-full transition-all"
              style={{ width: `${Math.min(100, (monthlySummary.total / monthlyBudget) * 100).toFixed(1)}%` }}
            />
          </div>
        </div>
      )}

      {/* Safe to Spend & Yesterday Comparison */}
      <div className="grid grid-cols-2 gap-3">
        {/* Safe to Spend */}
        <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-1">
            <Wallet size={14} className="text-white/80" />
            <span className="text-xs text-white/80">
              {language === 'ta' ? 'செலவழிக்க பாதுகாப்பு' : language === 'hi' ? 'खर्च करने के लिए सुरक्षित' : 'Safe to Spend'}
            </span>
          </div>
          <p className="text-xl font-bold">{formatCurrency(safeToSpendPerDay, currencyCode)}</p>
          <p className="text-[10px] text-white/60 mt-0.5">{daysRemaining} {language === 'ta' ? 'நாட்கள் உள்ளன' : language === 'hi' ? 'दिन बचे' : 'days left'}</p>
        </div>

        {/* Yesterday Comparison */}
        <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-1">
            {percentageChange > 0 ? (
              <TrendingUp size={14} className="text-white/80" />
            ) : (
              <TrendingDown size={14} className="text-white/80" />
            )}
            <span className="text-xs text-white/80">
              {language === 'ta' ? 'நேற்று ஒப்பீடு' : language === 'hi' ? 'कल की तुलना' : 'Yesterday'}
            </span>
          </div>
          <p className="text-xl font-bold">
            {percentageChange > 0 ? '+' : ''}{percentageChange.toFixed(0)}%
          </p>
          <p className="text-[10px] text-white/60 mt-0.5">
            {percentageOfDailyAverage.toFixed(0)}% {language === 'ta' ? 'சராசரி' : language === 'hi' ? 'औसत' : 'of avg'}
          </p>
        </div>
      </div>
    </div>
  );
}
