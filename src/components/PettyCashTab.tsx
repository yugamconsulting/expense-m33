// Petty Cash Tab - Simple cash in/out tracking
import { useState, useEffect, useMemo } from 'react';
import { Plus, X, ArrowUpCircle, ArrowDownCircle, Wallet } from 'lucide-react';
import { PettyCashEntry } from '../types';
import { Language } from '../utils/translations';
import { getPettyCashEntries, addPettyCashEntry } from '../utils/storage';

interface PettyCashTabProps {
  language: Language;
  currencyCode: string;
  openingCash?: number;
  openingUpi?: number;
}

export function PettyCashTab({ language, openingCash = 0 }: PettyCashTabProps) {
  const [entries, setEntries] = useState<PettyCashEntry[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    setEntries(getPettyCashEntries());
  }, []);

  const isTa = language === 'ta';
  const isHi = language === 'hi';

  const balance = useMemo(() => {
    const cashIn = entries.filter(e => e.type === 'in').reduce((s, e) => s + e.amount, 0);
    const cashOut = entries.filter(e => e.type === 'out').reduce((s, e) => s + e.amount, 0);
    return { cashIn, cashOut, current: cashIn - cashOut + openingCash };
  }, [entries, openingCash]);

  return (
    <div className="space-y-4">
      {/* Balance Card */}
      <div className="bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 rounded-3xl p-5 text-white shadow-lg shadow-orange-500/20">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm text-white/80 font-medium">
            {isTa ? 'தற்போதைய பண இருப்பு' : isHi ? 'वर्तमान नकद शेष' : 'Current Cash in Hand'}
          </p>
          <Wallet size={20} />
        </div>
        <p className="text-4xl font-bold tabular-nums">
          ₹{balance.current.toLocaleString('en-IN')}
        </p>
        <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
          <div className="flex items-center gap-2">
            <ArrowUpCircle size={14} className="text-green-300" />
            <span className="text-white/90">In: ₹{balance.cashIn.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-2">
            <ArrowDownCircle size={14} className="text-red-200" />
            <span className="text-white/90">Out: ₹{balance.cashOut.toLocaleString('en-IN')}</span>
          </div>
        </div>
        {openingCash > 0 && (
          <p className="text-xs text-white/70 mt-2 pt-2 border-t border-white/20">
            {isTa ? 'தொடக்க இருப்பு' : 'Opening'}: ₹{openingCash.toLocaleString('en-IN')}
          </p>
        )}
      </div>

      {/* Add entry button */}
      <button
        onClick={() => setShowAdd(true)}
        className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-md"
      >
        <Plus size={18} />
        {isTa ? 'பரிவர்த்தனை சேர்' : 'Add Entry'}
      </button>

      {/* Entry list */}
      {entries.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <div className="inline-flex w-16 h-16 rounded-full bg-gradient-to-br from-amber-50 to-orange-100 items-center justify-center mb-3">
            <Wallet size={28} className="text-amber-500" />
          </div>
          <p className="text-sm text-gray-700 font-medium">
            {isTa ? 'பண பரிவர்த்தனைகள் இல்லை' : 'No cash transactions yet'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {isTa ? 'பணம் வரவு / செலவு கண்காணிக்கவும்' : 'Track cash in and out of your drawer'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map(entry => (
            <div key={entry.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${entry.type === 'in' ? 'bg-green-100' : 'bg-red-100'}`}>
                  {entry.type === 'in' ? <ArrowUpCircle size={16} className="text-green-600" /> : <ArrowDownCircle size={16} className="text-red-600" />}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">{entry.description}</p>
                  <p className="text-[10px] text-gray-500">{new Date(entry.date).toLocaleDateString()}</p>
                </div>
              </div>
              <p className={`font-bold tabular-nums flex-shrink-0 ${entry.type === 'in' ? 'text-green-700' : 'text-red-600'}`}>
                {entry.type === 'in' ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
              </p>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <AddPettyCashModal
          onSave={(entry) => {
            addPettyCashEntry(entry);
            setEntries(getPettyCashEntries());
            setShowAdd(false);
          }}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}

function AddPettyCashModal({ onSave, onClose }: { onSave: (e: PettyCashEntry) => void; onClose: () => void }) {
  const [type, setType] = useState<'in' | 'out'>('in');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Add Cash Entry</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
            <button onClick={() => setType('in')} className={`py-2.5 rounded-lg text-sm font-semibold ${type === 'in' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500'}`}>
              <ArrowUpCircle size={14} className="inline mr-1" /> Cash In
            </button>
            <button onClick={() => setType('out')} className={`py-2.5 rounded-lg text-sm font-semibold ${type === 'out' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500'}`}>
              <ArrowDownCircle size={14} className="inline mr-1" /> Cash Out
            </button>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Amount *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0"
                className="w-full pl-7 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:outline-none" autoFocus />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="What is this for?"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:outline-none" />
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium">Cancel</button>
            <button
              onClick={() => {
                const amt = parseFloat(amount);
                if (!amt || amt <= 0) return;
                onSave({
                  id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
                  type,
                  amount: amt,
                  description: description.trim() || (type === 'in' ? 'Cash in' : 'Cash out'),
                  date: new Date().toISOString().split('T')[0],
                  timestamp: Date.now(),
                });
              }}
              disabled={!amount || parseFloat(amount) <= 0}
              className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-medium disabled:opacity-50"
            >Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
