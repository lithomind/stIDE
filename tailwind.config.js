/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0d1117", // GitHub Dark Dimmed-ish
        surface: "#161b22",
        primary: "#238636", // GitHub Green
        accent: "#1f6feb", // GitHub Blue
        "border-color": "#30363d",
        "text-primary": "#f0f6fc",
        "text-secondary": "#8b949e",
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', "Menlo", "Monaco", "Consolas", "monospace"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
      }
    },
  },
  plugins: [],
}
