// Sub-budgets per category + Receipts + Customer Reminders
import { useState, useEffect, useMemo, useRef } from 'react';
import { X, Camera, MessageCircle, Bell, Edit2, Mail } from 'lucide-react';
import { DEFAULT_CATEGORIES, getCategoryName, Expense, Customer } from '../types';
import { Language as Lang } from '../utils/translations';
import {
  getCategoryBudgets, setCategoryBudget,
  addReceipt, getReceiptsForExpense,
  getCustomers, getCustomerBalance
} from '../utils/storage';
import { formatCurrency } from '../utils/currency';

// =====================================================================
// SUB-BUDGETS (per-category budgets)
// =====================================================================
export function SubBudgets({ language, currencyCode, expenses }: {
  language: Lang; currencyCode: string; expenses: Expense[];
}) {
  const [budgets, setBudgets] = useState(getCategoryBudgets());
  const [editing, setEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => { setBudgets(getCategoryBudgets()); }, []);

  // Compute spend per category this month
  const monthSpend = useMemo(() => {
    const now = new Date();
    const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const map: Record<string, number> = {};
    expenses.filter(e => (e.type || 'expense') === 'expense' && e.date.startsWith(monthStr))
      .forEach(e => { map[e.category] = (map[e.category] || 0) + e.amount; });
    return map;
  }, [expenses]);

  return (
    <div className="space-y-3">
      {budgets.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-center">
          <p className="text-sm text-gray-500">No category budgets set</p>
          <p className="text-xs text-gray-400 mt-1">Set monthly limits for each category</p>
        </div>
      ) : (
        budgets.map(b => {
          const cat = DEFAULT_CATEGORIES.find(c => c.id === b.categoryId);
          if (!cat) return null;
          const spent = monthSpend[b.categoryId] || 0;
          const pct = b.amount > 0 ? (spent / b.amount) * 100 : 0;
          const overBudget = pct > 100;
          const isEditing = editing === b.categoryId;
          return (
            <div key={b.categoryId} className="bg-white border border-gray-200 rounded-2xl p-3">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-base" style={{ backgroundColor: cat.color + '20' }}>{cat.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm">{getCategoryName(cat, language)}</p>
                  {isEditing ? (
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-sm">₹</span>
                      <input
                        type="number"
                        value={editValue}
                        onChange={e => setEditValue(e.target.value)}
                        className="w-24 px-2 py-1 border rounded text-sm"
                        autoFocus
                      />
                      <button
                        onClick={() => {
                          setCategoryBudget(b.categoryId, parseFloat(editValue) || 0);
                          setBudgets(getCategoryBudgets());
                          setEditing(null);
                        }}
                        className="p-1 bg-green-500 text-white rounded"
                      >✓</button>
                      <button onClick={() => setEditing(null)} className="p-1 bg-gray-200 rounded"><X size={12} /></button>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500">
                      {formatCurrency(spent, currencyCode)} of {formatCurrency(b.amount, currencyCode)}
                    </p>
                  )}
                </div>
                {!isEditing && (
                  <button onClick={() => { setEditing(b.categoryId); setEditValue(b.amount.toString()); }} className="p-1.5 text-gray-400 hover:text-gray-600">
                    <Edit2 size={14} />
                  </button>
                )}
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${overBudget ? 'bg-red-500' : pct > 80 ? 'bg-amber-500' : 'bg-green-500'}`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
              {pct > 80 && (
                <p className={`text-[10px] mt-1 ${overBudget ? 'text-red-600' : 'text-amber-600'}`}>
                  {overBudget ? `${(pct - 100).toFixed(0)}% over budget` : `${(100 - pct).toFixed(0)}% remaining`}
                </p>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

// =====================================================================
// RECEIPT PHOTO CAPTURE
// =====================================================================
export function ReceiptCapture({ expenseId, onClose }: {
  expenseId: string; onClose: () => void;
}) {
  const [receipts, setReceipts] = useState(getReceiptsForExpense(expenseId));
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      const dataUrl = e.target?.result as string;
      addReceipt({
        id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
        expenseId,
        dataUrl,
        filename: file.name,
        timestamp: Date.now(),
      });
      setReceipts(getReceiptsForExpense(expenseId));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Receipts</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
          className="hidden"
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-6 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center gap-2 hover:border-green-500 hover:bg-green-50 transition-colors"
        >
          <Camera size={32} className="text-gray-400" />
          <p className="text-sm font-semibold text-gray-700">Capture Receipt</p>
          <p className="text-[10px] text-gray-500">Camera or photo library</p>
        </button>

        {receipts.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Saved receipts</p>
            {receipts.map(r => (
              <div key={r.id} className="bg-gray-50 rounded-xl p-2">
                <img src={r.dataUrl} alt="Receipt" className="w-full rounded-lg" />
                {r.filename && <p className="text-xs text-gray-500 mt-1">{r.filename}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// =====================================================================
// CUSTOMER PAYMENT REMINDERS
// Supports WhatsApp, Email, and SMS
// =====================================================================
export function CustomerReminders(_: { language: Lang }) {
  const [customers] = useState(getCustomers());
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCompose, setShowCompose] = useState(false);

  const debtors = useMemo(() =>
    customers
      .map(c => ({ ...c, balance: getCustomerBalance(c.id) }))
      .filter(c => c.balance > 0)
      .sort((a, b) => b.balance - a.balance)
  , [customers]);

  if (debtors.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center">
        <div className="inline-flex w-12 h-12 rounded-full bg-green-50 items-center justify-center mb-2">
          <Bell size={20} className="text-green-600" />
        </div>
        <p className="text-sm text-gray-700 font-medium">All settled! 🎉</p>
        <p className="text-xs text-gray-500 mt-1">No outstanding customer balances</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {debtors.map(c => (
        <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-sm flex-shrink-0">
              {c.name[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-medium text-gray-900 text-sm truncate">{c.name}</p>
              <p className="text-xs text-amber-700 tabular-nums">Owes ₹{c.balance.toLocaleString('en-IN')}</p>
              <div className="flex gap-1 mt-0.5">
                {c.phone && <span className="text-[9px] text-gray-400">📱 {c.phone}</span>}
                {c.email && <span className="text-[9px] text-gray-400">✉ {c.email}</span>}
              </div>
            </div>
          </div>
          <button
            onClick={() => { setSelectedCustomer(c); setShowCompose(true); }}
            className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
          >
            <MessageCircle size={12} /> Remind
          </button>
        </div>
      ))}

      {showCompose && selectedCustomer && (
        <ReminderModal
          customer={selectedCustomer}
          balance={getCustomerBalance(selectedCustomer.id)}
          onClose={() => setShowCompose(false)}
        />
      )}
    </div>
  );
}

function ReminderModal({ customer, balance, onClose }: {
  customer: Customer; balance: number; onClose: () => void;
}) {
  const [message, setMessage] = useState(
    `Hi ${customer.name}, this is a friendly reminder that you have an outstanding balance of ₹${balance.toLocaleString('en-IN')}. Please clear it at your earliest convenience. Thank you!`
  );
  // Default channel: prefer WhatsApp > Email > SMS
  const [sendMethod, setSendMethod] = useState<'whatsapp' | 'email' | 'sms'>(
    customer.phone ? 'whatsapp' : (customer.email ? 'email' : 'sms')
  );

  const sendWhatsApp = () => {
    if (!customer.phone) {
      alert('No phone number for this customer. Add it in customer details.');
      return;
    }
    let phone = customer.phone.replace(/\D/g, '');
    if (phone.length === 10) phone = '91' + phone;
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const sendEmail = () => {
    if (!customer.email) {
      alert('No email for this customer. Add it in customer details.');
      return;
    }
    const subject = `Payment Reminder - ₹${balance.toLocaleString('en-IN')}`;
    const url = `mailto:${customer.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const sendSMS = () => {
    if (!customer.phone) {
      alert('No phone number for this customer. Add it in customer details.');
      return;
    }
    let phone = customer.phone.replace(/\D/g, '');
    if (phone.length === 10) phone = '91' + phone;
    const url = `sms:+${phone}?body=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(message);
      alert('Message copied! You can paste it anywhere.');
    } catch {
      alert('Could not copy. Please select the text manually.');
    }
  };

  const handleSend = () => {
    if (sendMethod === 'whatsapp') sendWhatsApp();
    else if (sendMethod === 'email') sendEmail();
    else if (sendMethod === 'sms') sendSMS();
  };

  // Channel availability
  const hasPhone = !!customer.phone;
  const hasEmail = !!customer.email;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Send Reminder</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="space-y-3">
          {/* Channel picker */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1.5">Send via</p>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => setSendMethod('whatsapp')}
                disabled={!hasPhone}
                className={`py-2.5 rounded-xl text-xs font-semibold flex flex-col items-center gap-0.5 ${
                  sendMethod === 'whatsapp' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700'
                } disabled:opacity-40`}
              >
                <span className="text-base">💬</span>
                WhatsApp
                {!hasPhone && <span className="text-[8px] opacity-70">no #</span>}
              </button>
              <button
                onClick={() => setSendMethod('email')}
                disabled={!hasEmail}
                className={`py-2.5 rounded-xl text-xs font-semibold flex flex-col items-center gap-0.5 ${
                  sendMethod === 'email' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'
                } disabled:opacity-40`}
              >
                <Mail size={14} />
                Email
                {!hasEmail && <span className="text-[8px] opacity-70">no @</span>}
              </button>
              <button
                onClick={() => setSendMethod('sms')}
                disabled={!hasPhone}
                className={`py-2.5 rounded-xl text-xs font-semibold flex flex-col items-center gap-0.5 ${
                  sendMethod === 'sms' ? 'bg-violet-500 text-white' : 'bg-gray-100 text-gray-700'
                } disabled:opacity-40`}
              >
                <span className="text-base">📱</span>
                SMS
                {!hasPhone && <span className="text-[8px] opacity-70">no #</span>}
              </button>
            </div>
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="font-medium text-amber-900">{customer.name}</p>
            <p className="text-[10px] text-amber-700">
              Balance: ₹{balance.toLocaleString('en-IN')}
              {hasPhone && ` · ${customer.phone}`}
              {hasEmail && ` · ${customer.email}`}
            </p>
          </div>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={5}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none resize-none text-sm"
          />
          <div className="flex gap-2">
            <button
              onClick={copyToClipboard}
              className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium text-sm"
            >
              Copy text
            </button>
            <button
              onClick={handleSend}
              disabled={!hasPhone && !hasEmail}
              className="flex-[2] py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <MessageCircle size={16} />
              Send via {sendMethod === 'whatsapp' ? 'WhatsApp' : sendMethod === 'email' ? 'Email' : 'SMS'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
