// Budget Ring - Visual progress indicator for monthly budget

interface BudgetRingProps {
  percentage: number; // 0 to 1+
  size?: number;
  strokeWidth?: number;
  overBudget?: boolean;
}

export function BudgetRing({ percentage, size = 120, strokeWidth = 12, overBudget = false }: BudgetRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const capped = Math.min(percentage, 1);
  const offset = circumference - capped * circumference;

  const color = overBudget ? '#EF4444' : percentage > 0.85 ? '#F59E0B' : '#22C55E';
  const gradientId = `budget-ring-${overBudget ? 'over' : 'ok'}`;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity={0.7} />
            <stop offset="100%" stopColor={color} stopOpacity={1} />
          </linearGradient>
        </defs>
        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-gray-100"
        />
        {/* Progress ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-bold text-gray-900 tabular-nums">
          {Math.round(percentage * 100)}%
        </span>
        <span className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">
          {overBudget ? 'over' : 'used'}
        </span>
      </div>
    </div>
  );
}
