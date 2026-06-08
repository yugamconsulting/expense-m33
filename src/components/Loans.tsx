// Loans / EMI Tracker
// Track loans, mark EMIs as paid, see monthly commitment

import { useState, useEffect, useMemo } from 'react';
import { Plus, X, Trash2, CreditCard, Check, Percent } from 'lucide-react';
import { Loan, DEFAULT_CATEGORIES } from '../types';
import { Language } from '../utils/translations';
import { getLoans, addLoan, deleteLoan, markLoanEMIPaid, getTotalMonthlyEMI, getCurrentMonthKey, addExpense } from '../utils/storage';
import { formatCurrency } from '../utils/currency';

interface LoansProps {
  language: Language;
  currencyCode: string;
  monthlyIncome?: number;
  onEMIAdded?: () => void;
}

export function Loans({ language, currencyCode, monthlyIncome, onEMIAdded }: LoansProps) {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    setLoans(getLoans());
  }, []);

  const refresh = () => {
    setLoans(getLoans());
  };

  const isTa = language === 'ta';
  const currentMonth = getCurrentMonthKey();
  const totalEMI = useMemo(() => getTotalMonthlyEMI(), [loans]);
  const emiToIncomeRatio = monthlyIncome && monthlyIncome > 0 ? (totalEMI / monthlyIncome) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Summary card */}
      <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-600 rounded-3xl p-5 text-white shadow-lg">
        <div className="flex items-center gap-2 mb-1">
          <CreditCard size={18} />
          <p className="text-sm text-white/80 font-medium">
            {isTa ? 'மாதாந்திர EMI' : 'Monthly EMI Commitment'}
          </p>
        </div>
        <p className="text-4xl font-bold tabular-nums">
          {formatCurrency(totalEMI, currencyCode)}
        </p>
        {monthlyIncome && monthlyIncome > 0 && (
          <p className="text-xs text-white/80 mt-2">
            {isTa
              ? `உங்கள் வருமானத்தின் ${emiToIncomeRatio.toFixed(0)}%`
              : `${emiToIncomeRatio.toFixed(0)}% of your income`}
            {emiToIncomeRatio > 40 && (
              <span className="ml-1.5 px-1.5 py-0.5 bg-amber-400 text-amber-900 rounded-full text-[10px] font-bold">
                {isTa ? 'அதிகம்' : 'HIGH'}
              </span>
            )}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
          <div>
            <p className="text-[10px] text-white/70">
              {isTa ? 'செயலில் உள்ள கடன்கள்' : 'Active loans'}
            </p>
            <p className="text-lg font-bold tabular-nums">{loans.filter(l => l.autoDeduct).length}</p>
          </div>
          <div>
            <p className="text-[10px] text-white/70">
              {isTa ? 'மொத்த கடன்' : 'Total principal'}
            </p>
            <p className="text-lg font-bold tabular-nums">
              {formatCurrency(loans.reduce((s, l) => s + l.totalAmount, 0), currencyCode)}
            </p>
          </div>
        </div>
      </div>

      {/* Add loan button */}
      <button
        onClick={() => setShowAdd(true)}
        className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-md"
      >
        <Plus size={18} />
        {isTa ? 'கடன் / EMI சேர்' : 'Add Loan / EMI'}
      </button>

      {/* Loan list */}
      {loans.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <div className="inline-flex w-16 h-16 rounded-full bg-gradient-to-br from-indigo-50 to-purple-100 items-center justify-center mb-3">
            <CreditCard size={28} className="text-indigo-500" />
          </div>
          <p className="text-sm text-gray-700 font-medium">
            {isTa ? 'கடன்கள் இல்லை' : 'No loans tracked'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {isTa ? 'EMI கால அட்டவணையை கண்காணிக்கவும்' : 'Track your EMIs to never miss a payment'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {loans.map(loan => {
            const paidThisMonth = (loan.paidEMIs || []).includes(currentMonth);
            const cat = DEFAULT_CATEGORIES.find(c => c.id === loan.categoryId);
            const monthsElapsed = loan.endDate
              ? Math.max(0, Math.floor((new Date(loan.endDate).getTime() - new Date(loan.startDate).getTime()) / (1000 * 60 * 60 * 24 * 30)))
              : 0;
            const monthsPaid = (loan.paidEMIs || []).length;
            const progressPct = monthsElapsed > 0 ? (monthsPaid / monthsElapsed) * 100 : 0;

            return (
              <div key={loan.id} className="bg-white border border-gray-200 rounded-2xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-base flex-shrink-0"
                        style={{ backgroundColor: (cat?.color || '#6366F1') + '20' }}
                      >
                        {cat?.icon || '💳'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{loan.name}</p>
                        {loan.lender && (
                          <p className="text-xs text-gray-500">{loan.lender}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm(`Delete ${loan.name}?`)) {
                        deleteLoan(loan.id);
                        refresh();
                      }
                    }}
                    className="p-1.5 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3 text-sm">
                  <div>
                    <p className="text-[10px] text-gray-500">EMI</p>
                    <p className="font-bold text-gray-900 tabular-nums">{formatCurrency(loan.emiAmount, currencyCode)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500">{isTa ? 'மொத்தம்' : 'Total'}</p>
                    <p className="font-bold text-gray-900 tabular-nums">{formatCurrency(loan.totalAmount, currencyCode)}</p>
                  </div>
                  {loan.interestRate ? (
                    <div>
                      <p className="text-[10px] text-gray-500">{isTa ? 'வட்டி' : 'Rate'}</p>
                      <p className="font-bold text-gray-900 tabular-nums">{loan.interestRate}%</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-[10px] text-gray-500">{isTa ? 'தொடக்கம்' : 'Started'}</p>
                      <p className="font-bold text-gray-900 text-xs">{new Date(loan.startDate).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>

                {/* Progress bar */}
                {monthsElapsed > 0 && (
                  <div className="mb-3">
                    <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                      <span>{monthsPaid} / {monthsElapsed} {isTa ? 'EMI கட்டியது' : 'paid'}</span>
                      <span>{progressPct.toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                        style={{ width: `${Math.min(100, progressPct)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Mark as paid button */}
                {loan.autoDeduct && !paidThisMonth && (
                  <button
                    onClick={() => {
                      markLoanEMIPaid(loan.id, currentMonth);
                      // Also log as expense
                      const expense = {
                        id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
                        amount: loan.emiAmount,
                        description: `${loan.name} EMI`,
                        category: loan.categoryId,
                        date: new Date().toISOString().split('T')[0],
                        timestamp: Date.now(),
                        paymentMethod: 'upi' as const,
                        type: 'expense' as const,
                      };
                      addExpense(expense);
                      if (onEMIAdded) onEMIAdded();
                      refresh();
                    }}
                    className="w-full py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Check size={14} />
                    {isTa ? 'இந்த மாதம் EMI கட்டியது' : 'Mark this month EMI paid'}
                  </button>
                )}
                {paidThisMonth && (
                  <div className="w-full py-2 bg-green-50 text-green-700 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5">
                    <Check size={14} />
                    {isTa ? 'இந்த மாதம் கட்டியது ✓' : 'This month paid ✓'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <AddLoanModal
          onSave={(loan) => {
            addLoan(loan);
            refresh();
            setShowAdd(false);
          }}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}

function AddLoanModal({ onSave, onClose }: { onSave: (l: Loan) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [lender, setLender] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [emiAmount, setEmiAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [categoryId, setCategoryId] = useState('emi');
  const [autoDeduct, setAutoDeduct] = useState(true);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Add Loan / EMI</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Name *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Home Loan, Bike EMI"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none" autoFocus />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Lender (optional)</label>
            <input type="text" value={lender} onChange={e => setLender(e.target.value)} placeholder="HDFC, SBI, Bajaj..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Total amount *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
                <input type="number" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} placeholder="0"
                  className="w-full pl-7 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">EMI / month *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
                <input type="number" value={emiAmount} onChange={e => setEmiAmount(e.target.value)} placeholder="0"
                  className="w-full pl-7 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Interest rate % (annual, optional)</label>
            <div className="relative">
              <Percent size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="number" step="0.1" value={interestRate} onChange={e => setInterestRate(e.target.value)} placeholder="8.5"
                className="w-full pl-8 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Start date</label>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                className="w-full px-3 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">End date (optional)</label>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
                className="w-full px-3 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
            <select value={categoryId} onChange={e => setCategoryId(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none">
              {DEFAULT_CATEGORIES.map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
            <input type="checkbox" checked={autoDeduct} onChange={e => setAutoDeduct(e.target.checked)} className="w-4 h-4" />
            <div>
              <p className="text-sm font-medium text-gray-900">Auto-track as expense</p>
              <p className="text-xs text-gray-500">Mark EMI as paid = logs as expense</p>
            </div>
          </label>
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium">Cancel</button>
            <button
              onClick={() => {
                if (!name.trim() || !emiAmount || !totalAmount) return;
                onSave({
                  id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
                  type: 'emi',
                  name: name.trim(),
                  lender: lender.trim() || undefined,
                  totalAmount: parseFloat(totalAmount),
                  emiAmount: parseFloat(emiAmount),
                  interestRate: interestRate ? parseFloat(interestRate) : undefined,
                  startDate,
                  endDate: endDate || undefined,
                  categoryId,
                  autoDeduct,
                  paidEMIs: [],
                });
              }}
              disabled={!name.trim() || !emiAmount || !totalAmount}
              className="flex-1 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-medium disabled:opacity-50"
            >Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
