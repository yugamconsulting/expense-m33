// RecurringExpenses - Auto-logged recurring expenses (rent, bills, EMI)
// This is the second-tier feature mentioned in README Phase 2

import { Calendar, Repeat, CheckCircle, Clock, Plus } from 'lucide-react';
import { DEFAULT_CATEGORIES, getCategoryName } from '../types';
import { formatCurrency } from '../utils/currency';
import { Language } from '../utils/translations';

export interface RecurringExpense {
  id: string;
  categoryId: string;
  amount: number;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  dayOfMonth?: number; // For monthly/yearly
  dayOfWeek?: number; // For weekly (0-6)
  enabled: boolean;
  lastLogged?: string; // ISO date
  nextDue?: string; // ISO date
}

interface RecurringExpensesProps {
  recurring: RecurringExpense[];
  onLogNow: (recurring: RecurringExpense) => void;
  language: Language;
  currencyCode: string;
}

export function RecurringExpenses({ recurring, onLogNow, language, currencyCode }: RecurringExpensesProps) {
  // Separate into due soon and upcoming
  const today = new Date();
  const dueSoon = recurring.filter(r => {
    if (!r.nextDue || !r.enabled) return false;
    const dueDate = new Date(r.nextDue);
    const diffDays = Math.floor((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
  });

  const upcoming = recurring.filter(r => {
    if (!r.nextDue || !r.enabled) return false;
    const dueDate = new Date(r.nextDue);
    const diffDays = Math.floor((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays > 3;
  });

  const getCategory = (categoryId: string) => {
    return DEFAULT_CATEGORIES.find(c => c.id === categoryId) || DEFAULT_CATEGORIES[DEFAULT_CATEGORIES.length - 1];
  };

  const getFrequencyLabel = (freq: string) => {
    if (language === 'ta') {
      return freq === 'daily' ? 'தினமும்' : freq === 'weekly' ? 'வாராந்திர' : freq === 'monthly' ? 'மாதாந்திர' : 'வருடாந்திர';
    }
    if (language === 'hi') {
      return freq === 'daily' ? 'दैनिक' : freq === 'weekly' ? 'साप्ताहिक' : freq === 'monthly' ? 'मासिक' : 'वार्षिक';
    }
    return freq === 'daily' ? 'Daily' : freq === 'weekly' ? 'Weekly' : freq === 'monthly' ? 'Monthly' : 'Yearly';
  };

  const getDaysUntilDue = (nextDue?: string) => {
    if (!nextDue) return null;
    const dueDate = new Date(nextDue);
    const diffDays = Math.floor((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {language === 'ta' ? 'தொடர்ச்சியான செலவுகள்' : language === 'hi' ? 'आवर्ती खर्च' : 'Recurring Expenses'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {language === 'ta' ? 'வாடகை, பில்கள், EMIகள் தானாக பதிவு செய்யப்படும்' : language === 'hi' ? 'किराया, बिल, EMI ऑटो-लॉग होंगे' : 'Rent, bills, EMIs auto-logged'}
          </p>
        </div>
        <button className="p-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors">
          <Plus size={20} />
        </button>
      </div>

      {/* Due Soon (Critical) */}
      {dueSoon.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-orange-600 dark:text-orange-400 mb-3 flex items-center gap-2">
            <Clock size={16} />
            {language === 'ta' ? 'விரைவில் செலுத்த வேண்டியவை' : language === 'hi' ? 'जल्द देय' : 'Due Soon'}
          </h3>
          <div className="space-y-3">
            {dueSoon.map((item) => {
              const category = getCategory(item.categoryId);
              const daysUntil = getDaysUntilDue(item.nextDue);
              return (
                <div
                  key={item.id}
                  className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{category.icon}</span>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{item.description}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {getFrequencyLabel(item.frequency)} · {getCategoryName(category, language)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatCurrency(item.amount, currencyCode)}
                      </p>
                      <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                        {daysUntil === 0 ? (language === 'ta' ? 'இன்று' : language === 'hi' ? 'आज' : 'Today') : `${daysUntil}d`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onLogNow(item)}
                    className="w-full py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={14} />
                    {language === 'ta' ? 'இப்போது பதிவு செய்' : language === 'hi' ? 'अभी लॉग करें' : 'Log Now'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2">
            <Calendar size={16} />
            {language === 'ta' ? 'வரவிருக்கும்' : language === 'hi' ? 'आगामी' : 'Upcoming'}
          </h3>
          <div className="space-y-2">
            {upcoming.map((item) => {
              const category = getCategory(item.categoryId);
              const daysUntil = getDaysUntilDue(item.nextDue);
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                      style={{ backgroundColor: category.color + '20' }}
                    >
                      {category.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{item.description}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {getFrequencyLabel(item.frequency)} · in {daysUntil} days
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-semibold text-gray-900 dark:text-white tabular-nums">
                      {formatCurrency(item.amount, currencyCode)}
                    </p>
                    <Repeat size={12} className="text-gray-400 ml-auto" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {dueSoon.length === 0 && upcoming.length === 0 && (
        <div className="text-center py-12 px-4">
          <div className="inline-flex w-16 h-16 rounded-full bg-gradient-to-br from-green-50 to-emerald-100 items-center justify-center mb-3">
            <Repeat size={28} className="text-green-500" />
          </div>
          <p className="text-sm text-gray-500">
            {language === 'ta' ? 'தொடர்ச்சியான செலவுகள் எதுவும் இல்லை' : language === 'hi' ? 'कोई आवर्ती खर्च नहीं' : 'No recurring expenses yet'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {language === 'ta' ? 'வாடகை, EMI, பில்கள் போன்றவற்றை சேர்' : language === 'hi' ? 'किराया, EMI, बिल जोड़ें' : 'Add rent, EMI, bills etc.'}
          </p>
        </div>
      )}
    </div>
  );
}
