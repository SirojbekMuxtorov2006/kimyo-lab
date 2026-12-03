import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "bg-0": "var(--bg-0)",
        "bg-1": "var(--bg-1)",
        "bg-2": "var(--bg-2)",
        "fx-primary": "var(--fx-primary)",
        "primary-2": "var(--primary-2)",
        "accent-cyan": "var(--accent-cyan)",
        "accent-pink": "var(--accent-pink)",
        "accent-gold": "var(--accent-gold)",
        "fx-success": "var(--fx-success)",
        "fx-danger": "var(--fx-danger)",
        glass: "var(--glass)",
        "glass-border": "var(--glass-border)",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "var(--font-unbounded)", "var(--font-manrope)", "sans-serif"],
        heading: ["var(--font-unbounded)", "var(--font-space-grotesk)", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        "fx-sm": "12px",
        "fx-md": "20px",
        "fx-lg": "28px",
        pill: "9999px",
      },
      boxShadow: {
        "glow-sm": "var(--shadow-glow-sm)",
        "glow-md": "var(--shadow-glow-md)",
        "glow-lg": "var(--shadow-glow-lg)",
      },
      backdropBlur: {
        "fx-sm": "12px",
        "fx-md": "24px",
        "fx-lg": "40px",
      },
      backgroundImage: {
        "gradient-brand": "var(--gradient-brand)",
        "gradient-aurora": "var(--gradient-aurora)",
        "gradient-gold": "var(--gradient-gold)",
      },
    },
  },
  plugins: [],
};

export default config;
