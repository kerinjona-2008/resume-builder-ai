/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#f8f9fa',
        primary: {
          DEFAULT: '#004ac6',
          container: '#2563eb',
          fixed: '#dbe1ff',
          'fixed-dim': '#b4c5ff',
          on: '#ffffff',
          'on-container': '#eeefff',
        },
        secondary: {
          DEFAULT: '#575e70',
          container: '#d9dff5',
          'on-container': '#5c6274',
          fixed: '#dce2f7',
          'fixed-dim': '#c0c6db',
        },
        tertiary: {
          DEFAULT: '#006242',
          container: '#007d55',
          'on-container': '#bdffdb',
          fixed: '#6ffbbe',
          'fixed-dim': '#4edea3',
        },
        error: {
          DEFAULT: '#ba1a1a',
          container: '#ffdad6',
          'on-container': '#93000a',
        },
        surface: {
          DEFAULT: '#ffffff',
          dim: '#d9dadb',
          bright: '#f8f9fa',
          lowest: '#ffffff',
          low: '#f3f4f5',
          container: '#edeeef',
          high: '#e7e8e9',
          highest: '#e1e3e4',
          variant: '#e1e3e4',
        },
        outline: {
          DEFAULT: '#737686',
          variant: '#c3c6d7',
        },
        charcoal: '#191c1d',
      },
      borderRadius: {
        DEFAULT: '0.25rem', // sm (4px)
        lg: '0.5rem',       // md (8px)
        xl: '0.75rem',      // lg (12px)
        '2xl': '1rem',      // xl (16px)
      },
      spacing: {
        gutter: '24px',
        'margin-mobile': '16px',
        'margin-desktop': '40px',
        unit: '8px',
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        xxl: '48px',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
