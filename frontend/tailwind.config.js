/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F6F7F5",
        surface: "#FFFFFF",
        line: "#DFE5E1",
        ink: "#1B2825",
        slateText: "#52615D",
        academic: {
          50: "#F0F4F2",
          100: "#E3EBE7",
          500: "#66857B",
          600: "#496B60",
          700: "#35584E",
        },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(27, 40, 37, 0.035)",
      },
    },
  },
  plugins: [],
};
