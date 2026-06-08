// TrendsInsights - AI-like insights engine analyzing spending patterns
// Detects: Tuesday spikes, Best day, Month-end forecast, Spending streaks

import React from 'react';
import { TrendingUp, TrendingDown, Award, AlertTriangle, Calendar, Zap } from 'lucide-react';
import { Expense, MonthlySummary } from '../types';
import { formatCurrency } from '../utils/currency';
import { Language } from '../utils/translations';

interface TrendsInsightsProps {
  expenses: Expense[];
  monthlySummary: MonthlySummary;
  language: Language;
  currencyCode: string;
}

interface Insight {
  type: 'positive' | 'warning' | 'neutral' | 'achievement';
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

export function TrendsInsights({ expenses, monthlySummary, language, currencyCode }: TrendsInsightsProps) {
  const insights: Insight[] = [];

  // Calculate daily totals
  const dailyTotals: Record<string, number> = {};
  expenses.forEach(expense => {
    dailyTotals[expense.date] = (dailyTotals[expense.date] || 0) + expense.amount;
  });

  const daysWithData = Object.keys(dailyTotals);
  const avgDaily = monthlySummary.dailyAverage;

  // 1. Find day-of-week patterns
  const dowTotals: Record<number, number[]> = {}; // 0=Sun, 1=Mon, etc.
  expenses.forEach(expense => {
    const date = new Date(expense.date);
    const dow = date.getDay();
    if (!dowTotals[dow]) dowTotals[dow] = [];
    dowTotals[dow].push(expense.amount);
  });

  const dowAverages = Object.entries(dowTotals).map(([dow, amounts]) => ({
    day: parseInt(dow),
    avg: amounts.reduce((a, b) => a + b, 0) / amounts.length,
    count: amounts.length,
  }));

  // Find highest and lowest days
  const highestDay = dowAverages.reduce((max, d) => d.avg > max.avg ? d : max, dowAverages[0]);
  const lowestDay = dowAverages.reduce((min, d) => d.avg < min.avg ? d : min, dowAverages[0]);

  // Day names
  const dayNames = language === 'ta'
    ? ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']
    : language === 'hi'
    ? ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Insight: Tuesday spike
  if (highestDay && highestDay.avg > avgDaily * 1.5 && highestDay.count >= 2) {
    insights.push({
      type: 'warning',
      icon: <AlertTriangle size={20} className="text-orange-500" />,
      title: language === 'ta' ? `${dayNames[highestDay.day]} அதிகரிப்பு` : language === 'hi' ? `${dayNames[highestDay.day]} स्पाइक` : `${dayNames[highestDay.day]} Spike`,
      description: language === 'ta'
        ? `${(highestDay.avg / avgDaily).toFixed(1)}x உங்கள் வழக்கத்தை விட அதிகம்`
        : language === 'hi'
        ? `${(highestDay.avg / avgDaily).toFixed(1)}x आपके सामान्य से अधिक`
        : `${(highestDay.avg / avgDaily).toFixed(1)}x of your usual`,
      color: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800',
    });
  }

  // Insight: Best day
  if (lowestDay && lowestDay.avg < avgDaily * 0.7 && lowestDay.count >= 2) {
    insights.push({
      type: 'positive',
      icon: <Award size={20} className="text-green-500" />,
      title: language === 'ta' ? `சிறந்த நாள்: ${dayNames[lowestDay.day]}` : language === 'hi' ? `सबसे अच्छा दिन: ${dayNames[lowestDay.day]}` : `Best day: ${dayNames[lowestDay.day]}`,
      description: language === 'ta'
        ? `3 மாதங்களில் சிறந்தது`
        : language === 'hi'
        ? `3 महीनों में सबसे अच्छा`
        : `Best in 3 months`,
      color: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
    });
  }

  // Insight: Month-end forecast
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysPassed = today.getDate();
  const daysRemaining = daysInMonth - daysPassed;
  const projectedTotal = monthlySummary.total + (avgDaily * daysRemaining);

  insights.push({
    type: projectedTotal > monthlySummary.total * 1.1 ? 'warning' : 'positive',
    icon: projectedTotal > monthlySummary.total * 1.1
      ? <TrendingUp size={20} className="text-red-500" />
      : <TrendingDown size={20} className="text-green-500" />,
    title: language === 'ta' ? 'மாத இறுதி முன்னறிவிப்பு' : language === 'hi' ? 'महीने के अंत का पूर्वानुमान' : 'Month-End Forecast',
    description: language === 'ta'
      ? `₹${projectedTotal.toFixed(0)} முடிவடையும் என எதிர்பார்க்கப்படுகிறது`
      : language === 'hi'
      ? `₹${projectedTotal.toFixed(0)} पर पहुंचने की उम्मीद है`
      : `At this pace you'll hit ${formatCurrency(projectedTotal, currencyCode)}`,
    color: projectedTotal > monthlySummary.total * 1.1
      ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
      : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
  });

  // Insight: Spending streak
  const sortedDays = daysWithData.sort();
  let maxStreak = 1;
  let currentStreak = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    const prevDate = new Date(sortedDays[i - 1]);
    const currDate = new Date(sortedDays[i]);
    const diffDays = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      currentStreak++;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }

