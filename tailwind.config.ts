import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/styles/**/*.{js,ts,jsx,tsx,mdx}",
    // Class names kept in helpers (e.g. announcement badge colours).
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1440px",
    },
    container: {
      center: true,
      padding: {
        DEFAULT: "1.25rem",
        sm: "1.5rem",
        lg: "2.5rem",
        xl: "3rem",
      },
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1200px",
        "2xl": "1320px",
      },
    },
    extend: {
      colors: {
        navy: {
          DEFAULT: "#08243D",
          dark: "#061B30",
        },
        gold: {
          DEFAULT: "#C6A052",
          light: "#E8C779",
        },
        ivory: "#F8F5EF",
        charcoal: "#252525",
        "soft-grey": "#E9E5DE",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "Georgia", "Times New Roman", "serif"],
        body: ["var(--font-body)", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-heading)", "Georgia", "Times New Roman", "serif"],
        sans: ["var(--font-body)", "system-ui", "-apple-system", "sans-serif"],
      },
      fontSize: {
        "display-xl": [
          "3.5rem",
          { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "display-lg": [
          "2.75rem",
          { lineHeight: "1.15", letterSpacing: "-0.015em", fontWeight: "600" },
        ],
        "heading-lg": [
          "2rem",
          { lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        "heading-md": [
          "1.5rem",
          { lineHeight: "1.3", letterSpacing: "-0.005em", fontWeight: "600" },
        ],
        "heading-sm": [
          "1.25rem",
          { lineHeight: "1.35", fontWeight: "600" },
        ],
        eyebrow: [
          "0.75rem",
          { lineHeight: "1.4", letterSpacing: "0.18em", fontWeight: "600" },
        ],
      },
      spacing: {
        section: "5.5rem",
        "section-sm": "3.5rem",
      },
      borderRadius: {
        card: "0.75rem",
        button: "0.375rem",
        pill: "9999px",
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(8, 36, 61, 0.08)",
        "card-hover": "0 18px 40px -14px rgba(8, 36, 61, 0.14)",
        elevated: "0 24px 48px -16px rgba(6, 27, 48, 0.22)",
        gold: "0 6px 20px -4px rgba(198, 160, 82, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
