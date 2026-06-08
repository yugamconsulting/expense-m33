// Local Storage Manager for Offline-First Architecture
// No cloud sync required - fully offline

import {
  Expense, Category, AppSettings, DailySummary, MonthlySummary,
  Customer, CreditTransaction, PettyCashEntry, Loan, CategoryBudget,
  Receipt, Cheque, InventoryItem
} from '../types';

const STORAGE_KEYS = {
  EXPENSES: 'expense_tracker_expenses',
  CATEGORIES: 'expense_tracker_categories',
  SETTINGS: 'expense_tracker_settings',
  ONBOARDING: 'quick_expense_onboarding',
  ONBOARDING_DONE: 'quick_expense_onboarding_done',
  LANDING_DONE: 'quick_expense_landing_done',
  CUSTOMERS: 'expense_tracker_customers',
  CREDIT_TX: 'expense_tracker_credit_transactions',
  PETTY_CASH: 'expense_tracker_petty_cash',
};

// Customer / Credit ledger functions
export function getCustomers(): Customer[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

export function saveCustomers(customers: Customer[]): void {
  localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
}

export function addCustomer(customer: Customer): Customer[] {
  const list = getCustomers();
  list.unshift(customer);
  saveCustomers(list);
  return list;
}

export function deleteCustomer(id: string): Customer[] {
  const list = getCustomers().filter(c => c.id !== id);
  saveCustomers(list);
  // Also remove all their credit transactions
  const txList = getCreditTransactions().filter(tx => tx.customerId !== id);
  localStorage.setItem(STORAGE_KEYS.CREDIT_TX, JSON.stringify(txList));
  return list;
}

export function getCreditTransactions(): CreditTransaction[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CREDIT_TX);
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

export function addCreditTransaction(tx: CreditTransaction): CreditTransaction[] {
  const list = getCreditTransactions();
  list.unshift(tx);
  localStorage.setItem(STORAGE_KEYS.CREDIT_TX, JSON.stringify(list));
  return list;
}

export function deleteCreditTransaction(id: string): CreditTransaction[] {
  const list = getCreditTransactions().filter(t => t.id !== id);
  localStorage.setItem(STORAGE_KEYS.CREDIT_TX, JSON.stringify(list));
  return list;
}

// Compute net balance for a customer (positive = they owe you, negative = you owe them)
export function getCustomerBalance(customerId: string): number {
  const txs = getCreditTransactions().filter(t => t.customerId === customerId);
  return txs.reduce((bal, tx) => {
    return bal + (tx.type === 'credit' ? tx.amount : -tx.amount);
  }, 0);
}

export function getAllCustomerBalances(): Record<string, number> {
  const txs = getCreditTransactions();
  const balances: Record<string, number> = {};
  txs.forEach(tx => {
    balances[tx.customerId] = (balances[tx.customerId] || 0) + (tx.type === 'credit' ? tx.amount : -tx.amount);
  });
  return balances;
}

// Petty cash
export function getPettyCashEntries(): PettyCashEntry[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PETTY_CASH);
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

export function addPettyCashEntry(entry: PettyCashEntry): PettyCashEntry[] {
  const list = getPettyCashEntries();
  list.unshift(entry);
  localStorage.setItem(STORAGE_KEYS.PETTY_CASH, JSON.stringify(list));
  return list;
}

export function getPettyCashBalance(): number {
  return getPettyCashEntries().reduce((bal, e) => {
    return bal + (e.type === 'in' ? e.amount : -e.amount);
  }, 0);
}

// ============ LOANS / EMI ============
export function getLoans(): Loan[] {
  try {
    const data = localStorage.getItem('expense_tracker_loans');
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

export function saveLoans(loans: Loan[]): void {
  localStorage.setItem('expense_tracker_loans', JSON.stringify(loans));
}

export function addLoan(loan: Loan): Loan[] {
  const list = getLoans();
  list.unshift(loan);
  saveLoans(list);
  return list;
}

export function deleteLoan(id: string): Loan[] {
  const list = getLoans().filter(l => l.id !== id);
  saveLoans(list);
  return list;
}

export function markLoanEMIPaid(loanId: string, monthKey: string): Loan[] {
  const list = getLoans();
  const idx = list.findIndex(l => l.id === loanId);
  if (idx >= 0) {
    list[idx].paidEMIs = [...(list[idx].paidEMIs || []), monthKey];
    saveLoans(list);
  }
  return list;
}

// Get total monthly EMI commitment
export function getTotalMonthlyEMI(): number {
  return getLoans()
    .filter(l => l.autoDeduct)
    .reduce((sum, l) => sum + l.emiAmount, 0);
}

// ============ CATEGORY BUDGETS ============
export function getCategoryBudgets(): CategoryBudget[] {
  try {
    const data = localStorage.getItem('expense_tracker_category_budgets');
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

// Total monthly budget = sum of all per-category budgets
export function getTotalMonthlyBudget(): number {
  return getCategoryBudgets()
    .filter(b => b.period === 'monthly' || !b.period)
    .reduce((sum, b) => sum + (b.amount || 0), 0);
}

// Get per-category spent this month
export function getMonthlySpendByCategory(): Record<string, number> {
  const now = new Date();
  const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const out: Record<string, number> = {};
  const items = getExpenses().filter(e => e.date.startsWith(monthStr) && (e.type || 'expense') === 'expense');
  items.forEach(e => { out[e.category] = (out[e.category] || 0) + e.amount; });
  return out;
}

// Get a category's remaining budget (can be negative if over)
export function getCategoryBudgetRemaining(categoryId: string): number {
  const list = getCategoryBudgets();
  const b = list.find(x => x.categoryId === categoryId);
  if (!b) return Infinity; // no budget = no limit
  const spent = getMonthlySpendByCategory()[categoryId] || 0;
  return b.amount - spent;
}

export function saveCategoryBudgets(budgets: CategoryBudget[]): void {
  localStorage.setItem('expense_tracker_category_budgets', JSON.stringify(budgets));
}

export function setCategoryBudget(categoryId: string, amount: number, period: 'monthly' | 'weekly' = 'monthly'): CategoryBudget[] {
  const list = getCategoryBudgets();
  const idx = list.findIndex(b => b.categoryId === categoryId);
  if (idx >= 0) {
    if (amount <= 0) {
      list.splice(idx, 1);
    } else {
      list[idx] = { categoryId, amount, period };
    }
  } else if (amount > 0) {
    list.push({ categoryId, amount, period });
  }
  saveCategoryBudgets(list);
  return list;
}

// ============ RECEIPTS ============
export function getReceipts(): Receipt[] {
  try {
    const data = localStorage.getItem('expense_tracker_receipts');
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

export function saveReceipts(receipts: Receipt[]): void {
  localStorage.setItem('expense_tracker_receipts', JSON.stringify(receipts));
}

export function addReceipt(receipt: Receipt): Receipt[] {
  const list = getReceipts();
  list.unshift(receipt);
  saveReceipts(list);
  return list;
}

export function getReceiptsForExpense(expenseId: string): Receipt[] {
  return getReceipts().filter(r => r.expenseId === expenseId);
}

// ============ CHEQUES ============
export function getCheques(): Cheque[] {
  try {
    const data = localStorage.getItem('expense_tracker_cheques');
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

export function saveCheques(cheques: Cheque[]): void {
  localStorage.setItem('expense_tracker_cheques', JSON.stringify(cheques));
}

export function addCheque(cheque: Cheque): Cheque[] {
  const list = getCheques();
  list.unshift(cheque);
  saveCheques(list);
  return list;
}

export function updateChequeStatus(id: string, status: Cheque['status'], clearanceDate?: string): Cheque[] {
  const list = getCheques();
  const idx = list.findIndex(c => c.id === id);
  if (idx >= 0) {
    list[idx].status = status;
    if (clearanceDate) list[idx].clearanceDate = clearanceDate;
    saveCheques(list);
  }
  return list;
}

export function deleteCheque(id: string): Cheque[] {
  const list = getCheques().filter(c => c.id !== id);
  saveCheques(list);
  return list;
}

// ============ INVENTORY ============
export function getInventory(): InventoryItem[] {
  try {
    const data = localStorage.getItem('expense_tracker_inventory');
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

export function saveInventory(items: InventoryItem[]): void {
  localStorage.setItem('expense_tracker_inventory', JSON.stringify(items));
}

export function addInventoryItem(item: InventoryItem): InventoryItem[] {
  const list = getInventory();
  list.unshift(item);
  saveInventory(list);
  return list;
}

export function updateInventoryStock(id: string, delta: number): InventoryItem[] {
  const list = getInventory();
  const idx = list.findIndex(i => i.id === id);
  if (idx >= 0) {
    list[idx].stock = Math.max(0, list[idx].stock + delta);
    saveInventory(list);
  }
  return list;
}

export function deleteInventoryItem(id: string): InventoryItem[] {
  const list = getInventory().filter(i => i.id !== id);
  saveInventory(list);
  return list;
}

// ============ MONTH KEY HELPER ============
export function getCurrentMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getExpenses(): Expense[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading expenses:', error);
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  } catch (error) {
    console.error('Error saving expenses:', error);
  }
}

export function addExpense(expense: Expense): Expense[] {
  const expenses = getExpenses();
  // Backfill type for legacy records (default to expense)
  if (!expense.type) expense.type = 'expense';
  expenses.unshift(expense);
  saveExpenses(expenses);
  return expenses;
}

export function updateExpense(id: string, updates: Partial<Expense>): Expense[] {
  const expenses = getExpenses();
  const idx = expenses.findIndex(e => e.id === id);
  if (idx >= 0) {
    expenses[idx] = { ...expenses[idx], ...updates };
    saveExpenses(expenses);
  }
  return expenses;
}

export function deleteExpense(id: string): Expense[] {
  const expenses = getExpenses();
  const filtered = expenses.filter(e => e.id !== id);
  saveExpenses(filtered);
  return filtered;
}

export function getCategories(): Category[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading categories:', error);
    return [];
  }
}

export function saveCategories(categories: Category[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  } catch (error) {
    console.error('Error saving categories:', error);
  }
}

export function getSettings(): AppSettings {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) {
      return {
        language: 'en',
        currency: 'INR',
        theme: 'light',
        showAds: false,
        userName: '',
      };
    }
    const settings = JSON.parse(data);
    if (!settings.userName) settings.userName = '';
    return settings;
  } catch (error) {
    console.error('Error loading settings:', error);
    return {
      language: 'en',
      currency: 'INR',
      theme: 'light',
      showAds: false,
      userName: '',
    };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

export function getUserName(settings: AppSettings): string {
  if (settings.userName && settings.userName.trim()) {
    return settings.userName.trim();
  }
  return '';
}

export function getPersonalizedGreeting(settings: AppSettings, language: string): string {
  const hour = new Date().getHours();
  const userName = getUserName(settings);
  let greeting: string;

  if (language === 'ta') {
    if (hour < 12) greeting = 'காலை வணக்கம்';
    else if (hour < 17) greeting = 'மதிய வணக்கம்';
    else if (hour < 21) greeting = 'மாலை வணக்கம்';
    else greeting = 'இரவு வணக்கம்';
  } else {
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 17) greeting = 'Good afternoon';
    else if (hour < 21) greeting = 'Good evening';
    else greeting = 'Good night';
  }

  return userName ? `${greeting}, ${userName}` : greeting;
}

/**
 * Get daily summary for a specific date
 * Separates expenses from income
 */
/**
 * Compute 50/30/20 budget split from total income
 * 50% needs, 30% wants, 20% savings
 */
export function getBudgetSplit(income: number) {
  return {
    needs: income * 0.5,
    wants: income * 0.3,
    savings: income * 0.2,
  };
}

/**
 * Compute save rate (income - expenses) / income
 */
export function getSaveRate(income: number, expenses: number): number {
  if (income <= 0) return 0;
  return Math.max(0, (income - expenses) / income);
}

/**
 * Get profit breakdown by category for business mode
 * (income minus related business expenses)
 */
export function getProfitByCategory(year: number, month: number) {
  const all = getExpenses();
  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
  const items = all.filter(e => e.date.startsWith(monthStr));
  const byCategory: Record<string, { income: number; expense: number; profit: number }> = {};
  items.forEach(e => {
    if (!byCategory[e.category]) byCategory[e.category] = { income: 0, expense: 0, profit: 0 };
    if (e.type === 'income') byCategory[e.category].income += e.amount;
    else byCategory[e.category].expense += e.amount;
    byCategory[e.category].profit = byCategory[e.category].income - byCategory[e.category].expense;
  });
  return byCategory;
}

export function getDailySummary(date: Date = new Date()): DailySummary {
  const all = getExpenses();
  const dateStr = date.toISOString().split('T')[0];
  const dayItems = all.filter(e => e.date === dateStr);
  const dayExpenses = dayItems.filter(e => (e.type || 'expense') === 'expense');
  const dayIncome = dayItems.filter(e => e.type === 'income');
  const total = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
  const income = dayIncome.reduce((sum, e) => sum + e.amount, 0);
  const byCategory: Record<string, number> = {};
  dayExpenses.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  });
  return { date: dateStr, total, income, net: income - total, count: dayItems.length, byCategory };
}

/**
 * Get monthly summary
 * Separates expenses from income
 */
export function getMonthlySummary(year: number, month: number): MonthlySummary {
  const all = getExpenses();
  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthItems = all.filter(e => e.date.startsWith(monthStr));
  const monthExpenses = monthItems.filter(e => (e.type || 'expense') === 'expense');
  const monthIncome = monthItems.filter(e => e.type === 'income');
  const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const income = monthIncome.reduce((sum, e) => sum + e.amount, 0);
  const byCategory: Record<string, number> = {};
  const byPaymentMethod: Record<string, number> = {};
  monthExpenses.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    byPaymentMethod[e.paymentMethod] = (byPaymentMethod[e.paymentMethod] || 0) + e.amount;
  });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysPassed = Math.max(1, Math.min(new Date().getDate(), daysInMonth));

  return {
    month: monthStr,
    total,
    income,
    net: income - total,
    count: monthItems.length,
    dailyAverage: daysPassed > 0 ? total / daysPassed : 0,
    byCategory,
    byPaymentMethod,
  };
}

export function getCurrentMonthSummary(): MonthlySummary {
  const now = new Date();
  return getMonthlySummary(now.getFullYear(), now.getMonth());
}

/**
 * Onboarding state management
 */
export function isOnboardingComplete(): boolean {
  return localStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE) === 'true';
}

export function setOnboardingComplete(): void {
  localStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true');
}

export function isLandingSeen(): boolean {
  return localStorage.getItem(STORAGE_KEYS.LANDING_DONE) === 'true';
}

export function setLandingSeen(): void {
  localStorage.setItem(STORAGE_KEYS.LANDING_DONE, 'true');
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEYS.EXPENSES);
  localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  localStorage.removeItem(STORAGE_KEYS.ONBOARDING);
  localStorage.removeItem(STORAGE_KEYS.ONBOARDING_DONE);
  localStorage.removeItem(STORAGE_KEYS.LANDING_DONE);
}

export function factoryReset(): void {
  localStorage.clear();
  window.location.reload();
}

export function exportData(): string {
  const data = {
    expenses: getExpenses(),
    categories: getCategories(),
    settings: getSettings(),
    exportedAt: new Date().toISOString(),
    version: '1.0.0',
  };
  return JSON.stringify(data, null, 2);
}

export function importData(json: string): boolean {
  try {
    const data = JSON.parse(json);
    if (!data || typeof data !== 'object') {
      console.error('Invalid data format: expected object');
      return false;
    }
    if (data.expenses) {
      if (!Array.isArray(data.expenses)) {
        console.error('Invalid expenses: expected array');
        return false;
      }
      const validExpenses = data.expenses.filter((e: any) =>
        e && typeof e === 'object' &&
        typeof e.id === 'string' &&
        typeof e.amount === 'number' &&
        typeof e.date === 'string' &&
        typeof e.description === 'string' &&
        typeof e.category === 'string'
      );
      saveExpenses(validExpenses);
    }
    if (data.categories) {
      if (!Array.isArray(data.categories)) return false;
      saveCategories(data.categories);
    }
    if (data.settings) {
      if (typeof data.settings !== 'object') return false;
      saveSettings(data.settings);
    }
    return true;
  } catch (error) {
    console.error('Error importing data:', error);
    return false;
  }
}