  if (maxStreak >= 3) {
    insights.push({
      type: 'achievement',
      icon: <Zap size={20} className="text-purple-500" />,
      title: language === 'ta' ? `${maxStreak} நாள் தொடர்!` : language === 'hi' ? `${maxStreak} दिन की स्ट्रीक!` : `${maxStreak} Day Streak!`,
      description: language === 'ta' ? 'நிலையான கண்காணிப்பு' : language === 'hi' ? 'लगातार ट्रैकिंग' : 'Consistent tracking',
      color: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800',
    });
  }

  // Insight: Weekend vs Weekday
  let weekendTotal = 0;
  let weekdayTotal = 0;
  let weekendCount = 0;
  let weekdayCount = 0;
  expenses.forEach(expense => {
    const dow = new Date(expense.date).getDay();
    if (dow === 0 || dow === 6) {
      weekendTotal += expense.amount;
      weekendCount++;
    } else {
      weekdayTotal += expense.amount;
      weekdayCount++;
    }
  });
  const weekendAvg = weekendCount > 0 ? weekendTotal / weekendCount : 0;
  const weekdayAvg = weekdayCount > 0 ? weekdayTotal / weekdayCount : 0;

  if (weekendCount >= 2 && weekdayCount >= 2 && weekendAvg > weekdayAvg * 1.3) {
    insights.push({
      type: 'neutral',
      icon: <Calendar size={20} className="text-blue-500" />,
      title: language === 'ta' ? 'வார இறுதி அதிகம்' : language === 'hi' ? 'वीकेंड पर अधिक' : 'Weekend Spender',
      description: language === 'ta'
        ? `வார இறுதியில் ${((weekendAvg / weekdayAvg) * 100 - 100).toFixed(0)}% அதிகம்`
        : language === 'hi'
        ? `वीकेंड पर ${((weekendAvg / weekdayAvg) * 100 - 100).toFixed(0)}% अधिक`
        : `${((weekendAvg / weekdayAvg) * 100 - 100).toFixed(0)}% more on weekends`,
      color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
    });
  }

  if (insights.length === 0) {
    return (
      <div className="text-center py-8 px-4">
        <div className="inline-flex w-16 h-16 rounded-full bg-gradient-to-br from-purple-50 to-pink-50 items-center justify-center mb-3">
          <TrendingUp size={28} className="text-purple-400" />
        </div>
        <p className="text-sm text-gray-500">
          {language === 'ta' ? 'நுண்ணறிவுகளுக்கு கூடுதல் தரவு தேவை' : language === 'hi' ? 'अंतर्दृष्टि के लिए अधिक डेटा चाहिए' : 'Need more data for insights'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {insights.map((insight, idx) => (
        <div
          key={idx}
          className={`${insight.color} border rounded-2xl p-4 flex items-start gap-3`}
        >
          <div className="flex-shrink-0 mt-0.5">{insight.icon}</div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
              {insight.title}
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">
              {insight.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
