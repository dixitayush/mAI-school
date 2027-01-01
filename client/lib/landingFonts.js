import { Manrope, Outfit } from "next/font/google";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-landing-display", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-landing-body", display: "swap" });

/** Shared shell for the public pages: fonts and the white-overlay palette. */
export const publicPageClass = `${outfit.variable} ${manrope.variable} public-page font-[family-name:var(--font-landing-body)] text-white antialiased`;
