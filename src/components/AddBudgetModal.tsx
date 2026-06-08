// Add Category Budget Modal - simple picker for setting per-category limits

import { useState } from 'react';
import { X, Search, Check } from 'lucide-react';
import { Category, DEFAULT_CATEGORIES, getCategoryName } from '../types';
import { setCategoryBudget, getCategoryBudgets } from '../utils/storage';
import { Language } from '../utils/translations';

interface AddBudgetModalProps {
  language: Language;
  currencyCode: string;
  onClose: () => void;
  onSaved: () => void;
}

const CATEGORY_GROUPS_ORDER = [
  'food', 'transport', 'housing', 'shopping', 'health',
  'education', 'entertainment', 'personal', 'financial', 'misc',
];

export function AddBudgetModal({ language, currencyCode, onClose, onSaved }: AddBudgetModalProps) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<Category | null>(null);
  const [amount, setAmount] = useState('');

  const existingBudgets = getCategoryBudgets();
  const existingIds = new Set(existingBudgets.map(b => b.categoryId));

  const filtered = search
    ? DEFAULT_CATEGORIES.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.id.toLowerCase().includes(search.toLowerCase())
      )
    : DEFAULT_CATEGORIES.filter(c => CATEGORY_GROUPS_ORDER.includes(c.group || 'misc'));

  const handleSave = () => {
    if (!selectedCat || !amount) return;
    setCategoryBudget(selectedCat.id, parseFloat(amount) || 0);
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] flex flex-col anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-gray-900">
            {selectedCat ? `Set budget for ${getCategoryName(selectedCat, language)}` : 'Add category budget'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>

        {!selectedCat ? (
          <>
            <div className="relative mb-3">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full pl-9 pr-3 py-2.5 bg-gray-100 rounded-xl outline-none text-sm"
                autoFocus
              />
            </div>
            <div className="flex-1 overflow-y-auto -mx-1 px-1">
              <div className="grid grid-cols-4 gap-2">
                {filtered.map(cat => {
                  const hasBudget = existingIds.has(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCat(cat)}
                      className="relative flex flex-col items-center gap-1 p-2.5 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all"
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                        style={{ backgroundColor: cat.color + '20' }}
                      >
                        {cat.icon}
                      </div>
                      <span className="text-[10px] font-medium text-gray-700 text-center leading-tight line-clamp-2">
                        {getCategoryName(cat, language)}
                      </span>
                      {hasBudget && (
                        <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>
              {filtered.length === 0 && (
                <p className="text-center text-sm text-gray-500 py-4">No categories match</p>
              )}
            </div>
            <p className="text-[10px] text-gray-500 text-center mt-2">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-1" />
              = already has a budget
            </p>
          </>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
                style={{ backgroundColor: selectedCat.color + '20' }}
              >
                {selectedCat.icon}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{getCategoryName(selectedCat, language)}</p>
                {existingIds.has(selectedCat.id) && (
                  <p className="text-[10px] text-amber-600">Existing budget will be replaced</p>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Monthly limit *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">{currencyCode === 'INR' ? '₹' : '$'}</span>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0"
                  className="w-full pl-8 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none"
                  autoFocus
                />
              </div>
              <p className="text-[10px] text-gray-500 mt-1">
                You'll get alerts when you hit 80% and 100% of this limit
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setSelectedCat(null)}
                className="px-5 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium"
              >
                Back
              </button>
              <button
                onClick={handleSave}
                disabled={!amount || parseFloat(amount) <= 0}
                className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <Check size={16} />
                Save budget
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
