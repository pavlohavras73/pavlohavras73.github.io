import type { Stat } from "./types";

// Measured on Pavlo's server on 2026-12-27 (read-only, by the server session):
//  - active n8n workflows: `n8n list:workflow --active=true` → 22
//  - Obsidian vault: 1,335 .md notes (archive included); ~849 unique undirected [[wikilink]] pairs
//  public/data/brain.json (the graph) is still the 2026-11-16 export: no titles, only a folder-group
//  index per note and the link pairs.
// Never publish internal service/bot names or addresses (server session request 2026-12-27).
const MEASURED = "2026-12-27";

export const jarvis = {
  stats: [
    { value: 22, label: "live n8n automations", measuredAt: MEASURED },
    { value: 1335, label: "notes in its memory", measuredAt: MEASURED },
    { value: 849, label: "links between notes", measuredAt: MEASURED },
  ] satisfies Stat[],
  hero: {
    kicker: "Personal AI agent · 24/7",
    lead: "It lives on my server, talks to me in Telegram, runs my automations and remembers what I wrote down. And it cannot hurt the machine it runs on.",
  },
  pitch:
    "From idea to a running system: design the agent, connect it to tools and APIs, automate the workflows around it, and run it safely.",
  /** Architecture, request path order. */
  architecture: [
    { id: "telegram", title: "Telegram", body: "Text, voice notes and photos. Voice is transcribed for free." },
    { id: "brain", title: "Claude Code brain", body: "Runs 24/7 on my server as a service and answers in Telegram." },
    { id: "guard", title: "Guard", body: "Every action is checked by code first: secrets and destructive commands are blocked; risky ones wait for my tap." },
    { id: "gateway", title: "Key gateway", body: "Tools get API keys through one gateway that never shows them to the agent." },
    { id: "n8n", title: "n8n", body: "22 live automations: briefings, calendar, habits, AI routing, cost control, watchdogs." },
    { id: "memory", title: "Obsidian memory", body: "A 1,300+ note knowledge base it reads and writes." },
    { id: "infra", title: "Docker · Redis · backups", body: "Everything runs in containers on my own server, backed up nightly." },
  ],
  /** What the automations do, as themes only: real names and schedules stay private (owner, 2026-12-27). */
  automationThemes: [
    { when: "daily", items: ["Morning briefing", "GitHub trending digest", "Evening review"] },
    { when: "weekly", items: ["Weekly review"] },
    { when: "always on", items: ["Error watchdog", "AI cost control", "AI router with a fallback model"] },
    { when: "on call", items: ["Calendar", "Media from smart glasses", "Portfolio lead form"] },
  ],
  /**
   * An example exchange, labelled as an example on the page. Every step is something the
   * running system really does (voice → text, Todoist via the gateway, the guard's tap-to-allow).
   */
  example: [
    { from: "me", voice: true, text: "Voice note · 0:07", sub: "“What's on today? And clear the old logs.”" },
    { from: "jarvis", text: "Transcribed. 3 tasks today, the first one at 14:00." },
    { from: "jarvis", text: "Deleting files needs your OK.", guard: "rm -r logs/2026-09" },
    { from: "me", text: "Allow", tap: true },
    { from: "jarvis", text: "Done. 214 MB freed." },
  ],
  exampleNote: "Example exchange. The steps are real capabilities; the numbers are illustrative.",
  offer: [
    { title: "Design agents", body: "Decide what the agent does, what it may touch and where a human signs off." },
    { title: "Connect tools & APIs", body: "Telegram, Google, CRMs, your own backend, via MCP and n8n." },
    { title: "Automate workflows", body: "Turn the repetitive parts of your week into scheduled, observable flows." },
    { title: "Run systems safely", body: "Secrets out of reach, guarded actions, logs, backups, watchdogs." },
  ],
};
