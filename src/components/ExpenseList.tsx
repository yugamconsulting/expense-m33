// Expense List with date grouping and quick delete
import { Trash2, TrendingUp, Camera } from 'lucide-react';
import { Expense, DEFAULT_CATEGORIES, Category, getCategoryName } from '../types';
import { deleteExpense } from '../utils/storage';
import { t, Language } from '../utils/translations';

interface ExpenseListProps {
  expenses: Expense[];
  language: Language;
  onRefresh: () => void;
  onAttachReceipt?: (expenseId: string) => void;
}

const paymentIcons: Record<string, string> = {
  cash: '💵',
  upi: '📱',
  card: '💳',
  other: '📦',
};

export function ExpenseList({ expenses, language, onRefresh, onAttachReceipt }: ExpenseListProps) {
  const handleDelete = (id: string) => {
    if (confirm(t('delete', language) + '?')) {
      deleteExpense(id);
      onRefresh();
    }
  };

  const getCategoryInfo = (categoryId: string): Category => {
    return DEFAULT_CATEGORIES.find(c => c.id === categoryId) || DEFAULT_CATEGORIES[DEFAULT_CATEGORIES.length - 1];
  };

  const groupExpensesByDate = (expenses: Expense[]) => {
    const groups: Record<string, Expense[]> = {};
    expenses.forEach(expense => {
      const dateKey = expense.date;
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(expense);
    });
    return groups;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateStr === today.toISOString().split('T')[0]) return t('today', language);
    if (dateStr === yesterday.toISOString().split('T')[0]) return t('yesterday', language);
    return date.toLocaleDateString(language === 'ta' ? 'ta-IN' : 'en-IN', {
      weekday: 'short', day: 'numeric', month: 'short',
    });
  };

  const groupedExpenses = groupExpensesByDate(expenses);
  const dates = Object.keys(groupedExpenses).sort((a, b) => b.localeCompare(a));

  if (expenses.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <div className="inline-flex w-20 h-20 rounded-full bg-gradient-to-br from-green-50 to-emerald-100 items-center justify-center mb-4">
          <TrendingUp size={36} className="text-green-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-700 mb-1">{t('noExpenses', language)}</h3>
        <p className="text-sm text-gray-500">{t('addFirstExpense', language)}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {dates.map(date => {
        const dayExpenses = groupedExpenses[date];
        const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
        const isToday = date === new Date().toISOString().split('T')[0];

        return (
          <div key={date}>
            <div className="flex justify-between items-center mb-2 sticky top-0 bg-gradient-to-b from-gray-50 via-gray-50 to-transparent py-2 z-10">
              <h3 className="font-semibold text-gray-700 text-sm flex items-center gap-2">
                {formatDate(date)}
                {isToday && (
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500" />
                )}
              </h3>
              <span className="text-sm font-semibold text-green-600">
                ₹{dayTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="space-y-2">
              {dayExpenses.map(expense => {
                const cat = getCategoryInfo(expense.category);
                return (
                  <div
                    key={expense.id}
                    className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl hover:border-gray-200 hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                        style={{ backgroundColor: cat.color + '20' }}
                      >
                        {cat.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 truncate">
                          {expense.description}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <span>{getCategoryName(cat, language)}</span>
                          <span>·</span>
                          <span>{paymentIcons[expense.paymentMethod]}</span>
                          <span className="capitalize">{t(expense.paymentMethod, language)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-gray-900 tabular-nums">
                        ₹{expense.amount.toLocaleString('en-IN')}
                      </span>
                      {onAttachReceipt && (
                        <button
                          onClick={() => onAttachReceipt(expense.id)}
                          className="p-1.5 text-gray-300 hover:text-blue-500 transition-colors sm:opacity-0 sm:group-hover:opacity-100"
                          aria-label="Attach receipt"
                          title="Attach receipt"
                        >
                          <Camera size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="p-1.5 text-gray-300 hover:text-red-500 transition-colors sm:opacity-0 sm:group-hover:opacity-100"
                        aria-label={t('delete', language)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
