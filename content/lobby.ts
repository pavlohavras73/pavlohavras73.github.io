import type { Stat } from "./types";

// Numbers measured in the released version on 2026-12-28.
// LOC = tracked .py/.js/.html/.css without tests, tools, vendor and minified files.
// Games = entries of the live catalog.
const MEASURED = "2026-12-28";

export type ChannelMode = "solo" | "party";

export type Channel = {
  id: string;
  name: string;
  line: string;
  mode: ChannelMode;
  /** True for the four big live-video tiles (/video/lobby/<id>.mp4 + .webp). */
  video?: boolean;
  /** Optional start offset in seconds so the tile opens on an action frame. */
  videoStart?: number;
};

export type PursuitHour = {
  id: "dawn" | "day" | "sunset" | "night";
  label: string;
  clock: string;
  src: string;
};

export const lobby = {
  liveUrl: "https://lobbygg.de/games/",
  repoUrl: "https://github.com/pavlohavras73/lobby-gg",
  stats: [
    { value: 39, label: "games", measuredAt: MEASURED },
    { value: 4, label: "languages", measuredAt: MEASURED, note: "UA, RU, EN, DE" },
    { value: 119907, label: "lines of code", measuredAt: MEASURED },
    { value: 10537, label: "lines of Python", measuredAt: MEASURED },
    { value: 109370, label: "lines of frontend", measuredAt: MEASURED, note: "JS + HTML + CSS" },
  ] satisfies Stat[],

  hero: {
    wordmark: "LOBBY.GG",
    wordmarkLines: ["LOBBY", ".GG"] as const,
    line: "Browser arcade. Real games running right in the tab.",
    promptDesktop: "PRESS ANY KEY",
    promptTouch: "TAP TO TAKE OVER",
    leave: "Leave",
    leaveKey: "ESC",
    iframeSrc: "/play/swarm.html?attract=1&lang=en",
    posterSrc: "/video/lobby/swarm.webp",
  },

  wall: {
    title: "PICK A CHANNEL",
    lead: "Solo runs or a full room on one link. Flip any tile to see what it plays.",
    filters: [
      { id: "all" as const, label: "All" },
      { id: "solo" as const, label: "Solo" },
      { id: "party" as const, label: "Party" },
    ],
    /**
     * Each entry maps to /img/lobby/covers/<id>.webp (square).
     * The four `video: true` tiles play /video/lobby/<id>.mp4 with /video/lobby/<id>.webp as poster.
     */
    channels: [
      { id: "swarm", name: "Swarm", line: "Three stages, three bosses, one stick. The weapons aim themselves.", mode: "solo", video: true },
      { id: "poker", name: "Poker", line: "Texas Hold'em. Blinds, raises, all-in. Bots sit in too.", mode: "party" },
      { id: "pursuit", name: "Pursuit", line: "Pick up the crew, shoot back, outrun the police. 4 maps, 14 cars, 9 guns.", mode: "solo", video: true },
      { id: "mafia", name: "Mafia", line: "Night, day, roles, votes. Doctor, sheriff, mafia.", mode: "party" },
      { id: "chess", name: "Chess", line: "Castling, en passant, mate. A friend or a bot.", mode: "party" },
      { id: "gems", name: "Gems", line: "Match three, set off cascades, build bonuses. 60 levels.", mode: "solo" },
      { id: "raskol", name: "Raskol", line: "Dungeon roguelite: pick a hero, smash through 10 rooms and two bosses.", mode: "solo", video: true, videoStart: 1 },
      { id: "bunker", name: "Bunker", line: "Who deserves a spot. Cards, debate, votes.", mode: "party" },
      { id: "snake", name: "Snake", line: "Combos, power-ups and 30 mazes.", mode: "solo" },
      { id: "arrows", name: "Arrows", line: "Clear the board. An arrow flies off when its path is free. 168 levels.", mode: "solo" },
      { id: "race3d", name: "Race 3D", line: "Night city, drifting, nitro and five rivals.", mode: "solo", video: true },
      { id: "durak", name: "Durak", line: "Trump, attack, beat.", mode: "party" },
      { id: "spy", name: "Spy", line: "One player does not know the location.", mode: "party" },
      { id: "blocks", name: "Blocks", line: "Fit pieces on an 8x8 board, clear lines, build combos.", mode: "solo" },
      { id: "space_invaders", name: "Shuttle Cruiser", line: "Space shooter with weapon and ship upgrades.", mode: "solo" },
      { id: "battleship", name: "Battleship", line: "Place your fleet, sink theirs.", mode: "party" },
      { id: "merge", name: "Planets", line: "Drop planets, fuse equal ones, grow a Sun.", mode: "solo" },
      { id: "geostake", name: "Geo$take", line: "Guess the place on a 360 panorama and stake virtual coins.", mode: "party" },
      { id: "g2048", name: "2048", line: "40 levels with rocks, bombs, jokers and hidden paintings.", mode: "solo" },
      { id: "checkers", name: "Checkers", line: "Forced capture, chain jumps, kings.", mode: "party" },
      { id: "bubbles", name: "Bubbles", line: "Bank shots off the walls, drop whole clusters.", mode: "solo" },
      { id: "alias", name: "Alias", line: "Explain the word to your team.", mode: "party" },
      { id: "sudoku", name: "Sudoku", line: "Four difficulties and hints that explain the step.", mode: "solo" },
      { id: "reversi", name: "Reversi", line: "Flip the discs.", mode: "party" },
      { id: "klondike", name: "Solitaire", line: "Every deal is proven winnable.", mode: "solo" },
      { id: "variants", name: "Variants", line: "Bluffing auction with an AI host.", mode: "party" },
      { id: "sorter", name: "Colour Sort", line: "Pour until every flask holds one colour.", mode: "solo" },
      { id: "dots", name: "Dots & Boxes", line: "Close the boxes.", mode: "party" },
      { id: "crowns", name: "Crowns", line: "One crown per row, column and region.", mode: "solo" },
      { id: "bulls", name: "Bulls & Cows", line: "Crack the code.", mode: "party" },
      { id: "mines", name: "Minesweeper", line: "First tap is safe.", mode: "solo" },
      { id: "fifteen", name: "15 Puzzle", line: "Slide the tiles into order.", mode: "solo" },
    ] satisfies Channel[],
  },

  pursuit: {
    title: "SAME STREET, FOUR HOURS",
    sentence: "4 maps, 4 times of day, 6 kinds of weather — and the weather changes grip, for the police too.",
    hours: [
      { id: "dawn", label: "Dawn", clock: "05:40", src: "/video/lobby/time-dawn.webp" },
      { id: "day", label: "Day", clock: "13:15", src: "/video/lobby/time-day.webp" },
      { id: "sunset", label: "Sunset", clock: "19:30", src: "/video/lobby/time-sunset.webp" },
      { id: "night", label: "Night", clock: "01:20", src: "/video/lobby/time-night.webp" },
    ] satisfies PursuitHour[],
  },

  relight: {
    title: "LIGHT IT YOURSELF",
    lead: "Flat 2D sprite, lit per pixel in real time.",
    body: "Modelled by Python scripts in Blender, rendered from 8 directions, packed in atlases, lit in WebGL2. 26 characters, 4.4 MB in total, hundreds of enemies at once.",
    albedoSrc: "/img/lobby/boss-albedo.webp",
    normalSrc: "/img/lobby/boss-normal.webp",
    modes: [
      { id: "colour" as const, label: "Colour" },
      { id: "normals" as const, label: "Normals" },
      { id: "lit" as const, label: "Lit" },
    ],
  },

  room: {
    title: "THE ROOM HOLDS YOUR SEAT",
    lead: "One 4-letter code opens a table. Bots fill empty seats, never a disconnected player's.",
    code: "K7QX",
    players: ["You", "Oleh", "Mila", "Ira"],
    bots: ["Bot 1", "Bot 2"],
    plugPlayer: "Mila",
    actions: {
      pull: "Pull Mila's plug",
      restore: "Plug Mila back in",
      syncing: "Reconnecting...",
    },
    facts: [
      { title: "4-letter code", body: "Join from any phone in UA, RU, EN or DE." },
      { title: "Bots take empty seats", body: "Short on players? Bots sit in so the hand runs." },
      { title: "Server-checked state", body: "FastAPI and WebSockets hold every card, chip and turn." },
    ],
  },

  stack: ["Python", "FastAPI", "WebSockets", "Vanilla JS", "three.js", "SQLite", "Docker", "Caddy"],

  end: {
    line: "Free in your browser. Bring friends or let the bots sit in.",
    cta: "OPEN LOBBY.GG",
  },
};
