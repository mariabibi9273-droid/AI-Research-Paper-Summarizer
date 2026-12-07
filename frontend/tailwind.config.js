/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        litlens: {
          sidebar: '#151428',      // deep navy sidebar
          main: '#1f1e38',         // main dark background
          card: '#ffffff',         // card background
          cardBorder: '#e4e4f7',   // subtle card border
          primary: '#6d28d9',      // violet accent
          primaryHover: '#5b21b6',
          primaryBg: 'rgba(109, 40, 217, 0.12)',
          textDark: '#0f172a',
          textMuted: '#6b7280',
          textOnDark: '#e2e8f0',
          borderDark: '#334155',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        pill: '20px',
        btn: '10px',
      },
      boxShadow: {
        card: '0 4px 20px -4px rgba(2, 6, 23, 0.08), 0 1px 3px 0 rgba(2, 6, 23, 0.06)',
        sidebar: '4px 0 12px -4px rgba(2, 6, 23, 0.15)',
      },
    },
  },
  plugins: [],
}
