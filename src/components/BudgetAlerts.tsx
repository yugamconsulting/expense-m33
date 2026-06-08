// Budget Alerts - Shows over-budget categories and savings milestone on home screen

import { useState, useMemo } from 'react';
import { AlertTriangle, TrendingDown, Gift, Sparkles, Trophy, X } from 'lucide-react';
import { Language } from '../utils/translations';
import { formatCurrency } from '../utils/currency';
import { getOverBudgetCategories, getCurrentMonthlySavings, getNextMilestone } from '../utils/budget';

interface BudgetAlertsProps {
  language: Language;
  currencyCode: string;
  refreshKey: number;
}

interface OverCategory {
  categoryId: string;
  spent: number;
  budget: number;
  overBy: number;
  percent: number;
}

export function OverBudgetCard({ language, currencyCode, refreshKey }: BudgetAlertsProps) {
  const overByCategories: OverCategory[] = useMemo(() => {
    void refreshKey;
    return getOverBudgetCategories(currencyCode).filter(Boolean) as OverCategory[];
  }, [refreshKey, currencyCode]);

  if (overByCategories.length === 0) return null;

  const totalOver = overByCategories.reduce((s, c) => s + c.overBy, 0);
  const worstCategory = overByCategories[0];

  return (
    <div className="bg-[#0F172A] rounded-2xl p-4 text-white shadow-lg anim-fade-in">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
            <AlertTriangle size={16} className="text-white" />
          </div>
          <h3 className="font-bold text-white">
            {language === 'ta' ? 'பட்ஜெட் மீறல்' : language === 'hi' ? 'बजट पार' : 'Over Budget'}
          </h3>
        </div>
        <span className="text-[10px] px-2 py-0.5 bg-white text-[#0F172A] rounded-full font-bold">
          {overByCategories.length} {language === 'ta' ? 'வகைகள்' : 'items'}
        </span>
      </div>

      <div className="flex items-end justify-between mb-3 pb-3 border-b border-white/15">
        <div>
          <p className="text-[10px] text-white/60 uppercase tracking-wider">Over by</p>
          <p className="text-2xl font-bold text-white tabular-nums">
            {formatCurrency(totalOver, currencyCode)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-white/60">Worst category</p>
          <p className="text-sm font-semibold text-white">{worstCategory.categoryId}</p>
          <p className="text-[10px] text-white/70">+{formatCurrency(worstCategory.overBy, currencyCode)} ({worstCategory.percent.toFixed(0)}%)</p>
        </div>
      </div>

      <div className="space-y-1.5">
        {overByCategories.map(c => (
          <div key={c.categoryId} className="flex items-center justify-between p-2 bg-white/10 rounded-lg">
            <div className="flex items-center gap-2 min-w-0">
              <TrendingDown size={12} className="text-white/80 flex-shrink-0" />
              <span className="text-sm font-medium text-white truncate">{c.categoryId}</span>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-sm font-bold text-white tabular-nums">
                +{formatCurrency(c.overBy, currencyCode)}
              </p>
              <p className="text-[10px] text-white/60 tabular-nums">
                {formatCurrency(c.spent, currencyCode)} / {formatCurrency(c.budget, currencyCode)} ({c.percent.toFixed(0)}%)
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Savings Milestone Widget
export function SavingsMilestoneWidget({ language: _language, currencyCode, refreshKey }: BudgetAlertsProps) {
  const [dismissed, setDismissed] = useState(false);

  const savings = useMemo(() => {
    void refreshKey;
    return getCurrentMonthlySavings();
  }, [refreshKey]);

  const milestone = useMemo(() => getNextMilestone(savings), [savings]);

  if (!milestone || savings <= 0 || dismissed) return null;

  return (
    <div className="bg-[#0F172A] rounded-2xl p-4 text-white shadow-lg anim-fade-in">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
            {milestone.achieved ? <Trophy size={16} className="text-amber-300" /> : <Gift size={16} className="text-white" />}
          </div>
          <div>
            <p className="text-[10px] text-white/60 uppercase tracking-wider">
              {milestone.achieved ? 'Milestone reached!' : 'Next reward'}
            </p>
            <p className="text-sm font-bold text-white">
              {formatCurrency(savings, currencyCode)} saved this month
            </p>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="p-1 hover:bg-white/10 rounded-full"
          aria-label="Dismiss"
        >
          <X size={14} className="text-white/60" />
        </button>
      </div>

      <div className="flex items-center gap-2 p-3 bg-white/10 rounded-lg mb-2">
        <span className="text-2xl">{milestone.emoji}</span>
        <p className="text-sm font-medium text-white flex-1">
          {milestone.reward}
        </p>
      </div>

      {!milestone.achieved && (
        <>
          <div className="flex justify-between text-[10px] text-white/60 mb-1">
            <span>Progress to {formatCurrency(milestone.amount, currencyCode)}</span>
            <span>{(milestone.progress * 100).toFixed(0)}%</span>
          </div>
          <div className="h-1.5 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all"
              style={{ width: `${Math.min(100, milestone.progress * 100)}%` }}
            />
          </div>
        </>
      )}

      {milestone.achieved && (
        <div className="flex items-center gap-1 text-[10px] text-amber-300">
          <Sparkles size={10} />
          <span>Keep it up! Next: ₹{(milestone.amount * 1.5 / 1000).toFixed(0)}K</span>
        </div>
      )}
    </div>
  );
}
