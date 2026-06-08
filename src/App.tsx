// Quick Expense - Main App
// India-first expense tracker with Personal + Full Income (Business) modes

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Home, List, BarChart3, Settings as SettingsIcon, Plus, Sparkles, TrendingUp, Users, Wallet, CalendarDays, CreditCard, Package, FileText, Calculator, Bell, Grid3x3 } from 'lucide-react';
import { AppSettings, Expense, AppMode } from './types';
import { RecurringExpense } from './components/RecurringExpenses';
import {
  getExpenses, getSettings, getDailySummary, getCurrentMonthSummary,
  saveSettings, isLandingSeen, setLandingSeen, isOnboardingComplete,
  setOnboardingComplete, addExpense
} from './utils/storage';
import { ExpenseInput } from './components/ExpenseInput';
import { ExpenseList } from './components/ExpenseList';
import { Dashboard } from './components/Dashboard';
import { Settings } from './components/Settings';
import { GreetingBanner } from './components/GreetingBanner';
import { LandingPage } from './components/LandingPage';
import { MonthlySpotlight } from './components/MonthlySpotlight';
import { Onboarding } from './components/Onboarding';
import { ModeSelection } from './components/ModeSelection';
import { RecurringExpenses } from './components/RecurringExpenses';
import { TrendsInsights } from './components/TrendsInsights';
import { BusinessDashboard } from './components/BusinessDashboard';
import { CustomerLedger } from './components/CustomerLedger';
import { PettyCashTab } from './components/PettyCashTab';
import { Loans } from './components/Loans';
import { CalendarView } from './components/CalendarView';
import { ChequeRegister, InventoryTab, DailyCashReport, GSTEstimate } from './components/BusinessExtras';
import { SubBudgets, ReceiptCapture, CustomerReminders } from './components/SubBudgets';
import { AddBudgetModal } from './components/AddBudgetModal';
import { RUVALogoHorizontal } from './components/RUVALogo';
import { t, Language } from './utils/translations';
import { applyTheme, applyDirectionToRoot } from './utils/rtl';

type Tab = 'home' | 'expenses' | 'reports' | 'trends' | 'calendar' | 'loans' | 'cheques' | 'inventory' | 'gst' | 'reminders' | 'customers' | 'petty' | 'recurring' | 'more' | 'daily' | 'settings';

