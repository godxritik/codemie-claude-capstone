/** @type {import('tailwindcss').Config} */
// TIME-30: themeable shades read CSS variables defined in src/index.css (dark in :root, light under
// html[data-theme="light"]); every other shade keeps its fixed hex value.
const v = (name) => `rgb(var(--tt-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Brand palette: #EFE8DD (cream), #76ABAE (teal), #303841 (charcoal), #FF5722 (orange).
      // `brand` is teal everywhere (buttons, focus rings, the primary "work" chip). `slate` is
      // overridden to the cream/charcoal pair for all theme background/text/surface classes, so
      // every existing `bg-slate-*`/`text-slate-*` usage repaints without touching each file.
      // `rose`/`amber`/`emerald` are overridden too so danger/warning/success banners and the
      // health/break/general chips stay inside this palette. `sky`/`violet`/`pink`/`fuchsia` are
      // only given values where categoryMeta.js or the decorative blobs still reference them.
      colors: {
        white: v('white'),
        brand: {
          50: '#f0f6f6',
          100: '#dceaea',
          200: '#bcd8d9',
          300: v('brand-300'),
          400: v('brand-400'),
          500: '#76ABAE',
          600: '#5f9094',
          700: '#4c747a',
          800: '#3a5a60',
          900: '#2a4347',
        },
        slate: {
          50: v('slate-50'),
          100: v('slate-100'),
          200: v('slate-200'),
          300: v('slate-300'),
          400: v('slate-400'),
          500: v('slate-500'),
          600: v('slate-600'),
          700: v('slate-700'),
          800: v('slate-800'),
          900: v('slate-900'),
          950: v('slate-950'),
        },
        rose: {
          200: v('rose-200'),
          300: v('rose-300'),
          400: '#ff7a4d',
          500: '#FF5722',
          600: '#e6481a',
        },
        amber: {
          200: v('amber-200'),
          300: v('amber-300'),
          400: '#ff9c5c',
          500: '#ff7a33',
        },
        emerald: {
          200: v('emerald-200'),
          300: v('emerald-300'),
          400: '#aecfd0',
          500: '#9cc5c7',
        },
        sky: {
          300: v('sky-300'),
          400: '#8bb9bb',
          500: '#76ABAE',
        },
        violet: {
          300: v('violet-300'),
          400: '#5f9094',
          500: '#4c747a',
        },
        pink: {
          300: v('pink-300'),
          400: '#ffb499',
          500: '#ff9c7a',
        },
        fuchsia: {
          600: '#ff8a4d',
        },
      },
      keyframes: {
        blob: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -40px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.95)' },
        },
        'fade-in': {
          '0%': { opacity: 0, transform: 'translateY(4px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        'congrats-in': {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          '60%': { opacity: '1' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'congrats-fade': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'icon-pop': {
          '0%': { opacity: '0', transform: 'scale(0.6)' },
          '60%': { opacity: '1', transform: 'scale(1.12)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'shimmer-sweep': {
          '0%': { opacity: '0', transform: 'translateX(-100%)' },
          '30%': { opacity: '1' },
          '100%': { opacity: '0', transform: 'translateX(100%)' },
        },
      },
      animation: {
        blob: 'blob 18s infinite ease-in-out',
        'fade-in': 'fade-in 0.2s ease-out',
        'congrats-in': 'congrats-in 520ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'congrats-fade': 'congrats-fade 300ms ease-out both',
        'icon-pop': 'icon-pop 600ms cubic-bezier(0.22, 1, 0.36, 1) 150ms both',
        'shimmer-sweep': 'shimmer-sweep 1000ms ease-in-out 400ms both',
      },
    },
  },
  plugins: [],
};
