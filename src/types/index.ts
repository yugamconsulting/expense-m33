// Core Types for Quick Expense Tracker

export type TransactionType = 'expense' | 'income';

export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string; // ISO date string (YYYY-MM-DD)
  timestamp: number;
  paymentMethod: 'cash' | 'upi' | 'card' | 'other';
  type: TransactionType; // 'expense' or 'income'
  note?: string;
  isRecurring?: boolean;
}

export interface Category {
  id: string;
  name: string;
  nameTamil?: string;
  nameHindi?: string;
  nameTelugu?: string;
  nameKannada?: string;
  nameMalayalam?: string;
  icon: string;
  color: string;
  isDefault: boolean;
  group?: string;
}

export interface DailySummary {
  date: string;
  total: number;       // expenses only
  income: number;      // income only
  net: number;         // income - total (expenses)
  count: number;
  byCategory: Record<string, number>;
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  total: number;       // expenses only
  income: number;      // income only
  net: number;         // income - total
  count: number;
  dailyAverage: number;
  byCategory: Record<string, number>;
  byPaymentMethod: Record<string, number>;
}

export type AppMode = 'personal' | 'business';
export type BusinessType = 'salaried' | 'freelancer' | 'small-business' | 'student' | 'homemaker' | 'other';

export interface AppSettings {
  language: 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'ml';
  currency: string;
  theme: 'light' | 'dark';
  showAds: boolean;
  userName?: string;
  monthlyBudget?: number;
  // Income module mode
  appMode?: AppMode; // 'personal' (default) or 'business' (full income module)
  businessType?: BusinessType;
  // Business module fields
  businessName?: string;
  gstin?: string; // GST number (optional)
  openingCash?: number; // for petty cash tracking
  openingUpi?: number;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt: number;
}

export interface CreditTransaction {
  id: string;
  customerId: string;
  type: 'credit' | 'payment'; // credit = customer owes more, payment = customer paid
  amount: number;
  description?: string;
  date: string; // ISO date
  timestamp: number;
}

export interface PettyCashEntry {
  id: string;
  type: 'in' | 'out'; // cash in or cash out
  amount: number;
  description: string;
  category?: string;
  date: string;
  timestamp: number;
}

// EMI / Loan tracker
export interface Loan {
  id: string;
  type: 'emi' | 'loan';
  name: string; // e.g., "Home Loan", "Bike EMI"
  lender?: string; // HDFC, SBI, etc.
  totalAmount: number;
  emiAmount: number; // monthly installment
  interestRate?: number; // annual %
  startDate: string; // ISO date
  endDate?: string; // ISO date (optional)
  remainingEMIs?: number; // auto-computed
  categoryId: string; // expense category
  autoDeduct: boolean; // whether to auto-create expense on due date
  paidEMIs?: string[]; // list of "YYYY-MM" months paid
}

// Sub-budget per category
export interface CategoryBudget {
  categoryId: string;
  amount: number;
  period: 'monthly' | 'weekly';
}

// Receipt photo
export interface Receipt {
  id: string;
  expenseId: string;
  dataUrl: string; // base64
  filename?: string;
  timestamp: number;
}

// Customer payment reminder
export interface CustomerReminder {
  id: string;
  customerId: string;
  amount: number;
  dueDate: string;
  message?: string;
  sent: boolean;
  createdAt: number;
}

// Cheque register
export interface Cheque {
  id: string;
  type: 'incoming' | 'outgoing'; // cheque received vs given
  partyName: string; // customer or supplier
  amount: number;
  chequeNumber: string;
  bankName?: string;
  chequeDate: string; // date on cheque
  clearanceDate?: string; // when it cleared
  status: 'pending' | 'cleared' | 'bounced' | 'cancelled';
  notes?: string;
  createdAt: number;
}

// Simple inventory (for business mode)
export interface InventoryItem {
  id: string;
  name: string;
  category?: string;
  unit: string; // pcs, kg, ltr, etc.
  costPrice: number;
  sellingPrice: number;
  stock: number; // current quantity
  lowStockThreshold: number;
  sku?: string;
  createdAt: number;
}

export interface ParsedExpense {
  amount: number;
  description: string;
  category?: string;
  confidence: number;
}

export interface RecurringExpense {
  id: string;
  amount: number;
  description: string;
  category: string;
  paymentMethod: 'cash' | 'upi' | 'card' | 'other';
  frequency: 'daily' | 'weekly' | 'monthly';
  startDate: string;
  lastAdded?: string;
  active: boolean;
}

