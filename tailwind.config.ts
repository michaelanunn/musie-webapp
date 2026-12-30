import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        landing: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        'cover-londrina': ['Londrina Solid', 'Plus Jakarta Sans', 'sans-serif'],
        'cover-shrikhand': ['Shrikhand', 'Plus Jakarta Sans', 'sans-serif'],
        'cover-ranchers': ['Ranchers', 'Plus Jakarta Sans', 'sans-serif'],
        'cover-chango': ['Chango', 'Plus Jakarta Sans', 'sans-serif'],
        'cover-chicle': ['Chicle', 'Plus Jakarta Sans', 'sans-serif'],
        'cover-slackey': ['Slackey', 'Plus Jakarta Sans', 'sans-serif'],
        'cover-bagel': ['Bagel Fat One', 'Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        "cover-rose": { DEFAULT: "hsl(var(--cover-rose))", ink: "hsl(var(--cover-rose-ink))" },
        "cover-blue": { DEFAULT: "hsl(var(--cover-blue))", ink: "hsl(var(--cover-blue-ink))" },
        "cover-butter": { DEFAULT: "hsl(var(--cover-butter))", ink: "hsl(var(--cover-butter-ink))" },
        "cover-sage": { DEFAULT: "hsl(var(--cover-sage))", ink: "hsl(var(--cover-sage-ink))" },
        "cover-lilac": { DEFAULT: "hsl(var(--cover-lilac))", ink: "hsl(var(--cover-lilac-ink))" },
        "cover-peach": { DEFAULT: "hsl(var(--cover-peach))", ink: "hsl(var(--cover-peach-ink))" },
        "cover-aqua": { DEFAULT: "hsl(var(--cover-aqua))", ink: "hsl(var(--cover-aqua-ink))" },
        "cover-periwinkle": { DEFAULT: "hsl(var(--cover-periwinkle))", ink: "hsl(var(--cover-periwinkle-ink))" },
        "cover-coral": { DEFAULT: "hsl(var(--cover-coral))", ink: "hsl(var(--cover-coral-ink))" },
        "cover-cream": { DEFAULT: "hsl(var(--cover-cream))", ink: "hsl(var(--cover-cream-ink))" },
        "cover-tangerine": { DEFAULT: "hsl(var(--cover-tangerine))", ink: "hsl(var(--cover-tangerine-ink))" },
        "cover-latte": { DEFAULT: "hsl(var(--cover-latte))", ink: "hsl(var(--cover-latte-ink))" },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        brass: {
          DEFAULT: "hsl(var(--brass))",
          foreground: "hsl(var(--brass-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
