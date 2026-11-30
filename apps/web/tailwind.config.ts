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
        accent: colors.accentText,
        signal: colors.accent,
        link: colors.link,
        focus: colors.focus,
        button: colors.button,
        "button-hover": colors.buttonHover,
        "button-ink": colors.buttonInk,
        danger: colors.danger,
        success: colors.success,
        review: colors.review,
        line: colors.line,
        "control-line": colors.controlLine,
        footer: colors.footer,
        "footer-focus": colors.footerFocus,
        "footer-muted": colors.footerMuted,
        "footer-line": colors.footerLine,
      },
      fontFamily: {
        sans: ["var(--font-inter-tight)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        shell: "80rem",
      },
      borderRadius: {
        md: "8px",
        lg: "12px",
        workspace: "18px",
      },
    },
  },
  plugins: [],
};
export default config;
