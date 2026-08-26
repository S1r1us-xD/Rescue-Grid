/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#FAFAF9",
        "surface-raised": "#FFFFFF",
        ink: "#1A1A2E",
        "ink-soft": "#5B5F73",
        border: "#E4E4E9",
        cream: {
          50: "#FBF7F1",
          100: "#F3E9DC",
          200: "#E8D9C5",
          300: "#D9C3A3",
        },
        brown: {
          400: "#A97C50",
          500: "#8B5E3C",
          600: "#6E4A2E",
          700: "#5C3D22",
        },
        urgency: {
          critical: "#DC2626",
          high: "#EA580C",
          medium: "#D97706",
          low: "#65A30D",
        },
        status: {
          open: "#64748B",
          claimed: "#2563EB",
          enroute: "#7C3AED",
          resolved: "#16A34A",
        },
        accent: "#0891B2",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Manrope", "Inter", "system-ui", "sans-serif"],
        mono: ["'Space Grotesk'", "Inter", "monospace"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(26,26,46,0.04), 0 4px 12px rgba(26,26,46,0.06)",
        raised: "0 2px 6px rgba(26,26,46,0.06), 0 8px 24px rgba(26,26,46,0.08)",
      },
      animation: {
        "pulse-slow": "pulse 2.4s cubic-bezier(0.4,0,0.6,1) infinite",
        "slide-in": "slideIn 0.35s ease-out",
        "fade-in": "fadeIn 0.4s ease-out",
      },
      keyframes: {
        slideIn: {
          "0%": { transform: "translateY(-8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
