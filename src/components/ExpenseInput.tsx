// Expense Input with Natural Language Parser
// 2-second expense entry - the core feature of Quick Expense
// Now powered by the comprehensive 45+ category system
// Supports both EXPENSE and INCOME transactions

import { useState, useEffect, useRef, useMemo } from 'react';
import { Mic, Plus, X, ChevronDown, Check, Search, MicOff, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { Category, Expense, PAYMENT_METHODS, TransactionType } from '../types';
import { parseExpenseInput, detectPaymentMethod } from '../utils/parser';
import { addExpense } from '../utils/storage';
import { t, Language } from '../utils/translations';
import { COMPREHENSIVE_CATEGORIES, getCategoryById, getDefaultCategories, searchCategories, getGroupDisplayName, GROUP_ICONS, CategoryGroup, CategoryWithIcon } from '../utils/categories';
import { getCategoryName } from '../types';
import { checkBudgetForExpense, BudgetAlert } from '../utils/budget';

interface ExpenseInputProps {
  language: Language;
  onSaved: (expense: Expense) => void;
  onClose: () => void;
  initialDate?: string;
}

const CATEGORY_GROUPS: CategoryGroup[] = [
  'food', 'transport', 'housing', 'shopping', 'health',
  'education', 'entertainment', 'personal', 'financial',
  'family', 'religious', 'business', 'misc'
];

export function ExpenseInput({ language, onSaved, onClose, initialDate }: ExpenseInputProps) {
  const [input, setInput] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('misc');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'card' | 'other'>('cash');
  const [date, setDate] = useState<string>(initialDate || new Date().toISOString().split('T')[0]);
  const [showCatPicker, setShowCatPicker] = useState(false);
  const [catSearch, setCatSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState<CategoryGroup>('food');
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  // New: transaction type (expense or income)
  const [txType, setTxType] = useState<TransactionType>('expense');
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Get default categories (frequently used), filtered by transaction type
  const defaultCats = useMemo(() => {
    const all = getDefaultCategories();
    if (txType === 'income') {
      // Show only income-relevant categories
      return all.filter(c => ['salary', 'freelance', 'emi', 'misc', 'family', 'financial', 'business'].includes(c.group) || c.id === 'salary-income' || c.id === 'other-income' || c.id === 'freelance');
    }
    return all;
  }, [txType]);

  // Compute live preview as user types
  const preview = useMemo(() => {
    if (!input.trim()) return null;
    return parseExpenseInput(input);
  }, [input]);

  // Auto-update category from parser
  useEffect(() => {
    if (preview?.category) {
      setCategory(preview.category);
      const cat = getCategoryById(preview.category);
      if (cat) setActiveGroup(cat.group);
    }
  }, [preview?.category]);

  // Auto-detect payment method
  useEffect(() => {
    if (input.trim()) {
      const detected = detectPaymentMethod(input);
      setPaymentMethod(detected);
    }
  }, [input]);

  // Check voice support + secure context on mount
  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceSupported(false);
      setVoiceError('not-supported');
      return;
    }
    // Web Speech API requires secure context (HTTPS or localhost)
    if (!window.isSecureContext) {
      setVoiceSupported(false);
      setVoiceError('not-secure');
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
        recognitionRef.current = null;
      }
    };
  }, []);

  // Voice input handler with proper error handling
  const handleVoiceInput = () => {
    setVoiceError(null);

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceError('not-supported');
      return;
    }
    if (!window.isSecureContext) {
      setVoiceError('not-secure');
      return;
    }

    // Clean up any existing instance
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : language === 'kn' ? 'kn-IN' : language === 'ml' ? 'ml-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => {
      setListening(true);
      setVoiceError(null);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
    };

    recognition.onerror = (event: any) => {
      setListening(false);
      const err = event?.error || 'unknown';
      // Map common errors to friendly messages
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        setVoiceError('permission-denied');
      } else if (err === 'no-speech') {
        setVoiceError('no-speech');
      } else if (err === 'audio-capture') {
        setVoiceError('no-mic');
      } else if (err === 'network') {
        setVoiceError('network');
      } else {
        setVoiceError(err);
      }
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch (e) {
      setListening(false);
      setVoiceError('start-failed');
    }
  };

  // Stop listening manually
  const stopListening = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
  };

  // Voice error message
  const getVoiceErrorMessage = (err: string): string => {
    const msgs: Record<string, { en: string; ta: string; hi: string }> = {
      'not-supported': { en: 'Voice input not supported in this browser. Try Chrome/Edge.', ta: 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை.', hi: 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं।' },
      'not-secure': { en: 'Voice input requires HTTPS. Use a secure connection.', ta: 'குரல் உள்ளீட்டிற்கு HTTPS தேவை.', hi: 'वॉइस इनपुट के लिए HTTPS आवश्यक है।' },
      'permission-denied': { en: 'Microphone access blocked. Allow it in your browser settings.', ta: 'மைக்ரோஃபோன் அணுகல் தடுக்கப்பட்டது.', hi: 'माइक्रोफ़ोन एक्सेस ब्लॉक।' },
      'no-speech': { en: 'No speech detected. Please try again.', ta: 'பேச்சு கண்டறியப்படவில்லை. மீண்டும் முயற்சிக்கவும்.', hi: 'कोई आवाज़ नहीं मिली।' },
      'no-mic': { en: 'No microphone found. Connect a mic and try again.', ta: 'மைக்ரோஃபோன் கிடைக்கவில்லை.', hi: 'माइक्रोफ़ोन नहीं मिला।' },
      'network': { en: 'Network error. Voice input needs internet.', ta: 'பிணைய பிழை. குரல் உள்ளீட்டிற்கு இணையம் தேவை.', hi: 'नेटवर्क त्रुटि।' },
      'start-failed': { en: 'Could not start voice input. Try again.', ta: 'குரல் உள்ளீட்டை தொடங்க முடியவில்லை.', hi: 'वॉइस इनपुट शुरू नहीं हो सका।' },
    };
    const m = msgs[err] || { en: 'Voice input failed. Try again.', ta: 'குரல் உள்ளீடு தோல்வியுற்றது.', hi: 'वॉइस इनपुट विफल।' };
    return m.en;
  };

  // Budget alert state
  const [pendingAlert, setPendingAlert] = useState<BudgetAlert | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<(() => void) | null>(null);

  const showBudgetAlert = (alert: BudgetAlert, onConfirm: () => void) => {
    setPendingAlert(alert);
    setPendingConfirm(() => onConfirm);
  };

  const confirmBudgetOverride = () => {
    if (pendingConfirm) pendingConfirm();
    setPendingAlert(null);
    setPendingConfirm(null);
  };

  const cancelBudgetOverride = () => {
    setPendingAlert(null);
    setPendingConfirm(null);
  };

  const handleQuickSave = () => {
    if (!preview || preview.amount <= 0) {
      setShowForm(true);
      if (preview?.amount) setAmount(preview.amount.toString());
      if (preview?.description) setDescription(preview.description);
      return;
    }

    const expense: Expense = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
      amount: preview.amount,
      description: preview.description,
      category: preview.category || (txType === 'income' ? 'salary-income' : 'misc'),
      date: new Date().toISOString().split('T')[0],
      timestamp: Date.now(),
      paymentMethod: detectPaymentMethod(input),
      type: txType,
    };

    if (expense.type === 'expense') {
      const alert = checkBudgetForExpense(expense.category, expense.amount);
      if (alert) {
        setInput('');
        showBudgetAlert(alert, () => {
          addExpense(expense);
          onSaved(expense);
        });
        return;
      }
    }

    addExpense(expense);
    onSaved(expense);
    setInput('');
  };

  // Save from full form
  const handleFormSave = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    if (!description.trim()) {
      alert('Please add a description');
      return;
    }
    const expense: Expense = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
      amount: amt,
      description: description.trim(),
      category,
      date,
      timestamp: Date.now(),
      paymentMethod,
      type: txType,
    };

    if (expense.type === 'expense') {
      const alert = checkBudgetForExpense(expense.category, expense.amount);
      if (alert) {
        showBudgetAlert(alert, () => {
          addExpense(expense);
          onSaved(expense);
          setInput('');
          setAmount('');
          setDescription('');
          setShowForm(false);
        });
        return;
      }
    }

    addExpense(expense);
    onSaved(expense);
    setInput('');
    setAmount('');
    setDescription('');
    setShowForm(false);
  };

  const getCategoryInfo = (id: string): Category => {
    return getCategoryById(id) as any || COMPREHENSIVE_CATEGORIES[COMPREHENSIVE_CATEGORIES.length - 1] as any;
  };

  // Filter categories based on search + transaction type
  const filteredCats = useMemo(() => {
    let cats = catSearch ? searchCategories(catSearch) : COMPREHENSIVE_CATEGORIES.filter(c => c.group === activeGroup);
    if (txType === 'income') {
      // Filter to income-related categories
      const incomeIds = ['salary', 'salary-income', 'freelance', 'other-income', 'family', 'emi', 'rent'];
      cats = cats.filter(c => incomeIds.includes(c.id) || c.group === 'financial' || c.group === 'business');
    }
    return cats;
  }, [catSearch, activeGroup, txType]);

  const selectedCat = getCategoryInfo(category) as CategoryWithIcon;

  // Translation helper for type-specific labels
  const getTypeLabel = (type: TransactionType): string => {
    if (language === 'ta') return type === 'income' ? 'வருமானம்' : 'செலவு';
    if (language === 'hi') return type === 'income' ? 'आय' : 'खर्च';
    if (language === 'te') return type === 'income' ? 'ఆదాయం' : 'ఖర్చు';
    if (language === 'kn') return type === 'income' ? 'ಆದಾಯ' : 'ಖರ್ಚು';
    if (language === 'ml') return type === 'income' ? 'വരുമാനം' : 'ചിലവ്';
    return type === 'income' ? 'Income' : 'Expense';
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto no-scrollbar anim-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            {showForm
              ? (txType === 'income' ? t('addIncome', language) : t('addExpense', language))
              : t('quickAdd', language)
            }
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Transaction Type Toggle - Expense vs Income */}
        <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-2xl mb-4">
          <button
            onClick={() => { setTxType('expense'); setCategory('misc'); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all ${
              txType === 'expense'
                ? 'bg-white text-red-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <TrendingDown size={16} />
            {getTypeLabel('expense')}
          </button>
          <button
            onClick={() => { setTxType('income'); setCategory('salary-income'); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all ${
              txType === 'income'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <TrendingUp size={16} />
            {getTypeLabel('income')}
          </button>
        </div>

        {!showForm ? (
          <div className="space-y-4">
            {/* Quick Natural Language Input */}
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQuickSave()}
                placeholder={
                  txType === 'income'
                    ? (language === 'ta' ? 'எ.கா: "50000 சம்பளம்"' : 'e.g., "50000 salary"')
                    : t('enterExpense', language)
                }
                autoFocus
                className="flex-1 px-4 py-3 text-base border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors text-gray-900 placeholder-gray-400 bg-white"
              />
              {/* Voice input button - only show if supported */}
              {voiceSupported && !voiceError && (
                <button
                  onClick={listening ? stopListening : handleVoiceInput}
                  className={`p-3 rounded-xl transition-all ${
                    listening
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  aria-label={t('voiceInput', language)}
                  title={t('voiceInput', language)}
                >
                  <Mic size={20} />
                </button>
              )}
              {/* If voice unsupported, show a disabled MicOff button with explanation */}
              {(!voiceSupported || voiceError === 'not-supported' || voiceError === 'not-secure') && (
                <button
                  onClick={() => setVoiceError(voiceError || 'not-supported')}
                  className="p-3 rounded-xl bg-gray-50 text-gray-400 border border-gray-200"
                  aria-label="Voice input unavailable"
                  title="Voice input unavailable"
                >
                  <MicOff size={20} />
                </button>
              )}
            </div>

            <p className="text-xs text-gray-500 -mt-2 px-1">
              {txType === 'income'
                ? (language === 'ta' ? 'வகையை உள்ளிட்டு தானாக கண்டறியப்படும்' : 'Type naturally — category auto-detected')
                : t('example', language)
              }
            </p>

            {/* Voice listening indicator */}
            {listening && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 anim-fade-in">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                <p className="text-sm text-red-700 font-medium">
                  {language === 'ta' ? 'கேட்கிறது... பேசுங்கள்' :
                   language === 'hi' ? 'सुन रहे हैं... बोलिए' :
                   'Listening... speak now'}
                </p>
              </div>
            )}

            {/* Voice error message */}
            {voiceError && !listening && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 anim-fade-in">
                <AlertCircle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-amber-800">{getVoiceErrorMessage(voiceError)}</p>
                  <button
                    onClick={() => setVoiceError(null)}
                    className="text-[10px] text-amber-700 underline mt-0.5"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Live Preview */}
            {preview && preview.amount > 0 && (
              <div className={`p-3 border rounded-xl flex items-center gap-3 anim-fade-in ${
                txType === 'income'
                  ? 'bg-green-50 border-green-200'
                  : 'bg-green-50 border-green-200'
              }`}>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl">
                  {selectedCat.emoji || selectedCat.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-medium ${txType === 'income' ? 'text-green-700' : 'text-green-700'}`}>
                    {txType === 'income' ? '+ Income detected' : 'Detected'}
                  </p>
                  <p className="font-semibold text-gray-900 truncate">
                    {txType === 'income' ? '+' : ''}₹{preview.amount.toLocaleString('en-IN')} · {preview.description}
                  </p>
                </div>
              </div>
            )}

            {/* Quick Category Grid - filtered by type */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-1">
                  {txType === 'income' ? (language === 'ta' ? 'வருமான வகைகள்' : 'Income Categories') : t('categories', language)}
                </p>
                <button
                  onClick={() => setShowCatPicker(true)}
                  className="text-xs text-green-600 font-medium px-1 flex items-center gap-0.5"
                >
                  + {t('moreCategories', language)} ({COMPREHENSIVE_CATEGORIES.length})
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {defaultCats.slice(0, 8).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setCategory(cat.id);
                      setShowForm(true);
                    }}
                    className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all"
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                      style={{ backgroundColor: cat.color + '20' }}
                    >
                      {cat.emoji || cat.icon}
                    </div>
                    <span className="text-[10px] font-medium text-gray-700 text-center leading-tight line-clamp-2">
                      {getCategoryName(cat as any, language)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Save button */}
            <button
              onClick={handleQuickSave}
              disabled={!preview || preview.amount <= 0}
              className={`w-full py-3.5 text-white rounded-xl font-semibold text-base disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center justify-center gap-2 ${
                txType === 'income'
                  ? 'bg-green-500 hover:bg-green-600'
                  : 'bg-green-500 hover:bg-green-600'
              }`}
            >
              <Check size={18} />
              {t('save', language)} {txType === 'income' ? getTypeLabel('income') : getTypeLabel('expense')}
            </button>
          </div>
        ) : (
          <div className="space-y-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
            {/* Amount */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                {t('amount', language)}
              </label>
              <div className="relative">
                <span className={`absolute left-3 top-1/2 -translate-y-1/2 font-semibold ${txType === 'income' ? 'text-green-500' : 'text-gray-400'}`}>
                  {txType === 'income' ? '+' : '₹'}
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className={`w-full pl-7 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none bg-white text-gray-900 ${
                    txType === 'income' ? 'focus:border-green-500' : 'focus:border-green-500'
                  }`}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                {t('description', language)}
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  txType === 'income'
                    ? (language === 'ta' ? 'எ.கா: சம்பளம், போனஸ்' : 'e.g., Salary, Bonus, Freelance')
                    : t('description', language)
                }
                className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:border-green-500 focus:outline-none bg-white text-gray-900"
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                max={new Date().toISOString().split('T')[0] > date ? new Date().toISOString().split('T')[0] : date}
                className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:border-green-500 focus:outline-none bg-white text-gray-900"
              />
            </div>

            {/* Category selector */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                {t('category', language)}
              </label>
              <button
                onClick={() => setShowCatPicker(true)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white text-gray-900"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-sm"
                    style={{ backgroundColor: selectedCat.color + '20' }}
                  >
                    {selectedCat.emoji || selectedCat.icon}
                  </span>
                  {getCategoryName(selectedCat as any, language)}
                </span>
                <ChevronDown size={16} className="text-gray-400" />
              </button>
            </div>

            {/* Payment method */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                {t('paymentMethod', language)}
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.keys(PAYMENT_METHODS) as Array<keyof typeof PAYMENT_METHODS>).map((method) => {
                  const isActive = paymentMethod === method;
                  const info = PAYMENT_METHODS[method];
                  return (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`flex flex-col items-center gap-0.5 py-2 px-1 rounded-lg border-2 transition-all ${
                        isActive
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                    >
                      <span className="text-lg">{info.icon}</span>
                      <span className="text-[10px] font-medium text-gray-700 capitalize">{info.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors"
              >
                {t('cancel', language)}
              </button>
              <button
                onClick={handleFormSave}
                className={`flex-1 py-2.5 text-white rounded-xl font-medium text-sm transition-colors shadow-sm flex items-center justify-center gap-1.5 ${
                  txType === 'income' ? 'bg-green-500 hover:bg-green-600' : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                <Plus size={16} />
                {t('save', language)}
              </button>
            </div>
          </div>
        )}

        {/* Full Category Picker Modal */}
        {showCatPicker && (
          <div
            className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center anim-fade-in"
            onClick={() => {
              setShowCatPicker(false);
              setCatSearch('');
            }}
          >
            <div
              className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[85vh] flex flex-col anim-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-gray-900">
                  {txType === 'income' ? (language === 'ta' ? 'வருமான வகை' : 'Income Category') : t('categories', language)}
                </h3>
                <button
                  onClick={() => {
                    setShowCatPicker(false);
                    setCatSearch('');
                  }}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-3">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  placeholder="Search categories..."
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-100 rounded-xl outline-none text-sm focus:bg-gray-50 focus:ring-2 focus:ring-green-500/30 transition-all"
                  autoFocus
                />
              </div>

              {/* Group tabs (hidden when searching) */}
              {!catSearch && (
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar mb-3 -mx-1 px-1 pb-1">
                  {CATEGORY_GROUPS.map((g) => {
                    const isActive = activeGroup === g;
                    const count = COMPREHENSIVE_CATEGORIES.filter(c => c.group === g).length;
                    return (
                      <button
                        key={g}
                        onClick={() => setActiveGroup(g)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                          isActive
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <span>{GROUP_ICONS[g]}</span>
                        <span>{getGroupDisplayName(g, language)}</span>
                        <span className={`text-[10px] ${isActive ? 'text-white/80' : 'text-gray-500'}`}>({count})</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Category grid */}
              <div className="flex-1 overflow-y-auto -mx-1 px-1">
                {filteredCats.length === 0 ? (
                  <div className="text-center py-8 text-sm text-gray-500">
                    No categories match "{catSearch}"
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {filteredCats.map((cat) => {
                      const isSelected = cat.id === category;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setCategory(cat.id);
                            setShowCatPicker(false);
                            setCatSearch('');
                            if (!showForm) setShowForm(true);
                          }}
                          className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all ${
                            isSelected
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                            style={{ backgroundColor: cat.color + '20' }}
                          >
                            {cat.emoji || cat.icon}
                          </div>
                          <span className="text-[10px] font-medium text-gray-700 text-center leading-tight line-clamp-2">
                            {getCategoryName(cat as any, language)}
                          </span>
                          {isSelected && (
                            <Check size={12} className="text-green-600 absolute" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Budget Alert Modal */}
      {pendingAlert && (
        <div
          className="fixed inset-0 z-[70] bg-black/60 flex items-end sm:items-center justify-center anim-fade-in"
          onClick={cancelBudgetOverride}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 anim-slide-up"
            onClick={e => e.stopPropagation()}
          >
            <div className="text-center mb-4">
              <div className="inline-flex w-16 h-16 rounded-full bg-[#0F172A] items-center justify-center mb-2">
                <span className="text-2xl">
                  {pendingAlert.type === 'exceeded' ? '🚨' : '⚠️'}
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                {pendingAlert.type === 'exceeded' ? 'Budget Exceeded' : 'Budget Warning'}
              </h3>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-1">
                {pendingAlert.categoryId} · {pendingAlert.percentAfter.toFixed(0)}% used after this
              </p>
            </div>

            <p className="text-sm text-gray-700 text-center leading-relaxed mb-3">
              {pendingAlert.message}
            </p>

            <div className="bg-gray-50 rounded-xl p-3 mb-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Already spent</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  ₹{pendingAlert.spent.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">This entry</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  + ₹{pendingAlert.newAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex items-center justify-between text-sm">
                <span className="text-gray-700 font-medium">After this</span>
                <span className="font-bold text-[#0F172A] tabular-nums">
                  ₹{pendingAlert.newTotal.toLocaleString('en-IN')} / ₹{pendingAlert.budget.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={cancelBudgetOverride}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium"
              >
                Cancel
              </button>
              <button
                onClick={confirmBudgetOverride}
                className="flex-[2] py-3 bg-[#0F172A] text-white rounded-xl font-bold flex items-center justify-center gap-2"
              >
                {pendingAlert.type === 'exceeded' ? '⚠️ Save anyway' : '✓ Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
