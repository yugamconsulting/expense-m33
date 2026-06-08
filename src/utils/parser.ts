// Natural Language Parser for Expense Entry
// Supports English and Tamil mixed input

import { ParsedExpense, CATEGORY_KEYWORDS, PAYMENT_KEYWORDS } from '../types';

/**
 * Parse natural language expense entry
 * Examples: "120 tea", "450 petrol", "2500 rent", "80 coffee"
 */
export function parseExpenseInput(input: string): ParsedExpense {
  const trimmed = input.trim().toLowerCase();

  // Extract numbers (supports Indian number formats)
  const numberMatch = trimmed.match(/(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/);

  if (!numberMatch) {
    return {
      amount: 0,
      description: trimmed,
      confidence: 0,
    };
  }

  // Parse amount (remove commas for Indian format)
  const amountStr = numberMatch[1].replace(/,/g, '');
  const amount = parseFloat(amountStr);

  // Remove amount from text to get description
  let description = trimmed.replace(numberMatch[0], '').trim();

  // Remove currency symbols and words
  description = description
    .replace(/₹|rs|rupees|rupee|\$/g, '')
    .trim();

  // Detect category from keywords - search in BOTH description AND original input
  let detectedCategory: string | undefined;
  let maxMatches = 0;

  for (const [categoryId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const descMatches = keywords.filter(keyword =>
      description.includes(keyword.toLowerCase())
    ).length;

    const fullMatches = keywords.filter(keyword =>
      trimmed.includes(keyword.toLowerCase())
    ).length;

    const matches = Math.max(descMatches, fullMatches);

    if (matches > maxMatches) {
      maxMatches = matches;
      detectedCategory = categoryId;
    }
  }

  // Calculate confidence
  const confidence = maxMatches > 0 ? Math.min(0.7 + (maxMatches * 0.1), 1.0) : 0.3;

  if (!detectedCategory) {
    description = description || 'Miscellaneous';
  } else if (!description) {
    description = detectedCategory;
  }

  return {
    amount,
    description: description || 'Expense',
    category: detectedCategory,
    confidence,
  };
}

/**
 * Detect payment method from text
 */
export function detectPaymentMethod(input: string): 'cash' | 'upi' | 'card' | 'other' {
  const lower = input.toLowerCase();

  for (const method of ['upi', 'card', 'cash'] as const) {
    if (PAYMENT_KEYWORDS[method].some(keyword => lower.includes(keyword))) {
      return method;
    }
  }

  return 'cash'; // Default to cash for Indian users
}

/**
 * Format amount for display (Indian format)
 */
export function formatAmount(amount: number, currency: string = '₹'): string {
  if (amount === 0) return `${currency}0`;

  const formatted = amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });

  return `${currency}${formatted}`;
}

/**
 * Parse date from natural language
 */
export function parseDate(input: string): Date {
  const lower = input.toLowerCase();
  const now = new Date();

  if (lower.includes('today') || lower.includes('இன்று')) {
    return now;
  }

  if (lower.includes('yesterday') || lower.includes('நேற்று')) {
    return new Date(now.setDate(now.getDate() - 1));
  }

  const parsed = new Date(input);
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }

  return now;
}
