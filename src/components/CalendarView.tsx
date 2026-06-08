// Calendar View - Visualize when money flows in/out
// Shows month grid with color-coded days based on net cash flow

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, X, Plus, Calendar as CalIcon } from 'lucide-react';
import { Expense, DEFAULT_CATEGORIES } from '../types';
import { Language } from '../utils/translations';
import { getCalendarMonth, getMonthName, getWeekDayNames } from '../utils/calendar';
import { formatCurrency } from '../utils/currency';

interface CalendarViewProps {
  expenses: Expense[];
  language: Language;
  currencyCode: string;
  onDayClick?: (date: string) => void;
  onAddExpenseForDate?: (date: string) => void;
}

export function CalendarView({ expenses, language, currencyCode, onAddExpenseForDate }: CalendarViewProps) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const days = useMemo(() => getCalendarMonth(year, month, expenses), [year, month, expenses]);
  const weekDays = getWeekDayNames(language);

  // Month totals
  const monthTotal = days.reduce((s, d) => s + d.totalExpense, 0);
  const monthIncome = days.reduce((s, d) => s + d.totalIncome, 0);
  const monthNet = monthIncome - monthTotal;

  // Find max for color scaling
  const maxDayAmount = Math.max(1, ...days.map(d => Math.max(d.totalExpense, d.totalIncome)));

  const goPrev = () => {
    if (month === 0) {
      setYear(year - 1);
      setMonth(11);
    } else {
      setMonth(month - 1);
    }
    setSelectedDate(null);
  };

  const goNext = () => {
    if (month === 11) {
      setYear(year + 1);
      setMonth(0);
    } else {
      setMonth(month + 1);
    }
    setSelectedDate(null);
  };

  const goToday = () => {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
    setSelectedDate(null);
  };

  const selectedDay = selectedDate ? days.find(d => d.date === selectedDate) : null;

  return (
    <div className="space-y-3">
      {/* Month nav */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={goPrev} className="p-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft size={20} />
          </button>
          <div className="text-center">
            <button
              onClick={() => setShowDatePicker(!showDatePicker)}
              className="font-bold text-gray-900 hover:text-green-600 transition-colors"
            >
              {getMonthName(month, language)} {year}
            </button>
            <button onClick={goToday} className="block text-[10px] text-green-600 font-semibold mt-0.5 mx-auto">
              {(language === 'ta' ? 'இன்று' : language === 'hi' ? 'आज' : 'Today')}
            </button>
          </div>
          <button onClick={goNext} className="p-2 hover:bg-gray-100 rounded-full">
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Date picker (month/year jump) */}
        {showDatePicker && (
          <div className="flex items-center gap-2 mb-3 p-2 bg-gray-50 rounded-xl">
            <CalIcon size={14} className="text-gray-500" />
            <select
              value={month}
              onChange={e => { setMonth(parseInt(e.target.value)); setShowDatePicker(false); }}
              className="flex-1 bg-transparent text-sm font-medium outline-none"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i}>{getMonthName(i, language)}</option>
              ))}
            </select>
            <input
              type="number"
              value={year}
              onChange={e => setYear(parseInt(e.target.value) || today.getFullYear())}
              min="2020"
              max="2099"
              className="w-20 bg-transparent text-sm font-medium outline-none text-center"
            />
          </div>
        )}

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekDays.map((d, i) => (
            <div key={i} className="text-center text-[10px] font-semibold text-gray-400 uppercase">
              {d}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, idx) => {
            const isCurrentMonth = day.month === month;
            const intensity = day.totalExpense > 0 ? day.totalExpense / maxDayAmount : 0;
            const isSelected = selectedDate === day.date;
            const isLongPress = !day.isFuture && onAddExpenseForDate;
            return (
              <button
                key={idx}
                onClick={() => setSelectedDate(day.date)}
                onDoubleClick={() => {
                  if (onAddExpenseForDate && !day.isFuture) {
                    onAddExpenseForDate(day.date);
                  }
                }}
                title={isLongPress ? (language === 'ta' ? 'டபுள் கிளிக் செலவு சேர்' : 'Double-click to add expense') : ''}
                className={`relative aspect-square rounded-lg p-1 text-left transition-all ${
                  isSelected ? 'ring-2 ring-green-500' : ''
                } ${!isCurrentMonth ? 'opacity-30' : ''} ${
                  day.isToday ? 'ring-1 ring-green-400' : ''
                } ${day.isFuture ? 'bg-gray-50' : 'hover:bg-gray-50'}`}
              >
                <span className={`text-[10px] font-semibold ${
                  day.isToday ? 'text-green-600' : 'text-gray-700'
                }`}>
                  {day.day}
                </span>
                {/* Color indicator */}
                {!day.isFuture && (day.totalExpense > 0 || day.totalIncome > 0) && (
                  <div className="absolute bottom-1 right-1 flex gap-0.5">
                    {day.totalIncome > 0 && (
                      <div
                        className="w-1.5 h-1.5 rounded-full bg-green-500"
                        style={{ opacity: 0.5 + (day.totalIncome / maxDayAmount) * 0.5 }}
                      />
                    )}
                    {day.totalExpense > 0 && (
                      <div
                        className="w-1.5 h-1.5 rounded-full bg-red-500"
                        style={{ opacity: 0.5 + intensity * 0.5 }}
                      />
                    )}
                  </div>
                )}
                {/* Quick add hint on hover for past/today */}
                {isLongPress && (
                  <div className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100">
                    <Plus size={8} className="text-gray-400" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
        {onAddExpenseForDate && (
          <p className="text-[10px] text-gray-400 text-center mt-2">
            💡 {language === 'ta' ? 'டபுள் கிளிக் = செலவு சேர்' : 'Double-click a past day to add an expense'}
          </p>
        )}

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-3 text-[10px] text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            {language === 'ta' ? 'வருமானம்' : 'Income'}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            {language === 'ta' ? 'செலவு' : 'Expense'}
          </span>
        </div>
      </div>

      {/* Month summary */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white border border-gray-200 rounded-xl p-3">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider">Income</p>
          <p className="text-sm font-bold text-green-700 tabular-nums">{formatCurrency(monthIncome, currencyCode)}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-3">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider">Expense</p>
          <p className="text-sm font-bold text-red-600 tabular-nums">{formatCurrency(monthTotal, currencyCode)}</p>
        </div>
        <div className={`border rounded-xl p-3 ${monthNet >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <p className="text-[10px] text-gray-500 uppercase tracking-wider">Net</p>
          <p className={`text-sm font-bold tabular-nums ${monthNet >= 0 ? 'text-green-700' : 'text-red-600'}`}>
            {monthNet >= 0 ? '+' : ''}{formatCurrency(monthNet, currencyCode)}
          </p>
        </div>
      </div>

      {/* Selected day details */}
      {selectedDay && (
        <div className="bg-white border-2 border-green-200 rounded-2xl p-4 anim-fade-in">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-bold text-gray-900 flex-1 min-w-0">
              {new Date(selectedDay.date).toLocaleDateString(language === 'ta' ? 'ta-IN' : 'en-IN', {
                weekday: 'long', day: 'numeric', month: 'short'
              })}
            </h4>
            <div className="flex items-center gap-1">
              {onAddExpenseForDate && !selectedDay.isFuture && (
                <button
                  onClick={() => onAddExpenseForDate(selectedDay.date)}
                  className="p-1.5 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors"
                  title="Add expense for this day"
                  aria-label="Add expense"
                >
                  <Plus size={14} />
                </button>
              )}
              <button onClick={() => setSelectedDate(null)} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={16} />
              </button>
            </div>
          </div>

          {selectedDay.expenses.length === 0 && selectedDay.income.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500 mb-2">No transactions on this day</p>
              {onAddExpenseForDate && !selectedDay.isFuture && (
                <button
                  onClick={() => onAddExpenseForDate(selectedDay.date)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-semibold"
                >
                  <Plus size={12} /> Add first expense
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {/* Income */}
              {selectedDay.income.map((exp: Expense) => {
                const cat = DEFAULT_CATEGORIES.find(c => c.id === exp.category);
                return (
                  <div key={exp.id} className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg">{cat?.icon}</span>
                      <p className="text-sm font-medium text-gray-900 truncate">{exp.description}</p>
                    </div>
                    <p className="font-bold text-green-700 tabular-nums">+{formatCurrency(exp.amount, currencyCode)}</p>
                  </div>
                );
              })}
              {/* Expenses */}
              {selectedDay.expenses.map((exp: Expense) => {
                const cat = DEFAULT_CATEGORIES.find(c => c.id === exp.category);
                return (
                  <div key={exp.id} className="flex items-center justify-between p-2 bg-red-50 rounded-lg">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg">{cat?.icon}</span>
                      <p className="text-sm font-medium text-gray-900 truncate">{exp.description}</p>
                    </div>
                    <p className="font-bold text-red-600 tabular-nums">-{formatCurrency(exp.amount, currencyCode)}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
