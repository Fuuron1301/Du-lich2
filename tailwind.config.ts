import type {Config} from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ecfeff',
          100: '#cffafe',
          500: '#0891b2',
          600: '#0e7490',
          700: '#155e75',
          900: '#164e63'
        },
        sand: '#fff7ed'
      },
      boxShadow: {
        soft: '0 24px 80px rgba(15, 23, 42, 0.10)'
      }
    }
  },
  plugins: []
};

export default config;
