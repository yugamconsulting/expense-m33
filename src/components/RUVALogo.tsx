// RUVA Logo - Brand mark + wordmark
// Matches the official RUVA brand: flowing handwritten "R" with elegant loop
// + bold "RUVA" wordmark below
// Default: predominantly white logo on RUVA Navy (#0F172A) background

interface RUVALogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  showWordmark?: boolean;
  variant?: 'on-navy' | 'on-white';
  className?: string;
}

const sizeMap = {
  sm:   { container: 32,  markScale: 0.7,  wordSize: 'text-sm'  },
  md:   { container: 40,  markScale: 0.7,  wordSize: 'text-lg'  },
  lg:   { container: 64,  markScale: 0.7,  wordSize: 'text-2xl' },
  xl:   { container: 96,  markScale: 0.7,  wordSize: 'text-4xl' },
  hero: { container: 140, markScale: 0.7,  wordSize: 'text-6xl' },
};

/**
 * Full RUVA logo: handwritten "R" mark + bold wordmark (stacked)
 * - Default (variant="on-navy"): white logo on RUVA Navy #0F172A
 * - variant="on-white": navy logo on white
 */
export function RUVALogo({ size = 'md', showWordmark = true, variant = 'on-navy', className = '' }: RUVALogoProps) {
  const s = sizeMap[size];
  const isNavy = variant === 'on-navy';
  const logoColor = isNavy ? '#FFFFFF' : '#0F172A';
  const bgClass = isNavy ? 'ruva-logo-bg' : 'bg-white border border-gray-200';
  const textClass = isNavy ? 'text-white' : 'text-[#0F172A]';

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
      {/* The handwritten "R" mark */}
      <div
        className={`${bgClass} rounded-2xl flex items-center justify-center shadow-md`}
        style={{ width: s.container, height: s.container }}
      >
        <RMark color={logoColor} size={s.container * s.markScale} />
      </div>

      {/* Wordmark "RUVA" */}
      {showWordmark && (
        <span
          className={`font-extrabold ${textClass} ${s.wordSize}`}
          style={{
            letterSpacing: '0.25em',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
          }}
        >
          RUVA
        </span>
      )}
    </div>
  );
}

/**
 * Horizontal lockup: mark + wordmark side by side (for headers/nav)
 */
export function RUVALogoHorizontal({ size = 'md', variant = 'on-navy', className = '' }: Omit<RUVALogoProps, 'showWordmark'>) {
  const s = sizeMap[size];
  const isNavy = variant === 'on-navy';
  const logoColor = isNavy ? '#FFFFFF' : '#0F172A';
  const bgClass = isNavy ? 'ruva-logo-bg' : 'bg-white border border-gray-200';
  const textClass = isNavy ? 'text-white' : 'text-[#0F172A]';

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div
        className={`${bgClass} rounded-xl flex items-center justify-center flex-shrink-0`}
        style={{ width: s.container, height: s.container }}
      >
        <RMark color={logoColor} size={s.container * s.markScale} />
      </div>
      <span
        className={`font-extrabold ${textClass} ${s.wordSize}`}
        style={{
          letterSpacing: '0.22em',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        RUVA
      </span>
    </div>
  );
}

/**
 * Just the R mark in a square (for favicons / app icons / compact spaces)
 */
export function RUVAMark({ size = 32, variant = 'on-navy', className = '' }: { size?: number; variant?: 'on-navy' | 'on-white'; className?: string }) {
  const isNavy = variant === 'on-navy';
  const logoColor = isNavy ? '#FFFFFF' : '#0F172A';
  const bgClass = isNavy ? 'ruva-logo-bg' : 'bg-white border border-gray-200';

  return (
    <div
      className={`${bgClass} rounded-xl flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <RMark color={logoColor} size={size * 0.7} />
    </div>
  );
}

// Internal: the handwritten "R" mark as SVG
function RMark({ color, size }: { color: string; size: number }) {
  return (
    <svg
      viewBox="0 0 200 160"
      width={size}
      height={size * 0.8}
      fill="none"
      aria-label="RUVA"
    >
      <g stroke={color} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* The main cursive R: top loop + descending stroke + flowing tail */}
        <path d="
          M 56 88
          C 50 64 64 38 88 32
          C 112 26 136 36 142 56
          C 145 72 132 84 116 86
          C 100 88 88 82 80 72
          C 76 80 72 92 70 106
          C 68 122 70 138 74 148
          C 76 152 80 154 84 152
        " />
        {/* Decorative entry curl at top-left */}
        <path d="
          M 56 88
          C 48 84 40 84 38 90
          C 37 94 39 97 44 96
        " />
        {/* Flowing tail / leg of the R extending down-right */}
        <path d="
          M 116 86
          C 124 92 132 102 140 114
          C 148 126 156 138 162 146
          C 165 150 168 152 170 152
        " />
      </g>
    </svg>
  );
}
