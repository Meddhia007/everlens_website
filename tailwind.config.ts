import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './context/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // DNA Weddings Dark Cinema Luxury Palette
        ink: {
          DEFAULT: '#090C0E',
          2: '#111619',
          3: '#182024',
          charcoal: '#1E272C',
        },

        cream: {
          DEFAULT: '#F4F7F8',
          50: '#FFFFFF',
          100: '#F4F7F8',
          200: '#DCE3E6',
          300: '#BCC7CC',
          deep: '#141B1F',
        },
        teal: {
          DEFAULT: '#01A8B5',
          glow: 'rgba(1, 168, 181, 0.45)',
          50: '#ECFAFB',
          100: '#CEF3F6',
          200: '#9EE7ED',
          300: '#5FD5DF',
          400: '#1CC0CD',
          500: '#01A8B5',
          600: '#018F9A',
          700: '#01747D',
          800: '#025961',
          900: '#034248',
        },
        gray: {
          DEFAULT: '#7A7D7E',
          muted: '#7A7D7E',
        },
        salmon: {
          DEFAULT: '#C56852',
        },
        amber: {
          DEFAULT: '#E5A93C',
          400: '#E5A93C',
          500: '#D99828',
        },
      },
      fontFamily: {
        serif: ["'Playfair Display'", 'Georgia', 'serif'],
        display: ["'Playfair Display'", 'Georgia', 'serif'],
        sans: ["'Manrope'", '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        body: ["'Manrope'", '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        script: ["'Yellowtail'", "'Beau Rivage'", 'cursive'],
      },

      boxShadow: {
        soft: '0 4px 20px -2px rgba(17, 68, 77, 0.06)',
        elevated: '0 12px 32px -4px rgba(17, 68, 77, 0.1)',
        modal: '0 24px 64px -12px rgba(7, 32, 37, 0.35)',
      },
      borderRadius: {
        none: '0px',
        xs: '8px',
        sm: '8px',
        DEFAULT: '8px',
        md: '8px',
        lg: '8px',
        xl: '14px',
        '2xl': '14px',
        '3xl': '20px',
        full: '9999px',
        button: '8px',
        card: '14px',
        modal: '14px',
        hero: '20px',
      },
    },
  },
  plugins: [],
};

export default config;
