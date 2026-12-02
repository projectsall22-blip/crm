/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#4F46E5',
          light:   '#EEF2FF',
          dark:    '#3730A3',
          deeper:  '#1E1B4B',
        },
        navy: {
          50:  '#EEF2FF', 100: '#E0E7FF', 200: '#C7D2FE',
          300: '#A5B4FC', 400: '#818CF8', 500: '#6366F1',
          600: '#4F46E5', 700: '#4338CA', 800: '#3730A3',
          900: '#312E81', 950: '#1E1B4B',
        },
        primary:   '#4F46E5',
        success:   '#10B981',
        danger:    '#EF4444',
        warning:   '#F59E0B',
        info:      '#3B82F6',
        purple:    '#8B5CF6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        xl:  '0.875rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'card':        '0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04)',
        'card-hover':  '0 8px 24px rgba(79,70,229,.14)',
        'card-glow':   '0 8px 32px rgba(79,70,229,.18)',
        'sidebar':     '2px 0 8px rgba(30,27,75,.18)',
        'modal':       '0 25px 60px rgba(0,0,0,.22)',
        'btn-primary': '0 2px 8px rgba(79,70,229,.35)',
        'btn-success': '0 2px 8px rgba(16,185,129,.30)',
        'btn-danger':  '0 2px 8px rgba(239,68,68,.30)',
        'kpi':         '0 4px 20px rgba(79,70,229,.12)',
        'notification':'0 8px 32px rgba(0,0,0,.14)',
        'glass':       '0 8px 32px rgba(31,38,135,.12)',
        'inner-glow':  'inset 0 1px 0 rgba(255,255,255,.15)',
      },
      screens: {
        sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px',
      },
      keyframes: {
        'fade-up': {
          '0%':   { opacity:'0', transform:'translateY(8px)' },
          '100%': { opacity:'1', transform:'translateY(0)'   },
        },
        'slide-down': {
          '0%':   { opacity:'0', transform:'translateY(-8px) scale(.97)' },
          '100%': { opacity:'1', transform:'translateY(0) scale(1)'      },
        },
        'slide-in-right': {
          '0%':   { opacity:'0', transform:'translateX(16px)' },
          '100%': { opacity:'1', transform:'translateX(0)'    },
        },
        'bounce-in': {
          '0%':   { transform:'scale(.6)',  opacity:'0' },
          '60%':  { transform:'scale(1.05)',opacity:'1' },
          '100%': { transform:'scale(1)',   opacity:'1' },
        },
        'count-up': {
          '0%':   { opacity:'0', transform:'translateY(6px)' },
          '100%': { opacity:'1', transform:'translateY(0)'   },
        },
        'pulse-dot': {
          '0%,100%': { opacity:'1', transform:'scale(1)'    },
          '50%':     { opacity:'.5',transform:'scale(1.3)'  },
        },
        'shimmer': {
          '0%':   { backgroundPosition:'-200% 0' },
          '100%': { backgroundPosition:'200% 0'  },
        },
      },
      animation: {
        'fade-up':        'fade-up .2s ease-out both',
        'slide-down':     'slide-down .18s ease-out both',
        'slide-in-right': 'slide-in-right .22s ease-out both',
        'bounce-in':      'bounce-in .3s ease-out both',
        'count-up':       'count-up .4s ease-out both',
        'pulse-dot':      'pulse-dot 1.5s ease-in-out infinite',
        'shimmer':        'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};
