/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  safelist: [
    'from-sky-400', 'to-blue-600',
    'from-teal-400', 'to-emerald-600',
    'from-emerald-400', 'to-green-600',
    'from-amber-400', 'to-orange-500',
    'from-rose-400', 'to-red-600',
  ],
  theme: { extend: {} },
  plugins: [],
}