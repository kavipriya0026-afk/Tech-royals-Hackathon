/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        campus: {
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          border: '#E2E8F0',
          ink: '#0F172A',
          muted: '#64748B',
          primary: '#4F46E5',
          primaryHover: '#4338CA',
        },
        status: {
          available: '#10B981',
          booked: '#F43F5E',
          maintenance: '#F59E0B',
          conflict: '#E11D48',
        },
      },
      borderRadius: {
        card: '12px',
        control: '8px',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 1px 3px 0 rgba(15, 23, 42, 0.06)',
        cardHover: '0 4px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 6px -1px rgba(15, 23, 42, 0.04)',
        drawer: '-8px 0 28px -6px rgba(15, 23, 42, 0.14)',
        modal: '0 20px 44px -12px rgba(15, 23, 42, 0.22)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0.6' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
        slideInRight: 'slideInRight 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        slideInUp: 'slideInUp 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        fadeIn: 'fadeIn 150ms ease-out',
      },
    },
  },
  plugins: [],
};
