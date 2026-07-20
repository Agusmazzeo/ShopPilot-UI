/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#2d6cb5',
          dark: '#1a3a5c',
          light: '#4a8fd4',
          hover: '#2560a0',
          foreground: '#ffffff',
        },
        accent: {
          DEFAULT: '#2d6cb5',
          blue: '#2d6cb5',
          cyan: '#0ea5e9',
          light: '#eff6ff',
        },
        surface: {
          DEFAULT: '#ffffff',
          2: '#f0f2f5',
          3: '#e8ecf1',
        },
        text: {
          dark: '#0f1e30',
          medium: '#4a6080',
          light: '#8a9db8',
        },
        status: {
          success: '#1a7a4a',
          warning: '#b45309',
          danger: '#c0392b',
          info: '#2d6cb5',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 1px)',
        sm: 'calc(var(--radius) - 2px)',
      },
      boxShadow: {
        sm: '0 1px 3px rgba(15,30,48,.06), 0 1px 2px rgba(15,30,48,.04)',
        md: '0 4px 12px rgba(15,30,48,.08), 0 2px 4px rgba(15,30,48,.04)',
        lg: '0 8px 24px rgba(15,30,48,.10), 0 4px 8px rgba(15,30,48,.06)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
