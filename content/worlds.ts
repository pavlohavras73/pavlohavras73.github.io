import type { WorldId, WorldMeta } from "./types";

export const worlds: Record<Exclude<WorldId, "hangar">, WorldMeta> = {
  lobby: {
    id: "lobby",
    kind: "Multiplayer games",
    route: "/lobby/",
    title: "Lobby.gg",
    tagline: "Game night with friends: 39 browser games, one link.",
    metaTitle: "Lobby.gg · Pavlo Havras",
    metaDescription: "Lobby.gg: 39 browser games, alone or with friends. Poker, Mafia, Chess and more, server-authoritative and reconnect-safe.",
    cta: { label: "Play now", href: "https://lobbygg.de/games/", external: true },
  },
  fpv: {
    id: "fpv",
    kind: "FPV game · In progress",
    route: "/fpv/",
    title: "FPV-Sim",
    tagline: "An FPV drone game: from gothic halls up to a neon city. In progress.",
    metaTitle: "FPV-Sim · Pavlo Havras",
    metaDescription: "FPV-Sim, a drone flight game in development: one vertical district of 46 rooms, from gothic to cyberpunk, with my own flight physics. Unity 6, C#, Python.",
    cta: { label: "Follow development", href: "https://github.com/pavlohavras73/fpvsim", external: true },
  },
  jarvis: {
    id: "jarvis",
    kind: "AI agent",
    route: "/jarvis/",
    title: "Jarvis",
    tagline: "My own AI agent, running around the clock.",
    metaTitle: "Jarvis · Pavlo Havras",
    metaDescription: "Jarvis: a personal AI agent on my own server. Telegram, 21 live n8n automations, a 1,200-note memory, and a guard that keeps it safe.",
    cta: { label: "Build my agent", href: "/jarvis/#contact" },
  },
  web: {
    id: "web",
    kind: "Frontend",
    route: "/web/",
    title: "Web Showcase",
    tagline: "Seven sites, seven art directions.",
    metaTitle: "Web Showcase · Pavlo Havras",
    metaDescription: "Seven websites I designed and built: landing pages, dashboards and SaaS apps with WebGL, scroll storytelling and live data.",
    cta: { label: "Order a site", href: "/web/#contact" },
  },
};

export const worldOrder = ["lobby", "fpv", "jarvis", "web"] as const;
