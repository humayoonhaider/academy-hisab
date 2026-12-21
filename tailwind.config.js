/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#030B16', 900: '#061222', 850: '#08182e', 800: '#0a1f3a', 700: '#0e2a4d' },
        ice: { 50: '#f2f8ff', 100: '#e2eefc', 200: '#c3d9f2', 300: '#93b8dd', 400: '#5f8ab5', 500: '#3d648c' },
        aqua: { 300: '#67e8f9', 400: '#22d3ee', 500: '#06b6d4' },
        mint: { 300: '#5eead4', 400: '#2dd4bf', 500: '#14b8a6' },
        gold: { 300: '#f6d58a', 400: '#e9bc55', 500: '#d4a017' },
        wa: '#25d366',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        glass: '0 24px 60px -24px rgba(0,0,0,.75), inset 0 1px 0 rgba(255,255,255,.06)',
        glow: '0 0 0 1px rgba(34,211,238,.25), 0 18px 50px -18px rgba(6,182,212,.55)',
        card3d: '0 40px 80px -30px rgba(0,0,0,.85), 0 0 60px -20px rgba(20,184,166,.45)',
      },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0) rotate(-1.2deg)' }, '50%': { transform: 'translateY(-12px) rotate(.6deg)' } },
        spinSlow: { to: { transform: 'rotate(360deg)' } },
        spinRev: { to: { transform: 'rotate(-360deg)' } },
        rise: { from: { opacity: '0', transform: 'translateY(18px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        pulseDot: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.35' } },
      },
      animation: {
        floaty: 'floaty 7s ease-in-out infinite',
        'spin-slow': 'spinSlow 46s linear infinite',
        'spin-rev': 'spinRev 64s linear infinite',
        rise: 'rise .8s cubic-bezier(.22,1,.36,1) both',
        shimmer: 'shimmer 5s linear infinite',
        'pulse-dot': 'pulseDot 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
