/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FFF3F5",
        "cream-deep": "#FFFFFF",
        "cream-line": "#FFE3E8",
        ink: "#1E293B",
        emerald: {
          DEFAULT: "#FF5E84",
          soft: "#FF85A0",
          deep: "#D9365D",
        },
        gold: {
          DEFAULT: "#FF5E84",
          light: "#FF85A0",
          pale: "#FFF3F5",
        },
        rose: {
          DEFAULT: "#FF5E84",
          soft: "#FF85A0",
        },
        orange: {
          50: "#FFFFFF",   // white surface tint
          100: "#FFF3F5",  // light pink
          200: "#FFE3E8",  // pink line
          400: "#FF5E84",  // pink DEFAULT
          500: "#FF5E84",  // pink primary
          600: "#D9365D",  // pink hover
          700: "#C2185B",  // deep pink
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
      },
      maxWidth: {
        wrap: "1400px",
      },
      boxShadow: {
        soft: "0 20px 50px -20px rgba(33, 29, 25, 0.25)",
        card: "0 14px 34px -16px rgba(30, 59, 46, 0.28)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(28px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        drawLine: {
          "0%": { strokeDashoffset: "1400" },
          "100%": { strokeDashoffset: "0" },
        },
        floatSlow: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "100% 50%" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.9s cubic-bezier(.22,1,.36,1) forwards",
        drawLine: "drawLine 2.6s cubic-bezier(.22,1,.36,1) forwards",
        floatSlow: "floatSlow 6s ease-in-out infinite",
        shimmer: "shimmer 6s ease-in-out infinite alternate",
        marquee: "marquee 30s linear infinite",
      },
    },
  },
  plugins: [],
};
