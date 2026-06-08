// RTL (Right-to-Left) handling and theme utilities

export function applyTheme(theme: 'light' | 'dark'): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function applyDirectionToRoot(language: string): void {
  const root = document.documentElement;
  // None of our supported languages are RTL, but reserved for future Arabic/Urdu support
  const rtlLanguages = ['ar', 'ur', 'he', 'fa'];
  const isRtl = rtlLanguages.includes(language);
  root.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
  root.setAttribute('lang', language);
}
