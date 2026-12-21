/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // White theme: ink = page/panel surfaces, navy = heading text
        ink: { 950: '#0B1B33', 900: '#F7FAFC', 850: '#FFFFFF', 800: '#F1F5F9', 700: '#E2E8F0' },
        navy: '#0B1B33',
        line: 'rgba(15,23,42,0.09)',
        body: '#475569',
        muted: '#64748B',
        teal: { DEFAULT: '#0D9488', bright: '#0F766E', deep: '#115E59' },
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
        panel: '0 1px 2px rgba(15,23,42,.05), 0 12px 32px -12px rgba(15,23,42,.14), 0 32px 64px -32px rgba(15,23,42,.18)',
        pop: '0 2px 4px rgba(15,23,42,.08), 0 24px 48px -16px rgba(11,27,51,.28), 0 48px 96px -40px rgba(11,27,51,.35)',
      },
    },
  },
  plugins: [],
}