function MoreTile({ icon: Icon, title, desc, onClick, color }: any) {
  return (
    <button onClick={onClick} className="p-3 bg-white border border-gray-200 rounded-xl text-left hover:border-gray-300 hover:shadow-sm transition-all">
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center mb-2`}>
        <Icon size={18} className="text-white" />
      </div>
      <p className="text-sm font-semibold text-gray-900">{title}</p>
      <p className="text-[10px] text-gray-500">{desc}</p>
    </button>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [recurring, setRecurring] = useState<RecurringExpense[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    language: 'en',
    currency: 'INR',
    theme: 'light',
    showAds: false,
    userName: '',
    appMode: 'personal',
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLanding, setShowLanding] = useState(!isLandingSeen());
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showModeSelection, setShowModeSelection] = useState(false);
  const [showSpotlight, setShowSpotlight] = useState(false);
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [showReceiptFor, setShowReceiptFor] = useState<string | null>(null);
  const [pendingExpenseDate, setPendingExpenseDate] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Load data on mount
  useEffect(() => {
    const loadedSettings = getSettings();
    setSettings(loadedSettings);

    const loadedExpenses = getExpenses();
    setExpenses(loadedExpenses);

    try {
      const stored = localStorage.getItem('expense_tracker_recurring');
      if (stored) {
        setRecurring(JSON.parse(stored));
      } else {
        const sample: RecurringExpense[] = [
          { id: 'r1', categoryId: 'rent', amount: 15000, description: 'Monthly Rent', frequency: 'monthly', dayOfMonth: 1, enabled: true, nextDue: getNextMonthlyDue(1) },
          { id: 'r2', categoryId: 'eb-bill', amount: 2500, description: 'Electricity Bill', frequency: 'monthly', dayOfMonth: 15, enabled: true, nextDue: getNextMonthlyDue(15) },
          { id: 'r3', categoryId: 'internet-bill', amount: 999, description: 'WiFi Recharge', frequency: 'monthly', dayOfMonth: 5, enabled: true, nextDue: getNextMonthlyDue(5) },
        ];
        setRecurring(sample);
        localStorage.setItem('expense_tracker_recurring', JSON.stringify(sample));
      }
    } catch {}

    // Onboarding flow: Landing -> Onboarding (name) -> ModeSelection (if user reaches)
    if (!isOnboardingComplete() && isLandingSeen()) {
      setShowOnboarding(true);
    }

    const today = new Date();
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    if (today.getDate() === lastDay && loadedExpenses.length > 0) {
      const lastShown = localStorage.getItem('spotlight_last_shown');
      const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      if (lastShown !== currentMonth) {
        setShowSpotlight(true);
        localStorage.setItem('spotlight_last_shown', currentMonth);
      }
    }
  }, []);

  function getNextMonthlyDue(dayOfMonth: number): string {
    const today = new Date();
    let next = new Date(today.getFullYear(), today.getMonth(), dayOfMonth);
    if (next < today) {
      next = new Date(today.getFullYear(), today.getMonth() + 1, dayOfMonth);
    }
    return next.toISOString().split('T')[0];
  }

  const refreshData = useCallback(() => {
    setExpenses(getExpenses());
    setRefreshKey((prev) => prev + 1);
  }, []);

  const handleSettingsChange = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleGetStarted = () => {
    setLandingSeen();
    setShowLanding(false);
    if (!isOnboardingComplete()) {
      setShowOnboarding(true);
    }
  };

  // Onboarding step 1: name -> step 2: mode selection
  const handleOnboardingComplete = (data: { language: string; currency: string; userName: string }) => {
    const newSettings: AppSettings = {
      ...settings,
      language: data.language as Language,
      currency: data.currency,
      userName: data.userName,
    };
    setSettings(newSettings);
    saveSettings(newSettings);
    // Don't mark complete yet - go to mode selection
    setShowOnboarding(false);
    setShowModeSelection(true);
  };

  // Onboarding step 2: mode selection (final)
  const handleModeSelected = (mode: AppMode, businessType?: any, businessData?: any) => {
    const newSettings: AppSettings = {
      ...settings,
      appMode: mode,
      businessType: businessType,
      businessName: businessData?.businessName,
      openingCash: businessData?.openingCash || 0,
      openingUpi: businessData?.openingUpi || 0,
    };
    setSettings(newSettings);
    saveSettings(newSettings);
    setOnboardingComplete();
    setShowModeSelection(false);
  };

  const handleLogRecurring = (rec: RecurringExpense) => {
    const expense: Expense = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
      amount: rec.amount,
      description: rec.description,
      category: rec.categoryId,
      date: new Date().toISOString().split('T')[0],
      timestamp: Date.now(),
      paymentMethod: 'upi',
      type: 'expense',
    };
    addExpense(expense);
    refreshData();
  };

  const dailySummary = useMemo(() => getDailySummary(new Date()), [refreshKey]);
  const monthlySummary = useMemo(() => getCurrentMonthSummary(), [refreshKey]);

  useEffect(() => {
    applyTheme(settings.theme);
    applyDirectionToRoot(settings.language);
  }, [settings.theme, settings.language]);

  // Show landing
  if (showLanding) {
    return (
      <LandingPage
        language={settings.language}
        onGetStarted={handleGetStarted}
        onLanguageChange={(lang) => {
          const newSettings = { ...settings, language: lang };
          setSettings(newSettings);
          saveSettings(newSettings);
        }}
      />
    );
  }

  // Show onboarding (name entry)
  if (showOnboarding) {
    return (
      <Onboarding
        onComplete={handleOnboardingComplete}
        initialLanguage={settings.language}
      />
    );
  }

  // Show mode selection
  if (showModeSelection) {
    return (
      <ModeSelection
        onSelect={handleModeSelected}
        language={settings.language}
        userName={settings.userName || ''}
      />
    );
  }

  const isBusinessMode = settings.appMode === 'business';

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="space-y-5">
            <GreetingBanner
              settings={settings}
              language={settings.language}
              isBusinessMode={isBusinessMode}
            />
            {isBusinessMode ? (
              <BusinessDashboard
                dailySummary={dailySummary}
                monthlySummary={monthlySummary}
                language={settings.language}
                currencyCode={settings.currency}
                businessType={settings.businessType}
                businessName={settings.businessName}
                openingCash={settings.openingCash}
                onAddCustomer={() => setActiveTab('customers')}
                onAddPettyCash={() => setActiveTab('petty')}
              />
            ) : (
              <Dashboard
                dailySummary={dailySummary}
                monthlySummary={monthlySummary}
                language={settings.language}
                currencyCode={settings.currency}
                monthlyBudget={settings.monthlyBudget}
                expenses={expenses}
                onOpenMoreTab={() => setActiveTab('more')}
                refreshKey={refreshKey}
              />
            )}
            <button
              onClick={() => setShowAddModal(true)}
              className={`w-full py-4 text-white rounded-2xl font-semibold text-base shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${
                isBusinessMode
                  ? 'bg-gradient-to-r from-violet-500 to-purple-600 shadow-violet-500/30'
                  : 'bg-gradient-to-r from-green-500 to-emerald-600 shadow-green-500/30'
              }`}
            >
              <Plus size={20} />
              {t('addExpense', settings.language)}
            </button>
            {monthlySummary.total > 0 && (
              <button
                onClick={() => setShowSpotlight(true)}
                className="w-full py-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-amber-800 rounded-2xl font-medium text-sm hover:from-amber-100 hover:to-orange-100 transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles size={16} />
                {settings.language === 'ta' ? 'மாதாந்திர ஸ்பாட்லைட்' :
                 settings.language === 'hi' ? 'मासिक स्पॉटलाइट' :
                 'View Monthly Spotlight'}
              </button>
            )}
          </div>
        );
      case 'expenses':
        return <ExpenseList
          expenses={expenses}
          language={settings.language}
          onRefresh={refreshData}
          onAttachReceipt={(id) => setShowReceiptFor(id)}
        />;
      case 'reports':
        return (
          <Dashboard
            dailySummary={dailySummary}
            monthlySummary={monthlySummary}
            language={settings.language}
            currencyCode={settings.currency}
            monthlyBudget={settings.monthlyBudget}
            expenses={expenses}
            onOpenMoreTab={() => setActiveTab('more')}
            refreshKey={refreshKey}
          />
        );
      case 'trends':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-md">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {t('trends', settings.language)}
                </h2>
                <p className="text-xs text-gray-500">
                  {settings.language === 'ta' ? 'உங்கள் செலவு பழக்கங்கள்' :
                   settings.language === 'hi' ? 'आपकी खर्च आदतें' :
                   'Your spending patterns'}
                </p>
              </div>
            </div>
            <TrendsInsights
              expenses={expenses}
              monthlySummary={monthlySummary}
              language={settings.language}
              currencyCode={settings.currency}
            />
            {expenses.length === 0 && (
              <div className="text-center py-12 px-4">
                <div className="inline-flex w-20 h-20 rounded-full bg-gradient-to-br from-amber-50 to-orange-100 items-center justify-center mb-4">
                  <Sparkles size={36} className="text-amber-500" />
                </div>
                <p className="text-sm text-gray-500">
                  {t('addFirstExpense', settings.language)}
                </p>
              </div>
            )}
          </div>
        );
      case 'calendar':
        return <CalendarView
          expenses={expenses}
          language={settings.language}
          currencyCode={settings.currency}
          onAddExpenseForDate={(date) => {
            setPendingExpenseDate(date);
            setShowAddModal(true);
          }}
        />;
      case 'loans':
        return <Loans
          language={settings.language}
          currencyCode={settings.currency}
          monthlyIncome={monthlySummary.income}
          onEMIAdded={refreshData}
        />;
      case 'cheques':
        return <ChequeRegister language={settings.language} currencyCode={settings.currency} />;
      case 'inventory':
        return <InventoryTab language={settings.language} currencyCode={settings.currency} />;
      case 'gst':
        return <GSTEstimate language={settings.language} currencyCode={settings.currency} />;
      case 'reminders':
        return <CustomerReminders language={settings.language} />;
      case 'daily':
        return <DailyCashReport
          language={settings.language}
          currencyCode={settings.currency}
          openingCash={settings.openingCash || 0}
        />;
      case 'more':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white shadow-md">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">More Tools</h2>
                <p className="text-xs text-gray-500">Extra features for power users</p>
              </div>
            </div>
            {isBusinessMode && (
              <button
                onClick={() => setActiveTab('daily')}
                className="w-full p-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl flex items-center gap-3 hover:from-amber-100 hover:to-orange-100"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <CalendarDays size={20} className="text-white" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Daily Cash Report</p>
                  <p className="text-xs text-gray-500">End-of-day cash summary</p>
                </div>
              </button>
            )}
            <div className="grid grid-cols-2 gap-3">
              {isBusinessMode ? (
                <>
                  <MoreTile icon={CalendarDays} title="Daily Cash Report" desc="End-of-day summary" onClick={() => setActiveTab('daily')} color="from-amber-400 to-orange-500" />
                  <MoreTile icon={CreditCard} title="Loans / EMI" desc="Track EMIs" onClick={() => setActiveTab('loans')} color="from-indigo-400 to-purple-500" />
                  <MoreTile icon={FileText} title="Cheques" desc="Post-dated cheques" onClick={() => setActiveTab('cheques')} color="from-blue-400 to-cyan-500" />
                  <MoreTile icon={Package} title="Inventory" desc="Stock tracking" onClick={() => setActiveTab('inventory')} color="from-emerald-400 to-teal-500" />
                  <MoreTile icon={Calculator} title="GST Estimate" desc="Net GST payable" onClick={() => setActiveTab('gst')} color="from-rose-400 to-pink-500" />
                  <MoreTile icon={Bell} title="Reminders" desc="WhatsApp nudges" onClick={() => setActiveTab('reminders')} color="from-green-400 to-emerald-500" />
                </>
              ) : (
                <>
                  <MoreTile icon={CalendarDays} title="Calendar" desc="When money flows" onClick={() => setActiveTab('calendar')} color="from-blue-400 to-cyan-500" />
                  <MoreTile icon={CreditCard} title="Loans / EMI" desc="Track EMIs" onClick={() => setActiveTab('loans')} color="from-indigo-400 to-purple-500" />
                </>
              )}
            </div>
            {/* Sub-budgets section */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Sub-budgets by category</h3>
              <SubBudgets language={settings.language} currencyCode={settings.currency} expenses={expenses} />
              <button
                onClick={() => setShowAddBudget(true)}
                className="w-full mt-3 py-2 bg-gray-50 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-100"
              >
                + Add category budget
              </button>
            </div>
          </div>
        );
      case 'customers':
        return <CustomerLedger language={settings.language} currencyCode={settings.currency} />;
      case 'petty':
        return <PettyCashTab
          language={settings.language}
          currencyCode={settings.currency}
          openingCash={settings.openingCash}
        />;
      case 'recurring':
        return (
          <RecurringExpenses
            recurring={recurring}
            onLogNow={handleLogRecurring}
            language={settings.language}
            currencyCode={settings.currency}
          />
        );
      case 'settings':
        return (
          <Settings
            settings={settings}
            onSettingsChange={handleSettingsChange}
            language={settings.language}
            onSwitchMode={() => {
              if (confirm(`Switch to ${isBusinessMode ? 'Personal' : 'Business'} mode?`)) {
                const newSettings = { ...settings, appMode: (isBusinessMode ? 'personal' : 'business') as AppMode };
                setSettings(newSettings);
                saveSettings(newSettings);
                setActiveTab('home');
              }
            }}
          />
        );
      default:
        return null;
    }
  };



  const themeBg = settings.theme === 'dark' ? 'bg-gray-950' : 'bg-gray-50';
  const themeText = settings.theme === 'dark' ? 'text-gray-100' : 'text-gray-900';
  const themeHeaderBg = settings.theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const themeNavBg = settings.theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const themeMutedText = settings.theme === 'dark' ? 'text-gray-400' : 'text-gray-500';

  // Bottom nav items - dynamic based on mode
  const navItems: { id: Tab; icon: any; label: any }[] = isBusinessMode
    ? [
        { id: 'home', icon: Home, label: 'home' },
        { id: 'customers', icon: Users, label: 'customers' as any },
        { id: 'petty', icon: Wallet, label: 'petty' as any },
        { id: 'reports', icon: BarChart3, label: 'reports' },
        { id: 'more' as Tab, icon: Grid3x3, label: 'more' as any },
        { id: 'settings', icon: SettingsIcon, label: 'settings' },
      ]
    : [
        { id: 'home', icon: Home, label: 'home' },
        { id: 'expenses', icon: List, label: 'expenses' },
        { id: 'reports', icon: BarChart3, label: 'reports' },
        { id: 'trends', icon: TrendingUp, label: 'trends' },
        { id: 'more' as Tab, icon: Grid3x3, label: 'more' as any },
        { id: 'settings', icon: SettingsIcon, label: 'settings' },
      ];

  return (
    <div className={`min-h-screen ${themeBg} ${themeText}`}>
      <header className={`${themeHeaderBg} border-b sticky top-0 z-20 backdrop-blur-md bg-opacity-90`}>
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            {isBusinessMode && settings.businessName ? (
              <>
                <h2 className={`text-base font-bold truncate ${themeText}`}>
                  {settings.businessName}
                </h2>
                <p className={`text-[11px] truncate ${themeMutedText}`}>
                  RUVA · {settings.appMode === 'business' ? 'Business' : 'Personal'}
                </p>
              </>
            ) : (
              <RUVALogoHorizontal size="sm" />
            )}
            {!isBusinessMode && (
              <p className={`text-[10px] mt-0.5 ${themeMutedText}`}>
                {t('tagline', settings.language)}
              </p>
            )}
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className={`w-10 h-10 rounded-full text-white flex items-center justify-center shadow-md transition-all active:scale-95 bg-ruva-navy`}
            aria-label={t('addExpense', settings.language)}
          >
            <Plus size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-5 pb-28">
        {renderContent()}
      </main>

      <nav className={`fixed bottom-0 left-0 right-0 ${themeNavBg} border-t z-20 safe-bottom backdrop-blur-md bg-opacity-95`}>
        <div className="max-w-lg mx-auto px-2">
          <div className="flex items-center justify-around">
            {navItems.map(({ id, icon: Icon, label }) => {
              const isActive = activeTab === id;
              const activeColor = isBusinessMode ? 'text-violet-600' : 'text-green-600';
              const activeBg = isBusinessMode ? 'bg-violet-100' : 'bg-green-100';
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 transition-colors relative ${
                    isActive
                      ? activeColor
                      : settings.theme === 'dark' ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {isActive && (
                    <span className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full ${isBusinessMode ? 'bg-violet-500' : 'bg-green-500'}`} />
                  )}
                  <Icon size={20} className={isActive ? activeBg : ''} />
                  <span className="text-[10px] font-medium">
                    {id === 'customers' ? 'Customers' :
                     id === 'petty' ? 'Cash' :
                     id === 'more' ? 'More' :
                     id === 'recurring' ? (
                       settings.language === 'ta' ? 'தொடர்' :
                       settings.language === 'hi' ? 'आवर्ती' :
                       'Recurring'
                     ) : t(label as any, settings.language)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {showAddModal && (
        <ExpenseInput
          language={settings.language}
          initialDate={pendingExpenseDate || undefined}
          onSaved={() => {
            refreshData();
            setShowAddModal(false);
            setPendingExpenseDate(null);
          }}
          onClose={() => {
            setShowAddModal(false);
            setPendingExpenseDate(null);
          }}
        />
      )}

      {showSpotlight && (
        <MonthlySpotlight
          summary={monthlySummary}
          language={settings.language}
          currencyCode={settings.currency}
          onClose={() => setShowSpotlight(false)}
        />
      )}

      {showAddBudget && (
        <AddBudgetModal
          language={settings.language}
          currencyCode={settings.currency}
          onClose={() => setShowAddBudget(false)}
          onSaved={() => {
            // Force re-render so the new budget appears in SubBudgets
            setRefreshKey(k => k + 1);
          }}
        />
      )}

      {showReceiptFor && (
        <ReceiptCapture
          expenseId={showReceiptFor}
          onClose={() => setShowReceiptFor(null)}
        />
      )}
    </div>
  );
}

export default App;
