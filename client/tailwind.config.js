/** @type {import('tailwindcss').Config} */
const plugin = require("tailwindcss/plugin");
const twColors = require("tailwindcss/colors");

/*
 * Dark theme without touching every page (same mechanism as feature/v2-ai).
 *
 * Pages use plain palette classes (bg-white, text-zinc-900, bg-red-50 …). Each utility
 * family reads a CSS variable, and `.dark` on <html> swaps it per family:
 *   background  white and light greys become dark surfaces; light tints become muted dark tints.
 *   text        dark greys and dark shades of a hue become their light end.
 *   border      light greys and tints become dark hairlines.
 */

const SHADES = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
const GREYS = ["zinc", "slate", "gray", "neutral", "stone"];
const HUES = [
  "red", "orange", "amber", "yellow", "lime", "green", "emerald", "teal", "cyan",
  "sky", "blue", "indigo", "violet", "purple", "fuchsia", "pink", "rose",
];

// Kept in sync with --primary-* in globals.css.
const PRIMARY = {
  50: "#f0fdf4", 100: "#dcfce7", 200: "#bbf7d0", 300: "#86efac", 400: "#4ade80", 500: "#88B38A",
  600: "#6FA371", 700: "#4d7c78", 800: "#166534", 900: "#14532d", 950: "#0b2e1a",
};

// Brand colours that are the same everywhere.
const BRAND = { ink: "#07100b", moss: "#0c1a12", mint: "#a7efb8" };
const SURFACE = "#0f1c15";

const DARK_GREY = {
  bg: { 50: "#14241b", 100: "#1a2c22", 200: "#24382c", 300: "#335041", 400: "#52655a", 500: "#6b7f73", 600: "#5a6e62", 700: "#4a5d51", 800: "#3b4d42", 900: "#32433a", 950: "#26342d" },
  fg: { 50: "#14241b", 100: "#24382c", 200: "#3d5448", 300: "#6b8174", 400: "#8fa498", 500: "#a3b5aa", 600: "#b9c8bf", 700: "#d5dfd9", 800: "#e6eee9", 900: "#f3f8f5", 950: "#fafdfb" },
  bd: { 50: "#16261d", 100: "#1c2e24", 200: "#24392d", 300: "#38543f", 400: "#4a6656", 500: "#61796c", 600: "#7b9186", 700: "#a3b5aa", 800: "#d5dfd9", 900: "#e6eee9", 950: "#f3f8f5" },
};

// Solid primary fills become mint; globals.css gives them dark text.
const DARK_PRIMARY = {
  bg: { 400: BRAND.mint, 500: BRAND.mint, 600: BRAND.mint, 700: "#c9f5d3", 800: "#c9f5d3", 900: "#dcf9e3", 950: "#dcf9e3" },
  fg: { 50: "#f0fdf4", 100: "#dcfce7", 200: "#bbf7d0", 300: BRAND.mint, 400: BRAND.mint, 500: BRAND.mint, 600: BRAND.mint, 700: BRAND.mint, 800: "#c9f5d3", 900: "#dcf9e3", 950: "#f0fdf4" },
  bd: { 400: "#7fcf95", 500: "#7fcf95", 600: "#7fcf95", 700: BRAND.mint, 800: BRAND.mint, 900: BRAND.mint, 950: BRAND.mint },
};

const toRgb = (hex) => {
  const h = hex.slice(1);
  const n = parseInt(h.length === 3 ? [...h].map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgb = (hex) => toRgb(hex).join(" ");
const tint = (hex, amount) => {
  const over = toRgb(SURFACE);
  return toRgb(hex).map((v, i) => Math.round(v * amount + over[i] * (1 - amount))).join(" ");
};

const TINT = {
  bg: { 50: 0.12, 100: 0.18, 200: 0.26, 300: 0.38 },
  bd: { 50: 0.2, 100: 0.26, 200: 0.34, 300: 0.48 },
};
const TEXT_FLIP = { 500: "400", 600: "400", 700: "300", 800: "200", 900: "100", 950: "50" };

const light = { "--bg-white": "255 255 255", "--bd-white": "255 255 255" };
const dark = { "--bg-white": rgb(SURFACE), "--bd-white": rgb(SURFACE) };

function define(name, scale, darkValue) {
  for (const family of ["bg", "fg", "bd"]) {
    for (const shade of SHADES) {
      light[`--${family}-${name}-${shade}`] = rgb(scale[shade]);
      dark[`--${family}-${name}-${shade}`] = darkValue(family, shade);
    }
  }
}

for (const name of GREYS) define(name, twColors[name], (family, shade) => rgb(DARK_GREY[family][shade]));
for (const name of HUES) {
  const scale = twColors[name];
  define(name, scale, (family, shade) => {
    if (family === "fg") return rgb(scale[TEXT_FLIP[shade] || shade]);
    const amount = TINT[family][shade];
    return amount ? tint(scale["500"], amount) : rgb(scale[shade]);
  });
}
define("primary", PRIMARY, (family, shade) =>
  DARK_PRIMARY[family][shade] ? rgb(DARK_PRIMARY[family][shade]) : tint("#4fae6d", TINT[family][shade])
);

function familyColors(family) {
  const colors = {
    inherit: "inherit",
    current: "currentColor",
    transparent: "transparent",
    black: "#000",
    white: family === "fg" ? "#fff" : `rgb(var(--${family}-white) / <alpha-value>)`,
    ...BRAND,
  };
  for (const name of [...GREYS, ...HUES, "primary"]) {
    colors[name] = Object.fromEntries(
      SHADES.map((shade) => [shade, `rgb(var(--${family}-${name}-${shade}) / <alpha-value>)`])
    );
  }
  return colors;
}

const bg = familyColors("bg");
const fg = familyColors("fg");
const bd = familyColors("bd");
// Gradients carry white text and icons, so their primary stops are deep greens.
const GRADIENT_PRIMARY = { 400: "#3f8a5a", 500: "#34794d", 600: "#2c6a43", 700: "#235838", 800: "#1b482d", 900: "#143822" };
const gradient = {
  ...bg,
  primary: { ...bg.primary, ...GRADIENT_PRIMARY },
};

module.exports = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      xs: "480px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    backgroundColor: bg,
    gradientColorStops: gradient,
    boxShadowColor: bg,
    ringOffsetColor: bg,
    textColor: fg,
    placeholderColor: fg,
    caretColor: fg,
    textDecorationColor: fg,
    fill: fg,
    stroke: fg,
    borderColor: { ...bd, DEFAULT: bd.zinc["200"] },
    divideColor: { ...bd, DEFAULT: bd.zinc["200"] },
    outlineColor: bd,
    ringColor: { ...bd, DEFAULT: bd.primary["500"] },
    extend: {
      fontFamily: {
        display: "var(--font-landing-display)",
      },
      colors: { primary: PRIMARY, ...BRAND },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ":root": light,
        ".dark": { ...dark, colorScheme: "dark" },
        // Paper is white: light text from the dark theme would be unreadable.
        "@media print": { ".dark": { ...light, colorScheme: "light" } },
      });
    }),
  ],
};
