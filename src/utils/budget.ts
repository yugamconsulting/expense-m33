// Budget utilities — alerts, savings, milestones

import { Expense } from '../types';
import { getCategoryBudgets, getMonthlySpendByCategory, getExpenses } from './storage';
import { formatCurrency } from './currency';

export interface BudgetAlert {
  type: 'warning' | 'exceeded' | 'near-limit';
  categoryId: string;
  categoryName: string;
  spent: number;
  budget: number;
  remaining: number;
  newAmount: number; // The amount being added
  newTotal: number; // What the new total would be
  percentAfter: number;
  message: string;
}

// (constant removed — using formatCurrency from currency.ts instead)

/**
 * Check if adding this expense would trigger a budget alert for its category
 */
export function checkBudgetForExpense(
  categoryId: string,
  amount: number,
  currencyCode: string = 'INR'
): BudgetAlert | null {
  const budgets = getCategoryBudgets();
  const budget = budgets.find(b => b.categoryId === categoryId);
  if (!budget) return null;

  const monthSpend = getMonthlySpendByCategory()[categoryId] || 0;
  const newTotal = monthSpend + amount;
  const remaining = budget.amount - newTotal;
  const percentAfter = budget.amount > 0 ? (newTotal / budget.amount) * 100 : 0;

  if (newTotal > budget.amount) {
    // Detect repeat transactions (same category + similar amount within last 7 days)
    const all = getExpenses();
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
    const recentSimilar = all.filter(e =>
      e.category === categoryId &&
      (e.type || 'expense') === 'expense' &&
      e.date >= weekAgo &&
      Math.abs(e.amount - amount) < Math.max(1, amount * 0.1)
    ).length;
    const repeatWarning = recentSimilar > 0
      ? ` ⚠️ You've already overshoot this budget with ${recentSimilar} similar recent ${recentSimilar === 1 ? 'entry' : 'entries'}!`
      : '';
    return {
      type: 'exceeded',
      categoryId,
      categoryName: budget.categoryId,
      spent: monthSpend,
      budget: budget.amount,
      remaining: -Math.abs(remaining),
      newAmount: amount,
      newTotal,
      percentAfter,
      message: `🚨 Budget exceeded! This ${formatCurrency(amount, currencyCode)} entry will push you ${formatCurrency(Math.abs(remaining), currencyCode)} over your ${formatCurrency(budget.amount, currencyCode)} limit.${repeatWarning}`,
    };
  }

  if (percentAfter >= 80 && percentAfter < 100) {
    return {
      type: 'warning',
      categoryId,
      categoryName: budget.categoryId,
      spent: monthSpend,
      budget: budget.amount,
      remaining,
      newAmount: amount,
      newTotal,
      percentAfter,
      message: `⚠️ Heads up! After this entry you'll be at ${percentAfter.toFixed(0)}% of your ${formatCurrency(budget.amount, currencyCode)} budget. Only ${formatCurrency(remaining, currencyCode)} will be left.`,
    };
  }

  if (remaining < amount && newTotal <= budget.amount) {
    return {
      type: 'near-limit',
      categoryId,
      categoryName: budget.categoryId,
      spent: monthSpend,
      budget: budget.amount,
      remaining,
      newAmount: amount,
      newTotal,
      percentAfter,
      message: `💡 Only ${formatCurrency(remaining, currencyCode)} left in your budget. This entry will use ${formatCurrency(amount, currencyCode)}.`,
    };
  }

  return null;
}

/**
 * Get all categories that are over budget (for home screen display)
 */
export function getOverBudgetCategories(_currencyCode: string = 'INR'): Array<{
  categoryId: string;
  spent: number;
  budget: number;
  overBy: number;
  percent: number;
} | null> {
  const budgets = getCategoryBudgets();
  const monthSpend = getMonthlySpendByCategory();
  return budgets
    .map(b => {
      const spent = monthSpend[b.categoryId] || 0;
      const overBy = spent - b.amount;
      if (overBy > 0) {
        return {
          categoryId: b.categoryId,
          spent,
          budget: b.amount,
          overBy,
          percent: b.amount > 0 ? (spent / b.amount) * 100 : 0,
        };
      }
      return null;
    })
    .filter(Boolean) as any[];
}

/**
 * Reward milestones for cumulative monthly savings
 * Returns the next milestone or the achieved one
 */
export interface SavingsMilestone {
  amount: number;
  reward: string;
  emoji: string;
  achieved: boolean;
  progress: number; // 0-1
}

const MILESTONES: { amount: number; reward: string; emoji: string }[] = [
  { amount: 100,  reward: 'Treat yourself to a chai ☕', emoji: '☕' },
  { amount: 250,  reward: 'Buy yourself a snack break 🍔', emoji: '🍔' },
  { amount: 500,  reward: 'Movie night out! 🎬', emoji: '🎬' },
  { amount: 1000, reward: 'Buy yourself something nice 🎁', emoji: '🎁' },
  { amount: 2500, reward: 'Spa day or fine dining 💆', emoji: '💆' },
  { amount: 5000, reward: 'Weekend getaway! 🏖️', emoji: '🏖️' },
  { amount: 10000, reward: 'Invest in gold! 🥇', emoji: '🥇' },
  { amount: 25000, reward: 'New phone or gadget! 📱', emoji: '📱' },
  { amount: 50000, reward: 'Vacation fund milestone! ✈️', emoji: '✈️' },
  { amount: 100000, reward: '🎉 ₹1 LAKH SAVED! Massive milestone!', emoji: '🏆' },
];

export function getSavingsMilestone(monthlySavings: number): SavingsMilestone | null {
  if (monthlySavings <= 0) return null;

  // Find the next milestone above current savings
  const next = MILESTONES.find(m => m.amount > monthlySavings);
  if (next) {
    const prevAmount = MILESTONES[MILESTONES.indexOf(next) - 1]?.amount || 0;
    return {
      amount: next.amount,
      reward: next.reward,
      emoji: next.emoji,
      achieved: false,
      progress: (monthlySavings - prevAmount) / (next.amount - prevAmount),
    };
  }

  // Already achieved the top milestone
  return {
    amount: 100000,
    reward: '🎉 ₹1 LAKH SAVED! Massive milestone!',
    emoji: '🏆',
    achieved: true,
    progress: 1,
  };
}

export function getNextMilestone(monthlySavings: number): SavingsMilestone | null {
  return getSavingsMilestone(monthlySavings);
}

/**
 * Calculate current monthly savings (income - expenses)
 */
export function getCurrentMonthlySavings(): number {
  const all: Expense[] = getExpenses();
  const now = new Date();
  const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const items = all.filter(e => e.date.startsWith(monthStr));
  const income = items.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0);
  const expense = items.filter((e: Expense) => (e.type || 'expense') === 'expense').reduce((s, e) => s + e.amount, 0);
  return income - expense;
}
