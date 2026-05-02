/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      colors: {
        cream: {
          50:  '#FDFCFA',
          100: '#FAF8F4',
          200: '#F4F0E8',
          300: '#EAE4D8',
        },
        ink: {
          950: '#0A0A0B',
          900: '#111113',
          800: '#1C1C1F',
          700: '#28282D',
          600: '#36363D',
          500: '#52525B',
          400: '#71717A',
          300: '#A1A1AA',
          200: '#D4D4D8',
          100: '#F4F4F5',
        },
        amber: {
          50:  '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        coral: {
          400: '#FB7185',
          500: '#F43F5E',
        },
        sage: {
          400: '#4ADE80',
          500: '#22C55E',
        },
        sky: {
          400: '#38BDF8',
          500: '#0EA5E9',
        }
      },
      animation: {
        'fade-up':    'fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in':    'fadeIn 0.4s ease forwards',
        'scale-in':   'scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) forwards',
        'slide-right':'slideRight 0.5s cubic-bezier(0.16,1,0.3,1) forwards',
        'shimmer':    'shimmer 2s linear infinite',
        'float':      'float 8s ease-in-out infinite',
        'spin-slow':  'spin 8s linear infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
      },
      keyframes: {
        fadeUp:    { from: { opacity:0, transform:'translateY(24px)' }, to: { opacity:1, transform:'translateY(0)' } },
        fadeIn:    { from: { opacity:0 }, to: { opacity:1 } },
        scaleIn:   { from: { opacity:0, transform:'scale(0.94)' }, to: { opacity:1, transform:'scale(1)' } },
        slideRight:{ from: { opacity:0, transform:'translateX(-20px)' }, to: { opacity:1, transform:'translateX(0)' } },
        shimmer:   { '0%':{ backgroundPosition:'-200% 0' }, '100%':{ backgroundPosition:'200% 0' } },
        float:     { '0%,100%':{ transform:'translateY(0)' }, '50%':{ transform:'translateY(-12px)' } },
        pulseSoft: { '0%,100%':{ opacity:0.4 }, '50%':{ opacity:0.8 } },
      },
    },
  },
  plugins: [],
}
