/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FFFBF7",
        "cream-deep": "#FDE8ED",
        "cream-line": "#FFE0E6",
        ink: "#2D3436",
        emerald: {
          DEFAULT: "#FF6B81",
          soft: "#FF8FA3",
          deep: "#FF4757",
        },
        gold: {
          DEFAULT: "#FDCB6E",
          light: "#FFE082",
          pale: "#FFF3D6",
        },
        rose: {
          DEFAULT: "#FF8FA3",
          soft: "#FFC9D4",
        },
        orange: {
          50: "#FFF5F7",   // Pale pink tint
          100: "#FDE8ED",  // light pink
          200: "#FFE0E6",  // pink line
          400: "#FDCB6E",  // gold/star DEFAULT
          500: "#FF6B81",  // primary pink DEFAULT
          600: "#FF4757",  // primary pink hover
          700: "#E84118",  // deep accent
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
