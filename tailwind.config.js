/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        'heading': ['var(--font-bree-serif)', 'serif'],
        'sans': ['var(--font-ubuntu)', 'sans-serif'],
      },
      colors: {
        'dark-bg': '#0f0f23',
        'dark-card': '#1a1a2e',
        'accent-blue': '#3b82f6',
        'accent-purple': '#8b5cf6',
      },
    },
  },
  plugins: [],
}