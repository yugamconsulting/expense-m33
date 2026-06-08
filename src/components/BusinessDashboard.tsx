// Business Dashboard - shown when appMode = 'business'
// Shows: Profit, top customers, petty cash, business-specific stats

import { useState, useEffect, useMemo } from 'react';
import { TrendingUp, TrendingDown, Users, Wallet, ArrowDownCircle, ArrowUpCircle, Plus, Phone } from 'lucide-react';
import { DailySummary, MonthlySummary, BusinessType, Customer, getCategoryName, DEFAULT_CATEGORIES } from '../types';
import { formatCurrency } from '../utils/currency';
import { Language } from '../utils/translations';
import { getCustomers, getAllCustomerBalances, getPettyCashBalance, getProfitByCategory } from '../utils/storage';

interface BusinessDashboardProps {
  dailySummary: DailySummary;
  monthlySummary: MonthlySummary;
  language: Language;
  currencyCode?: string;
  businessType?: BusinessType;
  businessName?: string;
  openingCash?: number;
  onAddCustomer: () => void;
  onAddPettyCash: () => void;
}

export function BusinessDashboard({
  dailySummary,
  monthlySummary,
  language,
  currencyCode = 'INR',
  businessType,
  businessName,
  openingCash = 0,
  onAddCustomer,
  onAddPettyCash,
}: BusinessDashboardProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [pettyBalance, setPettyBalance] = useState(0);
  const [profitByCat, setProfitByCat] = useState<Record<string, { income: number; expense: number; profit: number }>>({});

  useEffect(() => {
    refreshBusinessData();
  }, [monthlySummary]);

  const refreshBusinessData = () => {
    setCustomers(getCustomers());
    setBalances(getAllCustomerBalances());
    setPettyBalance(getPettyCashBalance());
    const now = new Date();
    setProfitByCat(getProfitByCategory(now.getFullYear(), now.getMonth()));
  };

  const isTa = language === 'ta';
  const isHi = language === 'hi';

  // Total udhar outstanding (positive balances = customers owe us)
  const totalUdhar = useMemo(() => {
    return Object.values(balances).reduce((sum, b) => sum + Math.max(0, b), 0);
  }, [balances]);

  // Top customers with highest balance
  const topDebtors = useMemo(() => {
    return customers
      .map(c => ({ ...c, balance: balances[c.id] || 0 }))
      .filter(c => c.balance > 0)
      .sort((a, b) => b.balance - a.balance)
      .slice(0, 5);
  }, [customers, balances]);

  // Projected cash flow
  const projectedBalance = useMemo(() => {
    const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
    const daysPassed = new Date().getDate();
    const daysRemaining = daysInMonth - daysPassed;
    const avgDailyIncome = monthlySummary.income / Math.max(1, daysPassed);
    const avgDailyExpense = monthlySummary.total / Math.max(1, daysPassed);
    return (avgDailyIncome - avgDailyExpense) * daysRemaining;
  }, [monthlySummary]);

  return (
    <div className="space-y-5">
      {/* Business Hero Card */}
      <div className="bg-ruva-navy-gradient rounded-3xl p-5 text-white shadow-lg shadow-black/30">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm text-white/80 font-medium">
            {isTa ? 'இந்த மாத லாபம்' : isHi ? 'इस महीने का मुनाफा' : 'This Month\'s Profit'}
          </p>
          <div className="text-2xl">📈</div>
        </div>
        <p className="text-4xl font-bold tabular-nums">
          ₹{Math.max(0, monthlySummary.income - monthlySummary.total).toLocaleString('en-IN')}
        </p>
        <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
          <div className="flex items-center gap-2">
            <ArrowUpCircle size={16} className="text-green-300" />
            <span className="text-white/90">Income: ₹{monthlySummary.income.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-2">
            <ArrowDownCircle size={16} className="text-red-300" />
            <span className="text-white/90">Expense: ₹{monthlySummary.total.toLocaleString('en-IN')}</span>
          </div>
        </div>
        {businessName && (
          <p className="text-xs text-white/70 mt-3 pt-3 border-t border-white/20">
            {businessName}
            {businessType && ` · ${businessType.replace('-', ' ')}`}
          </p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={onAddCustomer}
          className="p-4 bg-white border border-gray-200 rounded-2xl hover:border-violet-300 hover:shadow-sm transition-all text-left"
        >
          <div className="w-9 h-9 rounded-lg bg-[#0F172A] flex items-center justify-center mb-2">
            <Users size={18} className="text-white" />
          </div>
          <p className="text-sm font-semibold text-gray-900">
            {isTa ? 'வாடிக்கையாளர்' : isHi ? 'ग्राहक' : 'Customer'}
          </p>
          <p className="text-[10px] text-gray-500">
            {isTa ? 'கடன் / செலுத்தல்' : isHi ? 'उधार / भुगतान' : 'Credit / Payment'}
          </p>
        </button>
        <button
          onClick={onAddPettyCash}
          className="p-4 bg-white border border-gray-200 rounded-2xl hover:border-violet-300 hover:shadow-sm transition-all text-left"
        >
          <div className="w-9 h-9 rounded-lg bg-[#0F172A] flex items-center justify-center mb-2">
            <Wallet size={18} className="text-white" />
          </div>
          <p className="text-sm font-semibold text-gray-900">
            {isTa ? 'பண கையிருப்பு' : isHi ? 'नकद शेष' : 'Petty Cash'}
          </p>
          <p className="text-[10px] text-gray-500">
            ₹{(openingCash + pettyBalance).toLocaleString('en-IN')}
          </p>
        </button>
      </div>

      {/* Outstanding Udhar (Money customers owe) */}
      {totalUdhar > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <span className="text-base">💰</span>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900 text-sm">
                {isTa ? 'வசூலிக்க வேண்டிய உடார்' : isHi ? 'बकाया उधार' : 'Outstanding Udhar'}
              </h3>
              <p className="text-[10px] text-amber-700">
                {topDebtors.length} {isTa ? 'வாடிக்கையாளர்களிடமிருந்து' : isHi ? 'ग्राहकों से' : 'customers owe you'}
              </p>
            </div>
            <p className="text-xl font-bold text-amber-900 tabular-nums">
              ₹{totalUdhar.toLocaleString('en-IN')}
            </p>
          </div>
          {topDebtors.length > 0 && (
            <div className="space-y-2">
              {topDebtors.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between p-2.5 bg-white rounded-lg"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#0F172A] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {customer.name[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{customer.name}</p>
                      {customer.phone && (
                        <p className="text-[10px] text-gray-500">{customer.phone}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-bold text-amber-900 text-sm tabular-nums">
                      ₹{customer.balance.toLocaleString('en-IN')}
                    </span>
                    {customer.phone && (
                      <a
                        href={`tel:${customer.phone}`}
                        className="p-1.5 text-[#0F172A] hover:bg-gray-100 rounded-lg"
                        title="Call"
                      >
                        <Phone size={12} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Today stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white border border-gray-200 rounded-2xl p-3">
          <div className="w-7 h-7 rounded-lg bg-[#0F172A] flex items-center justify-center mb-1.5">
            <TrendingUp size={14} className="text-green-600" />
          </div>
          <p className="text-[10px] text-gray-500">
            {isTa ? 'இன்று வருமானம்' : 'Today Income'}
          </p>
          <p className="text-sm font-bold text-green-700 tabular-nums">
            {formatCurrency(dailySummary.income || 0, currencyCode)}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-3">
          <div className="w-7 h-7 rounded-lg bg-[#0F172A] flex items-center justify-center mb-1.5">
            <TrendingDown size={14} className="text-red-600" />
          </div>
          <p className="text-[10px] text-gray-500">
            {isTa ? 'இன்று செலவு' : 'Today Expense'}
          </p>
          <p className="text-sm font-bold text-gray-900 tabular-nums">
            {formatCurrency(dailySummary.total, currencyCode)}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-3">
          <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center mb-1.5">
            <Wallet size={14} className="text-blue-600" />
          </div>
          <p className="text-[10px] text-gray-500">
            {isTa ? 'பணம்' : 'Petty Cash'}
          </p>
          <p className="text-sm font-bold text-gray-900 tabular-nums">
            ₹{(openingCash + pettyBalance).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Profit by Category - Top 5 */}
      {Object.keys(profitByCat).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-[#0F172A] flex items-center justify-center">
              <TrendingUp size={14} className="text-emerald-600" />
            </div>
            <h3 className="font-semibold text-gray-700 text-sm">
              {isTa ? 'லாபம் (வகை வாரியாக)' : 'Profit by Category'}
            </h3>
          </div>
          <div className="space-y-2">
            {Object.entries(profitByCat)
              .filter(([_, v]) => v.income > 0 || v.expense > 0)
              .sort((a, b) => b[1].profit - a[1].profit)
              .slice(0, 5)
              .map(([catId, data]) => {
                const cat = DEFAULT_CATEGORIES.find(c => c.id === catId);
                if (!cat) return null;
                const isProfit = data.profit > 0;
                return (
                  <div key={catId}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                          style={{ backgroundColor: cat.color + '20' }}
                        >
                          {cat.icon}
                        </span>
                        <span className="text-sm font-medium text-gray-700 truncate">
                          {getCategoryName(cat, language)}
                        </span>
                      </div>
                      <span className={`text-sm font-semibold tabular-nums ${isProfit ? 'text-green-700' : 'text-red-600'}`}>
                        {isProfit ? '+' : ''}₹{data.profit.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-500 flex justify-between">
                      <span>In: ₹{data.income.toLocaleString('en-IN')}</span>
                      <span>Out: ₹{data.expense.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Projection */}
      {projectedBalance > 0 && (
        <div className="bg-[#0F172A] rounded-2xl p-4 text-white">
          <p className="text-[10px] text-blue-600 uppercase tracking-wider font-semibold">
            {isTa ? 'மாத இறுதி கணிப்பு' : 'Month-end projection'}
          </p>
          <p className="text-2xl font-bold text-blue-900 tabular-nums mt-1">
            +₹{projectedBalance.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-blue-700 mt-0.5">
            {isTa ? 'இந்த வேகத்தில் சேமிக்கப்படும்' : 'Expected net at this pace'}
          </p>
        </div>
      )}

      {/* Empty state for new business users */}
      {customers.length === 0 && monthlySummary.total === 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <div className="inline-flex w-16 h-16 rounded-full bg-[#0F172A] items-center justify-center mb-3">
            <Plus size={28} className="text-violet-600" />
          </div>
          <p className="text-sm text-gray-700 font-medium">
            {isTa ? 'உங்கள் முதல் பரிவர்த்தனையைச் சேருங்கள்' : 'Add your first transaction'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {isTa ? 'வருமானம் / செலவு / வாடிக்கையாளர் கடன்' : 'Income, expense, or customer credit'}
          </p>
        </div>
      )}
    </div>
  );
}
