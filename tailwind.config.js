/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50:'#eef7f2',100:'#d7ecdf',500:'#12805c',600:'#0b6e4f',700:'#095c42',900:'#0e2a20' },
        wa: '#25d366',
      },
    },
  },
  plugins: [],
}
