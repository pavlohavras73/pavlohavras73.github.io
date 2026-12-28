import { Anton, Chakra_Petch } from "next/font/google";

// Lobby.gg: Anton for cut-out arcade/streetwear display type, Chakra Petch for hi-tech UI & copy.
const display = Anton({ subsets: ["latin"], weight: "400", variable: "--f-display", display: "swap" });
const body = Chakra_Petch({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--f-body", display: "swap" });

export const lobbyFonts = `${display.variable} ${body.variable} [--f-mono:var(--f-body)] [--f-accent:var(--f-display)]`;
