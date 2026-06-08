// Calendar helper utilities

export interface CalendarDay {
  date: string; // YYYY-MM-DD
  day: number;
  month: number; // 0-11
  year: number;
  isToday: boolean;
  isFuture: boolean;
  isPast: boolean;
  expenses: any[];
  income: any[];
  totalExpense: number;
  totalIncome: number;
  net: number;
}

export function getCalendarMonth(year: number, month: number, expenses: any[]): CalendarDay[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay(); // 0 = Sunday
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days: CalendarDay[] = [];

  // Previous month padding
  for (let i = 0; i < startDayOfWeek; i++) {
    const d = new Date(year, month, -(startDayOfWeek - 1 - i));
    days.push({
      date: d.toISOString().split('T')[0],
      day: d.getDate(),
      month: d.getMonth(),
      year: d.getFullYear(),
      isToday: false,
      isFuture: d > today,
      isPast: d < today,
      expenses: [],
      income: [],
      totalExpense: 0,
      totalIncome: 0,
      net: 0,
    });
  }

  // Current month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateStr = date.toISOString().split('T')[0];
    const dayExpenses = expenses.filter(e => e.date === dateStr && (e.type || 'expense') === 'expense');
    const dayIncome = expenses.filter(e => e.date === dateStr && e.type === 'income');
    const totalExpense = dayExpenses.reduce((s, e) => s + e.amount, 0);
    const totalIncome = dayIncome.reduce((s, e) => s + e.amount, 0);

    days.push({
      date: dateStr,
      day,
      month,
      year,
      isToday: date.getTime() === today.getTime(),
      isFuture: date > today,
      isPast: date < today,
      expenses: dayExpenses,
      income: dayIncome,
      totalExpense,
      totalIncome,
      net: totalIncome - totalExpense,
    });
  }

  return days;
}

export function getMonthName(month: number, language: 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'ml' = 'en'): string {
  const names: Record<string, string[]> = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ta: ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'],
    hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
    te: ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జులై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'],
    kn: ['ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್'],
    ml: ['ജനുവരി', 'ഫെബ്രുവരി', 'മാർച്ച്', 'ഏപ്രിൽ', 'മേയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗസ്റ്റ്', 'സെപ്റ്റംബർ', 'ഒക്ടോബർ', 'നവംബർ', 'ഡിസംബർ'],
  };
  return (names[language] || names.en)[month];
}

export function getWeekDayNames(language: 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'ml' = 'en'): string[] {
  const names: Record<string, string[]> = {
    en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    ta: ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'],
    hi: ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'],
    te: ['ఆ', 'సో', 'మ', 'బు', 'గు', 'శు', 'శ'],
    kn: ['ಭಾ', 'ಸೋ', 'ಮಂ', 'ಬು', 'ಗು', 'ಶು', 'ಶ'],
    ml: ['ഞാ', '�ി', 'ചെ', 'ബു', 'വ്യാ', 'വെ', 'ശ'],
  };
  return names[language] || names.en;
}