// Indian-first default categories with multi-language support
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'tea', name: 'Tea', nameTamil: 'டீ', nameHindi: 'चाय', nameTelugu: 'టీ', nameKannada: 'ಚಹಾ', nameMalayalam: 'ചായ', icon: '☕', color: '#D97706', isDefault: true, group: 'food' },
  { id: 'food', name: 'Food', nameTamil: 'உணவு', nameHindi: 'भोजन', nameTelugu: 'ఆహారం', nameKannada: 'ಊಟ', nameMalayalam: 'ഭക്ഷണം', icon: '🍛', color: '#DC2626', isDefault: true, group: 'food' },
  { id: 'petrol', name: 'Petrol', nameTamil: 'பெட்ரோல்', nameHindi: 'पेट्रोल', nameTelugu: 'పెట్రోల్', nameKannada: 'ಪೆಟ್ರೋಲ್', nameMalayalam: 'പെട്രോൾ', icon: '⛽', color: '#7C3AED', isDefault: true, group: 'transport' },
  { id: 'auto', name: 'Auto', nameTamil: 'ஆட்டோ', nameHindi: 'ऑटो', nameTelugu: 'ఆటో', nameKannada: 'ಆಟೋ', nameMalayalam: 'ഓട്ടോ', icon: '🛺', color: '#2563EB', isDefault: true, group: 'transport' },
  { id: 'groceries', name: 'Groceries', nameTamil: 'மளிகை', nameHindi: 'किराना', nameTelugu: 'గ్రాసరీ', nameKannada: 'ಕಿರಾಣಿ', nameMalayalam: 'ഗ്രോസറി', icon: '🛒', color: '#16A34A', isDefault: true, group: 'food' },
  { id: 'rent', name: 'Rent', nameTamil: 'வாடகை', nameHindi: 'किराया', nameTelugu: 'అద్దె', nameKannada: 'ಬಾಡಿಗೆ', nameMalayalam: 'വാടക', icon: '🏠', color: '#0891B2', isDefault: true, group: 'housing' },
  { id: 'eb-bill', name: 'EB Bill', nameTamil: 'மின்சாரம்', nameHindi: 'बिजली बिल', nameTelugu: 'కరెంట్ బిల్లు', nameKannada: 'ವಿದ್ಯುತ್ ಬಿಲ್', nameMalayalam: 'വൈദ്യുതി ബില്ല്', icon: '💡', color: '#FBBF24', isDefault: true, group: 'housing' },
  { id: 'water', name: 'Water Can', nameTamil: 'தண்ணீர்', nameHindi: 'पानी', nameTelugu: 'నీళ్లు', nameKannada: 'ನೀರು', nameMalayalam: 'വെള്ളം', icon: '💧', color: '#0EA5E9', isDefault: true, group: 'food' },
  { id: 'temple', name: 'Temple', nameTamil: 'கோவில்', nameHindi: 'मंदिर', nameTelugu: 'గుడి', nameKannada: 'ದೇವಸ್ಥಾನ', nameMalayalam: 'ക്ഷേത്രം', icon: '🛕', color: '#EC4899', isDefault: true, group: 'religious' },
  { id: 'medical', name: 'Medical', nameTamil: 'மருந்து', nameHindi: 'दवा', nameTelugu: 'ఔషధం', nameKannada: 'ಔಷಧಿ', nameMalayalam: 'മരുന്ന്', icon: '💊', color: '#EF4444', isDefault: true, group: 'health' },
  { id: 'emi', name: 'EMI', nameTamil: 'EMI', nameHindi: 'ईएमआई', nameTelugu: 'ఈఎంఐ', nameKannada: 'ಇಎಂಐ', nameMalayalam: 'ഇഎംഐ', icon: '💳', color: '#6366F1', isDefault: true, group: 'financial' },
  { id: 'salary', name: 'Salary', nameTamil: 'சம்பளம்', nameHindi: 'वेतन', nameTelugu: 'జీతం', nameKannada: 'ಸಂಬಳ', nameMalayalam: 'ശമ്പളം', icon: '💰', color: '#22C55E', isDefault: true, group: 'financial' },
  { id: 'shopping', name: 'Shopping', nameTamil: 'ஷாப்பிங்', nameHindi: 'शॉपिंग', nameTelugu: 'షాపింగ్', nameKannada: 'ಶಾಪಿಂಗ್', nameMalayalam: 'ഷോപ്പിംഗ്', icon: '🛍️', color: '#A855F7', isDefault: true, group: 'shopping' },
  { id: 'entertainment', name: 'Entertainment', nameTamil: 'பொழுதுபோக்கு', nameHindi: 'मनोरंजन', nameTelugu: 'వినోదం', nameKannada: 'ಮನರಂಜನೆ', nameMalayalam: 'വിനോദം', icon: '🎬', color: '#F97316', isDefault: true, group: 'entertainment' },
  { id: 'education', name: 'Education', nameTamil: 'கல்வி', nameHindi: 'शिक्षा', nameTelugu: 'విద్య', nameKannada: 'ಶಿಕ್ಷಣ', nameMalayalam: 'വിദ്യാഭ്യാസം', icon: '📚', color: '#06B6D4', isDefault: true, group: 'education' },
  { id: 'family', name: 'Family', nameTamil: 'குடும்பம்', nameHindi: 'परिवार', nameTelugu: 'కుటుంబం', nameKannada: 'ಕುಟುಂಬ', nameMalayalam: 'കുടുംബം', icon: '👨‍👩‍👧‍👦', color: '#84CC16', isDefault: true, group: 'family' },
  { id: 'internet-bill', name: 'Internet/WiFi', nameTamil: 'இணையம்', nameHindi: 'इंटरनेट', nameTelugu: 'ఇంటర్నెట్', nameKannada: 'ಇಂಟರ್ನೆಟ್', nameMalayalam: 'ഇന്റര്‍നെറ്റ്', icon: '📶', color: '#3B82F6', isDefault: false, group: 'housing' },
  { id: 'mobile-recharge', name: 'Mobile Recharge', nameTamil: 'மொபைல் ரீசார்ஜ்', nameHindi: 'मोबाइल रिचार्ज', nameTelugu: 'మొబైల్ రీచార్జ్', nameKannada: 'ಮೊಬೈಲ್ ರಿಚಾರ್ಜ್', nameMalayalam: 'മൊബൈല്‍ റീചാര്‍ജ്', icon: '📱', color: '#10B981', isDefault: false, group: 'housing' },
  { id: 'ride-sharing', name: 'Ola/Uber', nameTamil: 'ஓலா/உபெர்', nameHindi: 'ओला/उबर', nameTelugu: 'ఓలా/ఉబెర్', nameKannada: 'ಓಲಾ/ಉಬೆರ್', nameMalayalam: 'ഓള/ഉബെര്‍', icon: '🚗', color: '#8B5CF6', isDefault: false, group: 'transport' },
  { id: 'ott', name: 'OTT/Streaming', nameTamil: 'OTT/ஸ்ட்ரீமிங்', nameHindi: 'OTT/स्ट्रीमिंग', nameTelugu: 'OTT/స్ట్రీమింగ్', nameKannada: 'OTT/ಸ್ಟ್ರೀಮಿಂಗ್', nameMalayalam: 'OTT/സ്ട്രീമിംഗ്', icon: '📺', color: '#EC4899', isDefault: false, group: 'entertainment' },
  { id: 'misc', name: 'Miscellaneous', nameTamil: 'பிற', nameHindi: 'विविध', nameTelugu: 'ఇతర', nameKannada: 'ಇತರ', nameMalayalam: 'മറ്റ്', icon: '📦', color: '#6B7280', isDefault: true, group: 'misc' },
];

