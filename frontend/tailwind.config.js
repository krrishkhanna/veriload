/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          950: "#0b0d10",
          900: "#111418",
          800: "#171c22",
          700: "#202832",
          600: "#2a3542",
        },
        brand: {
          500: "#d7a353",
          400: "#ebbd75",
          300: "#f5d9a6",
        },
        success: "#5ef38c",
        danger: "#ff5f73",
        warning: "#f2bf5d",
        steel: "#7f8ba3",
      },
      boxShadow: {
        glow: "0 18px 48px rgba(215, 163, 83, 0.18)",
        panel: "0 24px 70px rgba(0, 0, 0, 0.34)",
      },
      animation: {
        float: "float 14s ease-in-out infinite",
        pulseGlow: "pulseGlow 3s ease-in-out infinite",
        rise: "rise 0.8s ease-out forwards",
        shimmer: "shimmer 2.2s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-18px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 rgba(86, 240, 209, 0.08)" },
          "50%": { boxShadow: "0 0 40px rgba(86, 240, 209, 0.25)" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
      },
      fontFamily: {
        display: ["Inter", "Segoe UI", "Helvetica Neue", "sans-serif"],
        sans: ["Inter", "Segoe UI", "Helvetica Neue", "sans-serif"],
      },
    },
  },
  plugins: [],
};
