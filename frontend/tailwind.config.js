/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        /* ── Core palette ── */
        brand: {
          DEFAULT: '#2563EB',   // Professional blue — primary actions
          light:   '#EFF6FF',   // Blue-50 — tints
          dark:    '#1D4ED8',   // Blue-700 — hover
          deeper:  '#1E3A5F',   // Deep navy — sidebar
        },
        navy: {
          50:  '#F0F4FF',
          100: '#E0E9FF',
          200: '#C2D3FF',
          300: '#93B3FF',
          400: '#6B90FF',
          500: '#3B6EF5',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E3A8A',
          900: '#1E2F6B',
          950: '#0F1B3D',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          subtle:  '#F8FAFC',
          muted:   '#F1F5F9',
          border:  '#E2E8F0',
        },
        /* Named aliases */
        primary:   '#2563EB',
        success:   '#16A34A',
        danger:    '#DC2626',
        warning:   '#D97706',
        info:      '#0284C7',
        purple:    '#7C3AED',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
        xs:    ['0.75rem', { lineHeight: '1.125rem' }],
        sm:    ['0.8125rem', { lineHeight: '1.25rem' }],
        base:  ['0.875rem', { lineHeight: '1.375rem' }],
        lg:    ['1rem',     { lineHeight: '1.5rem'   }],
        xl:    ['1.125rem', { lineHeight: '1.625rem' }],
        '2xl': ['1.25rem',  { lineHeight: '1.75rem'  }],
      },
      borderRadius: {
        sm:    '0.25rem',
        DEFAULT:'0.375rem',
        md:    '0.375rem',
        lg:    '0.5rem',
        xl:    '0.625rem',
        '2xl': '0.75rem',
        '3xl': '1rem',
      },
      boxShadow: {
        'xs':   '0 1px 2px 0 rgba(0,0,0,.04)',
        'sm':   '0 1px 3px 0 rgba(0,0,0,.06), 0 1px 2px -1px rgba(0,0,0,.04)',
        DEFAULT:'0 2px 6px 0 rgba(0,0,0,.07), 0 1px 3px -1px rgba(0,0,0,.05)',
        'md':   '0 4px 10px -1px rgba(0,0,0,.08), 0 2px 4px -2px rgba(0,0,0,.04)',
        'lg':   '0 8px 20px -3px rgba(0,0,0,.08), 0 4px 8px -4px rgba(0,0,0,.04)',
        'card': '0 1px 3px 0 rgba(0,0,0,.05), 0 1px 2px -1px rgba(0,0,0,.03)',
        'card-hover': '0 3px 10px 0 rgba(0,0,0,.08)',
        'sidebar': '1px 0 0 0 rgba(0,0,0,.12)',
        'topbar':  '0 1px 0 0 #E2E8F0',
        'modal':   '0 20px 50px -10px rgba(0,0,0,.18), 0 8px 20px -8px rgba(0,0,0,.12)',
        'dropdown':'0 6px 20px -2px rgba(0,0,0,.12), 0 2px 8px -2px rgba(0,0,0,.08)',
        'notification': '0 8px 24px rgba(0,0,0,.12)',
        'kpi':     '0 1px 3px rgba(0,0,0,.05)',
        'btn-primary': '0 1px 3px rgba(37,99,235,.30)',
        'inner':   'inset 0 1px 2px 0 rgba(0,0,0,.04)',
      },
      screens: {
        sm:   '640px',
        md:   '768px',
        lg:   '1024px',
        xl:   '1280px',
        '2xl':'1536px',
      },
      spacing: {
        '4.5': '1.125rem',
        '13':  '3.25rem',
        '15':  '3.75rem',
        '18':  '4.5rem',
      },
      keyframes: {
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(5px)' },
          '100%': { opacity: '1', transform: 'translateY(0)'   },
        },
        'slide-down': {
          '0%':   { opacity: '0', transform: 'translateY(-6px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0)    scale(1)'    },
        },
        'slide-in-right': {
          '0%':   { opacity: '0', transform: 'translateX(14px)' },
          '100%': { opacity: '1', transform: 'translateX(0)'    },
        },
        'bounce-in': {
          '0%':   { transform: 'scale(0.7)', opacity: '0' },
          '60%':  { transform: 'scale(1.05)',opacity: '1' },
          '100%': { transform: 'scale(1)',   opacity: '1' },
        },
        'count-up': {
          '0%':   { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)'   },
        },
        'pulse-dot': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)'   },
          '50%':      { opacity: '.5',transform: 'scale(1.25)'},
        },
        'shimmer': {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0'  },
        },
      },
      animation: {
        'fade-up':        'fade-up .18s ease-out both',
        'slide-down':     'slide-down .16s ease-out both',
        'slide-in-right': 'slide-in-right .2s ease-out both',
        'bounce-in':      'bounce-in .28s ease-out both',
        'count-up':       'count-up .35s ease-out both',
        'pulse-dot':      'pulse-dot 1.6s ease-in-out infinite',
        'shimmer':        'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};
