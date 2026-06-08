// Customer Ledger - Khatabook-style customer management
// For business mode: track customers, their credit (udhar) and payments (jama)

import { useState, useEffect, useMemo } from 'react';
import { Plus, Phone, Trash2, X, ArrowUpCircle, ArrowDownCircle, Users } from 'lucide-react';
import { Customer, CreditTransaction } from '../types';
import { Language } from '../utils/translations';
import {
  getCustomers, addCustomer, deleteCustomer, getCreditTransactions,
  addCreditTransaction, getCustomerBalance
} from '../utils/storage';

interface CustomerLedgerProps {
  language: Language;
  currencyCode?: string;
}

export function CustomerLedger({ language }: CustomerLedgerProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showAddTx, setShowAddTx] = useState(false);

  useEffect(() => {
    refresh();
  }, []);

  const refresh = () => {
    setCustomers(getCustomers());
    setTransactions(getCreditTransactions());
  };

  const isTa = language === 'ta';
  const isHi = language === 'hi';

  // Calculate balance per customer
  const customerBalances = useMemo(() => {
    const balances: Record<string, number> = {};
    customers.forEach(c => { balances[c.id] = getCustomerBalance(c.id); });
    return balances;
  }, [customers, transactions]);

  const totalReceivable = useMemo(() =>
    Object.values(customerBalances).reduce((s, b) => s + Math.max(0, b), 0),
    [customerBalances]
  );

  const totalPayable = useMemo(() =>
    Object.values(customerBalances).reduce((s, b) => s + Math.min(0, b), 0),
    [customerBalances]
  );

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <ArrowUpCircle size={14} className="text-green-600" />
            <p className="text-[10px] text-green-700 font-semibold uppercase tracking-wider">
              {isTa ? 'வசூலிக்க' : 'To Collect'}
            </p>
          </div>
          <p className="text-xl font-bold text-green-700 tabular-nums">
            ₹{totalReceivable.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-rose-50 border border-red-200 rounded-2xl p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <ArrowDownCircle size={14} className="text-red-600" />
            <p className="text-[10px] text-red-700 font-semibold uppercase tracking-wider">
              {isTa ? 'செலுத்த' : 'To Pay'}
            </p>
          </div>
          <p className="text-xl font-bold text-red-700 tabular-nums">
            ₹{Math.abs(totalPayable).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Add Customer button */}
      <button
        onClick={() => setShowAddCustomer(true)}
        className="w-full py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-md shadow-violet-500/30"
      >
        <Plus size={18} />
        {isTa ? 'வாடிக்கையாளரைச் சேர்' : isHi ? 'ग्राहक जोड़ें' : 'Add Customer'}
      </button>

      {/* Customer list */}
      {customers.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <div className="inline-flex w-16 h-16 rounded-full bg-gradient-to-br from-violet-50 to-purple-100 items-center justify-center mb-3">
            <Users size={28} className="text-violet-500" />
          </div>
          <p className="text-sm text-gray-700 font-medium">
            {isTa ? 'இன்னும் வாடிக்கையாளர்கள் இல்லை' : isHi ? 'अभी तक कोई ग्राहक नहीं' : 'No customers yet'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {isTa ? 'உடார் / லென்-டென் கண்காணிக்க வாடிக்கையாளர்களைச் சேர்க்கவும்' : 'Add customers to track credit (udhar) and payments'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {customers
            .sort((a, b) => Math.abs(customerBalances[b.id] || 0) - Math.abs(customerBalances[a.id] || 0))
            .map(customer => {
              const balance = customerBalances[customer.id] || 0;
              return (
                <button
                  key={customer.id}
                  onClick={() => setSelectedCustomer(customer)}
                  className="w-full flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-violet-300 hover:shadow-sm transition-all text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center text-violet-700 font-bold flex-shrink-0">
                      {customer.name[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">{customer.name}</p>
                      {customer.phone && (
                        <p className="text-xs text-gray-500">{customer.phone}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`font-bold tabular-nums ${balance > 0 ? 'text-green-700' : balance < 0 ? 'text-red-700' : 'text-gray-400'}`}>
                      {balance > 0 ? '+' : balance < 0 ? '-' : ''}₹{Math.abs(balance).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-gray-500">
                      {balance > 0 ? (isTa ? 'பெற வேண்டியது' : 'They owe') : balance < 0 ? (isTa ? 'கொடுக்க வேண்டியது' : 'You owe') : (isTa ? 'சமநிலை' : 'Settled')}
                    </p>
                  </div>
                </button>
              );
            })}
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddCustomer && (
        <AddCustomerModal
          onSave={(customer) => {
            addCustomer(customer);
            refresh();
            setShowAddCustomer(false);
          }}
          onClose={() => setShowAddCustomer(false)}
          language={language}
        />
      )}

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          balance={customerBalances[selectedCustomer.id] || 0}
          onAddTransaction={() => setShowAddTx(true)}
          onDelete={() => {
            if (confirm(`Delete ${selectedCustomer.name}?`)) {
              deleteCustomer(selectedCustomer.id);
              refresh();
              setSelectedCustomer(null);
            }
          }}
          onClose={() => setSelectedCustomer(null)}
          language={language}
        />
      )}

      {/* Add Transaction Modal */}
      {showAddTx && selectedCustomer && (
        <AddTransactionModal
          customerId={selectedCustomer.id}
          customerName={selectedCustomer.name}
          onSave={(tx) => {
            addCreditTransaction(tx);
            refresh();
            setShowAddTx(false);
          }}
          onClose={() => setShowAddTx(false)}
          language={language}
        />
      )}
    </div>
  );
}

// Add Customer Modal
function AddCustomerModal({ onSave, onClose, language }: { onSave: (c: Customer) => void; onClose: () => void; language: Language }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  const isTa = language === 'ta';

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            {isTa ? 'வாடிக்கையாளரைச் சேர்' : 'Add Customer'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Name *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Customer name"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-violet-500 focus:outline-none"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Phone (optional)</label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Email (optional)</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="customer@example.com"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any details..."
              rows={2}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-violet-500 focus:outline-none resize-none"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium">Cancel</button>
            <button
              onClick={() => {
                if (!name.trim()) return;
                onSave({
                  id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
                  name: name.trim(),
                  phone: phone.trim() || undefined,
                  email: email.trim() || undefined,
                  notes: notes.trim() || undefined,
                  createdAt: Date.now(),
                });
              }}
              disabled={!name.trim()}
              className="flex-1 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-medium disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Customer Detail Modal
function CustomerDetailModal({ customer, balance, onAddTransaction, onDelete, onClose, language }: {
  customer: Customer; balance: number; onAddTransaction: () => void; onDelete: () => void;
  onClose: () => void; language: Language;
}) {
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);

  useEffect(() => {
    setTransactions(getCreditTransactions().filter(t => t.customerId === customer.id));
  }, [customer.id]);

  const isTa = language === 'ta';
  const isHi = language === 'hi';

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] flex flex-col anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center text-violet-700 font-bold text-lg">
              {customer.name[0].toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{customer.name}</h3>
              <div className="space-y-0.5">
                {customer.phone && (
                  <a href={`tel:${customer.phone}`} className="text-xs text-violet-600 flex items-center gap-1">
                    <Phone size={10} /> {customer.phone}
                  </a>
                )}
                {customer.email && (
                  <a href={`mailto:${customer.email}`} className="text-xs text-violet-600 flex items-center gap-1">
                    ✉ {customer.email}
                  </a>
                )}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>

        {/* Balance card */}
        <div className={`p-4 rounded-2xl mb-4 ${balance > 0 ? 'bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200' : balance < 0 ? 'bg-gradient-to-br from-red-50 to-rose-50 border border-red-200' : 'bg-gray-50 border border-gray-200'}`}>
          <p className="text-xs text-gray-600 mb-1">
            {balance > 0 ? (isTa ? 'அவர்கள் உங்களுக்கு கொடுக்க வேண்டியது' : isHi ? 'वे आपको देने' : 'They owe you') :
             balance < 0 ? (isTa ? 'நீங்கள் கொடுக்க வேண்டியது' : isHi ? 'आप देने' : 'You owe them') :
             (isTa ? 'சமநிலை' : 'Settled')}
          </p>
          <p className={`text-3xl font-bold tabular-nums ${balance > 0 ? 'text-green-700' : balance < 0 ? 'text-red-700' : 'text-gray-500'}`}>
            {balance > 0 ? '+' : balance < 0 ? '-' : ''}₹{Math.abs(balance).toLocaleString('en-IN')}
          </p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={onAddTransaction}
            className="py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            {isTa ? 'பரிவர்த்தனை' : 'Add Transaction'}
          </button>
          <button
            onClick={onDelete}
            className="py-3 bg-red-50 text-red-600 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-red-100"
          >
            <Trash2 size={14} />
            {isTa ? 'நீக்கு' : 'Delete'}
          </button>
        </div>

        {/* Transaction history */}
        <div className="flex-1 overflow-y-auto -mx-1 px-1">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1">
            {isTa ? 'வரலாறு' : 'History'}
          </h4>
          {transactions.length === 0 ? (
            <p className="text-center text-sm text-gray-500 py-4">
              {isTa ? 'பரிவர்த்தனைகள் இல்லை' : 'No transactions yet'}
            </p>
          ) : (
            <div className="space-y-2">
              {transactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${tx.type === 'credit' ? 'bg-red-100' : 'bg-green-100'}`}>
                      {tx.type === 'credit' ? <ArrowUpCircle size={14} className="text-red-600" /> : <ArrowDownCircle size={14} className="text-green-600" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {tx.description || (tx.type === 'credit' ? 'Credit given' : 'Payment received')}
                      </p>
                      <p className="text-[10px] text-gray-500">{new Date(tx.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <p className={`font-semibold tabular-nums flex-shrink-0 ${tx.type === 'credit' ? 'text-red-600' : 'text-green-600'}`}>
                    {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Add Transaction Modal
function AddTransactionModal({ customerId, customerName, onSave, onClose, language }: {
  customerId: string; customerName: string; onSave: (tx: CreditTransaction) => void; onClose: () => void; language: Language;
}) {
  const [type, setType] = useState<'credit' | 'payment'>('credit');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const isTa = language === 'ta';

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              {isTa ? 'பரிவர்த்தனை சேர்' : 'Add Transaction'}
            </h3>
            <p className="text-xs text-gray-500">{customerName}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>

        <div className="space-y-3">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
            <button
              onClick={() => setType('credit')}
              className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                type === 'credit' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500'
              }`}
            >
              <ArrowUpCircle size={14} className="inline mr-1" />
              {isTa ? 'கடன் (உடார்)' : 'Credit (Udhar)'}
            </button>
            <button
              onClick={() => setType('payment')}
              className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                type === 'payment' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500'
              }`}
            >
              <ArrowDownCircle size={14} className="inline mr-1" />
              {isTa ? 'செலுத்தல் (ஜமா)' : 'Payment (Jama)'}
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Amount *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
              <input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0"
                className="w-full pl-7 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-violet-500 focus:outline-none"
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Description (optional)</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={type === 'credit' ? 'e.g., Grocery bill, Items purchased' : 'e.g., Cash received, UPI payment'}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium">Cancel</button>
            <button
              onClick={() => {
                const amt = parseFloat(amount);
                if (!amt || amt <= 0) return;
                onSave({
                  id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
                  customerId,
                  type,
                  amount: amt,
                  description: description.trim() || undefined,
                  date: new Date().toISOString().split('T')[0],
                  timestamp: Date.now(),
                });
              }}
              disabled={!amount || parseFloat(amount) <= 0}
              className="flex-1 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-medium disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
