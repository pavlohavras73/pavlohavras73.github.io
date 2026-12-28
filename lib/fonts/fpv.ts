import { Blaka, Jersey_10, Protest_Guerrilla, Sofia_Sans_Condensed } from "next/font/google";

// City: street stencil. Gothic: a chopped blackletter of the same weight. Jersey 10 is the on-screen
// display of FPV goggles (white pixels, black outline). Sofia Sans Condensed for reading.
const display = Protest_Guerrilla({ subsets: ["latin"], weight: "400", variable: "--f-display", display: "swap" });
const gothic = Blaka({ subsets: ["latin"], weight: "400", variable: "--f-gothic", display: "swap" });
const osd = Jersey_10({ subsets: ["latin"], weight: "400", variable: "--f-osd", display: "swap" });
const body = Sofia_Sans_Condensed({ subsets: ["latin"], weight: ["400", "600"], variable: "--f-body", display: "swap" });

export const fpvFonts = `${display.variable} ${gothic.variable} ${osd.variable} ${body.variable} [--f-mono:var(--f-body)] [--f-accent:var(--f-display)]`;
