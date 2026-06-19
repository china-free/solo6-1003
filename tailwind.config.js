/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        forest: {
          50: "#f1f8e9",
          100: "#dcedc8",
          200: "#c5e1a5",
          300: "#aed581",
          400: "#9ccc65",
          500: "#7cb342",
          600: "#558b2f",
          700: "#33691e",
          800: "#2d5016",
          900: "#1b3009",
        },
        earth: {
          50: "#faf3e0",
          100: "#f5e6c8",
          200: "#e8d5a0",
          300: "#d4b896",
          400: "#c9a96e",
          500: "#b8860b",
          600: "#9a7209",
          700: "#8b6914",
          800: "#6d4c0b",
          900: "#4a3208",
        },
        warm: {
          50: "#fefcf8",
          100: "#fdf9ef",
          200: "#faf3dd",
          300: "#f5e9c4",
          400: "#f0dfab",
          500: "#e8d19a",
          600: "#d4b887",
          700: "#c1a074",
          800: "#a8885c",
          900: "#8b6f47",
        },
        cream: "#f5f0e1",
        parchment: "#f8f4e8",
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', '"思源宋体"', "serif"],
        sans: ['"Noto Sans SC"', '"Source Han Sans SC"', '"思源黑体"', "sans-serif"],
      },
      backgroundImage: {
        "paper-texture": "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
        "leaf-pattern": "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 5c-5 10-15 15-20 20 10 5 20 15 25 30 5-15 15-25 25-30-5-5-15-10-20-20z' fill='%232d501610'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        "soft": "0 4px 20px rgba(45, 80, 22, 0.08)",
        "soft-hover": "0 8px 30px rgba(45, 80, 22, 0.12)",
        "inner-soft": "inset 0 2px 4px rgba(0, 0, 0, 0.06)",
      },
      animation: {
        "fade-in-up": "fadeInUp 0.6s ease-out forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "slide-in-right": "slideInRight 0.5s ease-out forwards",
        "bounce-soft": "bounceSoft 0.6s ease-out",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(30px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        bounceSoft: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};
