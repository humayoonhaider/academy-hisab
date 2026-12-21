/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#070B14', 900: '#0A0F1A', 850: '#0D1424', 800: '#111A2E', 700: '#1B2742' },
        line: 'rgba(255,255,255,0.08)',
        body: '#A7B3C7',
        muted: '#7C8AA5',
        teal: { DEFAULT: '#14B8A6', bright: '#2DD4BF', deep: '#0F766E' },
        gold: { 300: '#E7C87A', 400: '#D9B45B', 500: '#B8933A' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      fontSize: {
        display: ['3.5rem', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '600' }],
        'display-sm': ['2.5rem', { lineHeight: '1.08', letterSpacing: '-0.025em', fontWeight: '600' }],
        h2: ['2.25rem', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '600' }],
        'h2-sm': ['1.875rem', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '600' }],
        h3: ['1.125rem', { lineHeight: '1.4', letterSpacing: '-0.01em', fontWeight: '600' }],
        lead: ['1.125rem', { lineHeight: '1.65' }],
        body: ['1rem', { lineHeight: '1.6' }],
        small: ['0.875rem', { lineHeight: '1.55' }],
        caption: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.08em', fontWeight: '600' }],
      },
      maxWidth: { site: '75rem' },
      boxShadow: {
        panel: '0 1px 2px rgba(0,0,0,.4), 0 16px 40px -24px rgba(0,0,0,.7)',
        pop: '0 24px 64px -24px rgba(0,0,0,.8)',
      },
    },
  },
  plugins: [],
}
