import type { Config } from "tailwindcss";
import { colors } from "./src/lib/theme";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        page: colors.page,
        surface: colors.surface,
        inset: colors.inset,
        primary: colors.text,
        secondary: colors.muted,
        accent: colors.accent,
        danger: colors.danger,
        line: colors.line,
      },
      fontFamily: {
        sans: ["var(--font-inter-tight)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        shell: "76rem",
      },
    },
  },
  plugins: [],
};
export default config;