// Category keywords for auto-detection (Multi-language)
export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  'tea': ['tea', 'காபி', 'coffee', 'chai', 'snacks', 'தின்பண்டம்', 'चाय', 'टी', 'చాయ', 'ಕಾಫಿ', 'ചായ'],
  'food': ['food', 'lunch', 'dinner', 'breakfast', 'meal', 'சாப்பாடு', 'உணவு', 'hotel', 'restaurant', 'खाना', 'भोजन', 'ఆహారం', 'ಊಟ', 'ഭക്ഷണം'],
  'petrol': ['petrol', 'fuel', 'diesel', 'bike', 'vehicle', 'பெட்ரோல்', 'எரிபொருள்', 'पेट्रोल', 'పెట్రోల్', 'ಪೆಟ್ರೋಲ್', 'പെട്രോൾ'],
  'auto': ['auto', 'rickshaw', 'taxi', 'cab', 'ola', 'uber', 'travel', 'ஆட்டோ', 'டாக்ஸி', 'ऑटो', 'ఆటో', 'ಆಟೋ', 'ഓട്ടോ'],
  'groceries': ['grocery', 'vegetables', 'fruits', 'market', 'supermarket', 'மளிகை', 'காய்கறி', 'किराना', 'గ్రాసరీ', 'ಕಿರಾಣಿ', 'ഗ്രോസറി', 'milk', 'curd', 'dairy', 'பால்', 'दूध', 'పాలు', 'ಹಾಲು', 'പാൽ', 'bread', 'eggs', 'atta', 'rice'],
  'rent': ['rent', 'house', 'home', 'வாடகை', 'வீடு', 'किराया', 'అద్దె', 'ಬಾಡಿಗೆ', 'വാടക'],
  'eb-bill': ['eb', 'electricity', 'bill', 'power', 'மின்சாரம்', 'கரண்ட்', 'बिजली', 'కరెంట్', 'ವಿದ್ಯುತ್', 'വൈദ്യുതി'],
  'water': ['water', 'can', 'bottle', 'drinking', 'தண்ணீர்', 'குடிநீர்', 'पानी', 'నీళ్లు', 'ನೀರು', 'വെള്ളം'],
  'internet-bill': ['internet', 'broadband', 'wifi', 'fiber', 'இணையம்', 'इंटरनेट', 'బ్రాడ్‌బ్యాండ్', 'ಇಂಟರ್ನೆಟ್', 'ഇന്റര്‍നെറ്റ്', 'jio', 'airtel'],
  'mobile-recharge': ['mobile', 'recharge', 'phone', 'sim', 'prepaid', 'போன்', 'ரீசார்ஜ்', 'मोबाइल', 'रिचार्ज', 'మొబైల్', 'రిచార్జ్', 'ಮೊಬೈಲ್', 'ರಿಚಾರ್ಜ್', 'മൊബൈല്‍', 'റീചാര്‍ജ്'],
  'ride-sharing': ['ola', 'uber', 'rapido', 'cab', 'ride', 'ओला', 'उबर', 'ఓలా', 'ఉబెర్', 'ಓಲಾ', 'ಉಬೆರ್', 'ഓള', 'ഉബെര്‍'],
  'ott': ['ott', 'netflix', 'prime', 'amazon', 'hotstar', 'sonyliv', 'zee5', 'subscription', 'streaming', 'நெட்ஃபிக்ஸ்', 'ప్రైమ్', 'ನೆಟ್‌ಫ್ಲಿಕ್ಸ್', 'പ്രൈം'],
  'temple': ['temple', 'pooja', 'donation', 'கோவில்', 'பூஜை', 'मंदिर', 'గుడి', 'ದೇವಸ್ಥಾನ', 'ക്ഷേത്രം'],
  'medical': ['medical', 'medicine', 'doctor', 'hospital', 'health', 'மருந்து', 'மருத்துவம்', 'दवा', 'ఔషధం', 'ಔಷಧಿ', 'മരുന്ന്'],
  'emi': ['emi', 'loan', 'installment', 'payment', 'ईएमआई', 'ఈఎంఐ', 'ಇಎಂಐ', 'ഇഎംഐ'],
  'salary': ['salary', 'income', 'payment received', 'சம்பளம்', 'वेतन', 'జీతం', 'ಸಂಬಳ', 'ശമ്പളം'],
  'shopping': ['shopping', 'clothes', 'dress', 'mall', 'ஷாப்பிங்', 'துணி', 'शॉपिंग', 'షాపింగ్', 'ಶಾಪಿಂಗ್', 'ഷോപ്പിംഗ്'],
  'entertainment': ['movie', 'cinema', 'entertainment', 'படம்', 'मनोरंजन', 'వినోదం', 'ಮನರಂಜನೆ', 'വിനോദം'],
  'education': ['education', 'school', 'college', 'fees', 'books', 'கல்வி', 'புத்தகம்', 'शिक्षा', 'విద్య', 'ಶಿಕ್ಷಣ', 'വിദ്യാഭ്യാസം'],
  'family': ['family', 'parents', 'children', 'குடும்பம்', 'परिवार', 'కుటుంబం', 'ಕುಟುಂಬ', 'കുടുംബം'],
  'misc': ['misc', 'other', 'miscellaneous', 'பிற', 'विविध', 'ఇతర', 'ಇತರ', 'മറ്റ്'],
};

// Payment method keywords
export const PAYMENT_KEYWORDS = {
  upi: ['upi', 'gpay', 'phonepe', 'paytm', 'google pay', 'phone pe'],
  card: ['card', 'credit', 'debit', 'swipe'],
  cash: ['cash', 'காசு', 'நேரடி'],
};

// Helper function to get localized category name
export function getCategoryName(category: Category, language: string): string {
  switch (language) {
    case 'ta': return category.nameTamil || category.name;
    case 'hi': return category.nameHindi || category.name;
    case 'te': return category.nameTelugu || category.name;
    case 'kn': return category.nameKannada || category.name;
    case 'ml': return category.nameMalayalam || category.name;
    default: return category.name;
  }
}

// Payment methods display
export const PAYMENT_METHODS = {
  cash: { id: 'cash', name: 'Cash', nameTa: 'பணம்', icon: '💵', color: '#16A34A' },
  upi: { id: 'upi', name: 'UPI', nameTa: 'UPI', icon: '📱', color: '#3B82F6' },
  card: { id: 'card', name: 'Card', nameTa: 'கார்டு', icon: '💳', color: '#A855F7' },
  other: { id: 'other', name: 'Other', nameTa: 'பிற', icon: '📦', color: '#6B7280' },
} as const;
