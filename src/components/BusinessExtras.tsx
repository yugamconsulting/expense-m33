// Business Extras - Cheque register, Inventory, Daily Cash Report, GST Estimate
// All in one file to save tool calls

import { useState, useEffect, useMemo } from 'react';
import { Plus, X, Trash2, Check, AlertCircle, Package, FileText, Calendar, Calculator, ChevronLeft, ChevronRight } from 'lucide-react';
import { Cheque, InventoryItem, Expense } from '../types';
import { Language } from '../utils/translations';
import {
  getCheques, addCheque, updateChequeStatus, deleteCheque,
  getInventory, addInventoryItem, updateInventoryStock, deleteInventoryItem,
  getCurrentMonthSummary
} from '../utils/storage';
import { formatCurrency } from '../utils/currency';

// =====================================================================
// CHEQUE REGISTER
// =====================================================================
export function ChequeRegister({ language: _language, currencyCode }: { language: Language; currencyCode: string }) {
  const [cheques, setCheques] = useState<Cheque[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => { setCheques(getCheques()); }, []);

  const stats = useMemo(() => {
    const pending = cheques.filter(c => c.status === 'pending');
    const cleared = cheques.filter(c => c.status === 'cleared');
    const bounced = cheques.filter(c => c.status === 'bounced');
    return {
      pendingCount: pending.length,
      pendingAmount: pending.reduce((s, c) => s + c.amount, 0),
      clearedAmount: cleared.reduce((s, c) => s + c.amount, 0),
      bouncedCount: bounced.length,
    };
  }, [cheques]);

  return (
    <div className="space-y-3">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
          <p className="text-[10px] text-amber-700 font-semibold uppercase tracking-wider">Pending</p>
          <p className="text-base font-bold text-amber-900 tabular-nums">{formatCurrency(stats.pendingAmount, currencyCode)}</p>
          <p className="text-[10px] text-amber-600">{stats.pendingCount} cheques</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-3">
          <p className="text-[10px] text-green-700 font-semibold uppercase tracking-wider">Cleared</p>
          <p className="text-base font-bold text-green-900 tabular-nums">{formatCurrency(stats.clearedAmount, currencyCode)}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-3">
          <p className="text-[10px] text-red-700 font-semibold uppercase tracking-wider">Bounced</p>
          <p className="text-base font-bold text-red-900 tabular-nums">{stats.bouncedCount}</p>
        </div>
      </div>

      <button onClick={() => setShowAdd(true)} className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-md">
        <Plus size={18} /> Add Cheque
      </button>

      {cheques.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <div className="inline-flex w-16 h-16 rounded-full bg-gradient-to-br from-blue-50 to-cyan-100 items-center justify-center mb-3">
            <FileText size={28} className="text-blue-500" />
          </div>
          <p className="text-sm text-gray-700 font-medium">No cheques tracked</p>
          <p className="text-xs text-gray-500 mt-1">Track post-dated cheques to know when money will arrive</p>
        </div>
      ) : (
        <div className="space-y-2">
          {cheques.map(c => {
            const statusColors: Record<string, string> = {
              pending: 'bg-amber-100 text-amber-800 border-amber-200',
              cleared: 'bg-green-100 text-green-800 border-green-200',
              bounced: 'bg-red-100 text-red-800 border-red-200',
              cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
            };
            return (
              <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-3">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{c.partyName}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${statusColors[c.status]}`}>
                        {c.status}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {c.type === 'incoming' ? '↓ In' : '↑ Out'}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      Cheque #{c.chequeNumber}
                      {c.bankName && ` · ${c.bankName}`}
                    </p>
                  </div>
                  <p className="font-bold text-gray-900 tabular-nums">{formatCurrency(c.amount, currencyCode)}</p>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Date: {new Date(c.chequeDate).toLocaleDateString()}</span>
                  <div className="flex gap-1">
                    {c.status === 'pending' && (
                      <button
                        onClick={() => { updateChequeStatus(c.id, 'cleared', new Date().toISOString().split('T')[0]); setCheques(getCheques()); }}
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                        title="Mark cleared"
                      >
                        <Check size={14} />
                      </button>
                    )}
                    <button
                      onClick={() => { deleteCheque(c.id); setCheques(getCheques()); }}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <AddChequeModal
          onSave={(c) => { addCheque(c); setCheques(getCheques()); setShowAdd(false); }}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}

function AddChequeModal({ onSave, onClose }: { onSave: (c: Cheque) => void; onClose: () => void }) {
  const [type, setType] = useState<'incoming' | 'outgoing'>('incoming');
  const [partyName, setPartyName] = useState('');
  const [amount, setAmount] = useState('');
  const [chequeNumber, setChequeNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [chequeDate, setChequeDate] = useState(new Date().toISOString().split('T')[0]);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Add Cheque</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
            <button onClick={() => setType('incoming')} className={`py-2 rounded-lg text-sm font-semibold ${type === 'incoming' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500'}`}>↓ Incoming</button>
            <button onClick={() => setType('outgoing')} className={`py-2 rounded-lg text-sm font-semibold ${type === 'outgoing' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500'}`}>↑ Outgoing</button>
          </div>
          <input type="text" value={partyName} onChange={e => setPartyName(e.target.value)} placeholder="Party name *" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none" autoFocus />
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount" className="w-full pl-7 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none" />
            </div>
            <input type="text" value={chequeNumber} onChange={e => setChequeNumber(e.target.value)} placeholder="Cheque #" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none" />
          </div>
          <input type="text" value={bankName} onChange={e => setBankName(e.target.value)} placeholder="Bank name" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none" />
          <input type="date" value={chequeDate} onChange={e => setChequeDate(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none" />
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium">Cancel</button>
            <button
              onClick={() => {
                if (!partyName.trim() || !amount || !chequeNumber) return;
                onSave({
                  id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
                  type, partyName: partyName.trim(),
                  amount: parseFloat(amount),
                  chequeNumber, bankName: bankName.trim() || undefined,
                  chequeDate, status: 'pending',
                  createdAt: Date.now(),
                });
              }}
              disabled={!partyName.trim() || !amount || !chequeNumber}
              className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-medium disabled:opacity-50"
            >Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =====================================================================
// SIMPLE INVENTORY
// =====================================================================
export function InventoryTab({ language: _language, currencyCode }: { language: Language; currencyCode: string }) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [bulkItem, setBulkItem] = useState<InventoryItem | null>(null);

  useEffect(() => { setItems(getInventory()); }, []);

  const totalValue = useMemo(() => items.reduce((s, i) => s + (i.stock * i.costPrice), 0), [items]);
  const lowStock = items.filter(i => i.stock <= i.lowStockThreshold);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white border border-gray-200 rounded-xl p-3">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider">Stock Value</p>
          <p className="text-base font-bold text-gray-900 tabular-nums">{formatCurrency(totalValue, currencyCode)}</p>
        </div>
        <div className={`border rounded-xl p-3 ${lowStock.length > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'}`}>
          <p className="text-[10px] text-gray-500 uppercase tracking-wider">Low Stock</p>
          <p className={`text-base font-bold tabular-nums ${lowStock.length > 0 ? 'text-red-600' : 'text-gray-900'}`}>{lowStock.length}</p>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle size={14} className="text-red-600" />
            <p className="text-xs font-semibold text-red-800">Low stock alert</p>
          </div>
          <div className="space-y-1">
            {lowStock.map(i => (
              <p key={i.id} className="text-xs text-red-700">
                • {i.name} — only {i.stock} {i.unit} left
              </p>
            ))}
          </div>
        </div>
      )}

      <button onClick={() => setShowAdd(true)} className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-md">
        <Plus size={18} /> Add Item
      </button>

      {items.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <div className="inline-flex w-16 h-16 rounded-full bg-gradient-to-br from-emerald-50 to-teal-100 items-center justify-center mb-3">
            <Package size={28} className="text-emerald-500" />
          </div>
          <p className="text-sm text-gray-700 font-medium">No items yet</p>
          <p className="text-xs text-gray-500 mt-1">Tap the count to set stock in bulk</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-3">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                  <p className="text-[10px] text-gray-500">{item.unit} · Cost {formatCurrency(item.costPrice, currencyCode)} · Sell {formatCurrency(item.sellingPrice, currencyCode)}</p>
                </div>
                <button onClick={() => { deleteInventoryItem(item.id); setItems(getInventory()); }} className="p-1.5 text-red-400 hover:text-red-500">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  onClick={() => { updateInventoryStock(item.id, -1); setItems(getInventory()); }}
                  className="w-8 h-8 rounded-lg bg-red-50 text-red-600 font-bold hover:bg-red-100"
                >−</button>
                <button
                  onClick={() => { setBulkItem(item); }}
                  className="flex-1 active:scale-95 transition-transform"
                  title="Tap to set bulk stock"
                >
                  <p className={`text-lg font-bold tabular-nums ${item.stock <= item.lowStockThreshold ? 'text-red-600' : 'text-gray-900'}`}>{item.stock}</p>
                  <p className="text-[10px] text-gray-500">{item.unit} in stock · tap to edit</p>
                </button>
                <button
                  onClick={() => { updateInventoryStock(item.id, 1); setItems(getInventory()); }}
                  className="w-8 h-8 rounded-lg bg-green-50 text-green-600 font-bold hover:bg-green-100"
                >+</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <AddInventoryModal
          onSave={(i) => { addInventoryItem(i); setItems(getInventory()); setShowAdd(false); }}
          onClose={() => setShowAdd(false)}
        />
      )}

      {bulkItem && (
        <BulkStockModal
          item={bulkItem}
          unit={bulkItem.unit}
          onSave={(newStock) => {
            const delta = newStock - bulkItem.stock;
            if (delta !== 0) {
              updateInventoryStock(bulkItem.id, delta);
              setItems(getInventory());
            }
            setBulkItem(null);
          }}
          onClose={() => setBulkItem(null)}
        />
      )}
    </div>
  );
}

// Bulk stock modal — set absolute stock value (not just +/- 1)
function BulkStockModal({ item, unit, onSave, onClose }: {
  item: InventoryItem; unit: string; onSave: (newStock: number) => void; onClose: () => void;
}) {
  const [value, setValue] = useState(item.stock.toString());

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
            style={{ backgroundColor: '#10B981' + '20' }}
          >
            📦
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
            <p className="text-xs text-gray-500">Current: {item.stock} {unit}</p>
          </div>
        </div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Set new stock *</label>
        <div className="relative mb-2">
          <input
            type="number"
            value={value}
            onChange={e => setValue(e.target.value)}
            className="w-full px-4 py-4 text-2xl text-center font-bold border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            autoFocus
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">{unit}</span>
        </div>
        <div className="flex gap-2 mb-3">
          {[-10, -5, -1, +1, +5, +10].map(d => (
            <button
              key={d}
              onClick={() => {
                const next = (parseInt(value) || 0) + d;
                setValue(next >= 0 ? next.toString() : '0');
              }}
              className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold"
            >
              {d > 0 ? '+' : ''}{d}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium">Cancel</button>
          <button
            onClick={() => onSave(parseInt(value) || 0)}
            disabled={value === ''}
            className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium disabled:opacity-50"
          >Save</button>
        </div>
      </div>
    </div>
  );
}

function AddInventoryModal({ onSave, onClose }: { onSave: (i: InventoryItem) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stock, setStock] = useState('');
  const [threshold, setThreshold] = useState('5');

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Add Item</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="space-y-3">
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Item name *" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none" autoFocus />
          <div className="grid grid-cols-2 gap-2">
            <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none">
              <option value="pcs">pcs</option>
              <option value="kg">kg</option>
              <option value="ltr">ltr</option>
              <option value="box">box</option>
              <option value="dozen">dozen</option>
            </select>
            <input type="number" value={stock} onChange={e => setStock(e.target.value)} placeholder="Stock *" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
              <input type="number" value={costPrice} onChange={e => setCostPrice(e.target.value)} placeholder="Cost price" className="w-full pl-7 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none" />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
              <input type="number" value={sellingPrice} onChange={e => setSellingPrice(e.target.value)} placeholder="Sell price" className="w-full pl-7 pr-3 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none" />
            </div>
          </div>
          <input type="number" value={threshold} onChange={e => setThreshold(e.target.value)} placeholder="Low stock alert at" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none" />
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium">Cancel</button>
            <button
              onClick={() => {
                if (!name.trim() || !stock) return;
                onSave({
                  id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
                  name: name.trim(), unit, stock: parseInt(stock) || 0,
                  costPrice: parseFloat(costPrice) || 0,
                  sellingPrice: parseFloat(sellingPrice) || 0,
                  lowStockThreshold: parseInt(threshold) || 5,
                  createdAt: Date.now(),
                });
              }}
              disabled={!name.trim() || !stock}
              className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium disabled:opacity-50"
            >Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =====================================================================
// DAILY CASH REPORT (End-of-day summary for shop owners)
// =====================================================================
export function DailyCashReport({ language: _language, currencyCode, openingCash = 0 }: { language: Language; currencyCode: string; openingCash?: number }) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const summary = useMemo(() => {
    const all: Expense[] = JSON.parse(localStorage.getItem('expense_tracker_expenses') || '[]');
    const items = all.filter((e: Expense) => e.date === date);
    const income = items.filter((e: Expense) => e.type === 'income').reduce((s: number, e: Expense) => s + e.amount, 0);
    const expense = items.filter((e: Expense) => (e.type || 'expense') === 'expense').reduce((s: number, e: Expense) => s + e.amount, 0);
    return { items, income, expense, net: income - expense, count: items.length };
  }, [date]);

  const expectedCash = openingCash + summary.income - summary.expense;

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const shiftDate = (days: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    setDate(d.toISOString().split('T')[0]);
  };
  const isToday = date === today;
  const isYesterday = date === yesterday;

  return (
    <div className="space-y-3">
      {/* Date picker with quick-pick buttons */}
      <div className="bg-white border border-gray-200 rounded-2xl p-3">
        <div className="flex items-center gap-2">
          <button onClick={() => shiftDate(-1)} className="p-1.5 hover:bg-gray-100 rounded-lg" aria-label="Previous day">
            <ChevronLeft size={16} />
          </button>
          <Calendar size={18} className="text-gray-500" />
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="flex-1 bg-transparent outline-none text-sm" />
          <button onClick={() => shiftDate(1)} className="p-1.5 hover:bg-gray-100 rounded-lg" aria-label="Next day">
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="flex gap-1.5 mt-2">
          <button
            onClick={() => setDate(today)}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg ${isToday ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >Today</button>
          <button
            onClick={() => setDate(yesterday)}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg ${isYesterday ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >Yesterday</button>
          <button
            onClick={() => {
              const d = new Date();
              d.setDate(d.getDate() - 7);
              setDate(d.toISOString().split('T')[0]);
            }}
            className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
          >Last week</button>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 rounded-3xl p-5 text-white shadow-lg">
        <p className="text-sm text-white/80 font-medium">End-of-day cash expected</p>
        <p className="text-4xl font-bold tabular-nums mt-1">{formatCurrency(expectedCash, currencyCode)}</p>
        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/20">
          <div>
            <p className="text-[10px] text-white/70">Opening</p>
            <p className="text-sm font-bold tabular-nums">{formatCurrency(openingCash, currencyCode)}</p>
          </div>
          <div>
            <p className="text-[10px] text-white/70">+ Sales</p>
            <p className="text-sm font-bold tabular-nums">{formatCurrency(summary.income, currencyCode)}</p>
          </div>
          <div>
            <p className="text-[10px] text-white/70">− Out</p>
            <p className="text-sm font-bold tabular-nums">{formatCurrency(summary.expense, currencyCode)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-green-50 border border-green-200 rounded-xl p-3">
          <p className="text-[10px] text-green-700 font-semibold uppercase">Sales</p>
          <p className="text-base font-bold text-green-900 tabular-nums">{summary.items.filter(e => e.type === 'income').length}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-3">
          <p className="text-[10px] text-red-700 font-semibold uppercase">Expenses</p>
          <p className="text-base font-bold text-red-900 tabular-nums">{summary.items.filter(e => (e.type || 'expense') === 'expense').length}</p>
        </div>
        <div className={`border rounded-xl p-3 ${summary.net >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'}`}>
          <p className="text-[10px] text-blue-700 font-semibold uppercase">Net</p>
          <p className={`text-base font-bold tabular-nums ${summary.net >= 0 ? 'text-blue-900' : 'text-orange-900'}`}>
            {summary.net >= 0 ? '+' : ''}{formatCurrency(summary.net, currencyCode)}
          </p>
        </div>
      </div>

      {/* Transaction list */}
      {summary.items.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <p className="text-sm text-gray-500">No transactions on this day</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl divide-y divide-gray-100">
          {summary.items.map((exp: Expense) => (
            <div key={exp.id} className="flex items-center justify-between p-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 truncate">{exp.description}</p>
                <p className="text-[10px] text-gray-500 capitalize">{exp.type === 'income' ? 'Sale' : 'Expense'} · {exp.paymentMethod}</p>
              </div>
              <p className={`font-semibold tabular-nums ${exp.type === 'income' ? 'text-green-700' : 'text-red-600'}`}>
                {exp.type === 'income' ? '+' : '-'}{formatCurrency(exp.amount, currencyCode)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =====================================================================
// GST ESTIMATE (for small business)
// =====================================================================
export function GSTEstimate({ language: _language, currencyCode }: { language: Language; currencyCode: string }) {
  const monthly = useMemo(() => getCurrentMonthSummary(), []);

  // GST rates in India
  const GST_RATES = [5, 12, 18, 28];
  const [rate, setRate] = useState(18);

  // Estimate based on income (assuming all income is taxable sales)
  const totalSales = monthly.income;
  const gstCollected = (totalSales * rate) / (100 + rate);
  const netSales = totalSales - gstCollected;

  // GST on expenses (input tax credit)
  const totalExpenses = monthly.total;
  const gstPaid = (totalExpenses * rate) / (100 + rate);
  const netExpenses = totalExpenses - gstPaid;

  // Net GST payable
  const netGSTPayable = gstCollected - gstPaid;

  return (
    <div className="space-y-3">
      <div className="bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 rounded-3xl p-5 text-white shadow-lg">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm text-white/80 font-medium">Net GST Payable (This Month)</p>
          <Calculator size={18} />
        </div>
        <p className="text-4xl font-bold tabular-nums">{formatCurrency(Math.max(0, netGSTPayable), currencyCode)}</p>
        <p className="text-xs text-white/80 mt-1">@ {rate}% GST rate</p>
      </div>

      {/* Rate selector */}
      <div className="bg-white border border-gray-200 rounded-2xl p-3">
        <p className="text-xs text-gray-500 mb-2">GST rate</p>
        <div className="grid grid-cols-4 gap-1.5">
          {GST_RATES.map(r => (
            <button
              key={r}
              onClick={() => setRate(r)}
              className={`py-2 rounded-lg text-sm font-semibold ${rate === r ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-700'}`}
            >
              {r}%
            </button>
          ))}
        </div>
      </div>

      {/* Breakdown */}
      <div className="bg-white border border-gray-200 rounded-2xl divide-y divide-gray-100">
        <div className="p-3">
          <p className="text-xs font-semibold text-gray-700 mb-2">📥 Sales (Output GST)</p>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Total sales (incl. GST)</span>
              <span className="font-semibold tabular-nums">{formatCurrency(totalSales, currencyCode)}</span>
            </div>
            <div className="flex justify-between text-green-700">
              <span>Net sales (excl. GST)</span>
              <span className="font-semibold tabular-nums">{formatCurrency(netSales, currencyCode)}</span>
            </div>
            <div className="flex justify-between text-blue-700">
              <span>GST collected</span>
              <span className="font-semibold tabular-nums">+{formatCurrency(gstCollected, currencyCode)}</span>
            </div>
          </div>
        </div>
        <div className="p-3">
          <p className="text-xs font-semibold text-gray-700 mb-2">📤 Purchases (Input Tax Credit)</p>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Total expenses (incl. GST)</span>
              <span className="font-semibold tabular-nums">{formatCurrency(totalExpenses, currencyCode)}</span>
            </div>
            <div className="flex justify-between text-green-700">
              <span>Net expenses (excl. GST)</span>
              <span className="font-semibold tabular-nums">{formatCurrency(netExpenses, currencyCode)}</span>
            </div>
            <div className="flex justify-between text-blue-700">
              <span>GST paid (ITC)</span>
              <span className="font-semibold tabular-nums">−{formatCurrency(gstPaid, currencyCode)}</span>
            </div>
          </div>
        </div>
        <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50">
          <div className="flex justify-between items-center">
            <span className="font-bold text-indigo-900">Net GST Payable</span>
            <span className="text-xl font-bold text-indigo-900 tabular-nums">
              {formatCurrency(Math.max(0, netGSTPayable), currencyCode)}
            </span>
          </div>
        </div>
      </div>

      <p className="text-[10px] text-gray-500 text-center">
        ⚠️ Estimate only. Consult a CA for actual filing.
      </p>
    </div>
  );
}
