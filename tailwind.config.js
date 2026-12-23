/** @type {import('tailwindcss').Config} */
const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // Todas as cores vêm de variáveis CSS: é assim que o modo noite e a edição de cores funcionam.
      colors: { text: v("text"), muted: v("muted"), accent: v("accent"), safe: v("safe"), warn: v("warn"), urgent: v("urgent") },
      fontSize: { base: ["17px", "26px"] },
    },
  },
  plugins: [],
};
