module.exports = {
  darkMode: 'class', // Enable class-based dark mode
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-pink': 'var(--maincolor)',
        'brand-blue': 'var(--blue)',
        'brand-green': 'var(--green)',
        'bg-primary': 'var(--bgcolor)',
        'bg-secondary': 'var(--bgcolor2)',
        'bg-tertiary': 'var(--sec-bgcolor)',
        'text-primary': 'var(--text-color)',
        'text-secondary': 'var(--text-secondary)',
        'border-main': 'var(--border-color)',
      },
      spacing: {
        '1': 'var(--spacing-1)',
        '2': 'var(--spacing-2)',
        '3': 'var(--spacing-3)',
        '4': 'var(--spacing-4)',
      },
      borderRadius: {
        'base': 'var(--border-radius)',
        'sm': 'var(--border-radius-sm)',
        'lg': 'var(--border-radius-lg)',
      },
      fontSize: {
        'xs': 'var(--font-size-xs)',
        'sm': 'var(--font-size-sm)',
        'base': 'var(--font-size-md)',
        'lg': 'var(--font-size-lg)',
      },
      fontFamily: {
        'main': 'var(--mainfont)',
        'title': 'var(--titlefont)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    // Optional: Uncomment to use scrollbar plugin utilities
    // require('./tailwind-scrollbar-plugin'),
  ],
}
