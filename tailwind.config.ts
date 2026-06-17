import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#5A31F4",
          dark: "#4A27D6",
          50: "#F3F0FF",
        },
        ink: {
          DEFAULT: "#1A1A1A",
          soft: "#5C5F6E",
          faint: "#9296A3",
        },
        compare: "#E5484D",
        active: "#1FBFA6",
        panel: "#EEF0FB",
        line: "#E6E7EE",
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        chip: "10px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(16, 24, 40, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
