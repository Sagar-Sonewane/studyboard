/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7ff',
          100: '#ebf0fe',
          200: '#d6e0fd',
          500: '#3655FF',
          600: '#2444EE',
          700: '#1D38CC',
        },
        surface: {
          50: '#fcfcfc',
          100: '#f7f7f8',
          200: '#f0f0f2',
          800: '#18181b',
          900: '#09090b',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#f59e0b',
          600: '#d97706',
        },
        // StudyBoard Design System Tokens
        paper: '#F8F7F2',
        ink: '#15162B',
        'deep-ink': '#0D1025',
        blue: {
          DEFAULT: '#3655FF',
          hover: '#2444EE',
          light: '#EAF0FF',
          tint: '#DCE3FF',
        },
        yellow: {
          DEFAULT: '#FFDB35',
          light: '#FFF4AD',
          tint: '#FFF3C2',
        },
        mint: '#CFF5E5',
        lavender: '#E7E5FF',
        coral: {
          DEFAULT: '#FF7464',
          tint: '#FFDAD5',
        },
        graphite: '#52566B',
        'subtle-border': '#DCDDE5',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        handwritten: ['"Caveat"', 'cursive'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'hard': '4px 4px 0px #15162B',
        'hard-sm': '2px 2px 0px #15162B',
        'hard-md': '5px 5px 0px #15162B',
        'hard-lg': '6px 6px 0px #15162B',
        'hard-xl': '8px 8px 0px #15162B',
      },
      borderWidth: {
        '0.5': '0.5px',
      },
      borderRadius: {
        'card': '16px',
      },
    },
  },
  plugins: [],
};
