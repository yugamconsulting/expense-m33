// DataMigrationWizard - Tool to help users migrate from other apps
// Step-by-step wizard for importing data from competitor apps

import { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Upload, AlertCircle } from 'lucide-react';
import { AppSettings, Expense } from '../types';
import { importData, saveExpenses } from '../utils/storage';
import { Language } from '../utils/translations';

interface DataMigrationWizardProps {
  onComplete: () => void;
  onCancel: () => void;
  language: Language;
  settings: AppSettings;
}



type Source = 'csv' | 'json' | 'money-manager' | 'walnut' | 'expense-manager' | 'manual';

interface MigrationData {
  source: Source;
  file?: File;
  jsonData?: string;
  csvData?: string;
  expenses: Partial<Expense>[];
}

export function DataMigrationWizard({ onComplete, onCancel }: DataMigrationWizardProps) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<MigrationData>({
    source: 'manual',
    expenses: [],
  });
  const [error, setError] = useState<string | null>(null);

  const STEPS = [
    'choose-source',
    'upload-file',
    'preview',
    'confirm',
  ];

  const sources = [
    { id: 'money-manager' as Source, name: 'Money Manager', icon: '💰', desc: 'Export from Money Manager' },
    { id: 'walnut' as Source, name: 'Walnut', icon: '🌰', desc: 'Migrate from Walnut app' },
    { id: 'expense-manager' as Source, name: 'Expense Manager', icon: '📊', desc: 'From Expense Manager' },
    { id: 'csv' as Source, name: 'CSV File', icon: '📄', desc: 'Generic CSV import' },
    { id: 'json' as Source, name: 'JSON Backup', icon: '🔧', desc: 'From Quick Expense backup' },
  ];

  const handleSourceSelect = (source: Source) => {
    setData({ ...data, source });
    if (source === 'json') {
      setStep(1);
    } else if (source === 'csv') {
      setStep(1);
    } else {
      // For specific apps, show instructions
      setStep(1);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setData({ ...data, file });

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (data.source === 'json') {
        setData({ ...data, file, jsonData: content });
      } else if (data.source === 'csv') {
        setData({ ...data, file, csvData: content });
      }
    };
    reader.readAsText(file);
  };

  const parseCSV = (csv: string): Partial<Expense>[] => {
    const lines = csv.split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const expenses: Partial<Expense>[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      const expense: Partial<Expense> = {
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        paymentMethod: 'cash',
      };

      headers.forEach((header, idx) => {
        if (header.includes('date')) {
          expense.date = values[idx] || new Date().toISOString().split('T')[0];
        } else if (header.includes('amount') || header.includes('value')) {
          expense.amount = parseFloat(values[idx]) || 0;
        } else if (header.includes('description') || header.includes('note')) {
          expense.description = values[idx] || 'Imported expense';
        } else if (header.includes('category')) {
          expense.category = values[idx] || 'misc';
        } else if (header.includes('payment') || header.includes('method')) {
          const method = values[idx]?.toLowerCase();
          if (method === 'upi' || method === 'card' || method === 'cash') {
            expense.paymentMethod = method as any;
          }
        }
      });

      if (expense.amount && expense.amount > 0) {
        expenses.push(expense);
      }
    }
    return expenses;
  };

  const handlePreview = () => {
    try {
      setError(null);
      let parsed: Partial<Expense>[] = [];

      if (data.source === 'json' && data.jsonData) {
        const result = importData(data.jsonData);
        if (!result) {
          setError('Invalid JSON format');
          return;
        }
        // Reload expenses from storage
        setStep(2);
        return;
      } else if (data.source === 'csv' && data.csvData) {
        parsed = parseCSV(data.csvData);
      } else {
        // For specific apps, provide sample data or instructions
        parsed = generateSampleData();
      }

      if (parsed.length === 0) {
        setError('No valid expenses found in file');
        return;
      }

      setData({ ...data, expenses: parsed });
      setStep(2);
    } catch (e) {
      setError('Failed to parse file. Please check format.');
    }
  };

  const generateSampleData = (): Partial<Expense>[] => {
    // Placeholder - in real app, this would be app-specific parsers
    return [];
  };

  const handleConfirm = () => {
    if (data.source === 'json') {
      // JSON already imported
      onComplete();
      return;
    }

    if (data.expenses.length === 0) {
      setError('No expenses to import');
      return;
    }

    // Get existing expenses and merge
    const existing: Expense[] = JSON.parse(localStorage.getItem('expense_tracker_expenses') || '[]');
    const newExpenses: Expense[] = data.expenses.map((e, idx) => ({
      id: e.id || `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      amount: e.amount || 0,
      description: e.description || 'Imported expense',
      category: e.category || 'misc',
      date: e.date || new Date().toISOString().split('T')[0],
      timestamp: e.timestamp || Date.now(),
      paymentMethod: e.paymentMethod || 'cash',
      type: e.type || 'expense',
    }));

    saveExpenses([...newExpenses, ...existing]);
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto no-scrollbar anim-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Import Data</h3>
            <p className="text-xs text-gray-500">Step {step + 1} of {STEPS.length}</p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Progress bar */}
        <div className="flex gap-1 mb-6">
          {STEPS.map((_, idx) => (
            <div
              key={idx}
              className={`flex-1 h-1 rounded-full transition-all ${
                idx <= step ? 'bg-green-500' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* Step 0: Choose source */}
        {step === 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900 mb-2">Where is your data?</h4>
            {sources.map((source) => (
              <button
                key={source.id}
                onClick={() => handleSourceSelect(source.id)}
                className="w-full flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-left"
              >
                <span className="text-2xl">{source.icon}</span>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{source.name}</p>
                  <p className="text-xs text-gray-500">{source.desc}</p>
                </div>
                <ArrowRight size={16} className="text-gray-400" />
              </button>
            ))}
          </div>
        )}

        {/* Step 1: Upload file */}
        {step === 1 && (
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">Upload your file</h4>

            {data.source !== 'json' && data.source !== 'csv' && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">How to export from {data.source}:</p>
                    <ol className="text-xs space-y-1 list-decimal list-inside">
                      <li>Open {data.source} app</li>
                      <li>Go to Settings → Export</li>
                      <li>Choose CSV format</li>
                      <li>Upload the file here</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}

            <label className="block">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-green-500 transition-colors">
                <Upload size={32} className="mx-auto mb-2 text-gray-400" />
                <p className="text-sm font-medium text-gray-700">
                  {data.file ? data.file.name : 'Click to choose file'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {data.source === 'json' ? 'JSON' : 'CSV'} up to 10MB
                </p>
              </div>
              <input
                type="file"
                accept={data.source === 'json' ? '.json' : '.csv'}
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setStep(0)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium"
              >
                <ArrowLeft size={16} className="inline mr-1" />
                Back
              </button>
              <button
                onClick={handlePreview}
                disabled={!data.file && data.source !== 'json'}
                className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium disabled:opacity-50"
              >
                Next
                <ArrowRight size={16} className="inline ml-1" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Preview */}
        {step === 2 && (
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">Preview</h4>
            <div className="bg-gray-50 rounded-xl p-3 text-sm">
              <p className="text-gray-600">
                Found <span className="font-bold text-gray-900">{data.expenses.length}</span> expenses to import
              </p>
            </div>
            {data.expenses.slice(0, 5).map((exp, idx) => (
              <div key={idx} className="flex justify-between items-center p-2 bg-white border rounded-lg text-sm">
                <span>{exp.description}</span>
                <span className="font-semibold">₹{exp.amount}</span>
              </div>
            ))}
            {data.expenses.length > 5 && (
              <p className="text-xs text-gray-500 text-center">
                ... and {data.expenses.length - 5} more
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirm */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Check size={32} className="text-green-600" />
              </div>
              <h4 className="font-semibold text-gray-900">Ready to import</h4>
              <p className="text-sm text-gray-600 mt-1">
                {data.expenses.length} expenses will be added to your account
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium"
              >
                Back
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium"
              >
                Import
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
