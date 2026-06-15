/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Fraunces"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      letterSpacing: {
        editorial: '-0.02em',
      },
      colors: {
        ivory: {
          50: '#FBF8F3',
          100: '#F6F1E9',
          200: '#EDE5D7',
          300: '#DCD0BB',
        },
        blush: {
          50: '#FBF1ED',
          100: '#F5DDD3',
          200: '#EDC4B5',
          300: '#DEA191',
          400: '#C97F6D',
          500: '#A85A4A',
        },
        rose: {
          gold: '#C89B8C',
          deep: '#9C5F53',
        },
        mauve: {
          50: '#F4ECEC',
          100: '#E6D5D5',
          200: '#C9A8A8',
          300: '#A47979',
          400: '#7B4A47',
          500: '#5C3433',
          600: '#3F2322',
        },
        champagne: {
          50: '#FAF4E8',
          100: '#F2E7CD',
          200: '#E5D1A6',
          300: '#C9B281',
        },
        graphite: {
          50: '#F5F4F2',
          100: '#E6E4E0',
          200: '#C8C5BE',
          300: '#9C988E',
          400: '#6F6B62',
          500: '#535048',
          600: '#3F3C36',
          700: '#2E2C27',
          800: '#1F1D19',
          900: '#141310',
        },
        noir: {
          DEFAULT: '#1A1714',
          soft: '#211D19',
        },
      },
      boxShadow: {
        soft: '0 14px 36px -22px rgba(31, 29, 25, 0.20)',
        card: '0 30px 80px -38px rgba(31, 29, 25, 0.28)',
        ring: '0 0 0 1px rgba(31, 29, 25, 0.06), 0 36px 90px -42px rgba(31, 29, 25, 0.35)',
        glow: '0 0 0 1px rgba(200, 155, 140, 0.18), 0 18px 48px -18px rgba(124, 74, 71, 0.32)',
        inset: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.6)',
      },
      backgroundImage: {
        'radial-blush': 'radial-gradient(60% 50% at 50% 0%, rgba(228,178,162,0.35), transparent 70%)',
        'radial-champagne': 'radial-gradient(circle at 20% 20%, rgba(242,231,205,0.55), transparent 60%)',
        'radial-mauve': 'radial-gradient(circle at 80% 30%, rgba(123, 74, 71, 0.18), transparent 60%)',
        'gradient-noir': 'linear-gradient(135deg, #1A1714 0%, #2E2C27 100%)',
        grain:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.06 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.22,0.61,0.36,1) both',
        'fade-in': 'fadeIn 0.5s ease-out both',
        'float-slow': 'float 8s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        marquee: 'marquee 40s linear infinite',
        'border-glow': 'borderGlow 5s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(14px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        borderGlow: {
          '0%,100%': { opacity: 0.4 },
          '50%': { opacity: 0.9 },
        },
      },
    },
  },
  plugins: [],
};
