/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F5F7F4",
        surface: "#FFFFFF",
        surfaceSoft: "#F0F5F1",
        line: "#DCE5DE",
        ink: "#172820",
        slateText: "#5B6D62",
        academic: {
          50: "#F0F6F1",
          100: "#E4F0E6",
          500: "#4D8662",
          600: "#1E6149",
          700: "#164C39",
        },
        accent: {
          50: "#FBF2E6",
          500: "#A76722",
          700: "#765021",
        },
      },
      fontFamily: {
        sans: ["Inter", "Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        control: "10px",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(23, 40, 32, 0.045), 0 14px 35px rgba(23, 40, 32, 0.035)",
      },
    },
  },
  plugins: [],
};
