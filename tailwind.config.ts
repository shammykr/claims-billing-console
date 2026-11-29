import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6ff",
          100: "#d9eaff",
          600: "#1d5fd1",
          700: "#174ca8",
          900: "#0f2f66",
        },
      },
    },
  },
  plugins: [],
};

export default config;
